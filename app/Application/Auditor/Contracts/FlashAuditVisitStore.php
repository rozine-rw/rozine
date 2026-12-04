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
     * The business's latest Flash audit visit, for the staff who manage audits; null before any.
     *
     * @return array{assignment_id: string, visit: Visit}|null
     */
    public function latestForBusiness(int $actorId, string $businessId): ?array;

    /**
     * The partner's own sealed visits, newest first, with how many they have sealed in all.
     *
     * @return array{count: int, data: list<SealedVisit>}
     */
    public function sealedBy(int $userId, int $limit): array;

    /** @return Original */
    public function staffPhoto(int $actorId, string $assignmentId, string $photoId): array;
}
