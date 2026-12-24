<?php

declare(strict_types=1);

namespace App\Infrastructure\Business;

use App\Application\Auditor\Contracts\AuditReportPublicationStore;
use App\Application\Auditor\Contracts\PublishedApplicationReport;
use App\Application\Auditor\WithAcceptedAuditAssignment;
use App\Application\Auditor\WithCurrentAuditAssignment;
use App\Application\Business\Contracts\AcceptedApplicationStore;
use App\Application\Business\Contracts\BusinessApplicationStore;
use App\Application\Business\Contracts\BusinessAuthorityStore;
use App\Application\Business\Contracts\BusinessCreditFactsStore;
use App\Application\Business\Contracts\BusinessExposureStore;
use App\Application\Business\Contracts\RepeatRaiseHistory;
use App\Application\Business\Contracts\ServicingRecord;
use App\Application\Business\WithBusinessAuthority;
use App\Application\Evidence\Contracts\StatementStore;
use App\Application\Evidence\WithBusinessStatementVerification;
use App\Application\Identity\Contracts\AccountFreezes;
use App\Application\Identity\Contracts\IdentityAccessStore;
use App\Application\Identity\Contracts\IdentityRepository;
use App\Application\Identity\WithCurrentConsent;
use App\Application\Operations\Contracts\CanonicalJson;
use App\Application\Operations\Contracts\ChangeFeed;
use App\Application\Operations\Contracts\OperationJournal;
use App\Application\Operations\Contracts\PlatformFeatures;
use App\Application\Operations\Contracts\PolicySettings;
use App\Domain\Business\ApplicationAcceptance;
use App\Domain\Business\ApplicationDraft;
use App\Domain\Business\ApplicationEvidence;
use App\Domain\Business\RepeatRaiseWait;
use App\Domain\Disbursement\PlatformFee;
use App\Domain\Identity\ConsentDocuments;
use App\Domain\Identity\IdentityViolation;
use App\Domain\Operations\ChangeScope;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\OperationResult;
use App\Domain\Operations\PlatformFeature;
use App\Domain\Underwriting\ApplicationUnderwriting;
use App\Domain\Underwriting\ExactFinancialValue;
use App\Domain\Underwriting\FlatReturnPricing;
use App\Domain\Underwriting\LoanCapacity;
use App\Domain\Underwriting\QuoteReturnSplit;
use App\Domain\Underwriting\UnderwritingObservationWindow;
use App\Domain\Underwriting\UnderwritingViolation;
use App\Models\BusinessApplication;
use App\Models\BusinessApplicationClosure;
use App\Models\BusinessApplicationQuote;
use App\Models\BusinessApplicationRelease;
use App\Models\BusinessApplicationSignature;
use App\Models\BusinessApplicationSubmission;
use App\Models\BusinessApplicationVersion;
use App\Models\BusinessCampaign;
use App\Models\BusinessExposureReservation;
use App\Models\BusinessProfile;
use Closure;
use DateTimeImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * @phpstan-import-type Fields from ApplicationDraft
 * @phpstan-import-type Application from BusinessApplicationStore
 * @phpstan-import-type AuditApplication from BusinessApplicationStore
 * @phpstan-import-type Business from \App\Application\Business\Contracts\BusinessAuthorityStore
 * @phpstan-import-type Verification from \App\Application\Evidence\Contracts\StatementStore
 * @phpstan-import-type Snapshot from BusinessCreditFactsStore as CreditSnapshot
 * @phpstan-import-type Release from \App\Application\Identity\Contracts\ConsentCatalog
 * @phpstan-import-type Terms from \App\Domain\Business\MandateAuthority
 * @phpstan-import-type EvaluationExpectation from BusinessApplicationStore
 * @phpstan-import-type Selection from UnderwritingObservationWindow
 * @phpstan-import-type Work from \App\Application\Auditor\Contracts\AuditAssignmentStore
 * @phpstan-import-type AuditBinding from BusinessApplicationStore
 * @phpstan-import-type AcceptedAssignment from \App\Application\Auditor\Contracts\AuditAssignmentStore
 */
final class EloquentBusinessApplicationStore implements AcceptedApplicationStore, BusinessApplicationStore
{
    /**
     * What a Business is told when its quote is refused. DSCR_BELOW_CUTOFF is no longer evaluated under
     * BRS v4.1 (capacity refusals say CAPACITY_BELOW_MINIMUM) but quotes stored before it still carry it.
     *
     * @var array<string, string>
     */
    private const array REFUSAL_MESSAGES = [
        'RESTRICTION_ACTIVE' => 'A current restriction prevents this offer.',
        'POLICY_INPUT_REQUIRED' => 'Required credit history is unavailable.',
        'DSCR_BELOW_CUTOFF' => 'Your verified cash flow does not cover the repayments on this amount. Try a smaller amount or a longer term.',
        'CAPACITY_BELOW_MINIMUM' => 'The available borrowing capacity is below the minimum offer.',
        'EXPOSURE_LIMIT' => 'The available borrowing capacity is below the minimum offer.',
        'REVENUE_BELOW_MINIMUM' => 'Your verified revenue over the last twelve months is below the minimum Rozine needs for an offer.',
        'RATING_BELOW_MINIMUM' => 'Your rating is below the lowest rating that may raise on Rozine.',
    ];

    public function __construct(
        private WithBusinessAuthority $authority,
        private IdentityRepository $identities,
        private OperationJournal $journal,
        private ApplicationDraft $drafts,
        private WithCurrentAuditAssignment $assignments,
        private WithBusinessStatementVerification $verifications,
        private BusinessCreditFactsStore $creditFacts,
        private CanonicalJson $json,
        private ApplicationUnderwriting $underwriting,
        private WithCurrentConsent $consents,
        private ConsentDocuments $documents,
        private ApplicationAcceptance $acceptances,
        private ApplicationEvidence $applicationEvidence,
        private BusinessAuthorityStore $businesses,
        private IdentityAccessStore $access,
        private UnderwritingObservationWindow $windows,
        private WithAcceptedAuditAssignment $acceptedAssignments,
        private AuditReportPublicationStore $reports,
        private BusinessExposureStore $exposures,
        private StatementStore $statements,
        private PublishedApplicationReport $publishedReports,
        private ChangeFeed $changes,
        private ServicingRecord $servicing,
        private AccountFreezes $freezes,
        private RepeatRaiseHistory $repeatHistory,
        private PlatformFeatures $features,
        private PolicySettings $policies,
    ) {}

    /**
     * @template TResult
     *
     * @param  Closure(array<string, mixed>): TResult  $operation
     * @param  Closure(string): void|null  $passedGate
     * @return TResult
     */
    public function withReleaseInput(string $businessId, string $applicationId, Closure $operation, ?Closure $passedGate = null): mixed
    {
        return $this->statements->withSystemVerification($businessId, function (array $business, ?array $verification) use ($applicationId, $operation, $passedGate): mixed {
            $application = $this->application($business['id'], $applicationId);
            if ($application->status !== 'submitted') {
                throw new CommandRejection('APPLICATION_NOT_SUBMITTED', revision: $application->revision);
            }
            if (BusinessApplicationClosure::query()->where('business_application_id', $application->id)->exists()) {
                throw new CommandRejection('APPLICATION_CLOSED', revision: $application->revision);
            }
            $binding = $this->auditBinding($application);
            $submitted = $this->submittedSnapshot($application);
            $reservation = BusinessExposureReservation::query()->where('business_id', $business['id'])
                ->where('business_application_id', $application->id)->whereKey($submitted['submission_id'])->first();
            if ($reservation === null) {
                throw new CommandRejection('EXPOSURE_RESERVATION_REQUIRED', revision: $application->revision);
            }
            $this->exposures->current($business['id']);
            if (($reservation->payload['submission_sha256'] ?? null) !== $binding['submission']['sha256']
                || ($reservation->payload['quote_sha256'] ?? null) !== $binding['quote']['sha256']
                || ($reservation->payload['quote_id'] ?? null) !== $binding['quote']['id']) {
                throw new RuntimeException('BUSINESS_EXPOSURE_INTEGRITY_FAILED');
            }
            if ($submitted['agreement']['mandate_version'] !== $business['mandate_version']
                || $this->json->encode($submitted['agreement']['mandate']) !== $this->json->encode($business['mandate'])) {
                throw new CommandRejection('AUTHORITY_CHANGED', revision: $application->revision);
            }

            return $this->creditFacts->withCurrent($business['id'], function (?array $credit) use ($business, $verification, $application, $binding, $submitted, $reservation, $operation, $passedGate): mixed {
                // A frozen Business cannot launch a new raise (#812).
                if (($credit['facts']['restriction_active'] ?? false)
                    || $this->freezes->isFrozen((string) BusinessProfile::query()->whereKey($business['id'])->value('entity_party_id'))) {
                    throw new CommandRejection('RESTRICTION_ACTIVE', revision: $application->revision);
                }
                $quote = $this->currentQuote($application, $business, $verification, $credit, $reservation->id);
                if ($quote === null) {
                    throw new CommandRejection('QUOTE_STALE', revision: $application->revision);
                }
                $signatures = $this->signatures($application, $quote, $submitted['binding_sha256']);
                $retained = array_map(fn (BusinessApplicationSignature $signature): array => ['id' => $signature->id, 'sha256' => $signature->sha256], $signatures);
                if ($retained !== $submitted['signatures']
                    || array_column($signatures, 'actor_party_id') !== $business['mandate']['required_signatories']) {
                    throw new CommandRejection('SIGNATURES_REQUIRED', revision: $application->revision);
                }
                $kept = self::keptPolicy($quote->payload['result']['policy'] ?? []);
                $window = $this->observationWindow($verification, $credit, now('UTC')->toImmutable(), $kept);
                $principal = $quote->payload['result']['capacity']['offer']['principal']['amount'];
                // Re-run under the policy values the quote was sized with, so a founders' change since never fails or re-sizes it.
                $result = $this->calculate($business['id'], $application->draft['target'], $application->draft['term_months'], $verification, $credit,
                    $quote->payload['accepted_principal'], $window, $quote->payload['accepted_commitments'], $kept);
                // A quote keeps only the policy values recorded when it was made.
                if (! array_key_exists('policy', $quote->payload['result'])) {
                    unset($result['policy']);
                } elseif (is_array($quote->payload['result']['policy'])) {
                    $result['policy'] = array_intersect_key($result['policy'], $quote->payload['result']['policy']);
                }
                if (! $result['eligible'] || $this->json->encode($result) !== $this->json->encode($quote->payload['result'])
                    || $principal !== $reservation->principal) {
                    throw new CommandRejection('ENGINE_GATE_FAILED', 422, $application->revision);
                }

                $passedGate?->__invoke('engine');

                return $this->consents->handle(function (?array $release) use ($business, $verification, $application, $binding, $submitted, $reservation, $quote, $operation, $passedGate): mixed {
                    if ($release === null || $this->json->encode($release) !== $this->json->encode($submitted['agreement']['release'])) {
                        throw new CommandRejection('TERMS_CHANGED', revision: $application->revision);
                    }

                    $passedGate?->__invoke('authority');

                    return $this->publishedReports->withPublishedApplication($business, $verification, $binding,
                        function (array $report) use ($business, $application, $binding, $reservation, $quote, $submitted, $operation, $passedGate): mixed {
                            $passedGate?->__invoke('report');

                            return $operation(['business' => $business, 'application' => $this->snapshot($application),
                                'binding' => $binding, 'reservation_id' => $reservation->id, 'principal' => $reservation->principal,
                                'quote' => $this->projectQuote($quote), 'agreement_sha256' => $submitted['binding_sha256'],
                                'review' => $submitted['review'], 'public_evidence' => $submitted['public_evidence'], 'report' => $report]);
                        });
                });
            });
        });
    }

