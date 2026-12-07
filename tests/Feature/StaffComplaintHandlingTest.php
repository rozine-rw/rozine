<?php

declare(strict_types=1);

use App\Application\Identity\EscalateComplaint;
use App\Models\Complaint;
use App\Models\ComplaintEvent;
use App\Models\PartyNotice;
use App\Models\User;
use App\Notifications\Staff\ComplaintBreached;
use App\Notifications\Staff\ComplaintEscalated;
use Illuminate\Database\QueryException;
use Illuminate\Notifications\Events\NotificationSending;
use Illuminate\Notifications\Events\NotificationSent;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\StaffFixture;

/*
 * Handling a complaint (#819; BRS v4.1 CMP-R03): staff acknowledge it as its own step, escalate it
 * to the Compliance Officer and then the board with a reason, see the late ones flagged on the
 * Dashboard, and are e-mailed once at each clock a complaint passes.
 */

/** @param list<string> $roles */
function complaintHandler(array $roles): User
{
    $user = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($user, $roles, 'Complaints assignment.');

    return $user;
}

beforeEach(function (): void {
    $this->travelTo(now('UTC')->startOfSecond());
    $this->investor = InvestorWalletFixture::investor();
    $this->open = function (string $body = 'I was charged twice.'): Complaint {
        $this->actingAs($this->investor['user'])->post(route('investor.complaints.store'), ['request_id' => (string) Str::uuid(), 'body' => $body])
            ->assertSessionHasNoErrors();

        return Complaint::query()->latest('created_at')->latest('id')->firstOrFail();
    };
    $this->drawer = function (User $staff, string $complaintId): array {
        $props = [];
        $this->actingAs($staff)->get(route('staff.complaints.index', ['complaint' => $complaintId]))->assertOk()
            ->assertInertia(function (Assert $page) use (&$props): void {
                $props = $page->toArray()['props'];
            });

        return $props;
    };
    $this->step = fn (User $staff, string $command, string $complaintId, array $body = [], ?string $request = null) => $this->actingAs($staff)
        ->post(route('staff.complaints.'.$command, ['complaint' => $complaintId]), ['request_id' => $request ?? (string) Str::uuid(), ...$body]);
    $this->attention = function (User $staff): array {
        $tile = [];
        $this->actingAs($staff)->get(route('staff.dashboard'))->assertOk()->assertInertia(function (Assert $page) use (&$tile): void {
            $attention = $page->toArray()['props']['attention'];
            $tile = is_array($attention) ? collect($attention)->firstWhere('key', 'complaints_late') : null;
        });

        return $tile;
    };
});

it('acknowledges a complaint as its own step, telling the customer, without answering it', function (): void {
    $complaint = ($this->open)();
    $compliance = complaintHandler(['compliance']);

    $props = ($this->drawer)($compliance, $complaint->id);
    expect($props['stats'][1])->toBe(['key' => 'awaiting', 'value' => ['kind' => 'count', 'value' => 1]])
        ->and($props['complaints'][0])->toMatchArray(['acknowledged_at' => null, 'escalated_to' => null])
        ->and($props['complaint'])->toMatchArray(['acknowledged_at' => null, 'escalations' => [],
            'acknowledge' => ['url' => '/admin/complaints/'.$complaint->id.'/acknowledge', 'method' => 'post'],
            'escalate' => ['url' => '/admin/complaints/'.$complaint->id.'/escalations', 'method' => 'post', 'levels' => ['compliance_officer', 'board']]]);

    $this->travel(30)->minutes();
    ($this->step)($compliance, 'acknowledge', $complaint->id)->assertRedirect(route('staff.complaints.index', ['complaint' => $complaint->id]))
        ->assertSessionHasNoErrors();
    $props = ($this->drawer)($compliance, $complaint->id);
    expect($props['complaint'])->toMatchArray(['status' => 'awaiting', 'acknowledged_at' => now()->toIso8601String(), 'acknowledge' => null])
        ->and($props['stats'][1]['value']['value'])->toBe(0)
        ->and(PartyNotice::query()->where('party_id', $this->investor['party']->id)->get(['kind', 'facts'])->toArray())
        ->toBe([['kind' => 'support.complaint_acknowledged', 'facts' => ['reference' => $complaint->reference]]]);

    ($this->step)($compliance, 'acknowledge', $complaint->id)->assertSessionHasErrors(['acknowledge' => 'This complaint is already acknowledged. Refresh the page.']);
    $this->travel(4)->hours();
    expect(($this->drawer)($compliance, $complaint->id)['complaint']['late'])->toBeNull()
        ->and(($this->attention)($compliance))->toBe(['key' => 'complaints_late', 'count' => 0, 'link' => ['url' => '/admin/complaints', 'method' => 'get']]);

    $answered = ($this->open)('My deposit is missing.');
    ($this->step)($compliance, 'answer', $answered->id, ['body' => 'We are checking it.', 'resolves' => false])->assertSessionHasNoErrors();
    ($this->step)($compliance, 'acknowledge', $answered->id)->assertSessionHasErrors('acknowledge');
    expect(ComplaintEvent::query()->where('kind', 'acknowledge')->count())->toBe(1);
});

