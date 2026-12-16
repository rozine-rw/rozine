<?php

declare(strict_types=1);

namespace App\Infrastructure\Primary;

use App\Application\Business\Contracts\PrimaryCampaignSource;
use App\Application\Identity\GetIdentityContext;
use App\Application\Operations\Contracts\OperationRecords;
use App\Application\Operations\Contracts\PolicySettings;
use App\Application\Primary\Contracts\CampaignDisbursementProgress;
use App\Application\Primary\Contracts\CampaignFundingEvidence;
use App\Application\Primary\Contracts\CampaignReservationSummary;
use App\Application\Primary\Contracts\InvestorHoldings;
use App\Application\Primary\Contracts\PrimaryCheckout;
use App\Application\Primary\Contracts\PrimaryCommitmentView;
use App\Application\Primary\Contracts\PrimaryPurchaseIndex;
use App\Domain\Operations\CommandRejection;
use Brick\Math\BigDecimal;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * Reads the commitment through the Investor-authorized retained facts first; only then the
 * Party's own recorded confirmation and refund, and the campaign's title and lifecycle. Once the
 * campaign's funding is locked the commitment is `funded`, awaiting the disbursement or with its
 * payout in flight, until the Holding issued from it makes it `issued`. When the campaign expired
 * or failed its closing, the closure's refund makes it `expired` or `failed_closing`, with the
 * wallet's receipt for that refund (`cancelled` by the Business if a cancellation ever returned
 * one). A closure that returned nothing to this purchase leaves it refused. While the raise is open
 * and below 100%, or within its own 12-hour cooling-off (BRS v4.1 INV-R08) at any fill, a `confirmed`
 * commitment lists `primary.cancel`: its Investor may withdraw it (INV-R03).
 *
 * @phpstan-import-type OperationRecord from OperationRecords
 */
