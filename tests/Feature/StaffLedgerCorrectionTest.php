<?php

declare(strict_types=1);

use App\Application\Operations\CorrectLedgerEntry;
use App\Application\Wallet\ApplyBusinessProviderOutcome;
use App\Application\Wallet\Contracts\SyntheticEventSigner;
use App\Application\Wallet\RecordBusinessDeposit;
use App\Domain\Identity\StaffPermission;
use App\Domain\Wallet\JournalEntry;
use App\Domain\Wallet\WalletMoney;
use App\Domain\Wallet\WalletViolation;
use App\Models\BusinessDepositIntent;
use App\Models\BusinessFundingMethod;
use App\Models\BusinessProfile;
use App\Models\DepositPolicy;
use App\Models\LedgerCorrection;
use App\Models\LedgerEntry;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Sanctum\Sanctum;
use Tests\Support\BusinessAuthorityFixture;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\StaffFixture;

/*
 * Manual ledger correction as a linked entry (#814; BRS ADM-R02, GEN-R05, FEE-R03): Treasury and
 * Super-admins correct an entry with a new entry on its wallet, never by changing it. A credit pays
 * the customer from Rozine's own funds; a debit takes back what was credited in error. Each needs a
 * written reason, recorded with the staff member's name, and both entries link to each other.
 */

/** @param list<string> $roles */
function correctionStaff(array $roles, string $name = 'Grace Treasury'): User
{
    $user = User::factory()->withTwoFactor()->create(['name' => $name]);
    StaffFixture::provision($user, $roles, 'Ledger correction assignment.');

    return $user;
}

beforeEach(function (): void {
    $this->freezeSecond();
    InvestorWalletFixture::policy(fee: '0', minimum: '1000');
    $this->investor = InvestorWalletFixture::ready();
    $intent = InvestorWalletFixture::deposit($this->investor, '50000')['data']['intent_id'];
    InvestorWalletFixture::settle($intent);
    $this->entry = (string) LedgerEntry::query()->where('kind', 'deposit_credit')->value('id');
    $this->treasury = correctionStaff(['treasury']);
    $this->body = fn (string $direction = 'credit', string $amount = '5000', string $reason = 'Provider fee charged twice, ticket T-1042.', ?string $request = null): array => [
        'direction' => $direction, 'amount' => $amount, 'reason' => $reason, 'request_id' => $request ?? (string) Str::uuid()];
    $this->available = function (): string {
        $props = [];
        $this->actingAs($this->investor['user'])->get(route('investor.wallet'))->assertOk()
            ->assertInertia(function (Assert $page) use (&$props): void {
                $props = $page->toArray()['props'];
            });

        return (string) $props['wallet']['breakdown']['available']['amount'];
    };
});

