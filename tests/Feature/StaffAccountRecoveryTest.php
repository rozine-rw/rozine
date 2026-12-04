<?php

declare(strict_types=1);

use App\Application\Identity\RecoverAccount;
use App\Models\IdentityAuditEvent;
use App\Models\User;
use App\Notifications\Account\AccountRecovered;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\StaffFixture;

/*
 * Account recovery from the Users page (#822; BRS ADM-R03): a Super-admin resets a locked-out
 * person's two-factor sign-in, or changes their sign-in email, with a written reason recorded with
 * their name. The person is signed out everywhere and emailed; staff accounts, closed accounts and
 * the Super-admin's own account cannot be recovered here.
 */

/** @param list<string> $roles */
function recoveryStaff(array $roles, string $name = 'Ada Admin'): User
{
    $user = User::factory()->withTwoFactor()->create(['name' => $name]);
    StaffFixture::provision($user, $roles, 'Account recovery assignment.');

    return $user;
}

beforeEach(function (): void {
    $this->freezeSecond();
    Notification::fake();
    $this->admin = recoveryStaff(['superadmin']);
    $this->person = User::factory()->withTwoFactor()->create(['name' => 'Locked Out', 'email' => 'locked@example.test']);
    DB::table('sessions')->insert(['id' => Str::random(40), 'user_id' => $this->person->id, 'ip_address' => '127.0.0.1',
        'user_agent' => 'test', 'payload' => '', 'last_activity' => now()->getTimestamp()]);
    $this->person->createToken('phone');
    $this->body = fn (array $extra = []): array => ['reason' => 'Lost phone; ID matched on a call.', 'request_id' => (string) Str::uuid(), ...$extra];
});

it('offers recovery in the drawer only to a Super-admin, and only on an account that can be recovered', function (): void {
    $id = $this->person->id;
    $this->actingAs($this->admin)->get(route('staff.users.index', ['user' => $id]))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('user.actions', [
            'reset_two_factor' => ['url' => '/admin/users/'.$id.'/two-factor-reset', 'method' => 'post'],
            'change_email' => ['url' => '/admin/users/'.$id.'/email', 'method' => 'post']]));

    $plain = User::factory()->create();
    $this->actingAs($this->admin)->get(route('staff.users.index', ['user' => $plain->id]))
        ->assertInertia(fn (Assert $page) => $page->where('user.actions.reset_two_factor', null)
            ->where('user.actions.change_email', ['url' => '/admin/users/'.$plain->id.'/email', 'method' => 'post']));

    $compliance = recoveryStaff(['compliance'], 'Cora Compliance');
    $this->actingAs($compliance)->get(route('staff.users.index', ['user' => $id]))
        ->assertInertia(fn (Assert $page) => $page->where('user.actions', ['reset_two_factor' => null, 'change_email' => null]));
    $this->actingAs($this->admin)->get(route('staff.users.index', ['user' => $compliance->id]))
        ->assertInertia(fn (Assert $page) => $page->where('user.actions', ['reset_two_factor' => null, 'change_email' => null]));
    $this->actingAs($this->admin)->get(route('staff.users.index', ['user' => $this->admin->id]))
        ->assertInertia(fn (Assert $page) => $page->where('user.actions', ['reset_two_factor' => null, 'change_email' => null]));

    expect(StaffFixture::permissions(['superadmin']))->toContain('accounts.recover')
        ->and(StaffFixture::permissions(['compliance']))->not->toContain('accounts.recover');
});

it('resets two-factor sign-in, signs the person out everywhere, emails them and records who and why', function (): void {
    $this->actingAs($this->admin)->post(route('staff.users.two-factor-reset', ['user' => $this->person->id]), ($this->body)())
        ->assertRedirect('/admin/users?user='.$this->person->id)->assertSessionHasNoErrors();

    $person = $this->person->fresh();
    expect([$person?->two_factor_secret, $person?->two_factor_recovery_codes, $person?->two_factor_confirmed_at])->toBe([null, null, null])
        ->and(DB::table('sessions')->where('user_id', $this->person->id)->count())->toBe(0)
        ->and($person?->tokens()->count())->toBe(0);
    $event = IdentityAuditEvent::query()->where('action', 'account.two_factor_reset')->sole();
    expect($event->only(['actor_user_id', 'target_type', 'target_id', 'reason', 'before', 'after']))->toBe(['actor_user_id' => $this->admin->id,
        'target_type' => 'user', 'target_id' => (string) $this->person->id, 'reason' => 'Lost phone; ID matched on a call.',
        'before' => ['two_factor' => true], 'after' => ['two_factor' => false]]);
    Notification::assertSentTo($this->person, AccountRecovered::class, function (AccountRecovered $mail): bool {
        $message = $mail->toMail($this->person);

        return $mail->kind === 'two_factor' && $message->subject === 'Your Rozine two-factor sign-in was reset';
    });

    $this->actingAs($this->admin)->get(route('staff.users.index', ['user' => $this->person->id]))
        ->assertInertia(fn (Assert $page) => $page->where('user.history.0.action', 'account.two_factor_reset')
            ->where('user.history.0.actor', 'Ada Admin')->where('user.actions.reset_two_factor', null));
});

