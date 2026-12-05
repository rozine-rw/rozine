<?php

declare(strict_types=1);

use App\Application\Auditor\ResolveAuditAssignment;
use App\Application\Evidence\GetStaffStatementAuditReadiness;
use App\Application\Evidence\IngestStatement;
use App\Application\Evidence\RecordStatementTranscription;
use App\Application\Evidence\RequestStatementReview;
use App\Application\Evidence\RequestStatementReviewAutomatically;
use App\Domain\Auditor\AuditEngagementState;
use App\Models\AuditAssignment;
use App\Models\AuditAssignmentVersion;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Sanctum\Sanctum;
use Tests\Support\AuditAssignmentFixture as Fixture;
use Tests\Support\StatementFixture;

use function Pest\Laravel\getJson;
use function Pest\Laravel\postJson;

/**
 * Saving statement figures asks an Audit Partner to verify them without staff pressing the button
 * (Erastus, 5 Dec 2026). The staff request stays as the fallback.
 */
beforeEach(function (): void {
    $this->freezeSecond();
});

/**
 * Uploads a statement and saves its figures over the API, exactly as the Business app does.
 *
 * @param  array<string, mixed>  $fixture
 * @return array<string, mixed>
 */
function saveFiguresOverApi(array $fixture): array
{
    $owner = $fixture['authority']['users'][0];
    $business = $fixture['business'];
    $document = app(IngestStatement::class)->handle($owner->id, 1, $business, 0, 'momo.csv', StatementFixture::csv(), (string) Str::uuid())['data']['document_id'];
    Sanctum::actingAs($owner, ['business:read', 'business:command']);
    $draft = getJson("/api/v1/business/{$business}/statements/transcription-draft")->assertOk()->json('data');

    return postJson($draft['save']['url'], [...StatementFixture::transcription($document), 'request_id' => (string) Str::uuid(),
        'identity_context_revision' => 1, 'business_id' => $draft['business_id'],
        'expected_business_revision' => $draft['business_revision'], 'expected_mandate_version' => $draft['mandate_version'],
        'expected_evidence_revision' => $draft['evidence']['evidence_revision'], 'expected_transcription_id' => null,
        'expected_transcription_sha256' => null, 'source_binding' => $draft['evidence'], 'reviewed_against_originals' => true])->assertOk()->json();
}

function statementReviews(string $businessId): int
{
    return AuditAssignment::query()->where('business_id', $businessId)->get()
        ->filter(fn (AuditAssignment $record): bool => AuditEngagementState::purpose($record->state) === AuditEngagementState::PURPOSE_STATEMENT_REVIEW)->count();
}

it('requests the statement review as soon as the business saves its figures', function (): void {
    $fixture = Fixture::make(1);
    $partner = $fixture['partners'][0];

    expect(saveFiguresOverApi($fixture)['code'])->toBe('STATEMENT_RECONCILED_UNVERIFIED');

    $assignment = AuditAssignment::query()->where('business_id', $fixture['business'])->sole();
    $version = AuditAssignmentVersion::query()->where('assignment_id', $assignment->id)->sole();
    expect($assignment->state)->toMatchArray(['kind' => 'routine', 'purpose' => 'statement_review', 'status' => 'offered', 'party_id' => $partner['party']->id])
        ->and($version->command)->toBe('audit.statement_review.request')->and($version->actor_user_id)->toBeNull()
        ->and($version->reason)->toBe('Requested automatically: the business saved statement figures.');

    $readiness = app(GetStaffStatementAuditReadiness::class)->handle($fixture['staff']->id, $fixture['business']);
    expect($readiness['reasons'])->toBe([['code' => 'AUDIT_STATEMENT_REVIEW_OPEN', 'field' => 'assignment']])
        ->and($readiness['allowed_actions'])->toBe([]);

    // The staff button still works as the fallback and lands on the same review.
    $binding = ['expected_business_revision' => $readiness['business_revision'], 'expected_mandate_version' => $readiness['mandate_version'],
        'expected_evidence_revision' => $readiness['evidence_revision'], 'transcription_id' => $readiness['transcription']['id'],
        'transcription_sha256' => $readiness['transcription']['sha256'], 'readiness_sha256' => $readiness['readiness_sha256']];
    expect(app(RequestStatementReview::class)->handle($fixture['staff']->id, $fixture['business'], $binding, 'Manual fallback.', (string) Str::uuid()))
        ->toMatchArray(['code' => 'AUDIT_ASSIGNMENT_RESUMED', 'data' => ['assignment_id' => $assignment->id]]);

    // Staff see the save and Rozine's own request, with its reason, on the business's activity (#968).
    test()->actingAs($fixture['staff'])->get(route('staff.businesses.index', ['business' => $fixture['business']]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('party.history', function (Collection $history): bool {
            $request = $history->firstWhere('action.code', 'audit.request');

            return $history->contains(fn (array $entry): bool => $entry['action']['label'] === 'Figures saved · Statement figures')
                && $request['action']['label'] === 'Audit requested · Statement review' && $request['actor'] === 'Rozine'
                && $request['reason'] === 'Requested automatically: the business saved statement figures.';
        }));
    // Audit operations names it a statement review, with no routine month beside it (#968).
    test()->actingAs($fixture['staff'])->get(route('staff.audits.index', ['tab' => 'all']))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('rows.0.purpose', 'statement_review')->where('rows.0.period', null)
            ->where('rows.0.stage', 'offered'));
});