    /** @return array{signatures_retained: bool, quote_current: bool, terms_current: bool} */
    public function publicationPrerequisites(string $businessId, string $applicationId): array
    {
        return $this->statements->withSystemVerification($businessId, function (array $business, ?array $verification) use ($applicationId): array {
            $application = $this->application($business['id'], $applicationId);
            if ($application->status !== 'submitted') {
                return ['signatures_retained' => false, 'quote_current' => false, 'terms_current' => false];
            }
            $binding = $this->auditBinding($application);
            $submitted = $this->submittedSnapshot($application);
            $quote = BusinessApplicationQuote::query()->findOrFail($binding['quote']['id']);
            $signatures = $this->signatures($application, $quote, $submitted['binding_sha256']);
            $retained = array_map(fn (BusinessApplicationSignature $signature): array => ['id' => $signature->id, 'sha256' => $signature->sha256], $signatures);

            return ['signatures_retained' => $retained === $submitted['signatures']
                && array_column($signatures, 'actor_party_id') === $business['mandate']['required_signatories'],
                'quote_current' => $this->creditFacts->withCurrent($business['id'],
                    fn (?array $credit): bool => $this->currentQuote($application, $business, $verification, $credit, $submitted['submission_id']) !== null),
                'terms_current' => $this->consents->handle(fn (?array $release): bool => $release !== null
                    && $this->json->encode($release) === $this->json->encode($submitted['agreement']['release']))];
        });
    }

    /** @return array<string, mixed> */
    public function index(int $userId, int $contextRevision, ?string $before = null, int $limit = 20): array
    {
        $discovered = $this->businesses->discover($userId, $contextRevision, $before, $limit);
        $entries = [];
        foreach ($discovered['ids'] as $businessId) {
            try {
                $entries[] = $this->authority->handle($userId, $contextRevision, $businessId, 'business.view', null,
                    fn (array $business, array $identity): array => $this->entry($business, $identity));
            } catch (CommandRejection $failure) {
                if (! in_array($failure->reason, ['BUSINESS_NOT_FOUND', 'MANDATE_REQUIRED', 'ACTION_FORBIDDEN'], true)) {
                    throw $failure;
                }
            } catch (IdentityViolation $failure) {
                if (! in_array($failure->reason, ['PARTY_AUTHORITY_REQUIRED', 'ORGANIZATION_REFERENCE_MISMATCH', 'MANDATE_REQUIRED'], true)) {
                    throw $failure;
                }
            }
        }

        return $this->access->withActiveRole($userId, 'business', null, $contextRevision,
            fn (): array => ['identity_context_revision' => $contextRevision, 'entries' => $entries,
                'next_cursor' => $discovered['next_cursor'], 'limit' => $limit]);
    }

    /** @return array<string, mixed> */
    public function home(int $userId, int $contextRevision, string $businessId): array
    {
        [$home, $draft, $party] = $this->authority->handle($userId, $contextRevision, $businessId, 'business.view', null, function (array $business, array $identity): array {
            $entry = $this->entry($business, $identity);
            $draft = ($entry['application']['status'] ?? null) === 'draft' ? BusinessApplication::query()->whereKey($entry['application']['id'])->first() : null;

            return [[...$entry, 'profile' => $business['profile'], 'draft_title' => $draft?->draft['title'] ?? null], $draft, (string) ($identity['party']['id'] ?? '')];
        });
        $signing = $draft !== null && BusinessApplicationSignature::query()->where('business_application_id', $draft->id)
            ->where('business_application_quote_id', $draft->current_quote_id)->exists();

        $evidence = $draft === null || $signing ? null : $this->page($userId, $contextRevision, $businessId, $draft->id)['evidence'];
        $blocked = $evidence['eligibility'] ?? null;
        // The evidence names what still holds the draft: missing months, a window gone stale or loan schedules (QA #1001, #1152).
        $code = ($blocked['status'] ?? null) === 'ineligible' ? $blocked['code'] : null;

        return [...$home, 'draft_signatures' => $signing
            ? $this->outstandingSignatures($this->review($userId, $contextRevision, $businessId, $draft->id)['acceptance']['signers'], $party) : null,
            'draft_blocked' => $code];
    }

    /**
     * Who still has to sign an open draft's current offer, once signing on it has begun: the
     * pending required signatories' names under the agreement as `review` binds it now (current
     * offer, mandate and consent release), and whether the person reading is one of them. A new
     * consent release therefore asks everyone to sign again. Nothing waits once all have signed.
     *
     * @param  list<array{party_id: string, name: string, state: string}>  $signers
     * @return array{pending: list<string>, viewer_signs: bool}|null
     */
    private function outstandingSignatures(array $signers, string $partyId): ?array
    {
        $pending = array_values(array_filter($signers, fn (array $signer): bool => $signer['state'] === 'pending'));

        return $pending === [] ? null : ['pending' => array_column($pending, 'name'),
            'viewer_signs' => in_array($partyId, array_column($pending, 'party_id'), true)];
    }

    /**
     * @param  array<string, mixed>  $business
     * @param  array<string, mixed>  $identity
     * @return array<string, mixed>
     */
    private function entry(array $business, array $identity): array
    {
        $canCreate = false;
        foreach ($business['mandate']['people'] as $person) {
            if ($person['party_id'] === $identity['party']['id']) {
                $canCreate = in_array('application.create', $person['permissions'], true);
            }
        }
        $pending = $this->pendingApplication($business['id']);
        $wait = $pending === null ? $this->repeatWait($business['id']) : null;
        $canCreate = $canCreate && $pending === null && $wait === null;
        $application = $pending ?? BusinessApplication::query()->where('business_id', $business['id'])->where('status', '<>', 'discarded')
            ->whereNotIn('id', BusinessApplicationClosure::query()->select('business_application_id'))->orderByRaw('CASE WHEN status = ? THEN 0 ELSE 1 END', ['draft'])->orderByDesc('id')->first();

        return ['business_id' => $business['id'], 'name' => $business['profile']['name'],
            'audit_report' => $this->reports->latestForBusiness($business['id']),
            'allowed_actions' => $canCreate ? ['application.create'] : [], 'repeat_wait' => $wait,
            'application' => $application === null ? null : ['id' => $application->id, 'status' => $application->status,
                'step' => $application->step, 'revision' => $application->revision]];
    }

