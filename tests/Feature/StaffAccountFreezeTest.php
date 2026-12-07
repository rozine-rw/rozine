<?php

declare(strict_types=1);

use App\Application\Identity\Contracts\AccountFreezes;
use App\Application\Identity\FreezeAccount;
use App\Models\AccountFreeze;
use App\Models\BusinessProfile;
use App\Models\Party;
use App\Models\User;
use App\Models\WalletDepositIntent;
use Illuminate\Database\QueryException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Sanctum\Sanctum;
use Tests\Support\AccountFreezeFixture;
use Tests\Support\AuditorFixture;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\StaffFixture;

/*
 * Freezing an account (#812; BRS KYC-R04, CMP-R01, plan L10): Compliance and Super-admins freeze a
 * Party from its 360 with a written reason and reactivate it with another. Both are recorded with
 * the staff member's name and never changed. While frozen the account cannot deposit, invest, trade,
 * withdraw or launch a raise.
 */

beforeEach(function (): void {
    $this->officer = AccountFreezeFixture::officer();
    $this->body = fn (string $reason = 'Provider fraud alert FA-2291 on the payout destination.', ?string $request = null): array => [
        'reason' => $reason, 'request_id' => $request ?? (string) Str::uuid()];
});

it('freezes an Investor from their 360 with a reason, shows who and why, and reactivates them with another', function (): void {
    $investor = InvestorWalletFixture::ready();
    $partyId = $investor['party']->id;
    $this->actingAs($this->officer)->get(route('staff.investors.index', ['investor' => $partyId]))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('party.freeze', null)->where('party.restrictions', [])
            ->where('party.actions', ['freeze' => ['url' => '/admin/accounts/'.$partyId.'/freeze', 'method' => 'post']]));

    $this->from('/admin/investors?investor='.$partyId)->actingAs($this->officer)
        ->post(route('staff.accounts.freeze', ['party' => $partyId]), ($this->body)())
        ->assertRedirect('/admin/investors?investor='.$partyId)->assertSessionHasNoErrors();

    $freeze = AccountFreeze::query()->sole();
    expect($freeze->only(['party_id', 'action', 'reason', 'actor_user_id']))->toBe(['party_id' => $partyId, 'action' => 'freeze',
        'reason' => 'Provider fraud alert FA-2291 on the payout destination.', 'actor_user_id' => $this->officer->id])
        ->and(DB::table('command_operations')->where('command', 'account.freeze')->where('target_type', 'party')->where('target_id', $partyId)->count())->toBe(1);
    $this->actingAs($this->officer)->get(route('staff.investors.index', ['investor' => $partyId]))->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('party.freeze', ['actor' => $this->officer->name, 'at' => $freeze->created_at->toIso8601String(), 'reason' => 'Provider fraud alert FA-2291 on the payout destination.'])
            ->where('party.actions', ['release' => ['url' => '/admin/accounts/'.$partyId.'/release', 'method' => 'post']])
            ->where('party.restrictions.0.kind', 'freeze')->where('party.restrictions.0.actor', $this->officer->name)
            ->where('party.restrictions.0.action', ['code' => 'account.freeze', 'label' => 'Account frozen', 'tone' => 'red'])
            ->where('directory.rows.0.frozen', true)
            ->where('chips', fn (Collection $chips): bool => $chips->pluck('count', 'key')->get('frozen') === 1));
    $this->actingAs($this->officer)->get(route('staff.investors.index', ['chip' => 'frozen']))->assertInertia(fn (Assert $page) => $page->where('total', 1));

    $this->actingAs($this->officer)->post(route('staff.accounts.release', ['party' => $partyId]), ($this->body)('Provider closed FA-2291 as a false positive.'))
        ->assertSessionHasNoErrors();
    expect(app(AccountFreezes::class)->isFrozen($partyId))->toBeFalse()->and(AccountFreeze::query()->count())->toBe(2);
    $this->actingAs($this->officer)->get(route('staff.investors.index', ['investor' => $partyId]))
        ->assertInertia(fn (Assert $page) => $page->where('party.freeze', null)->where('directory.rows.0.frozen', false)
            ->where('party.restrictions', fn (Collection $trail): bool => $trail->pluck('kind')->all() === ['release', 'freeze']
                && $trail->first()['reason'] === 'Provider closed FA-2291 as a false positive.'));
    $this->actingAs($this->officer)->get(route('staff.events.index'))->assertOk();
});

it('stops deposits and withdrawals while frozen and lets them run again once reactivated', function (): void {
    $investor = InvestorWalletFixture::funded();
    AccountFreezeFixture::freeze($investor['party']->id, $this->officer);

    expect(InvestorWalletFixture::deposit($investor)['code'])->toBe('RESTRICTION_ACTIVE')
        ->and(InvestorWalletFixture::withdraw($investor, '10000')['code'])->toBe('RESTRICTION_ACTIVE');
    $page = [];
    $this->actingAs($investor['user'])->get(route('investor.wallet'))->assertOk()
        ->assertInertia(function (Assert $inertia) use (&$page): void {
            $page = $inertia->toArray()['props'];
        });
    expect($page['wallet']['status'])->toBe('restricted')->and($page['allowed_actions'])->toBe([])
        ->and($page['wallet']['restriction']['since'])->toBe(AccountFreeze::query()->sole()->created_at->toIso8601String());

    AccountFreezeFixture::release($investor['party']->id, $this->officer);
    expect(InvestorWalletFixture::deposit($investor)['code'])->toBe('DEPOSIT_INTENT_RECORDED')
        ->and(WalletDepositIntent::query()->count())->toBe(2);
});

