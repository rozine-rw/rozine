<?php

declare(strict_types=1);

use App\Application\Auditor\DeclareAuditorIndependence;
use App\Application\Auditor\GetAuditAssignment;
use App\Application\Auditor\ListAuditorDeclarations;
use App\Application\Auditor\RespondToAuditAssignment;
use App\Application\Auditor\RuleAuditorIndependence;
use App\Domain\Operations\CommandRejection;
use App\Models\AuditAssignment;
use App\Models\AuditorIndependenceReview;
use App\Models\AuditorIndependenceRuling;
use App\Models\AuditorIndependenceVersion;
use App\Models\BusinessProfile;
use App\Models\CommandOperation;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Tests\Support\AuditAssignmentFixture as Fixture;
use Tests\Support\AuditorIndependenceFixture as Independence;
use Tests\Support\BusinessAuthorityFixture;

beforeEach(function (): void {
    $this->freezeTime();
});

/**
 * Accept with the partner's own declaration, or with their "nothing has changed".
 *
 * @param  array<string, mixed>|null  $independence
 * @return array<string, mixed>
 */
function acceptWith(AuditAssignment $assignment, int $userId, ?array $independence): array
{
    return app(RespondToAuditAssignment::class)->handle($userId, 1, $assignment->id, $assignment->revision, 'accept', null, '', (string) Str::uuid(), null, $independence);
}

it('asks a partner new to the Business to declare before accepting and keeps the declaration encrypted with its version', function (): void {
    $fixture = Fixture::make(1, declared: false);
    $assignment = Fixture::request($fixture);
    $partner = $fixture['partners'][0];
    $view = app(GetAuditAssignment::class)->handle($partner['user']->id, 1, $assignment->id);
    expect($view['independence'] ?? null)->toBe(['step' => 'declare', 'answers' => null, 'declared_at' => null, 'changed' => false])
        ->and(acceptWith($assignment, $partner['user']->id, null)['code'])->toBe('AUDITOR_INDEPENDENCE_DECLARATION_REQUIRED')
        ->and(acceptWith($assignment, $partner['user']->id, ['confirmed' => true])['code'])->toBe('AUDITOR_INDEPENDENCE_DECLARATION_REQUIRED')
        // A declaration that names a tie to the Business cannot accept the job it was made on.
        ->and(acceptWith($assignment, $partner['user']->id, ['answers' => [...Independence::answers(), 'role_tie' => true], 'note' => 'I sit on their board.'])['code'])->toBe('AUDITOR_CONFLICT')
        ->and($assignment->refresh()->status)->toBe('offered')
        ->and(AuditorIndependenceReview::query()->count())->toBe(0);

    $result = acceptWith($assignment, $partner['user']->id, ['answers' => Independence::answers(), 'note' => 'No ties at all.']);
    $review = AuditorIndependenceReview::query()->firstOrFail();
    $version = AuditorIndependenceVersion::query()->firstOrFail();
    expect($result['code'])->toBe('ASSIGNMENT_ACCEPTED')->and($assignment->refresh()->status)->toBe('accepted')
        ->and($review->revision)->toBe(1)->and($review->party_id)->toBe($partner['party']->id)
        ->and($version->snapshot['source'] ?? null)->toBe('partner')->and($version->snapshot['kind'] ?? null)->toBe('declared')
        ->and($version->reason)->toBe('No ties at all.')->and($version->actor_user_id)->toBe($partner['user']->id)
        ->and($review->getRawOriginal('state'))->not->toContain('financial_interest')
        ->and($version->getRawOriginal('reason'))->not->toContain('No ties');
});

it('lets a partner who already declared at the Business confirm nothing has changed in one tick', function (): void {
    $fixture = Fixture::make(1, declared: false);
    $partner = $fixture['partners'][0];
    Independence::declare($fixture['business'], $partner['party']->id, userId: $partner['user']->id);
    $assignment = Fixture::request($fixture);
    $view = app(GetAuditAssignment::class)->handle($partner['user']->id, 1, $assignment->id);
    expect($view['independence']['step'] ?? null)->toBe('confirm')->and($view['independence']['answers'] ?? null)->toBe(Independence::answers())
        ->and(acceptWith($assignment, $partner['user']->id, ['confirmed' => true])['code'])->toBe('ASSIGNMENT_ACCEPTED')
        ->and(AuditorIndependenceReview::query()->firstOrFail()->revision)->toBe(2)
        ->and(AuditorIndependenceVersion::query()->where('revision', 2)->firstOrFail()->snapshot['kind'] ?? null)->toBe('confirmed');
});

