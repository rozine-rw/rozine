<?php

declare(strict_types=1);

namespace App\Application\Auditor\Contracts;

/**
 * The on-site record of a Flash audit (BRS v4.1 AUD-R07): the accepted partner checks in with live
 * location, saves fieldwork as they go, takes in-app camera photos inside the premises geofence,
 * records findings and seals, or records that they could not get into the business. Each step is
 * written under the assignment's locks at an expected revision, and tells Audit Operations.
 *
 * @phpstan-import-type Position from \App\Domain\Auditor\FlashFieldVisit
 * @phpstan-import-type Fieldwork from \App\Domain\Auditor\FlashFieldVisit
 *
 * @phpstan-type Photo array{id: string, label: string, captured_at: string, distance_m: int}
 * @phpstan-type Visit array{id: string|null, revision: int, step: string, outcome: string|null, check_in: array{latitude: float, longitude: float, accuracy_m: int, at: string}|null,
 *     fieldwork: Fieldwork, difference: string|null, photos: list<Photo>, open_items: array<string, list<string>>,
 *     findings: array{outcome: string, summary: string}|null, no_access: array{reason: string, note: string, at: string}|null,
 *     timeline: list<array{step: string, at: string}>, sealed_at: string|null, seal_sha256: string|null}
 * @phpstan-type Original array{content: string, media_type: string, sha256: string, filename: string}
 * @phpstan-type SealedVisit array{assignment_id: string, business: string, outcome: string, sealed_at: string}
 * @phpstan-type EarlierVisit array{sealed_at: string, outcome: string, partner: string, summary: string, no_access_reason: string|null}
 */
interface FlashAuditVisitStore
{
    /**
     * The partner's visit for an accepted Flash assignment worked on site, or a fresh one not yet
     * checked in; a sealed visit stays readable on its completed assignment. Null when the
     * assignment is not a Flash audit or its work is an audit report.
     *
     * @return Visit|null
     */
    public function find(int $userId, int $contextRevision, string $assignmentId): ?array;

    /**
     * Records one step: `check_in`, `save_fieldwork`, `complete_fieldwork`, `findings`, `seal` or `no_access`.
     *
     * @param  array<string, mixed>  $input
     * @return Visit
     */
    public function act(int $userId, int $contextRevision, string $assignmentId, int $expectedRevision, string $action, array $input): array;

    /**
     * @param  Position  $position
     * @return Visit
     */
    public function addPhoto(int $userId, int $contextRevision, string $assignmentId, string $label, string $bytes, string $mediaType, array $position, string $capturedAt): array;

    /** @return Original */
    public function photo(int $userId, int $contextRevision, string $assignmentId, string $photoId): array;

    /**
     * The business's other sealed Flash visits, newest first, for the partner working this assignment, so a
     * repeat visit knows what the last one found and which red flags are on file.
     *
     * @return list<EarlierVisit>
     */
    public function earlierAtBusiness(int $userId, int $contextRevision, string $assignmentId): array;

    /**
     * Whether any of the business's sealed Flash visits, however old, failed or could not get in:
     * a red flag stays on the business whatever the length of its visit history.
     */
    public function redFlagged(int $actorId, string $businessId): bool;

    /**
     * The business's Flash audit visits, newest first, for the staff who manage audits.
     *
     * @return list<array{assignment_id: string, visit: Visit}>
     */
    public function forBusiness(int $actorId, string $businessId, int $limit): array;

    /**
     * The partner's own sealed visits, newest first, with how many they have sealed in all.
     *
     * @return array{count: int, data: list<SealedVisit>}
     */
    public function sealedBy(int $userId, int $limit): array;

    /** @return Original */
    public function staffPhoto(int $actorId, string $assignmentId, string $photoId): array;
}
