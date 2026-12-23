<?php

declare(strict_types=1);

use App\Application\Business\Contracts\BusinessCampaignStore;
use App\Application\Operations\Contracts\PolicySettings;
use App\Application\Primary\Contracts\CampaignReservationSummary;
use App\Application\Primary\Contracts\PrimaryCheckout;
use App\Application\Primary\Contracts\PrimaryFunding;
use App\Application\Primary\Contracts\PrimaryReservations;
use App\Application\Wallet\Contracts\PrimaryReturnedCash;
use App\Application\Wallet\PostingSource;
use App\Domain\Operations\CommandRejection;
use App\Domain\Wallet\WalletMoney;
use App\Domain\Wallet\WalletViolation;
use App\Infrastructure\Primary\RetainedHeldClaimRelease;
use App\Infrastructure\Primary\RetainedPrimaryReservation;
use App\Models\BusinessCampaignClosure;
use App\Models\Disbursement;
use App\Models\LedgerEntry;
use App\Models\PartyNotice;
use App\Models\PrimaryHolding;
use App\Models\PrimaryReservationRecord;
use App\Models\PrimaryReservationVersion;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\PrimaryHoldingFixture;
use Tests\Support\PrimaryIssuanceFixture;
use Tests\Support\PrimaryReservationFixture;
use Tests\Support\StaffFixture;

/**
 * BRS v3.0 INV-R03 / LED-R02: an Investor may withdraw a commitment, for a full refund, at any time
 * until the raise reaches 100%. The hold is released at once, the units go back on offer, and from
 * 100% on the commitment is final.
 */
beforeEach(function (): void {
    Notification::fake();
    $this->freezeSecond();
    InvestorWalletFixture::policy(maximum: null);
    $this->campaign = PrimaryReservationFixture::campaign();
    $this->checkout = app(PrimaryCheckout::class);
    $this->commit = function (array $investor, string $units): array {
        $held = $this->checkout->reserve($investor['user']->id, 1, $this->campaign->id, $units, (string) Str::uuid(), PrimaryReservationFixture::terms(...));
        $root = PrimaryReservationRecord::query()->whereKey($held['data']['reservation_id'])->sole();
        $version = PrimaryReservationVersion::query()->where('primary_reservation_id', $root->id)->sole()->payload;
        $confirmed = $this->checkout->confirm($investor['user']->id, 1, $this->campaign->id, $root->id, 1, $version['terms']['disclosure_version'],
            $version['disclosure_sha256'], (string) Str::uuid(), PrimaryReservationFixture::terms(...));

        return ['root' => $root, 'commitment' => (string) $confirmed['data']['commitment_id']];
    };
    $this->investor = PrimaryReservationFixture::investor();
    ['root' => $this->root, 'commitment' => $this->commitment] = ($this->commit)($this->investor, '3');
    $this->withdraw = fn (?string $requestId = null, ?string $commitment = null) => $this->actingAs($this->investor['user'])
        ->postJson(route('investor.primary.cancel', ['commitment' => $commitment ?? $this->commitment]), ['request_id' => $requestId ?? (string) Str::uuid(),
            'identity_context_revision' => 1, 'commitment_id' => $commitment ?? $this->commitment, 'expected_commitment_revision' => 2]);
    $this->available = fn (): string => (string) DB::table('ledger_lines')->join('ledger_accounts', 'ledger_accounts.id', 'ledger_lines.account_id')
        ->where('ledger_accounts.kind', 'investor_available')->where('ledger_accounts.wallet_id', LedgerEntry::query()
        ->where('source_id', $this->root->id)->value('wallet_id'))
        ->selectRaw("COALESCE(SUM(CASE WHEN ledger_lines.direction = 'credit' THEN ledger_lines.amount ELSE -ledger_lines.amount END), 0)::bigint AS balance")
        ->value('balance');
});