final readonly class EloquentPrimaryCommitmentView implements PrimaryCommitmentView
{
    public function __construct(private PrimaryPurchaseIndex $index, private PrimaryCheckout $checkout, private PrimaryCampaignSource $campaigns,
        private CampaignFundingEvidence $fundings, private OperationRecords $operations, private GetIdentityContext $identity, private InvestorHoldings $holdings,
        private CampaignDisbursementProgress $disbursements, private CampaignReservationSummary $summary, private PolicySettings $policies) {}

    public function show(int $userId, ?int $contextRevision, string $commitmentId): array
    {
        $target = $this->index->commitment($commitmentId);
        $context = $contextRevision ?? (int) $this->identity->handle($userId)['context_revision'];
        $facts = $this->checkout->commitmentFacts($userId, $context, $target['campaign_id'], $commitmentId);
        $confirmation = $facts['confirmation'];
        if ($confirmation === null || $confirmation['commitment_id'] !== $commitmentId || $facts['reservation_id'] !== $target['reservation_id']) {
            throw new RuntimeException('COMMITMENT_INTEGRITY_FAILED');
        }
        $actor = 'party:'.$facts['party_id'];
        $confirmed = array_find($this->operations->forTarget($actor, 'primary.confirm', 'primary_reservation', $facts['reservation_id']),
            fn (array $operation): bool => $operation['operation_id'] === $confirmation['operation_id']);
        if ($confirmed === null || ($confirmed['result']['status'] ?? null) !== 'completed'
            || ($confirmed['result']['data']['commitment_id'] ?? null) !== $commitmentId) {
            throw new RuntimeException('COMMITMENT_INTEGRITY_FAILED');
        }
        $refunds = array_values(array_filter($this->operations->forTarget($actor, 'primary.refund', 'primary_reservation', $facts['reservation_id']),
            fn (array $operation): bool => ($operation['result']['status'] ?? null) === 'completed'));
        $refund = $refunds[0] ?? null;
        if (count($refunds) > 1 || ($refund !== null && (($refund['result']['data']['commitment_id'] ?? null) !== $commitmentId
            || ($refund['result']['data']['amount'] ?? null) !== $facts['principal']['amount']))) {
            throw new RuntimeException('COMMITMENT_INTEGRITY_FAILED');
        }
        $campaign = $this->campaigns->presentation($facts['campaign_id']);
        $units = $facts['units'];
        $returned = $refund === null && $campaign['closure'] !== null
            ? $this->closureRefund($actor, $facts['campaign_id'], $facts['reservation_id'], $facts['principal'], $units, $facts['terms']['policy_version'])
            : null;
        $funded = $refund === null && $returned === null && $this->fundings->find($facts['campaign_id']) !== null;
        $holding = $funded ? $this->holdings->ofCommitment($userId, $commitmentId) : null;
        $state = match (true) {
            $refund !== null => 'cancelled',
            $returned !== null => $campaign['closure'],
            $holding !== null => 'issued',
            $funded => 'funded',
            default => 'confirmed',
        };
        $inFlight = $state === 'funded' ? $this->disbursements->inFlight($facts['campaign_id']) : null;
        $coolingFrom = $this->standbyPlacedAt($facts['reservation_id']) ?? (string) $confirmation['confirmed_at'];
        $coolingStart = CarbonImmutable::parse($coolingFrom);
        $coolingUntil = $coolingStart->addHours($this->policies->valueAt('cooling_off_hours', $coolingStart));
        $cancellable = $state === 'confirmed' && $campaign['closure'] === null && $this->raising($facts['campaign_id'], $coolingUntil);

        return ['identity_context_revision' => $context, 'commitment' => ['id' => $commitmentId, 'revision' => $facts['revision'],
            'campaign_id' => $facts['campaign_id'], 'reservation_id' => $facts['reservation_id'], 'deal_name' => $campaign['business'],
            'units' => $units, 'ordinals' => $facts['ordinal_ranges'], 'principal' => $facts['principal'], 'rights' => $facts['rights'],
            'state' => $state, 'cancelled_by' => $refund !== null ? 'investor' : ($returned !== null && $campaign['closure'] === 'cancelled' ? 'business' : null), 'closing' => match (true) {
                $state !== 'funded' => null,
                $inFlight === null => ['stage' => 'awaiting_disbursement'],
                default => ['stage' => 'in_flight', 'provider' => $inFlight],
            },
            'terms' => $facts['terms'],
            'confirmation' => $this->receipt($confirmed, $commitmentId, 'RZC-', $confirmation['confirmed_at'], $facts['principal'], $units,
                $facts['terms']['policy_version'], $facts['terms']['disclosure_version']),
            'refund' => $refund === null ? $returned : $this->receipt($refund, $refund['operation_id'], 'RZF-', $refund['recorded_at'],
                ['currency' => 'RWF', 'amount' => $facts['principal']['amount']], $units, (string) $refund['result']['policy_version'], null),
            // Once issued, the maturity is the Holding's last due date (QA #1089).
            'holding' => $holding === null ? null : ['id' => $holding['id'],
                'maturity_on' => $holding['schedule'] === [] ? null : $holding['schedule'][array_key_last($holding['schedule'])]['due_on']],
            // Its 12-hour cooling-off (BRS v4.1 INV-R08): only while the withdrawal is offered and the cooling-off
            // still runs and ends before the raise does, so the page never promises a withdrawal the raise won't allow.
            'cooling_off_until' => $cancellable && $coolingUntil->isFuture() && $coolingUntil->lte($this->campaigns->raise($facts['campaign_id'])['expires_at'])
                ? $coolingUntil->utc()->toIso8601String() : null,
            'allowed_actions' => $cancellable ? ['primary.cancel'] : []]];
    }

    /** When the standby this purchase used was placed: its cooling-off counts from then (BRS v4.1 INV-R08, INV-R11). */
    private function standbyPlacedAt(string $reservationId): ?string
    {
        $placedAt = DB::table('automatic_standby_events')->join('automatic_standby', 'automatic_standby.id', '=', 'automatic_standby_events.standby_id')
            ->where('automatic_standby_events.primary_reservation_id', $reservationId)->value('automatic_standby.placed_at');

        return is_string($placedAt) ? $placedAt : null;
    }

    /**
     * Whether the raise is still below 100% and open, so a commitment in it may be withdrawn
     * (INV-R03). The withdrawal command decides again under its locks; this only offers it.
     */
    private function raising(string $campaignId, CarbonImmutable $coolingUntil): bool
    {
        $raise = $this->campaigns->raise($campaignId);
        $committed = $this->summary->read($campaignId, now('UTC')->toDateTimeImmutable())['committed_principal'];
        $cooling = $coolingUntil->isFuture();

        return now()->lt($raise['expires_at']) && ($cooling || BigDecimal::of($committed)->isLessThan($raise['principal']));
    }

    /**
     * The refund a campaign closure returned to this purchase: the `primary_refund` posting the
     * closure bound to its reservation (the closure evidence has already verified the binding and
     * its amount), as the wallet's receipt for it, against the reserve request that opened the
     * purchase. A closure that bound no return to it (a legacy closure recorded before cash returns
     * were bound) leaves the commitment refused.
     *
     * @param  array{currency: string, amount: string}  $principal
     * @return array<string, mixed>
     */
    private function closureRefund(string $actor, string $campaignId, string $reservationId, array $principal, string $units, string $policyVersion): array
    {
        $return = (array) (DB::selectOne("SELECT r.return_entry_id, r.origin_operation_id, e.created_at FROM primary_campaign_closure_returns r
            JOIN ledger_entries e ON e.id = r.return_entry_id WHERE r.primary_reservation_id = ? AND r.return_kind = 'primary_refund'", [$reservationId])
            ?? throw new CommandRejection('COMMITMENT_STATE_UNAVAILABLE', 409));
        $recorded = CarbonImmutable::parse((string) $return['created_at'])->setTimezone((string) config('app.timezone'))->toIso8601String();
        $origin = array_find($this->operations->forTarget($actor, 'primary.reserve', 'campaign', $campaignId),
            fn (array $operation): bool => $operation['operation_id'] === $return['origin_operation_id']) ?? throw new RuntimeException('COMMITMENT_INTEGRITY_FAILED');
        $entryId = (string) $return['return_entry_id'];

        return ['receipt_id' => $entryId, 'operation_id' => $origin['operation_id'], 'request_id' => $origin['request_id'], 'code' => 'COMMITMENT_REFUNDED',
            'recorded_at' => $recorded, 'amount' => $principal, 'units' => $units, 'reference' => 'RZW-'.strtoupper(substr($entryId, -10)), 'revision' => 1,
            'policy_version' => $policyVersion, 'disclosure_version' => null];
    }

    /**
     * @param  OperationRecord  $operation
     * @param  array{currency: string, amount: string}  $amount
     * @return array<string, mixed>
     */
    private function receipt(array $operation, string $receiptId, string $prefix, string $recordedAt, array $amount, string $units,
        string $policyVersion, ?string $disclosureVersion): array
    {
        return ['receipt_id' => $receiptId, 'operation_id' => $operation['operation_id'], 'request_id' => $operation['request_id'],
            'code' => $operation['result']['code'], 'recorded_at' => $recordedAt, 'amount' => $amount, 'units' => $units,
            'reference' => $prefix.strtoupper(substr($receiptId, -10)), 'revision' => $operation['result']['revision'],
            'policy_version' => $policyVersion, 'disclosure_version' => $disclosureVersion];
    }
}
