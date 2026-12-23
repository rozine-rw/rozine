<?php

declare(strict_types=1);

use App\Application\Auditor\SetAuditorAvailability;
use App\Application\Operations\Contracts\OverdueAudits;
use App\Domain\Auditor\AuditEngagementState;
use App\Domain\Operations\CommandRejection;
use App\Models\AuditAssignment;
use App\Models\AuditAssignmentVersion;
use App\Models\AuditReport;
use App\Models\AuditReportVersion;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Sanctum\Sanctum;
use Tests\Support\AuditAssignmentFixture as Fixture;
use Tests\Support\AuditSealingFixture;
use Tests\Support\BusinessAuthorityFixture;
use Tests\Support\StaffFixture;

beforeEach(function (): void {
    $this->withoutVite();
    $this->freezeSecond();
});

/** @return array{request_id: string, reason: string} */
function flashAuditRequest(string $reason = 'Unusual movement on the revenue account.'): array
{
    return ['request_id' => (string) Str::uuid(), 'reason' => $reason];
}

/**
 * @param  list<string>  $reasons
 * @return array<string, mixed>
 */
function noStatementReview(array $reasons): array
{
    return ['verified' => false, 'coverage' => ['declared_month_count' => 0, 'first_month' => null, 'last_month' => null], 'reasons' => $reasons, 'request' => null];
}

it('requests a Flash audit from a Business with none open and then shows it offered', function (): void {
    $fixture = Fixture::make(1);
    $id = $fixture['business'];
    $page = route('staff.businesses.show', ['business' => $id]);
    $url = '/admin/businesses/'.$id.'/flash-audit';
    $partner = $fixture['partners'][0];
    // Counts and the partners who can take it, never the whole network (Erastus, 4 Dec 2026).
    $partners = ['total' => 1, 'can_take' => 1, 'cannot_take' => 0, 'reasons' => [],
        'items' => [['party_id' => $partner['party']->id, 'name' => $partner['user']->name, 'declared' => true, 'blockers' => []]],
        'matched' => 1, 'search' => '', 'reason' => null];

    $this->actingAs($fixture['staff'])->get($page)->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('party.audit', ['engagement' => null, 'closed' => false,
            'request_flash' => ['url' => $url, 'method' => 'post'], 'redispatch' => null, 'close' => null, 'withdraw' => null, 'remedy' => null, 'partners' => $partners,
            'statement_review' => noStatementReview(['STATEMENT_ORIGINAL_REQUIRED']), 'declaration' => null, 'visit' => null, 'past_visits' => [], 'red_flag' => false]));

    $this->from($page)->post($url, flashAuditRequest(''))->assertSessionHasErrors(['reason' => 'Say why, in plain text.']);
    $this->assertDatabaseCount('audit_assignments', 0);

    $body = flashAuditRequest();
    $this->post($url, $body)->assertRedirect($page);
    $assignment = AuditAssignment::query()->sole();
    $version = AuditAssignmentVersion::query()->where('assignment_id', $assignment->id)->sole();
    expect($assignment->business_id)->toBe($id)->and($assignment->state['kind'])->toBe('flash')->and($assignment->status)->toBe('offered')
        ->and($assignment->state['complete_by'])->toBe(now('UTC')->addDay()->format('Y-m-d\TH:i:s\Z'))
        ->and($version->command)->toBe('audit.assignment.request')->and($version->actor_user_id)->toBe($fixture['staff']->id);

    $this->get($page)->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.engagement', ['id' => $assignment->id,
        'kind' => 'flash', 'status' => 'offered', 'revision' => 1, 'attempt' => null, 'operations_reason' => null,
        'due_at' => now('UTC')->addDay()->format('Y-m-d\TH:i:s\Z'), 'overdue' => false,
        // Staff see who it is offered to and until when (Erastus, 3 Dec 2026).
        'requested_at' => now('UTC')->format('Y-m-d\TH:i:s\Z'), 'partner' => $partner['user']->name, 'offered_at' => now('UTC')->format('Y-m-d\TH:i:s\Z'),
        'accept_by' => now('UTC')->addHour()->format('Y-m-d\TH:i:s\Z'), 'accepted_at' => null, 'tried' => 1])->where('party.audit.closed', false)
        ->where('party.audit.request_flash', null)->where('party.audit.partners', $partners)
        ->where('party.audit.statement_review', noStatementReview(['STATEMENT_ORIGINAL_REQUIRED', 'AUDIT_ENGAGEMENT_OPEN']))
        // The offered partner's own declaration shows on the audit, with every version.
        ->where('party.audit.declaration.business_id', $id)->where('party.audit.declaration.conflict', false)
        ->where('party.audit.declaration.versions.0.source', 'partner')->where('party.audit.visit', null));

    $this->from($page)->post($url, $body)->assertRedirect($page);
    $this->from($page)->post($url, [...$body, 'reason' => 'A different reason.'])
        ->assertSessionHasErrors(['reason' => 'That request was already used for different details. Try again.']);
    $this->from($page)->post($url, flashAuditRequest())->assertSessionHasErrors(['reason' => 'This business already has an audit in progress.']);
    expect(AuditAssignment::query()->count())->toBe(1);
});

