<?php

declare(strict_types=1);

namespace App\Infrastructure\Identity;

use App\Application\Auditor\Contracts\AuditorProfileStore;
use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Identity\Contracts\InvestorVerificationReviewStore;
use App\Application\Identity\Contracts\PartyNotices;
use App\Application\Identity\Contracts\ScreeningCases;
use App\Application\Identity\VerifyInvestorIdentity;
use App\Application\Operations\Contracts\OperationJournal;
use App\Application\Operations\Contracts\SandboxLimits;
use App\Domain\Identity\IdentityViolation;
use App\Domain\Identity\InvestorVerificationCase;
use App\Domain\Identity\PartyNoticeKind;
use App\Domain\Identity\RevisionItems;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\OperationResult;
use App\Models\InvestorVerification;
use App\Models\InvestorVerificationDocument;
use App\Models\InvestorVerificationVersion;
use App\Models\Party;
use App\Models\User;
use App\Models\VerifiedPersonIdentity;
use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

/**
 * @phpstan-import-type Queue from InvestorVerificationReviewStore
 * @phpstan-import-type Review from InvestorVerificationReviewStore
 */
final class EloquentInvestorVerificationReviewStore implements InvestorVerificationReviewStore
{
    private const POLICY_VERSION = 'engineering-2026-10-06.1';

    public function __construct(
        private OperationJournal $journal,
        private InvestorVerificationCase $cases,
        private AuthorizeStaffPermission $staff,
        private VerifyInvestorIdentity $verify,
        private PartyNotices $notices,
        private AuditorProfileStore $auditors,
        private ScreeningCases $screening,
        private SandboxLimits $sandbox,
    ) {}

    /** @return Queue */
    public function queue(int $actorId, string $tab, string $search, ?string $before, int $limit): array
    {
        $this->staff->check($actorId, 'investors.verify');
        $decided = $tab === 'decided';
        $query = $this->withAccount(InvestorVerification::query())->whereIn('status', $decided ? ['approved', 'rejected'] : ['submitted']);
        if ($search !== '') {
            $term = '%'.addcslashes($search, '%_\\').'%';
            $query->whereExists(fn ($users) => $users->selectRaw('1')->from('users')->whereColumn('users.party_id', 'investor_verifications.party_id')
                ->where(fn ($match) => $match->whereLike('users.name', $term)->orWhereLike('users.email', $term)));
        }
        if ($before !== null) {
            $anchor = InvestorVerification::query()->find($before) ?? throw new CommandRejection('CURSOR_INVALID', 422);
            $decided
                ? $query->whereRaw('(updated_at, id) < (?, ?)', [$anchor->getRawOriginal('updated_at'), $anchor->id])
                : $query->whereRaw('(submitted_at, id) > (?, ?)', [$anchor->getRawOriginal('submitted_at'), $anchor->id]);
        }
        $decided ? $query->orderByDesc('updated_at')->orderByDesc('id') : $query->orderBy('submitted_at')->orderBy('id');
        $records = $query->limit($limit + 1)->get();
        $more = $records->count() > $limit;
        $records = $records->take($limit);

        return ['tab' => $decided ? 'decided' : 'submitted', 'search' => $search, 'limit' => $limit, 'before' => $before,
            'entries' => array_values($records->map(fn (InvestorVerification $record): array => [
                'id' => $record->id, 'revision' => $record->revision, 'status' => $record->status,
                'submitted_at' => $record->submitted_at?->toIso8601String() ?? '', 'decided_at' => $record->state['decision']['decided_at'] ?? null,
                'name' => (string) $record->getAttribute('account_name'), 'email' => (string) $record->getAttribute('account_email'),
                'id_type' => $record->state['id_type'], 'purpose' => $record->purpose,
                // The row must not say every check passed when approval is blocked (QA #794).
                'blocked' => $this->approvalBlocked($record),
            ])->all()),
            'next_cursor' => $more ? $records->last()?->id : null,
            'counts' => ['submitted' => InvestorVerification::query()->where('status', 'submitted')->count(),
                'decided' => InvestorVerification::query()->whereIn('status', ['approved', 'rejected'])->count()], 'stats' => $this->stats()];
    }

