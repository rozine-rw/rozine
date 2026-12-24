<?php

declare(strict_types=1);

namespace App\Application\Primary;

use App\Application\Business\Contracts\InvestorDealCatalogue;
use App\Application\Identity\Contracts\PartyNotices;
use App\Application\Operations\Contracts\PlatformPauses;
use App\Application\Primary\Contracts\AutomaticInvestingStore;
use App\Application\Primary\Contracts\InvestorCheckoutFacts;
use App\Application\Primary\Contracts\PrimaryAdmission;
use App\Application\Primary\Contracts\PrimaryCheckout;
use App\Domain\Identity\PartyNoticeKind;
use App\Domain\Operations\PlatformSwitch;
use App\Domain\Operations\PolicyChange;
use App\Domain\Primary\AutomaticAllocation;
use Carbon\CarbonImmutable;
use Illuminate\Support\Str;
use Throwable;

/**
 * One pass of the automatic-investing engine over every open raise (BRS v4.1 INV-R04, INV-R07,
 * INV-R09, INV-R10), oldest listing first. For each raise it works out how many units automatic
 * investing may take (80% of the target in its first 12 hours, everything left after), what each
 * investor may still take there (their cap of the raise, their most per business, their investing
 * style and their excluded sectors) and hands the units out through the queue of waiting money,
 * oldest first. Each investor's units are then bought as an ordinary purchase, reserved and confirmed
 * under the checkout's own locks and admission, so nothing the engine does can break a rule the
 * checkout keeps. Each commitment is marked automatic and notified at once.
 *
 * Standby (INV-R11): when a raise reaches 100%, about 5% of its target is placed on standby through the
 * same queue. A withdrawal that reopens units is covered from standby first, in queue order, as a
 * `standby` commitment whose 12-hour cooling-off counts from when standby was placed. Standby on a raise
 * that funded or closed is released, back in the queue with its original waiting time.
 *
 * Only money in the main wallet is used, never sale proceeds, and nothing is pulled from mobile money
 * or a bank. An investor who is frozen, has no current risk acknowledgement or whose wallet is not
 * active is left out of the pass. One investor's failure never stops the others.
 *
 * @phpstan-import-type Investor from AutomaticInvestingStore
 * @phpstan-import-type Exposure from AutomaticInvestingStore
 */
