<?php

declare(strict_types=1);

use App\Application\Evidence\GetStaffStatementAuditReadiness;
use App\Application\Evidence\RequestStatementReview;
use App\Models\AuditAssignment;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\AuditAssignmentFixture as Fixture;

use function Pest\Laravel\actingAs;

/*
 * Audit operations (Erastus, 3 Dec 2026): every audit in play on one board, by stage, each opening
 * its Business's own page where the audit decisions are taken.
 */

beforeEach(function (): void {
    $this->withoutVite();
    $this->freezeSecond();
    Notification::fake();
});

/**
 * @param  array<string, string>  $query
 * @return array<string, mixed>
 */
function auditBoard(User $user, array $query = []): array
{
    $props = [];
    actingAs($user)->get(route('staff.audits.index', $query))->assertOk()->assertInertia(function (Assert $page) use (&$props): Assert {
        $props = $page->toArray()['props'];

        return $page->component('admin/audits')->where('contract_version', 'staff-audit-operations-v1');
    });

    return $props;
}

it('puts a Flash audit no partner can take under Needs action, opening its Business', function (): void {
    $fixture = Fixture::make(0);
    $assignment = Fixture::request($fixture);

    $board = auditBoard($fixture['staff']);
    expect($board['rows'])->toBe([[
        'id' => $assignment->id, 'business' => $board['rows'][0]['business'], 'kind' => 'flash', 'purpose' => 'flash', 'period' => null, 'stage' => 'needs_partner',
        'auditor' => null, 'due_at' => now('UTC')->addDay()->format('Y-m-d\TH:i:s\Z'), 'accept_by' => null, 'cosign_by' => null,
        'late' => false, 'owes' => null, 'reminded_at' => null,
        'links' => ['workspace' => ['url' => '/admin/businesses/'.$fixture['business'], 'method' => 'get'], 'remind' => null],
    ]])->and($board['rows'][0]['business'])->not->toBe('')
        ->and(array_column($board['tabs'], 'count', 'key'))->toBe(['needs_action' => 1, 'flash' => 1, 'dispatching' => 1, 'fieldwork' => 0, 'cosign' => 0, 'sealed' => 0, 'all' => 1])
        ->and(array_column($board['stats'], 'value', 'key'))->toBe(['needs_action' => ['kind' => 'count', 'value' => 1], 'flash' => ['kind' => 'count', 'value' => 1],
            'dispatching' => ['kind' => 'count', 'value' => 1], 'cosign' => ['kind' => 'count', 'value' => 0]])
        ->and($board['links']['reports'])->toBe(['url' => '/admin/reports', 'method' => 'get'])
        ->and($board['nav']['audits'])->toBe(['url' => '/admin/audits', 'method' => 'get']);
    expect(auditBoard($fixture['staff'], ['tab' => 'fieldwork'])['rows'])->toBe([]);
});

it('follows a Flash audit from its offer into fieldwork, and flags it once its 24 hours run out', function (): void {
    $fixture = Fixture::make(1);
    $partner = $fixture['partners'][0];
    $assignment = Fixture::request($fixture);

    $offered = auditBoard($fixture['staff'], ['tab' => 'dispatching'])['rows'];
    expect($offered)->toHaveCount(1)->and($offered[0])->toMatchArray(['stage' => 'offered', 'auditor' => $partner['user']->name, 'late' => false])
        ->and($offered[0]['accept_by'])->toBeString();
    expect(auditBoard($fixture['staff'])['rows'])->toBe([]);

    Fixture::respond($partner['user'], $assignment);
    $fieldwork = auditBoard($fixture['staff'], ['tab' => 'fieldwork'])['rows'];
    expect($fieldwork)->toHaveCount(1)->and($fieldwork[0])->toMatchArray(['stage' => 'not_started', 'auditor' => $partner['user']->name, 'accept_by' => null, 'owes' => 'auditor']);

    $this->travel(25)->hours();
    $late = auditBoard($fixture['staff'])['rows'];
    expect($late)->toHaveCount(1)->and($late[0])->toMatchArray(['id' => $assignment->id, 'stage' => 'overdue', 'late' => true])
        ->and($late[0]['links']['remind'])->toBe(['url' => '/admin/reports/'.$assignment->id.'/remind', 'method' => 'post']);
});

