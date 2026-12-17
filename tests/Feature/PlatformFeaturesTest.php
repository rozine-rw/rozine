<?php

declare(strict_types=1);

use App\Application\Disbursement\Contracts\DisbursementClosingEvidence;
use App\Application\Operations\Contracts\PlatformFeatures;
use App\Application\Operations\Contracts\SandboxLimits;
use App\Application\Operations\SwitchPlatformFeatures;
use App\Application\Secondary\Contracts\SecondaryBoard;
use App\Application\Secondary\Contracts\SecondaryMarket;
use App\Domain\Disbursement\PlatformFee;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\PlatformFeature;
use App\Infrastructure\Secondary\UnavailableSecondaryMarket;
use App\Models\AuditPartnerCredit;
use App\Models\Disbursement;
use App\Models\DisbursementClosing;
use App\Models\DisbursementIntent;
use App\Models\LedgerEntry;
use App\Models\Party;
use App\Models\PlatformFeatureSwitch;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Testing\PendingCommand;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\AccountFreezeFixture;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\PrimaryIssuanceFixture;
use Tests\Support\PrimaryReservationFixture;
use Tests\Support\StaffFixture;

/*
 * The CMA sandbox's feature switches (Jerome Ndayambaje to Robert, 13 Dec 2026; Erastus asked for one
 * App Control switch per held-back feature the same day): the platform fee, resale, automatic
 * investing, more than one open raise at a time and a raise in a note's final month all start off.
 * Compliance and Super-admins turn each on or off with a written reason recorded with their name.
 * The suite keeps them on by default (`app.cma_held_features_on`, set in Tests\TestCase); these tests start from off.
 */

beforeEach(function (): void {
    $this->withoutVite();
    config(['app.cma_held_features_on' => false]);
    $this->officer = AccountFreezeFixture::officer();
    $this->switchFeature = fn (string $feature, bool $enabled, string $reason = 'CMA sandbox scope, letter of 13 Dec 2026.', ?string $request = null, ?User $as = null) => $this
        ->actingAs($as ?? $this->officer)->post(route('staff.platform.feature'),
            ['feature' => $feature, 'enabled' => $enabled ? '1' : '0', 'reason' => $reason, 'request_id' => $request ?? (string) Str::uuid()]);
    $this->features = function (): array {
        $props = [];
        $this->actingAs($this->officer)->get(route('staff.sections.show', ['section' => 'app-control']))->assertOk()
            ->assertInertia(function (Assert $page) use (&$props): void {
                $props = $page->toArray()['props'];
            });

        return $props['platform_features'];
    };
});

it('starts every held-back feature off, switches one on and off again with a reason, and shows who did it and why', function (): void {
    $board = ($this->features)();
    expect(array_column($board['features'], 'feature'))->toBe(['platform_fee', 'resale_market', 'automatic_investing', 'concurrent_raises', 'final_month_raise'])
        ->and(array_column($board['features'], 'enabled'))->toBe([false, false, false, false, false])
        ->and(array_column($board['features'], 'change'))->toBe([null, null, null, null, null])
        ->and($board['history'])->toBe([])
        ->and($board['action'])->toBe(['url' => '/admin/app-control/features', 'method' => 'post']);

    ($this->switchFeature)('resale_market', true, 'CMA allowed resale.')
        ->assertRedirect(route('staff.sections.show', ['section' => 'app-control', 'tab' => 'sandbox']))->assertSessionHasNoErrors();
    expect(app(PlatformFeatures::class)->enabled(PlatformFeature::ResaleMarket))->toBeTrue()
        ->and(app(PlatformFeatures::class)->enabled(PlatformFeature::PlatformFee))->toBeFalse()
        ->and(DB::table('command_operations')->where('command', 'platform.feature')->where('target_type', 'platform_feature')
            ->where('target_id', 'resale_market')->count())->toBe(1);

    $this->travel(1)->minutes();
    ($this->switchFeature)('resale_market', false, 'CMA asked us to stop resale.')->assertSessionHasNoErrors();
    expect(app(PlatformFeatures::class)->enabled(PlatformFeature::ResaleMarket))->toBeFalse();
    $board = ($this->features)();
    $resale = array_find($board['features'], fn (array $feature): bool => $feature['feature'] === 'resale_market');
    expect($resale['enabled'])->toBeFalse()
        ->and($resale['change'])->toMatchArray(['feature' => 'resale_market', 'enabled' => false, 'reason' => 'CMA asked us to stop resale.',
            'changed_by' => $this->officer->name])
        ->and(array_column($board['history'], 'reason'))->toBe(['CMA asked us to stop resale.', 'CMA allowed resale.']);
});

