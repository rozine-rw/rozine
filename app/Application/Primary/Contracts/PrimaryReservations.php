<?php

declare(strict_types=1);

namespace App\Application\Primary\Contracts;

use App\Application\Primary\PrimaryCampaignReturns;
use App\Application\Primary\PrimaryFundingCandidate;
use App\Application\Primary\ReservationConfirmation;
use App\Application\Primary\ReservationRefund;
use App\Application\Primary\ReservationRelease;
use App\Application\Primary\ReservedCheckout;
use App\Domain\Primary\PrimaryTerms;
use App\Domain\Primary\UnitRights;
use Closure;

/** Internal persistence boundary; no HTTP checkout is activated by this port.
 * @phpstan-type PurchaseFacts array{reservation_id: string, campaign_id: string, party_id: string, publication_sha256: string, root_sha256: string, revision: int, revision_sha256: string, state: string, starts_at: string, expires_at: string, units: string, ordinal_ranges: list<array{first: string, last: string}>, principal: array{currency: string, amount: string}, rights: array<string, mixed>, terms: array<string, mixed>, disclosure_sha256: string, confirmation: null|array{commitment_id: string, operation_id: string, confirmed_at: string}}
 */
interface PrimaryReservations
{
    /**
     * Every commitment, manual or automatic, may be withdrawn for a full refund for this long after it
     * is confirmed, even once its raise is fully committed; money reaches the Business only after the
     * last commitment's cooling-off ended (BRS v4.1 INV-R08, NOTE-R04). This is the BRS length; both founders may
     * lengthen it on the Policies page (`cooling_off_hours`), and each commitment keeps the length in force when it started.
     */
    public const int COOLING_OFF_HOURS = 12;

    /**
     * Requires the caller's transaction and retained Business/current Investor/Party authority,
     * acquired before this call. Scopes the native target before decryption, then authenticates
     * the complete original root/revision history and confirmation binding under shared root
     * and commitment locks. Returns historical rights and disclosures, including terminal and
     * recycled roots. No cash, occupancy, funding, Holding or current admission is asserted;
     * time alone never changes the retained state. No journal, wallet or feed writes occur.
     *
     * @return PurchaseFacts
     */
    public function reservationFacts(string $campaignId, string $partyId, string $reservationId): array;

    /** Same authority and historical-only contract as reservationFacts().
     * @return PurchaseFacts
     */
    public function commitmentFacts(string $campaignId, string $partyId, string $commitmentId): array;

    /**
     * Requires the caller's transaction, journal operation and authorized canonical Party.
     * Activation requires a verified caller authority/Business lock order; authority evidence
     * stays locked through commit. Successful journal replay precedes this call. This port takes
     * Business → campaign → reservations/commitments in stable id order → all affected
     * prior/new wallets in Party order → ledger. The caller retains all required staff/Party
     * authority locks before entering this boundary; admission must not invert that order.
     * All new evidence and cash movements roll back together, even if the caller catches a refusal.
     *
     * The required server-side admission callback checks current eligibility, connected parties,
     * global exposure and fee-tier policy under the retained locks. It returns explicit disclosed
     * terms or refuses; this port supplies no permissive policy fallback. It must not send external
     * effects. The campaign input is retained publication evidence, not current eligibility.
     *
     * Reservation creation counts the shared live claim set, including overdue holds and
     * confirmed refunds. Only full replayed held release/expiry plus original full principal
     * return may create immutable retirement and per-ordinal successor generations. Original
     * claims and every root/revision remain retained. Retirement, successor and hold are atomic;
     * a SELECT-only summary never creates retirement evidence.
     *
     * @param  Closure(UnitRights, array<string, mixed>): PrimaryTerms  $admit
     */
    public function reserve(string $campaignId, string $partyId, string $originOperationId, string $units, Closure $admit): ReservedCheckout;

    /**
     * Same transaction, authority, admission and lock requirements as reserve().
     * Changed fees/disclosures append a held revision, requiring a new acknowledgement;
     * they never extend the deadline or move cash. Matching current acknowledgement
     * atomically creates the commitment and moves the original hold to committed.
     * Expired holds refuse here; the caller records the refusal, then expires the hold in
     * the same outer transaction. Time alone never retires inventory.
     *
     * @param  Closure(UnitRights, array<string, mixed>): PrimaryTerms  $admit
     */
    public function confirm(string $campaignId, string $reservationId, string $partyId, string $operationId,
        int $expectedRevision, string $disclosureVersion, string $disclosureSha256, Closure $admit): ReservationConfirmation;

    /**
     * Same transaction, authority, admission and lock requirements as confirm(), and writes nothing.
     * Whether admitting the held reservation again now would change its disclosed terms, so a
     * whole-cart confirmation can requote every changed line without confirming any other. A
     * reservation that is no longer held or admissible refuses exactly as confirm() would.
     *
     * @param  Closure(UnitRights, array<string, mixed>): PrimaryTerms  $admit
     */
    public function requotes(string $campaignId, string $reservationId, string $partyId, Closure $admit): bool;

    /**
     * Requires current caller authority, its outer transaction and journal operation.
     * A release returns the original held principal without new admission. A confirmed
     * commitment refuses; a released hold is idempotent. Expiry refuses for the caller
     * to retain its rejected receipt before invoking expire() in the outer transaction.
     */
    public function release(string $campaignId, string $reservationId, string $partyId, string $operationId, int $expectedRevision): ReservationRelease;