it('escalates to the Compliance Officer and then the board with a reason, e-mailing complaint handlers once each', function (): void {
    Notification::fake();
    $complaint = ($this->open)();
    $compliance = complaintHandler(['compliance']);
    $superadmin = complaintHandler(['superadmin']);
    $treasury = complaintHandler(['treasury']);

    ($this->step)($compliance, 'escalate', $complaint->id, ['level' => 'compliance_officer', 'reason' => '  '])
        ->assertSessionHasErrors(['reason' => 'Write why it is escalated. It is recorded with your name.']);
    ($this->step)($compliance, 'escalate', $complaint->id, ['level' => 'ceo', 'reason' => 'Urgent.'])
        ->assertSessionHasErrors(['level' => 'Choose who it goes to.']);
    ($this->step)($compliance, 'escalate', $complaint->id, ['level' => 'compliance_officer', 'reason' => str_repeat('a', 1001)])
        ->assertSessionHasErrors(['reason' => 'Keep the reason to 1,000 characters.']);

    $request = (string) Str::uuid();
    ($this->step)($compliance, 'escalate', $complaint->id, ['level' => 'compliance_officer', 'reason' => 'Refund disputed by the bank.'], $request)
        ->assertSessionHasNoErrors();
    ($this->step)($compliance, 'escalate', $complaint->id, ['level' => 'compliance_officer', 'reason' => 'Refund disputed by the bank.'], $request)
        ->assertSessionHasNoErrors();
    Notification::assertSentToTimes($compliance, ComplaintEscalated::class, 1);
    Notification::assertSentTo($superadmin, fn (ComplaintEscalated $alert): bool => $alert->reference === $complaint->reference
        && $alert->level === 'compliance_officer' && $alert->actor === $compliance->name
        && $alert->url === route('staff.complaints.index', ['complaint' => $complaint->id]));
    Notification::assertNotSentTo($treasury, ComplaintEscalated::class);

    $props = ($this->drawer)($compliance, $complaint->id);
    expect($props['complaints'][0]['escalated_to'])->toBe('compliance_officer')
        ->and($props['complaint']['escalations'])->toBe([['level' => 'compliance_officer', 'reason' => 'Refund disputed by the bank.',
            'actor' => $compliance->name, 'at' => now()->toIso8601String()]])
        ->and($props['complaint']['escalate']['levels'])->toBe(['board'])
        ->and(DB::table('complaint_events')->value('reason'))->not->toContain('Refund');

    ($this->step)($compliance, 'escalate', $complaint->id, ['level' => 'compliance_officer', 'reason' => 'Again.'])
        ->assertSessionHasErrors(['reason' => 'It is already escalated that far. Refresh the page.']);
    ($this->step)($superadmin, 'escalate', $complaint->id, ['level' => 'board', 'reason' => 'Bank refuses; needs a board decision.'])->assertSessionHasNoErrors();
    expect(($this->drawer)($compliance, $complaint->id)['complaint'])->toMatchArray(['escalate' => null])
        ->and(ComplaintEvent::query()->where('kind', 'escalate')->pluck('level')->all())->toEqualCanonicalizing(['compliance_officer', 'board']);

    ($this->step)($compliance, 'answer', $complaint->id, ['body' => 'Refunded in full.', 'resolves' => true])->assertSessionHasNoErrors();
    expect(($this->drawer)($compliance, $complaint->id)['complaint'])->toMatchArray(['answer' => null, 'acknowledge' => null, 'escalate' => null]);
    ($this->step)($compliance, 'acknowledge', $complaint->id)->assertSessionHasErrors(['acknowledge' => 'This complaint is already resolved.']);

    ($this->step)($treasury, 'acknowledge', $complaint->id)->assertForbidden();
    ($this->step)($treasury, 'escalate', $complaint->id, ['level' => 'board', 'reason' => 'x'])->assertForbidden();
    expect(fn () => DB::table('complaint_events')->update(['reason' => null]))->toThrow(QueryException::class);
});