it('offers the withdrawal on a commitment below 100% and refunds it in full, fee-free, back to Available', function (): void {
    $page = $this->actingAs($this->investor['user'])->get(route('investor.commitments.show', $this->commitment))->assertOk()->viewData('page')['props'];
    expect($page['allowed_actions'])->toBe(['primary.cancel'])
        ->and($page['commitment']['allowed_actions'])->toBe(['primary.cancel'])
        ->and($page['commitment']['actions']['cancel'])->toBe(['url' => '/investor/commitments/'.$this->commitment.'/cancel', 'method' => 'post']);
    $before = ($this->available)();
    $requestId = (string) Str::uuid();

    ($this->withdraw)($requestId)->assertOk()->assertJsonPath('code', 'COMMITMENT_REFUNDED')
        ->assertJsonPath('data.receipt.commitment_id', $this->commitment)->assertJsonPath('data.receipt.amount', '15000')
        ->assertJsonPath('data.receipt.fee', '0')->assertJsonPath('data.next', null);

    expect(($this->available)())->toBe((string) ((int) $before + 15000))
        ->and(PartyNotice::query()->where('kind', 'primary.refunded')->exists())->toBeFalse()
        ->and(DB::table('primary_held_claim_releases')->where('primary_reservation_id', $this->root->id)->sole()->commit_entry_id)
        ->toBe(LedgerEntry::query()->where('source_id', $this->root->id)->where('kind', 'primary_commit')->value('id'));
    $this->get(route('investor.commitments.show', $this->commitment))->assertOk()
        ->assertInertia(fn ($page) => $page->where('commitment.state', 'cancelled')->where('commitment.cancelled_by', 'investor')
            ->where('commitment.refund.request_id', $requestId)->where('allowed_actions', [])->where('commitment.actions.cancel', null));
    $this->getJson(route('investor.primary.operations.show', ['campaign' => $this->campaign->id, 'request_id' => $requestId,
        'identity_context_revision' => 1, 'command' => 'primary.cancel', 'reservation' => $this->root->id]))
        ->assertOk()->assertJsonPath('code', 'COMMITMENT_REFUNDED');
});

it('puts the withdrawn units back on offer for the next Investor', function (): void {
    ($this->withdraw)()->assertOk();
    $summary = app(CampaignReservationSummary::class)->read($this->campaign->id, now('UTC')->toDateTimeImmutable());
    expect([$summary['committed_units'], $summary['occupied_units'], $summary['returned_units']])->toBe(['0', '0', '3']);

    $next = ($this->commit)(PrimaryReservationFixture::investor(), '2');
    expect($next['root']->payload['ordinals'])->toBe([['first' => '1', 'last' => '2']])
        ->and(DB::table('primary_held_claim_generations')->where('previous_reservation_id', $this->root->id)->count())->toBe(2);
});

it('replays a withdrawal by its request id and refuses a second one as already withdrawn', function (): void {
    $requestId = (string) Str::uuid();
    $first = ($this->withdraw)($requestId)->assertOk()->json('operation_id');

    ($this->withdraw)($requestId)->assertOk()->assertJsonPath('operation_id', $first);
    ($this->withdraw)()->assertConflict()->assertJsonPath('code', 'COMMITMENT_WITHDRAWN');
    expect(LedgerEntry::query()->where('kind', 'primary_refund')->count())->toBe(1);
});

it('lets a commitment be withdrawn in its 12-hour cooling-off even once the raise reaches 100% (INV-R08)', function (): void {
    $units = (int) ((int) $this->campaign->principal / 5000);
    ($this->commit)(PrimaryReservationFixture::investor(), (string) intdiv($units, 2));
    ($this->commit)(PrimaryReservationFixture::investor(), (string) (intdiv($units, 2) - 3));
    $this->travel(PrimaryReservations::COOLING_OFF_HOURS)->hours();
    $this->travel(-1)->seconds();

    // At 100% the page names the cooling-off's end, the very second the withdrawal stops being offered (QA #1055).
    $this->actingAs($this->investor['user'])->get(route('investor.commitments.show', $this->commitment))->assertOk()
        ->assertInertia(fn ($page) => $page->where('allowed_actions', ['primary.cancel'])
            ->where('commitment.cooling_off_until', now()->addSecond()->utc()->toIso8601String()));
    ($this->withdraw)()->assertOk();
    expect(LedgerEntry::query()->where('kind', 'primary_refund')->count())->toBe(1);
});