it('refuses what it cannot do, says why on the reason, replays a repeated request, and keeps every change as made', function (): void {
    ($this->switchFeature)('platform_fee', true, '')->assertSessionHasErrors(['reason' => 'Write the reason. It is recorded with your name.']);
    ($this->switchFeature)('everything', true)->assertSessionHasErrors('feature');
    ($this->switchFeature)('platform_fee', false)->assertSessionHasErrors(['reason' => 'This is already off. Refresh the page.']);

    $request = (string) Str::uuid();
    ($this->switchFeature)('platform_fee', true, request: $request)->assertSessionHasNoErrors();
    ($this->switchFeature)('platform_fee', true, request: $request)->assertSessionHasNoErrors();
    expect(PlatformFeatureSwitch::query()->count())->toBe(1);
    ($this->switchFeature)('platform_fee', true)->assertSessionHasErrors(['reason' => 'This is already on. Refresh the page.']);

    $colleague = User::factory()->withTwoFactor()->create(['party_id' => Party::factory()]);
    StaffFixture::provision($colleague, ['treasury'], 'Treasury desk.');
    ($this->switchFeature)('resale_market', true, as: $colleague)->assertForbidden();
    $this->actingAs($colleague)->get(route('staff.sections.show', ['section' => 'app-control']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->missing('platform_features'));

    expect(app(SwitchPlatformFeatures::class)->set($this->officer->id, 'resale_market', true, '  ', (string) Str::uuid()))
        ->toBe(['status' => 'rejected', 'code' => 'REASON_REQUIRED', 'data' => []])
        // Last: the trigger's error aborts the test's transaction.
        ->and(fn () => PlatformFeatureSwitch::query()->sole()->forceFill(['reason' => 'changed'])->save())->toThrow(QueryException::class);
});

it('reads a feature nobody switched yet from app.cma_held_features_on', function (): void {
    expect(app(PlatformFeatures::class)->enabled(PlatformFeature::ConcurrentRaises))->toBeFalse();
    config(['app.cma_held_features_on' => true]);
    expect(app(PlatformFeatures::class)->enabled(PlatformFeature::ConcurrentRaises))->toBeTrue();
});

it('disburses a raise with no platform fee while the fee is off: the whole principal, no fee posting and no Audit Partner credit', function (): void {
    ['campaign' => $campaign] = PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00');
    $disbursement = Disbursement::query()->where('business_campaign_id', $campaign->campaignId)->sole();
    $intent = DisbursementIntent::query()->where('disbursement_id', $disbursement->id)->sole();
    $closing = DisbursementClosing::query()->where('disbursement_id', $disbursement->id)->sole();

    expect([$disbursement->platform_fee, $disbursement->audit_partner_fee, $disbursement->fee_version])->toBe(['0', '0', PlatformFee::WAIVED_VERSION])
        ->and($intent->amount)->toBe($disbursement->amount)
        ->and($closing->kind)->toBe('issued')
        ->and(LedgerEntry::query()->where('kind', 'disbursement_platform_fee')->exists())->toBeFalse()
        ->and(AuditPartnerCredit::query()->exists())->toBeFalse()
        ->and(DB::transaction(fn () => app(DisbursementClosingEvidence::class)->find($closing->id))->kind)->toBe('issued')
        ->and(PlatformFee::of('10800000', PlatformFee::WAIVED_VERSION)->toArray())->toMatchArray(['fee' => '0', 'audit_partner_share' => '0', 'payout' => '10800000']);
});

it('keeps resale closed everywhere while it is off, even on staging money simulation or with secondary trading on', function (): void {
    config(['app.secondary_trading' => true]);
    expect(app(SecondaryMarket::class))->toBeInstanceOf(UnavailableSecondaryMarket::class)
        ->and(app(SecondaryBoard::class))->toBeInstanceOf(UnavailableSecondaryMarket::class);
    $this->actingAs($this->officer)->get(route('staff.sections.show', ['section' => 'secondary-market']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('market_oversight.mode', 'off')->where('market_oversight.trading', false));

    ($this->switchFeature)('resale_market', true)->assertSessionHasNoErrors();
    expect(app(SecondaryMarket::class))->not->toBeInstanceOf(UnavailableSecondaryMarket::class)
        ->and(app(SecondaryBoard::class))->not->toBeInstanceOf(UnavailableSecondaryMarket::class);
});

it('tells the Investor app which of its features are switched off, so it can flag them and grey them out', function (): void {
    $investor = InvestorWalletFixture::funded('100000')['user'];
    $switchedOff = function () use ($investor): mixed {
        $props = [];
        $this->actingAs($investor)->get(route('investor.market'))->assertOk()
            ->assertInertia(function (Assert $page) use (&$props): void {
                $props = $page->toArray()['props'];
            });

        return $props['switched_off'];
    };

    expect($switchedOff())->toBe(['automatic_investing', 'resale_market']);

    ($this->switchFeature)('resale_market', true, 'CMA allowed resale.')->assertSessionHasNoErrors();
    expect($switchedOff())->toBe(['automatic_investing']);

    ($this->switchFeature)('automatic_investing', true, 'CMA allowed automatic investing.')->assertSessionHasNoErrors();
    expect($switchedOff())->toBe([]);
});

it('keeps an investor from changing automatic investing settings while it is switched off', function (): void {
    $investor = PrimaryReservationFixture::investor('1000000')['user'];
    $save = fn () => $this->actingAs($investor)->from(route('investor.profile', ['section' => 'automation']))
        ->post(route('investor.profile.automation'), ['enabled' => true, 'monthly_budget' => 0, 'style' => 'balanced', 'reinvest' => true, 'excluded_sectors' => []]);

    $save()->assertSessionHasErrors(['enabled' => 'Automatic investing is switched off on Rozine for now, so its settings cannot be changed.']);
    expect(DB::table('automatic_investing_settings')->count())->toBe(0);

    ($this->switchFeature)('automatic_investing', true, 'CMA allowed automatic investing.')->assertSessionHasNoErrors();
    $save()->assertSessionHasNoErrors();
    expect(DB::table('automatic_investing_settings')->count())->toBe(1);
});

it('runs no automatic investing and sends no budget reminders while it is off', function (): void {
    foreach (['primary:auto-invest', 'primary:remind-budgets'] as $command) {
        $pending = $this->artisan($command);
        expect($pending)->toBeInstanceOf(PendingCommand::class);
        assert($pending instanceof PendingCommand);
        $pending->expectsOutput('Automatic investing is switched off on App Control.')->assertSuccessful();
    }
});

it('opens one raise at a time while more than one open raise is off', function (): void {
    DB::table('policy_settings')->updateOrInsert(['key' => 'sandbox_principal'], ['value' => 1000000000, 'revision' => 2, 'updated_at' => now()]);
    $open = PrimaryReservationFixture::campaign();
    $admit = fn () => DB::transaction(fn () => app(SandboxLimits::class)->admitRaise('1000000'));

    expect($admit)->toThrow(CommandRejection::class, 'ONE_OPEN_RAISE');

    ($this->switchFeature)('concurrent_raises', true)->assertSessionHasNoErrors();
    $admit();

    ($this->switchFeature)('concurrent_raises', false)->assertSessionHasNoErrors();
    expect($admit)->toThrow(CommandRejection::class, 'ONE_OPEN_RAISE')
        ->and($open->expires_at->isFuture())->toBeTrue();
});
