<?php

declare(strict_types=1);

namespace App\Infrastructure\Auditor;

use App\Application\Auditor\Contracts\AuditAssignmentStore;
use App\Application\Auditor\Contracts\AuditDispatchAlerts;
use App\Application\Auditor\Contracts\FlashAuditVisitStore;
use App\Application\Auditor\WithAcceptedAuditAssignment;
use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Identity\Contracts\PartyNotices;
use App\Application\Operations\Contracts\CanonicalJson;
use App\Application\Primary\Contracts\BusinessHolders;
use App\Domain\Auditor\FlashFieldVisit;
use App\Domain\Identity\PartyNoticeKind;
use App\Domain\Operations\CommandRejection;
use App\Models\AuditReport;
use App\Models\FlashAuditPhoto;
use App\Models\FlashAuditVisit;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Throwable;

/**
 * Flash audit visits in `flash_audit_visits`, photos in `flash_audit_photos`. Every write runs
 * inside the accepted assignment's own locks, checks the visit's expected revision, and tells Audit
 * Operations once it commits. A visit is used only for a Flash assignment whose work is not an
 * audit report (a business with no submitted application to bind one to).
 *
 * @phpstan-import-type Visit from FlashAuditVisitStore
 * @phpstan-import-type Original from FlashAuditVisitStore
 * @phpstan-import-type AcceptedAssignment from AuditAssignmentStore
 * @phpstan-import-type State from FlashFieldVisit
 * @phpstan-import-type Position from FlashFieldVisit
 */
