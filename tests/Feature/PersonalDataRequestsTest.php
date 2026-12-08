<?php

declare(strict_types=1);

use App\Application\Identity\Contracts\PersonalDataRequests;
use App\Domain\Identity\PersonalDataInventory;
use App\Models\PersonalDataRequest;
use App\Models\PersonalDataRequestOutcome;
use App\Models\User;
use App\Notifications\Account\PersonalDataAnswered;
use Illuminate\Database\QueryException;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\AccountFreezeFixture;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\StaffFixture;

/*
 * Personal-data requests (BRS v4.2 OD-33, CMP-R02; Law N° 058/2021): a person asks from their
 * profile settings for a copy of their data or for its deletion, or Compliance logs the request for
 * them. Compliance answers from its queue within 30 days, without engineering help: it releases a
 * copy the person downloads for 7 days, deletes what the inventory marks erasable while keeping the
 * records the law requires for 10 years after closure, or refuses with a reason. Requests and
 * outcomes are never changed.
 */

beforeEach(function (): void {
    Notification::fake();
    $this->officer = AccountFreezeFixture::officer();
    $this->ask = fn (User $user, string $kind, array $extra = []) => $this->actingAs($user)->from(route('profile.edit'))
        ->post(route('personal-data.store'), ['kind' => $kind, 'request_id' => (string) Str::uuid(), ...$extra]);
    $this->answer = fn (string $action, string $id, array $extra = []) => $this->actingAs($this->officer)
        ->from(route('staff.personal-data.index', ['request' => $id]))
        ->post(route('staff.personal-data.'.$action, ['dataRequest' => $id]), ['request_id' => (string) Str::uuid(), ...$extra]);
});

it('lets a person ask for a copy, Compliance check and release it, and the person download it for 7 days', function (): void {
    $investor = InvestorWalletFixture::ready();
    $user = $investor['user'];

    ($this->ask)($user, 'export')->assertRedirect(route('profile.edit'))->assertSessionHasNoErrors();
    ($this->ask)($user, 'export')->assertSessionHasErrors('kind');
    $request = PersonalDataRequest::query()->sole();
    expect($request->only(['user_id', 'kind', 'channel', 'logged_by_user_id']))->toBe(['user_id' => $user->id, 'kind' => 'export', 'channel' => 'in_app',
        'logged_by_user_id' => null])
        ->and($request->due_at->toIso8601String())->toBe($request->created_at->addDays(30)->toIso8601String());

    $this->actingAs($user)->get(route('profile.edit'))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('personalData.requests.0.reference', PersonalDataInventory::reference($request->id))
        ->where('personalData.requests.0.status', 'received')->where('personalData.may', ['export' => false, 'erasure' => true])
        ->where('personalData.copy', null));
    $this->actingAs($user)->get(route('personal-data.copy'))->assertNotFound();

    $this->actingAs($this->officer)->get(route('staff.personal-data.index', ['request' => $request->id]))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/personal-data')
            ->where('nav.personal_data', ['url' => '/admin/personal-data', 'method' => 'get'])
            ->where('stats.0', ['key' => 'open', 'value' => ['kind' => 'count', 'value' => 1]])
            ->where('requests.0.person', $user->name)->where('request.person.email', $user->email)->where('request.status', 'received')
            ->where('request.complete', ['url' => '/admin/personal-data/'.$request->id.'/complete', 'method' => 'post'])
            ->where('inventory', fn (Collection $inventory): bool => $inventory->pluck('key')->all() === array_column(PersonalDataInventory::categories(), 'key'))
            ->where('retention_years', 10)->where('answer_days', 30));
    $staffCopy = $this->actingAs($this->officer)->get(route('staff.personal-data.copy', ['dataRequest' => $request->id]))->assertOk()
        ->assertHeader('Content-Type', 'application/json; charset=UTF-8')->json();
    expect($staffCopy['format'])->toBe('rozine-personal-data-v1')
        ->and(array_keys($staffCopy['categories']))->toBe(array_column(PersonalDataInventory::categories(), 'key'))
        ->and($staffCopy['categories']['account']['records']['user']['email'])->toBe($user->email)
        ->and($staffCopy['categories']['money']['records']['payment_methods'][0]['masked'])->toBe($investor['method']->masked)
        ->and(json_encode($staffCopy))->not->toContain($user->password);

    ($this->answer)('complete', $request->id)->assertSessionHasNoErrors()->assertRedirect(route('staff.personal-data.index', ['request' => $request->id]));
    ($this->answer)('complete', $request->id)->assertSessionHasErrors(['reason' => 'This request is already answered. Refresh the page.']);
    Notification::assertSentTo($user, PersonalDataAnswered::class, fn (PersonalDataAnswered $mail): bool => $mail->outcome === 'ready'
        && $mail->reference === PersonalDataInventory::reference($request->id));

    $this->actingAs($user)->get(route('profile.edit'))->assertInertia(fn (Assert $page) => $page->where('personalData.requests.0.status', 'ready')
        ->where('personalData.copy', ['url' => '/settings/personal-data/copy', 'method' => 'get'])->where('personalData.may.export', true));
    expect($this->actingAs($user)->get(route('personal-data.copy'))->assertOk()->json('categories.account.records.user.id'))->toBe($user->id);
    $this->travel(8)->days();
    $this->actingAs($user)->get(route('personal-data.copy'))->assertNotFound();
});

