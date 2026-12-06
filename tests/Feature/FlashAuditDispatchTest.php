<?php

declare(strict_types=1);

use App\Application\Auditor\SetAuditorAvailability;
use App\Application\Operations\Contracts\OverdueAudits;
use App\Models\AuditorIndependenceReview;
use App\Notifications\Staff\AuditNeedsPartner;
use App\Notifications\Staff\FlashAuditOverdue;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\AuditAssignmentFixture as Fixture;

beforeEach(function (): void {
    $this->withoutVite();
    $this->freezeSecond();
});

it('offers a Flash audit to a partner covering the district without a staff independence review (BRS v4.1 AUD-R01)', function (): void {
    $fixture = Fixture::make(0);
    $partner = Fixture::make(1)['partners'][0];
    expect(AuditorIndependenceReview::query()->where('business_id', $fixture['business'])->exists())->toBeFalse();

    $assignment = Fixture::request($fixture);

    expect($assignment->status)->toBe('offered')->and($assignment->party_id)->toBe($partner['party']->id)
        ->and($assignment->state['complete_by'])->toBe(now('UTC')->addDay()->format('Y-m-d\TH:i:s\Z'));
    expect(Fixture::respond($partner['user'], $assignment)['code'])->toBe('ASSIGNMENT_ACCEPTED');
    expect($assignment->refresh()->status)->toBe('accepted');
});

it('still passes over a partner who declared a conflict with the Business', function (): void {
    $fixture = Fixture::make(0);
    $partner = Fixture::make(1)['partners'][0];
    $assignment = Fixture::request($fixture);
    Fixture::respond($partner['user'], $assignment, 'conflict', 'I keep their books.', 'financial_interest');

    expect($assignment->refresh()->status)->toBe('operations');
    $this->actingAs($fixture['staff'])->get(route('staff.businesses.index', ['business' => $fixture['business']]))
        ->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.partners.can_take', 0)->where('party.audit.partners.cannot_take', 1)
            ->where('party.audit.partners.reasons', [['code' => 'AUDITOR_ALREADY_OFFERED', 'count' => 1], ['code' => 'AUDITOR_CONFLICT', 'count' => 1]])
            ->where('party.audit.partners.items', []));
    $this->get(route('staff.businesses.index', ['business' => $fixture['business'], 'partner_reason' => 'AUDITOR_CONFLICT']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.partners.items.0.blockers', ['AUDITOR_CONFLICT', 'AUDITOR_ALREADY_OFFERED'])
            ->where('party.audit.partners.items.0.declared', true));
});

it('tells staff why each partner in the district cannot take the audit', function (): void {
    $fixture = Fixture::make(1);
    $partner = $fixture['partners'][0];
    app(SetAuditorAvailability::class)->handle($partner['user']->id, 1, 3, false, (string) Str::uuid(), ['Gasabo'], 4);
    $assignment = Fixture::request($fixture);

    $this->actingAs($fixture['staff'])->get(route('staff.businesses.index', ['business' => $fixture['business']]))
        ->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.engagement.status', 'operations')
            ->where('party.audit.engagement.id', $assignment->id)
            ->where('party.audit.engagement.operations_reason', 'AUDIT_NO_ELIGIBLE_PARTNER')
            ->where('party.audit.partners.reasons', [['code' => 'AUDITOR_UNAVAILABLE', 'count' => 1]]));
    $this->get(route('staff.businesses.index', ['business' => $fixture['business'], 'partner_q' => mb_substr($partner['user']->name, 0, 4)]))
        ->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.partners.items.0.blockers', ['AUDITOR_UNAVAILABLE']));

    // A Business recorded without a district has no partner to send to, and staff are told why.
    DB::table('business_profiles')->where('id', $fixture['business'])->update(['profile' => DB::raw("jsonb_set(profile, '{district}', '\"\"')")]);
    $this->get(route('staff.businesses.index', ['business' => $fixture['business']]))
        ->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.engagement.operations_reason', 'AUDIT_DISTRICT_MISSING')
            ->where('party.audit.partners.reasons', []));
});

it('e-mails the staff who manage audits the moment dispatch finds no partner, once', function (): void {
    Notification::fake();
    $fixture = Fixture::make(0);

    $assignment = Fixture::request($fixture);

    Notification::assertSentTo($fixture['staff'], AuditNeedsPartner::class, function (AuditNeedsPartner $mail) use ($fixture): bool {
        $rendered = $mail->toMail($fixture['staff']);

        return $mail->kind === 'flash' && $mail->url === route('staff.businesses.index', ['business' => $fixture['business']])
            && str_contains((string) $rendered->subject, 'Flash audit');
    });
    expect(Notification::sentNotifications())->toHaveCount(1);

    $this->actingAs($fixture['staff'])->post('/admin/businesses/'.$fixture['business'].'/audits/'.$assignment->id.'/redispatch',
        ['expected_revision' => 1, 'request_id' => (string) Str::uuid(), 'reason' => 'Try again.']);
    Notification::assertSentToTimes($fixture['staff'], AuditNeedsPartner::class, 1);
});

it('lists audits waiting for a partner until they become overdue', function (): void {
    Notification::fake();
    $fixture = Fixture::make(0);
    $assignment = Fixture::request($fixture);
    $audits = app(OverdueAudits::class);

    $waiting = $audits->waitingForPartner(now());
    expect($waiting)->toHaveCount(1)->and($waiting[0])->toMatchArray(['id' => $assignment->id, 'business_id' => $fixture['business'],
        'status' => 'operations', 'due_at' => now('UTC')->addDay()->toIso8601String(), 'partner' => null])
        ->and($waiting[0]['business'])->not->toBe('');
    expect($audits->waitingForPartner(now()->addDay()))->toBe([]);
});

it('raises the 24-hour alert once for an unfinished Flash audit', function (): void {
    Notification::fake();
    $fixture = Fixture::make(1);
    Fixture::request($fixture);

    $alert = function (): string {
        expect(Artisan::call('audits:alert-overdue-flash'))->toBe(0);

        return trim(Artisan::output());
    };
    expect($alert())->toBe('Alerted 0 overdue Flash audits.');
    $this->travel(24)->hours();
    expect($alert())->toBe('Alerted 1 overdue Flash audits.')->and($alert())->toBe('Alerted 0 overdue Flash audits.');
    Cache::flush(); // A deploy clears the cache; the alert must still not go out again.
    expect($alert())->toBe('Alerted 0 overdue Flash audits.');

    Notification::assertSentToTimes($fixture['staff'], FlashAuditOverdue::class, 1);
    Notification::assertSentTo($fixture['staff'], FlashAuditOverdue::class,
        fn (FlashAuditOverdue $mail): bool => str_contains((string) $mail->toMail($fixture['staff'])->subject, 'Flash audit overdue'));
});

it('keeps the audit requested when the staff alert e-mail fails', function (): void {
    config(['mail.default' => 'missing']);
    $fixture = Fixture::make(0);

    $assignment = Fixture::request($fixture);

    expect($assignment->status)->toBe('operations');
});
