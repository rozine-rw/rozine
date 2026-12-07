<?php

declare(strict_types=1);

namespace App\Infrastructure\Auditor;

use App\Application\Auditor\Contracts\AuditCoverage;
use App\Application\Auditor\Contracts\AuditEngagementStore;
use App\Domain\Auditor\AccreditationProfile;
use App\Domain\Auditor\AuditorDispatch;
use App\Models\AuditAssignment;
use App\Models\AuditAssignmentVersion;
use App\Models\AuditorProfile;
use App\Models\BusinessContactVersion;
use Carbon\CarbonImmutable;
use DateTimeImmutable;
use Illuminate\Support\Facades\DB;

/**
 * Coverage from the same facts dispatch reads: the partners' profiles (with the districts they
 * accept) and engagement acceptances, run through `AuditorDispatch::reasons` for every district of
 * Rwanda with no Business-specific conflict or rotation, and each partner's audits accepted since
 * Monday in Kigali against their weekly limit, counted as dispatch counts them. Each Business's registered
 * district gives that district's Business and open-audit counts. Every partner who accepts a
 * district is listed there with the first reason dispatch would pass them over, so a district a
 * partner accepts but cannot serve yet says why.
 */
final class EloquentAuditCoverage implements AuditCoverage
{
    public function __construct(private AuditEngagementStore $engagements, private AuditorDispatch $dispatch, private AccreditationProfile $accreditation) {}

    public function districts(DateTimeImmutable $now): array
    {
        $businesses = DB::table('business_profiles')->orderBy('id')->selectRaw("id, profile->>'district' AS district")->get();
        $profiles = AuditorProfile::query()->orderBy('party_id')->get();
        $ids = array_values($profiles->map(fn (AuditorProfile $profile): string => $profile->party_id)->all());
        $acceptances = $this->engagements->withCurrentAcceptances($ids, fn (array $acceptances): array => $acceptances);
        $contacts = BusinessContactVersion::query()->whereIn('business_id', $businesses->pluck('id'))->orderBy('business_id')->orderByDesc('version')->get()->unique('business_id')->keyBy('business_id');
        $active = AuditAssignment::query()->whereIn('party_id', $ids)->where('status', 'accepted')->get(['party_id'])->countBy('party_id');
        $weekly = AuditAssignmentVersion::query()->whereIn('party_id', $ids)->where('status', 'accepted')
            ->where('created_at', '>=', CarbonImmutable::instance($now)->setTimezone('Africa/Kigali')->startOfWeek()->utc())
            ->get(['assignment_id', 'party_id'])->unique(fn (AuditAssignmentVersion $version): string => $version->assignment_id.'|'.$version->party_id)
            ->countBy('party_id');
        $open = AuditAssignment::query()->whereIn('business_id', $businesses->pluck('id'))->whereIn('status', ['offered', 'accepted', 'operations'])
            ->get(['business_id'])->countBy('business_id');

        /** @var array<string, list<string>> $located the Businesses registered in each district */
        $located = [];
        foreach ($businesses as $business) {
            $saved = $contacts->get((string) $business->id)?->payload['district'] ?? null;
            $located[is_string($saved) && $saved !== '' ? $saved : (string) $business->district][] = (string) $business->id;
        }
        $states = $profiles->mapWithKeys(fn (AuditorProfile $profile): array => [$profile->party_id => $this->accreditation->normalize($profile->state)]);
        $people = DB::table('users')->whereIn('party_id', $ids)->whereNull('closed_at')->orderBy('id')->get(['party_id', 'name'])
            ->unique('party_id')->pluck('name', 'party_id');

        $districts = [];
        /** @var array<string, list<string>> $provinces */
        $provinces = config('rwanda.districts');
        foreach ($provinces as $province => $names) {
            foreach ($names as $district) {
                $partners = 0;
                $accepting = [];
                foreach ($states as $partyId => $state) {
                    $candidate = ['id' => (string) $partyId, 'standing' => $state['standing'], 'engagement' => $acceptances[$partyId] ?? null,
                        'accepting' => $state['accepting'], 'active_count' => (int) $active->get($partyId, 0), 'consecutive_reports' => 0,
                        'last_assigned_at' => null, 'districts' => $state['districts'], 'business_district' => $district,
                        'accepted_this_week' => (int) $weekly->get($partyId, 0), 'max_jobs_per_week' => $state['max_jobs_per_week'],
                        'financial_interest' => false, 'current_role_tie' => false, 'role_tie_ended_at' => null, 'family_or_business_conflict' => false, 'unresolved_conflict' => false];
                    $reasons = $this->dispatch->reasons($candidate, $now);
                    if ($reasons === []) {
                        $partners++;
                    }
                    if (AuditorDispatch::covers($state['districts'], $district)) {
                        $accepting[] = ['party_id' => (string) $partyId, 'name' => (string) $people->get($partyId, ''), 'reason' => $reasons[0] ?? null];
                    }
                }
                $here = $located[$district] ?? [];
                $districts[] = ['district' => $district, 'province' => $province, 'businesses' => count($here), 'active_partners' => $partners,
                    'audits_open' => array_sum(array_map(fn (string $id): int => (int) $open->get($id, 0), $here)), 'covered' => $partners > 0,
                    'partners' => $accepting];
            }
        }

        return $districts;
    }
}