it('sends figures saved earlier or while another audit was open on the scheduled sweep, once', function (): void {
    // No partner covers the district, so each audit waits on Audit Operations.
    $fixture = Fixture::make(0);
    $flash = Fixture::request($fixture);
    Fixture::statements($fixture);

    expect(app(RequestStatementReviewAutomatically::class)->handle($fixture['business']))->toBeNull()
        ->and(Artisan::call('audits:request-statement-reviews'))->toBe(0)->and(Artisan::output())->toContain('Requested 0 statement reviews.');

    app(ResolveAuditAssignment::class)->handle($fixture['staff']->id, $flash->id, $flash->refresh()->revision, 'withdraw', 'Business closed for the holiday.', (string) Str::uuid());
    expect(Artisan::call('audits:request-statement-reviews'))->toBe(0)->and(Artisan::output())->toContain('Requested 1 statement reviews.')
        ->and(statementReviews($fixture['business']))->toBe(1)
        ->and(Artisan::call('audits:request-statement-reviews'))->toBe(0)->and(Artisan::output())->toContain('Requested 0 statement reviews.')
        ->and(statementReviews($fixture['business']))->toBe(1);
});

it('does not send a review staff withdrew again until the figures are saved again', function (): void {
    // No partner covers the district, so the automatic review waits on Audit Operations.
    $fixture = Fixture::make(0);
    saveFiguresOverApi($fixture);
    $review = AuditAssignment::query()->where('business_id', $fixture['business'])->sole();
    expect($review->status)->toBe('operations');

    app(ResolveAuditAssignment::class)->handle($fixture['staff']->id, $review->id, $review->revision, 'withdraw', 'Business asked to wait.', (string) Str::uuid());
    expect($review->refresh()->status)->toBe('withdrawn')
        ->and(app(RequestStatementReviewAutomatically::class)->sweep())->toBe(0)
        ->and(app(RequestStatementReviewAutomatically::class)->handle($fixture['business']))->toBeNull()
        ->and(statementReviews($fixture['business']))->toBe(1);

    $this->travel(1)->minutes();
    $owner = $fixture['authority']['users'][0];
    $document = app(IngestStatement::class)->handle($owner->id, 1, $fixture['business'], 2, 'amended.csv', StatementFixture::csv('300'), (string) Str::uuid())['data']['document_id'];
    $input = StatementFixture::transcription($document);
    app(RecordStatementTranscription::class)->handle($owner->id, 1, $fixture['business'], 3, $input['rails'], $input['months'], $input['statements'],
        StatementFixture::reviewed($owner->id, $fixture['business']), (string) Str::uuid());
    expect(app(RequestStatementReviewAutomatically::class)->sweep())->toBe(1)->and(statementReviews($fixture['business']))->toBe(2);
});

it('requests nothing before any figures are saved and never fails the save', function (): void {
    $fixture = Fixture::make(1);
    app(IngestStatement::class)->handle($fixture['authority']['users'][0]->id, 1, $fixture['business'], 0, 'momo.csv', StatementFixture::csv(), (string) Str::uuid());
    $log = Log::spy();

    expect(app(RequestStatementReviewAutomatically::class)->handle($fixture['business']))->toBeNull()
        ->and(app(RequestStatementReviewAutomatically::class)->handle(strtolower((string) Str::ulid())))->toBeNull()
        ->and(app(RequestStatementReviewAutomatically::class)->sweep())->toBe(0)
        ->and(AuditAssignment::query()->count())->toBe(0);
    $log->shouldHaveReceived('warning', ['STATEMENT_REVIEW_AUTO_REQUEST_SKIPPED', Mockery::on(fn (array $context): bool => $context['code'] === 'BUSINESS_NOT_FOUND')]);
});
