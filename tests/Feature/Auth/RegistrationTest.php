<?php

declare(strict_types=1);

use App\Domain\Identity\SandboxNotice;
use App\Models\User;
use App\Notifications\Account\OneTimeCode;
use Illuminate\Support\Facades\Notification;
use Laravel\Fortify\Features;

beforeEach(function () {
    $this->skipUnlessFortifyHas(Features::registration());
});

test('registration screen can be rendered', function () {
    $response = $this->get(route('register'));

    $response->assertOk();
});

test('new users can register', function () {
    $response = $this->post(route('register.store'), [
        'name' => 'Test User',
        'sandbox_notice_version' => SandboxNotice::VERSION,
        'sandbox_notice_sha256' => SandboxNotice::sha256(), ...legalConsentFields(),
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('enter', absolute: false));
});

test('new users can verify their email using the registration notification', function (): void {
    $this->skipUnlessFortifyHas(Features::emailVerification());
    Notification::fake();

    $this->post(route('register.store'), [
        'name' => 'Test User',
        'sandbox_notice_version' => SandboxNotice::VERSION,
        'sandbox_notice_sha256' => SandboxNotice::sha256(), ...legalConsentFields(),
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertSessionHasNoErrors()->assertRedirect(route('enter', absolute: false));

    $user = User::query()->where('email', 'test@example.com')->sole();

    Notification::assertSentToTimes($user, OneTimeCode::class, 1);

    $this->get(route('dashboard'))->assertRedirect(route('verification.notice'));
    $this->getJson(route('api.v1.identity.show'))
        ->assertOk()
        ->assertJsonPath('data.code', 'EMAIL_VERIFICATION_REQUIRED')
        ->assertJsonPath('data.available_roles', []);

    $notification = Notification::sent($user, OneTimeCode::class)->sole();

    // The dashboard visit above is the intended page, so verification returns there.
    $this->post(route('verification.code'), ['code' => $notification->code])
        ->assertRedirect(route('dashboard', absolute: false));

    expect($user->refresh()->hasVerifiedEmail())->toBeTrue();

    $this->get(route('dashboard'))->assertOk();
    $this->getJson(route('api.v1.identity.show'))
        ->assertOk()
        ->assertJsonPath('data.code', 'IDENTITY_VERIFICATION_REQUIRED')
        ->assertJsonPath('data.available_roles', []);
});

test('a short password and a mismatched confirmation are both flagged at once (QA #747)', function (): void {
    $this->post(route('register.store'), [
        'name' => 'Test User',
        'sandbox_notice_version' => SandboxNotice::VERSION,
        'sandbox_notice_sha256' => SandboxNotice::sha256(), ...legalConsentFields(),
        'email' => 'short@example.com',
        'password' => 'x',
        'password_confirmation' => 'y',
    ])->assertSessionHasErrors(['password', 'password_confirmation' => "The passwords don't match."]);

    $this->assertGuest();
});