it('keeps a commitment to the review window it was made under when the founders lengthen it later (INV-R08, Erastus 14 Dec 2026)', function (): void {
    $this->travel(1)->seconds();
    $first = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($first, ['superadmin', 'founder'], 'Policy change assignment.');
    $second = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($second, ['founder'], 'Policy change assignment.');
    $this->actingAs($first)->post('/admin/policies/changes', ['request_id' => (string) Str::uuid(), 'key' => 'cooling_off_hours', 'value' => '48',
        'reason' => 'The CMA asked for a longer review window.'])->assertSessionHasNoErrors();
    $change = (string) DB::table('policy_changes')->where('setting_key', 'cooling_off_hours')->value('id');
    // The proposal is the first founder's approval, so only the second approves.
    $this->actingAs($second)->post("/admin/policies/changes/{$change}/approve", ['request_id' => (string) Str::uuid(), 'reason' => 'Agreed.'])
        ->assertSessionHasNoErrors();
    expect(app(PolicySettings::class)->value('cooling_off_hours'))->toBe(48);

    $units = (int) ((int) $this->campaign->principal / 5000);
    ($this->commit)(PrimaryReservationFixture::investor(), (string) intdiv($units, 2));
    ($this->commit)(PrimaryReservationFixture::investor(), (string) (intdiv($units, 2) - 3));
    $this->travel(PrimaryReservations::COOLING_OFF_HOURS)->hours();

    $this->actingAs($this->investor['user'])->get(route('investor.commitments.show', $this->commitment))->assertOk()
        ->assertInertia(fn ($page) => $page->where('allowed_actions', [])->where('commitment.cooling_off_until', null));
    ($this->withdraw)()->assertConflict()->assertJsonPath('code', 'COMMITMENT_LOCKED');
});

it('gives a commitment made under a longer review window that whole window (INV-R08)', function (): void {
    DB::table('policy_settings')->upsert([['key' => 'cooling_off_hours', 'value' => 48, 'revision' => 2, 'updated_at' => now()]], ['key'], ['value', 'revision']);
    $units = (int) ((int) $this->campaign->principal / 5000);
    ($this->commit)(PrimaryReservationFixture::investor(), (string) intdiv($units, 2));
    ($this->commit)(PrimaryReservationFixture::investor(), (string) (intdiv($units, 2) - 3));
    $this->travel(47)->hours();

    $this->actingAs($this->investor['user'])->get(route('investor.commitments.show', $this->commitment))->assertOk()
        ->assertInertia(fn ($page) => $page->where('allowed_actions', ['primary.cancel'])
            ->where('commitment.cooling_off_until', now()->addHour()->utc()->toIso8601String()));
    ($this->withdraw)()->assertOk();
});

