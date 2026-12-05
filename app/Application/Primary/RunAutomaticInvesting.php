<?php

declare(strict_types=1);

namespace App\Application\Primary;

use App\Application\Business\Contracts\InvestorDealCatalogue;
use App\Application\Identity\Contracts\AccountFreezes;
use App\Application\Identity\Contracts\PartyNotices;
use App\Application\Primary\Contracts\AutomaticInvestingStore;
use App\Application\Primary\Contracts\InvestorCheckoutFacts;
use App\Application\Primary\Contracts\PrimaryAdmission;
use App\Application\Primary\Contracts\PrimaryCheckout;
use App\Application\Primary\Contracts\RiskAcknowledgements;
use App\Domain\Identity\PartyNoticeKind;
use App\Domain\Primary\AutomaticAllocation;
use App\Domain\Primary\InvestingStyle;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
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
        private PrimaryAdmission $admission, private InvestorCheckoutFacts $facts, private RiskAcknowledgements $acknowledgements,
        private AccountFreezes $freezes, private GetInvestorViewer $viewer, private PartyNotices $notices) {}

    /** @return array{raises: int, commitments: int, units: int, failures: int} */
    public function handle(): array
    {
        $result = ['raises' => 0, 'commitments' => 0, 'units' => 0, 'failures' => 0];
        $deals = array_values(array_filter($this->catalogue->deals(),
            fn (array $deal): bool => $deal['lifecycle'] === 'live' && (int) $deal['units']['available'] > 0));
        if ($deals === []) {
            return $result;
        }
        usort($deals, fn (array $a, array $b): int => [$a['clock']['starts_at'], $a['campaign_id']] <=> [$b['clock']['starts_at'], $b['campaign_id']]);
        [$investors, $places, $wallets] = $this->queue();
        if ($places === []) {
            return $result;
        }
        $exposure = array_map(fn (array $investor): array => $this->store->exposure($investor['party_id']), $investors);
        $bands = [];
        foreach ($deals as $deal) {
            $campaignId = (string) $deal['campaign_id'];
            $inWindow = CarbonImmutable::parse((string) $deal['clock']['starts_at'])->addHours(AutomaticAllocation::MANUAL_WINDOW_HOURS)->isFuture();
            $share = $inWindow ? 'automatic' : 'open';
            $room = AutomaticAllocation::automaticRoom((int) $deal['units']['total'], (int) $deal['units']['available'],
                $inWindow ? $this->store->automaticUnits($campaignId, 'automatic') : 0, $inWindow);
            if ($room === 0) {
                continue;
            }
            $result['raises']++;
            $businessId = $this->store->businessOf($campaignId);
            $limits = [];
            foreach ($investors as $partyId => $investor) {
                $limits[$partyId] = $this->limit($investor, $deal, $businessId, $wallets[$partyId], $exposure[$partyId], $bands);
            }
            $given = AutomaticAllocation::allocate($room, $places, $limits);
            foreach ($given as $partyId => $units) {
                if ($this->buy($investors[$partyId], $deal, $units, $share)) {
                    $exposure[$partyId][] = ['campaign_id' => $campaignId, 'business_id' => $businessId, 'principal' => $units * AutomaticAllocation::UNIT];
                    $result['commitments']++;
                    $result['units'] += $units;
                } else {
                    $result['failures']++;
                }
            }
            if ($places === []) {
                break;
            }
        }

        return $result;
    }

    /**
     * The investors who may invest now and their queue places.
     *
     * @return array{0: array<string, Investor>, 1: list<array{owner: string, arrived_at: string, account_since: string, units: int}>, 2: array<string, int>}
     */
    private function queue(): array
    {
        $investors = [];
        $places = [];
        $wallets = [];
        foreach ($this->store->enabled() as $investor) {
            $partyId = $investor['party_id'];
            if ($this->freezes->isFrozen($partyId) || ! $this->acknowledgements->current($partyId) || ! $this->walletActive($investor['user_id'])) {
                continue;
            }
            $money = $this->store->places($partyId, $investor['account_since'], $investor['settings']['reinvest']);
            if ($money['places'] === []) {
                continue;
            }
            $investors[$partyId] = $investor;
            $wallets[$partyId] = $money['wallet'];
            array_push($places, ...$money['places']);
        }

        return [$investors, $places, $wallets];
    }

    private function walletActive(int $userId): bool
    {
        try {
            $wallet = $this->viewer->handle($userId, null)['wallet'];
        } catch (Throwable) {
            return false;
        }

        return $wallet !== null && $wallet['wallet']['status'] === 'active';
    }

    /**
     * The most units this investor may take in this raise now.
     *
     * @param  Investor  $investor
     * @param  array<string, mixed>  $deal
     * @param  list<Exposure>  $exposure
     * @param  array<string, string>  $bands
     */
    private function limit(array $investor, array $deal, string $businessId, int $wallet, array $exposure, array &$bands): int
    {
        $settings = $investor['settings'];
        if (in_array((string) $deal['industry'], $settings['excluded_sectors'], true)) {
            return 0;
        }
        $facts = $this->facts->forInvestor($investor['user_id'], (string) $deal['campaign_id']);
        $cap = (int) GetInvestorCheckout::capacity($deal, $facts['campaign_units'], true, $facts['cap_percent'])['max_units'];
        $inBusiness = array_sum(array_map(fn (array $held): int => $held['business_id'] === $businessId ? $held['principal'] : 0, $exposure));
        $limit = min($cap, AutomaticAllocation::perBusinessUnits($settings['monthly_budget'], $wallet, $inBusiness));
        if ($limit === 0 || ! InvestingStyle::limits((string) $deal['rating']['band'])) {
            return $limit;
        }
        $outstanding = 0;
        $distressed = 0;
        foreach ($exposure as $held) {
            $outstanding += $held['principal'];
            $bands[$held['campaign_id']] ??= (string) ($this->catalogue->card($held['campaign_id'])['rating']['band'] ?? 'Unrated');
            $distressed += InvestingStyle::limits($bands[$held['campaign_id']]) ? $held['principal'] : 0;
        }
        $businesses = count(array_unique(array_column($exposure, 'business_id')));

        return min($limit, AutomaticAllocation::styleUnits(InvestingStyle::from($settings['style']), $outstanding, $distressed, $businesses));
    }

    /**
     * Reserves and confirms the units as one ordinary purchase; a hold that cannot be confirmed is
     * released at once, so no money is left held.
     *
     * @param  Investor  $investor
     * @param  array<string, mixed>  $deal
     */
    private function buy(array $investor, array $deal, int $units, string $share): bool
    {
        $userId = $investor['user_id'];
        $revision = $investor['context_revision'];
        $campaignId = (string) $deal['campaign_id'];
        $reservationId = null;
        try {
            $held = $this->checkout->reserve($userId, $revision, $campaignId, (string) $units, (string) Str::uuid(), $this->admission->forReserve($userId, 1, 0));
            if (($held['code'] ?? null) !== 'RESERVATION_HELD') {
                return false;
            }
            $reservationId = (string) $held['data']['reservation_id'];
            $facts = $this->checkout->reservationFacts($userId, $revision, $campaignId, $reservationId);
            $confirmed = $this->checkout->confirm($userId, $revision, $campaignId, $reservationId, $facts['revision'],
                (string) $facts['terms']['disclosure_version'], $facts['disclosure_sha256'], (string) Str::uuid(), $this->admission->forConfirm($userId));
            if (($confirmed['code'] ?? null) !== 'RESERVATION_CONFIRMED') {
                $this->release($userId, $revision, $campaignId, $reservationId);

                return false;
            }
            DB::transaction(function () use ($investor, $deal, $campaignId, $reservationId, $units, $share, $confirmed): void {
                $this->store->record($investor['party_id'], $campaignId, $reservationId, $investor['settings']['id'], $units, $share);
                $this->notices->record($investor['party_id'], PartyNoticeKind::AutomaticCommitment, ['business' => (string) $deal['name'],
                    'label' => (string) $deal['rating']['band'], 'term_months' => (string) $deal['term_months'], 'rate_pct' => (string) $deal['rate_pct'],
                    'amount' => (string) ($units * AutomaticAllocation::UNIT), 'currency' => 'RWF', 'units' => (string) $units,
                    'commitment_id' => (string) $confirmed['data']['commitment_id'], 'campaign_id' => $campaignId],
                    'automatic-commitment:'.$reservationId);
            });

            return true;
        } catch (Throwable $failure) {
            report($failure);
            if ($reservationId !== null) {
                $this->release($userId, $revision, $campaignId, $reservationId);
            }

            return false;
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