    /**
     * Requires the caller transaction and Business-first authority order. Locks the unclosed
     * campaign, all reservation roots then commitments by id, and all wallets by Party id.
     * The publication deadline may have elapsed; replayed confirmation history must still
     * prove each purchase occurred within its original half-open hold/publication window.
     * Verifies complete retained rights and original committed cash without posting or
     * declaring funding. Returned/issued cash refuses. The caller must keep these locks
     * while checking current eligibility/policy/destination and recording any funding.
     */
    public function lockFundingCandidate(string $campaignId): PrimaryFundingCandidate;

    /**
     * Requires the authorized closing caller's outer READ COMMITTED transaction. Verifies
     * every retained root, confirmation and exact original cash return under Business →
     * campaign → roots → commitments → Party-sorted wallet locks. Live holds, unreturned
     * commitments and funded campaigns refuse. Publication expiry does not remove evidence.
     * All roots must be settled; this port moves no cash, creates no closing cause, releases
     * no exposure and recycles no ordinals. The caller must retain the locks while recording
     * a separately guarded closure and its exact return bindings in the same transaction.
     */
    public function lockReturnedCampaign(string $campaignId): PrimaryCampaignReturns;

    /**
     * Requires the caller transaction and a new system-expiry closure ID. Returns exact
     * original cash for a partially funded expired campaign, preserving immutable purchase
     * history. Fully committed campaigns defer to funding settlement; retained funding refuses.
     * Business → campaign → roots/commitments → Party-sorted wallets. A durable system cause
     * requires the matching guarded expiry closure at outer commit, so this cannot commit alone.
     * Returns command-local subjects only for newly posted refunds/releases, without recording
     * feed rows. The closing caller must finish every financial and closure write before flushing
     * these advisory notifications in deterministic Party/reservation order in that same transaction.
     * The subjects provide no retained cash, closing, current-authority or ordinal-reuse evidence.
     *
     * @return list<array{party_id: string, reservation_id: string}>
     */
    public function settleExpiredCampaign(string $campaignId, string $closureId): array;

    /**
     * Requires the caller transaction. Refunds every confirmed commitment of an unfunded raise in
     * full, whatever its fill, because the Business missed its current note's final instalment
     * (BRS v4.1 REP-R03, REP-R06). Each Investor is told why. A live hold defers the cancellation
     * (CAMPAIGN_SETTLEMENT_REQUIRED) until it expires; retained funding refuses. The caller records
     * the guarded `missed_final` closure in the same transaction and flushes the returned subjects.
     *
     * @return list<array{party_id: string, reservation_id: string}>
     */
    public function settleMissedFinalCampaign(string $campaignId): array;

    /**
     * Requires the caller transaction. The caller authorizes and retains its actor journal
     * command or bound system expiry cause; this primitive does not authenticate that cause.
     * Before retained full funding, returns exact confirmed principal fee-free under Business → campaign →
     * root → commitment → wallet gates. Confirmation history remains immutable; cash replay
     * is idempotent. Publication/hold expiry does not remove the right to return unissued cash.
     * This primitive neither closes the campaign nor releases exposure or recycles ordinals.
     */
    public function refund(string $campaignId, string $reservationId, string $partyId, int $expectedRevision): ReservationRefund;

    /**
     * The Investor's own withdrawal of a commitment before its raise fills (BRS v3.0 INV-R03,
     * LED-R02). Requires the caller transaction, which authorizes the Investor and journals the
     * command. Under the campaign's open lock, Business → campaign → all roots → commitments →
     * wallet, it refuses `COMMITMENT_LOCKED` once the live confirmed units reach 100% of the raise
     * (funded or not) and the commitment's own 12-hour cooling-off (INV-R08) has ended, and `CAMPAIGN_CLOSED` once the raise closed or its window elapsed. Otherwise
     * it refunds the exact principal fee-free, as `refund`, and retires the commitment's claim so
     * other Investors can take the withdrawn units. A replay returns the retained refund.
     */
    public function withdraw(string $campaignId, string $reservationId, string $partyId, int $expectedRevision): ReservationRefund;

    /**
     * Examines at most limit overdue, nonterminal candidates. Unfailed candidates go
     * first in deadline/id order, then failed ones in oldest-attempt/deadline/id order.
     * Invoke without an outer transaction so each candidate commits independently.
     * Failures roll back that candidate, retain retry metadata and log its identity;
     * remaining candidates still run, then the first error is rethrown. Successful
     * expiry evidence stays immutable and the failure metadata never authorizes cash.
     * Returns the number newly expired; concurrent terminal transitions are harmless skips.
     */
    public function expireDue(int $limit): int;

    /**
     * Requires an outer transaction. Returns null for not-yet-due or terminal holds.
     * The system expiry path supplies no actor operation. Actor-driven expiry supplies
     * only its retained rejected RESERVATION_EXPIRED receipt. Neither recycles ordinals
     * nor refunds a confirmed commitment. Business → campaign → root → wallet → ledger.
     */
    public function expire(string $campaignId, string $reservationId, ?string $operationId = null): ?ReservationRelease;
}