it('says no partner covers the Business\'s district, then offers a redispatch once one does', function (): void {
    $fixture = Fixture::make(0);
    $assignment = Fixture::request($fixture);
    $id = $fixture['business'];
    $page = route('staff.businesses.show', ['business' => $id]);
    $url = '/admin/businesses/'.$id.'/audits/'.$assignment->id.'/redispatch';

    $this->actingAs($fixture['staff'])->get($page)->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('party.audit', ['engagement' => ['id' => $assignment->id,
            'kind' => 'flash', 'status' => 'operations', 'revision' => 1, 'attempt' => 0, 'operations_reason' => 'AUDIT_NO_PARTNER_IN_DISTRICT',
            'due_at' => now('UTC')->addDay()->format('Y-m-d\TH:i:s\Z'), 'overdue' => false, 'requested_at' => now('UTC')->format('Y-m-d\TH:i:s\Z'),
            'partner' => null, 'offered_at' => null, 'accept_by' => null, 'accepted_at' => null, 'tried' => 0], 'closed' => false,
            'request_flash' => null, 'redispatch' => null,
            'close' => ['url' => '/admin/businesses/'.$id.'/audits/'.$assignment->id.'/close', 'method' => 'post'],
            'withdraw' => ['url' => '/admin/businesses/'.$id.'/audits/'.$assignment->id.'/withdraw', 'method' => 'post'],
            'remedy' => ['url' => '/admin/auditors', 'method' => 'get'], 'partners' => ['total' => 0, 'can_take' => 0, 'cannot_take' => 0, 'reasons' => [], 'items' => [], 'matched' => 0, 'search' => '', 'reason' => null],
            'statement_review' => noStatementReview(['STATEMENT_ORIGINAL_REQUIRED', 'AUDIT_ENGAGEMENT_OPEN']), 'declaration' => null, 'visit' => null, 'past_visits' => [], 'red_flag' => false]));

    $body = ['expected_revision' => 1, ...flashAuditRequest('No partner yet; try again.')];
    $this->post($url, $body)->assertRedirect($page);
    expect($assignment->refresh()->status)->toBe('operations')->and($assignment->revision)->toBe(2);
    $this->from($page)->post($url, [...$body, 'reason' => 'A different reason.'])
        ->assertSessionHasErrors(['reason' => 'That request was already used for different details. Try again.']);
    $this->from($page)->post($url, ['expected_revision' => 1, ...flashAuditRequest('Stale.')])
        ->assertSessionHasErrors(['reason' => 'This audit changed since you opened it. Review it again.']);

    // BRS v4.1 AUD-R01: a partner declares their own independence when they accept, so one approved for the district can take it.
    $partner = Fixture::make(1, declared: false)['partners'][0];
    $this->get($page)->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.engagement.operations_reason', 'AUDIT_PARTNER_AVAILABLE')
        ->where('party.audit.redispatch', ['url' => $url, 'method' => 'post'])->where('party.audit.remedy', null)
        ->where('party.audit.partners.can_take', 1)
        ->where('party.audit.partners.items', [['party_id' => $partner['party']->id, 'name' => $partner['user']->name, 'declared' => false, 'blockers' => []]]));

    $this->post($url, ['expected_revision' => 2, ...flashAuditRequest('A partner now covers the district.')])->assertRedirect($page);
    expect($assignment->refresh()->status)->toBe('offered')->and($assignment->party_id)->toBe($partner['party']->id);
    $this->from($page)->post($url, ['expected_revision' => 3, ...flashAuditRequest('Again.')])
        ->assertSessionHasErrors(['reason' => 'This audit is no longer with Audit Operations.']);
});