it('times a statement review from its own acceptance, never from a monthly report window (QA #1174)', function (): void {
    // Mid-month, when the window for last month's monthly report has long closed.
    $this->travelTo(now()->addMonth()->startOfMonth()->addDays(17)->setTime(16, 40));
    $fixture = Fixture::make(1);
    Fixture::statements($fixture);
    $partner = $fixture['partners'][0];
    $readiness = app(GetStaffStatementAuditReadiness::class)->handle($fixture['staff']->id, $fixture['business']);
    $requested = app(RequestStatementReview::class)->handle($fixture['staff']->id, $fixture['business'], [
        'expected_business_revision' => $readiness['business_revision'], 'expected_mandate_version' => $readiness['mandate_version'],
        'expected_evidence_revision' => $readiness['evidence_revision'], 'transcription_id' => $readiness['transcription']['id'] ?? '',
        'transcription_sha256' => $readiness['transcription']['sha256'] ?? '', 'readiness_sha256' => $readiness['readiness_sha256'],
    ], 'Factual review of the uploaded statements.', (string) Str::uuid());
    $assignment = AuditAssignment::query()->whereKey($requested['data']['assignment_id'])->firstOrFail();

    $offered = auditBoard($fixture['staff'], ['tab' => 'dispatching'])['rows'];
    expect($offered)->toHaveCount(1)->and($offered[0])->toMatchArray(['id' => $assignment->id, 'purpose' => 'statement_review', 'period' => null,
        'stage' => 'offered', 'due_at' => null, 'late' => false]);

    Fixture::respond($partner['user'], $assignment);
    $dueAt = now('UTC')->addHours(48)->format('Y-m-d\TH:i:s\Z');
    $fieldwork = auditBoard($fixture['staff'], ['tab' => 'fieldwork'])['rows'];
    expect($fieldwork)->toHaveCount(1)->and($fieldwork[0])->toMatchArray(['id' => $assignment->id, 'stage' => 'not_started', 'late' => false])
        ->and(CarbonImmutable::parse($fieldwork[0]['due_at'])->utc()->format('Y-m-d\TH:i:s\Z'))->toBe($dueAt);

    $this->travel(49)->hours();
    expect(auditBoard($fixture['staff'])['rows'][0])->toMatchArray(['id' => $assignment->id, 'stage' => 'overdue', 'late' => true]);
});

it('closes a statement review on the board once its partner verifies the statements (QA #1183)', function (): void {
    $fixture = Fixture::make(1);
    $sources = Fixture::statements($fixture);
    $partner = $fixture['partners'][0];
    $readiness = app(GetStaffStatementAuditReadiness::class)->handle($fixture['staff']->id, $fixture['business']);
    $requested = app(RequestStatementReview::class)->handle($fixture['staff']->id, $fixture['business'], [
        'expected_business_revision' => $readiness['business_revision'], 'expected_mandate_version' => $readiness['mandate_version'],
        'expected_evidence_revision' => $readiness['evidence_revision'], 'transcription_id' => $readiness['transcription']['id'] ?? '',
        'transcription_sha256' => $readiness['transcription']['sha256'] ?? '', 'readiness_sha256' => $readiness['readiness_sha256'],
    ], 'Factual review of the uploaded statements.', (string) Str::uuid());
    $assignment = AuditAssignment::query()->whereKey($requested['data']['assignment_id'])->firstOrFail();
    Fixture::respond($partner['user'], $assignment);
    expect(auditBoard($fixture['staff'], ['tab' => 'all'])['rows'][0])->toMatchArray(['id' => $assignment->id, 'stage' => 'not_started', 'owes' => 'auditor']);

    $this->travel(2)->hours();
    Fixture::verifyStatements($fixture, $assignment->refresh(), $sources['transcription_id']);

    $row = auditBoard($fixture['staff'], ['tab' => 'all'])['rows'][0];
    expect($row)->toMatchArray(['id' => $assignment->id, 'purpose' => 'statement_review', 'stage' => 'published', 'late' => false, 'owes' => null])
        ->and($row['links']['remind'])->toBeNull()->and($row['due_at'])->not->toBeNull();
    $this->travel(3)->days();
    expect(auditBoard($fixture['staff'], ['tab' => 'all'])['rows'][0])->toMatchArray(['id' => $assignment->id, 'stage' => 'published', 'late' => false]);
});

it('keeps the board to staff, and shows every audit under All', function (): void {
    $fixture = Fixture::make(0);
    Fixture::request($fixture);

    expect(auditBoard($fixture['staff'], ['tab' => 'all'])['rows'])->toHaveCount(1);
    $this->actingAs($fixture['staff'])->get(route('staff.audits.index', ['tab' => 'nope']))->assertSessionHasErrors('tab');
    $this->actingAs(User::factory()->withTwoFactor()->create())->get(route('staff.audits.index'))->assertForbidden();
    auth()->logout();
    $this->get(route('staff.audits.index'))->assertRedirect(route('login'));
});
