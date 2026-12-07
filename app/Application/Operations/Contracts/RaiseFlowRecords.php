<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

/**
 * The raises and commitments behind the raise flow page (BRS v4.1 ADM-R11).
 *
 * @phpstan-type RaiseFacts array{id: string, business: string, principal: int, units: int, live_at: string, approved_at: ?string,
 *     funded_at: ?string, disbursed_at: ?string}
 * @phpstan-type CommitmentFacts array{campaign_id: string, units: int, share: ?string, confirmed_at: string, standby_at: ?string,
 *     withdrawn_at: ?string}
 * @phpstan-type StandbyFacts array{campaign_id: string, placed_at: string, ended_at: ?string, used: int}
 */
interface RaiseFlowRecords
{
    /**
     * Raises listed since the given time, oldest first. approved_at is set only for a raise the opening check scheduled.
     *
     * @return list<RaiseFacts>
     */
    public function raises(string $since): array;

    /**
     * Every confirmed commitment in those raises, withdrawn ones included. share is null for a manual commitment.
     *
     * @param  list<string>  $campaignIds
     * @return list<CommitmentFacts>
     */
    public function commitments(array $campaignIds): array;

    /**
     * Standby placed in those raises: when it ended (released or cancelled) and how many places it refilled.
     *
     * @param  list<string>  $campaignIds
     * @return list<StandbyFacts>
     */
    public function standby(array $campaignIds): array;
}
