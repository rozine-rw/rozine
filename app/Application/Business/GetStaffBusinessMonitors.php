<?php

declare(strict_types=1);

namespace App\Application\Business;

use App\Application\Business\Contracts\BusinessProspectuses;
use App\Application\Business\Contracts\RepeatRaiseHistory;
use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Operations\Contracts\PlatformFeatures;
use App\Application\Operations\Contracts\PlatformPauses;
use App\Application\Operations\Contracts\PolicySettings;
use App\Domain\Business\RepeatRaiseWait;
use App\Domain\Operations\PlatformFeature;
use App\Domain\Operations\PlatformSwitch;
use Carbon\CarbonImmutable;

/**
 * The read-only monitors of BRS v4.2 APP-D01 in a Business's staff view (#821), so staff can answer
 * "why isn't my raise live?" without touching anything:
 * - prospectus: which PRO-R03 gates the latest submitted application's prospectus passes, with the
 *   fix for each that fails (no staff role can change a prospectus);
 * - raise: each open raise with the end of its 30-day clock, whether a pause of this business stops
 *   investing in it (OD-30: a paused raise keeps its commitments and its clock), and why a new raise
 *   may not open now (a pause of new raises or of the business);
 * - repeat: the automatic wait before its next raise (REP-R03, REP-R06), with the day it ends.
 *
 * @phpstan-import-type StaffGates from BusinessProspectuses
 * @phpstan-import-type Wait from RepeatRaiseWait
 * @phpstan-import-type Note from \App\Application\Business\Contracts\BusinessDirectoryStore
 *
 * @phpstan-type Monitors array{
 *     prospectus: StaffGates|null,
 *     raise: array{open: list<array{campaign_id: string, title: string, closes_at: string}>, business_paused: bool, new_raise_refusal: string|null},
 *     repeat: Wait|null
 * }
 */
final readonly class GetStaffBusinessMonitors
{
    public function __construct(private AuthorizeStaffPermission $staff, private BusinessProspectuses $prospectuses, private RepeatRaiseHistory $history,
        private PlatformPauses $pauses, private PlatformFeatures $features, private PolicySettings $policies) {}

    /**
     * @param  list<Note>  $notes  the Business's notes as the directory reads them
     * @return Monitors
     */
    public function handle(int $staffUserId, string $businessId, array $notes): array
    {
        $this->staff->check($staffUserId, 'businesses.view');
        $history = $this->history->forBusiness($businessId);
        $open = array_values(array_filter($notes, fn (array $note): bool => $note['status'] === 'active'));

        return ['prospectus' => $this->prospectuses->staffGates($businessId),
            'raise' => ['open' => array_map(fn (array $note): array => ['campaign_id' => $note['id'], 'title' => $note['title'], 'closes_at' => $note['closes_at']], $open),
                'business_paused' => $this->pauses->paused(PlatformSwitch::Business, $businessId), 'new_raise_refusal' => $this->pauses->newRaiseRefusal($businessId)],
            'repeat' => RepeatRaiseWait::judge($history['notes'], $history['failed_raises'], CarbonImmutable::now('Africa/Kigali')->toDateString(),
                $this->features->enabled(PlatformFeature::FinalMonthRaise), $this->policies->value('max_notes'))];
    }
}