it('counts the cooling-off of a commitment that used standby from when the standby was placed (INV-R11)', function (): void {
    $units = (int) ((int) $this->campaign->principal / 5000);
    ($this->commit)(PrimaryReservationFixture::investor(), (string) intdiv($units, 2));
    ($this->commit)(PrimaryReservationFixture::investor(), (string) (intdiv($units, 2) - 3));
    $party = (string) $this->investor['party']->id;
    $settings = strtolower((string) Str::ulid());
    DB::table('automatic_investing_settings')->insert(['id' => $settings, 'party_id' => $party, 'revision' => 1, 'enabled' => true, 'monthly_budget' => 0,
        'style' => 'balanced', 'reinvest' => true, 'excluded_sectors' => '[]', 'actor_user_id' => $this->investor['user']->id, 'created_at' => now()]);
    $standby = strtolower((string) Str::ulid());
    // Placed 12 hours and a second before the purchase it was used for, so its cooling-off has already ended.
    DB::table('automatic_standby')->insert(['id' => $standby, 'party_id' => $party, 'business_campaign_id' => $this->campaign->id, 'settings_id' => $settings,
        'units' => 3, 'position' => 1, 'placed_at' => now()->subHours(PrimaryReservations::COOLING_OFF_HOURS)->subSecond()]);
    DB::table('automatic_standby_events')->insert(['id' => strtolower((string) Str::ulid()), 'standby_id' => $standby, 'kind' => 'used', 'units' => 3,
        'primary_reservation_id' => $this->root->id, 'created_at' => now()]);

    $this->actingAs($this->investor['user'])->get(route('investor.commitments.show', $this->commitment))->assertOk()
        ->assertInertia(fn ($page) => $page->where('allowed_actions', [])->where('commitment.actions.cancel', null));
    ($this->withdraw)()->assertConflict()->assertJsonPath('code', 'COMMITMENT_LOCKED');
    expect(LedgerEntry::query()->where('kind', 'primary_refund')->exists())->toBeFalse();
});

it('makes a commitment final once its cooling-off ended and the raise reaches 100%, funded or not', function (): void {
    $units = (int) ((int) $this->campaign->principal / 5000);
    ($this->commit)(PrimaryReservationFixture::investor(), (string) intdiv($units, 2));
    ($this->commit)(PrimaryReservationFixture::investor(), (string) (intdiv($units, 2) - 3));
    $this->travel(PrimaryReservations::COOLING_OFF_HOURS)->hours();
    $this->travel(1)->seconds();

    $this->actingAs($this->investor['user'])->get(route('investor.commitments.show', $this->commitment))->assertOk()
        ->assertInertia(fn ($page) => $page->where('commitment.state', 'confirmed')->where('allowed_actions', [])->where('commitment.actions.cancel', null)
            ->where('commitment.cooling_off_until', null));
    ($this->withdraw)()->assertConflict()->assertJsonPath('code', 'COMMITMENT_LOCKED');
    expect(LedgerEntry::query()->where('kind', 'primary_refund')->exists())->toBeFalse();
});

it('refuses a withdrawal once the raise window has closed, and its settlement still returns every commitment once', function (): void {
    $other = PrimaryReservationFixture::investor();
    ($this->commit)($other, '4');
    ($this->withdraw)()->assertOk();
    $this->travelTo($this->campaign->expires_at);

    $this->actingAs($this->investor['user'])->get(route('investor.commitments.show', $this->commitment))->assertOk()
        ->assertInertia(fn ($page) => $page->where('commitment.state', 'cancelled'));
    ($this->withdraw)()->assertConflict()->assertJsonPath('code', 'CAMPAIGN_CLOSED');
    expect(app(BusinessCampaignStore::class)->expireDue(10))->toBe(1)
        ->and(LedgerEntry::query()->where('kind', 'primary_refund')->count())->toBe(2)
        ->and(PartyNotice::query()->where('kind', 'primary.refunded')->pluck('party_id')->all())->toBe([$other['user']->party_id])
        ->and(BusinessCampaignClosure::query()->where('business_campaign_id', $this->campaign->id)->sole()->payload)
        ->toMatchArray(['committed_refunded' => ['currency' => 'RWF', 'amount' => '20000'], 'investors' => 1]);
});

it('does not offer a withdrawal once the raise window has elapsed', function (): void {
    $this->travelTo($this->campaign->expires_at);

    $this->actingAs($this->investor['user'])->get(route('investor.commitments.show', $this->commitment))->assertOk()
        ->assertInertia(fn ($page) => $page->where('allowed_actions', [])->where('commitment.actions.cancel', null)->where('commitment.cooling_off_until', null));
});

