<?php

declare(strict_types=1);

namespace App\Infrastructure\Business;

use App\Application\Business\Contracts\AcceptedApplicationStore;
use App\Application\Business\Contracts\BusinessAuthorityStore;
use App\Application\Business\Contracts\BusinessCampaignStore;
use App\Application\Business\Contracts\BusinessExposureStore;
use App\Application\Business\Contracts\BusinessNoticeAudience;
use App\Application\Business\Contracts\CampaignClosureEvidence;
use App\Application\Business\Contracts\PublishedCampaignEvidence;
use App\Application\Business\Contracts\ScheduledRaises;
use App\Application\Business\Contracts\ServicingRecord;
use App\Application\Business\WithBusinessAuthority;
use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Identity\Contracts\IdentityRepository;
use App\Application\Identity\Contracts\PartyNotices;
use App\Application\Operations\Contracts\CanonicalJson;
use App\Application\Operations\Contracts\ChangeFeed;
use App\Application\Operations\Contracts\OperationJournal;
use App\Application\Operations\Contracts\PlatformFeatures;
use App\Application\Operations\Contracts\PlatformPauses;
use App\Application\Operations\Contracts\PolicySettings;
use App\Application\Operations\Contracts\SandboxLimits;
use App\Application\Primary\Contracts\CampaignFundingEvidence;
use App\Application\Primary\Contracts\PrimaryReservations;
use App\Application\Secondary\Contracts\NoteUnitHolders;
use App\Domain\Identity\IdentityViolation;
use App\Domain\Identity\PartyNoticeKind;
use App\Domain\Operations\ChangeScope;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\OperationResult;
use App\Domain\Operations\PlatformFeature;
use App\Domain\Underwriting\BusinessScoreView;
use App\Domain\Wallet\WalletViolation;
use App\Models\BusinessApplication;
use App\Models\BusinessApplicationQuote;
use App\Models\BusinessApplicationRelease;
use App\Models\BusinessApplicationSubmission;
use App\Models\BusinessCampaign;
use App\Models\BusinessCampaignClosure;
use App\Models\BusinessProfile;
use Brick\Math\BigDecimal;
use Brick\Math\BigInteger;
use Brick\Math\RoundingMode;
use Carbon\CarbonImmutable;
use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

final class EloquentBusinessCampaignStore implements BusinessCampaignStore, ScheduledRaises
{
    public const FEE_VERSION = 'listing-fee-waiver-1';

    public function __construct(private AcceptedApplicationStore $accepted, private BusinessAuthorityStore $businesses,
        private WithBusinessAuthority $authority, private AuthorizeStaffPermission $staff, private IdentityRepository $identities,
        private OperationJournal $journal, private CanonicalJson $json, private CampaignClosureEvidence $closures, private BusinessExposureStore $exposures, private PublishedCampaignEvidence $publications, private PrimaryReservations $primary, private CampaignProgress $progress, private CampaignFundingEvidence $fundings,
        private ChangeFeed $changes, private PartyNotices $notices, private BusinessNoticeAudience $audience,
        private RetainedStaffUnderwritingBasis $underwriting, private BusinessScoreView $scores, private ServicingRecord $servicing,
        private NoteUnitHolders $unitHolders, private PolicySettings $policies, private PlatformPauses $pauses,
        private SandboxLimits $sandbox, private PlatformFeatures $features) {}

    /** @return array<string, mixed> */
    public function release(int $userId, string $applicationId, int $expectedRevision, string $reason, string $requestId): array
    {
        return $this->staffScope($userId, $applicationId, function (BusinessApplication $application) use ($userId, $expectedRevision, $reason, $requestId): array {
            $input = ['expected_revision' => $expectedRevision, 'reason' => $reason];
            try {
                $this->json->encode($input);
            } catch (CommandRejection) {
                $input = ['invalid_input_sha256' => hash('sha256', serialize($input))];
            }

            return $this->journal->execute('staff:'.$userId, $userId, 'application.release', $requestId, 'application', $application->id,
                $input, function (): void {},
                function (string $operationId) use ($application, $expectedRevision, $reason, $requestId, $userId): OperationResult {
                    $existing = $this->releaseRecord($application);
                    if ($expectedRevision !== ($existing === null ? 0 : 1)) {
                        throw new CommandRejection('VERSION_CONFLICT', revision: $existing === null ? 0 : 1);
                    }
                    if ($existing !== null) {
                        throw new CommandRejection('APPLICATION_ALREADY_RELEASED', revision: 1);
                    }
                    if (trim($reason) === '' || mb_strlen($reason) > 1000 || preg_match('/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u', $reason)) {
                        throw new CommandRejection('VALIDATION_FAILED', 422, fieldErrors: ['reason' => ['Provide a factual release reason of at most 1,000 characters.']]);
                    }

                    return $this->accepted->withReleaseInput($application->business_id, $application->id,
                        function (array $input) use ($application, $reason, $requestId, $userId, $operationId): OperationResult {
                            $release = new BusinessApplicationRelease;
                            $release->id = (string) Str::ulid();
                            $payload = ['release_id' => $release->id, 'business_id' => $application->business_id, 'application_id' => $application->id,
                                'exposure_reservation_id' => $input['reservation_id'], 'binding' => $this->binding($input),
                                'actor_user_id' => $userId, 'reason' => trim($reason), 'request_id' => $requestId, 'operation_id' => $operationId,
                                'recorded_at' => now()->toIso8601String()];
                            $release->forceFill(['business_id' => $application->business_id, 'business_application_id' => $application->id,
                                'exposure_reservation_id' => $input['reservation_id'], 'actor_user_id' => $userId,
                                'payload' => $payload, 'sha256' => $this->hash($payload)])->save();
                            $this->changes->record(ChangeScope::staffQueue('applications'), 'staff_queue', 'applications');
                            $this->notices->record($this->audience->entityParty($application->business_id), PartyNoticeKind::BusinessApplicationApproved, [
                                'business' => (string) ($input['business']['profile']['name'] ?? ''), 'title' => (string) ($application->draft['title'] ?? ''),
                                'amount' => (string) $input['principal'], 'currency' => 'RWF', 'term_months' => (string) $application->draft['term_months'],
                                'business_id' => $application->business_id, 'application_id' => $application->id,
                            ], 'business-application-approved:'.$application->id, $this->audience->recipients($application->business_id));

                            return new OperationResult('APPLICATION_RELEASED', ['application_id' => $application->id, 'business_id' => $application->business_id,
                                'receipt' => $this->receipt($release->id, $payload, 'APPLICATION_RELEASED', (string) $payload['binding']['principal'])], 1);
                        });
                });
        });
    }