    /** @return array<string, mixed> */
    public function create(int $userId, int $contextRevision, string $businessId, int $expectedRevision, string $requestId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'application.create', null,
            function (array $business, array $identity) use ($userId, $contextRevision, $businessId, $expectedRevision, $requestId): array {
                $partyId = $identity['party']['id'] ?? throw new IdentityViolation('IDENTITY_NOT_LINKED');

                return $this->journal->execute('party:'.$partyId, $userId, 'application.create', $requestId, 'business', $businessId,
                    ['identity_context_revision' => $contextRevision, 'expected_revision' => $expectedRevision],
                    function () use ($userId, $contextRevision, $businessId): void {
                        $this->authority->handle($userId, $contextRevision, $businessId, 'application.create', null, fn (): bool => true);
                    },
                    function () use ($userId, $partyId, $business, $expectedRevision): OperationResult {
                        if ($expectedRevision !== 0) {
                            throw new CommandRejection('VERSION_CONFLICT', 409, 0);
                        }
                        $this->assertNoPendingApplication($business['id'], null, 0);
                        $existing = BusinessApplication::query()->where('business_id', $business['id'])->where('status', 'draft')->lockForUpdate()->first();
                        if ($existing !== null) {
                            return new OperationResult('APPLICATION_RESUMED', ['application' => $this->snapshot($existing)], $existing->revision);
                        }
                        $wait = $this->repeatWait($business['id']);
                        if ($wait !== null) {
                            throw new CommandRejection($wait['reason'], 409, 0, data: ['until' => $wait['until']]);
                        }
                        $application = new BusinessApplication;
                        $application->forceFill(['business_id' => $business['id'], 'revision' => 1, 'status' => 'draft', 'step' => 'business',
                            'draft' => $this->drafts->empty(), 'mandate_version' => $business['mandate_version']])->save();
                        $this->recordVersion($application, $userId, $partyId, $business['mandate_version']);

                        return new OperationResult('APPLICATION_CREATED', ['application' => $this->snapshot($application)], 1);
                    });
            });
    }

    /** @return array<string, mixed> */
    public function discard(int $userId, int $contextRevision, string $businessId, string $applicationId, int $expectedRevision, string $requestId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'application.save', null,
            function (array $business, array $identity) use ($userId, $contextRevision, $businessId, $applicationId, $expectedRevision, $requestId): array {
                $partyId = $identity['party']['id'] ?? throw new IdentityViolation('IDENTITY_NOT_LINKED');
                $application = $this->application($businessId, $applicationId);

                return $this->journal->execute('party:'.$partyId, $userId, 'application.discard', $requestId, 'application', $applicationId,
                    ['identity_context_revision' => $contextRevision, 'expected_revision' => $expectedRevision],
                    function () use ($userId, $contextRevision, $businessId): void {
                        $this->authority->handle($userId, $contextRevision, $businessId, 'application.save', null, fn (): bool => true);
                    },
                    function () use ($application, $business, $userId, $partyId, $expectedRevision): OperationResult {
                        $this->drafts->assertEditable($application->status, $application->revision, $expectedRevision);
                        $application->forceFill(['status' => 'discarded', 'revision' => $expectedRevision + 1])->save();
                        $this->recordVersion($application, $userId, $partyId, $business['mandate_version']);

                        return new OperationResult('APPLICATION_DISCARDED', ['application' => $this->snapshot($application)], $application->revision);
                    });
            });
    }

    /**
     * @param  Fields  $fields
     * @return array<string, mixed>
     */
    public function save(int $userId, int $contextRevision, string $businessId, string $applicationId, int $expectedRevision, array $fields, ?string $step, string $requestId): array
    {
        if ($step === 'review') {
            return $this->advanceToReview($userId, $contextRevision, $businessId, $applicationId, $expectedRevision, $fields, $requestId);
        }

        return $this->authority->handle($userId, $contextRevision, $businessId, 'application.save', null,
            function (array $business, array $identity) use ($userId, $contextRevision, $businessId, $applicationId, $expectedRevision, $fields, $step, $requestId): array {
                $partyId = $identity['party']['id'] ?? throw new IdentityViolation('IDENTITY_NOT_LINKED');
                $application = $this->application($businessId, $applicationId);

                return $this->journal->execute('party:'.$partyId, $userId, 'application.save', $requestId, 'application', $applicationId,
                    ['identity_context_revision' => $contextRevision, 'expected_revision' => $expectedRevision, 'draft' => $fields, 'step' => $step],
                    function () use ($userId, $contextRevision, $businessId): void {
                        $this->authority->handle($userId, $contextRevision, $businessId, 'application.save', null, fn (): bool => true);
                    },
                    function () use ($application, $business, $userId, $partyId, $expectedRevision, $fields, $step): OperationResult {
                        $this->drafts->assertEditable($application->status, $application->revision, $expectedRevision);
                        $fields = $this->drafts->normalize($fields);
                        if ($step !== null && ! in_array($step, ['business', 'raise'], true)) {
                            throw new CommandRejection('APPLICATION_STEP_INVALID', 422, $application->revision,
                                ['step' => ['A draft may resume at the Business or Raise step.']]);
                        }
                        $application->forceFill(['draft' => $fields, 'step' => $step ?? $application->step, 'revision' => $expectedRevision + 1, 'current_quote_id' => null,
                            'mandate_version' => $business['mandate_version']])->save();
                        $this->recordVersion($application, $userId, $partyId, $business['mandate_version']);

                        return new OperationResult('APPLICATION_SAVED', $this->consents->handle(
                            fn (?array $release): array => $this->reviewForQuote($application, $business, null, $release)), $application->revision);
                    });
            });
    }

    /**
     * @param  Fields  $fields
     * @return array<string, mixed>
     */
    private function advanceToReview(int $userId, int $contextRevision, string $businessId, string $applicationId, int $expectedRevision, array $fields, string $requestId): array
    {
        return $this->verifications->handle($userId, $contextRevision, $businessId, 'application.save', null,
            function (array $business, array $identity, ?array $verification) use ($userId, $contextRevision, $businessId, $applicationId, $expectedRevision, $fields, $requestId): array {
                return $this->creditFacts->withCurrent($businessId, function (?array $credit) use ($business, $identity, $verification, $userId, $contextRevision, $businessId, $applicationId, $expectedRevision, $fields, $requestId): array {
                    $partyId = $identity['party']['id'] ?? throw new IdentityViolation('IDENTITY_NOT_LINKED');
                    $application = $this->application($businessId, $applicationId);

                    return $this->journal->execute('party:'.$partyId, $userId, 'application.save', $requestId, 'application', $applicationId,
                        ['identity_context_revision' => $contextRevision, 'expected_revision' => $expectedRevision, 'draft' => $fields, 'step' => 'review'],
                        function (): void {}, function () use ($application, $business, $verification, $credit, $userId, $partyId, $expectedRevision, $fields): OperationResult {
                            $this->drafts->assertEditable($application->status, $application->revision, $expectedRevision);
                            $normalized = $this->drafts->normalize($fields);
                            $quote = $this->currentQuote($application, $business, $verification, $credit);
                            if ($quote === null || ! $quote->payload['result']['eligible'] || $normalized !== $this->drafts->normalize($application->draft)) {
                                throw new CommandRejection('QUOTE_STALE', 409, $application->revision,
                                    ['step' => ['Save and evaluate the current request before continuing to Review.']]);
                            }
                            $this->assertNoPendingApplication($business['id'], $application->id, $application->revision);
                            $errors = $this->drafts->reviewErrors($normalized);
                            if ($errors !== []) {
                                throw new CommandRejection('APPLICATION_INPUT_INVALID', 422, $application->revision, $errors);
                            }
                            $application->forceFill(['step' => 'review', 'revision' => $application->revision + 1])->save();
                            $this->recordVersion($application, $userId, $partyId, $business['mandate_version']);

                            return new OperationResult('APPLICATION_SAVED', $this->consents->handle(
                                fn (?array $release): array => $this->reviewForQuote($application, $business, $quote, $release)), $application->revision);
                        });
                });
            });
    }

    /**
     * @param  EvaluationExpectation|null  $expectation
     * @return array<string, mixed>
     */
    public function evaluate(int $userId, int $contextRevision, string $businessId, string $applicationId, int $expectedRevision, ?string $acceptedPrincipal, string $requestId, ?array $expectation = null): array
    {
        return $this->verifications->handle($userId, $contextRevision, $businessId, 'application.evaluate', null,
            function (array $business, array $identity, ?array $verification) use ($userId, $contextRevision, $businessId, $applicationId, $expectedRevision, $acceptedPrincipal, $requestId, $expectation): array {
                return $this->creditFacts->withCurrent($businessId, function (?array $credit) use ($business, $identity, $verification, $userId, $contextRevision, $applicationId, $businessId, $expectedRevision, $acceptedPrincipal, $requestId, $expectation): array {
                    $partyId = $identity['party']['id'] ?? throw new IdentityViolation('IDENTITY_NOT_LINKED');
                    $application = $this->application($businessId, $applicationId);

                    return $this->journal->execute('party:'.$partyId, $userId, 'application.evaluate', $requestId, 'application', $applicationId,
                        ['identity_context_revision' => $contextRevision, 'expected_revision' => $expectedRevision, 'accepted_principal' => $acceptedPrincipal,
                            ...($expectation === null ? [] : ['expectation' => $expectation])],
                        function (): void {}, function () use ($application, $business, $verification, $credit, $userId, $partyId, $expectedRevision, $acceptedPrincipal, $expectation): OperationResult {
                            $this->drafts->assertEditable($application->status, $application->revision, $expectedRevision);
                            $this->assertNoPendingApplication($business['id'], $application->id, $application->revision);
                            $draft = $this->drafts->normalize($application->draft);
                            if ($expectation !== null && ($expectation['target'] !== $draft['target'] || $expectation['term_months'] !== $draft['term_months']
                                || $expectation['evidence_version'] !== $this->evidenceVersion($verification))) {
                                throw new CommandRejection('QUOTE_STALE', 409, $application->revision);
                            }
                            $minimum = $this->underwriting->policy()['min_principal'];
                            if ($draft['target'] === null || $draft['term_months'] === null || ExactFinancialValue::amount($draft['target'])->isLessThan($minimum)) {
                                throw new CommandRejection('APPLICATION_INPUT_INVALID', 422, $application->revision,
                                    ['target' => ['Request at least RWF '.number_format($minimum).' and select a supported term.']]);
                            }
                            $now = now('UTC')->toImmutable();
                            $window = $this->observationWindow($verification, $credit, $now);
                            $calendar = $window['calendar'];
                            $commitments = $this->exposures->current($business['id']);
                            $result = $this->calculate($business['id'], $draft['target'], $draft['term_months'], $verification, $credit, $acceptedPrincipal, $window, $commitments);
                            $prior = BusinessApplicationQuote::query()->where('business_application_id', $application->id)->orderByDesc('revision')->first();
                            $quote = new BusinessApplicationQuote;
                            $quote->id = (string) Str::ulid();
                            $revision = ($prior->revision ?? 0) + 1;
                            $payload = ['quote_id' => $quote->id, 'quote_revision' => $revision,
                                'application_id' => $application->id, 'application_revision' => $application->revision,
                                'business_id' => $business['id'], 'mandate_version' => $business['mandate_version'],
                                'draft' => $draft, 'accepted_principal' => $acceptedPrincipal,
                                'evidence' => $this->evidenceBinding($verification), 'credit' => $this->creditBinding($credit),
                                'credit_source_reference' => $credit['source_reference'] ?? null, 'accepted_commitments' => $commitments,
                                'policy_version' => FlatReturnPricing::POLICY_VERSION, 'calculation_version' => ApplicationUnderwriting::VERSION,
                                'calendar' => $calendar, 'evidence_window' => $this->windowBinding($window), 'evaluated_at' => $now->format('Y-m-d\TH:i:s\Z'),
                                'actor_user_id' => $userId, 'actor_party_id' => $partyId, 'result' => $result];
                            $quote->forceFill(['business_application_id' => $application->id, 'revision' => $revision,
                                'payload' => $payload, 'sha256' => hash('sha256', $this->json->encode($payload))])->save();
                            $application->forceFill(['revision' => $application->revision + 1, 'current_quote_id' => $quote->id,
                                'mandate_version' => $business['mandate_version']])->save();
                            $this->recordVersion($application, $userId, $partyId, $business['mandate_version']);

                            return new OperationResult('APPLICATION_EVALUATED', $this->consents->handle(
                                fn (?array $release): array => $this->reviewForQuote($application, $business, $quote, $release)), $application->revision);
                        });
                });
            });
    }

    /** @return array<string, mixed>|null */
    public function quote(int $userId, int $contextRevision, string $businessId, string $applicationId): ?array
    {
        return $this->verifications->handle($userId, $contextRevision, $businessId, 'business.view', null,
            fn (array $business, array $identity, ?array $verification): ?array => $this->creditFacts->withCurrent($businessId,
                function (?array $credit) use ($business, $verification, $businessId, $applicationId): ?array {
                    $application = $this->application($businessId, $applicationId);
                    if ($application->status === 'submitted') {
                        return $this->submittedReview($application)['quote'];
                    }
                    $quote = $this->currentQuote($application, $business, $verification, $credit);

                    return $quote === null ? null : $this->projectQuote($quote);
                }));
    }

    /**
     * @param  array<string, mixed>  $acceptance
     * @return array<string, mixed>
     */
    public function submit(int $userId, int $contextRevision, string $businessId, string $applicationId, int $expectedRevision, array $acceptance, string $requestId): array
    {
        return $this->verifications->handle($userId, $contextRevision, $businessId, 'application.sign', null,
            function (array $business, array $identity, ?array $verification) use ($userId, $contextRevision, $businessId, $applicationId, $expectedRevision, $acceptance, $requestId): array {
                $partyId = $identity['party']['id'] ?? throw new IdentityViolation('IDENTITY_NOT_LINKED');
                if (! in_array($partyId, $business['mandate']['required_signatories'], true)) {
                    throw new CommandRejection('ACTION_FORBIDDEN', 403);
                }

                return $this->creditFacts->withCurrent($businessId, function (?array $credit) use ($business, $verification, $partyId, $userId, $contextRevision, $businessId, $applicationId, $expectedRevision, $acceptance, $requestId): array {
                    return $this->consents->handle(function (?array $release) use ($business, $verification, $credit, $partyId, $userId, $contextRevision, $businessId, $applicationId, $expectedRevision, $acceptance, $requestId): array {
                        $application = $this->application($businessId, $applicationId);

                        return $this->journal->execute('party:'.$partyId, $userId, 'application.submit', $requestId, 'application', $applicationId,
                            ['identity_context_revision' => $contextRevision, 'expected_revision' => $expectedRevision, 'acceptance' => $acceptance],
                            function (): void {}, function () use ($application, $business, $verification, $credit, $release, $partyId, $userId, $expectedRevision, $acceptance): OperationResult {
                                $this->drafts->assertEditable($application->status, $application->revision, $expectedRevision);
                                $this->assertNoPendingApplication($business['id'], $application->id, $application->revision);
                                if ($application->step !== 'review') {
                                    throw new CommandRejection('APPLICATION_STEP_INVALID', 422, $application->revision,
                                        ['step' => ['Continue to Review before signing.']]);
                                }
                                $errors = $this->drafts->reviewErrors($application->draft);
                                if ($errors !== []) {
                                    throw new CommandRejection('APPLICATION_INPUT_INVALID', 422, $application->revision, $errors);
                                }
                                $accepted = $this->acceptances->normalize($acceptance);
                                $quote = $this->currentQuote($application, $business, $verification, $credit);
                                if ($quote === null || ! $quote->payload['result']['eligible']
                                    || $accepted['quote_id'] !== $quote->id || $accepted['quote_revision'] !== $quote->revision
                                    || $accepted['mandate_version'] !== (string) $business['mandate_version']
                                    || $accepted['evidence_version'] !== $quote->payload['evidence']['sha256']
                                    || $accepted['accepted_principal'] !== $quote->payload['result']['capacity']['offer']['principal']['amount']) {
                                    throw new CommandRejection('QUOTE_STALE', 409, $application->revision);
                                }
                                if ($release === null) {
                                    throw new CommandRejection('CONSENT_DOCUMENTS_UNAVAILABLE', 409, $application->revision);
                                }
                                $this->documents->assertAccepted($release['documents'], $release['disclosures'], $accepted['documents'], $accepted['disclosures']);
                                $agreement = $this->agreement($application, $business, $quote, $release);
                                $bindingHash = hash('sha256', $this->json->encode($agreement));
                                $signatures = $this->signatures($application, $quote, $bindingHash);
                                foreach ($signatures as $signature) {
                                    if ($signature->actor_party_id === $partyId) {
                                        return new OperationResult('APPLICATION_SIGNATURE_RECORDED',
                                            $this->reviewData($application, $quote, $agreement, $signatures), $application->revision);
                                    }
                                }
                                $signature = new BusinessApplicationSignature;
                                $signature->id = (string) Str::ulid();
                                $payload = ['signature_id' => $signature->id, 'application_id' => $application->id,
                                    'quote_id' => $quote->id, 'consent_release_id' => $release['id'], 'binding_sha256' => $bindingHash,
                                    'agreement' => $agreement, 'actor_user_id' => $userId, 'actor_party_id' => $partyId,
                                    'signature_name' => $accepted['signature_name'], 'terms' => true, 'privacy' => true,
                                    'signed_at' => now('UTC')->format('Y-m-d\TH:i:s\Z')];
                                $signature->forceFill(['business_application_id' => $application->id, 'business_application_quote_id' => $quote->id,
                                    'consent_release_id' => $release['id'], 'actor_party_id' => $partyId, 'binding_sha256' => $bindingHash,
                                    'payload' => $payload, 'sha256' => hash('sha256', $this->json->encode($payload))])->save();
                                $signatures[] = $signature;
                                $application->revision++;
                                $review = $this->reviewData($application, $quote, $agreement, $signatures);
                                $complete = $review['acceptance']['signatures_complete'];
                                if ($complete) {
                                    $application->status = 'submitted';
                                    $application->step = 'submitted';
                                    $review['application'] = $this->snapshot($application);
                                    $review['submission'] = $this->submissionProjection($application);
                                    $submission = new BusinessApplicationSubmission;
                                    $submission->id = (string) Str::ulid();
                                    $review['submission']['exposure_reservation_id'] = $submission->id;
                                    $payload = ['submission_id' => $submission->id, 'application_id' => $application->id,
                                        'application_revision' => $application->revision, 'quote_id' => $quote->id,
                                        'binding_sha256' => $bindingHash, 'agreement' => $agreement,
                                        'signatures' => array_map(fn (BusinessApplicationSignature $item): array => ['id' => $item->id, 'sha256' => $item->sha256], $signatures),
                                        'submitted_at' => now('UTC')->format('Y-m-d\TH:i:s\Z'), 'review' => $review,
                                        'public_evidence' => $this->projectEvidence($business, $verification, $credit, $application, $quote)];
                                    $submission->forceFill(['business_application_id' => $application->id, 'business_application_quote_id' => $quote->id,
                                        'revision' => $application->revision, 'binding_sha256' => $bindingHash,
                                        'payload' => $payload, 'sha256' => hash('sha256', $this->json->encode($payload))])->save();
                                    $this->exposures->reserve($business['id'], $submission->id);
                                    $application->current_submission_id = $submission->id;
                                    $this->changes->record(ChangeScope::staffQueue('applications'), 'staff_queue', 'applications');
                                }
                                $application->save();
                                $this->recordVersion($application, $userId, $partyId, $business['mandate_version']);

                                return new OperationResult($complete ? 'APPLICATION_SUBMITTED' : 'APPLICATION_SIGNATURE_RECORDED', $review, $application->revision);
                            });
                    });
                });
            });
    }

    /** @return array<string, mixed> */
    public function review(int $userId, int $contextRevision, string $businessId, string $applicationId): array
    {
        return $this->verifications->handle($userId, $contextRevision, $businessId, 'business.view', null,
            function (array $business, array $identity, ?array $verification) use ($businessId, $applicationId): array {
                $application = $this->application($businessId, $applicationId);
                if ($application->status === 'submitted') {
                    return $this->submittedReview($application);
                }

                return $this->creditFacts->withCurrent($businessId, function (?array $credit) use ($application, $business, $verification): array {
                    return $this->consents->handle(function (?array $release) use ($application, $business, $verification, $credit): array {
                        $quote = $this->currentQuote($application, $business, $verification, $credit);

                        return $this->reviewForQuote($application, $business, $quote, $release);
                    });
                });
            });
    }

    /**
     * @param  Business  $business
     * @param  Release|null  $release
     * @return array<string, mixed>
     */
    private function reviewForQuote(BusinessApplication $application, array $business, ?BusinessApplicationQuote $quote, ?array $release): array
    {
        if ($quote === null || ! $quote->payload['result']['eligible'] || $release === null) {
            return ['application' => $this->snapshot($application), 'quote' => $quote === null ? null : $this->projectQuote($quote),
                'acceptance' => $this->projectAcceptance($business['mandate'], $business['mandate_version'], $release, []), 'submission' => null];
        }
        $agreement = $this->agreement($application, $business, $quote, $release);
        $signatures = $this->signatures($application, $quote, hash('sha256', $this->json->encode($agreement)));

        return $this->reviewData($application, $quote, $agreement, $signatures);
    }

    /** @return array<string, mixed> */
    public function page(int $userId, int $contextRevision, string $businessId, string $applicationId): array
    {
        return $this->verifications->handle($userId, $contextRevision, $businessId, 'business.view', null,
            function (array $business, array $identity, ?array $verification) use ($businessId, $applicationId, $contextRevision): array {
                return $this->creditFacts->withCurrent($businessId, function (?array $credit) use ($business, $identity, $verification, $businessId, $applicationId, $contextRevision): array {
                    return $this->consents->handle(function (?array $release) use ($business, $identity, $verification, $credit, $businessId, $applicationId, $contextRevision): array {
                        $application = $this->application($businessId, $applicationId);
                        $submitted = $application->status === 'submitted' ? $this->submittedSnapshot($application) : null;
                        $quote = $application->status === 'submitted' ? null : $this->currentQuote($application, $business, $verification, $credit);
                        $review = $submitted === null ? $this->reviewForQuote($application, $business, $quote, $release) : $this->submittedReview($application);
                        $pending = $this->pendingApplication($businessId, $applicationId);

                        return ['review' => $review, 'business_id' => $businessId, 'identity_context_revision' => $contextRevision,
                            'pending_application' => $pending === null ? null : ['id' => $pending->id], 'stage' => $this->stage($application),
                            'evidence' => $submitted === null ? $this->projectEvidence($business, $verification, $credit, $application, $quote) : $submitted['public_evidence'],
                            'allowed_actions' => $this->allowedActions($application, $business, $identity['party']['id'] ?? '', $review, $pending)];
                    });
                });
            });
    }

    /**
     * @param  array<string, mixed>  $result
     * @return array<string, mixed>
     */
    public function projectOperation(int $userId, int $contextRevision, array $result): array
    {
        if ($result['status'] !== 'completed') {
            return $result;
        }
        $recorded = $result['data']['application'];
        $page = $this->page($userId, $contextRevision, $recorded['business_id'], $recorded['id']);
        $sameRevision = $recorded['revision'] === $page['review']['application']['revision'];
        $sameReview = ! isset($result['data']['acceptance']) || $this->json->encode($result['data']) === $this->json->encode($page['review']);

        return [...$result, 'allowed_actions' => $sameRevision && $sameReview ? $page['allowed_actions'] : []];
    }

    /**
     * @param  Business  $business
     * @param  array<string, mixed>  $review
     * @return list<string>
     */
    private function allowedActions(BusinessApplication $application, array $business, string $partyId, array $review, ?BusinessApplication $pending): array
    {
        if ($application->status !== 'draft') {
            return [];
        }
        $permissions = [];
        foreach ($business['mandate']['people'] as $person) {
            if ($person['party_id'] === $partyId) {
                $permissions = $person['permissions'];
            }
        }
        $actions = array_values(array_intersect(['application.save', 'application.evaluate'], $permissions));
        if ($pending !== null) {
            return array_values(array_intersect(['application.save'], $actions));
        }
        if ($application->step === 'review' && $this->drafts->reviewErrors($application->draft) === []
            && in_array('application.sign', $permissions, true) && ($review['quote']['status'] ?? null) === 'ready'
            && $review['acceptance']['documents'] !== [] && $review['acceptance']['disclosures'] !== []) {
            foreach ($review['acceptance']['signers'] as $signer) {
                if ($signer['party_id'] === $partyId && $signer['state'] === 'pending') {
                    $actions[] = 'application.submit';
                }
            }
        }

        return $actions;
    }

    /**
     * @param  Business  $business
     * @param  Verification|null  $verification
     * @param  CreditSnapshot|null  $credit
     * @return array<string, mixed>
     */
    private function projectEvidence(array $business, ?array $verification, ?array $credit, BusinessApplication $application, ?BusinessApplicationQuote $quote): array
    {
        $current = $verification !== null && $verification['current'];
        // Months an earlier review verified still count while newer statements await review (QA #1157).
        $standing = $verification !== null && $verification['standing'] !== [];
        $window = $this->observationWindow($verification, $credit, now('UTC')->toImmutable());
        $calendar = $window['calendar'];
        $facts = $this->applicationEvidence->project($current || $standing, $window['months'],
            [...($verification['payload']['review']['obligations'] ?? []), ...($credit['facts']['obligations'] ?? [])],
            $credit['facts']['history'] ?? null, $credit['facts']['restriction_active'] ?? false,
            $calendar['last_complete_month'], $calendar['first_repayment_month'], $application->draft['term_months'] ?? 6,
            $verification['payload']['review']['recurring_owner_draw'] ?? '0', $window['fresh'], ! $current);
        $scorecard = $quote?->payload['result']['scorecard'] ?? null;

        return ['version' => $this->evidenceVersion($verification), ...$facts,
            'requirement' => ['months_required' => ($credit['facts']['history']['repeat_eligibility'] ?? null) === null ? 36 : 12,
                'months_verified' => $facts['period']['months'] ?? 0],
            'business' => [...$business['profile'], 'officers' => array_map(fn (array $person): array => ['name' => $person['name'], 'role' => implode(', ', $person['roles'])], $business['mandate']['people'])],
            'verified' => ['registry' => $business['entity_kind'] === 'organization', 'statements' => $current,
                'documents' => $verification['standing_documents'] ?? []],
            'rating' => ($scorecard['rating'] ?? null) === null ? null : ['score' => $scorecard['rating'], 'band' => strtolower($scorecard['band'])],
            'capacity' => $quote?->payload['result']['maximum_capacity']['offer']['principal'] ?? null];
    }

    /** @param Verification|null $verification */
    private function evidenceVersion(?array $verification): string
    {
        return $verification !== null && $verification['current'] ? $verification['sha256'] : 'unavailable';
    }

    /**
     * @param  Business  $business
     * @param  Release  $release
     * @return array<string, mixed>
     */
    private function agreement(BusinessApplication $application, array $business, BusinessApplicationQuote $quote, array $release): array
    {
        return ['application_id' => $application->id, 'quote_id' => $quote->id, 'quote_sha256' => $quote->sha256,
            'quote_revision' => $quote->revision, 'mandate_version' => $business['mandate_version'], 'mandate' => $business['mandate'],
            'release' => $release, 'policy_version' => ApplicationAcceptance::POLICY_VERSION,
            'listing_fee' => ['currency' => 'RWF', 'amount' => '0', 'basis' => 'CFG-01_MVP_WAIVER']];
    }

    /** @return list<BusinessApplicationSignature> */
    private function signatures(BusinessApplication $application, BusinessApplicationQuote $quote, string $bindingHash): array
    {
        $signatures = BusinessApplicationSignature::query()->where('business_application_id', $application->id)
            ->where('binding_sha256', $bindingHash)->orderBy('actor_party_id')->get()->values()->all();
        foreach ($signatures as $signature) {
            $payload = $signature->payload;
            if (! hash_equals($signature->sha256, hash('sha256', $this->json->encode($payload)))
                || $payload['signature_id'] !== $signature->id || $payload['application_id'] !== $application->id
                || $signature->business_application_quote_id !== $quote->id || $payload['quote_id'] !== $quote->id
                || $payload['consent_release_id'] !== $signature->consent_release_id
                || $payload['actor_party_id'] !== $signature->actor_party_id || $payload['binding_sha256'] !== $bindingHash
                || ! is_array($payload['agreement']) || hash('sha256', $this->json->encode($payload['agreement'])) !== $bindingHash) {
                throw new RuntimeException('APPLICATION_SIGNATURE_INTEGRITY_FAILED');
            }
        }

        return array_values($signatures);
    }

    /**
     * @param  array<string, mixed>  $agreement
     * @param  list<BusinessApplicationSignature>  $signatures
     * @return array<string, mixed>
     */
    private function reviewData(BusinessApplication $application, BusinessApplicationQuote $quote, array $agreement, array $signatures): array
    {
        return ['application' => $this->snapshot($application), 'quote' => $this->projectQuote($quote),
            'acceptance' => $this->projectAcceptance($agreement['mandate'], $agreement['mandate_version'], $agreement['release'], $signatures),
            'submission' => null];
    }

    /**
     * @param  Terms  $mandate
     * @param  Release|null  $release
     * @param  list<BusinessApplicationSignature>  $signatures
     * @return array<string, mixed>
     */
    private function projectAcceptance(array $mandate, int $mandateVersion, ?array $release, array $signatures): array
    {
        $required = $mandate['required_signatories'];
        $signed = [];
        foreach ($signatures as $signature) {
            $signed[$signature->actor_party_id] = $signature->payload['signed_at'];
        }
        $signers = [];
        foreach ($mandate['people'] as $person) {
            if (in_array($person['party_id'], $required, true)) {
                $signers[] = ['party_id' => $person['party_id'], 'name' => $person['name'], 'role' => 'Required signatory',
                    'state' => isset($signed[$person['party_id']]) ? 'signed' : 'pending', 'signed_at' => $signed[$person['party_id']] ?? null];
            }
        }

        return [
            'documents' => $release['documents'] ?? [], 'disclosures' => $release['disclosures'] ?? [],
            'fee_on_approval' => ['currency' => 'RWF', 'amount' => '0'],
            'mandate_version' => (string) $mandateVersion, 'signers' => $signers,
            'required_signatures' => count($required), 'signatures_complete' => array_diff($required, array_keys($signed)) === [],
        ];
    }

    /**
     * Where a submitted application stands after submission: in review until staff release it,
     * approved once released, and published once its raise is listed. A draft has no stage.
     *
     * @return 'review'|'approved'|'published'|null
     */
    private function stage(BusinessApplication $application): ?string
    {
        return match (true) {
            $application->status !== 'submitted' => null,
            BusinessCampaign::query()->where('business_application_id', $application->id)->exists() => 'published',
            BusinessApplicationRelease::query()->where('business_application_id', $application->id)->exists() => 'approved',
            default => 'review',
        };
    }

    /** @return array<string, mixed> */
    private function submissionProjection(BusinessApplication $application): array
    {
        return ['application_id' => $application->id, 'note_id' => null, 'timeline' => [
            ['stage' => 'submitted', 'state' => 'done'], ['stage' => 'under_review', 'state' => 'current'],
            ['stage' => 'approved', 'state' => 'pending'], ['stage' => 'published', 'state' => 'pending'],
        ]];
    }

    /** @return array<string, mixed> */
    private function submittedReview(BusinessApplication $application): array
    {
        $review = $this->submittedSnapshot($application)['review'];
        $quote = $review['quote'] ?? null;
        // A quote signed before the 1.5x limit existed carries none: name the limit when the offer is within it (QA #673).
        if (is_array($quote) && ($quote['status'] ?? null) === 'ready' && ($quote['repeat_growth_limit'] ?? null) === null) {
            $review['quote']['repeat_growth_limit'] = $this->repeatGrowthLimit($application->business_id, null, $quote['principal']['amount']);
        }
        if (is_array($quote)) {
            $review['quote'] = QuoteReturnSplit::withSplit($review['quote']);
        }

        return $review;
    }

    /** @return array<string, mixed> */
    private function submittedSnapshot(BusinessApplication $application): array
    {
        $submission = BusinessApplicationSubmission::query()->where('business_application_id', $application->id)->whereKey($application->current_submission_id)->first();
        if ($submission === null || ! hash_equals($submission->sha256, hash('sha256', $this->json->encode($submission->payload)))) {
            throw new RuntimeException('APPLICATION_SUBMISSION_INTEGRITY_FAILED');
        }
        $payload = $submission->payload;
        if ($payload['submission_id'] !== $submission->id || $payload['application_id'] !== $application->id
            || $payload['application_revision'] !== $submission->revision || $payload['quote_id'] !== $submission->business_application_quote_id
            || $payload['binding_sha256'] !== $submission->binding_sha256
            || ! is_array($payload['agreement']) || hash('sha256', $this->json->encode($payload['agreement'])) !== $submission->binding_sha256) {
            throw new RuntimeException('APPLICATION_SUBMISSION_INTEGRITY_FAILED');
        }

        return $payload;
    }

    /**
     * @param  Verification|null  $verification
     * @param  CreditSnapshot|null  $credit
     * @param  Selection  $window
     *                             A Business with a note repaid in full raises at most 1.5 times its last one (REP-R05); the key is
     *                             left out otherwise, so a first raise's replay record is unchanged.
     * @param  list<array{id: string, principal: string}>  $commitments
     * @param  array{target_coverage?: string, min_principal?: int, max_principal?: int, revenue_cap_percent?: int, first_issue_months?: int, repeat_issue_months?: int, rate_strong_bps?: int, rate_stable_bps?: int, rate_distressed_bps?: int, rate_month_step_bps?: int, min_term_months?: int, max_term_months?: int, min_revenue?: int, min_rating?: int, unit_price?: int}|null  $policy  a kept quote's policy values to size under (an empty list for a quote made before they were kept); null for the values in force
     * @return array<string, mixed>
     */
    private function calculate(string $businessId, string $requestedPrincipal, int $tenorMonths, ?array $verification, ?array $credit, ?string $acceptedPrincipal, array $window, array $commitments, ?array $policy = null): array
    {
        if ($verification === null || ! $verification['current'] || ! $window['fresh']) {
            return ['eligible' => false, 'code' => 'UNDERWRITING_EVIDENCE_REQUIRED'];
        }
        $verified = $verification['payload'];
        $inputs = ['requested_principal' => $requestedPrincipal, 'tenor_months' => $tenorMonths,
            'accepted_principal' => $acceptedPrincipal, 'accepted_commitments' => $commitments, 'months' => $window['months'], ...$window['calendar'],
            'recurring_owner_draw' => $verified['review']['recurring_owner_draw'],
            'obligations' => [...$verified['review']['obligations'], ...($credit['facts']['obligations'] ?? [])],
            'history' => $credit['facts']['history'] ?? null, 'restriction_active' => $credit['facts']['restriction_active'] ?? false];
        $repaid = $this->servicing->forBusiness($businessId)['repaid'];
        if ($repaid !== []) {
            $inputs['last_repaid_principal'] = $repaid[array_key_last($repaid)]['principal'];
        }
        try {
            return ($policy === null ? $this->underwriting : ApplicationUnderwriting::under($policy))->evaluate($inputs);
        } catch (UnderwritingViolation $failure) {
            throw new CommandRejection($failure->reasonCode, 422, fieldErrors: [
                $acceptedPrincipal === null ? 'target' : 'accepted_principal' => ['Choose a permitted principal on the RWF 5,000 note grid.'],
            ]);
        }
    }

    /**
     * @param  Business  $business
     * @param  Verification|null  $verification
     * @param  CreditSnapshot|null  $credit
     */
    private function currentQuote(BusinessApplication $application, array $business, ?array $verification, ?array $credit, ?string $excludedReservationId = null): ?BusinessApplicationQuote
    {
        if ($application->current_quote_id === null) {
            return null;
        }
        $quote = BusinessApplicationQuote::query()->where('business_application_id', $application->id)->whereKey($application->current_quote_id)->first();
        if ($quote === null || ! hash_equals($quote->sha256, hash('sha256', $this->json->encode($quote->payload)))) {
            throw new RuntimeException('APPLICATION_QUOTE_INTEGRITY_FAILED');
        }
        $payload = $quote->payload;
        if ($payload['quote_id'] !== $quote->id || $payload['quote_revision'] !== $quote->revision || $payload['application_id'] !== $application->id || $payload['business_id'] !== $business['id']) {
            throw new RuntimeException('APPLICATION_QUOTE_INTEGRITY_FAILED');
        }
        $window = $this->observationWindow($verification, $credit, now('UTC')->toImmutable());
        if ($payload['draft'] !== $this->drafts->normalize($application->draft) || $payload['mandate_version'] !== $business['mandate_version']
            || $payload['evidence'] !== $this->evidenceBinding($verification) || $payload['credit'] !== $this->creditBinding($credit)
            || $payload['policy_version'] !== FlatReturnPricing::POLICY_VERSION || $payload['calculation_version'] !== ApplicationUnderwriting::VERSION
            || ($payload['accepted_commitments'] ?? []) !== array_values(array_filter($this->exposures->current($business['id']),
                fn (array $commitment): bool => $commitment['id'] !== $excludedReservationId))
            || $payload['calendar'] !== $window['calendar'] || ($payload['evidence_window'] ?? null) !== $this->windowBinding($window)) {
            return null;
        }

        return $quote;
    }

    /**
     * @param  Verification|null  $verification
     * @return array{id: string, revision: int, sha256: string, current: bool}|null
     */
    private function evidenceBinding(?array $verification): ?array
    {
        return $verification === null ? null : ['id' => $verification['id'], 'revision' => $verification['revision'], 'sha256' => $verification['sha256'], 'current' => $verification['current']];
    }

    /**
     * @param  CreditSnapshot|null  $credit
     * @return array{id: string, revision: int, sha256: string}|null
     */
    private function creditBinding(?array $credit): ?array
    {
        return $credit === null ? null : ['id' => $credit['id'], 'revision' => $credit['revision'], 'sha256' => $credit['sha256']];
    }

    /** @return Application */
    public function get(int $userId, int $contextRevision, string $businessId, string $applicationId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'business.view', null,
            fn (): array => $this->snapshot($this->application($businessId, $applicationId)));
    }

    /** @return Application|null */
    public function current(int $userId, int $contextRevision, string $businessId): ?array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'business.view', null,
            function () use ($businessId): ?array {
                $application = BusinessApplication::query()->where('business_id', $businessId)->where('status', 'draft')->first();

                return $application === null ? null : $this->snapshot($application);
            });
    }

    /** @return array<string, mixed> */
    public function findOperation(int $userId, int $contextRevision, string $command, string $requestId): array
    {
        $permission = match ($command) {
            'create' => 'application.create',
            'save' => 'application.save',
            'evaluate' => 'application.evaluate',
            'submit' => 'application.sign',
            default => throw new CommandRejection('OPERATION_NOT_FOUND', 404),
        };
        $partyId = $this->identities->forUser($userId)['party']['id'] ?? throw new IdentityViolation('IDENTITY_NOT_LINKED');

        return $this->journal->find('party:'.$partyId, 'application.'.$command, $requestId,
            function (string $type, string $id) use ($userId, $contextRevision, $permission, $partyId, $command): void {
                if ($type !== ($command === 'create' ? 'business' : 'application')) {
                    throw new CommandRejection('OPERATION_NOT_FOUND', 404);
                }
                $businessId = $type === 'business' ? $id : BusinessApplication::query()->whereKey($id)->value('business_id');
                if (! is_string($businessId)) {
                    throw new CommandRejection('OPERATION_NOT_FOUND', 404);
                }
                $this->authority->handle($userId, $contextRevision, $businessId, $permission, null,
                    function (array $business, array $identity) use ($partyId): void {
                        if (($identity['party']['id'] ?? null) !== $partyId) {
                            throw new CommandRejection('OPERATION_NOT_FOUND', 404);
                        }
                    });
            });
    }

    /** @return AuditApplication */
    public function audit(int $userId, int $contextRevision, string $assignmentId, ?string $applicationId = null, bool $completed = false): array
    {
        return $completed
            ? $this->assignments->read($userId, $contextRevision, $assignmentId, fn (array $work): array => $this->auditApplication($work, $applicationId))
            : $this->assignments->handle($userId, $contextRevision, $assignmentId, fn (array $work): array => $this->auditApplication($work, $applicationId));
    }

    /**
     * The application a CPA audits for the assignment's Business: the one named, else the submitted one, else the newest.
     *
     * @param  Work  $work
     * @return AuditApplication
     */
    private function auditApplication(array $work, ?string $applicationId): array
    {
        $application = BusinessApplication::query()->where('business_id', $work['assignment']['business_id'])->where('status', '<>', 'discarded')
            ->when($applicationId !== null, fn (Builder $query): Builder => $query->whereKey($applicationId))
            ->orderByRaw('CASE WHEN status = ? THEN 0 ELSE 1 END', ['submitted'])->orderByDesc('id')->first();

        return ['work' => $work, 'application' => $application === null ? null : ['id' => $application->id, 'revision' => $application->revision,
            'status' => $application->status,
            'title' => $application->draft['title'], 'target' => $application->draft['target'], 'term_months' => $application->draft['term_months'],
            'use_of_funds' => $application->draft['use_of_funds']]];
    }

    /**
     * @template TResult
     *
     * @param  Closure(AcceptedAssignment, AuditBinding): TResult  $operation
     * @return TResult
     */
    public function withAuditBinding(int $userId, int $contextRevision, string $assignmentId, string $applicationId, Closure $operation): mixed
    {
        return $this->acceptedAssignments->handle($userId, $contextRevision, $assignmentId,
            function (array $assignment) use ($applicationId, $operation): mixed {
                $application = $this->application($assignment['business_id'], $applicationId);
                if ($application->status !== 'submitted') {
                    throw new CommandRejection('APPLICATION_NOT_SUBMITTED', revision: $application->revision);
                }

                return $operation($assignment, $this->auditBinding($application));
            });
    }

    /** @return AuditBinding */
    private function auditBinding(BusinessApplication $application): array
    {
        $submitted = $this->submittedSnapshot($application);
        $snapshot = $this->snapshot($application);
        $version = BusinessApplicationVersion::query()->where('business_application_id', $application->id)
            ->where('revision', $application->revision)->first();
        $expected = [...$snapshot, 'quote_id' => $application->current_quote_id, 'submission_id' => $application->current_submission_id];
        if ($version === null || $this->json->encode($version->snapshot) !== $this->json->encode($expected)
            || $this->json->encode($submitted['review']['application']) !== $this->json->encode($snapshot)) {
            throw new RuntimeException('APPLICATION_VERSION_INTEGRITY_FAILED');
        }
        $quote = BusinessApplicationQuote::query()->where('business_application_id', $application->id)
            ->whereKey($application->current_quote_id)->first();
        $agreement = $submitted['agreement'];
        if ($quote === null || ! hash_equals($quote->sha256, hash('sha256', $this->json->encode($quote->payload)))
            || $agreement['quote_id'] !== $quote->id || $agreement['quote_revision'] !== $quote->revision
            || $agreement['quote_sha256'] !== $quote->sha256 || $quote->payload['quote_id'] !== $quote->id
            || $quote->payload['quote_revision'] !== $quote->revision || $quote->payload['application_id'] !== $application->id
            || $quote->payload['business_id'] !== $application->business_id
            || $this->json->encode($quote->payload['draft']) !== $this->json->encode($application->draft)) {
            throw new RuntimeException('APPLICATION_QUOTE_INTEGRITY_FAILED');
        }

        return ['application' => ['id' => $application->id, 'business_id' => $application->business_id, 'revision' => $application->revision],
            'version' => ['id' => $version->id, 'sha256' => hash('sha256', $this->json->encode($version->snapshot))],
            'submission' => ['id' => $submitted['submission_id'], 'sha256' => hash('sha256', $this->json->encode($submitted)), 'submitted_at' => $submitted['submitted_at']],
            'quote' => ['id' => $quote->id, 'revision' => $quote->revision, 'sha256' => $quote->sha256],
            'mandate' => ['version' => $agreement['mandate_version'], 'sha256' => hash('sha256', $this->json->encode($agreement['mandate']))]];
    }

    /** @return array<string, mixed> */
    private function projectQuote(BusinessApplicationQuote $quote): array
    {
        $payload = $quote->payload;
        $result = $payload['result'];
        if (! $result['eligible']) {
            return ['status' => 'refused', 'code' => $result['code'],
                'message' => self::REFUSAL_MESSAGES[$result['code']] ?? 'Current verified evidence is required before an offer can be calculated.'];
        }
        $offer = $result['capacity']['offer'];
        $instalments = array_values($offer['instalments']);
        // The rate table the quote was priced under, which the founders may have changed since.
        $table = FlatReturnPricing::under(self::keptPolicy($result['policy'] ?? []));
        // A repeat raise is also limited to 1.5 times the last note repaid in full (REP-R05), binding or not.
        $growthLimit = $this->repeatGrowthLimit($payload['business_id'], $result['inputs']['last_repaid_principal'] ?? null, $offer['principal']['amount'], true);

        return ['status' => 'ready', 'quote_id' => $quote->id, 'quote_revision' => $quote->revision,
            'policy_version' => $payload['policy_version'], 'evidence_version' => $payload['evidence']['sha256'],
            'calculation_version' => $payload['calculation_version'], 'mandate_version' => (string) $payload['mandate_version'],
            'requested_principal' => ['currency' => 'RWF', 'amount' => $payload['draft']['target']],
            'principal' => $offer['principal'], 'offered_principal' => $result['maximum_capacity']['offer']['principal'],
            'term_months' => $payload['draft']['term_months'], 'rate_pct' => $result['pricing']['percent'],
            'interest' => $offer['contractual_return'], 'total' => $offer['total'], 'units' => $offer['units'],
            // The unit price the quote was sized under (Erastus, 24 Dec 2026); RWF 5,000 for a quote made before it was kept.
            'unit_price' => ['currency' => 'RWF', 'amount' => (string) (self::keptPolicy($result['policy'] ?? [])['unit_price'] ?? LoanCapacity::ISSUANCE_UNIT)], 'reserve' => null,
            'schedule' => array_map(fn (int $index, array $amount): array => ['instalment' => $index + 1, 'amount' => $amount],
                array_keys($instalments), $instalments),
            'reason_codes' => $result['capacity']['reason_codes'],
            'repeat_growth_limit' => $growthLimit,
            'investor_rate_pct' => $result['pricing']['investor_percent'] ?? null,
            ...QuoteReturnSplit::of($offer['principal']['amount'], $offer['contractual_return']['amount'], $result['pricing']['investor_percent'] ?? null,
                $this->feeVersion()),
            'rate_basis' => ['band' => strtolower($result['scorecard']['band']), 'label' => strtolower($result['pricing']['label'] ?? $result['scorecard']['band']),
                'floor_pct' => $table->minimumPercent(), 'cap_pct' => $table->maximumPercent(),
                'spread_pct' => $result['pricing']['spread_percent'] ?? null]];
    }

    /**
     * The fees a raise funded now would be disbursed under, so the payout a quote shows is the one
     * the business would receive: the founders' platform fee, Audit Partner share, listing and
     * application fees, or none while staff keep the platform fee switched off for the CMA sandbox.
     */
    private function feeVersion(): string
    {
        return $this->features->enabled(PlatformFeature::PlatformFee)
            ? PlatformFee::version($this->policies->value('platform_fee'), $this->policies->value('cpa_share'), $this->policies->value('listing_fee'),
                $this->policies->value('application_fee')) : PlatformFee::WAIVED_VERSION;
    }

    /**
     * The 1.5 times limit on a repeat raise (REP-R05), named only when the offer is within it. A current quote
     * records the last repaid note when there is one; an application signed before the limit existed did not,
     * so the servicing record supplies it.
     *
     * @return array{currency: 'RWF', amount: string}|null
     */
    private function repeatGrowthLimit(string $businessId, ?string $recorded, string $principal, bool $calculated = false): ?array
    {
        if ($recorded === null && ! $calculated) {
            $repaid = $this->servicing->forBusiness($businessId)['repaid'];
            $recorded = $repaid === [] ? null : $repaid[array_key_last($repaid)]['principal'];
        }
        if ($recorded === null) {
            return null;
        }
        $limit = ExactFinancialValue::floor(ExactFinancialValue::amount($recorded)->toBigRational()->multipliedBy(LoanCapacity::REPEAT_GROWTH));

        return ExactFinancialValue::amount($principal)->isGreaterThan($limit) ? null : ['currency' => 'RWF', 'amount' => (string) $limit];
    }

    /**
     * @param  Verification|null  $verification
     * @param  CreditSnapshot|null  $credit
     * @param  array{target_coverage?: string, min_principal?: int, max_principal?: int, revenue_cap_percent?: int, first_issue_months?: int, repeat_issue_months?: int, rate_strong_bps?: int, rate_stable_bps?: int, rate_distressed_bps?: int, rate_month_step_bps?: int, min_term_months?: int, max_term_months?: int, min_revenue?: int, min_rating?: int, unit_price?: int}|null  $keptPolicy  the policy a kept quote was sized under; the one in force when null
     * @return Selection
     */
    private function observationWindow(?array $verification, ?array $credit, DateTimeImmutable $instant, ?array $keptPolicy = null): array
    {
        $repeat = ($credit['facts']['history']['repeat_eligibility'] ?? null) !== null;
        $policy = $keptPolicy ?? $this->underwriting->policy();
        $months = $repeat ? ($policy['repeat_issue_months'] ?? UnderwritingObservationWindow::REPEAT_ISSUE_MONTHS)
            : ($policy['first_issue_months'] ?? UnderwritingObservationWindow::FIRST_ISSUE_MONTHS);

        return $this->windows->select($verification['standing'] ?? [], $instant, $repeat, $months);
    }

    /**
     * The policy values a kept quote recorded, read back with their types; none for a quote made before
     * they were recorded.
     *
     * @return array{target_coverage?: string, min_principal?: int, max_principal?: int, revenue_cap_percent?: int, first_issue_months?: int, repeat_issue_months?: int, rate_strong_bps?: int, rate_stable_bps?: int, rate_distressed_bps?: int, rate_month_step_bps?: int, min_term_months?: int, max_term_months?: int, min_revenue?: int, min_rating?: int, unit_price?: int}
     */
    private static function keptPolicy(mixed $policy): array
    {
        $policy = is_array($policy) ? $policy : [];
        $kept = [];
        if (isset($policy['target_coverage']) && is_string($policy['target_coverage'])) {
            $kept['target_coverage'] = $policy['target_coverage'];
        }
        if (isset($policy['min_principal']) && is_int($policy['min_principal'])) {
            $kept['min_principal'] = $policy['min_principal'];
        }
        if (isset($policy['max_principal']) && is_int($policy['max_principal'])) {
            $kept['max_principal'] = $policy['max_principal'];
        }
        if (isset($policy['revenue_cap_percent']) && is_int($policy['revenue_cap_percent'])) {
            $kept['revenue_cap_percent'] = $policy['revenue_cap_percent'];
        }
        if (isset($policy['first_issue_months']) && is_int($policy['first_issue_months'])) {
            $kept['first_issue_months'] = $policy['first_issue_months'];
        }
        if (isset($policy['repeat_issue_months']) && is_int($policy['repeat_issue_months'])) {
            $kept['repeat_issue_months'] = $policy['repeat_issue_months'];
        }
        foreach (['rate_strong_bps', 'rate_stable_bps', 'rate_distressed_bps', 'rate_month_step_bps', 'min_term_months', 'max_term_months', 'min_revenue', 'min_rating', 'unit_price'] as $rate) {
            if (isset($policy[$rate]) && is_int($policy[$rate])) {
                $kept[$rate] = $policy[$rate];
            }
        }

        return $kept;
    }

    /**
     * @param  Selection  $window
     * @return array{version: string, valid_through: string|null, fresh: bool}
     */
    private function windowBinding(array $window): array
    {
        return ['version' => UnderwritingObservationWindow::VERSION, 'valid_through' => $window['valid_through'], 'fresh' => $window['fresh']];
    }

    private function pendingApplication(string $businessId, ?string $exceptApplicationId = null): ?BusinessApplication
    {
        $query = BusinessApplication::query()->where('business_id', $businessId)->where('status', 'submitted')
            ->whereNotIn('id', BusinessCampaign::query()->select('business_application_id')->where('business_id', $businessId)
                ->where(fn (Builder $ended): Builder => $ended->whereExists(fn ($funding) => $funding->selectRaw('1')->from('primary_campaign_fundings')
                    ->whereColumn('primary_campaign_fundings.business_campaign_id', 'business_campaigns.id'))
                    ->orWhereExists(fn ($closure) => $closure->selectRaw('1')->from('business_campaign_closures')
                        ->whereColumn('business_campaign_closures.business_campaign_id', 'business_campaigns.id'))))
            ->whereNotIn('id', BusinessApplicationClosure::query()->select('business_application_id'));
        if ($exceptApplicationId !== null) {
            $query->where('id', '!=', $exceptApplicationId);
        }

        return $query->first();
    }

    /**
     * Whether the Business must wait before starting a new raise (BRS v4.1 REP-R03, REP-R06).
     *
     * @return array{reason: 'REPEAT_NOTE_OUTSTANDING'|'REPEAT_WAIT_LATE_REPAYMENT'|'REPEAT_WAIT_FAILED_RAISE', until: string|null}|null
     */
    private function repeatWait(string $businessId): ?array
    {
        $history = $this->repeatHistory->forBusiness($businessId);

        return RepeatRaiseWait::judge($history['notes'], $history['failed_raises'], now('Africa/Kigali')->toDateString(),
            $this->features->enabled(PlatformFeature::FinalMonthRaise), $this->policies->value('max_notes'));
    }

    private function assertNoPendingApplication(string $businessId, ?string $exceptApplicationId, int $revision): void
    {
        if ($this->pendingApplication($businessId, $exceptApplicationId) !== null) {
            throw new CommandRejection('APPLICATION_PENDING_REVIEW', 409, $revision);
        }
    }

    private function application(string $businessId, string $applicationId): BusinessApplication
    {
        // A discarded draft is history only: no page, command or binding reads it again (QA #1152).
        return BusinessApplication::query()->where('business_id', $businessId)->whereKey($applicationId)->where('status', '<>', 'discarded')->lockForUpdate()->first()
            ?? throw new CommandRejection('APPLICATION_NOT_FOUND', 404);
    }

    private function recordVersion(BusinessApplication $application, int $userId, string $partyId, int $mandateVersion): void
    {
        (new BusinessApplicationVersion)->forceFill(['business_application_id' => $application->id, 'revision' => $application->revision,
            'snapshot' => [...$this->snapshot($application), ...($application->current_quote_id === null ? [] : ['quote_id' => $application->current_quote_id]),
                ...($application->current_submission_id === null ? [] : ['submission_id' => $application->current_submission_id])], 'actor_user_id' => $userId, 'actor_party_id' => $partyId,
            'mandate_version' => $mandateVersion, 'policy_version' => ApplicationAcceptance::POLICY_VERSION])->save();
    }

    /** @return Application */
    private function snapshot(BusinessApplication $application): array
    {
        return ['id' => $application->id, 'business_id' => $application->business_id, 'revision' => $application->revision,
            'status' => $application->status, 'step' => $application->step, 'draft' => $application->draft, 'mandate_version' => $application->mandate_version];
    }
}