it('refuses a request id reused for a different escalation or answer, on the field that was sent', function (): void {
    Notification::fake();
    $complaint = ($this->open)();
    $compliance = complaintHandler(['compliance']);
    $request = (string) Str::uuid();

    ($this->step)($compliance, 'escalate', $complaint->id, ['level' => 'compliance_officer', 'reason' => 'Refund disputed by the bank.'], $request)
        ->assertSessionHasNoErrors();
    expect(app(EscalateComplaint::class)->handle($compliance->id, $request, $complaint->id, 'board', 'A different reason.'))
        ->toMatchArray(['status' => 'rejected', 'code' => 'IDEMPOTENCY_CONFLICT']);
    ($this->step)($compliance, 'escalate', $complaint->id, ['level' => 'board', 'reason' => 'A different reason.'], $request)
        ->assertSessionHasErrors(['reason' => 'That answer was already sent with different text. Try again.']);

    expect(ComplaintEvent::query()->where('kind', 'escalate')->pluck('level')->all())->toBe(['compliance_officer']);
    Notification::assertSentToTimes($compliance, ComplaintEscalated::class, 1);

    $answer = (string) Str::uuid();
    ($this->step)($compliance, 'answer', $complaint->id, ['body' => 'We are looking into it.', 'resolves' => false], $answer)->assertSessionHasNoErrors();
    ($this->step)($compliance, 'answer', $complaint->id, ['body' => 'Different words.', 'resolves' => false], $answer)
        ->assertSessionHasErrors(['body' => 'That answer was already sent with different text. Try again.']);
});

it('still e-mails the other complaint handlers when one e-mail fails, and reports the failure', function (): void {
    Exceptions::fake();
    $complaint = ($this->open)();
    $compliance = complaintHandler(['compliance']);
    $superadmin = complaintHandler(['superadmin']);
    $delivered = [];
    Event::listen(NotificationSending::class, function (NotificationSending $sending) use ($compliance): void {
        if ($sending->notifiable->is($compliance)) {
            throw new RuntimeException('Mailbox unavailable.');
        }
    });
    Event::listen(NotificationSent::class, function (NotificationSent $sent) use (&$delivered): void {
        $delivered[] = $sent->notifiable->getKey();
    });

    ($this->step)($compliance, 'escalate', $complaint->id, ['level' => 'compliance_officer', 'reason' => 'Refund disputed by the bank.'])
        ->assertSessionHasNoErrors();

    expect($delivered)->toBe([$superadmin->id])
        ->and(ComplaintEvent::query()->where('kind', 'escalate')->count())->toBe(1);
    Exceptions::assertReported(fn (RuntimeException $failure): bool => $failure->getMessage() === 'Mailbox unavailable.');
});