    /**
     * The compliance figures over every case: how many identities are verified of all started, and
     * over the last 30 days how many decisions went each way and how long a decision took from
     * submission. A decision is the case's last update, so its time is `updated_at`. Sanctions hits
     * are the possible sanctions or PEP matches Compliance has not cleared (#817).
     *
     * @return array{completion_pct: string|null, verified: int, total: int, turnaround_hours: string|null, approved_30d: int, rejected_30d: int, sanctions_hits: int}
     */
    private function stats(): array
    {
        $since = now()->subDays(30);
        $row = InvestorVerification::query()->toBase()->selectRaw("count(*) AS total, count(*) FILTER (WHERE status = 'approved') AS verified,
            count(*) FILTER (WHERE status = 'approved' AND updated_at >= ?) AS approved_recent,
            count(*) FILTER (WHERE status = 'rejected' AND updated_at >= ?) AS rejected_recent,
            avg(extract(epoch FROM updated_at - submitted_at)) FILTER (WHERE status IN ('approved', 'rejected') AND updated_at >= ?) AS turnaround",
            [$since, $since, $since])->first();
        $total = (int) ($row->total ?? 0);
        $verified = (int) ($row->verified ?? 0);

        return ['completion_pct' => $total === 0 ? null : number_format($verified * 100 / $total, 1, '.', ''), 'verified' => $verified, 'total' => $total,
            'turnaround_hours' => $row?->turnaround === null ? null : number_format((float) $row->turnaround / 3600, 1, '.', ''),
            'approved_30d' => (int) ($row->approved_recent ?? 0), 'rejected_30d' => (int) ($row->rejected_recent ?? 0),
            'sanctions_hits' => count($this->screening->open())];
    }

    /** @return Review */
    public function show(int $actorId, string $verificationId): array
    {
        $this->staff->check($actorId, 'investors.verify');
        $record = $this->withAccount(InvestorVerification::query())->find($verificationId) ?? throw new CommandRejection('VERIFICATION_NOT_FOUND', 404);
        $current = array_filter($record->state['uploads']);

        return ['id' => $record->id, 'revision' => $record->revision, 'status' => $record->status, 'purpose' => $record->purpose,
            'licence' => $record->purpose === 'auditor' && ($record->state['licence_number'] ?? '') !== ''
                ? ['number' => (string) $record->state['licence_number'], 'expires_on' => (string) ($record->state['licence_expires_on'] ?? '')] : null,
            'submitted_at' => $record->submitted_at?->toIso8601String(),
            'account' => ['name' => (string) $record->getAttribute('account_name'), 'email' => (string) $record->getAttribute('account_email')],
            'state' => $record->state,
            'documents' => array_values(InvestorVerificationDocument::query()->where('investor_verification_id', $record->id)
                ->orderBy('created_at')->orderBy('id')->get()->map(fn (InvestorVerificationDocument $document): array => [
                    'id' => $document->id, 'slot' => $document->slot, 'filename' => $document->filename, 'media_type' => $document->media_type,
                    'size_bytes' => $document->size_bytes, 'sha256' => $document->sha256,
                    'uploaded_at' => (string) $document->getAttribute('created_at')?->toIso8601String(), 'current' => in_array($document->id, $current, true),
                ])->all()),
            'history' => array_values(InvestorVerificationVersion::query()->where('investor_verification_id', $record->id)
                ->orderBy('revision')->get()->map(fn (InvestorVerificationVersion $version): array => [
                    'revision' => (int) $version->getAttribute('revision'), 'status' => (string) $version->getAttribute('status'),
                    'command' => (string) $version->getAttribute('command'), 'reason' => $version->getAttribute('reason'),
                    'at' => (string) $version->getAttribute('created_at')?->toIso8601String(),
                ])->all()),
            'revisable' => $this->cases->revisable($record->state, $record->purpose),
            // Open or confirmed sanctions and PEP matches on this person, so staff see them on the record (#817 QA).
            'screening' => $this->screening->forParty($record->party_id),
            'blocked' => $blocked = $this->approvalBlocked($record),
            // An approval the writer would refuse is not offered (QA #765): only sending it back is.
            'allowed_actions' => $record->status === 'submitted' ? ($blocked === null ? ['approve', 'reject'] : ['reject']) : []];
    }