it('says a partner covering the district who was already offered the audit cannot take it again', function (): void {
    $fixture = Fixture::make(1);
    $assignment = Fixture::request($fixture);
    $partner = $fixture['partners'][0];
    Fixture::respond($partner['user'], $assignment, 'decline', 'Not available this week.');
    $page = route('staff.businesses.show', ['business' => $fixture['business']]);

    $this->actingAs($fixture['staff'])->get($page)
        ->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.engagement.status', 'operations')
            ->where('party.audit.engagement.operations_reason', 'AUDIT_ALL_ELIGIBLE_OFFERED')->where('party.audit.redispatch', null)
            ->where('party.audit.partners.can_take', 0)->where('party.audit.partners.cannot_take', 1)->where('party.audit.partners.items', []));

    $base = '/admin/businesses/'.$fixture['business'];
    $this->from($page)->post($base.'/audits/'.$assignment->id.'/withdraw', [
        'expected_revision' => $assignment->refresh()->revision, ...flashAuditRequest('No untried partner remains.'),
    ])->assertRedirect($page)->assertSessionHasNoErrors();
    $this->from($page)->post($base.'/flash-audit', flashAuditRequest())->assertRedirect($page)->assertSessionHasNoErrors();

    $replacement = AuditAssignment::query()->where('business_id', $fixture['business'])->where('status', 'offered')->sole();
    expect($assignment->refresh()->status)->toBe('withdrawn')
        ->and($replacement->id)->not->toBe($assignment->id)
        ->and($replacement->party_id)->toBe($partner['party']->id)
        ->and($replacement->state['attempt'])->toBe(1);
});

it('offers only Close once a Flash audit has passed its deadline, and says a new one cannot be requested after the closure', function (): void {
    $fixture = Fixture::make(0);
    $assignment = Fixture::request($fixture);
    $id = $fixture['business'];
    $page = route('staff.businesses.show', ['business' => $id]);
    $this->travel(24)->hours();

    $this->actingAs($fixture['staff'])->get($page)
        ->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.engagement.operations_reason', 'AUDIT_DISPATCH_EXHAUSTED')
            ->where('party.audit.engagement.overdue', true)->where('party.audit.redispatch', null)->where('party.audit.request_flash', null)
            ->where('party.audit.close.url', '/admin/businesses/'.$id.'/audits/'.$assignment->id.'/close'));
    $this->from($page)->post('/admin/businesses/'.$id.'/audits/'.$assignment->id.'/redispatch', ['expected_revision' => 1, ...flashAuditRequest('Try.')])
        ->assertSessionHasErrors(['reason' => 'This audit has used every dispatch attempt or passed its deadline, so it cannot be redispatched.']);

    $this->from($page)->post('/admin/businesses/'.$id.'/audits/'.$assignment->id.'/close', ['expected_revision' => 1, ...flashAuditRequest('No partner in time.')])
        ->assertRedirect($page);
    expect($assignment->refresh()->status)->toBe('closed')
        ->and(AuditAssignmentVersion::query()->where('assignment_id', $assignment->id)->where('revision', 2)->value('actor_user_id'))->toBe($fixture['staff']->id);
    $this->get($page)->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.engagement', null)
        ->where('party.audit.closed', true)->where('party.audit.request_flash', null));
    $this->from($page)->post('/admin/businesses/'.$id.'/flash-audit', flashAuditRequest())
        ->assertSessionHasErrors(['reason' => "Audit Operations closed this business's last audit, so a new one can't be requested here."]);
});

