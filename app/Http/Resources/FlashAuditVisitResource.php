<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * A Flash audit's on-site visit as the partner's job page and Audit Operations read it: the step it
 * is on, the check-in, the fieldwork saved so far with what still keeps it open, the photos (each
 * opening through its own route), the findings, and the seal. Coordinates are rounded to about 10 m
 * for display; the stored check-in keeps the full fix.
 *
 * @phpstan-import-type Visit from \App\Application\Auditor\Contracts\FlashAuditVisitStore
 */
class FlashAuditVisitResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var array{visit: Visit, assignment_id: string, staff?: bool} $resource */
        $resource = $this->resource;

        return self::present($resource['visit'], $resource['assignment_id'], $resource['staff'] ?? false);
    }

    /**
     * @param  Visit  $visit
     * @return array<string, mixed>
     */
    public static function present(array $visit, string $assignmentId, bool $staff = false): array
    {
        $photo = fn (string $id): string => $staff
            ? route('staff.audit.visit.photo', ['assignment' => $assignmentId, 'photo' => $id], false)
            : route('auditor.jobs.visit.photos.show', ['assignment' => $assignmentId, 'photo' => $id], false);
        $checkIn = $visit['check_in'];

        return ['id' => $visit['id'], 'revision' => $visit['revision'], 'step' => $visit['step'], 'outcome' => $visit['outcome'],
            'check_in' => $checkIn === null ? null : ['at' => $checkIn['at'], 'accuracy_m' => $checkIn['accuracy_m'],
                'latitude' => round($checkIn['latitude'], 4), 'longitude' => round($checkIn['longitude'], 4)],
            'fieldwork' => $visit['fieldwork'], 'difference' => $visit['difference'],
            'photos' => array_map(fn (array $item): array => [...$item, 'url' => $photo($item['id'])], $visit['photos']),
            'open_items' => (object) $visit['open_items'], 'findings' => $visit['findings'], 'no_access' => $visit['no_access'],
            'timeline' => $visit['timeline'], 'sealed_at' => $visit['sealed_at'], 'seal_sha256' => $visit['seal_sha256'],
            // A sealed visit takes no further step.
            'actions' => $staff || $visit['sealed_at'] !== null ? null : [
                'step' => ['url' => route('auditor.jobs.visit.step', ['assignment' => $assignmentId], false), 'method' => 'post'],
                'photo' => ['url' => route('auditor.jobs.visit.photos.store', ['assignment' => $assignmentId], false), 'method' => 'post'],
            ]];
    }
}
