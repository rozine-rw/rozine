<?php

declare(strict_types=1);

use App\Application\Operations\SendBroadcast;
use App\Models\Broadcast;
use App\Models\Party;
use App\Models\PartyNotice;
use App\Models\RoleMembership;
use App\Models\User;
use App\Notifications\Account\PlatformAnnouncement;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\StaffFixture;

/*
 * Broadcasts (#823; BRS SEC-R08, SBX-R02): Compliance or a Super-admin sends a subject and message
 * to every account or one audience with a written reason. Each Party in the audience when it was
 * sent gets it once in the app and by email, delivered in batches; the Campaigns tab lists it with
 * how far it has gone out.
 */

/** @param list<string> $roles */
function broadcaster(array $roles = ['compliance'], string $name = 'Cora Compliance'): User
{
    $user = User::factory()->withTwoFactor()->create(['name' => $name]);
    StaffFixture::provision($user, $roles, 'Broadcast assignment.');

    return $user;
}

function member(string $role, string $status = 'active'): User
{
    $user = User::factory()->create(['party_id' => Party::factory()]);
    RoleMembership::factory()->create(['party_id' => $user->party_id, 'role' => $role, 'status' => $status]);

    return $user;
}

beforeEach(function (): void {
    $this->freezeSecond();
    Notification::fake();
    $this->staff = broadcaster();
    $this->investors = [member('investor'), member('investor')];
    $this->business = member('business');
    $this->auditor = member('auditor');
    $this->pending = member('investor', 'pending');
    $this->body = fn (array $extra = []): array => ['audience' => 'investor', 'subject' => 'Resale market paused',
        'body' => 'Trading is paused while we reconcile.', 'reason' => 'SEC-R08 halt while a break is reconciled.', 'request_id' => (string) Str::uuid(), ...$extra];
});