it('shows an accepted Flash audit as overdue once its 24-hour deadline passes without a report', function (): void {
    $fixture = Fixture::make(1);
    $assignment = Fixture::request($fixture);
    Fixture::respond(Fixture::recipient($fixture, $assignment)['user'], $assignment);
    $page = route('staff.businesses.show', ['business' => $fixture['business']]);
    $due = now('UTC')->addDay()->format('Y-m-d\TH:i:s\Z');

    $this->actingAs($fixture['staff'])->get($page)
        ->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.engagement.status', 'accepted')
            ->where('party.audit.engagement.due_at', $due)->where('party.audit.engagement.overdue', false));

    $this->travel(24)->hours();
    $this->get($page)->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.engagement.status', 'accepted')
        ->where('party.audit.engagement.due_at', $due)->where('party.audit.engagement.overdue', true)->where('party.audit.close', null));
});

it('does not call a Flash audit overdue once its report is sealed, even before it is published (#478 review)', function (): void {
    $fixture = AuditSealingFixture::ready();
    $audit = $fixture['audit'];
    $page = route('staff.businesses.show', ['business' => $audit['business']]);
    AuditSealingFixture::seal($fixture);
    $this->travel(25)->hours();

    $this->actingAs($audit['staff'])->get($page)->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.engagement.status', 'accepted')
        ->whereNot('party.audit.engagement.due_at', null)->where('party.audit.engagement.overdue', false));
    expect(app(OverdueAudits::class)->flashOverdue(now()))->toBe([])
        ->and(app(OverdueAudits::class)->isFlashOverdue($fixture['assignment']->id, now()))->toBeFalse();
});

it('leaves the audit out for staff who do not manage audits and gives the API no audit actions', function (): void {
    $fixture = Fixture::make(0);
    $assignment = Fixture::request($fixture);
    $id = $fixture['business'];
    $analyst = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($analyst, ['analyst'], 'Reporting.');

    $this->actingAs($analyst)->get(route('staff.businesses.show', ['business' => $id]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('party.audit', null));
    $this->post('/admin/businesses/'.$id.'/flash-audit', flashAuditRequest())->assertForbidden();
    $this->post('/admin/businesses/'.$id.'/audits/'.$assignment->id.'/redispatch', ['expected_revision' => 1, ...flashAuditRequest()])->assertForbidden();
    expect($assignment->refresh()->revision)->toBe(1);

    Sanctum::actingAs($fixture['staff'], ['staff:businesses:read']);
    $this->getJson('/api/v1/staff/businesses?business='.$id)->assertOk()
        ->assertJsonPath('data.party.audit.engagement.status', 'operations')
        ->assertJsonPath('data.party.audit.request_flash', null)->assertJsonPath('data.party.audit.redispatch', null)
        ->assertJsonPath('data.party.audit.close', null)->assertJsonPath('data.party.audit.remedy', null)
        ->assertJsonPath('data.party.audit.partners.total', 0)->assertJsonPath('data.party.audit.statement_review.request', null);
});

it('says why no partner can take an audit: none covers the district, or partners who cover it cannot take it', function (): void {
    $fixture = Fixture::make(1);
    $partner = $fixture['partners'][0];
    app(SetAuditorAvailability::class)->handle($partner['user']->id, 1, 3, false, (string) Str::uuid());
    $assignment = Fixture::request($fixture);
    $page = route('staff.businesses.show', ['business' => $fixture['business']]);

    $this->actingAs($fixture['staff'])->get($page)
        ->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.engagement.id', $assignment->id)
            ->where('party.audit.engagement.operations_reason', 'AUDIT_NO_ELIGIBLE_PARTNER')->where('party.audit.remedy', null));

    // The partner stops covering Gasabo, where the Business is registered, so no partner serves its district.
    app(SetAuditorAvailability::class)->handle($partner['user']->id, 1, 4, false, (string) Str::uuid(), ['Rubavu'], 4);
    $this->get($page)->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.engagement.operations_reason', 'AUDIT_NO_PARTNER_IN_DISTRICT')
        ->where('party.audit.remedy', ['url' => '/admin/auditors', 'method' => 'get']));
});

