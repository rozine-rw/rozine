<?php

declare(strict_types=1);

namespace App\Application\Primary;

use App\Application\Identity\Contracts\PartyNotices;
use App\Application\Primary\Contracts\AutomaticInvestingStore;
use App\Application\Primary\Contracts\PrimaryAdmission;
use App\Application\Primary\Contracts\PrimaryCheckout;
use App\Domain\Identity\PartyNoticeKind;
use App\Domain\Primary\AutomaticAllocation;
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
    public function __construct(private AutomaticInvestingStore $store, private PrimaryCheckout $checkout, private PrimaryAdmission $admission,
        private ReadyAutomaticMoney $ready, private PartyNotices $notices) {}

    /** @return array{raises: int, commitments: int, units: int, failures: int} */
    public function handle(): array
    {
        $result = ['raises' => 0, 'commitments' => 0, 'units' => 0, 'failures' => 0];
        $raises = $this->ready->openRaises();
        [$investors, $places, $wallets] = $this->ready->queue();
        if ($places === []) {
            return $result;
        }
        $exposure = array_map(fn (array $investor): array => $this->store->exposure($investor['party_id']), $investors);
        $bands = [];
        foreach ($raises as ['deal' => $deal, 'room' => $room, 'share' => $share]) {
            $campaignId = (string) $deal['campaign_id'];
            if ($room > 0 && $places !== []) {
                $result['raises']++;
                $businessId = $this->store->businessOf($campaignId);
                $limits = [];
                foreach ($investors as $partyId => $investor) {
                    $limits[$partyId] = $this->ready->raiseLimit($investor, $deal, $businessId, $wallets[$partyId], $exposure[$partyId], $bands);
                }
                foreach (AutomaticAllocation::allocate($room, $places, $limits) as $partyId => $units) {
                    $bought = $this->buy($investors[$partyId], $deal, $units, $share);
                    $exposure[$partyId] = $bought ? [...$exposure[$partyId], ['campaign_id' => $campaignId, 'business_id' => $businessId,
                        'principal' => $units * AutomaticAllocation::UNIT]] : $exposure[$partyId];
                    $result['commitments'] += $bought ? 1 : 0;
                    $result['units'] += $bought ? $units : 0;
                    $result['failures'] += $bought ? 0 : 1;
                }
            }
        }

        return $result;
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
            $this->store->record($investor['party_id'], $campaignId, $reservationId, $investor['settings']['id'], $units, $share);
            $this->notices->record($investor['party_id'], PartyNoticeKind::AutomaticCommitment, ['business' => (string) $deal['name'],
                'label' => (string) $deal['rating']['band'], 'term_months' => (string) $deal['term_months'], 'rate_pct' => (string) $deal['rate_pct'],
                'amount' => (string) ($units * AutomaticAllocation::UNIT), 'currency' => 'RWF', 'units' => (string) $units,
                'commitment_id' => (string) $confirmed['data']['commitment_id'], 'campaign_id' => $campaignId],
                'automatic-commitment:'.$reservationId);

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