it('deletes what may be erased once nothing is open, keeps what the law requires, and e-mails the old address', function (): void {
    $investor = InvestorWalletFixture::ready();
    $user = $investor['user'];
    $email = $user->email;
    DB::table('sessions')->insert(['id' => Str::random(40), 'user_id' => $user->id, 'payload' => '', 'last_activity' => now()->timestamp]);
    DB::table('pulse_signups')->insert(['type' => 'investor', 'name' => $user->name, 'contact_method' => 'email', 'contact' => $email, 'province' => 'Kigali',
        'district' => 'Gasabo', 'queue_number' => 'Q-1', 'created_at' => now(), 'updated_at' => now()]);

    ($this->ask)($user, 'erasure')->assertSessionHasErrors('password');
    ($this->ask)($user, 'erasure', ['password' => 'password'])->assertSessionHasNoErrors();
    $request = PersonalDataRequest::query()->sole();

    ($this->answer)('complete', $request->id)->assertSessionHasNoErrors();

    $user->refresh();
    $outcome = PersonalDataRequestOutcome::query()->sole();
    expect($user->isClosed())->toBeTrue()->and($user->name)->toBe('Deleted account')->and($user->closed_email)->toBeNull()
        ->and($user->email)->not->toBe($email)->and($user->two_factor_secret)->toBeNull()
        ->and(DB::table('sessions')->where('user_id', $user->id)->exists())->toBeFalse()
        ->and(DB::table('pulse_signups')->where('contact', $email)->exists())->toBeFalse()
        ->and(DB::table('investor_funding_methods')->where('party_id', $investor['party']->id)->exists())->toBeTrue()
        ->and($outcome->outcome)->toBe('erased')
        ->and($outcome->facts['erased'])->toBe(PersonalDataInventory::erased())->and($outcome->facts['kept'])->toBe(PersonalDataInventory::kept())
        ->and($outcome->facts['kept_until'])->toBe($user->closed_at->toImmutable()->utc()->addYears(10)->toIso8601String());
    Notification::assertSentOnDemand(PersonalDataAnswered::class, fn (PersonalDataAnswered $mail, array $channels, AnonymousNotifiable $notifiable): bool => $mail->outcome === 'erased' && $notifiable->routes['mail'] === $email);

    $this->actingAs($this->officer)->get(route('staff.personal-data.index', ['request' => $request->id]))
        ->assertInertia(fn (Assert $page) => $page->where('request.status', 'erased')->where('request.complete', null)->where('request.refuse', null)
            ->where('request.kept_until', $outcome->facts['kept_until'])->where('request.person.closed', true));
});

