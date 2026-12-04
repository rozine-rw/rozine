<?php

declare(strict_types=1);

namespace App\Infrastructure\Auditor;

use App\Application\Auditor\Contracts\BusinessAuditActivity;
use App\Domain\Auditor\FlashFieldVisit;
use App\Models\AuditAssignment;
use App\Models\AuditAssignmentVersion;
use App\Models\FlashAuditVisit;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

/** @phpstan-import-type AuditActivityEntry from BusinessAuditActivity */
final class EloquentBusinessAuditActivity implements BusinessAuditActivity
{
    public function forBusiness(string $businessId): array
    {
        $assignments = AuditAssignment::query()->where('business_id', $businessId)->get(['id', 'state'])->keyBy('id');
        $names = fn (array $ids): array => DB::table('users')->whereIn('id', array_values(array_filter($ids)))->pluck('name', 'id')->all();
        $versions = AuditAssignmentVersion::query()->whereIn('assignment_id', $assignments->keys()->all())
            ->whereIn('command', ['audit.assignment.request', 'assignment.accept'])->get(['id', 'assignment_id', 'command', 'actor_user_id', 'created_at']);
        $actors = $names($versions->pluck('actor_user_id')->all());
        $kind = fn (string $assignmentId): string => ($assignments->get($assignmentId)?->state['kind'] ?? 'flash') === 'routine' ? 'Monthly audit' : 'Flash audit';
        $events = [];
        foreach ($versions as $version) {
            $events[] = self::entry($version->id, $version->created_at, (string) ($actors[$version->actor_user_id] ?? 'Rozine'),
                $version->command === 'assignment.accept' ? 'audit.accept' : 'audit.request', $kind($version->assignment_id), null);
        }
        $visits = FlashAuditVisit::query()->where('business_id', $businessId)->get();
        $partners = $names($visits->pluck('auditor_user_id')->all());
        foreach ($visits as $visit) {
            $partner = (string) ($partners[$visit->auditor_user_id] ?? 'Audit Partner');
            $noAccess = $visit->state['no_access'] ?? null;
            foreach (array_filter(['visit.check_in' => $visit->checked_in_at, 'visit.fieldwork' => $visit->fieldwork_completed_at,
                'visit.findings' => $visit->findings_recorded_at]) as $command => $at) {
                $events[] = self::entry($visit->id.':'.$command, $at, $partner, $command, 'Flash audit', null);
            }
            if ($visit->sealed_at !== null) {
                $serious = in_array($visit->outcome, FlashFieldVisit::SERIOUS, true);
                $events[] = self::entry($visit->id.':visit.seal', $visit->sealed_at, $partner, $serious ? 'visit.red_flag' : 'visit.seal',
                    'Flash audit · '.match ($visit->outcome) {
                        'pass' => 'Pass', 'concern' => 'Concern', 'fail' => 'Fail', default => 'Could not access the business'
                    },
                    is_array($noAccess) ? (string) $noAccess['note'] : ($visit->state['findings']['summary'] ?? null));
            }
        }

        return $events;
    }

    /**
     * One activity entry, its stored instant as UTC ISO 8601 so entries sort as text.
     *
     * @param  'audit.request'|'audit.accept'|'visit.check_in'|'visit.fieldwork'|'visit.findings'|'visit.seal'|'visit.red_flag'  $command
     * @return AuditActivityEntry
     */
    private static function entry(string $id, mixed $at, string $actor, string $command, ?string $subject, ?string $reason): array
    {
        return ['id' => $id, 'at' => CarbonImmutable::parse((string) $at)->utc()->toIso8601String(), 'actor' => $actor, 'command' => $command,
            'subject' => $subject, 'reason' => $reason];
    }
}