it('sends to the audience in batches, once each, in the app and by email, and lists it on Campaigns', function (): void {
    $this->actingAs($this->staff)->get(route('staff.messaging.index', ['tab' => 'campaigns']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('tab', 'campaigns')->where('campaigns', [])
            ->where('broadcast', ['url' => '/admin/messaging/broadcasts', 'method' => 'post']));

    $this->actingAs($this->staff)->post(route('staff.messaging.broadcast'), ($this->body)())
        ->assertRedirect('/admin/messaging/history?tab=campaigns')->assertSessionHasNoErrors();
    $broadcast = Broadcast::query()->sole();
    expect($broadcast->only(['audience', 'subject', 'reason', 'recipients', 'actor_user_id']))->toBe(['audience' => 'investor',
        'subject' => 'Resale market paused', 'reason' => 'SEC-R08 halt while a break is reconciled.', 'recipients' => 2, 'actor_user_id' => $this->staff->id]);

    $this->travel(1)->seconds();
    member('investor');
    expect(Artisan::call('broadcasts:deliver', ['--limit' => 1]))->toBe(0)
        ->and(Artisan::output())->toContain('Delivered 1 broadcast notices.');
    expect(Artisan::call('broadcasts:deliver'))->toBe(0)
        ->and(Artisan::output())->toContain('Delivered 1 broadcast notices.');
    expect(Artisan::call('broadcasts:deliver'))->toBe(0)
        ->and(Artisan::output())->toContain('Delivered 0 broadcast notices.');

    $notices = PartyNotice::query()->where('kind', 'platform.announcement')->orderBy('party_id')->get();
    expect($notices->pluck('party_id')->sort()->values()->all())->toBe(collect($this->investors)->pluck('party_id')->sort()->values()->all())
        ->and($notices->first()?->facts)->toEqual(['subject' => 'Resale market paused', 'body' => 'Trading is paused while we reconcile.']);
    Notification::assertSentTo($this->investors[0], PlatformAnnouncement::class, function (PlatformAnnouncement $mail): bool {
        $message = $mail->toMail($this->investors[0]);

        return $message->subject === 'Rozine: Resale market paused' && str_contains((string) $message->render(), 'Trading is paused while we reconcile.');
    });
    Notification::assertNotSentTo($this->business, PlatformAnnouncement::class);

    $this->actingAs($this->staff)->get(route('staff.messaging.index'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('tab', 'history')->where('campaigns.0.subject', 'Resale market paused')
            ->where('campaigns.0.actor', 'Cora Compliance')->where('campaigns.0.recipients', 2)->where('campaigns.0.delivered', 2));
});

it('reaches everyone with an open account, or one role', function (): void {
    $closed = User::factory()->create(['party_id' => Party::factory(), 'closed_at' => now()]);
    $nobody = User::factory()->create();
    $send = fn (string $audience) => $this->actingAs($this->staff)->post(route('staff.messaging.broadcast'), ($this->body)(['audience' => $audience]))
        ->assertSessionHasNoErrors();

    $send('everyone');
    $send('business');
    $send('auditor');
    expect(Artisan::call('broadcasts:deliver'))->toBe(0);

    expect(Broadcast::query()->orderBy('created_at')->orderBy('id')->pluck('recipients', 'audience')->all())
        ->toBe(['everyone' => 5, 'business' => 1, 'auditor' => 1])
        ->and(PartyNotice::query()->where('kind', 'platform.announcement')->where('party_id', $closed->party_id)->exists())->toBeFalse()
        ->and(PartyNotice::query()->where('kind', 'platform.announcement')->where('party_id', $this->business->party_id)->count())->toBe(2)
        ->and(PartyNotice::query()->where('kind', 'platform.announcement')->where('party_id', $this->auditor->party_id)->count())->toBe(2)
        ->and($nobody->party_id)->toBeNull();
});

it('refuses what it cannot send, says why on the reason, and replays a repeated request', function (): void {
    $post = fn (array $body, ?User $as = null) => $this->from('/admin/messaging/history')->actingAs($as ?? $this->staff)
        ->post(route('staff.messaging.broadcast'), $body);

    $post(($this->body)(['reason' => '   ']))->assertSessionHasErrors(['reason' => 'Write the reason. It is recorded with your name.']);
    $post(($this->body)(['subject' => '  ']))->assertSessionHasErrors(['reason' => 'Write a subject of at most 120 characters.']);
    $post(($this->body)(['body' => '  ']))->assertSessionHasErrors(['reason' => 'Write the message, at most 2,000 characters.']);
    $post(($this->body)(['subject' => str_repeat('a', 121)]))->assertSessionHasErrors(['subject' => 'Write a subject of at most 120 characters.']);
    $post(($this->body)(['audience' => 'staff']))->assertSessionHasErrors('audience');
    $post(($this->body)(), broadcaster(['treasury'], 'Tess Treasury'))->assertForbidden();
    expect(Broadcast::query()->count())->toBe(0);

    $request = (string) Str::uuid();
    $post(($this->body)(['request_id' => $request]))->assertSessionHasNoErrors();
    $post(($this->body)(['request_id' => $request]))->assertSessionHasNoErrors();
    $post(($this->body)(['request_id' => $request, 'subject' => 'Different']))
        ->assertSessionHasErrors(['reason' => 'This was already sent with different details. Refresh the page and start again.']);
    expect(Broadcast::query()->count())->toBe(1)
        ->and(fn () => Broadcast::query()->sole()->forceFill(['subject' => 'changed'])->save())->toThrow(QueryException::class);
});

it('refuses an unknown audience in the service itself, and offers no sending over the API', function (): void {
    $result = app(SendBroadcast::class)->handle($this->staff->id, 'staff', 'S', 'B', 'Reason.', (string) Str::uuid());
    expect([$result['status'], $result['code']])->toBe(['rejected', 'AUDIENCE_INVALID']);

    $this->actingAs($this->staff)->getJson(route('api.v1.staff.messaging.index'))->assertOk()->assertJsonPath('data.broadcast', null);
    expect(Artisan::call('broadcasts:deliver', ['--limit' => 0]))->toBe(2)
        ->and(Artisan::output())->toContain('The limit must be an integer from 1 to 5000.');
});

it('sends a test to one account by its email, reaching nobody else, and shows each audience size before sending (QA, 4 Dec 2026)', function (): void {
    $this->investors[0]->forceFill(['email' => 'qa-investor@rozine.rw', 'name' => 'QA Investor'])->save();
    $this->actingAs($this->staff)->get(route('staff.messaging.index', ['tab' => 'campaigns']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('audience_sizes', ['everyone' => 5, 'investor' => 2, 'business' => 1, 'auditor' => 1]));

    $post = fn (array $extra) => $this->from('/admin/messaging/history')->actingAs($this->staff)->post(route('staff.messaging.broadcast'), ($this->body)($extra));
    $post(['audience' => 'account'])->assertSessionHasErrors(['recipient' => 'Write the email of the account to send it to.']);
    $post(['audience' => 'account', 'recipient' => 'nobody@rozine.rw'])->assertSessionHasErrors(['reason' => 'No open account uses that email. Check the address.']);
    $post(['audience' => 'account', 'recipient' => 'QA-Investor@rozine.rw'])->assertSessionHasNoErrors();
    $post(['audience' => 'investor', 'recipient' => 'qa-investor@rozine.rw'])->assertSessionHasNoErrors();

    $test = Broadcast::query()->where('audience', 'account')->sole();
    expect([$test->recipient_party_id, $test->recipients])->toBe([$this->investors[0]->party_id, 1])
        ->and(Broadcast::query()->where('audience', 'investor')->sole()->recipient_party_id)->toBeNull();
    expect(Artisan::call('broadcasts:deliver'))->toBe(0)
        ->and(PartyNotice::query()->where('kind', 'platform.announcement')->where('party_id', $this->investors[0]->party_id)->count())->toBe(2)
        ->and(PartyNotice::query()->where('kind', 'platform.announcement')->where('party_id', $this->investors[1]->party_id)->count())->toBe(1);
    $this->actingAs($this->staff)->get(route('staff.messaging.index', ['tab' => 'campaigns']))
        ->assertInertia(fn (Assert $page) => $page->where('campaigns.1.audience', 'account')->where('campaigns.1.recipient', 'QA Investor')
            ->where('campaigns.0.recipient', null));

    $migration = require database_path('migrations/2026_12_04_090000_allow_broadcast_to_one_account.php');
    expect(fn () => $migration->down())->toThrow(RuntimeException::class, 'Broadcasts to one account are on record; rollback is refused')
        // Last: the check's error aborts the test's transaction.
        ->and(fn () => DB::table('broadcasts')->insert([...Broadcast::query()->where('audience', 'investor')->sole()->getAttributes(),
            'id' => strtolower((string) Str::ulid()), 'operation_id' => strtolower((string) Str::ulid()), 'recipient_party_id' => $this->investors[0]->party_id]))
        ->toThrow(QueryException::class, 'broadcast_recipient');
});