it('will not delete while the account has open items, and refuses with a reason the person is sent', function (): void {
    $investor = InvestorWalletFixture::funded('20000');
    ($this->ask)($investor['user'], 'erasure', ['password' => 'password'])->assertSessionHasNoErrors();
    $request = PersonalDataRequest::query()->sole();

    $this->actingAs($this->officer)->get(route('staff.personal-data.index', ['request' => $request->id]))
        ->assertInertia(fn (Assert $page) => $page->where('request.blockers', [['code' => 'INVESTOR_WALLET_BALANCE', 'role' => 'investor']])
            ->where('request.complete', null)->where('request.refuse', ['url' => '/admin/personal-data/'.$request->id.'/refuse', 'method' => 'post']));
    ($this->answer)('complete', $request->id)->assertSessionHasErrors('reason');
    expect($investor['user']->refresh()->isClosed())->toBeFalse();

    ($this->answer)('refuse', $request->id, ['reason' => ''])->assertSessionHasErrors('reason');
    ($this->answer)('refuse', $request->id, ['reason' => 'Your wallet still holds RWF 20,000. Withdraw it, then ask again.'])->assertSessionHasNoErrors();
    expect(PersonalDataRequestOutcome::query()->sole()->only(['outcome', 'reason', 'actor_user_id']))->toBe(['outcome' => 'refused',
        'reason' => 'Your wallet still holds RWF 20,000. Withdraw it, then ask again.', 'actor_user_id' => $this->officer->id]);
    Notification::assertSentOnDemand(PersonalDataAnswered::class, fn (PersonalDataAnswered $mail): bool => $mail->outcome === 'refused'
        && $mail->reason === 'Your wallet still holds RWF 20,000. Withdraw it, then ask again.');
    $this->actingAs($investor['user'])->get(route('profile.edit'))->assertInertia(fn (Assert $page) => $page->where('personalData.requests.0.status', 'refused')
        ->where('personalData.requests.0.reason', 'Your wallet still holds RWF 20,000. Withdraw it, then ask again.'));
});

it('lets Compliance log a request made outside the app, by the e-mail the person signs in with', function (): void {
    $investor = InvestorWalletFixture::ready();
    $log = fn (array $body) => $this->actingAs($this->officer)->from(route('staff.personal-data.index'))
        ->post(route('staff.personal-data.log'), ['kind' => 'export', 'request_id' => (string) Str::uuid(), ...$body]);

    $log(['email' => 'nobody@example.com'])->assertSessionHasErrors(['email' => 'No account signs in with that e-mail.']);
    $log(['email' => $this->officer->email])->assertSessionHasErrors('email');
    $log(['email' => Str::upper($investor['user']->email), 'note' => 'Asked by letter on 2 December.'])->assertSessionHasNoErrors();
    $log(['email' => $investor['user']->email])->assertSessionHasErrors(['note' => 'This person already has an open request of this kind.']);

    $request = PersonalDataRequest::query()->sole();
    expect($request->only(['user_id', 'channel', 'logged_by_user_id', 'note']))->toBe(['user_id' => $investor['user']->id, 'channel' => 'staff',
        'logged_by_user_id' => $this->officer->id, 'note' => 'Asked by letter on 2 December.'])
        ->and(DB::table('personal_data_requests')->value('note'))->not->toBe('Asked by letter on 2 December.');
    $this->actingAs($this->officer)->get(route('staff.personal-data.index', ['q' => 'nobody']))
        ->assertInertia(fn (Assert $page) => $page->where('requests', [])->where('stats.0.value.value', 1));
    $this->actingAs($this->officer)->get(route('staff.personal-data.index', ['request' => $request->id, 'q' => $investor['user']->email]))
        ->assertInertia(fn (Assert $page) => $page->where('requests.0.id', $request->id)->where('request.logged_by', $this->officer->name)
            ->where('request.channel', 'staff')->where('request.note', 'Asked by letter on 2 December.'));
});

