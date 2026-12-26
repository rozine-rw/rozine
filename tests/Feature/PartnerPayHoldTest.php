<?php

declare(strict_types=1);

use App\Application\Auditor\Contracts\PartnerPay;
use App\Models\AuditPartnerCredit;
use App\Models\Party;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\PrimaryIssuanceFixture;
use Tests\Support\StaffFixture;

use function Pest\Laravel\actingAs;

/*
 * Finance's fee sweep and Audit Partner pay (#824; BRS LED-R06, FEE-R02; Erastus, 4 Dec 2026: view
 * and hold only). Finance shows each fee stream Rozine earned, swept (none: no operating account is
 * connected) and awaiting the daily sweep, and what each Audit Partner is owed. Treasury and
 * Super-admins put a partner's pay on hold with a reason and release it with another; nothing
 * moves money.
 */

beforeEach(function (): void {
    $this->withoutVite();
    $this->treasury = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($this->treasury, ['treasury'], 'Treasury desk.');
    $this->body = fn (string $reason = 'Licence renewal under review with ICPAR.', ?string $request = null): array => [
        'reason' => $reason, 'request_id' => $request ?? (string) Str::uuid()];
});

/** @return array<string, mixed> the Finance page's props for this viewer */
function financeProps(User $viewer): array
{
    $props = [];
    actingAs($viewer)->get(route('staff.sections.show', ['section' => 'finance']))->assertOk()
        ->assertInertia(function (Assert $page) use (&$props): Assert {
            $props = $page->toArray()['props'];

            return $page;
        });

    return $props;
}

