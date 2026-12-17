<?php

declare(strict_types=1);

namespace App\Infrastructure\Evidence;

use App\Application\Auditor\Contracts\AuditAssignmentStore;
use App\Application\Auditor\WithAcceptedAuditAssignment;
use App\Application\Business\Contracts\BusinessAuthorityStore;
use App\Application\Business\WithBusinessAuthority;
use App\Application\Evidence\Contracts\StatementStore;
use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Identity\Contracts\IdentityRepository;
use App\Application\Operations\Contracts\CanonicalJson;
use App\Application\Operations\Contracts\OperationJournal;
use App\Domain\Auditor\AuditEngagementState;
use App\Domain\Evidence\StatementAuditReview;
use App\Domain\Evidence\StatementReconciliation;
use App\Domain\Evidence\StatementSource;
use App\Domain\Identity\IdentityViolation;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\OperationResult;
use App\Models\StatementEvidence;
use App\Models\StatementExtraction;
use App\Models\StatementOriginal;
use App\Models\StatementTranscription;
use App\Models\StatementVerification;
use Closure;
use DateTimeImmutable;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * @phpstan-import-type Manifest from StatementStore
 * @phpstan-import-type Original from StatementStore
 * @phpstan-import-type Transcription from StatementStore
 * @phpstan-import-type AuditFile from StatementStore
 * @phpstan-import-type Verification from StatementStore
 * @phpstan-import-type VerificationPayload from StatementStore
 * @phpstan-import-type VerifiedObservation from \App\Domain\Evidence\StatementAuditReview
 * @phpstan-import-type SourceBinding from StatementStore
 * @phpstan-import-type ReviewedSave from StatementStore
 * @phpstan-import-type TranscriptionDraft from StatementStore
 * @phpstan-import-type Readiness from StatementStore
 * @phpstan-import-type ReviewRequest from StatementStore
 * @phpstan-import-type Business from \App\Application\Business\Contracts\BusinessAuthorityStore
 * @phpstan-import-type AccessSnapshot from \App\Domain\Identity\ActiveRolePolicy
 * @phpstan-import-type Review from StatementAuditReview
 * @phpstan-import-type Rail from StatementReconciliation
 * @phpstan-import-type Statement from StatementReconciliation
 */
final class EloquentStatementStore implements StatementStore
{
    public const string CONTRACT_VERSION = 'initial-statement-audit-1';

    public const string MANIFEST_VERSION = 'statement-manifest-1';

    public function __construct(
        private WithBusinessAuthority $authority,
        private BusinessAuthorityStore $businessAuthority,
        private WithAcceptedAuditAssignment $assignments,
        private IdentityRepository $identities,
        private OperationJournal $journal,
        private StatementSource $sources,
        private StatementReconciliation $reconciler,
        private CanonicalJson $json,
        private StatementAuditReview $reviews,
        private AuthorizeStaffPermission $staff,
        private AuditAssignmentStore $engagements,
    ) {}