it('pays an Investor back from Rozine’s own funds with a new entry linked both ways, naming who and why', function (): void {
    $this->actingAs($this->treasury)->get(route('staff.ledger.index', ['entry' => $this->entry]))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('entry.actions.correct', ['url' => '/admin/ledger/'.$this->entry.'/corrections', 'method' => 'post'])
            ->where('entry.contra_by', null));

    $this->from('/admin/ledger?entry='.$this->entry)->actingAs($this->treasury)
        ->post(route('staff.ledger.correct', ['entry' => $this->entry]), ($this->body)())
        ->assertRedirect('/admin/ledger?entry='.$this->entry)->assertSessionHasNoErrors();

    $correction = LedgerEntry::query()->where('kind', 'investor_correction')->sole();
    $row = LedgerCorrection::query()->sole();
    expect([$correction->source_type, $correction->source_id, $correction->getAttribute('wallet_owner')])->toBe(['ledger_entry', $this->entry, 'investor'])
        ->and($row->only(['entry_id', 'corrects_entry_id', 'direction', 'amount', 'reason', 'actor_user_id']))->toBe(['entry_id' => $correction->id,
            'corrects_entry_id' => $this->entry, 'direction' => 'credit', 'amount' => '5000', 'reason' => 'Provider fee charged twice, ticket T-1042.',
            'actor_user_id' => $this->treasury->id])
        ->and(DB::table('command_operations')->where('command', 'ledger.correct')->where('target_type', 'ledger_entry')->where('target_id', $this->entry)->count())->toBe(1)
        ->and(($this->available)())->toBe('55000');

    $this->actingAs($this->treasury)->get(route('staff.ledger.index', ['entry' => $this->entry]))
        ->assertInertia(fn (Assert $page) => $page->where('entry.actions.correct', null)
            ->where('entry.contra_by', ['id' => $correction->id, 'link' => ['url' => '/admin/ledger?entry='.$correction->id, 'method' => 'get']])
            ->where('entries.0.kind', 'contra'));
    $this->actingAs($this->treasury)->get(route('staff.ledger.index', ['entry' => $correction->id]))
        ->assertInertia(fn (Assert $page) => $page->where('entry.kind', 'contra')
            ->where('entry.contra_of', ['id' => $this->entry, 'link' => ['url' => '/admin/ledger?entry='.$this->entry, 'method' => 'get']])
            ->where('entry.posted_by', ['actor' => 'Grace Treasury', 'at' => $correction->created_at->utc()->toIso8601String(),
                'reason' => 'Provider fee charged twice, ticket T-1042.'])
            ->where('entry.from', 'Rozine compensation (own funds)')
            ->where('entry.postings.0.account_code', 'RZN-CMP')
            ->where('entry.actions.correct', ['url' => '/admin/ledger/'.$correction->id.'/corrections', 'method' => 'post']));
    $events = [];
    $this->actingAs(correctionStaff(['compliance'], 'Diane Compliance'))->get(route('staff.events.index'))->assertOk()
        ->assertInertia(function (Assert $page) use (&$events): void {
            $events = $page->toArray()['props']['events'];
        });
    expect(array_values(array_filter(array_column($events, 'action'), fn (array $action): bool => $action['code'] === 'ledger.correct')))
        ->toBe([['code' => 'ledger.correct', 'label' => 'Corrected a ledger entry', 'tone' => 'amber']]);
});

it('takes back money credited in error, never below the available balance, and corrects an entry once', function (): void {
    $post = fn (array $body, ?string $entry = null) => $this->actingAs($this->treasury)
        ->post(route('staff.ledger.correct', ['entry' => $entry ?? $this->entry]), $body);

    $post(($this->body)('debit', '50001'))->assertSessionHasErrors(['reason' => 'The wallet’s available balance is lower than this. Take back no more than it holds.']);
    $post(($this->body)('debit', '20000'))->assertSessionHasNoErrors();
    expect(($this->available)())->toBe('30000');
    $post(($this->body)('credit', '100'))->assertSessionHasErrors(['reason' => 'This entry is already corrected. Refresh the page.']);

    $correction = (string) LedgerEntry::query()->where('kind', 'investor_correction')->value('id');
    $post(($this->body)('credit', '20000'), $correction)->assertSessionHasNoErrors();
    expect(($this->available)())->toBe('50000')->and(LedgerCorrection::query()->count())->toBe(2);
});

it('corrects a Business wallet entry the same way', function (): void {
    $authority = BusinessAuthorityFixture::make();
    BusinessAuthorityFixture::configure($authority);
    $business = BusinessProfile::query()->where('entity_party_id', $authority['entity'])->firstOrFail();
    DepositPolicy::factory()->create(['fee' => '0', 'minimum' => '1000', 'maximum' => '1000000']);
    $method = BusinessFundingMethod::factory()->create(['business_id' => $business->id]);
    $result = app(RecordBusinessDeposit::class)->handle($authority['users'][0]->id, 1, $business->id, (string) Str::uuid(),
        ['currency' => 'RWF', 'amount' => '40000'], $method->id);
    $intent = BusinessDepositIntent::query()->whereKey((string) $result['data']['intent_id'])->sole();
    app(ApplyBusinessProviderOutcome::class)->handle(app(SyntheticEventSigner::class)->sign(['provider' => 'synthetic',
        'event_id' => 'synthetic-event-'.Str::lower(Str::random(12)), 'reference' => $intent->provider_reference, 'state' => 'succeeded',
        'amount' => '40000', 'currency' => 'RWF', 'environment' => 'testing', 'observed_at' => now('UTC')->startOfSecond()->format(DATE_ATOM)]));
    $entry = (string) LedgerEntry::query()->where('kind', 'business_deposit_credit')->value('id');

    $this->actingAs(correctionStaff(['superadmin'], 'Sam Super'))->post(route('staff.ledger.correct', ['entry' => $entry]), ($this->body)('debit', '1500'))
        ->assertSessionHasNoErrors();

    $correction = LedgerEntry::query()->where('kind', 'business_correction')->sole();
    expect($correction->getAttribute('wallet_owner'))->toBe('business')->and($correction->wallet_id)->toBe($intent->wallet_id);
    $props = $this->actingAs($authority['users'][0])->get(route('business.wallet.show', $business->id))->assertOk()->viewData('page')['props'];
    expect($props['wallet']['available'])->toBe(['currency' => 'RWF', 'amount' => '38500']);
});