    /** @return array<string, mixed> */
    public function publish(int $userId, int $contextRevision, string $businessId, string $applicationId, int $expectedRevision, string $feeVersion, string $requestId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'application.sign', null,
            function (array $business, array $identity) use ($userId, $contextRevision, $applicationId, $expectedRevision, $feeVersion, $requestId): array {
                $partyId = $identity['party']['id'];
                if (! in_array($partyId, $business['mandate']['required_signatories'], true)) {
                    throw new CommandRejection('ACTION_FORBIDDEN', 403);
                }
                $application = $this->application($business['id'], $applicationId);

                return $this->journal->execute('party:'.$partyId, $userId, 'application.publish', $requestId, 'application', $application->id,
                    ['identity_context_revision' => $contextRevision, 'expected_application_revision' => $expectedRevision, 'fee_disclosure_version' => $feeVersion],
                    function (): void {}, function (string $operationId) use ($application, $expectedRevision, $feeVersion, $requestId, $userId, $partyId): OperationResult {
                        if ($application->revision !== $expectedRevision) {
                            throw new CommandRejection('VERSION_CONFLICT', revision: $application->revision);
                        }
                        if ($feeVersion !== self::FEE_VERSION) {
                            throw new CommandRejection('FEE_DISCLOSURE_CHANGED', revision: $application->revision);
                        }
                        $release = $this->releaseRecord($application);
                        if ($release === null) {
                            throw new CommandRejection('STAFF_RELEASE_REQUIRED', revision: $application->revision);
                        }
                        if (BusinessCampaign::query()->where('business_application_id', $application->id)->exists()
                            || DB::table('scheduled_raises')->where('business_application_id', $application->id)->exists()) {
                            throw new CommandRejection('LISTING_ALREADY_PUBLISHED', revision: $application->revision);
                        }
                        // OD-30: while staff pause new raises, or this business, no new raise is published.
                        $paused = $this->pauses->newRaiseRefusal($application->business_id);
                        if ($paused !== null) {
                            throw new CommandRejection($paused, revision: $application->revision);
                        }

                        return $this->accepted->withReleaseInput($application->business_id, $application->id,
                            function (array $input) use ($application, $release, $requestId, $userId, $partyId, $operationId): OperationResult {
                                if ($this->json->encode($release->payload['binding']) !== $this->json->encode($this->binding($input))) {
                                    throw new CommandRejection('STAFF_RELEASE_REQUIRED', revision: $application->revision);
                                }
                                // BRS v4.1 MAP-R01: the business chooses its map visibility in the Listing Builder before its first raise.
                                if (! BusinessCampaign::query()->where('business_id', $application->business_id)->exists()
                                    && BusinessProfile::query()->whereKey($application->business_id)->value('map_visibility') === null) {
                                    throw new CommandRejection('MAP_VISIBILITY_REQUIRED', revision: $application->revision);
                                }
                                // BRS v4.1 NOTE-R03: while scheduling is on, the raise waits for automatic-investing money and opens in approval order.
                                if ($this->openPercent() > 0) {
                                    return $this->schedule($application, $release, $input, $userId, $partyId, $operationId, $requestId);
                                }

                                return $this->openListing($application, $release, $input, $userId, $partyId, $operationId, $requestId);
                            });
                    });
            });
    }

    /**
     * Lists the raise from now for the raise length in force (30 days under NOTE-R03; the founders may change it,
     * 14 Dec 2026), as an immediate publish and an opened scheduled raise both do. The raise keeps its own deadline.
     *
     * @param  array<string, mixed>  $input
     */
    private function openListing(BusinessApplication $application, BusinessApplicationRelease $release, array $input, int $userId, string $partyId, string $operationId, string $requestId): OperationResult
    {
        // SBX-R01: a raise that would push principal outstanding over the sandbox's limit cannot open.
        $this->sandbox->admitRaise(is_scalar($input['principal']) ? (string) $input['principal'] : '0');
        $campaign = new BusinessCampaign;
        $campaign->id = (string) Str::ulid();
        $live = now('UTC')->toImmutable()->startOfSecond();
        $expires = $live->addDays($this->policies->value('raise_days'));
        $payload = ['campaign_id' => $campaign->id, 'business_id' => $application->business_id, 'application_id' => $application->id,
            'release_id' => $release->id, 'exposure_reservation_id' => $input['reservation_id'], 'principal' => $input['principal'],
            'binding' => $this->binding($input), 'actor_user_id' => $userId, 'actor_party_id' => $partyId,
            'operation_id' => $operationId, 'request_id' => $requestId, 'recorded_at' => $live->toIso8601String(), 'expires_at' => $expires->toIso8601String(),
            'listing_fee' => ['currency' => 'RWF', 'amount' => '0'], 'fee_disclosure_version' => self::FEE_VERSION,
            'title' => $application->draft['title'], 'quote' => $input['quote'], 'public_evidence' => $input['public_evidence']];
        $campaign->forceFill(['business_id' => $application->business_id, 'business_application_id' => $application->id,
            'business_application_release_id' => $release->id, 'exposure_reservation_id' => $input['reservation_id'], 'actor_user_id' => $userId,
            'principal' => $input['principal'], 'unit_price' => self::unitPrice($input), 'live_at' => $live, 'expires_at' => $expires,
            'payload' => $payload, 'sha256' => $this->hash($payload)])->save();

        return new OperationResult('LISTING_PUBLISHED', ['application_id' => $application->id, 'business_id' => $application->business_id,
            'campaign_id' => $campaign->id, 'receipt' => $this->receipt($campaign->id, $payload, 'LISTING_PUBLISHED')], $application->revision);
    }

    /**
     * The unit price the raise is sold at: the one its quote was sized under and disclosed (24 Dec 2026),
     * which its exposure records too, so the campaign's key to it refuses any other.
     *
     * @param  array<string, mixed>  $input
     */
    private static function unitPrice(array $input): string
    {
        $quote = is_array($input['quote'] ?? null) ? $input['quote'] : [];
        $price = is_array($quote['unit_price'] ?? null) ? ($quote['unit_price']['amount'] ?? null) : null;

        if (! is_string($price) || preg_match('/^[1-9][0-9]{3,5}$/D', $price) !== 1) {
            throw new RuntimeException('APPLICATION_QUOTE_INTEGRITY_FAILED');
        }

        return $price;
    }

    /**
     * Records the Business's signed publish request to open later (BRS v4.1 NOTE-R03), with the facts
     * the scheduler matches automatic-investing money against.
     *
     * @param  array<string, mixed>  $input
     */
    private function schedule(BusinessApplication $application, BusinessApplicationRelease $release, array $input, int $userId, string $partyId, string $operationId, string $requestId): OperationResult
    {
        $id = (string) Str::ulid();
        $at = now('UTC')->toImmutable();
        DB::table('scheduled_raises')->insert(['id' => $id, 'business_id' => $application->business_id, 'business_application_id' => $application->id,
            'business_application_release_id' => $release->id, 'actor_user_id' => $userId, 'actor_party_id' => $partyId,
            'request_id' => $requestId, 'operation_id' => $operationId, 'principal' => $input['principal'], 'units' => (int) $input['quote']['units'],
            'industry' => (string) ($input['public_evidence']['business']['industry'] ?? ''), 'band' => (string) ($input['public_evidence']['rating']['band'] ?? ''),
            'approved_at' => $release->created_at, 'created_at' => $at]);
        $this->changes->record(ChangeScope::staffQueue('applications'), 'staff_queue', 'applications');
        $payload = ['operation_id' => $operationId, 'request_id' => $requestId, 'recorded_at' => $at->toIso8601String(), 'fee_disclosure_version' => self::FEE_VERSION];

        return new OperationResult('LISTING_SCHEDULED', ['application_id' => $application->id, 'business_id' => $application->business_id,
            'scheduled_raise_id' => $id, 'receipt' => $this->receipt($id, $payload, 'LISTING_SCHEDULED')], $application->revision);
    }

    /**
     * Production keeps scheduling off while automatic investing is off there, and so does every
     * environment while staff keep it switched off on App Control, so no raise waits for money that never comes.
     */
    public function openPercent(): int
    {
        if ((app()->environment('production') && config('app.automatic_investing_in_production') !== true)
            || ! $this->features->enabled(PlatformFeature::AutomaticInvesting)) {
            return 0;
        }

        return $this->policies->value('raise_open_percent');
    }

    /** @return list<array{id: string, business_id: string, application_id: string, units: int, principal: int, industry: string, band: string, approved_at: string, scheduled_at: string, refresh_requested: bool}> */
    public function waiting(): array
    {
        return array_values(DB::table('scheduled_raises')->leftJoin('scheduled_raise_checks', 'scheduled_raise_checks.scheduled_raise_id', '=', 'scheduled_raises.id')
            ->whereNotExists(fn (QueryBuilder $query): QueryBuilder => $query->selectRaw('1')->from('scheduled_raise_outcomes')->whereColumn('scheduled_raise_outcomes.scheduled_raise_id', 'scheduled_raises.id'))
            ->orderBy('scheduled_raises.approved_at')->orderBy('scheduled_raises.id')
            ->get(['scheduled_raises.*', 'scheduled_raise_checks.refresh_requested_at'])
            ->map(fn (object $row): array => ['id' => (string) $row->id, 'business_id' => (string) $row->business_id, 'application_id' => (string) $row->business_application_id,
                'units' => (int) $row->units, 'principal' => (int) $row->principal, 'industry' => (string) $row->industry, 'band' => (string) $row->band,
                'approved_at' => CarbonImmutable::parse((string) $row->approved_at)->utc()->toIso8601String(),
                'scheduled_at' => CarbonImmutable::parse((string) $row->created_at)->utc()->toIso8601String(),
                'refresh_requested' => $row->refresh_requested_at !== null])->all());
    }

    public function check(string $id, int $matchedUnits, int $position, ?string $expectedOn): void
    {
        DB::table('scheduled_raise_checks')->upsert([['scheduled_raise_id' => $id, 'matched_units' => $matchedUnits, 'position' => $position,
            'expected_on' => $expectedOn, 'checked_at' => now()]], ['scheduled_raise_id'], ['matched_units', 'position', 'expected_on', 'checked_at']);
    }

    public function requestRefresh(string $id): bool
    {
        return DB::transaction(function () use ($id): bool {
            $raise = DB::table('scheduled_raises')->where('id', $id)->first() ?? throw new RuntimeException('SCHEDULED_RAISE_NOT_FOUND');
            $check = DB::table('scheduled_raise_checks')->where('scheduled_raise_id', $id)->lockForUpdate()->first();
            if ($check?->refresh_requested_at !== null) {
                return false;
            }
            DB::table('scheduled_raise_checks')->upsert([['scheduled_raise_id' => $id, 'matched_units' => (int) ($check->matched_units ?? 0),
                'position' => (int) ($check->position ?? 1), 'expected_on' => $check->expected_on ?? null, 'refresh_requested_at' => now(), 'checked_at' => now()]],
                ['scheduled_raise_id'], ['refresh_requested_at']);
            $title = (string) (BusinessApplication::query()->whereKey((string) $raise->business_application_id)->firstOrFail()->draft['title'] ?? '');
            $this->notices->record($this->audience->entityParty((string) $raise->business_id), PartyNoticeKind::BusinessRaiseRefreshDue, [
                'title' => $title, 'business_id' => (string) $raise->business_id, 'application_id' => (string) $raise->business_application_id,
            ], 'business-raise-refresh-due:'.$id, $this->audience->recipients((string) $raise->business_id));

            return true;
        });
    }

    public function open(string $id): ?string
    {
        $raise = DB::table('scheduled_raises')->where('id', $id)->first() ?? throw new RuntimeException('SCHEDULED_RAISE_NOT_FOUND');
        $done = DB::table('scheduled_raise_outcomes')->where('scheduled_raise_id', $id)->first();
        if ($done !== null) {
            return (string) $done->business_campaign_id;
        }
        $application = BusinessApplication::query()->whereKey((string) $raise->business_application_id)->firstOrFail();
        try {
            return DB::transaction(fn (): string => $this->accepted->withReleaseInput($application->business_id, $application->id,
                function (array $input) use ($raise, $application): string {
                    $release = $this->releaseRecord($application);
                    if ($release === null || $this->json->encode($release->payload['binding']) !== $this->json->encode($this->binding($input))) {
                        throw new CommandRejection('STAFF_RELEASE_REQUIRED');
                    }
                    $campaignId = (string) $this->openListing($application, $release, $input, (int) $raise->actor_user_id, (string) $raise->actor_party_id,
                        (string) $raise->operation_id, (string) $raise->request_id)->data['campaign_id'];
                    DB::table('scheduled_raise_outcomes')->insert(['scheduled_raise_id' => $raise->id, 'outcome' => 'opened',
                        'business_campaign_id' => $campaignId, 'created_at' => now()]);
                    DB::table('scheduled_raise_checks')->where('scheduled_raise_id', $raise->id)->update(['blocked_by' => null]);
                    $this->changes->record(ChangeScope::staffQueue('applications'), 'staff_queue', 'applications');
                    $this->notices->record($this->audience->entityParty($application->business_id), PartyNoticeKind::BusinessRaiseOpened, [
                        'title' => (string) $application->draft['title'], 'business_id' => $application->business_id, 'campaign_id' => $campaignId,
                    ], 'business-raise-opened:'.$raise->id, $this->audience->recipients($application->business_id));

                    return $campaignId;
                }));
        } catch (CommandRejection $refusal) {
            DB::table('scheduled_raise_checks')->where('scheduled_raise_id', $raise->id)->update(['blocked_by' => $refusal->reason]);

            return null;
        } catch (IdentityViolation) {
            DB::table('scheduled_raise_checks')->where('scheduled_raise_id', $raise->id)->update(['blocked_by' => 'AUTHORITY_CHANGED']);

            return null;
        }
    }

    /**
     * Where a scheduled raise stands for its Business (NOTE-R03), null when the application has no
     * schedule or it already ended.
     *
     * @return array{scheduled_at: string, position: int|null, matched_pct: int, open_pct: int, expected_on: string|null, blocked_by: string|null, refresh_requested: bool}|null
     */
    private function scheduledFor(string $applicationId): ?array
    {
        $raise = DB::table('scheduled_raises')->leftJoin('scheduled_raise_checks', 'scheduled_raise_checks.scheduled_raise_id', '=', 'scheduled_raises.id')
            ->where('scheduled_raises.business_application_id', $applicationId)
            ->whereNotExists(fn (QueryBuilder $query): QueryBuilder => $query->selectRaw('1')->from('scheduled_raise_outcomes')->whereColumn('scheduled_raise_outcomes.scheduled_raise_id', 'scheduled_raises.id'))
            ->first(['scheduled_raises.created_at', 'scheduled_raises.units', 'scheduled_raise_checks.matched_units', 'scheduled_raise_checks.position',
                'scheduled_raise_checks.expected_on', 'scheduled_raise_checks.blocked_by', 'scheduled_raise_checks.refresh_requested_at']);

        return $raise === null ? null : ['scheduled_at' => CarbonImmutable::parse((string) $raise->created_at)->utc()->toIso8601String(),
            'position' => $raise->position === null ? null : (int) $raise->position,
            'matched_pct' => min(100, intdiv((int) ($raise->matched_units ?? 0) * 100, (int) $raise->units)), 'open_pct' => $this->openPercent(),
            'expected_on' => $raise->expected_on === null ? null : substr((string) $raise->expected_on, 0, 10),
            'blocked_by' => $raise->blocked_by === null ? null : (string) $raise->blocked_by, 'refresh_requested' => $raise->refresh_requested_at !== null];
    }

    /** @return array<string, mixed> */
    public function staffPage(int $userId, string $applicationId): array
    {
        return $this->staffScope($userId, $applicationId, fn (BusinessApplication $application): array => $this->page($application));
    }

    /** @return array<string, mixed> */
    public function publishPage(int $userId, int $contextRevision, string $businessId, string $applicationId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'business.view', null,
            function (array $business, array $identity) use ($businessId, $applicationId, $contextRevision): array {
                $person = array_find($business['mandate']['people'], fn (array $person): bool => $person['party_id'] === $identity['party']['id']);
                $canPublish = in_array('application.sign', $person['permissions'] ?? [], true)
                    && in_array($identity['party']['id'], $business['mandate']['required_signatories'], true);

                $firstRaise = ! BusinessCampaign::query()->where('business_id', $businessId)->exists();

                return [...$this->page($this->application($businessId, $applicationId)), 'identity_context_revision' => $contextRevision, 'can_publish' => $canPublish,
                    'map' => ['required' => $firstRaise, 'visibility' => BusinessProfile::query()->whereKey($businessId)->value('map_visibility'),
                        'can_choose' => in_array('business.profile.update', $person['permissions'] ?? [], true)]];
            });
    }

    /** @return array<string, mixed> */
    public function campaign(int $userId, int $contextRevision, string $businessId, string $campaignId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'business.view', null, function (array $business, array $identity) use ($businessId, $campaignId, $contextRevision): array {
            $campaign = BusinessCampaign::query()->where('business_id', $businessId)->whereKey($campaignId)->first()
                ?? throw new CommandRejection('CAMPAIGN_NOT_FOUND', 404);
            $payload = $this->publications->find($campaign->id);
            $closure = $this->closures->find($campaign->id);
            $projection = $closure === null ? $this->progress->project($campaign->id, $payload) : null;
            $progress = $projection !== null ? $projection['progress']
                : ['phase' => $closure['phase'], 'committed_refunded' => $closure['committed_refunded'],
                    'investors' => $closure['investors'], 'closed_at' => $closure['closed_at']];
            $person = array_find($business['mandate']['people'], fn (array $person): bool => $person['party_id'] === $identity['party']['id']);
            $canCancel = $closure === null && $progress['phase'] === 'raising' && now()->lt($campaign->expires_at)
                && $progress['committed']['amount'] === '0' && ! $projection['has_unreturned_holds']
                && in_array('application.sign', $person['permissions'] ?? [], true)
                && in_array($identity['party']['id'], $business['mandate']['required_signatories'], true);

            if ($closure === null && in_array($campaign->id, array_column($this->servicing->forBusiness($businessId)['repaid'], 'campaign_id'), true)) {
                $progress['lifecycle'] = 'repaid';
            }

            return ['identity_context_revision' => $contextRevision, 'business_id' => $businessId, 'id' => $campaign->id, 'revision' => $closure === null ? 1 : 2,
                'lifecycle' => $closure['phase'] ?? $progress['lifecycle'], 'can_cancel' => $canCancel,
                'title' => $payload['title'], 'principal' => $payload['principal'], 'quote' => $payload['quote'],
                'progress' => $progress, 'investors' => $this->holders($projection['funding'] ?? null, $campaign->id),
                'receipt' => $this->receipt($campaign->id, $payload, 'LISTING_PUBLISHED')];
        });
    }

    /**
     * Who holds a note now, for its own Business: each Investor's kind, notes and principal, largest
     * first, with the holder mix by kind. Units resold on the market count for whoever holds them
     * now, each at the note's issue price per unit (QA #642). Nobody is named or identified: the
     * Privacy Note shares no Investor's personal data with a Business. Null until the raise is funded.
     *
     * @param  array<string, mixed>|null  $funding
     * @return array<string, mixed>|null
     */
    private function holders(?array $funding, string $campaignId): ?array
    {
        if ($funding === null) {
            return null;
        }
        $holders = [];
        foreach ($funding['commitments'] as $purchase) {
            $holder = $holders[$purchase['party_id']] ?? ['units' => BigInteger::zero(), 'principal' => BigInteger::zero()];
            $holders[$purchase['party_id']] = ['units' => $holder['units']->plus($purchase['units']), 'principal' => $holder['principal']->plus($purchase['principal'])];
        }
        $lots = $this->unitHolders->lots($campaignId);
        if ($lots !== []) {
            $issued = array_reduce($holders, fn (BigInteger $sum, array $holder): BigInteger => $sum->plus($holder['units']), BigInteger::zero());
            $holders = [];
            foreach ($lots as $lot) {
                $holder = $holders[$lot['party_id']] ?? ['units' => BigInteger::zero(), 'principal' => BigInteger::zero()];
                $units = $holder['units']->plus($lot['units']);
                $holders[$lot['party_id']] = ['units' => $units,
                    'principal' => $units->multipliedBy($funding['principal'])->dividedBy($issued, RoundingMode::Down)];
            }
        }
        $kinds = $this->identities->partyKinds(array_map(strval(...), array_keys($holders)));
        // An approved institution invests through its representative's Party, so it counts as an institution, not an individual (QA #1088).
        foreach (DB::table('institutional_investors')->whereIn('party_id', array_map(strval(...), array_keys($holders)))->pluck('party_id') as $institution) {
            $kinds[(string) $institution] = 'organization';
        }
        $total = BigInteger::of($funding['principal']);
        $rows = array_map(fn (string $party, array $holder): array => ['kind' => $kinds[$party],
            'units' => (string) $holder['units'], 'principal' => ['currency' => 'RWF', 'amount' => (string) $holder['principal']]], array_keys($holders), $holders);
        usort($rows, fn (array $left, array $right): int => BigInteger::of($right['principal']['amount'])->compareTo($left['principal']['amount']));
        $mix = [];
        foreach (['person', 'organization'] as $kind) {
            $ofKind = array_filter($rows, fn (array $row): bool => $row['kind'] === $kind);
            $capital = array_reduce($ofKind, fn (BigInteger $sum, array $row): BigInteger => $sum->plus($row['principal']['amount']), BigInteger::zero());
            $mix[] = ['kind' => $kind, 'holders' => count($ofKind), 'percent' => (string) BigDecimal::of((string) $capital)->multipliedBy(100)->dividedBy((string) $total, 0, RoundingMode::HalfUp)];
        }

        return ['raised' => ['currency' => 'RWF', 'amount' => (string) $total], 'holders' => count($rows),
            'average' => ['currency' => 'RWF', 'amount' => (string) $total->dividedBy(count($rows), RoundingMode::HalfUp)], 'mix' => $mix, 'list' => $rows];
    }

    /**
     * The verified financials behind the Business's rating, from the bank and mobile-money statements
     * its newest rated application was underwritten on: average monthly revenue, net operating cash
     * per month and the net margin over that window, and the principal of its funded notes not yet
     * repaid in full (`ServicingRecord`). Null before the Business has a rating.
     *
     * @param  array<string, mixed>|null  $evidence
     * @return array{avg_monthly_revenue: array{currency: string, amount: string}, net_cash_month: array{currency: string, amount: string},
     *     net_margin_percent: string, outstanding: array{currency: string, amount: string}}|null
     */
    private static function financials(?array $evidence, BigInteger $outstanding): ?array
    {
        $months = $evidence['period']['months'] ?? 0;
        $revenue = $evidence['totals']['revenue']['amount'] ?? null;
        $net = $evidence['totals']['net_profit']['amount'] ?? null;
        if ($months < 1 || ! is_string($revenue) || ! is_string($net) || $revenue === '0') {
            return null;
        }
        $money = fn (BigDecimal $amount): array => ['currency' => 'RWF', 'amount' => (string) $amount->toScale(0, RoundingMode::HalfUp)];

        return ['avg_monthly_revenue' => $money(BigDecimal::of($revenue)->dividedBy($months, 2, RoundingMode::HalfUp)),
            'net_cash_month' => $money(BigDecimal::of($net)->dividedBy($months, 2, RoundingMode::HalfUp)),
            'net_margin_percent' => (string) BigDecimal::of($net)->multipliedBy(100)->dividedBy($revenue, 1, RoundingMode::HalfUp),
            'outstanding' => ['currency' => 'RWF', 'amount' => (string) $outstanding]];
    }

    /** @return array<string, mixed> */
    public function home(int $userId, int $contextRevision, string $businessId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'business.view', null, function () use ($businessId): array {
            $notes = [];
            $rating = $evidence = $rated = null;
            $raised = BigInteger::zero();
            $investors = [];
            $record = $this->servicing->forBusiness($businessId);
            $repaid = array_column($record['repaid'], 'campaign_id');
            $outstanding = BigInteger::zero();
            foreach (BusinessCampaign::query()->where('business_id', $businessId)->orderByDesc('live_at')->orderByDesc('id')->get() as $campaign) {
                $payload = $this->publications->find($campaign->id);
                $rated ??= isset($payload['public_evidence']['rating']) ? $campaign->business_application_id : null;
                $rating ??= $payload['public_evidence']['rating'] ?? null;
                $evidence ??= $payload['public_evidence'] ?? null;
                $closure = $this->closures->find($campaign->id);
                $progress = $closure === null ? $this->progress->project($campaign->id, $payload)['progress'] : null;
                $isRepaid = in_array($campaign->id, $repaid, true);
                if ($progress !== null && in_array($progress['phase'], ['funded', 'disbursed'], true)) {
                    $funding = $this->fundings->find($campaign->id) ?? throw new RuntimeException('CAMPAIGN_FUNDING_INTEGRITY_FAILED');
                    $raised = $raised->plus($funding['principal']);
                    $outstanding = $isRepaid ? $outstanding : $outstanding->plus($funding['principal']);
                    // Who holds the note's units now, resale buyers included, as the raise page counts them (QA #663).
                    $lots = array_filter($this->unitHolders->lots($campaign->id), fn (array $lot): bool => (int) $lot['units'] > 0);
                    $investors = [...$investors, ...array_column($lots !== [] ? $lots : $funding['commitments'], 'party_id')];
                }
                $committed = $closure['committed_refunded']['amount'] ?? $progress['committed']['amount'];
                $notes[] = ['campaign_id' => $campaign->id, 'title' => $payload['title'], 'created_at' => $payload['recorded_at'],
                    'status' => $closure !== null ? 'failed' : ($progress['phase'] === 'raising' ? 'active' : ($isRepaid ? 'completed' : 'funded')),
                    'lifecycle' => $closure['phase'] ?? ($isRepaid ? 'repaid' : $progress['lifecycle']),
                    'funded_pct' => (float) (string) BigDecimal::of($committed)->multipliedBy(100)->dividedBy($payload['principal'], 1, RoundingMode::Down),
                    'investors' => $closure['investors'] ?? $progress['investors'],
                    'raised' => ['currency' => 'RWF', 'amount' => $committed], 'target' => ['currency' => 'RWF', 'amount' => $payload['principal']]];
            }
            $released = BusinessApplication::query()->where('business_id', $businessId)
                ->whereIn('id', BusinessApplicationRelease::query()->select('business_application_id'))
                ->whereNotIn('id', BusinessCampaign::query()->select('business_application_id'))->orderBy('id')->get()
                ->filter(fn (BusinessApplication $application): bool => $this->releaseRecord($application) !== null);
            // Before its first listing, a Business's rating is the one staff released with its newest application.
            foreach ($rating === null ? $released->reverse() : [] as $application) {
                $found = BusinessApplicationSubmission::query()->where('business_application_id', $application->id)
                    ->whereKey($application->current_submission_id)->first()?->payload['public_evidence'] ?? null;
                [$rating, $evidence, $rated] = $rating === null ? [$found['rating'] ?? null, $found, isset($found['rating']) ? $application->id : null] : [$rating, $evidence, $rated];
            }
            $ratedApplication = $rated === null ? null : BusinessApplication::query()->findOrFail($rated);
            $basis = $ratedApplication === null ? null : $this->underwriting->forBusiness($ratedApplication);
            // The sizing repeats that application's offer, priced under the policy of its day: name the day, so a Business
            // does not read an older rate as what a new raise would cost (QA #1179).
            // The rate is the linked quote's, so its day is the day that quote was priced, not the day it was submitted.
            $pricedOn = $ratedApplication === null ? null : BusinessApplicationQuote::query()
                ->whereKey(BusinessApplicationSubmission::query()->whereKey($ratedApplication->current_submission_id)->value('business_application_quote_id'))->value('created_at');

            return ['rating' => $rating === null ? null : ['band' => $rating['band'], 'score' => $rating['score']], 'notes' => $notes,
                'financials' => self::financials($evidence, $outstanding),
                'factors' => $basis === null ? null : BusinessScoreView::factors($basis['components']),
                'sizing' => $basis === null ? null : [...$this->scores->sizing($basis['cash_flow'], $basis['pricing'], $basis['raw_capacity'], $basis['term_months'],
                    $basis['accepted_commitments'], $this->exposures->current($businessId),
                    $record['repaid'] === [] ? null : $record['repaid'][array_key_last($record['repaid'])]['principal']),
                    'priced_on' => $pricedOn === null ? null : CarbonImmutable::parse($pricedOn)->setTimezone('Africa/Kigali')->toDateString()],
                'released' => $released->map(fn (BusinessApplication $application): array => ['application_id' => $application->id, 'title' => $application->draft['title'],
                    'scheduled' => $this->scheduledFor($application->id)])->values()->all(),
                'capital' => ['raised' => ['currency' => 'RWF', 'amount' => (string) $raised], 'investors' => count(array_unique($investors)),
                    'active_notes' => count(array_filter($notes, fn (array $note): bool => $note['status'] === 'funded'))],
                'on_time_pct' => $record['instalments_paid'] === 0 ? null : intdiv($record['paid_on_time'] * 100, $record['instalments_paid'])];
        });
    }

    /** @return array<string, mixed> */
    public function findRelease(int $userId, string $requestId): array
    {
        $this->staff->check($userId, 'applications.review');

        return $this->journal->find('staff:'.$userId, 'application.release', $requestId,
            function (string $type, string $id) use ($userId): void {
                if ($type !== 'application') {
                    throw new CommandRejection('OPERATION_NOT_FOUND', 404);
                }
                $this->staffScope($userId, $id, fn (): bool => true);
            });
    }

    /** @return array<string, mixed> */
    public function findPublication(int $userId, int $contextRevision, string $requestId): array
    {
        $partyId = $this->identities->forUser($userId)['party']['id'] ?? throw new CommandRejection('OPERATION_NOT_FOUND', 404);

        return $this->journal->find('party:'.$partyId, 'application.publish', $requestId,
            function (string $type, string $id) use ($userId, $contextRevision, $partyId): void {
                $application = $type === 'application' ? BusinessApplication::query()->find($id) : null;
                if ($application === null) {
                    throw new CommandRejection('OPERATION_NOT_FOUND', 404);
                }
                $this->authority->handle($userId, $contextRevision, $application->business_id, 'business.view', null,
                    function (array $business, array $identity) use ($partyId): void {
                        if ($identity['party']['id'] !== $partyId) {
                            throw new CommandRejection('OPERATION_NOT_FOUND', 404);
                        }
                    });
            });
    }

    /** @return array<string, mixed> */
    public function cancel(int $userId, int $contextRevision, string $businessId, string $campaignId, int $expectedRevision, ?string $reason, string $requestId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'application.sign', null,
            function (array $business, array $identity) use ($userId, $contextRevision, $campaignId, $expectedRevision, $reason, $requestId): array {
                $partyId = $identity['party']['id'];
                if (! in_array($partyId, $business['mandate']['required_signatories'], true)) {
                    throw new CommandRejection('ACTION_FORBIDDEN', 403);
                }
                $campaign = BusinessCampaign::query()->where('business_id', $business['id'])->whereKey($campaignId)->lockForUpdate()->first()
                    ?? throw new CommandRejection('CAMPAIGN_NOT_FOUND', 404);

                $input = ['identity_context_revision' => $contextRevision, 'expected_campaign_revision' => $expectedRevision, 'reason' => $reason];
                try {
                    $this->json->encode($input);
                } catch (CommandRejection) {
                    $input = ['invalid_input_sha256' => hash('sha256', serialize($input))];
                }

                return $this->journal->execute('party:'.$partyId, $userId, 'campaign.cancel', $requestId, 'campaign', $campaign->id, $input,
                    function (): void {}, function (string $operationId) use ($campaign, $expectedRevision, $reason, $requestId, $userId, $partyId): OperationResult {
                        $this->publications->find($campaign->id);
                        $closure = $this->closures->find($campaign->id);
                        $revision = $closure === null ? 1 : 2;
                        $data = ['campaign_id' => $campaign->id, 'business_id' => $campaign->business_id];
                        if ($expectedRevision !== $revision) {
                            throw new CommandRejection('VERSION_CONFLICT', revision: $revision, data: $data);
                        }
                        if ($closure !== null) {
                            throw new CommandRejection('CAMPAIGN_CLOSED', revision: $revision, data: $data);
                        }
                        if ($reason !== null && (! mb_check_encoding($reason, 'UTF-8') || mb_strlen($reason) > 1000 || preg_match('/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u', $reason))) {
                            throw new CommandRejection('VALIDATION_FAILED', 422, $revision, fieldErrors: ['reason' => ['Use at most 1,000 characters without control characters.']], data: $data);
                        }
                        $closure = $this->close($campaign, 'cancelled', $userId, $partyId, $operationId, $requestId, $reason);
                        $receipt = [...$this->receipt($closure->id, $closure->payload, 'CAMPAIGN_CANCELLED'), 'revision' => 2,
                            'exposure_released' => ['currency' => 'RWF', 'amount' => $campaign->principal],
                            'committed_refunded' => $closure->payload['committed_refunded'], 'investors' => $closure->payload['investors']];

                        return new OperationResult('CAMPAIGN_CANCELLED', [...$data, 'receipt' => $receipt], 2);
                    });
            });
    }

    /** @return array<string, mixed> */
    public function findCancellation(int $userId, int $contextRevision, string $requestId): array
    {
        $partyId = $this->identities->forUser($userId)['party']['id'] ?? throw new CommandRejection('OPERATION_NOT_FOUND', 404);

        return $this->journal->find('party:'.$partyId, 'campaign.cancel', $requestId,
            function (string $type, string $id) use ($userId, $contextRevision, $partyId): void {
                $campaign = $type === 'campaign' ? BusinessCampaign::query()->find($id) : null;
                if ($campaign === null) {
                    throw new CommandRejection('OPERATION_NOT_FOUND', 404);
                }
                $this->authority->handle($userId, $contextRevision, $campaign->business_id, 'business.view', null,
                    function (array $business, array $identity) use ($partyId): void {
                        if ($identity['party']['id'] !== $partyId) {
                            throw new CommandRejection('OPERATION_NOT_FOUND', 404);
                        }
                    });
            });
    }

    public function expireDue(int $limit): int
    {
        if ($limit < 1 || $limit > 1000) {
            throw new CommandRejection('INVALID_SWEEP_LIMIT', 422);
        }
        $cutoff = now();
        $cursor = null;
        $expired = 0;
        $failure = null;
        while ($expired < $limit) {
            $query = BusinessCampaign::query()->where('expires_at', '<=', $cutoff)
                ->whereNotIn('id', BusinessCampaignClosure::query()->select('business_campaign_id'));
            if ($cursor !== null) {
                $query->where(fn (Builder $query): Builder => $query->where('expires_at', '>', $cursor->expires_at)
                    ->orWhere(fn (Builder $query): Builder => $query->where('expires_at', $cursor->expires_at)->where('id', '>', $cursor->id)));
            }
            $due = $query->orderBy('expires_at')->orderBy('id')->limit($limit - $expired)->get(['id', 'business_id', 'expires_at']);
            if ($due->isEmpty()) {
                break;
            }
            foreach ($due as $candidate) {
                $cursor = $candidate;
                try {
                    $expired += DB::transaction(function () use ($candidate): int {
                        BusinessProfile::query()->whereKey($candidate->business_id)->lockForUpdate()->firstOrFail();
                        $campaign = BusinessCampaign::query()->whereKey($candidate->id)->lockForUpdate()->firstOrFail();
                        $this->publications->find($campaign->id);
                        if ($this->closures->find($campaign->id) !== null || $this->fundings->find($campaign->id) !== null || now()->lt($campaign->expires_at)) {
                            return 0;
                        }
                        $this->close($campaign, 'expired', null, null, null, null, null);

                        return 1;
                    }, 3);
                } catch (Throwable $exception) {
                    if ($exception instanceof CommandRejection && $exception->reason === 'CAMPAIGN_SETTLEMENT_REQUIRED') {
                        Log::notice('Campaign expiry deferred until commitments are settled.', [
                            'campaign_id' => $candidate->id, 'business_id' => $candidate->business_id, 'code' => $exception->reason,
                        ]);

                        continue;
                    }
                    $reasonCode = $this->expiryFailureReason($exception);
                    DB::table('business_campaign_expiry_failures')->upsert([['business_campaign_id' => $candidate->id,
                        'last_attempted_at' => now('UTC')->format('Y-m-d H:i:s.uP'), 'exception_class' => $exception::class,
                        'reason_code' => $reasonCode]], ['business_campaign_id'], ['last_attempted_at', 'exception_class', 'reason_code']);
                    Log::error('Business campaign expiry failed.', [
                        'campaign_id' => $candidate->id, 'business_id' => $candidate->business_id,
                        'exception_class' => $exception::class, 'reason_code' => $reasonCode,
                    ]);
                    $failure ??= $exception;
                }
            }
        }
        if ($failure !== null) {
            throw $failure;
        }

        return $expired;
    }

    public function openRepeatCandidates(): array
    {
        return array_values(BusinessCampaign::query()->where('live_at', '<=', now())->where('expires_at', '>', now())
            ->whereNotIn('id', BusinessCampaignClosure::query()->select('business_campaign_id'))
            ->whereNotIn('id', DB::table('primary_campaign_fundings')->select('business_campaign_id'))
            ->orderBy('live_at')->orderBy('id')->get(['id', 'business_id', 'live_at'])
            ->map(fn (BusinessCampaign $campaign): array => ['campaign_id' => $campaign->id, 'business_id' => $campaign->business_id,
                'live_at' => $campaign->live_at->toIso8601String()])->all());
    }

    public function cancelForMissedFinal(string $campaignId): bool
    {
        try {
            return DB::transaction(function () use ($campaignId): bool {
                $candidate = BusinessCampaign::query()->whereKey($campaignId)->firstOrFail(['id', 'business_id']);
                BusinessProfile::query()->whereKey($candidate->business_id)->lockForUpdate()->firstOrFail();
                $campaign = BusinessCampaign::query()->whereKey($candidate->id)->lockForUpdate()->firstOrFail();
                $this->publications->find($campaign->id);
                if ($this->closures->find($campaign->id) !== null || $this->fundings->find($campaign->id) !== null || now()->gte($campaign->expires_at)) {
                    return false;
                }
                $this->close($campaign, 'missed_final', null, null, null, null, null);

                return true;
            }, 3);
        } catch (CommandRejection $exception) {
            if ($exception->reason !== 'CAMPAIGN_SETTLEMENT_REQUIRED') {
                throw $exception;
            }
            Log::notice('Missed-final cancellation deferred until live holds settle.', ['campaign_id' => $campaignId]);

            return false;
        }
    }

    private function expiryFailureReason(Throwable $exception): string
    {
        $reason = $exception instanceof CommandRejection || $exception instanceof WalletViolation
            ? $exception->reason : $exception->getMessage();

        return in_array($reason, ['CAMPAIGN_INTEGRITY_FAILED', 'CAMPAIGN_CLOSURE_INTEGRITY_FAILED',
            'CAMPAIGN_EXPOSURE_INTEGRITY_FAILED', 'BUSINESS_EXPOSURE_INTEGRITY_FAILED',
            'APPLICATION_RELEASE_INTEGRITY_FAILED', 'APPLICATION_QUOTE_INTEGRITY_FAILED',
            'RESERVATION_INTEGRITY_FAILED', 'CAMPAIGN_NOT_FOUND', 'RESERVATION_NOT_FOUND',
            'PRIMARY_TRANSACTION_REQUIRED', 'PRIMARY_CASH_ISOLATION_REQUIRED', 'WALLET_POSTING_CONFLICT',
            'WALLET_POSTING_STATE_INVALID'], true) ? $reason : 'UNCLASSIFIED_EXPIRY_FAILURE';
    }

    /**
     * Releases exposure only after every original principal return is verified and bound.
     * System expiry settles partially funded purchases atomically with its durable cause.
     * Business cancellation still requires separately returned original cash.
     */
    private function close(BusinessCampaign $campaign, string $phase, ?int $userId, ?string $partyId, ?string $operationId, ?string $requestId, ?string $reason): BusinessCampaignClosure
    {
        if ($this->fundings->find($campaign->id) !== null) {
            throw new CommandRejection('CAMPAIGN_FUNDED', revision: 1, data: ['campaign_id' => $campaign->id, 'business_id' => $campaign->business_id]);
        }
        $reservation = array_find($this->exposures->current($campaign->business_id), fn (array $entry): bool => $entry['id'] === $campaign->exposure_reservation_id);
        if ($reservation === null || $reservation['principal'] !== $campaign->principal) {
            throw new RuntimeException('CAMPAIGN_EXPOSURE_INTEGRITY_FAILED');
        }
        $closure = new BusinessCampaignClosure;
        $closure->id = (string) Str::ulid();
        $recordedAt = now('UTC')->toImmutable()->startOfSecond();
        if (in_array($phase, ['cancelled', 'missed_final'], true) && $recordedAt->gte($campaign->expires_at)) {
            throw new CommandRejection('CAMPAIGN_CLOSED', revision: 1, data: ['campaign_id' => $campaign->id, 'business_id' => $campaign->business_id]);
        }
        $settled = [];
        try {
            if ($phase === 'expired') {
                $settled = $this->primary->settleExpiredCampaign($campaign->id, $closure->id);
            } elseif ($phase === 'missed_final') {
                $settled = $this->primary->settleMissedFinalCampaign($campaign->id);
            }
            $returned = $this->primary->lockReturnedCampaign($campaign->id);
        } catch (CommandRejection|WalletViolation $exception) {
            if (! in_array($exception->reason, ['CAMPAIGN_SETTLEMENT_REQUIRED', 'PRIMARY_RETURNED_CASH_REQUIRED'], true)) {
                throw $exception;
            }
            throw new CommandRejection('CAMPAIGN_SETTLEMENT_REQUIRED', revision: 1,
                data: ['campaign_id' => $campaign->id, 'business_id' => $campaign->business_id]);
        }
        $bindings = array_map(fn (array $purchase): array => [
            'primary_reservation_id' => $purchase['reservation_id'], 'primary_reservation_version_id' => $purchase['version_id'],
            'version_sha256' => $purchase['version_sha256'], 'primary_commitment_id' => $purchase['commitment_id'],
            'party_id' => $purchase['party_id'], 'wallet_id' => $purchase['cash']->walletId, 'principal' => $purchase['cash']->amount,
            'origin_operation_id' => $purchase['cash']->originOperationId, 'hold_entry_id' => $purchase['cash']->holdEntryId,
            'commit_entry_id' => $purchase['cash']->commitEntryId, 'return_entry_id' => $purchase['cash']->returnEntryId,
            'return_kind' => $purchase['cash']->returnKind,
        ], $returned->returns);
        $closedAt = $phase === 'expired' ? $campaign->expires_at : $recordedAt;
        $payload = ['closure_id' => $closure->id, 'campaign_id' => $campaign->id, 'campaign_sha256' => $campaign->sha256,
            'business_id' => $campaign->business_id, 'exposure_reservation_id' => $campaign->exposure_reservation_id,
            'principal_released' => $campaign->principal, 'phase' => $phase, 'scope' => 'unfunded-returned-v1',
            'actor_user_id' => $userId, 'actor_party_id' => $partyId, 'operation_id' => $operationId, 'request_id' => $requestId,
            'reason' => $reason === null ? null : trim($reason), 'recorded_at' => $recordedAt->toIso8601String(),
            'closed_at' => $closedAt->toIso8601String(), 'committed_refunded' => ['currency' => 'RWF', 'amount' => $returned->refundedPrincipal],
            'released_held' => ['currency' => 'RWF', 'amount' => $returned->releasedPrincipal], 'investors' => $returned->refundedInvestors,
            'cash_returns' => $bindings, 'revision' => 2];
        $closure->forceFill(['business_campaign_id' => $campaign->id, 'business_id' => $campaign->business_id,
            'exposure_reservation_id' => $campaign->exposure_reservation_id, 'principal' => $campaign->principal,
            'phase' => $phase, 'actor_user_id' => $userId, 'closed_at' => $closedAt, 'payload' => $payload, 'sha256' => $this->hash($payload)])->save();

        if ($phase === 'expired') {
            $publication = $this->publications->find($campaign->id);
            $this->notices->record($this->audience->entityParty($campaign->business_id), PartyNoticeKind::BusinessRaiseExpired, [
                'business' => (string) ($publication['public_evidence']['business']['name'] ?? ''), 'title' => (string) ($publication['title'] ?? ''),
                'target' => (string) $campaign->principal, 'committed' => (string) $returned->refundedPrincipal, 'currency' => 'RWF',
                'business_id' => $campaign->business_id, 'campaign_id' => $campaign->id,
            ], 'business-raise-expired:'.$campaign->id, $this->audience->recipients($campaign->business_id));
        }
        if ($phase === 'missed_final') {
            $publication = $this->publications->find($campaign->id);
            $this->notices->record($this->audience->entityParty($campaign->business_id), PartyNoticeKind::BusinessRaiseCancelledMissedFinal, [
                'business' => (string) ($publication['public_evidence']['business']['name'] ?? ''), 'title' => (string) ($publication['title'] ?? ''),
                'committed' => (string) $returned->refundedPrincipal, 'currency' => 'RWF',
                'business_id' => $campaign->business_id, 'campaign_id' => $campaign->id,
            ], 'business-raise-missed-final:'.$campaign->id, $this->audience->recipients($campaign->business_id));
        }
        if ($bindings !== []) {
            DB::table('primary_campaign_closure_returns')->insert(array_map(fn (array $binding): array => [
                ...$binding, 'business_campaign_closure_id' => $closure->id,
            ], $bindings));
        }
        // The feed's advisory locks are taken last, after every financial and closure write.
        usort($settled, fn (array $left, array $right): int => [$left['party_id'], $left['reservation_id']] <=> [$right['party_id'], $right['reservation_id']]);
        foreach ($settled as $subject) {
            $this->changes->record(ChangeScope::party($subject['party_id']), 'purchase', $subject['reservation_id']);
        }
        if ($settled !== []) {
            $this->changes->record(ChangeScope::business($campaign->business_id), 'campaign', $campaign->id);
        }
        $this->changes->record(ChangeScope::business($campaign->business_id), 'campaign', $campaign->id);

        return $closure;
    }

    /** @template TResult
     * @param  Closure(BusinessApplication): TResult  $operation
     * @return TResult
     */
    private function staffScope(int $userId, string $applicationId, Closure $operation): mixed
    {
        $this->staff->check($userId, 'applications.review');
        $application = BusinessApplication::query()->find($applicationId) ?? throw new CommandRejection('APPLICATION_NOT_FOUND', 404);

        return $this->businesses->withAudit(null, null, $application->business_id, [], false,
            fn (): mixed => $this->staff->handle($userId, 'applications.review', fn (): mixed => $operation($this->application($application->business_id, $applicationId))));
    }

    private function application(string $businessId, string $applicationId): BusinessApplication
    {
        return BusinessApplication::query()->where('business_id', $businessId)->whereKey($applicationId)->lockForUpdate()->first()
            ?? throw new CommandRejection('APPLICATION_NOT_FOUND', 404);
    }

    /** @return array<string, mixed> */
    private function page(BusinessApplication $application): array
    {
        $submission = BusinessApplicationSubmission::query()->where('business_application_id', $application->id)->whereKey($application->current_submission_id)->first();
        if ($submission !== null && $this->hash($submission->payload) !== $submission->sha256) {
            throw new RuntimeException('APPLICATION_SUBMISSION_INTEGRITY_FAILED');
        }
        $release = $this->releaseRecord($application);
        $campaign = BusinessCampaign::query()->where('business_application_id', $application->id)->first();
        $cause = null;
        $gates = array_fill_keys(['engine', 'authority', 'report'], 'RELEASE_CHECK_NOT_COMPLETED');
        $prerequisites = ['signatures_retained' => false, 'quote_current' => false, 'terms_current' => false];
        $listed = $release !== null && $campaign !== null;
        try {
            // Once listed, the raise stands on the checks its release passed: what changes after listing
            // (a newer monthly report, a repaid note) no longer gates a release that already happened.
            if ($listed) {
                $gates = array_fill_keys(['engine', 'authority', 'report'], null);
            } else {
                $this->accepted->withReleaseInput($application->business_id, $application->id, function (array $input) use ($release): void {
                    if ($release !== null && $this->json->encode($release->payload['binding']) !== $this->json->encode($this->binding($input))) {
                        throw new CommandRejection('STAFF_RELEASE_REQUIRED');
                    }
                }, function (string $gate) use (&$gates): void {
                    $gates[$gate] = null;
                });
            }
        } catch (CommandRejection $failure) {
            $cause = $failure->reason;
            $gate = match ($cause) {
                'REPORT_NOT_CURRENT' => 'report',
                'AUTHORITY_CHANGED', 'SIGNATURES_REQUIRED', 'TERMS_CHANGED', 'STAFF_RELEASE_REQUIRED' => 'authority',
                default => 'engine',
            };
            $gates[$gate] = $cause;
        } catch (IdentityViolation) {
            $cause = 'AUTHORITY_CHANGED';
            $gates['authority'] = $cause;
        }
        try {
            $prerequisites = $listed ? ['signatures_retained' => true, 'quote_current' => true, 'terms_current' => true]
                : $this->accepted->publicationPrerequisites($application->business_id, $application->id);
        } catch (IdentityViolation) {
            $gates['authority'] = 'AUTHORITY_CHANGED';
        }

        return ['application' => ['id' => $application->id, 'business_id' => $application->business_id, 'revision' => $application->revision,
            'title' => $application->draft['title'], 'draft' => $application->draft], 'review' => $submission?->payload['review'],
            'public_evidence' => $submission?->payload['public_evidence'], 'submitted_at' => $submission?->payload['submitted_at'],
            'fee_disclosure' => ['version' => self::FEE_VERSION, 'text' => 'The listing fee is waived for the MVP. You pay RWF 0 to publish.'],
            'cause' => $cause, 'gates' => $gates, 'prerequisites' => $prerequisites,
            'release' => $release === null ? null : $this->receipt($release->id, $release->payload, 'APPLICATION_RELEASED', (string) ($release->payload['binding']['principal'] ?? '0')),
            'listing' => $campaign === null ? null : ['id' => $campaign->id, 'receipt' => $this->receipt($campaign->id, $this->publications->find($campaign->id), 'LISTING_PUBLISHED')],
            'scheduled' => $campaign === null ? $this->scheduledFor($application->id) : null,
            'trail' => $this->trail($submission, $release, $campaign)];
    }

    /**
     * What happened to the application, newest first: its signed submission, the listing audit that
     * re-verified its evidence (REP-R04: a repeat issuer's new months are verified, its history carries
     * over), staff's release and its listing.
     *
     * @return list<array{id: string, at: string, actor: string, action: array{code: string, label: string, tone: string}, reason: string|null}>
     */
    private function trail(?BusinessApplicationSubmission $submission, ?BusinessApplicationRelease $release, ?BusinessCampaign $campaign): array
    {
        $at = fn (string $instant): string => CarbonImmutable::parse($instant)->utc()->toIso8601String();
        $names = DB::table('users')->whereIn('id', array_filter([$release?->actor_user_id, $campaign?->actor_user_id]))->pluck('name', 'id');
        $entries = [];
        if ($submission !== null) {
            $entries[] = ['id' => $submission->id, 'at' => $at((string) $submission->payload['submitted_at']), 'actor' => (string) ($submission->payload['public_evidence']['business']['name'] ?? ''),
                'action' => ['code' => 'application.submit', 'label' => 'Signed and submitted', 'tone' => 'blue'], 'reason' => null];
        }
        $reportId = $release?->payload['binding']['report']['id'] ?? null;
        $report = is_string($reportId) ? DB::table('audit_reports')->join('audit_report_publications', 'audit_report_publications.audit_report_id', '=', 'audit_reports.id')
            ->leftJoin('audit_report_seals', 'audit_report_seals.audit_report_id', '=', 'audit_reports.id')
            ->where('audit_reports.id', $reportId)->first(['audit_reports.kind', 'audit_report_publications.published_at', 'audit_report_seals.created_at as sealed_at']) : null;
        if ($report !== null && $report->published_at !== null) {
            // Dated when the report was sealed, as its label says. On UAT the simulated review is recorded at its
            // window's end, which may still be to come: the report was published before the release that bound it,
            // so it never reads later than that.
            $published = CarbonImmutable::parse((string) ($report->sealed_at ?? $report->published_at));
            $bound = $release === null ? CarbonImmutable::now('UTC') : CarbonImmutable::parse((string) $release->payload['recorded_at']);
            $entries[] = ['id' => (string) $reportId, 'at' => $at(($published->isAfter($bound) ? $bound : $published)->toIso8601String()), 'actor' => 'Audit Partner',
                'action' => ['code' => 'report.publish', 'label' => 'Evidence re-verified · '.str_replace('_', ' ', (string) $report->kind).' audit sealed', 'tone' => 'purple'],
                'reason' => 'Report RPT-'.strtoupper(substr((string) $reportId, -8)).' verified the newest months against the business\'s records; the verified history carries over (REP-R04).'];
        }
        if ($release !== null) {
            $entries[] = ['id' => $release->id, 'at' => $at((string) $release->payload['recorded_at']), 'actor' => (string) ($names[$release->actor_user_id] ?? 'Staff'),
                'action' => ['code' => 'application.release', 'label' => 'Approved · RWF '.number_format((int) ($release->payload['binding']['principal'] ?? 0)), 'tone' => 'green'],
                'reason' => ($release->payload['reason'] ?? '') === '' ? null : (string) $release->payload['reason']];
        }
        $listing = $campaign === null ? null : $this->publications->find($campaign->id);
        if ($campaign !== null && is_string($listing['recorded_at'] ?? null)) {
            $entries[] = ['id' => $campaign->id, 'at' => $at($listing['recorded_at']), 'actor' => (string) ($names[$campaign->actor_user_id] ?? 'Business'),
                'action' => ['code' => 'campaign.publish', 'label' => 'Published to investors', 'tone' => 'green'], 'reason' => null];
        }
        // Newest first; entries at the same instant keep the order they happened in.
        $indexed = array_map(null, array_keys($entries), $entries);
        usort($indexed, fn (array $first, array $second): int => [$second[1]['at'], $second[0]] <=> [$first[1]['at'], $first[0]]);

        return array_column($indexed, 1);
    }

    private function releaseRecord(BusinessApplication $application): ?BusinessApplicationRelease
    {
        $release = BusinessApplicationRelease::query()->where('business_application_id', $application->id)->first();
        if ($release !== null && ($this->hash($release->payload) !== $release->sha256 || $release->payload['release_id'] !== $release->id
            || $release->payload['business_id'] !== $application->business_id || $release->business_id !== $application->business_id
            || $release->payload['application_id'] !== $application->id || $release->payload['exposure_reservation_id'] !== $release->exposure_reservation_id
            || $release->payload['actor_user_id'] !== $release->actor_user_id)) {
            throw new RuntimeException('APPLICATION_RELEASE_INTEGRITY_FAILED');
        }

        return $release;
    }

    /** @param array<string, mixed> $input
     * @return array<string, mixed>
     */
    private function binding(array $input): array
    {
        return ['application' => $input['binding'], 'agreement_sha256' => $input['agreement_sha256'], 'report' => $input['report'],
            'reservation_id' => $input['reservation_id'], 'principal' => $input['principal']];
    }

    /** @param array<string, mixed> $payload */
    private function hash(array $payload): string
    {
        return hash('sha256', $this->json->encode($payload));
    }

    /** @param array<string, mixed> $payload
     * @return array<string, mixed>
     */
    private function receipt(string $id, array $payload, string $code, string $amount = '0'): array
    {
        return ['receipt_id' => $id, 'operation_id' => $payload['operation_id'], 'request_id' => $payload['request_id'], 'code' => $code, 'recorded_at' => $payload['recorded_at'],
            'amount' => ['currency' => 'RWF', 'amount' => $amount], 'units' => null, 'reference' => $id, 'revision' => 1,
            'policy_version' => 'engineering-2026-09-23.4', 'disclosure_version' => $payload['fee_disclosure_version'] ?? null];
    }
}