    /** @return array<string, mixed> */
    public function ingest(int $userId, int $contextRevision, string $businessId, int $expectedRevision, string $filename, string $content, string $requestId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'application.save', null,
            function (array $business, array $identity) use ($userId, $contextRevision, $businessId, $expectedRevision, $filename, $content, $requestId): array {
                $partyId = $identity['party']['id'] ?? throw new IdentityViolation('IDENTITY_NOT_LINKED');
                $evidence = StatementEvidence::query()->where('business_id', $businessId)->lockForUpdate()->first();

                return $this->journal->execute('party:'.$partyId, $userId, 'statement.ingest', $requestId, 'business', $businessId,
                    ['identity_context_revision' => $contextRevision, 'expected_revision' => $expectedRevision,
                        'filename' => $filename, 'content_sha256' => hash('sha256', $content)],
                    function () use ($userId, $contextRevision, $businessId): void {
                        $this->authority->handle($userId, $contextRevision, $businessId, 'application.save', null, fn (): bool => true);
                    },
                    function () use ($businessId, $expectedRevision, $filename, $content, $evidence, $userId, $partyId): OperationResult {
                        $revision = $evidence->revision ?? 0;
                        if ($revision !== $expectedRevision) {
                            throw new CommandRejection('VERSION_CONFLICT', 409, $revision);
                        }

                        return $this->retain($evidence, $businessId, $userId, $partyId, $filename, $content);
                    });
            });
    }

    private function retain(?StatementEvidence $evidence, string $businessId, int $userId, string $partyId, string $filename, string $content): OperationResult
    {
        $revision = $evidence->revision ?? 0;
        $source = $this->sources->describe($filename, $content);
        if ($evidence === null) {
            $evidence = new StatementEvidence;
            $evidence->forceFill(['business_id' => $businessId, 'revision' => 0])->save();
        }
        $original = StatementOriginal::query()->where('statement_evidence_id', $evidence->id)->where('sha256', $source['sha256'])->first(['id']);
        if ($original === null) {
            $original = new StatementOriginal;
            $original->forceFill([...$source, 'statement_evidence_id' => $evidence->id, 'evidence_revision' => $revision + 1,
                'content' => $content, 'actor_user_id' => $userId, 'actor_party_id' => $partyId])->save();
            (new StatementExtraction)->forceFill(['statement_original_id' => $original->id, 'revision' => 1,
                'parser_version' => 'pending-1', 'status' => 'pending', 'reason_codes' => [], 'text' => null, 'record_count' => null])->save();
            $evidence->forceFill(['revision' => $revision + 1])->save();
        }

        return new OperationResult('INGESTED_NOT_AUDIT_APPROVED',
            ['document_id' => $original->id, 'evidence' => $this->manifest($evidence)], $evidence->revision);
    }

    /** @return Manifest */
    public function get(int $userId, int $contextRevision, string $businessId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'business.view', null,
            function (array $business, array $identity) use ($businessId): array {
                $canUpload = false;
                foreach ($business['mandate']['people'] as $person) {
                    if ($person['party_id'] === ($identity['party']['id'] ?? null)) {
                        $canUpload = in_array('application.save', $person['permissions'], true);
                    }
                }

                return $this->manifest(StatementEvidence::query()->where('business_id', $businessId)->first(), $canUpload);
            });
    }

    /** @return Original */
    public function read(int $userId, int $contextRevision, string $businessId, string $documentId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'application.save', null,
            fn (): array => $this->original($businessId, $documentId));
    }

    /** @return array<string, mixed> */
    public function findOperation(int $userId, int $contextRevision, string $requestId, string $command = 'ingest', ?string $businessId = null): array
    {
        if (! in_array($command, ['ingest', 'reconcile'], true)) {
            throw new CommandRejection('OPERATION_NOT_FOUND', 404);
        }
        $partyId = $this->identities->forUser($userId)['party']['id'] ?? throw new IdentityViolation('IDENTITY_NOT_LINKED');

        return $this->journal->find('party:'.$partyId, 'statement.'.$command, $requestId,
            function (string $type, string $id) use ($userId, $contextRevision, $partyId, $businessId): void {
                if ($type !== 'business' || ($businessId !== null && $id !== $businessId)) {
                    throw new CommandRejection('OPERATION_NOT_FOUND', 404);
                }
                $this->authority->handle($userId, $contextRevision, $id, 'application.save', null,
                    function (array $business, array $identity) use ($partyId): void {
                        if (($identity['party']['id'] ?? null) !== $partyId) {
                            throw new CommandRejection('OPERATION_NOT_FOUND', 404);
                        }
                    });
            });
    }

    /**
     * @param  list<Rail>  $rails
     * @param  list<string>  $months
     * @param  list<Statement>  $statements
     * @param  ReviewedSave  $review
     * @return array<string, mixed>
     */
    public function recordTranscription(int $userId, int $contextRevision, string $businessId, int $expectedRevision, array $rails, array $months, array $statements, array $review, string $requestId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'application.save', null,
            function (array $business, array $identity) use ($userId, $contextRevision, $businessId, $expectedRevision, $rails, $months, $statements, $review, $requestId): array {
                $partyId = $identity['party']['id'] ?? throw new IdentityViolation('IDENTITY_NOT_LINKED');
                $evidence = StatementEvidence::query()->where('business_id', $businessId)->lockForUpdate()->first();

                return $this->journal->execute('party:'.$partyId, $userId, 'statement.reconcile', $requestId, 'business', $businessId,
                    ['identity_context_revision' => $contextRevision, 'expected_revision' => $expectedRevision,
                        'rails' => $rails, 'months' => $months, 'statements' => $statements, 'review' => $review],
                    function () use ($userId, $contextRevision, $businessId): void {
                        $this->authority->handle($userId, $contextRevision, $businessId, 'application.save', null, fn (): bool => true);
                    },
                    function () use ($userId, $partyId, $business, $businessId, $expectedRevision, $evidence, $rails, $months, $statements, $review): OperationResult {
                        $revision = $evidence->revision ?? 0;
                        if ($revision !== $expectedRevision) {
                            throw new CommandRejection('VERSION_CONFLICT', 409, $revision);
                        }
                        $this->requireReviewedSave($business, $evidence, $review);
                        $originals = StatementOriginal::query()->where('statement_evidence_id', $evidence->id)->get(['id', 'sha256']);
                        $availableSources = array_values($originals->map(fn (StatementOriginal $original): string => $original->id)->all());
                        $observations = $this->reconciler->reconcile($rails, $months, $statements, $availableSources);
                        $sourceIds = array_unique(array_merge(...array_column($observations, 'source_ids')));
                        $hashes = [];
                        foreach ($originals as $original) {
                            if (in_array($original->id, $sourceIds, true)) {
                                $hashes[$original->id] = $original->sha256;
                            }
                        }
                        $payload = ['business_id' => $businessId, 'source_revision' => $revision, 'classification_version' => StatementReconciliation::VERSION,
                            'rails' => $rails, 'months' => $months, 'statements' => $statements, 'source_hashes' => $hashes, 'observations' => $observations];
                        $previous = StatementTranscription::query()->where('statement_evidence_id', $evidence->id)->orderByDesc('evidence_revision')->first(['id']);
                        $record = new StatementTranscription;
                        $record->forceFill(['statement_evidence_id' => $evidence->id, 'evidence_revision' => $revision + 1, 'amends_id' => $previous?->id,
                            'classification_version' => StatementReconciliation::VERSION, 'payload' => $payload, 'sha256' => hash('sha256', $this->json->encode($payload)),
                            'actor_user_id' => $userId, 'actor_party_id' => $partyId])->save();
                        $evidence->forceFill(['revision' => $revision + 1])->save();

                        return new OperationResult('STATEMENT_RECONCILED_UNVERIFIED', ['transcription' => ['id' => $record->id,
                            'sha256' => $record->sha256, 'amends_id' => $record->amends_id, 'verified' => false]], $evidence->revision);
                    });
            });
    }

    /**
     * The representative saves against exactly what they reviewed: the same Business and mandate revisions,
     * the same originals and extraction suggestions, and the transcription they were amending.
     *
     * @param  Business  $business
     * @param  ReviewedSave  $review
     */
    private function requireReviewedSave(array $business, ?StatementEvidence $evidence, array $review): void
    {
        $revision = $evidence->revision ?? 0;
        if ($review['reviewed_against_originals'] !== true) {
            throw new CommandRejection('STATEMENT_REVIEW_REQUIRED', 422, $revision);
        }
        if ($review['expected_business_revision'] !== $business['revision']) {
            throw new CommandRejection('BUSINESS_STALE', 409, $business['revision']);
        }
        if ($review['expected_mandate_version'] !== $business['mandate_version']) {
            throw new CommandRejection('MANDATE_STALE', 409, $business['revision']);
        }
        if ($evidence === null) {
            throw new CommandRejection('STATEMENT_ORIGINAL_REQUIRED', 422, $revision);
        }
        if ($this->json->encode($review['source_binding']) !== $this->json->encode($this->sourceBinding($evidence))) {
            throw new CommandRejection('STATEMENT_SOURCE_CHANGED', 409, $revision);
        }
        $current = StatementTranscription::query()->where('statement_evidence_id', $evidence->id)->orderByDesc('evidence_revision')->first(['id', 'sha256']);
        if ($review['expected_transcription_id'] !== $current?->id || $review['expected_transcription_sha256'] !== $current?->sha256) {
            throw new CommandRejection('STATEMENT_TRANSCRIPTION_STALE', 409, $revision);
        }
    }

    /** @return TranscriptionDraft */
    public function transcriptionDraft(int $userId, int $contextRevision, string $businessId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'application.save', null,
            function (array $business) use ($businessId): array {
                $evidence = StatementEvidence::query()->where('business_id', $businessId)->first();
                $binding = $this->sourceBinding($evidence);

                return ['contract_version' => self::CONTRACT_VERSION, 'business_id' => $businessId, 'business_revision' => $business['revision'],
                    'mandate_version' => $business['mandate_version'], 'evidence' => $binding,
                    'assistance' => ['status' => 'unavailable', 'reason_codes' => ['STRUCTURED_CONVERSION_UNAVAILABLE'], 'candidate' => null],
                    'current_transcription' => $this->storedTranscription($businessId, null),
                    'allowed_actions' => $binding['originals'] === [] ? [] : ['statement.reconcile']];
            });
    }

    /** @return Readiness */
    public function readiness(int $userId, int $contextRevision, string $businessId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'business.view', null,
            fn (array $business): array => $this->projectReadiness($businessId, $business['revision'], $business['mandate_version'], false));
    }

    /**
     * Staff who dispatch audits see revisions, hashes, counts and status only, never originals or transcribed content.
     *
     * @return Readiness
     */
    public function staffReadiness(int $actorId, string $businessId): array
    {
        $this->staff->check($actorId, 'audit.assignments.manage');
        if (! DB::table('business_profiles')->where('id', $businessId)->exists()) {
            throw new CommandRejection('BUSINESS_NOT_FOUND', 404);
        }

        return $this->businessAuthority->withAudit(null, null, $businessId, [], false,
            fn (array $context): array => $this->projectReadiness($businessId, $context['business']['revision'], $context['business']['mandate_version'], true, $context['current']));
    }

    /**
     * Whether staff may request a factual statement review now, and why not. It is advisory: the
     * request rechecks every condition under the Business lock.
     *
     * @return Readiness
     */
    private function projectReadiness(string $businessId, int $businessRevision, int $mandateVersion, bool $staff, ?bool $authorityCurrent = null): array
    {
        $authorityCurrent ??= $this->businessAuthority->withAudit(null, null, $businessId, [], false, fn (array $context): bool => $context['current']);
        $evidence = StatementEvidence::query()->where('business_id', $businessId)->first();
        $binding = $this->sourceBinding($evidence);
        $current = $this->storedTranscription($businessId, null);
        $transcription = $current !== null && $current['current']
            ? ['id' => $current['id'], 'revision' => $current['revision'], 'sha256' => $current['sha256'], 'current' => true] : null;
        $months = $transcription === null ? [] : $current['payload']['months'];
        sort($months);
        $assignment = $this->engagements->openEngagement($businessId);
        // An accepted engagement whose report is published is done: the request completes it, as the drawer already shows.
        if ($assignment !== null && $assignment['status'] === 'accepted' && $this->engagements->workPublished($assignment['id'])) {
            $assignment = null;
        }
        $verified = ($this->storedVerification($businessId, null, $businessRevision)['current'] ?? false) === true;
        $reasons = $authorityCurrent ? [] : [['code' => 'BUSINESS_VERIFICATION_REQUIRED', 'field' => 'business']];
        array_push($reasons, ...$this->evidenceReasons($binding, $current, $verified));
        if ($assignment !== null) {
            $reasons[] = ['code' => match (true) {
                $assignment['purpose'] === AuditEngagementState::PURPOSE_STATEMENT_REVIEW => 'AUDIT_STATEMENT_REVIEW_OPEN',
                // An audit past its deadline that no partner took blocks every review until staff withdraw it, so say so (QA #1157).
                $assignment['status'] !== 'accepted' && $assignment['complete_by'] !== null && strtotime($assignment['complete_by']) < now()->getTimestamp() => 'AUDIT_ENGAGEMENT_OVERDUE',
                default => 'AUDIT_ENGAGEMENT_OPEN',
            }, 'field' => 'assignment'];
        } elseif ($this->engagements->lastClosed($businessId)) {
            $reasons[] = ['code' => 'AUDIT_ENGAGEMENT_CLOSED', 'field' => 'assignment'];
        }
        $ready = $reasons === [];

        return ['contract_version' => self::CONTRACT_VERSION, 'business_id' => $businessId, 'business_revision' => $businessRevision,
            'mandate_version' => $mandateVersion, 'evidence_revision' => $binding['evidence_revision'], 'manifest_sha256' => $binding['manifest_sha256'],
            'transcription' => $transcription, 'ready_to_request' => $ready, 'reasons' => $reasons,
            'coverage' => ['declared_month_count' => count($months), 'first_month' => $months[0] ?? null, 'last_month' => $months === [] ? null : $months[count($months) - 1]],
            'assignment' => $assignment === null ? null : ['id' => $assignment['id'], 'revision' => $assignment['revision'], 'kind' => $assignment['kind'],
                'purpose' => $assignment['purpose'], 'status' => $assignment['status']], 'source_verified' => $verified,
            'underwriting' => ['status' => 'not_evaluated', 'eligible' => null],
            'readiness_sha256' => $this->readinessDigest($businessId, $businessRevision, $mandateVersion, $binding, $transcription),
            'allowed_actions' => $staff && $ready ? ['audit.statement_review.request'] : []];
    }

    /**
     * What the statement evidence still lacks before a factual review can be requested.
     *
     * @param  SourceBinding  $binding
     * @param  Transcription|null  $current
     * @return list<array{code: string, field: string|null}>
     */
    private function evidenceReasons(array $binding, ?array $current, bool $verified): array
    {
        $reasons = [];
        if ($binding['originals'] === []) {
            $reasons[] = ['code' => 'STATEMENT_ORIGINAL_REQUIRED', 'field' => 'evidence'];
        } elseif ($current === null) {
            $reasons[] = ['code' => 'STATEMENT_RECONCILIATION_REQUIRED', 'field' => 'transcription'];
        } elseif (! $current['current']) {
            $reasons[] = ['code' => 'STATEMENT_TRANSCRIPTION_STALE', 'field' => 'transcription'];
        }
        if ($verified) {
            $reasons[] = ['code' => 'STATEMENT_ALREADY_VERIFIED', 'field' => null];
        }

        return $reasons;
    }

    /**
     * The reviewed-input binding: Business and mandate revisions, the evidence manifest and the current
     * transcription, never clock, text or partner availability.
     *
     * @param  SourceBinding  $binding
     * @param  array{id: string, sha256: string}|null  $transcription
     */
    private function readinessDigest(string $businessId, int $businessRevision, int $mandateVersion, array $binding, ?array $transcription): string
    {
        return hash('sha256', $this->json->encode(['version' => self::CONTRACT_VERSION, 'business_id' => $businessId, 'business_revision' => $businessRevision,
            'mandate_version' => $mandateVersion, 'evidence_revision' => $binding['evidence_revision'], 'manifest_sha256' => $binding['manifest_sha256'],
            'transcription' => $transcription === null ? null : ['id' => $transcription['id'], 'sha256' => $transcription['sha256']]]));
    }

    /**
     * @param  ReviewRequest  $binding
     * @return array<string, mixed>
     */
    public function requestReview(int $actorId, string $businessId, array $binding, string $reason, string $requestId): array
    {
        return $this->engagements->requestStatementReview($actorId, $businessId, $reason, $requestId, $binding,
            function (array $business) use ($businessId, $binding): void {
                $evidence = StatementEvidence::query()->where('business_id', $businessId)->lockForUpdate()->first();
                if ($binding['expected_business_revision'] !== $business['revision']) {
                    throw new CommandRejection('BUSINESS_STALE', 409, $business['revision']);
                }
                if ($binding['expected_mandate_version'] !== $business['mandate_version']) {
                    throw new CommandRejection('MANDATE_STALE', 409, $business['revision']);
                }
                $source = $this->sourceBinding($evidence);
                if ($binding['expected_evidence_revision'] !== $source['evidence_revision']) {
                    throw new CommandRejection('VERSION_CONFLICT', 409, $source['evidence_revision']);
                }
                $current = $this->storedTranscription($businessId, null);
                $missing = $this->evidenceReasons($source, $current, false);
                if ($missing !== []) {
                    throw new CommandRejection('INITIAL_AUDIT_NOT_READY', 422, $source['evidence_revision'], data: ['reasons' => $missing]);
                }
                if ($current === null || $binding['transcription_id'] !== $current['id'] || ! hash_equals($current['sha256'], $binding['transcription_sha256'])) {
                    throw new CommandRejection('STATEMENT_TRANSCRIPTION_STALE', 409, $source['evidence_revision']);
                }
                $digest = $this->readinessDigest($businessId, $business['revision'], $business['mandate_version'], $source, $current);
                if (! hash_equals($digest, $binding['readiness_sha256'])) {
                    throw new CommandRejection('STATEMENT_READINESS_STALE', 409, $source['evidence_revision']);
                }
                // A review exists to produce a current verification; one that is already current needs none.
                if (($this->storedVerification($businessId, null, $business['revision'])['current'] ?? false) === true) {
                    throw new CommandRejection('STATEMENT_ALREADY_VERIFIED', 409, $source['evidence_revision']);
                }
            });
    }

    public function requestReviewAutomatically(string $businessId): ?string
    {
        return $this->engagements->requestStatementReviewAutomatically($businessId, function (array $business) use ($businessId): ?DateTimeImmutable {
            $evidence = StatementEvidence::query()->where('business_id', $businessId)->lockForUpdate()->first();
            $current = $this->storedTranscription($businessId, null);
            if ($current === null || $this->evidenceReasons($this->sourceBinding($evidence), $current, false) !== []
                || ($this->storedVerification($businessId, null, $business['revision'])['current'] ?? false) === true) {
                return null;
            }

            $savedAt = StatementTranscription::query()->findOrFail($current['id'])->created_at;

            return $savedAt?->toImmutable();
        });
    }

    public function awaitingReview(int $limit): array
    {
        /** @var list<string> $businesses */
        $businesses = DB::table('statement_evidence as se')
            ->join('statement_transcriptions as st', fn ($join) => $join->on('st.statement_evidence_id', '=', 'se.id')->whereColumn('st.evidence_revision', 'se.revision'))
            ->whereNotExists(fn ($query) => $query->selectRaw('1')->from('statement_verifications as sv')
                ->whereColumn('sv.statement_evidence_id', 'se.id')->whereColumn('sv.source_revision', 'se.revision'))
            // Already asked for these figures, waiting on a partner or Audit Operations, or closed for good. An
            // accepted engagement may be finished, which only the request itself can tell.
            ->whereNotExists(fn ($query) => $query->selectRaw('1')->from('audit_assignments as aa')
                ->whereColumn('aa.business_id', 'se.business_id')
                ->where(fn ($open) => $open->whereIn('aa.status', ['offered', 'operations', 'closed'])
                    ->orWhere(fn ($asked) => $asked->whereColumn('aa.created_at', '>=', 'st.created_at')
                        ->whereExists(fn ($versions) => $versions->selectRaw('1')->from('audit_assignment_versions as av')
                            ->whereColumn('av.assignment_id', 'aa.id')->where('av.command', 'audit.statement_review.request')))))
            // A Business on the waitlist (BRS v4.1 UW-R07) is booked when it is released, not by this sweep.
            ->whereNotExists(fn ($query) => $query->selectRaw('1')->from('business_waitlist as bw')->whereColumn('bw.business_id', 'se.business_id')
                ->whereNull('bw.released_at')->whereNull('bw.left_at'))
            ->orderBy('st.created_at')->orderBy('se.business_id')->limit($limit)->pluck('se.business_id')->all();

        return $businesses;
    }

    /** @return array<string, mixed> */
    public function findReviewOperation(int $actorId, string $businessId, string $requestId): array
    {
        return $this->engagements->findStatementReviewOperation($actorId, $businessId, $requestId);
    }

    /**
     * Binds the reviewed originals by identity, hash, type and size, never by filename or extraction status.
     *
     * @return SourceBinding
     */
    private function sourceBinding(?StatementEvidence $evidence): array
    {
        $originals = StatementOriginal::query()->where('statement_evidence_id', $evidence?->id)->orderBy('id')->get(['id', 'sha256', 'media_type', 'size_bytes']);
        $extractions = StatementExtraction::query()->whereIn('statement_original_id', $originals->modelKeys())
            ->orderByDesc('revision')->get(['id', 'statement_original_id', 'revision', 'parser_version'])
            ->unique('statement_original_id')->keyBy('statement_original_id');
        $revision = $evidence->revision ?? 0;
        $documents = [];
        $bound = [];
        $suggestions = [];
        foreach ($originals as $original) {
            $extraction = $extractions->get($original->id) ?? throw new RuntimeException('Statement extraction is missing.');
            $documents[] = ['id' => $original->id, 'sha256' => $original->sha256, 'media_type' => $original->media_type, 'size_bytes' => $original->size_bytes];
            $bound[] = ['document_id' => $original->id, 'sha256' => $original->sha256];
            $suggestions[] = ['document_id' => $original->id, 'extraction_id' => $extraction->id, 'revision' => $extraction->revision, 'parser_version' => $extraction->parser_version];
        }

        return ['evidence_revision' => $revision,
            'manifest_sha256' => hash('sha256', $this->json->encode(['version' => self::MANIFEST_VERSION, 'evidence_revision' => $revision, 'documents' => $documents])),
            'originals' => $bound, 'extractions' => $suggestions];
    }

    /** @return Transcription|null */
    public function transcription(int $userId, int $contextRevision, string $businessId, ?string $transcriptionId): ?array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'application.save', null,
            fn (): ?array => $this->storedTranscription($businessId, $transcriptionId));
    }

    /** @return AuditFile */
    public function audit(int $userId, int $contextRevision, string $assignmentId): array
    {
        // A read: the partner keeps the statements they checked once the job is sealed (QA #929).
        return $this->assignments->read($userId, $contextRevision, $assignmentId, fn (array $assignment): array => [
            'assignment' => $assignment,
            'evidence' => $this->manifest(StatementEvidence::query()->where('business_id', $assignment['business_id'])->first()),
            'transcription' => $this->storedTranscription($assignment['business_id'], null),
        ]);
    }

    /** @return Original */
    public function auditRead(int $userId, int $contextRevision, string $assignmentId, string $documentId): array
    {
        return $this->assignments->read($userId, $contextRevision, $assignmentId, function (array $assignment) use ($documentId): array {
            $original = $this->original($assignment['business_id'], $documentId);

            return [...$original, 'filename' => $this->displayName($documentId, $original['media_type'])];
        });
    }

    /** @return Transcription|null */
    public function auditTranscription(int $userId, int $contextRevision, string $assignmentId, ?string $transcriptionId): ?array
    {
        return $this->assignments->handle($userId, $contextRevision, $assignmentId,
            fn (array $assignment): ?array => $this->storedTranscription($assignment['business_id'], $transcriptionId));
    }

    /**
     * @param  array<string, mixed>  $review
     * @return array<string, mixed>
     */
    public function verify(int $userId, int $contextRevision, string $assignmentId, int $expectedAssignmentRevision, int $expectedEvidenceRevision, int $expectedVerificationRevision, string $transcriptionId, string $transcriptionHash, array $review, string $requestId): array
    {
        // A completed engagement still replays its retained receipt; only new work needs it accepted.
        return $this->assignments->read($userId, $contextRevision, $assignmentId,
            function (array $assignment) use ($userId, $contextRevision, $assignmentId, $expectedAssignmentRevision, $expectedEvidenceRevision, $expectedVerificationRevision, $transcriptionId, $transcriptionHash, $review, $requestId): array {
                $businessId = $assignment['business_id'];
                $evidence = StatementEvidence::query()->where('business_id', $businessId)->lockForUpdate()->first();
                $previous = StatementVerification::query()->where('statement_evidence_id', $evidence?->id)->orderByDesc('revision')->first();

                return $this->journal->execute('party:'.$assignment['party_id'], $userId, 'statement.verify', $requestId, 'audit.assignment', $assignmentId,
                    ['identity_context_revision' => $contextRevision, 'expected_assignment_revision' => $expectedAssignmentRevision,
                        'expected_evidence_revision' => $expectedEvidenceRevision, 'expected_verification_revision' => $expectedVerificationRevision,
                        'transcription_id' => $transcriptionId, 'transcription_sha256' => $transcriptionHash, 'review' => $review],
                    function (): void {}, function () use ($assignment, $businessId, $userId, $evidence, $previous, $expectedAssignmentRevision, $expectedEvidenceRevision, $expectedVerificationRevision, $transcriptionId, $transcriptionHash, $review): OperationResult {
                        $this->engagements->requireAccepted($assignment['id']);
                        if ($assignment['revision'] !== $expectedAssignmentRevision) {
                            throw new CommandRejection('VERSION_CONFLICT', 409, $assignment['revision']);
                        }
                        if (($evidence->revision ?? 0) !== $expectedEvidenceRevision) {
                            throw new CommandRejection('VERSION_CONFLICT', 409, $evidence->revision ?? 0);
                        }
                        if (($previous->revision ?? 0) !== $expectedVerificationRevision) {
                            throw new CommandRejection('VERSION_CONFLICT', 409, $previous->revision ?? 0);
                        }
                        if ($evidence === null) {
                            throw new CommandRejection('STATEMENT_RECONCILIATION_REQUIRED', 422);
                        }
                        $transcription = $this->storedTranscription($businessId, $transcriptionId);
                        if ($transcription === null || ! $transcription['current'] || ! hash_equals($transcription['sha256'], $transcriptionHash)) {
                            throw new CommandRejection('STATEMENT_TRANSCRIPTION_STALE', 409);
                        }
                        $sourceHashes = [];
                        $sourceProvenance = [];
                        foreach ($this->manifest($evidence)['documents'] as $document) {
                            $original = $this->original($businessId, $document['id']);
                            $sourceHashes[$document['id']] = $original['sha256'];
                            $sourceProvenance[$document['id']] = ['sha256' => $original['sha256'], 'extraction' => $document['extraction']];
                        }
                        $payload = $transcription['payload'];
                        foreach ($payload['source_hashes'] as $id => $hash) {
                            if (! isset($sourceHashes[$id]) || ! hash_equals($sourceHashes[$id], $hash)) {
                                throw new RuntimeException('STATEMENT_SOURCE_INTEGRITY_FAILED');
                            }
                        }
                        $observations = $this->reconciler->reconcile($payload['rails'], $payload['months'], $payload['statements'], array_keys($sourceHashes));
                        if ($payload['classification_version'] !== StatementReconciliation::VERSION || $this->json->encode(['observations' => $observations]) !== $this->json->encode(['observations' => $payload['observations']])) {
                            throw new CommandRejection('STATEMENT_RECONCILIATION_REQUIRED', 422);
                        }
                        $verified = $this->reviews->verify($review, $sourceHashes, $observations, now()->toDateTimeImmutable());
                        $verifiedAt = now('UTC')->format('Y-m-d\TH:i:s\Z');
                        $snapshot = ['business_id' => $businessId, 'assignment' => $assignment, 'source_revision' => $evidence->revision,
                            'transcription' => ['id' => $transcription['id'], 'sha256' => $transcription['sha256']], 'source_hashes' => $sourceHashes,
                            'source_provenance' => $sourceProvenance,
                            'policy_version' => StatementAuditReview::POLICY_VERSION, 'procedure_version' => StatementAuditReview::PROCEDURE,
                            'classification_version' => StatementReconciliation::VERSION, 'review' => $verified['review'],
                            'verified_at' => $verifiedAt, 'report_approval' => 'not_cosigned', 'observations' => $verified['observations']];
                        $record = new StatementVerification;
                        $record->forceFill(['statement_evidence_id' => $evidence->id, 'transcription_id' => $transcription['id'], 'assignment_id' => $assignment['id'],
                            'engagement_acceptance_id' => $assignment['engagement']['id'],
                            'revision' => ($previous->revision ?? 0) + 1, 'source_revision' => $evidence->revision, 'amends_id' => $previous?->id,
                            'payload' => $snapshot, 'sha256' => hash('sha256', $this->json->encode($snapshot)),
                            'policy_version' => $snapshot['policy_version'], 'procedure_version' => $snapshot['procedure_version'],
                            'actor_user_id' => $userId, 'actor_party_id' => $assignment['party_id']])->save();
                        $this->engagements->completeStatementReview($assignment, $record->id, $userId);

                        return new OperationResult('STATEMENT_SOURCE_VERIFIED', ['verification_id' => $record->id, 'sha256' => $record->sha256,
                            'source_revision' => $evidence->revision, 'report_approval' => 'not_cosigned'], $record->revision);
                    });
            });
    }

    /** @return Verification|null */
    public function verification(int $userId, int $contextRevision, string $businessId, ?string $verificationId): ?array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'application.save', null,
            fn (array $business): ?array => $this->storedVerification($businessId, $verificationId, $business['revision']));
    }

    /**
     * @template TResult
     *
     * @param  Closure(Business, AccessSnapshot, Verification|null): TResult  $operation
     * @return TResult
     */
    public function withBusinessVerification(int $userId, int $contextRevision, string $businessId, string $permission, ?int $mandateVersion, Closure $operation): mixed
    {
        $evidenceId = StatementEvidence::query()->where('business_id', $businessId)->value('id');
        $authorId = StatementVerification::query()->where('statement_evidence_id', $evidenceId)->orderByDesc('revision')->value('actor_party_id');

        return $this->authority->handle($userId, $contextRevision, $businessId, $permission, $mandateVersion,
            function (array $business, array $identity) use ($businessId, $authorId, $operation): mixed {
                $verification = $this->storedVerification($businessId, null, $business['revision']);
                if ($verification !== null && $verification['payload']['assignment']['party_id'] !== $authorId) {
                    throw new CommandRejection('VERSION_CONFLICT', 409, $verification['revision']);
                }

                if ($verification === null) {
                    return $operation($business, $identity, null);
                }

                return $this->assignments->withVerificationValidity($verification['payload']['assignment'],
                    fn (bool $retained): mixed => $operation($business, $identity, [...$verification, 'current' => $verification['current'] && $retained, 'standing' => $retained ? $verification['standing'] : [], 'standing_documents' => $retained ? $verification['standing_documents'] : []]));
            }, is_string($authorId) ? [$authorId] : []);
    }

    /**
     * @template TResult
     *
     * @param  Closure(Business, Verification|null): TResult  $operation
     * @return TResult
     */
    public function withSystemVerification(string $businessId, Closure $operation): mixed
    {
        $evidenceId = StatementEvidence::query()->where('business_id', $businessId)->value('id');
        $authorId = StatementVerification::query()->where('statement_evidence_id', $evidenceId)->orderByDesc('revision')->value('actor_party_id');

        return $this->businessAuthority->withAudit(null, null, $businessId, is_string($authorId) ? [$authorId] : [], true,
            function (array $context) use ($businessId, $authorId, $operation): mixed {
                $business = $context['business'];
                $verification = $this->storedVerification($businessId, null, $business['revision']);
                if ($verification !== null && $verification['payload']['assignment']['party_id'] !== $authorId) {
                    throw new CommandRejection('VERSION_CONFLICT', revision: $verification['revision']);
                }
                if ($verification === null) {
                    return $operation($business, null);
                }

                return $this->assignments->withVerificationValidity($verification['payload']['assignment'],
                    fn (bool $valid): mixed => $operation($business, [...$verification, 'current' => $verification['current'] && $valid, 'standing' => $valid ? $verification['standing'] : [], 'standing_documents' => $valid ? $verification['standing_documents'] : []]));
            });
    }

    /** @return Verification|null */
    public function auditVerification(int $userId, int $contextRevision, string $assignmentId, ?string $verificationId): ?array
    {
        return $this->assignments->handle($userId, $contextRevision, $assignmentId,
            fn (array $assignment): ?array => $this->storedVerification($assignment['business_id'], $verificationId, $assignment['business_revision']));
    }

    /** @return array<string, mixed> */
    public function findVerificationOperation(int $userId, int $contextRevision, string $requestId): array
    {
        $partyId = $this->identities->forUser($userId)['party']['id'] ?? throw new IdentityViolation('IDENTITY_NOT_LINKED');

        return $this->journal->find('party:'.$partyId, 'statement.verify', $requestId, function (string $type, string $id) use ($userId, $contextRevision, $partyId): void {
            if ($type !== 'audit.assignment') {
                throw new CommandRejection('OPERATION_NOT_FOUND', 404);
            }
            $this->assignments->read($userId, $contextRevision, $id, function (array $assignment) use ($partyId): void {
                if ($assignment['party_id'] !== $partyId) {
                    throw new CommandRejection('OPERATION_NOT_FOUND', 404);
                }
            });
        });
    }

    /** @return Verification|null */
    private function storedVerification(string $businessId, ?string $verificationId, int $businessRevision): ?array
    {
        $evidence = StatementEvidence::query()->where('business_id', $businessId)->first();
        $latest = StatementVerification::query()->where('statement_evidence_id', $evidence?->id)->orderByDesc('revision')->first();
        $record = $verificationId === null ? $latest : StatementVerification::query()->where('statement_evidence_id', $evidence?->id)->whereKey($verificationId)->first();
        if ($record === null) {
            if ($verificationId !== null) {
                throw new CommandRejection('STATEMENT_VERIFICATION_NOT_FOUND', 404);
            }

            return null;
        }
        $payload = $record->payload;
        $transcription = StatementTranscription::query()->where('statement_evidence_id', $evidence?->id)->whereKey($record->transcription_id)->first();
        if (! hash_equals($record->sha256, hash('sha256', $this->json->encode($payload))) || $payload['business_id'] !== $businessId
            || $payload['source_revision'] !== $record->source_revision || $payload['transcription']['id'] !== $record->transcription_id
            || $payload['assignment']['id'] !== $record->assignment_id || $payload['assignment']['party_id'] !== $record->actor_party_id
            || $payload['assignment']['engagement']['id'] !== $record->engagement_acceptance_id
            || $payload['policy_version'] !== $record->policy_version || $payload['procedure_version'] !== $record->procedure_version
            || $transcription === null || ! hash_equals($payload['transcription']['sha256'], $transcription->sha256)
            || ! hash_equals($transcription->sha256, hash('sha256', $this->json->encode($transcription->payload)))
            || $payload['classification_version'] !== $transcription->classification_version
            || $payload['classification_version'] !== $transcription->payload['classification_version']
            || array_any($payload['observations'], fn (array $observation): bool => $observation['classification_version'] !== $payload['classification_version'])) {
            throw new RuntimeException('STATEMENT_VERIFICATION_INTEGRITY_FAILED');
        }

        $standingBasis = $record->id === $latest?->id && $payload['assignment']['business_revision'] === $businessRevision
            && $record->policy_version === StatementAuditReview::POLICY_VERSION && $payload['classification_version'] === StatementReconciliation::VERSION
            && $record->procedure_version === StatementAuditReview::PROCEDURE && $this->assignments->retainsVerification($payload['assignment']);
        $current = $standingBasis && $record->source_revision === $evidence?->revision;

        [$standing, $documents] = $current ? [$payload['observations'], array_keys($payload['source_hashes'])]
            : ($standingBasis && $evidence !== null ? $this->standingObservations($evidence, $payload) : [[], []]);

        return ['id' => $record->id, 'revision' => $record->revision, 'amends_id' => $record->amends_id, 'sha256' => $record->sha256,
            'current' => $current, 'payload' => $payload, 'standing' => $standing, 'standing_documents' => $documents];
    }

    /**
     * The verified months that still stand after the Business added statements (QA #1157). An Audit Partner verified
     * these months against originals that are all still on file, and the newest transcription states each of them
     * with exactly the verified figures, so only the months added or changed since need a new review. A verified
     * file still reads as verified only while every month it backs still stands, so a revised month in it does not.
     *
     * @param  VerificationPayload  $payload
     * @return array{list<VerifiedObservation>, list<string>}
     */
    private function standingObservations(StatementEvidence $evidence, array $payload): array
    {
        $originals = StatementOriginal::query()->where('statement_evidence_id', $evidence->id)->pluck('sha256', 'id')->all();
        foreach ($payload['source_hashes'] as $id => $hash) {
            if (! isset($originals[$id]) || ! hash_equals((string) $originals[$id], $hash)) {
                return [[], []];
            }
        }
        $latest = StatementTranscription::query()->where('statement_evidence_id', $evidence->id)->orderByDesc('evidence_revision')->first();
        if ($latest === null || ! hash_equals($latest->sha256, hash('sha256', $this->json->encode($latest->payload)))
            || ($latest->payload['classification_version'] ?? null) !== $payload['classification_version']) {
            return [[], []];
        }
        // A transcription's months are stated unverified, and the review marks its own copy verified: compare the figures only.
        $restated = [];
        foreach ($latest->payload['observations'] ?? [] as $observation) {
            unset($observation['verified']);
            $restated[$observation['month']] = $observation;
        }
        $standing = [];
        foreach ($payload['observations'] as $observation) {
            $verifiedFigures = $observation;
            unset($verifiedFigures['verified']);
            if (isset($restated[$observation['month']]) && $this->json->encode($restated[$observation['month']]) === $this->json->encode($verifiedFigures)) {
                $standing[] = $observation;
            }
        }
        $standingMonths = array_column($standing, 'month');
        $documents = [];
        foreach (array_keys($payload['source_hashes']) as $id) {
            $backed = array_filter($latest->payload['statements'] ?? [], fn (array $statement): bool => in_array($id, $statement['source_ids'], true));
            if ($backed !== [] && array_all($backed, fn (array $statement): bool => in_array($statement['month'], $standingMonths, true))) {
                $documents[] = (string) $id;
            }
        }

        return [$standing, $documents];
    }

    /** @return Original */
    private function original(string $businessId, string $documentId): array
    {
        $evidence = StatementEvidence::query()->where('business_id', $businessId)->first();
        $original = StatementOriginal::query()->where('statement_evidence_id', $evidence?->id)->whereKey($documentId)->first()
            ?? throw new CommandRejection('STATEMENT_NOT_FOUND', 404);
        $content = $original->content;
        if (! hash_equals($original->sha256, hash('sha256', $content)) || strlen($content) !== $original->size_bytes) {
            throw new RuntimeException('Statement original integrity check failed.');
        }

        return ['filename' => $original->filename, 'media_type' => $original->media_type, 'sha256' => $original->sha256, 'content' => $content];
    }

    /** @return Transcription|null */
    private function storedTranscription(string $businessId, ?string $transcriptionId): ?array
    {
        $evidence = StatementEvidence::query()->where('business_id', $businessId)->first();
        $query = StatementTranscription::query()->where('statement_evidence_id', $evidence?->id)->orderByDesc('evidence_revision');
        if ($transcriptionId !== null) {
            $query->whereKey($transcriptionId);
        }
        $record = $query->first();
        if ($record === null) {
            if ($transcriptionId !== null) {
                throw new CommandRejection('STATEMENT_TRANSCRIPTION_NOT_FOUND', 404);
            }

            return null;
        }
        $payload = $record->payload;
        if (! hash_equals($record->sha256, hash('sha256', $this->json->encode($payload))) || $payload['business_id'] !== $businessId) {
            throw new RuntimeException('Statement transcription integrity check failed.');
        }

        return ['id' => $record->id, 'revision' => $record->evidence_revision, 'amends_id' => $record->amends_id,
            'sha256' => $record->sha256, 'current' => $record->evidence_revision === $evidence?->revision, 'verified' => false, 'payload' => $payload];
    }

    private function displayName(string $documentId, string $mediaType): string
    {
        return 'statement-'.$documentId.($mediaType === 'application/pdf' ? '.pdf' : '.csv');
    }

    /**
     * Receipts, journals, Audit Partners and view-only Business members only ever see generated names;
     * a member who may upload and download the statements sees the names they were uploaded with.
     *
     * @return Manifest
     */
    private function manifest(?StatementEvidence $evidence, bool $uploadedNames = false): array
    {
        if ($evidence === null) {
            return ['revision' => 0, 'documents' => []];
        }
        $originals = StatementOriginal::query()->where('statement_evidence_id', $evidence->id)->orderBy('evidence_revision')
            ->get(['id', 'filename', 'sha256', 'media_type', 'size_bytes', 'created_at']);
        $extractions = StatementExtraction::query()->whereIn('statement_original_id', $originals->modelKeys())
            ->orderByDesc('revision')->get(['id', 'statement_original_id', 'revision', 'parser_version', 'status', 'reason_codes', 'record_count'])
            ->unique('statement_original_id')->keyBy('statement_original_id');
        $documents = [];
        foreach ($originals as $original) {
            $extraction = $extractions->get($original->id) ?? throw new RuntimeException('Statement extraction is missing.');
            $documents[] = ['id' => $original->id, 'filename' => $uploadedNames ? $original->filename : $this->displayName($original->id, $original->media_type), 'sha256' => $original->sha256,
                'media_type' => $original->media_type, 'size_bytes' => $original->size_bytes, 'received_at' => $original->created_at->toIso8601String(),
                'extraction' => ['id' => $extraction->id, 'revision' => $extraction->revision, 'parser_version' => $extraction->parser_version,
                    'status' => $extraction->status, 'reason_codes' => $extraction->reason_codes, 'record_count' => $extraction->record_count]];
        }

        return ['revision' => $evidence->revision, 'documents' => $documents];
    }
}