it('changes the sign-in email, which must be confirmed again, and tells both addresses', function (): void {
    $this->actingAs($this->admin)->post(route('staff.users.email', ['user' => $this->person->id]), ($this->body)(['email' => ' New@Example.TEST ']))
        ->assertRedirect('/admin/users?user='.$this->person->id)->assertSessionHasNoErrors();

    $person = $this->person->fresh();
    expect([$person?->email, $person?->email_verified_at])->toBe(['new@example.test', null])
        ->and(DB::table('sessions')->where('user_id', $this->person->id)->count())->toBe(0)
        ->and(IdentityAuditEvent::query()->where('action', 'account.email_change')->sole()->only(['before', 'after']))
        ->toBe(['before' => ['email' => 'locked@example.test'], 'after' => ['email' => 'new@example.test', 'email_verified' => false]]);
    Notification::assertSentTo($this->person, AccountRecovered::class, function (AccountRecovered $mail): bool {
        $html = (string) $mail->toMail($this->person)->render();

        return $mail->kind === 'email' && $mail->newEmail === 'new@example.test' && str_contains($html, 'new@example.test');
    });
    Notification::assertSentOnDemand(AccountRecovered::class, fn (AccountRecovered $mail, array $channels, AnonymousNotifiable $notifiable): bool => $notifiable->routes['mail'] === 'locked@example.test');
});

it('refuses what it cannot do, says why on the reason, and replays a repeated request', function (): void {
    $post = fn (string $route, int $user, array $body, ?User $as = null) => $this->from('/admin/users?user='.$user)->actingAs($as ?? $this->admin)
        ->post(route($route, ['user' => $user]), $body);
    $staff = recoveryStaff(['treasury'], 'Tess Treasury');
    $closed = User::factory()->create(['closed_at' => now()]);
    $plain = User::factory()->create();
    $taken = User::factory()->create(['email' => 'taken@example.test']);

    $post('staff.users.email', $this->person->id, ($this->body)(['email' => 'nope']))->assertSessionHasErrors(['reason' => 'Enter a valid email address.']);
    $post('staff.users.email', $this->person->id, ($this->body)(['email' => 'LOCKED@example.test']))
        ->assertSessionHasErrors(['reason' => 'This is already the account’s email. Enter the new one.']);
    $post('staff.users.email', $this->person->id, ($this->body)(['email' => 'Taken@example.test']))->assertSessionHasErrors(['reason' => 'Another account already uses this email.']);
    $post('staff.users.two-factor-reset', $plain->id, ($this->body)())->assertSessionHasErrors(['reason' => 'This account has no two-factor sign-in to reset.']);
    $post('staff.users.two-factor-reset', $closed->id, ($this->body)())->assertSessionHasErrors(['reason' => 'This account is closed, so it cannot be recovered.']);
    $post('staff.users.two-factor-reset', $staff->id, ($this->body)())->assertSessionHasErrors(['reason' => 'Staff accounts are recovered from the Staff page, not here.']);
    $post('staff.users.two-factor-reset', $this->admin->id, ($this->body)())->assertSessionHasErrors(['reason' => 'You cannot recover your own account. Ask another Super-admin.']);
    $post('staff.users.two-factor-reset', 999999, ($this->body)())->assertSessionHasErrors(['reason' => 'This account no longer exists.']);
    $post('staff.users.two-factor-reset', $this->person->id, ($this->body)(['reason' => '']))->assertSessionHasErrors(['reason' => 'Write the reason. It is recorded with your name.']);
    $post('staff.users.email', $this->person->id, ['reason' => 'x', 'request_id' => (string) Str::uuid()])->assertSessionHasErrors(['email' => 'Enter the new email address.']);
    $post('staff.users.two-factor-reset', $this->person->id, ($this->body)(), $staff)->assertForbidden();
    expect($this->person->fresh()?->two_factor_secret)->not->toBeNull()->and($taken->fresh()?->email)->toBe('taken@example.test');

    $request = (string) Str::uuid();
    $post('staff.users.two-factor-reset', $this->person->id, ($this->body)(['request_id' => $request]))->assertSessionHasNoErrors();
    $post('staff.users.two-factor-reset', $this->person->id, ($this->body)(['request_id' => $request]))->assertSessionHasNoErrors();
    $post('staff.users.two-factor-reset', $this->person->id, ($this->body)(['request_id' => $request, 'reason' => 'Different words.']))
        ->assertSessionHasErrors(['reason' => 'This was already sent with different details. Refresh the page and start again.']);
    expect(IdentityAuditEvent::query()->where('action', 'account.two_factor_reset')->count())->toBe(1);
    Notification::assertSentToTimes($this->person, AccountRecovered::class, 1);
});

it('refuses a blank reason in the service itself, before anything changes', function (): void {
    $result = app(RecoverAccount::class)->changeEmail($this->admin->id, $this->person->id, 'other@example.test', '   ', (string) Str::uuid());

    expect($result['status'])->toBe('rejected')->and($result['code'])->toBe('REASON_REQUIRED')
        ->and($this->person->fresh()?->email)->toBe('locked@example.test');
});