it('is for Compliance only, and keeps every request and outcome unchanged', function (): void {
    $analyst = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($analyst, ['analyst'], 'Read-only analyst.');
    $investor = InvestorWalletFixture::ready();
    ($this->ask)($investor['user'], 'export')->assertSessionHasNoErrors();
    $request = PersonalDataRequest::query()->sole();

    $this->actingAs($analyst)->get(route('staff.personal-data.index'))->assertForbidden();
    $this->actingAs($analyst)->get(route('staff.personal-data.copy', ['dataRequest' => $request->id]))->assertForbidden();
    $this->actingAs($analyst)->post(route('staff.personal-data.complete', ['dataRequest' => $request->id]), ['request_id' => (string) Str::uuid()])->assertForbidden();
    $this->actingAs($investor['user'])->get(route('staff.personal-data.index'))->assertForbidden();
    expect(PersonalDataRequestOutcome::query()->exists())->toBeFalse();

    ($this->answer)('complete', $request->id)->assertSessionHasNoErrors();
    expect(fn () => DB::table('personal_data_requests')->update(['kind' => 'erasure']))->toThrow(QueryException::class)
        ->and(fn () => DB::table('personal_data_request_outcomes')->delete())->toThrow(QueryException::class);
});

it('refuses malformed, closed, staff and repeated requests without recording another', function (): void {
    $store = app(PersonalDataRequests::class);
    $user = InvestorWalletFixture::ready()['user'];
    $requestId = (string) Str::uuid();

    $first = $store->open($user->id, 'export', $requestId);
    expect($store->open($user->id, 'export', $requestId))->toBe($first)
        ->and($store->open($user->id, 'erasure', $requestId))->toMatchArray(['status' => 'rejected', 'code' => 'IDEMPOTENCY_CONFLICT'])
        ->and($store->open(User::factory()->create(['closed_at' => now()])->id, 'export', (string) Str::uuid()))->toMatchArray(['code' => 'ACCOUNT_CLOSED'])
        ->and($store->log($this->officer->id, $user->email, 'export', str_repeat('n', 5000), (string) Str::uuid()))->toMatchArray(['code' => 'NOTE_TOO_LONG'])
        ->and($store->refuse($this->officer->id, PersonalDataRequest::query()->sole()->id, '   ', (string) Str::uuid()))->toMatchArray(['code' => 'REASON_REQUIRED'])
        ->and($store->refuse($this->officer->id, PersonalDataRequest::query()->sole()->id, str_repeat('r', 5000), (string) Str::uuid()))->toMatchArray(['code' => 'REASON_TOO_LONG'])
        ->and($store->complete($this->officer->id, strtolower((string) Str::ulid()), (string) Str::uuid()))->toMatchArray(['code' => 'REQUEST_NOT_FOUND']);

    $staff = AccountFreezeFixture::officer();
    $erasure = $store->open($staff->id, 'erasure', (string) Str::uuid());
    expect($erasure['status'])->toBe('completed')
        ->and($store->complete($this->officer->id, PersonalDataRequest::query()->where('user_id', $staff->id)->sole()->id, (string) Str::uuid()))
        ->toMatchArray(['status' => 'rejected', 'code' => 'PERSON_IS_STAFF'])
        ->and(PersonalDataRequest::query()->count())->toBe(2)
        ->and(PersonalDataRequestOutcome::query()->count())->toBe(0);
});

it('writes the answer e-mail for each outcome', function (string $outcome, string $subject): void {
    $outcome = match ($outcome) {
        'ready' => 'ready',
        'erased' => 'erased',
        default => 'refused',
    };
    $mail = (new PersonalDataAnswered($outcome, 'PD-TEST', 'https://example.test/profile', now()->toImmutable()->addDays(7), $outcome === 'refused' ? 'Not enough detail.' : null))
        ->toMail(new AnonymousNotifiable);

    expect($mail->subject)->toBe($subject)->and($mail->viewData)->toMatchArray(['outcome' => $outcome, 'reference' => 'PD-TEST', 'url' => 'https://example.test/profile']);
})->with([
    ['ready', 'Your Rozine data copy is ready'],
    ['erased', 'Your Rozine personal data was deleted'],
    ['refused', 'About your Rozine personal-data request'],
]);