it('shows each fee stream earned, swept and awaiting the sweep, and what each Audit Partner is owed', function (): void {
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00');
    $credit = AuditPartnerCredit::query()->sole();
    $partner = User::query()->where('party_id', $credit->auditor_party_id)->sole();
    $props = financeProps($this->treasury);
    /** @var list<array{key: string, collected: array{currency: string, amount: string}|null}> $streams */
    $streams = $props['streams'];
    $collected = array_column($streams, 'collected', 'key');

    expect(array_column($props['sweep'], 'key'))->toBe(['platform_fee', 'spread', 'deposit_fees', 'earnings_fee', 'resale_fee', 'withdrawal_fee', 'repayment_fee']);
    foreach ($props['sweep'] as $row) {
        expect($row['earned'])->toBe($collected[$row['key']])->and($row['swept'])->toBe(['currency' => 'RWF', 'amount' => '0'])
            ->and($row['awaiting'])->toBe($row['earned']);
    }
    expect($props['partner_pay'])->toBe([['party_id' => $credit->auditor_party_id, 'name' => $partner->name, 'credits' => 1,
        'owed' => ['currency' => 'RWF', 'amount' => '86400'], 'paid' => ['currency' => 'RWF', 'amount' => '0'], 'hold' => null,
        'actions' => ['hold' => ['url' => '/admin/finance/partner-pay/'.$credit->auditor_party_id.'/hold', 'method' => 'post']]]]);

    // A period narrows the revenue figures, never the sweep, which counts since the ledger began.
    $this->actingAs($this->treasury)->get(route('staff.sections.show', ['section' => 'finance', 'from' => '2020-01-01', 'to' => '2020-01-31']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('figures.primary.amount', '0')->where('sweep', $props['sweep']));

    // Only whoever may read the ledger sees either; only Treasury and Super-admins may hold.
    $analyst = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($analyst, ['analyst'], 'Analyst desk.');
    $compliance = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($compliance, ['compliance'], 'Compliance desk.');
    expect(financeProps($analyst))->not->toHaveKeys(['sweep', 'partner_pay'])
        ->and(financeProps($compliance)['partner_pay'][0]['actions'])->toBe([]);
});

it('holds an Audit Partner\'s pay with a reason, shows who and why, and releases it with another', function (): void {
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00');
    $partyId = (string) AuditPartnerCredit::query()->sole()->auditor_party_id;

    $this->from('/admin/finance')->actingAs($this->treasury)->post(route('staff.partner-pay.hold', ['party' => $partyId]), ($this->body)())
        ->assertRedirect('/admin/finance')->assertSessionHasNoErrors();
    $hold = DB::table('partner_pay_holds')->sole();
    expect([$hold->party_id, $hold->action, $hold->reason, $hold->actor_user_id])
        ->toBe([$partyId, 'hold', 'Licence renewal under review with ICPAR.', $this->treasury->id])
        ->and(DB::table('command_operations')->where('command', 'partner_pay.hold')->where('target_id', $partyId)->count())->toBe(1);
    $row = financeProps($this->treasury)['partner_pay'][0];
    expect($row['hold']['actor'])->toBe($this->treasury->name)->and($row['hold']['reason'])->toBe('Licence renewal under review with ICPAR.')
        ->and($row['hold']['at'])->toBeString()->not->toBe('')
        ->and($row['actions'])->toBe(['release' => ['url' => '/admin/finance/partner-pay/'.$partyId.'/release', 'method' => 'post']])
        // Holding moves no money: the partner is still owed the same.
        ->and($row['owed'])->toBe(['currency' => 'RWF', 'amount' => '86400']);

    $this->actingAs($this->treasury)->post(route('staff.partner-pay.release', ['party' => $partyId]), ($this->body)('ICPAR renewed the licence.'))
        ->assertSessionHasNoErrors();
    expect(financeProps($this->treasury)['partner_pay'][0]['hold'])->toBeNull()
        ->and(DB::table('partner_pay_holds')->orderBy('created_at')->pluck('action')->all())->toBe(['hold', 'release']);
    // The trail is read by those who hold `activity.view` (Super-admin, Compliance, CMA supervisor), not Treasury.
    $compliance = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($compliance, ['compliance'], 'Compliance desk.');
    $this->actingAs($compliance)->get(route('staff.events.index'))->assertOk();
});

it('refuses a hold without a reason, twice, on a partner owed nothing, or by staff without the permission', function (): void {
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00');
    $partyId = (string) AuditPartnerCredit::query()->sole()->auditor_party_id;
    $post = fn (string $command, string $party, array $body, ?User $as = null) => $this->actingAs($as ?? $this->treasury)
        ->post(route('staff.partner-pay.'.$command, ['party' => $party]), $body);

    $post('hold', $partyId, ($this->body)(''))->assertSessionHasErrors(['reason' => 'Write the reason. It is recorded with your name.']);
    $post('release', $partyId, ($this->body)())->assertSessionHasErrors(['reason' => "This partner's pay is not on hold. Refresh the page."]);
    $post('hold', (string) Party::factory()->create()->id, ($this->body)())
        ->assertSessionHasErrors(['reason' => 'Rozine owes this partner nothing, so there is no pay to hold.']);
    $post('hold', strtolower((string) Str::ulid()), ($this->body)())
        ->assertSessionHasErrors(['reason' => 'Rozine owes this partner nothing, so there is no pay to hold.']);

    $request = (string) Str::uuid();
    $post('hold', $partyId, ($this->body)(request: $request))->assertSessionHasNoErrors();
    $post('hold', $partyId, ($this->body)(request: $request))->assertSessionHasNoErrors();
    expect(DB::table('partner_pay_holds')->count())->toBe(1);
    $post('hold', $partyId, ($this->body)())->assertSessionHasErrors(['reason' => "This partner's pay is already on hold. Refresh the page."]);

    $compliance = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($compliance, ['compliance'], 'Compliance desk.');
    $post('release', $partyId, ($this->body)(), $compliance)->assertForbidden();

    expect(app(PartnerPay::class)->hold($this->treasury->id, $partyId, '  ', (string) Str::uuid()))
        ->toBe(['status' => 'rejected', 'code' => 'REASON_REQUIRED', 'data' => []]);
});

it('keeps pay holds append-only and refuses a rollback once one is on record', function (): void {
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00');
    $partyId = (string) AuditPartnerCredit::query()->sole()->auditor_party_id;
    $migration = require database_path('migrations/2026_12_04_080000_create_partner_pay_holds.php');
    $this->actingAs($this->treasury)->post(route('staff.partner-pay.hold', ['party' => $partyId]), ($this->body)())->assertSessionHasNoErrors();

    expect(fn () => $migration->down())->toThrow(RuntimeException::class, 'Partner pay holds are on record; rollback is refused')
        // Last: the trigger's error aborts the test's transaction.
        ->and(fn () => DB::table('partner_pay_holds')->update(['reason' => 'changed']))->toThrow(QueryException::class, 'PARTNER_PAY_HOLD_APPEND_ONLY');
});