it('names no cooling-off end that would outlast the raise window (QA #1055)', function (): void {
    $this->travelTo($this->campaign->expires_at->subHour());
    $late = PrimaryReservationFixture::investor();
    ['commitment' => $commitment] = ($this->commit)($late, '2');

    // Still withdrawable below 100% until the raise closes in an hour, but its 12 hours would end after that.
    $this->actingAs($late['user'])->get(route('investor.commitments.show', $commitment))->assertOk()
        ->assertInertia(fn ($page) => $page->where('allowed_actions', ['primary.cancel'])->where('commitment.cooling_off_until', null));
});

it('finds no commitment that is unknown or another Investor\'s, and needs a command token over the API', function (): void {
    $unknown = strtolower((string) Str::ulid());
    ($this->withdraw)(null, $unknown)->assertNotFound()->assertJsonPath('code', 'NOT_FOUND');
    $other = PrimaryReservationFixture::investor();
    $this->actingAs($other['user'])->postJson(route('investor.primary.cancel', ['commitment' => $this->commitment]), ['request_id' => (string) Str::uuid(),
        'identity_context_revision' => 1, 'commitment_id' => $this->commitment, 'expected_commitment_revision' => 2])->assertNotFound();

    $body = ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'commitment_id' => $this->commitment, 'expected_commitment_revision' => 2];
    Sanctum::actingAs($this->investor['user'], ['investor:read']);
    $this->postJson(route('api.v1.investor.primary.cancel', ['commitment' => $this->commitment]), $body)->assertForbidden();
    Sanctum::actingAs($this->investor['user'], ['investor:read', 'investor:command']);
    $this->postJson(route('api.v1.investor.primary.cancel', ['commitment' => $this->commitment]), $body)->assertOk()
        ->assertJsonPath('code', 'COMMITMENT_REFUNDED');
    expect(LedgerEntry::query()->where('kind', 'primary_refund')->count())->toBe(1);
});

it('refuses a stale revision and another Party\'s reservation', function (): void {
    $this->actingAs($this->investor['user'])->postJson(route('investor.primary.cancel', ['commitment' => $this->commitment]), ['request_id' => (string) Str::uuid(),
        'identity_context_revision' => 1, 'commitment_id' => $this->commitment, 'expected_commitment_revision' => 1])
        ->assertConflict()->assertJsonPath('code', 'VERSION_CONFLICT');
    expect(fn () => DB::transaction(fn () => app(PrimaryReservations::class)->withdraw($this->campaign->id, $this->root->id, 'another-party', 2)))
        ->toThrow(CommandRejection::class, 'RESERVATION_NOT_FOUND');
});

it('retires a withdrawn claim only with its exact hold, commit and full refund', function (): void {
    $source = new PostingSource('primary_reservation', $this->root->id, $this->root->origin_operation_id);
    $cash = app(PrimaryReturnedCash::class);
    expect(fn () => $cash->inspectWithdrawnReturn($this->root->party_id, WalletMoney::of('15000'), $source))
        ->toThrow(WalletViolation::class, 'PRIMARY_RETURNED_CASH_REQUIRED');
    $retained = app(RetainedPrimaryReservation::class)->facts($this->root);
    expect(fn () => app(RetainedHeldClaimRelease::class)->binding($this->root, $retained))->toThrow(WalletViolation::class);

    ($this->withdraw)()->assertOk();
    $evidence = $cash->inspectWithdrawnReturn($this->root->party_id, WalletMoney::of('15000'), $source);
    expect($evidence['commit_entry_id'])->toBe(LedgerEntry::query()->where('source_id', $this->root->id)->where('kind', 'primary_commit')->value('id'))
        ->and(fn () => $cash->inspectWithdrawnReturn($this->root->party_id, WalletMoney::of('15005'), $source))->toThrow(WalletViolation::class, 'WALLET_POSTING_CONFLICT')
        ->and(fn () => $cash->inspectWithdrawnReturn(PrimaryReservationFixture::investor()['user']->party_id, WalletMoney::of('15000'), $source))
        ->toThrow(WalletViolation::class, 'WALLET_POSTING_CONFLICT')
        ->and(fn () => $cash->inspectWithdrawnReturn($this->root->party_id, WalletMoney::of('15000'), new PostingSource('cart', $this->root->id, 'x')))
        ->toThrow(WalletViolation::class, 'WALLET_POSTING_SOURCE_INVALID');
});