it('asks for a fresh declaration once the Business changes its directors or owners', function (): void {
    $fixture = Fixture::make(1, declared: false);
    $partner = $fixture['partners'][0];
    Independence::declare($fixture['business'], $partner['party']->id, userId: $partner['user']->id);
    $before = BusinessProfile::query()->whereKey($fixture['business'])->value('mandate_version');
    $authority = $fixture['authority'];
    $authority['profile']['name'] = 'Renamed owner trading name';
    BusinessAuthorityFixture::configure($authority, 1);
    expect(BusinessProfile::query()->whereKey($fixture['business'])->value('mandate_version'))->toBeGreaterThan($before);

    $assignment = Fixture::request($fixture);
    $view = app(GetAuditAssignment::class)->handle($partner['user']->id, 1, $assignment->id);
    expect($view['independence'] ?? null)->toBe(['step' => 'declare', 'answers' => null, 'declared_at' => null, 'changed' => true])
        ->and(acceptWith($assignment, $partner['user']->id, ['confirmed' => true])['code'])->toBe('AUDITOR_INDEPENDENCE_DECLARATION_REQUIRED')
        ->and(acceptWith($assignment, $partner['user']->id, ['answers' => Independence::answers()])['code'])->toBe('ASSIGNMENT_ACCEPTED');
});

it('records a conflict declared on an offer and moves dispatch on to the next partner', function (): void {
    $fixture = Fixture::make(2, declared: false);
    $assignment = Fixture::request($fixture);
    $first = Fixture::recipient($fixture, $assignment);
    Fixture::respond($first['user'], $assignment, 'conflict', 'My cousin keeps their books.', 'family_or_business');
    $assignment->refresh();
    $declaration = app(ListAuditorDeclarations::class)->own($first['user']->id, 1)[0];
    expect($assignment->party_id)->not->toBe($first['party']->id)->and($assignment->status)->toBe('offered')
        ->and($declaration['conflict'])->toBeTrue()->and($declaration['answers']['family_or_business'])->toBeTrue()
        ->and($declaration['versions'][0]['kind'])->toBe('conflict');
});

it('lets a partner update a declaration at any time, keeping every version, but not declare a conflict while they hold a job there', function (): void {
    $fixture = Fixture::make(1, declared: false);
    $assignment = Fixture::request($fixture);
    $partner = $fixture['partners'][0];
    $declare = app(DeclareAuditorIndependence::class);
    expect($declare->handle($partner['user']->id, 1, $fixture['business'], 1, Independence::answers(), '', (string) Str::uuid()))
        ->toBe(['status' => 'rejected', 'code' => 'AUDITOR_INDEPENDENCE_NOT_FOUND']);
    Fixture::respond($partner['user'], $assignment);
    $conflict = [...Independence::answers(), 'other' => true];
    expect($declare->handle($partner['user']->id, 1, $fixture['business'], 1, $conflict, 'I just bought shares.', (string) Str::uuid())['code'])->toBe('AUDITOR_INDEPENDENCE_OPEN_JOB')
        ->and($declare->handle($partner['user']->id, 1, $fixture['business'], 3, Independence::answers(), '', (string) Str::uuid())['code'])->toBe('VERSION_CONFLICT');

    $request = (string) Str::uuid();
    $updated = $declare->handle($partner['user']->id, 1, $fixture['business'], 1, Independence::answers(), 'Checked again.', $request);
    expect($updated['status'])->toBe('completed')
        ->and($declare->handle($partner['user']->id, 1, $fixture['business'], 1, Independence::answers(), 'Checked again.', $request)['operation_id'])->toBe($updated['operation_id'])
        ->and(AuditorIndependenceVersion::query()->count())->toBe(2)
        ->and(CommandOperation::query()->where('command', 'audit.independence.declare')->count())->toBe(3);

    AuditAssignment::query()->whereKey($assignment->id)->update(['status' => 'completed', 'completed_at' => now()]);
    expect($declare->handle($partner['user']->id, 1, $fixture['business'], 2, $conflict, 'I just bought shares.', (string) Str::uuid())['status'])->toBe('completed');
    $rows = app(ListAuditorDeclarations::class)->own($partner['user']->id, 1);
    expect($rows)->toHaveCount(1)->and($rows[0]['conflict'])->toBeTrue()->and($rows[0]['versions'])->toHaveCount(3)
        ->and(array_column($rows[0]['versions'], 'revision'))->toBe([3, 2, 1]);
});