final readonly class RunAutomaticInvesting
{
    public function __construct(private AutomaticInvestingStore $store, private InvestorDealCatalogue $catalogue, private PrimaryCheckout $checkout,
        private PrimaryAdmission $admission, private InvestorCheckoutFacts $facts, private ReadyAutomaticMoney $ready, private PartyNotices $notices,
        private PlatformPauses $pauses) {}

    /** @return array{raises: int, commitments: int, units: int, failures: int, standby: int} */
    public function handle(): array
    {
        $result = ['raises' => 0, 'commitments' => 0, 'units' => 0, 'failures' => 0, 'standby' => 0];
        // INV-R11: standby on a raise that funded or closed goes back to the main wallet, keeping its place in the queue.
        foreach ($this->store->standbyToRelease() as $standby) {
            $this->store->endStandby($standby['id'], 'released');
        }
        $deals = $this->catalogue->deals();
        usort($deals, fn (array $a, array $b): int => [$a['clock']['starts_at'], $a['campaign_id']] <=> [$b['clock']['starts_at'], $b['campaign_id']]);
        [$investors, $places, $wallets] = $this->ready->queue();
        $exposure = array_map(fn (array $investor): array => $this->store->exposure($investor['party_id']), $investors);
        $bands = [];
        foreach ($deals as $deal) {
            $campaignId = (string) $deal['campaign_id'];
            // OD-30: a paused business takes no new investments; its commitments and its clock are kept.
            if ($this->pauses->paused(PlatformSwitch::Business, $this->store->businessOf($campaignId))) {
                continue;
            }
            if ($deal['lifecycle'] === 'sold_out_pending_settlement' && ! $this->store->standbyPlaced($campaignId)) {
                $result['standby'] += $this->placeStandby($deal, $investors, $places, $wallets, $exposure, $bands);

                continue;
            }
            $available = (int) $deal['units']['available'];
            if ($deal['lifecycle'] !== 'live' || $available <= 0) {
                continue;
            }
            $businessId = $this->store->businessOf($campaignId);
            $unitPrice = (int) GetInvestorCheckout::unitPrice($deal);
            // INV-R11: a withdrawal is covered from standby first, in queue order.
            foreach ($this->store->standby($campaignId) as $standby) {
                $investor = $investors[$standby['party_id']] ?? null;
                $units = min($standby['units'], $available);
                if ($investor === null || $units === 0) {
                    continue;
                }
                $reservationId = $this->buy($investor, $deal, $units, 'standby');
                if ($reservationId !== null) {
                    $this->store->useStandby($standby['id'], $reservationId, $units);
                    $available -= $units;
                    $exposure[$standby['party_id']][] = ['campaign_id' => $campaignId, 'business_id' => $businessId, 'principal' => $units * $unitPrice];
                }
                $result['commitments'] += $reservationId !== null ? 1 : 0;
                $result['units'] += $reservationId !== null ? $units : 0;
                $result['failures'] += $reservationId !== null ? 0 : 1;
            }
            $inWindow = CarbonImmutable::parse((string) $deal['clock']['starts_at'])->addHours(AutomaticAllocation::MANUAL_WINDOW_HOURS)->isFuture();
            $share = $inWindow ? 'automatic' : 'open';
            $room = AutomaticAllocation::automaticRoom((int) $deal['units']['total'], $available,
                $inWindow ? $this->store->automaticUnits($campaignId, 'automatic') : 0, $inWindow);
            if ($room > 0 && $places !== []) {
                $result['raises']++;
                $limits = [];
                foreach ($investors as $partyId => $investor) {
                    $limits[$partyId] = $this->ready->raiseLimit($investor, $deal, $businessId, $wallets[$partyId], $exposure[$partyId], $bands);
                }
                foreach (AutomaticAllocation::allocate($room, $places, $limits, AutomaticAllocation::pieces($unitPrice)) as $partyId => $units) {
                    $bought = $this->buy($investors[$partyId], $deal, $units, $share) !== null;
                    $exposure[$partyId] = $bought ? [...$exposure[$partyId], ['campaign_id' => $campaignId, 'business_id' => $businessId,
                        'principal' => $units * $unitPrice]] : $exposure[$partyId];
                    $result['commitments'] += $bought ? 1 : 0;
                    $result['units'] += $bought ? $units : 0;
                    $result['failures'] += $bought ? 0 : 1;
                }
            }
        }

        return $result;
    }

    /**
     * Places standby on a raise that just reached 100% (INV-R11): about 5% of its target, through the
     * queue, to investors who could still buy that much of it. Only the standby units are held out of
     * other raises; it is placed once, when money for it is waiting.
     *
     * @param  array<string, mixed>  $deal
     * @param  array<string, Investor>  $investors
     * @param  list<array{owner: string, arrived_at: string, account_since: string, units: int}>  $places
     * @param  array<string, int>  $wallets
     * @param  array<string, list<Exposure>>  $exposure
     * @param  array<string, string>  $bands
     */
    private function placeStandby(array $deal, array $investors, array &$places, array $wallets, array $exposure, array &$bands): int
    {
        $campaignId = (string) $deal['campaign_id'];
        $total = (int) $deal['units']['total'];
        $businessId = $this->store->businessOf($campaignId);
        $unitPrice = (int) GetInvestorCheckout::unitPrice($deal);
        $limits = [];
        foreach ($investors as $partyId => $investor) {
            $facts = $this->facts->forInvestor($investor['user_id'], $campaignId);
            $cap = max(0, (int) PolicyChange::capUnits((string) $total, $facts['cap_percent']) - (int) $facts['campaign_units']);
            $limits[$partyId] = $this->ready->limit($investor, $cap, (string) $deal['industry'], (string) $deal['rating']['band'], $businessId,
                $wallets[$partyId], $exposure[$partyId], $bands, $unitPrice);
        }
        $given = AutomaticAllocation::allocate(AutomaticAllocation::standbyUnits($total), $places, $limits, AutomaticAllocation::pieces($unitPrice));
        if ($given === []) {
            return 0;
        }
        $this->store->placeStandby($campaignId, array_map(fn (string $partyId, int $units): array => ['party_id' => $partyId,
            'settings_id' => $investors[$partyId]['settings']['id'], 'units' => $units], array_keys($given), array_values($given)));
        foreach ($given as $partyId => $units) {
            $this->notices->record($partyId, PartyNoticeKind::AutomaticStandby, ['business' => (string) $deal['name'],
                'amount' => (string) ($units * $unitPrice), 'currency' => 'RWF', 'units' => (string) $units, 'campaign_id' => $campaignId],
                'automatic-standby:'.$campaignId.':'.$partyId);
        }

        return array_sum($given);
    }

    /**
     * Reserves and confirms the units as one ordinary purchase and returns it; a hold that cannot be
     * confirmed is released at once, so no money is left held.
     *
     * @param  Investor  $investor
     * @param  array<string, mixed>  $deal
     */
    private function buy(array $investor, array $deal, int $units, string $share): ?string
    {
        $userId = $investor['user_id'];
        $revision = $investor['context_revision'];
        $campaignId = (string) $deal['campaign_id'];
        $reservationId = null;
        try {
            $held = $this->checkout->reserve($userId, $revision, $campaignId, (string) $units, (string) Str::uuid(), $this->admission->forReserve($userId, 1, 0));
            if (($held['code'] ?? null) !== 'RESERVATION_HELD') {
                return null;
            }
            $reservationId = (string) $held['data']['reservation_id'];
            $facts = $this->checkout->reservationFacts($userId, $revision, $campaignId, $reservationId);
            $confirmed = $this->checkout->confirm($userId, $revision, $campaignId, $reservationId, $facts['revision'],
                (string) $facts['terms']['disclosure_version'], $facts['disclosure_sha256'], (string) Str::uuid(), $this->admission->forConfirm($userId));
            if (($confirmed['code'] ?? null) !== 'RESERVATION_CONFIRMED') {
                $this->release($userId, $revision, $campaignId, $reservationId);

                return null;
            }
            $this->store->record($investor['party_id'], $campaignId, $reservationId, $investor['settings']['id'], $units, $share);
            $this->notices->record($investor['party_id'], PartyNoticeKind::AutomaticCommitment, ['business' => (string) $deal['name'],
                'label' => (string) $deal['rating']['band'], 'term_months' => (string) $deal['term_months'], 'rate_pct' => (string) $deal['rate_pct'],
                'amount' => (string) ($units * (int) GetInvestorCheckout::unitPrice($deal)), 'currency' => 'RWF', 'units' => (string) $units,
                'commitment_id' => (string) $confirmed['data']['commitment_id'], 'campaign_id' => $campaignId],
                'automatic-commitment:'.$reservationId);

            return $reservationId;
        } catch (Throwable $failure) {
            report($failure);
            if ($reservationId !== null) {
                $this->release($userId, $revision, $campaignId, $reservationId);
            }

            return null;
        }
    }

    private function release(int $userId, int $revision, string $campaignId, string $reservationId): void
    {
        try {
            $facts = $this->checkout->reservationFacts($userId, $revision, $campaignId, $reservationId);
            if ($facts['state'] === 'held') {
                $this->checkout->release($userId, $revision, $campaignId, $reservationId, $facts['revision'], (string) Str::uuid());
            }
        } catch (Throwable $failure) {
            report($failure);
        }
    }
}