it('says no partner can take an audit while the Business mandate is not current, even with a partner free in its district', function (): void {
    $fixture = Fixture::make(1);
    $partner = $fixture['partners'][0];
    app(SetAuditorAvailability::class)->handle($partner['user']->id, 1, 3, false, (string) Str::uuid());
    $assignment = Fixture::request($fixture);
    app(SetAuditorAvailability::class)->handle($partner['user']->id, 1, 4, true, (string) Str::uuid());
    $authority = $fixture['authority'];
    $authority['terms']['status'] = 'revoked';
    BusinessAuthorityFixture::configure($authority, 1);

    $this->actingAs($fixture['staff'])->get(route('staff.businesses.show', ['business' => $fixture['business']]))
        ->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.engagement.id', $assignment->id)
            ->where('party.audit.engagement.operations_reason', 'AUDIT_NO_ELIGIBLE_PARTNER'));
});

it('offers a new Flash audit once the accepted audit\'s report is published, and completes it on that request', function (): void {
    $fixture = AuditSealingFixture::ready();
    $audit = $fixture['audit'];
    $page = route('staff.businesses.show', ['business' => $audit['business']]);
    AuditSealingFixture::seal($fixture);

    $this->actingAs($audit['staff'])->get($page)
        ->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.engagement.status', 'accepted')->where('party.audit.request_flash', null)
            ->where('party.audit.statement_review.reasons', fn (Collection $reasons): bool => $reasons->contains('AUDIT_ENGAGEMENT_OPEN')));

    AuditSealingFixture::publish($fixture);
    // The published audit no longer holds back a statement review either (#522).
    $this->get($page)->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.engagement', null)
        ->where('party.audit.closed', false)->where('party.audit.request_flash.url', '/admin/businesses/'.$audit['business'].'/flash-audit')
        ->where('party.audit.statement_review.reasons', fn (Collection $reasons): bool => ! $reasons->contains('AUDIT_ENGAGEMENT_OPEN')));
    $this->from($page)->post('/admin/businesses/'.$audit['business'].'/flash-audit', flashAuditRequest())->assertRedirect($page);

    expect($fixture['assignment']->refresh()->status)->toBe('completed')
        ->and(AuditAssignment::query()->where('business_id', $audit['business'])->count())->toBe(2);
});

it('names a redispatch and a closure in the Activity trail', function (): void {
    $fixture = Fixture::make(0);
    $assignment = Fixture::request($fixture);
    $url = '/admin/businesses/'.$fixture['business'].'/audits/'.$assignment->id;
    $this->actingAs($fixture['staff'])->post($url.'/redispatch', ['expected_revision' => 1, ...flashAuditRequest('No partner yet.')]);
    $this->post($url.'/close', ['expected_revision' => 2, ...flashAuditRequest('No partner in time.')]);

    /** @var list<array{action: array{code: string, label: string, tone: string}}> $events */
    $events = $this->get(route('staff.events.index'))->assertOk()->viewData('page')['props']['events'];
    $actions = array_column($events, 'action');
    expect($actions)->toContain(['code' => 'audit.assignment.close', 'label' => 'Closed an audit', 'tone' => 'red'])
        ->toContain(['code' => 'audit.assignment.redispatch', 'label' => 'Redispatched an audit', 'tone' => 'amber']);
});

