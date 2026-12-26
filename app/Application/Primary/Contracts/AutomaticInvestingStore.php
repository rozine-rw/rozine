<?php

declare(strict_types=1);

namespace App\Application\Primary\Contracts;

use App\Domain\Primary\AutomaticAllocation;

/**
 * A Party's automatic-investing settings and the facts the engine places money by (BRS v4.1 INV-R04,
 * INV-R07, INV-R10). Settings are versioned: a change appends a revision and the newest is in force,
 * so a commitment already made never changes with them. Grants nothing: the caller has checked who acts.
 *
 * @phpstan-import-type Place from AutomaticAllocation
 *
 * @phpstan-type Settings array{id: string, revision: int, enabled: bool, monthly_budget: int, style: string, reinvest: bool,
 *     excluded_sectors: list<string>, saved_at: string}
 * @phpstan-type SettingsInput array{enabled: bool, monthly_budget: int, style: string, reinvest: bool, excluded_sectors: list<string>}
 * @phpstan-type Investor array{party_id: string, user_id: int, context_revision: int, account_since: string, institution: bool, settings: Settings}
 * @phpstan-type Exposure array{campaign_id: string, business_id: string, principal: int}
 * @phpstan-type AdoptionInvestor array{party_id: string, institution: bool, since: string}
 * @phpstan-type Revision array{party_id: string, enabled: bool, monthly_budget: int, style: string, reinvest: bool, excluded_sectors: list<string>, saved_at: string}
 * @phpstan-type AutomaticCommitment array{id: string, campaign_id: string, reservation_id: string, commitment_id: string|null,
 *     units: int, unit_price: int, share: string, state: string, created_at: string}
 * @phpstan-type Standby array{id: string, party_id: string, campaign_id: string, settings_id: string, units: int, unit_price: int, placed_at: string}
 */
interface AutomaticInvestingStore
{
    /** The account's Party, or null for an account without one. */
    public function partyOf(int $userId): ?string;

    /** The monthly distribution an approved institution committed to at KYB, or null for anyone else. */
    public function institutionCommitment(string $partyId): ?int;

    /** @return Settings|null the settings in force, null while the Party never set any */
    public function current(string $partyId): ?array;

    /**
     * Appends the next revision of the Party's settings, under a lock on the Party so two saves never
     * take the same revision.
     *
     * @param  SettingsInput  $input
     * @return Settings
     */
    public function append(string $partyId, int $actorUserId, array $input): array;

    /**
     * Every Party whose settings in force are switched on, with the account that acts for it. A Party
     * with more than one account acts through its oldest.
     *
     * @return list<Investor>
     */
    public function enabled(): array;

    /**
     * The money waiting in the Party's main wallet and its queue places: what is available, split by
     * when it arrived, oldest money spent first. Sale proceeds never count (INV-R04); payouts count
     * only when "Reinvest balance" is on. Places count RWF 1,000 pieces (`AutomaticAllocation::QUEUE_UNIT`),
     * less what standby holds.
     *
     * @return array{wallet: int, places: list<Place>}
     */
    public function places(string $partyId, string $accountSince, bool $reinvest): array;

    /**
     * What the Party holds or has committed, per raise, with the raise's Business; a paper repaid in full holds nothing.
     *
     * @return list<Exposure>
     */
    public function exposure(string $partyId): array;

    /** The Business a raise is for. */
    public function businessOf(string $campaignId): string;

    /** Units automatic investing holds or committed in a raise in the given share: `automatic` (its first 12 hours, INV-R07) or `open`. */
    public function automaticUnits(string $campaignId, string $share): int;

    /** Marks a commitment as automatic, and the share it was made in. */
    public function record(string $partyId, string $campaignId, string $reservationId, string $settingsId, int $units, string $share): void;

    /**
     * The Party's newest automatic commitments with their state now.
     *
     * @return list<AutomaticCommitment>
     */
    public function recent(string $partyId, int $limit): array;

    /** Deposits and payouts that reached the Party's main wallet since the moment given (INV-R04 budget). */
    public function received(string $partyId, string $since): int;

    /**
     * Every Party with an active investor role, whether it is an approved institution, and since when
     * it has been an investor (ADM-R09).
     *
     * @return list<AdoptionInvestor>
     */
    public function investors(): array;

    /**
     * Every settings revision ever saved, oldest first per Party, so adoption can be read as of any moment.
     *
     * @return list<Revision>
     */
    public function revisions(): array;

    /**
     * Deposits and payouts that reached each Party's main wallet in `[from, to)`, by Party; a Party
     * that received nothing is left out.
     *
     * @return array<string, int>
     */
    public function receivedBetween(string $from, string $to): array;

    /** Whether standby was ever placed on the raise (INV-R11): it is placed once, when the raise first reaches 100%. */
    public function standbyPlaced(string $campaignId): bool;

    /**
     * Places standby on a raise, one row per investor in queue order.
     *
     * @param  list<array{party_id: string, settings_id: string, units: int}>  $standby
     */
    public function placeStandby(string $campaignId, array $standby): void;

    /**
     * Standby still waiting, with its unused units and its raise's unit price, in queue order: on one
     * raise, for one Party, or everywhere. Standby on a raise that funded or closed is no longer waiting: its money is back.
     *
     * @return list<Standby>
     */
    public function standby(?string $campaignId = null, ?string $partyId = null): array;

    /** Records that standby covered a withdrawal with this purchase. */
    public function useStandby(string $standbyId, string $reservationId, int $units): void;

    /** Ends standby that is still waiting: `released` when its raise funded or closed, `cancelled` by the investor. */
    public function endStandby(string $standbyId, string $kind): bool;

    /**
     * Standby not yet ended whose raise funded or closed, to record as released.
     *
     * @return list<Standby>
     */
    public function standbyToRelease(): array;
}
