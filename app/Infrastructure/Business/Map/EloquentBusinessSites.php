<?php

declare(strict_types=1);

namespace App\Infrastructure\Business\Map;

use App\Application\Auditor\WithAcceptedAuditAssignment;
use App\Application\Business\Contracts\BusinessContacts;
use App\Application\Business\WithBusinessAuthority;
use App\Application\Map\Contracts\BusinessSites;
use App\Domain\Map\SitePin;
use App\Domain\Operations\CommandRejection;
use App\Models\BusinessCampaign;
use App\Models\BusinessProfile;
use App\Models\BusinessSite;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

/**
 * Verified business locations in `business_sites`, and the business's map choice on its profile.
 * Every partner write runs inside the accepted assignment's own locks; the database refuses any
 * edit to a pin's place, so a move always ends the old pin and adds a new one.
 *
 * @phpstan-import-type Site from BusinessSites
 * @phpstan-import-type AuditorSites from BusinessSites
 */
final readonly class EloquentBusinessSites implements BusinessSites
{
    public function __construct(
        private WithAcceptedAuditAssignment $assignments,
        private WithBusinessAuthority $authority,
        private BusinessContacts $contacts,
    ) {}

    public function forAuditor(int $userId, int $contextRevision, string $assignmentId): array
    {
        return $this->assignments->read($userId, $contextRevision, $assignmentId,
            fn (array $assignment): array => $this->present($assignment['business_id']));
    }

    public function pin(int $userId, int $contextRevision, string $assignmentId, ?string $replacesId, array $input, string $requestId): array
    {
        return $this->assignments->handle($userId, $contextRevision, $assignmentId, function (array $assignment) use ($userId, $replacesId, $input, $requestId): array {
            $businessId = $assignment['business_id'];
            DB::select('SELECT pg_advisory_xact_lock(hashtextextended(?, 0))', ['business-sites|'.$businessId]);
            if (BusinessSite::query()->where('assignment_id', $assignment['id'])->where('request_id', $requestId)->exists()) {
                return $this->present($businessId);
            }
            $pin = SitePin::fromInput($input, self::districts());
            $now = CarbonImmutable::now('UTC')->startOfSecond();
            if ($replacesId !== null) {
                $this->end($businessId, $replacesId, 'moved', $now);
            }
            $site = new BusinessSite;
            $site->forceFill([...$pin, 'business_id' => $businessId, 'assignment_id' => $assignment['id'], 'pinned_by_user_id' => $userId,
                'pinned_at' => $now, 'replaces_id' => $replacesId, 'request_id' => $requestId])->save();

            return $this->present($businessId);
        });
    }

    public function close(int $userId, int $contextRevision, string $assignmentId, string $siteId): array
    {
        return $this->assignments->handle($userId, $contextRevision, $assignmentId, function (array $assignment) use ($siteId): array {
            DB::select('SELECT pg_advisory_xact_lock(hashtextextended(?, 0))', ['business-sites|'.$assignment['business_id']]);
            $this->end($assignment['business_id'], $siteId, 'closed', CarbonImmutable::now('UTC')->startOfSecond());

            return $this->present($assignment['business_id']);
        });
    }

    public function forOwner(string $businessId): array
    {
        return array_map(fn (array $site): array => ['id' => $site['id'], 'label' => $site['label'], 'street' => $site['street'],
            'district' => $site['district'], 'sells_direct' => $site['sells_direct'], 'pinned_at' => $site['pinned_at']], $this->current($businessId));
    }

    public function located(string $businessId): array
    {
        return $this->current($businessId);
    }

    public function businessesOf(array $campaignIds): array
    {
        /** @var array<string, string> $businesses */
        $businesses = $campaignIds === [] ? [] : BusinessCampaign::query()->whereIn('id', array_values(array_unique($campaignIds)))->pluck('business_id', 'id')->all();

        return $businesses;
    }

    public function visibility(string $businessId): ?string
    {
        $value = BusinessProfile::query()->whereKey($businessId)->value('map_visibility');

        return match ($value) {
            'exact', 'district', 'hidden' => $value,
            default => null,
        };
    }

    public function choose(int $userId, int $contextRevision, string $businessId, string $visibility): string
    {
        if (! in_array($visibility, SitePin::VISIBILITIES, true)) {
            throw new CommandRejection('VALIDATION_FAILED', 422, fieldErrors: ['map_visibility' => ['Choose Exact pin, District only or Hidden.']]);
        }

        return $this->authority->handle($userId, $contextRevision, $businessId, 'business.profile.update', null,
            function (array $business) use ($visibility): string {
                BusinessProfile::query()->whereKey($business['id'])->lockForUpdate()->firstOrFail();
                DB::table('business_profiles')->where('id', $business['id'])->update(['map_visibility' => $visibility, 'map_visibility_set_at' => now('UTC')]);

                return $visibility;
            });
    }

    private function end(string $businessId, string $siteId, string $reason, CarbonImmutable $at): void
    {
        $site = BusinessSite::query()->where('business_id', $businessId)->whereKey($siteId)->lockForUpdate()->first()
            ?? throw new CommandRejection('SITE_NOT_FOUND', 404);
        if ($site->ended_at !== null) {
            throw new CommandRejection('SITE_ALREADY_ENDED', 409);
        }
        $site->forceFill(['ended_at' => $at, 'end_reason' => $reason])->save();
    }

    /** @return AuditorSites */
    private function present(string $businessId): array
    {
        $onFile = $this->contacts->onFile($businessId);

        return ['business_id' => $businessId, 'district' => $onFile['district'] ?? '', 'districts' => self::districts(), 'sites' => $this->current($businessId)];
    }

    /** @return list<Site> */
    private function current(string $businessId): array
    {
        return array_values(BusinessSite::query()->where('business_id', $businessId)->whereNull('ended_at')->orderBy('pinned_at')->orderBy('id')->get()
            ->map(fn (BusinessSite $site): array => ['id' => $site->id, 'label' => $site->label, 'street' => $site->street, 'district' => $site->district,
                'latitude' => (string) $site->latitude, 'longitude' => (string) $site->longitude, 'accuracy_m' => $site->accuracy_m,
                'sells_direct' => $site->sells_direct, 'pinned_at' => $site->pinned_at->format('Y-m-d\TH:i:s\Z')])->all());
    }

    /** @return list<string> */
    private static function districts(): array
    {
        /** @var array<string, list<string>> $provinces */
        $provinces = config('rwanda.districts');

        return array_merge(...array_values($provinces));
    }
}