it('freezes a Business and an Audit Partner from their 360s, and marks the partner in the registry', function (): void {
    $business = BusinessProfile::factory()->create();
    AccountFreezeFixture::freeze($business->entity_party_id, $this->officer);
    $this->actingAs($this->officer)->get(route('staff.businesses.index', ['business' => $business->id]))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('party.freeze.actor', $this->officer->name)
            ->where('party.actions', ['release' => ['url' => '/admin/accounts/'.$business->entity_party_id.'/release', 'method' => 'post']]));

    $partner = AuditorFixture::make();
    $this->actingAs($this->officer)->get(route('staff.auditors.index', ['auditor' => $partner['party']->id]))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('party.actions.freeze', ['url' => '/admin/accounts/'.$partner['party']->id.'/freeze', 'method' => 'post'])
            ->where('directory.rows.0.frozen', false));
    AccountFreezeFixture::freeze($partner['party']->id, $this->officer);
    $this->actingAs($this->officer)->get(route('staff.auditors.index', ['auditor' => $partner['party']->id]))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('directory.rows.0.frozen', true)->where('party.freeze.actor', $this->officer->name)
            ->where('party.actions', fn (Collection $actions): bool => $actions->has('release') && ! $actions->has('freeze')));
});

it('refuses what it cannot do, says why on the reason, and replays a repeated request', function (): void {
    $investor = InvestorWalletFixture::ready();
    $partyId = $investor['party']->id;
    $post = fn (string $command, string $party, array $body, ?User $as = null) => $this->actingAs($as ?? $this->officer)
        ->post(route('staff.accounts.'.$command, ['party' => $party]), $body);

    $post('freeze', $partyId, ($this->body)(''))->assertSessionHasErrors(['reason' => 'Write the reason. It is recorded with your name.']);
    $post('freeze', $partyId, ($this->body)('   '))->assertSessionHasErrors(['reason' => 'Write the reason. It is recorded with your name.']);
    $post('release', $partyId, ($this->body)())->assertSessionHasErrors(['reason' => 'This account is not frozen. Refresh the page.']);
    $post('freeze', strtolower((string) Str::ulid()), ($this->body)())->assertSessionHasErrors(['reason' => 'This account no longer exists.']);

    $request = (string) Str::uuid();
    $post('freeze', $partyId, ($this->body)(request: $request))->assertSessionHasNoErrors();
    $post('freeze', $partyId, ($this->body)(request: $request))->assertSessionHasNoErrors();
    expect(AccountFreeze::query()->count())->toBe(1);
    $post('freeze', $partyId, ($this->body)())->assertSessionHasErrors(['reason' => 'This account is already frozen. Refresh the page.']);

    $colleague = User::factory()->withTwoFactor()->create(['party_id' => Party::factory()]);
    StaffFixture::provision($colleague, ['treasury'], 'Treasury desk.');
    $post('release', $partyId, ($this->body)(), $colleague)->assertForbidden();
    $this->actingAs($colleague)->get(route('staff.investors.index', ['investor' => $partyId]))->assertForbidden();

    expect(app(FreezeAccount::class)->freeze($this->officer->id, $partyId, '  ', (string) Str::uuid()))
        ->toBe(['status' => 'rejected', 'code' => 'REASON_REQUIRED', 'data' => []])
        ->and(app(FreezeAccount::class)->release($this->officer->id, strtolower((string) Str::ulid()), 'Cleared.', (string) Str::uuid()))
        ->toBe(['status' => 'rejected', 'code' => 'PARTY_NOT_FOUND', 'data' => []])
        // Last: the trigger's error aborts the test's transaction.
        ->and(fn () => AccountFreeze::query()->sole()->forceFill(['reason' => 'changed'])->save())->toThrow(QueryException::class);
});

it('shows an account’s freeze over the API without offering the commands', function (): void {
    $investor = InvestorWalletFixture::ready();
    AccountFreezeFixture::freeze($investor['party']->id, $this->officer);
    Sanctum::actingAs($this->officer, ['staff:investors:read']);

    $this->getJson('/api/v1/staff/investors?investor='.$investor['party']->id)->assertOk()
        ->assertJsonPath('data.party.freeze.actor', $this->officer->name)->assertJsonPath('data.party.actions', [])
        ->assertJsonPath('data.directory.rows.0.frozen', true);
    expect(app(AccountFreezes::class)->frozen([]))->toBe([])
        ->and(app(AccountFreezes::class)->frozen([strtoupper($investor['party']->id), (string) Str::ulid()]))->toBe([$investor['party']->id]);
});