it('requests a statement review from the readiness the drawer showed, and then says one is in progress', function (): void {
    $fixture = Fixture::make(1);
    $id = $fixture['business'];
    $transcriptionId = Fixture::statements($fixture)['transcription_id'];
    $page = route('staff.businesses.show', ['business' => $id]);
    $url = '/admin/businesses/'.$id.'/statement-review';

    $review = $this->actingAs($fixture['staff'])->get($page)->assertOk()->viewData('page')['props']['party']['audit']['statement_review'];
    expect($review)->toMatchArray(['verified' => false, 'reasons' => []])
        ->and($review['coverage']['declared_month_count'])->toBeGreaterThan(0)
        ->and($review['request'])->toMatchArray(['url' => $url, 'method' => 'post'])
        ->and($review['request']['binding']['transcription_id'])->toBe($transcriptionId);
    $body = ['request_id' => (string) Str::uuid(), 'reason' => 'First factual review of the uploaded statements.', ...$review['request']['binding']];

    $this->from($page)->post($url, [...$body, 'request_id' => (string) Str::uuid(), 'readiness_sha256' => str_repeat('0', 64)])
        ->assertSessionHasErrors(['reason' => 'The statements changed since you opened this business. Review them again.']);
    $this->from($page)->post($url, [...$body, 'request_id' => (string) Str::uuid(), 'reason' => ''])->assertSessionHasErrors(['reason' => 'Say why, in plain text.']);
    $this->assertDatabaseCount('audit_assignments', 0);

    $this->post($url, $body)->assertRedirect($page);
    $assignment = AuditAssignment::query()->sole();
    expect($assignment->business_id)->toBe($id)->and($assignment->state['purpose'] ?? null)->toBe('statement_review');
    $this->get($page)->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.statement_review.reasons', ['AUDIT_STATEMENT_REVIEW_OPEN'])
        ->where('party.audit.statement_review.request', null));
    $this->post($url, $body)->assertRedirect($page);
    expect(AuditAssignment::query()->count())->toBe(1);
});

it('keeps the statement review request to staff who manage audits', function (): void {
    $fixture = Fixture::make(1);
    $id = $fixture['business'];
    Fixture::statements($fixture);
    $binding = $this->actingAs($fixture['staff'])->get(route('staff.businesses.show', ['business' => $id]))
        ->viewData('page')['props']['party']['audit']['statement_review']['request']['binding'];
    $analyst = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($analyst, ['analyst'], 'Reporting.');

    $this->actingAs($analyst)->post('/admin/businesses/'.$id.'/statement-review', ['request_id' => (string) Str::uuid(), 'reason' => 'Review.', ...$binding])->assertForbidden();
    $this->assertDatabaseCount('audit_assignments', 0);
});

it('withdraws an accepted Flash audit past its deadline from its partner, and then lets a new Flash audit be requested (#489)', function (): void {
    $fixture = Fixture::make(1);
    $assignment = Fixture::request($fixture);
    $partner = Fixture::recipient($fixture, $assignment)['user'];
    Fixture::respond($partner, $assignment);
    $id = $fixture['business'];
    $page = route('staff.businesses.show', ['business' => $id]);
    $url = '/admin/businesses/'.$id.'/audits/'.$assignment->id.'/withdraw';

    $this->actingAs($fixture['staff'])->get($page)
        ->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.engagement.overdue', false)->where('party.audit.withdraw', null));
    $this->from($page)->post($url, ['expected_revision' => $assignment->refresh()->revision, ...flashAuditRequest('Too early.')])
        ->assertSessionHasErrors(['reason' => 'This audit is no longer overdue or waiting on Audit Operations, so it cannot be withdrawn.']);

    $this->travel(24)->hours();
    $this->get($page)->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.engagement.status', 'accepted')
        ->where('party.audit.engagement.overdue', true)->where('party.audit.close', null)->where('party.audit.withdraw', ['url' => $url, 'method' => 'post']));
    $this->from($page)->post($url, ['expected_revision' => $assignment->revision, ...flashAuditRequest('')])
        ->assertSessionHasErrors(['reason' => 'Say why, in plain text.']);

    $this->from($page)->post($url, ['expected_revision' => $assignment->revision, ...flashAuditRequest('The partner did not seal a report in time.')])
        ->assertRedirect($page);
    $assignment->refresh();
    expect($assignment->status)->toBe('withdrawn')->and($assignment->party_id)->toBeNull()
        ->and($assignment->state['withdrawn_at'] ?? null)->toBe(now('UTC')->format('Y-m-d\TH:i:s\Z'))
        ->and($assignment->state['operations_reason'])->toBe('AUDIT_OPERATIONS_WITHDRAWN');
    $version = AuditAssignmentVersion::query()->where('assignment_id', $assignment->id)->where('revision', $assignment->revision)->sole();
    expect($version->command)->toBe('audit.assignment.withdraw')->and($version->actor_user_id)->toBe($fixture['staff']->id);

    // The partner's old link says the audit was withdrawn rather than reading as not found (#506).
    $this->actingAs($partner)->get('/auditor/jobs/'.$assignment->id)->assertStatus(409)
        ->assertInertia(fn (Assert $page): Assert => $page->component('identity/access-denied')
            ->where('code', 'ASSIGNMENT_WITHDRAWN')->where('status', 409));
    $this->getJson('/auditor/jobs/'.$assignment->id)->assertStatus(409)->assertJsonPath('code', 'ASSIGNMENT_WITHDRAWN');
    $this->actingAs($fixture['staff']);

    // Only this audit ended: the Business is free for a new one, unlike after a closure.
    $this->get($page)->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.engagement', null)
        ->where('party.audit.closed', false)->where('party.audit.request_flash.url', '/admin/businesses/'.$id.'/flash-audit'));
    $this->from($page)->post('/admin/businesses/'.$id.'/flash-audit', flashAuditRequest())->assertRedirect($page);
    expect(AuditAssignment::query()->where('business_id', $id)->count())->toBe(2);

    /** @var list<array{action: array{code: string, label: string, tone: string}}> $events */
    $events = $this->get(route('staff.events.index'))->assertOk()->viewData('page')['props']['events'];
    expect(array_column($events, 'action'))->toContain(['code' => 'audit.assignment.withdraw', 'label' => 'Withdrew an audit', 'tone' => 'amber']);
});