    /**
     * Why a waiting case cannot be approved, read before anyone tries: a possible sanctions or PEP
     * match Compliance has not cleared (#817), or its ID number is already verified for another
     * person. Approval still refuses both under its own lock.
     *
     * @return 'IDENTITY_VERIFIED_FOR_ANOTHER_PERSON'|'SCREENING_MATCH'|null
     */
    private function approvalBlocked(InvestorVerification $record): ?string
    {
        if ($record->status !== 'submitted') {
            return null;
        }
        if ($this->screening->holds($record->party_id)) {
            return 'SCREENING_MATCH';
        }
        if (($record->state['id_type'] ?? null) === null || ($record->state['id_number'] ?? '') === '') {
            return null;
        }
        $identity = VerifiedPersonIdentity::query()->find(hash('sha256', $this->cases->identityReference($record->state)));

        return $identity !== null && $identity->party_id !== $record->party_id ? 'IDENTITY_VERIFIED_FOR_ANOTHER_PERSON' : null;
    }

    /** @return array{filename: string, media_type: string, content: string} */
    public function document(int $actorId, string $verificationId, string $documentId): array
    {
        $this->staff->check($actorId, 'investors.verify');
        $document = InvestorVerificationDocument::query()->where('investor_verification_id', $verificationId)->find($documentId)
            ?? throw new CommandRejection('VERIFICATION_DOCUMENT_NOT_FOUND', 404);

        if (! hash_equals($document->sha256, hash('sha256', $document->content))) {
            throw new CommandRejection('VERIFICATION_DOCUMENT_INTEGRITY_FAILED', 409);
        }

        return ['filename' => $document->filename, 'media_type' => $document->media_type, 'content' => $document->content];
    }

    /** @return array<string, mixed> */
    public function approve(int $actorId, string $verificationId, int $expectedRevision, string $reason, string $requestId): array
    {
        return $this->command($actorId, $verificationId, $expectedRevision, $reason, $requestId, 'approve', function (?int $participant) use ($actorId, $verificationId, $expectedRevision, $reason, $requestId): OperationResult {
            $record = $this->decidable(InvestorVerification::query()->find($verificationId), $expectedRevision);
            $userId = $this->locked($record, $participant);
            if ($this->screening->holds($record->party_id)) {
                throw new CommandRejection('SCREENING_MATCH', 409);
            }
            // SBX-R01: past the sandbox's verified-investor limit the case stays in the queue, not verified.
            if ($record->purpose === 'investor') {
                $this->sandbox->admitInvestor($record->party_id);
            }
            try {
                $result = $this->verify->handle($actorId, $userId, $this->cases->identityReference($record->state),
                    'investor-verification:'.$record->id.'@'.$record->revision, $reason, $requestId,
                    fn (): array => $this->decide($verificationId, $expectedRevision, 'approved', $reason, $actorId),
                    match ($record->purpose) {
                        'investor' => 'investor',
                        'auditor' => 'auditor',
                        default => null,
                    });
            } catch (IdentityViolation $violation) {
                // The verified-person writer's refusal is this decision's outcome, kept like any other.
                throw new CommandRejection($violation->reason, $violation->status);
            }

            return new OperationResult('INVESTOR_VERIFIED', ['verification_id' => $verificationId, 'status' => 'approved',
                'party_id' => $result['party_id'], 'membership' => $result['membership']], $result['verification']['revision'], [], self::POLICY_VERSION);
        });
    }

    /** @return array<string, mixed> */
    public function reject(int $actorId, string $verificationId, int $expectedRevision, string $reason, string $requestId, array $items = []): array
    {
        return $this->command($actorId, $verificationId, $expectedRevision, $reason, $requestId, 'reject', function (?int $participant) use ($actorId, $verificationId, $expectedRevision, $reason, $items): OperationResult {
            $record = $this->decidable(InvestorVerification::query()->find($verificationId), $expectedRevision);
            $this->locked($record, $participant);
            Party::query()->lockForUpdate()->findOrFail($record->party_id);
            $decision = $this->decide($verificationId, $expectedRevision, 'rejected', $reason, $actorId,
                RevisionItems::pick($items, $this->cases->revisable($record->state, $record->purpose)));

            return new OperationResult('VERIFICATION_REJECTED', ['verification_id' => $verificationId, 'status' => 'rejected'],
                $decision['revision'], [], self::POLICY_VERSION);
        });
    }