it('flags late complaints on the Dashboard and e-mails complaint handlers once at each clock', function (): void {
    Notification::fake();
    $compliance = complaintHandler(['compliance']);
    $treasury = complaintHandler(['treasury']);
    $waiting = ($this->open)('My withdrawal has not arrived.');
    $acknowledged = ($this->open)('A fee looks wrong.');
    ($this->step)($compliance, 'acknowledge', $acknowledged->id)->assertSessionHasNoErrors();

    expect(Artisan::call('complaints:notify-breaches'))->toBe(0)->and(Artisan::output())->toContain('Told staff about 0 complaint breaches.');
    expect(($this->attention)($compliance)['count'])->toBe(0)
        ->and(($this->attention)($treasury))->toBe(['key' => 'complaints_late', 'count' => null, 'link' => null]);

    $this->travel(4)->hours();
    expect(Artisan::call('complaints:notify-breaches'))->toBe(0)->and(Artisan::output())->toContain('Told staff about 1 complaint breaches.');
    expect(Artisan::call('complaints:notify-breaches'))->toBe(0)->and(Artisan::output())->toContain('Told staff about 0 complaint breaches.');
    Notification::assertSentToTimes($compliance, ComplaintBreached::class, 1);
    Notification::assertSentTo($compliance, fn (ComplaintBreached $alert): bool => $alert->reference === $waiting->reference && $alert->stage === 'acknowledge'
        && $alert->customer === $this->investor['user']->name && $alert->dueAt === $waiting->acknowledge_by->toIso8601String());
    Notification::assertNotSentTo($treasury, ComplaintBreached::class);
    expect(($this->attention)($compliance)['count'])->toBe(1);

    $this->travel(44)->hours();
    expect(Artisan::call('complaints:notify-breaches'))->toBe(0)->and(Artisan::output())->toContain('Told staff about 2 complaint breaches.');
    Notification::assertSentToTimes($compliance, ComplaintBreached::class, 3);
    $breaches = ComplaintEvent::query()->where('kind', 'breach')->get()->map(fn (ComplaintEvent $event): string => $event->complaint_id.':'.$event->stage)->sort()->values()->all();
    $expected = [$waiting->id.':acknowledge', $waiting->id.':resolve', $acknowledged->id.':resolve'];
    sort($expected);
    expect($breaches)->toBe($expected)
        ->and(($this->attention)($compliance)['count'])->toBe(2);
});

it('renders the breach and escalation e-mails for staff', function (): void {
    $user = User::factory()->create();
    $late = (string) (new ComplaintBreached('CMP-AB12CD34', 'Aline Uwase', 'acknowledge', '2026-12-03T08:00:00+00:00', 'https://rozine.test/admin/complaints'))
        ->toMail($user)->render();
    $open = (string) (new ComplaintBreached('CMP-AB12CD34', 'Aline Uwase', 'resolve', '2026-12-05T04:00:00+00:00', 'https://rozine.test/admin/complaints'))
        ->toMail($user)->render();
    $board = (string) (new ComplaintEscalated('CMP-AB12CD34', 'board', 'Grace Mukamana', 'https://rozine.test/admin/complaints'))->toMail($user)->render();
    $officer = new ComplaintEscalated('CMP-AB12CD34', 'compliance_officer', 'Grace Mukamana', 'https://rozine.test/admin/complaints');

    expect($late)->toContain('A complaint is waiting to be acknowledged')->toContain('CMP-AB12CD34')->toContain('Aline Uwase')->toContain('3 Dec 2026, 10:00 (Kigali)')
        ->and($open)->toContain('A complaint is past its 48 hours')->toContain('escalate it')
        ->and($board)->toContain('A complaint was escalated to the board')->toContain('Grace Mukamana')
        ->and($officer->toMail($user)->subject)->toBe('Complaint CMP-AB12CD34 escalated to the Compliance Officer');
});