it('refuses what it cannot do, says why on the reason, and replays a repeated request', function (): void {
    $post = fn (array $body, ?User $as = null) => $this->actingAs($as ?? $this->treasury)
        ->post(route('staff.ledger.correct', ['entry' => $this->entry]), $body);
    $service = app(CorrectLedgerEntry::class);
    $refused = fn (string $code): array => ['status' => 'rejected', 'code' => $code, 'data' => []];

    $post(($this->body)(reason: ''))->assertSessionHasErrors(['reason' => 'Write the reason. It is recorded with your name.']);
    $post(($this->body)(reason: '   '))->assertSessionHasErrors(['reason' => 'Write the reason. It is recorded with your name.']);
    $post(($this->body)(direction: 'sideways'))->assertSessionHasErrors(['direction' => 'Choose whether to pay the customer or take money back.']);
    $post(($this->body)(amount: '12.50'))->assertSessionHasErrors(['reason' => 'Enter a whole RWF amount of at most 12 digits.']);
    $this->actingAs($this->treasury)->post(route('staff.ledger.correct', ['entry' => strtolower((string) Str::ulid())]), ($this->body)())
        ->assertSessionHasErrors(['reason' => 'This ledger entry no longer exists.']);
    expect($service->handle($this->treasury->id, $this->entry, 'sideways', '100', 'Reason.', (string) Str::uuid()))->toBe($refused('DIRECTION_INVALID'))
        ->and($service->handle($this->treasury->id, $this->entry, 'credit', '0', 'Reason.', (string) Str::uuid()))->toBe($refused('AMOUNT_INVALID'))
        ->and($service->handle($this->treasury->id, $this->entry, 'credit', '100', '   ', (string) Str::uuid()))->toBe($refused('REASON_REQUIRED'));

    foreach (['compliance', 'analyst', 'approver'] as $role) {
        $post(($this->body)(), correctionStaff([$role], ucfirst($role)))->assertForbidden();
    }
    $this->actingAs(correctionStaff(['compliance'], 'Cleo Compliance'))->get(route('staff.ledger.index', ['entry' => $this->entry]))
        ->assertInertia(fn (Assert $page) => $page->where('entry.actions.correct', null));

    $request = (string) Str::uuid();
    $post(($this->body)(request: $request))->assertSessionHasNoErrors();
    $post(($this->body)(request: $request))->assertSessionHasNoErrors();
    expect(LedgerCorrection::query()->count())->toBe(1)
        ->and(StaffFixture::permissions(['treasury']))->toContain('ledger.correct')
        ->and(StaffFixture::permissions(['superadmin']))->toContain('ledger.correct')
        ->and(StaffFixture::permissions(['compliance']))->not->toContain('ledger.correct')
        ->and(array_column(StaffPermission::withheld(), 'key'))->not->toContain('ledger.correct')
        ->and(fn () => JournalEntry::correction('auditor', 'credit', WalletMoney::of('1')))->toThrow(WalletViolation::class)
        ->and(fn () => JournalEntry::correction('investor', 'sideways', WalletMoney::of('1')))->toThrow(WalletViolation::class)
        // Last: the trigger's error aborts the test's transaction.
        ->and(fn () => LedgerCorrection::query()->sole()->forceFill(['reason' => 'changed'])->save())->toThrow(QueryException::class);
});

it('shows the correction over the API without offering the command', function (): void {
    app(CorrectLedgerEntry::class)->handle($this->treasury->id, $this->entry, 'credit', '700', 'Reason.', (string) Str::uuid());
    Sanctum::actingAs($this->treasury, ['staff:ledger:read']);

    $this->getJson('/api/v1/staff/ledger?entry='.$this->entry)->assertOk()
        ->assertJsonPath('data.entry.actions.correct', null)
        ->assertJsonPath('data.entry.contra_by.id', (string) LedgerEntry::query()->where('kind', 'investor_correction')->value('id'));
});