    /**
     * Locks the reviewer and the case's one account in ascending ID, then checks the reviewer's current
     * permission under that lock, before the journal either replays a recorded decision or records a new
     * one. Every later lock (identity, Party, submission) follows these accounts.
     *
     * @param  Closure(int|null): OperationResult  $operation
     * @return array<string, mixed>
     */
    private function command(int $actorId, string $verificationId, int $expectedRevision, string $reason, string $requestId, string $decision, Closure $operation): array
    {
        if (trim($reason) === '' || mb_strlen($reason) > 1000) {
            return ['status' => 'rejected', 'code' => 'DECISION_REASON_REQUIRED', 'field_errors' => ['reason' => ['Give the reason for this decision, in at most 1,000 characters.']], 'http_status' => 422];
        }
        try {
            return DB::transaction(function () use ($actorId, $verificationId, $expectedRevision, $reason, $requestId, $decision, $operation): array {
                $record = InvestorVerification::query()->find($verificationId);
                $participant = $record === null ? null : $this->participant($record->party_id);
                User::query()->whereKey(array_filter([$actorId, $participant]))->orderBy('id')->lockForUpdate()->get();

                return $this->staff->handle($actorId, 'investors.verify', fn (): array => $this->journal->execute('staff:'.$actorId, $actorId,
                    'investor.verification.'.$decision, $requestId, 'investor.verification', $verificationId,
                    ['expected_revision' => $expectedRevision, 'reason' => $reason],
                    // The accounts and the reviewer's permission are already locked and checked above, for a first run and a replay alike.
                    static function (): void {},
                    static function () use ($operation, $participant): OperationResult {
                        try {
                            return $operation($participant);
                        } catch (CommandRejection $rejection) {
                            // A recorded refusal carries the KYC policy it was decided under, like an approval or rejection.
                            throw $rejection->underPolicy(self::POLICY_VERSION);
                        }
                    }));
            }, 3);
        } catch (CommandRejection $exception) {
            // Refused before it was recorded (a reused request_id): answered like a recorded refusal.
            return ['status' => 'rejected', 'code' => $exception->reason, 'field_errors' => $exception->fieldErrors, 'http_status' => $exception->status];
        }
    }

    /** A read before any lock, rechecked under the submission lock in decide(). */
    private function decidable(?InvestorVerification $record, int $expectedRevision): InvestorVerification
    {
        if ($record === null) {
            throw new CommandRejection('VERIFICATION_NOT_FOUND', 404);
        }
        if ($record->revision !== $expectedRevision) {
            throw new CommandRejection('VERSION_CONFLICT', 409, $record->revision);
        }
        if ($record->status !== 'submitted') {
            throw new CommandRejection('VERIFICATION_NOT_SUBMITTED', 409, $record->revision);
        }

        return $record;
    }

    /** The one account a self-submitted case belongs to, or null when there is none or more than one. */
    private function participant(string $partyId): ?int
    {
        $users = User::query()->where('party_id', $partyId)->pluck('id');

        return $users->count() === 1 ? (int) $users->first() : null;
    }

    /**
     * Rereads the case's account under the account locks: it must still be exactly the one account locked
     * before the journal ran. Several accounts, none, or a changed account-to-Party link is for an identity
     * operator, never a staff decision.
     */
    private function locked(InvestorVerification $record, ?int $participant): int
    {
        $current = $this->participant($record->party_id);
        if ($current === null || $current !== $participant) {
            throw new CommandRejection('IDENTITY_RECONCILIATION_REQUIRED', 409);
        }

        return $current;
    }