final readonly class EloquentFlashAuditVisitStore implements FlashAuditVisitStore
{
    private const array MEDIA_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

    public function __construct(
        private WithAcceptedAuditAssignment $assignments,
        private AuditAssignmentStore $store,
        private AuthorizeStaffPermission $staff,
        private AuditDispatchAlerts $alerts,
        private PartyNotices $notices,
        private BusinessHolders $holders,
        private CanonicalJson $json,
    ) {}

    public function find(int $userId, int $contextRevision, string $assignmentId): ?array
    {
        return $this->assignments->read($userId, $contextRevision, $assignmentId, function (array $assignment): ?array {
            if (! $this->eligible($assignment)) {
                return null;
            }

            return $this->present(FlashAuditVisit::query()->where('assignment_id', $assignment['id'])->first());
        });
    }

    public function act(int $userId, int $contextRevision, string $assignmentId, int $expectedRevision, string $action, array $input): array
    {
        return $this->assignments->handle($userId, $contextRevision, $assignmentId, function (array $assignment) use ($userId, $expectedRevision, $action, $input): array {
            if (! $this->eligible($assignment)) {
                throw new CommandRejection('FLASH_VISIT_NOT_APPLICABLE', 409);
            }
            $visit = FlashAuditVisit::query()->where('assignment_id', $assignment['id'])->lockForUpdate()->first();
            $current = $visit === null ? 0 : $visit->revision;
            if ($current !== $expectedRevision) {
                throw new CommandRejection('VERSION_CONFLICT', 409, revision: $current);
            }
            $now = CarbonImmutable::now('UTC');
            $stamp = $now->format('Y-m-d\TH:i:s\Z');
            $alert = null;

            if ($action === 'check_in') {
                FlashFieldVisit::require($visit?->stage, 'accepted');
                $position = FlashFieldVisit::position($input['latitude'] ?? null, $input['longitude'] ?? null, $input['accuracy'] ?? null);
                $visit = new FlashAuditVisit;
                $visit->forceFill(['assignment_id' => $assignment['id'], 'business_id' => $assignment['business_id'], 'party_id' => $assignment['party_id'],
                    'auditor_user_id' => $userId, 'revision' => 1, 'stage' => 'checked_in',
                    'state' => [...FlashFieldVisit::initial(), 'check_in' => [...$position, 'at' => $stamp]], 'checked_in_at' => $now])->save();
                $alert = ['checked_in', null, 'Live location logged (accurate to '.$position['accuracy_m'].' m).'];
            } elseif ($visit === null) {
                if ($action !== 'no_access') {
                    throw new CommandRejection('FLASH_VISIT_STEP_NOT_OPEN', 409);
                }
                $visit = new FlashAuditVisit;
                $visit->forceFill(['assignment_id' => $assignment['id'], 'business_id' => $assignment['business_id'], 'party_id' => $assignment['party_id'],
                    'auditor_user_id' => $userId, 'revision' => 0, 'stage' => 'checked_in', 'state' => FlashFieldVisit::initial()]);
                $alert = $this->noAccess($visit, $assignment, $userId, $input, $now);
            } else {
                $state = $visit->state;
                $alert = match ($action) {
                    'save_fieldwork' => $this->saveFieldwork($visit, $state, $input, false, $now),
                    'complete_fieldwork' => $this->saveFieldwork($visit, $state, $input, true, $now),
                    'findings' => $this->recordFindings($visit, $state, $input, $now),
                    'seal' => $this->seal($visit, $assignment, $userId, $input, $now),
                    'no_access' => $this->noAccess($visit, $assignment, $userId, $input, $now),
                    default => throw new CommandRejection('FLASH_VISIT_STEP_INVALID', 422),
                };
            }
            if ($alert !== null) {
                $this->announce($assignment, $userId, $visit, ...$alert);
            }

            return $this->present($visit->refresh());
        });
    }

    public function addPhoto(int $userId, int $contextRevision, string $assignmentId, string $label, string $bytes, string $mediaType, array $position, string $capturedAt): array
    {
        return $this->assignments->handle($userId, $contextRevision, $assignmentId, function (array $assignment) use ($label, $bytes, $mediaType, $position, $capturedAt): array {
            if (! $this->eligible($assignment)) {
                throw new CommandRejection('FLASH_VISIT_NOT_APPLICABLE', 409);
            }
            $visit = FlashAuditVisit::query()->where('assignment_id', $assignment['id'])->lockForUpdate()->first();
            if ($visit === null || $visit->stage !== 'checked_in') {
                throw new CommandRejection('FLASH_VISIT_STEP_NOT_OPEN', 409, fieldErrors: ['photo' => ['Check in before you take photos.']]);
            }
            if (! in_array($label, FlashFieldVisit::PHOTO_LABELS, true)) {
                throw new CommandRejection('FLASH_VISIT_INPUT_INVALID', 422, fieldErrors: ['label' => ['Choose what the photo shows.']]);
            }
            if (! in_array($mediaType, self::MEDIA_TYPES, true) || $bytes === '' || strlen($bytes) > FlashFieldVisit::MAX_PHOTO_BYTES) {
                throw new CommandRejection('FLASH_VISIT_INPUT_INVALID', 422, fieldErrors: ['photo' => ['Take the photo again with the in-app camera.']]);
            }
            if (FlashAuditPhoto::query()->where('visit_id', $visit->id)->count() >= FlashFieldVisit::MAX_PHOTOS) {
                throw new CommandRejection('FLASH_VISIT_INPUT_INVALID', 422, fieldErrors: ['photo' => ['A visit keeps at most '.FlashFieldVisit::MAX_PHOTOS.' photos.']]);
            }
            $checkIn = $visit->state['check_in'] ?? throw new CommandRejection('FLASH_VISIT_STEP_NOT_OPEN', 409);
            $distance = FlashFieldVisit::photoDistance($checkIn, $position);
            try {
                $captured = CarbonImmutable::parse($capturedAt)->utc();
            } catch (Throwable) {
                $captured = CarbonImmutable::now('UTC');
            }
            // A capture time the device cannot have had is replaced by the server's own.
            if ($captured->greaterThan(CarbonImmutable::now('UTC')->addMinutes(5)) || $captured->lessThan(CarbonImmutable::parse($checkIn['at'])->subMinutes(5))) {
                $captured = CarbonImmutable::now('UTC');
            }
            $photo = new FlashAuditPhoto;
            $photo->forceFill(['visit_id' => $visit->id, 'label' => $label, 'media_type' => $mediaType, 'size_bytes' => strlen($bytes),
                'sha256' => hash('sha256', $bytes), 'content' => $bytes, 'location' => [...$position, 'distance_m' => $distance],
                'captured_at' => $captured, 'created_at' => CarbonImmutable::now('UTC')])->save();
            $visit->forceFill(['revision' => $visit->revision + 1])->save();

            return $this->present($visit->refresh());
        });
    }

    public function photo(int $userId, int $contextRevision, string $assignmentId, string $photoId): array
    {
        return $this->assignments->read($userId, $contextRevision, $assignmentId, function (array $assignment) use ($photoId): array {
            $visit = FlashAuditVisit::query()->where('assignment_id', $assignment['id'])->where('party_id', $assignment['party_id'])->first();

            return $this->original($visit, $photoId);
        });
    }

    public function sealedBy(int $userId, int $limit): array
    {
        $sealed = FlashAuditVisit::query()->where('auditor_user_id', $userId)->whereNotNull('sealed_at');
        /** @var list<FlashAuditVisit> $visits */
        $visits = (clone $sealed)->orderByDesc('sealed_at')->orderByDesc('id')->limit($limit)->get()->all();

        return ['count' => $sealed->count(), 'data' => array_map(fn (FlashAuditVisit $visit): array => ['assignment_id' => $visit->assignment_id,
            'business' => $this->businessName($visit->business_id), 'outcome' => (string) $visit->outcome,
            'sealed_at' => $visit->sealed_at?->utc()->format('Y-m-d\TH:i:s\Z') ?? ''], $visits)];
    }

    public function earlierAtBusiness(int $userId, int $contextRevision, string $assignmentId): array
    {
        return $this->assignments->read($userId, $contextRevision, $assignmentId, function (array $assignment): array {
            // A sealed visit's history holds only the visits sealed before it, never a later one (QA #929).
            $own = FlashAuditVisit::query()->where('assignment_id', $assignment['id'])->value('sealed_at');
            /** @var list<FlashAuditVisit> $visits */
            $visits = FlashAuditVisit::query()->where('business_id', $assignment['business_id'])->where('assignment_id', '!=', $assignment['id'])
                ->whereNotNull('sealed_at')->when($own !== null, fn ($query) => $query->where('sealed_at', '<', $own))
                ->orderByDesc('sealed_at')->orderByDesc('id')->limit(10)->get()->all();
            $partners = DB::table('users')->whereIn('id', array_map(fn (FlashAuditVisit $visit): int => $visit->auditor_user_id, $visits))->pluck('name', 'id')->all();

            return array_map(fn (FlashAuditVisit $visit): array => ['sealed_at' => $visit->sealed_at?->utc()->format('Y-m-d\TH:i:s\Z') ?? '',
                'outcome' => (string) $visit->outcome, 'partner' => (string) ($partners[$visit->auditor_user_id] ?? 'Audit Partner'),
                'summary' => (string) ($visit->state['no_access']['note'] ?? $visit->state['findings']['summary'] ?? ''),
                'no_access_reason' => isset($visit->state['no_access']['reason']) ? (string) $visit->state['no_access']['reason'] : null], $visits);
        });
    }

    public function redFlagged(int $actorId, string $businessId): bool
    {
        return $this->staff->handle($actorId, 'audit.assignments.manage', fn (): bool => FlashAuditVisit::query()->where('business_id', $businessId)
            ->whereNotNull('sealed_at')->whereIn('outcome', FlashFieldVisit::SERIOUS)->exists());
    }

    public function forBusiness(int $actorId, string $businessId, int $limit): array
    {
        return $this->staff->handle($actorId, 'audit.assignments.manage', function () use ($businessId, $limit): array {
            /** @var list<FlashAuditVisit> $visits */
            $visits = FlashAuditVisit::query()->where('business_id', $businessId)->orderByDesc('created_at')->orderByDesc('id')->limit($limit)->get()->all();

            return array_map(fn (FlashAuditVisit $visit): array => ['assignment_id' => $visit->assignment_id, 'visit' => $this->present($visit)], $visits);
        });
    }

    public function staffPhoto(int $actorId, string $assignmentId, string $photoId): array
    {
        return $this->staff->handle($actorId, 'audit.assignments.manage',
            fn (): array => $this->original(FlashAuditVisit::query()->where('assignment_id', $assignmentId)->first(), $photoId));
    }

    /** @param AcceptedAssignment $assignment */
    private function eligible(array $assignment): bool
    {
        return $assignment['kind'] === 'flash' && ! AuditReport::query()->where('assignment_id', $assignment['id'])->exists();
    }

    /**
     * @param  State  $state
     * @param  array<string, mixed>  $input
     * @return array{0: string, 1: string|null, 2: string}|null
     */
    private function saveFieldwork(FlashAuditVisit $visit, array $state, array $input, bool $complete, CarbonImmutable $now): ?array
    {
        FlashFieldVisit::require($visit->stage, 'checked_in');
        $fieldwork = FlashFieldVisit::draft($input);
        if ($complete) {
            $labels = FlashAuditPhoto::query()->where('visit_id', $visit->id)->distinct()->pluck('label')->all();
            $open = FlashFieldVisit::openItems($fieldwork, array_values(array_map(strval(...), $labels)));
            if ($open !== []) {
                throw new CommandRejection('FLASH_VISIT_FIELDWORK_OPEN', 422, fieldErrors: $open);
            }
        }
        $visit->forceFill(['revision' => $visit->revision + 1, 'state' => [...$state, 'fieldwork' => $fieldwork],
            ...($complete ? ['stage' => 'fieldwork', 'fieldwork_completed_at' => $now] : [])])->save();
        if (! $complete) {
            return null;
        }
        $difference = FlashFieldVisit::difference($fieldwork) ?? '0';

        return ['fieldwork', null, 'Stock counted RWF '.$this->francs((string) $fieldwork['stock_counted']).' against RWF '.$this->francs((string) $fieldwork['stock_declared'])
            .' declared'.($difference === '0' ? ', no difference' : ', difference RWF '.$this->francs($difference)).'. Ledgers: '
            .($fieldwork['ledgers'] === 'reconciled' ? 'reconciled with the statements.' : 'exceptions found. '.$fieldwork['ledgers_note'])];
    }

    /**
     * @param  State  $state
     * @param  array<string, mixed>  $input
     * @return array{0: string, 1: string|null, 2: string}
     */
    private function recordFindings(FlashAuditVisit $visit, array $state, array $input, CarbonImmutable $now): array
    {
        FlashFieldVisit::require($visit->stage, 'fieldwork');
        $findings = FlashFieldVisit::findings($input['outcome'] ?? null, $input['summary'] ?? '');
        $visit->forceFill(['revision' => $visit->revision + 1, 'stage' => 'findings', 'outcome' => $findings['outcome'],
            'state' => [...$state, 'findings' => $findings], 'findings_recorded_at' => $now])->save();

        return ['findings', $findings['outcome'], $findings['summary']];
    }

    /**
     * @param  AcceptedAssignment  $assignment
     * @param  array<string, mixed>  $input
     * @return array{0: string, 1: string|null, 2: string}
     */
    private function seal(FlashAuditVisit $visit, array $assignment, int $userId, array $input, CarbonImmutable $now): array
    {
        FlashFieldVisit::require($visit->stage, 'findings');
        if (($input['confirm'] ?? null) !== true) {
            throw new CommandRejection('FLASH_VISIT_INPUT_INVALID', 422, fieldErrors: ['confirm' => ['Confirm the findings are factual and complete before you seal.']]);
        }
        $this->close($visit, $assignment, $userId, $visit->state, $now);

        return ['sealed', $visit->outcome, (string) ($visit->state['findings']['summary'] ?? '')];
    }

    /**
     * @param  AcceptedAssignment  $assignment
     * @param  array<string, mixed>  $input
     * @return array{0: string, 1: string|null, 2: string}
     */
    private function noAccess(FlashAuditVisit $visit, array $assignment, int $userId, array $input, CarbonImmutable $now): array
    {
        if ($visit->exists && $visit->stage !== 'checked_in') {
            throw new CommandRejection('FLASH_VISIT_STEP_NOT_OPEN', 409);
        }
        $position = FlashFieldVisit::position($input['latitude'] ?? null, $input['longitude'] ?? null, $input['accuracy'] ?? null);
        $noAccess = FlashFieldVisit::noAccess($input['reason'] ?? null, $input['note'] ?? '');
        $visit->forceFill(['outcome' => 'no_access']);
        $this->close($visit, $assignment, $userId, [...$visit->state, 'no_access' => [...$noAccess, 'position' => $position, 'at' => $now->format('Y-m-d\TH:i:s\Z')]], $now);
        $reason = match ($noAccess['reason']) {
            'closed' => 'The business was closed.',
            'refused' => 'Entry was refused.',
            default => 'The business was not at its registered address.',
        };

        return ['no_access', 'no_access', $reason.' '.$noAccess['note']];
    }

    /**
     * Seals the visit, completes the assignment and, for a fail or no access, tells every holder.
     *
     * @param  AcceptedAssignment  $assignment
     * @param  array<string, mixed>  $state
     */
    private function close(FlashAuditVisit $visit, array $assignment, int $userId, array $state, CarbonImmutable $now): void
    {
        $photos = $visit->exists ? FlashAuditPhoto::query()->where('visit_id', $visit->id)->orderBy('id')->get(['id', 'label', 'sha256'])
            ->map(fn (FlashAuditPhoto $photo): array => ['id' => $photo->id, 'label' => $photo->label, 'sha256' => $photo->sha256])->all() : [];
        $sealedAt = $now->format('Y-m-d\TH:i:s\Z');
        $payload = ['assignment_id' => $assignment['id'], 'business_id' => $assignment['business_id'], 'party_id' => $assignment['party_id'],
            'outcome' => $visit->outcome, 'state' => $state, 'photos' => array_values($photos), 'sealed_at' => $sealedAt];
        $visit->forceFill(['revision' => $visit->revision + 1, 'stage' => 'sealed', 'state' => $state, 'sealed_at' => $now,
            'seal_sha256' => hash('sha256', $this->json->encode(self::sealable($payload)))])->save();
        $this->store->completeFlashVisit($assignment, $visit->id, $userId);
        if (! in_array($visit->outcome, FlashFieldVisit::SERIOUS, true)) {
            return;
        }
        $business = $this->businessName($assignment['business_id']);
        foreach ($this->holders->parties($assignment['business_id']) as $partyId) {
            $this->notices->record($partyId, PartyNoticeKind::FlashAuditRedFlag, ['business' => $business, 'outcome' => (string) $visit->outcome,
                'business_id' => $assignment['business_id'], 'sealed_at' => $sealedAt], 'flash-audit-red-flag:'.$visit->id.':'.$partyId);
        }
    }

    /** @param AcceptedAssignment $assignment */
    private function announce(array $assignment, int $userId, FlashAuditVisit $visit, string $event, ?string $outcome, string $detail): void
    {
        $business = $this->businessName($assignment['business_id']);
        $partner = (string) (DB::table('users')->where('id', $userId)->value('name') ?? 'Audit Partner');
        DB::afterCommit(function () use ($assignment, $business, $partner, $event, $outcome, $detail): void {
            try {
                $this->alerts->flashVisit($assignment['id'], $assignment['business_id'], $business, $partner, $event, $outcome, $detail);
            } catch (Throwable $failure) {
                report($failure);
            }
        });
    }

    /** @return Original */
    private function original(?FlashAuditVisit $visit, string $photoId): array
    {
        $photo = $visit === null ? null : FlashAuditPhoto::query()->where('visit_id', $visit->id)->whereKey($photoId)->first();
        if ($photo === null || ! hash_equals($photo->sha256, hash('sha256', $photo->content))) {
            throw new CommandRejection('FLASH_VISIT_PHOTO_NOT_FOUND', 404);
        }
        $extension = match ($photo->media_type) {
            'image/png' => 'png',
            'image/webp' => 'webp',
            default => 'jpg',
        };

        return ['content' => $photo->content, 'media_type' => $photo->media_type, 'sha256' => $photo->sha256,
            'filename' => 'flash-audit-'.$photo->label.'-'.$photo->captured_at->setTimezone('Africa/Kigali')->format('Ymd-His').'.'.$extension];
    }

    /** @return Visit */
    private function present(?FlashAuditVisit $visit): array
    {
        $state = $visit === null ? FlashFieldVisit::initial() : $visit->state;
        /** @var list<FlashAuditPhoto> $photos */
        $photos = $visit === null ? [] : FlashAuditPhoto::query()->where('visit_id', $visit->id)->orderBy('captured_at')->orderBy('id')->get()->all();
        $labels = array_values(array_unique(array_map(fn (FlashAuditPhoto $photo): string => $photo->label, $photos)));
        $time = fn (?CarbonImmutable $at): ?string => $at?->utc()->format('Y-m-d\TH:i:s\Z');
        $timeline = array_values(array_filter([
            $visit?->checked_in_at === null ? null : ['step' => 'checked_in', 'at' => (string) $time($visit->checked_in_at)],
            $visit?->fieldwork_completed_at === null ? null : ['step' => 'fieldwork', 'at' => (string) $time($visit->fieldwork_completed_at)],
            $visit?->findings_recorded_at === null ? null : ['step' => 'findings', 'at' => (string) $time($visit->findings_recorded_at)],
            ($state['no_access'] ?? null) === null ? null : ['step' => 'no_access', 'at' => (string) $state['no_access']['at']],
            $visit?->sealed_at === null ? null : ['step' => 'sealed', 'at' => (string) $time($visit->sealed_at)],
        ]));
        $noAccess = $state['no_access'] ?? null;

        return ['id' => $visit?->id, 'revision' => $visit === null ? 0 : $visit->revision, 'step' => FlashFieldVisit::current($visit?->stage),
            'outcome' => $visit?->outcome, 'check_in' => $state['check_in'], 'fieldwork' => $state['fieldwork'],
            'difference' => FlashFieldVisit::difference($state['fieldwork']),
            'photos' => array_map(fn (FlashAuditPhoto $photo): array => ['id' => $photo->id, 'label' => $photo->label,
                'captured_at' => (string) $time($photo->captured_at), 'distance_m' => (int) ($photo->location['distance_m'] ?? 0)], $photos),
            'open_items' => $visit?->stage === 'checked_in' ? FlashFieldVisit::openItems($state['fieldwork'], $labels) : [],
            'findings' => $state['findings'], 'no_access' => $noAccess === null ? null : ['reason' => $noAccess['reason'], 'note' => $noAccess['note'], 'at' => $noAccess['at']],
            'timeline' => $timeline, 'sealed_at' => $time($visit?->sealed_at), 'seal_sha256' => $visit?->seal_sha256];
    }

    /**
     * The sealed payload with each coordinate written as fixed six-place text, since canonical JSON
     * carries no fractional numbers.
     */
    private static function sealable(mixed $value): mixed
    {
        if (is_float($value)) {
            return sprintf('%.6F', $value);
        }

        return is_array($value) ? array_map(self::sealable(...), $value) : $value;
    }

    private function businessName(string $businessId): string
    {
        return (string) (DB::table('business_profiles')->where('id', $businessId)->selectRaw("profile->>'name' AS name")->value('name') ?? 'Business');
    }

    private function francs(string $amount): string
    {
        $negative = str_starts_with($amount, '-');
        $digits = ltrim($amount, '-');

        return ($negative ? '-' : '').(string) preg_replace('/\B(?=(\d{3})+(?!\d))/', ',', $digits);
    }
}