it('withdraws an audit waiting on Audit Operations without closing the Business to new audits (#489)', function (): void {
    $fixture = Fixture::make(0);
    $assignment = Fixture::request($fixture);
    $id = $fixture['business'];
    $page = route('staff.businesses.show', ['business' => $id]);
    $this->travel(24)->hours();

    $this->actingAs($fixture['staff'])->from($page)->post('/admin/businesses/'.$id.'/audits/'.$assignment->id.'/withdraw',
        ['expected_revision' => 1, ...flashAuditRequest('No partner could take it in time.')])->assertRedirect($page);
    expect($assignment->refresh()->status)->toBe('withdrawn');
    $this->get($page)->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.engagement', null)->where('party.audit.closed', false)
        ->where('party.audit.statement_review.reasons', ['STATEMENT_ORIGINAL_REQUIRED']));

    // A withdrawn audit is final, as a closed one is.
    expect(fn () => $assignment->forceFill(['revision' => $assignment->revision + 1])->save())
        ->toThrow(QueryException::class, 'Withdrawn audit assignments are immutable');
});

it('withdraws the partner\'s open report draft with an overdue Flash audit (#489)', function (): void {
    $fixture = AuditSealingFixture::ready();
    $audit = $fixture['audit'];
    $assignment = $fixture['assignment']->refresh();
    $this->travel(25)->hours();

    $this->actingAs($audit['staff'])->post('/admin/businesses/'.$audit['business'].'/audits/'.$assignment->id.'/withdraw',
        ['expected_revision' => $assignment->revision, ...flashAuditRequest('No report by the deadline.')])->assertRedirect();
    $report = AuditReport::query()->where('assignment_id', $assignment->id)->sole();
    expect($assignment->refresh()->status)->toBe('withdrawn')->and($report->status)->toBe('withdrawn')
        ->and($report->draft['withdrawal'])->toBe(['reason_code' => 'AUDIT_OPERATIONS_WITHDRAWN'])
        ->and(AuditReportVersion::query()->where('audit_report_id', $report->id)->where('revision', $report->revision)->value('command'))->toBe('audit.assignment.withdraw');
});

it('withdraws only an audit that is still open', function (): void {
    $states = app(AuditEngagementState::class);
    $state = $states->complete([...$states->start('flash', now()->toDateTimeImmutable()), 'status' => 'accepted'], now()->toDateTimeImmutable());
    expect(fn () => $states->withdraw($state, now()->toDateTimeImmutable()))->toThrow(CommandRejection::class, 'ASSIGNMENT_NOT_WITHDRAWABLE');
});