    /**
     * Locks the submission last, rechecks it and closes it with the reviewer's reason. An approval also
     * rechecks the whole submission and binds the hash-pinned uploads it verified.
     *
     * @param  'approved'|'rejected'  $outcome
     * @param  list<array{key: string, label: string, note: string}>  $items
     * @return array{verification_id: string, revision: int, documents?: array<string, string>}
     */
    private function decide(string $verificationId, int $expectedRevision, string $outcome, string $reason, int $actorId, array $items = []): array
    {
        $record = $this->decidable(InvestorVerification::query()->whereKey($verificationId)->lockForUpdate()->first(), $expectedRevision);
        $facts = ['verification_id' => $record->id];
        if ($outcome === 'approved') {
            $this->cases->complete($record->state, now()->toDateTimeImmutable(), $record->purpose);
            $uploads = array_filter($record->state['uploads']);
            $documents = InvestorVerificationDocument::query()->where('investor_verification_id', $record->id)->whereIn('id', $uploads)->get()->keyBy('id');
            if ($documents->count() !== count($uploads)) {
                throw new CommandRejection('VERIFICATION_DOCUMENT_REQUIRED', 409, $record->revision);
            }
            // The reader's own integrity check: evidence whose content no longer matches its pinned hash never approves.
            foreach ($documents as $document) {
                if (! hash_equals($document->sha256, hash('sha256', $document->content))) {
                    throw new CommandRejection('VERIFICATION_DOCUMENT_INTEGRITY_FAILED', 409, $record->revision);
                }
            }
            $facts['documents'] = array_map(fn (string $id): string => (string) $documents[$id]->sha256, $uploads);
            // One step for an Auditor (#622 follow-up): the ICPAR licence reviewed with the identity becomes their standing.
            if ($record->purpose === 'auditor') {
                // complete() above refuses a check with no certificate, and the count check refuses one whose upload is gone.
                $certificate = $documents[$uploads['certificate'] ?? ''];
                $this->auditors->accreditFromIdentityCheck($actorId, $record->party_id, $record->state['licence_number'] ?? '',
                    $record->state['licence_expires_on'] ?? '', $certificate->filename, $certificate->content,
                    'investor-verification:'.$record->id.'@'.$record->revision, $reason);
            }
        }
        $state = [...$record->state, 'decision' => ['outcome' => $outcome, 'reason' => $reason, 'decided_at' => now()->toIso8601String(),
            ...($items === [] ? [] : ['items' => $items])]];
        // What a send-back asked for stays with the case while the person edits it, since each edit clears the decision.
        if ($outcome === 'rejected') {
            $state['revision'] = ['reason' => $reason, 'items' => $items, 'requested_at' => now()->toIso8601String()];
        }
        $record->forceFill(['revision' => $expectedRevision + 1, 'status' => $outcome, 'state' => $state])->save();
        (new InvestorVerificationVersion)->forceFill(['investor_verification_id' => $record->id, 'revision' => $record->revision,
            'status' => $outcome, 'snapshot' => $state, 'actor_user_id' => $actorId, 'command' => 'verification.'.($outcome === 'approved' ? 'approve' : 'reject'),
            'reason' => $reason, 'policy_version' => self::POLICY_VERSION])->save();
        $this->notices->record($record->party_id, $outcome === 'approved' ? PartyNoticeKind::VerificationApproved : PartyNoticeKind::VerificationRejected,
            $outcome === 'approved' ? ($record->purpose === 'investor' ? [] : ['purpose' => $record->purpose])
                : ['reason' => $reason],
            'investor-verification:'.$record->id.'@'.$record->revision, null,
            array_map(fn (array $item): array => ['label' => $item['label'], 'note' => $item['note']], $items));

        return [...$facts, 'revision' => $record->revision];
    }

    /**
     * @param  Builder<InvestorVerification>  $query
     * @return Builder<InvestorVerification>
     */
    private function withAccount(Builder $query): Builder
    {
        $account = fn (string $column) => User::query()->select($column)->whereColumn('users.party_id', 'investor_verifications.party_id')->orderBy('id')->limit(1);

        return $query->select('investor_verifications.*')->addSelect(['account_name' => $account('name'), 'account_email' => $account('email')]);
    }
}