it('lets the database refuse a withdrawn retirement whose commit evidence does not match', function (): void {
    ($this->withdraw)()->assertOk();
    $row = (array) DB::table('primary_held_claim_releases')->where('primary_reservation_id', $this->root->id)->sole();
    $other = ($this->commit)(PrimaryReservationFixture::investor(), '1')['root'];
    $hold = LedgerEntry::query()->where('source_id', $other->id)->where('kind', 'primary_hold')->sole();

    expect(fn () => DB::transaction(fn () => DB::table('primary_held_claim_releases')->insert([...$row, 'primary_reservation_id' => $other->id,
        'root_sha256' => $other->sha256, 'version_id' => PrimaryReservationVersion::query()->where('primary_reservation_id', $other->id)->orderByDesc('revision')->value('id'),
        'version_sha256' => PrimaryReservationVersion::query()->where('primary_reservation_id', $other->id)->orderByDesc('revision')->value('sha256'),
        'hold_entry_id' => $hold->id, 'hold_sha256' => $hold->sha256])))->toThrow(QueryException::class, 'Held claim retirement requires full original terminal held cash return');
    expect(fn () => DB::transaction(fn () => DB::table('primary_held_claim_releases')->where('primary_reservation_id', $this->root->id)->delete()))
        ->toThrow(QueryException::class);
});

it('funds and pays out a raise completed after a withdrawal without the withdrawn commitment', function (): void {
    ($this->withdraw)()->assertOk()->assertJsonPath('code', 'COMMITMENT_REFUNDED');
    $units = intdiv((int) $this->campaign->principal, 5000);
    $replacement = ($this->commit)(PrimaryReservationFixture::investor(), '3');
    $others = [($this->commit)(PrimaryReservationFixture::investor(), (string) intdiv($units, 2)),
        ($this->commit)(PrimaryReservationFixture::investor(), (string) ($units - intdiv($units, 2) - 3))];
    $funded = [$replacement['commitment'], ...array_column($others, 'commitment')];
    sort($funded);

    $funding = DB::transaction(fn (): array => app(PrimaryFunding::class)->lock($this->campaign->id, fn (): array => PrimaryHoldingFixture::admission($this->campaign)));
    expect(array_column($funding['commitments'], 'commitment_id'))->toEqualCanonicalizing($funded)
        ->and(array_sum(array_column($funding['commitments'], 'units')))->toBe($units)
        ->and(DB::table('primary_funding_commitments')->pluck('commitment_id')->sort()->values()->all())->toBe($funded);

    PrimaryIssuanceFixture::fromFunded($this->campaign->id)['observe'](now('UTC')->subHour()->format('Y-m-d\TH:i:sP'));
    $holdings = PrimaryHolding::query()->orderBy('commitment_id')->get();
    expect(Disbursement::query()->where('business_campaign_id', $this->campaign->id)->sole()->amount)->toBe($this->campaign->principal)
        ->and($holdings->pluck('commitment_id')->all())->toBe($funded)
        ->and($holdings->sum('units'))->toBe($units)
        ->and($holdings->where('party_id', $this->root->party_id))->toBeEmpty()
        ->and($holdings->firstWhere('commitment_id', $replacement['commitment'])->ordinals)->toEqual([['first' => 1, 'last' => 3]])
        ->and(LedgerEntry::query()->where('kind', 'primary_refund')->sole()->source_id)->toBe($this->root->id);
});