it('lets compliance block a partner at a Business, taking their job to the next partner, and lift the block', function (): void {
    $fixture = Fixture::make(2, declared: false);
    $assignment = Fixture::request($fixture);
    $holder = Fixture::recipient($fixture, $assignment);
    Fixture::respond($holder['user'], $assignment);
    $rule = app(RuleAuditorIndependence::class);
    expect($rule->handle($fixture['staff']->id, $fixture['business'], $holder['party']->id, 'unblock', 'Nothing to lift.', (string) Str::uuid())['code'])->toBe('AUDITOR_NOT_BLOCKED')
        ->and($rule->handle($fixture['staff']->id, $fixture['business'], $holder['party']->id, 'block', 'Holds shares through a relative.', (string) Str::uuid())['code'])->toBe('AUDITOR_INDEPENDENCE_RULED');
    $assignment->refresh();
    $declarations = app(ListAuditorDeclarations::class)->partner($fixture['staff']->id, $holder['party']->id);
    expect($assignment->party_id)->not->toBe($holder['party']->id)
        ->and($declarations[0]['blocked'])->toBeTrue()->and($declarations[0]['rulings'][0])->toMatchArray(['kind' => 'block', 'reason' => 'Holds shares through a relative.']);

    expect($rule->handle($fixture['staff']->id, $fixture['business'], $holder['party']->id, 'unblock', 'Shares sold.', (string) Str::uuid())['code'])->toBe('AUDITOR_INDEPENDENCE_RULED')
        ->and(app(ListAuditorDeclarations::class)->partner($fixture['staff']->id, $holder['party']->id)[0]['blocked'])->toBeFalse();
});

it('flags a false declaration on the partner record and keeps them out of the Business', function (): void {
    $fixture = Fixture::make(2, declared: false);
    $partner = $fixture['partners'][0];
    $rule = app(RuleAuditorIndependence::class);
    expect($rule->handle($fixture['staff']->id, $fixture['business'], $partner['party']->id, 'false_declaration', 'Undisclosed directorship.', (string) Str::uuid())['code'])
        ->toBe('AUDITOR_INDEPENDENCE_NOT_FOUND');
    Independence::declare($fixture['business'], $partner['party']->id, userId: $partner['user']->id);
    expect($rule->handle($fixture['staff']->id, $fixture['business'], $partner['party']->id, 'false_declaration', 'Undisclosed directorship.', (string) Str::uuid())['code'])
        ->toBe('AUDITOR_INDEPENDENCE_RULED');
    $row = app(ListAuditorDeclarations::class)->partner($fixture['staff']->id, $partner['party']->id)[0];
    expect($row['flagged'])->toBeTrue()->and($row['blocked'])->toBeTrue()
        ->and(Fixture::request($fixture)->party_id)->not->toBe($partner['party']->id);
});

it('refuses a ruling of an unknown kind or on a partner who is not a candidate', function (): void {
    $fixture = Fixture::make(1);
    $rule = app(RuleAuditorIndependence::class);
    expect(fn () => $rule->handle($fixture['staff']->id, $fixture['business'], $fixture['partners'][0]['party']->id, 'warn', 'Not a ruling.', (string) Str::uuid()))
        ->toThrow(CommandRejection::class, 'AUDITOR_RULING_INVALID')
        ->and($rule->handle($fixture['staff']->id, $fixture['business'], (string) Str::ulid(), 'block', 'Unknown partner.', (string) Str::uuid())['code'])
        ->toBe('AUDITOR_NOT_FOUND');
});

it('lets only staff who verify partners rule on or read declarations', function (): void {
    $fixture = Fixture::make(1, declared: false);
    $partner = $fixture['partners'][0];
    $outsider = User::factory()->create();
    expect(fn () => app(RuleAuditorIndependence::class)->handle($outsider->id, $fixture['business'], $partner['party']->id, 'block', 'No access.', (string) Str::uuid()))
        ->toThrow(Exception::class)
        ->and(fn () => app(ListAuditorDeclarations::class)->partner($outsider->id, $partner['party']->id))->toThrow(Exception::class)
        ->and(AuditorIndependenceRuling::query()->count())->toBe(0);
});

it('saves a profile update over the web and shows staff every version with block, lift and flag', function (): void {
    $this->withoutVite();
    $fixture = Fixture::make(1, declared: false);
    $partner = $fixture['partners'][0];
    $assignment = Fixture::request($fixture);
    Fixture::respond($partner['user'], $assignment);
    AuditAssignment::query()->whereKey($assignment->id)->update(['status' => 'completed', 'completed_at' => now()]);

    $this->actingAs($partner['user'])->get(route('auditor.profile'))->assertOk()
        ->assertInertia(fn ($page) => $page->where('independence.0.business_id', $fixture['business'])->where('independence.0.revision', 1)
            ->where('independence.0.update.url', '/auditor/independence/'.$fixture['business']));
    $this->post('/auditor/independence/'.$fixture['business'], ['expected_revision' => 9, 'request_id' => (string) Str::uuid(), 'answers' => Independence::answers()])
        ->assertSessionHasErrors('independence');
    $this->post('/auditor/independence/'.$fixture['business'], ['expected_revision' => 1, 'request_id' => (string) Str::uuid(),
        'answers' => [...Independence::answers(), 'role_tie' => true], 'note' => 'Joined their board.'])
        ->assertRedirect(route('auditor.profile', ['section' => 'independence']));

    $this->actingAs($fixture['staff'])->get(route('staff.auditors.show', ['auditor' => $partner['party']->id]))->assertOk()
        ->assertInertia(fn ($page) => $page->where('party.independence.0.conflict', true)->where('party.independence.0.versions.0.note', 'Joined their board.')
            ->where('party.independence.0.rule.url', '/admin/auditors/'.$partner['party']->id.'/independence/'.$fixture['business']));
    $this->post('/admin/auditors/'.$partner['party']->id.'/independence/'.$fixture['business'], ['kind' => 'false_declaration', 'reason' => 'Board seat hidden earlier.', 'request_id' => (string) Str::uuid()])
        ->assertRedirect(route('staff.auditors.show', ['auditor' => $partner['party']->id]));
    $this->post('/admin/auditors/'.$partner['party']->id.'/independence/'.$fixture['business'], ['kind' => 'remove', 'reason' => 'x', 'request_id' => (string) Str::uuid()])
        ->assertSessionHasErrors('kind');
    // A ruling on someone who is not a partner there is refused in plain words.
    $this->post('/admin/auditors/'.strtolower((string) Str::ulid()).'/independence/'.$fixture['business'], ['kind' => 'block', 'reason' => 'Unknown partner.', 'request_id' => (string) Str::uuid()])
        ->assertSessionHasErrors(['independence' => 'This partner was not found.']);
    expect(AuditorIndependenceRuling::query()->sole()->kind)->toBe('false_declaration');
});

it('enforces immutable declaration and ruling history and one current declaration per pair', function (): void {
    $history = AuditorIndependenceVersion::factory()->create();
    expect(fn () => DB::transaction(fn () => $history->forceFill(['actor_user_id' => 42])->save()))->toThrow(QueryException::class, 'immutable');
    expect(fn () => DB::transaction(fn () => $history->delete()))->toThrow(QueryException::class, 'immutable');
    expect(fn () => DB::transaction(fn () => AuditorIndependenceReview::factory()->create(['revision' => 0])))->toThrow(QueryException::class, 'independence_review_revision');
    expect(fn () => DB::transaction(fn () => AuditorIndependenceVersion::factory()->create(['revision' => 0])))->toThrow(QueryException::class, 'independence_version_revision');
    expect(fn () => DB::transaction(fn () => AuditorIndependenceReview::factory()->create([
        'business_id' => $history->snapshot['business_id'], 'party_id' => $history->snapshot['party_id'],
    ])))->toThrow(QueryException::class);
    $ruling = AuditorIndependenceRuling::factory()->create();
    expect(fn () => DB::transaction(fn () => $ruling->forceFill(['reason' => 'Changed.'])->save()))->toThrow(QueryException::class, 'immutable')
        ->and(fn () => DB::transaction(fn () => $ruling->delete()))->toThrow(QueryException::class, 'immutable')
        ->and(fn () => DB::transaction(fn () => AuditorIndependenceRuling::factory()->create(['kind' => 'pardon'])))->toThrow(QueryException::class)
        ->and($ruling->getRawOriginal('reason'))->not->toContain('Synthetic');
});

it('rolls back the acceptance and its receipt if the declaration history cannot be stored', function (): void {
    $fixture = Fixture::make(1, declared: false);
    $assignment = Fixture::request($fixture);
    $count = CommandOperation::query()->count();
    $event = 'eloquent.creating: '.AuditorIndependenceVersion::class;
    Event::listen($event, fn () => throw new RuntimeException('Synthetic independence failure'));
    try {
        expect(fn () => Fixture::respond($fixture['partners'][0]['user'], $assignment))->toThrow(RuntimeException::class, 'Synthetic independence failure');
    } finally {
        Event::forget($event);
    }
    expect($assignment->refresh()->status)->toBe('offered');
    $this->assertDatabaseCount('auditor_independence_reviews', 0);
    $this->assertDatabaseCount('command_operations', $count);
});

it('reverses and reapplies the isolated independence history schema', function (): void {
    $rulings = require database_path('migrations/2026_12_04_093000_create_auditor_independence_rulings.php');
    $migration = require database_path('migrations/2026_09_24_110246_create_auditor_independence_reviews_and_history.php');
    $rulings->down();
    $migration->down();
    expect(Schema::hasTable('auditor_independence_reviews'))->toBeFalse()->and(Schema::hasTable('auditor_independence_rulings'))->toBeFalse();
    $migration->up();
    $rulings->up();
    expect(Schema::hasTable('auditor_independence_versions'))->toBeTrue()
        ->and(AuditorIndependenceVersion::factory()->create()->snapshot['revision'])->toBe(1)
        ->and(AuditorIndependenceRuling::factory()->create()->kind)->toBe('block');
});
