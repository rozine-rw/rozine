<?php

declare(strict_types=1);

use App\Application\Disbursement\Contracts\FundedCampaigns;
use App\Application\Environment\EnvironmentIsolation;
use App\Infrastructure\Disbursement\UnavailableFundedCampaigns;
use App\Models\ExceptionAction;
use App\Models\PrimaryCampaignFunding;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\Support\PrimaryHoldingFixture;
use Tests\Support\PrimaryReservationFixture;
use Tests\Support\StaffFixture;

/*
 * A raise that funded in full but was never paid out is an exception (#810; BRS SVC-R01): the
 * disbursement is meant to post on full fill with no approval screen, so ten minutes without one
 * is a stall staff must see, with why, and can own, escalate and resolve.
 */

/** @param list<string> $roles */
function unpaidRaiseStaff(array $roles): User
{
    $user = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($user, $roles, 'Unpaid raise exceptions.');

    return $user;
}

beforeEach(function (): void {
    $this->freezeSecond();
    $this->withoutVite();
    $this->campaign = PrimaryReservationFixture::campaign();
    PrimaryHoldingFixture::committed(live: $this->campaign->id);
    // Exceptions name a raise by its campaign id in lower case, as the handling journal stores it.
    $this->subject = strtolower($this->campaign->id);
    $this->funding = PrimaryCampaignFunding::query()->where('business_campaign_id', $this->campaign->id)->sole();
    $this->page = function (User $staff, array $query = []): array {
        $props = [];
        $this->actingAs($staff)->get(route('staff.exceptions.index', $query))->assertOk()
            ->assertInertia(function (Assert $page) use (&$props): void {
                $props = $page->toArray()['props'];
            });

        return $props;
    };
    $this->raise = function (User $staff): ?array {
        /** @var list<array<string, mixed>> $exceptions */
        $exceptions = ($this->page)($staff)['exceptions'];

        return collect($exceptions)->first(fn (array $item): bool => $item['kind'] === 'disbursement');
    };
});

it('lists a raise funded ten minutes ago with no disbursement, with why, and where to look', function (): void {
    $treasury = unpaidRaiseStaff(['treasury']);
    $this->travel(9)->minutes();
    expect(($this->raise)($treasury))->toBeNull();

    $this->travel(2)->minutes();
    $business = (string) DB::table('business_profiles')->where('id', $this->campaign->business_id)->value('profile->name');
    $title = (string) DB::table('business_applications')->where('id', $this->campaign->business_application_id)->value('draft->title');
    $funded = $this->funding->created_at->setTimezone('Africa/Kigali')->toIso8601String();
    $props = ($this->page)($treasury, ['kind' => 'disbursement']);
    /** @var list<array{key: string, count: int}> $chips */
    $chips = $props['chips'];

    expect($props['exceptions'])->toHaveCount(1)
        ->and($props['exceptions'][0])->toMatchArray(['id' => $this->subject, 'kind' => 'disbursement',
            'reference' => 'RSE-'.Str::upper(Str::substr($this->campaign->id, -6)), 'subject' => ['kind' => 'business', 'label' => $business],
            'note_title' => $title, 'description' => 'Funded in full but not paid out: the disbursement was never opened',
            'amount' => ['currency' => 'RWF', 'amount' => $this->funding->principal], 'opened_at' => $funded, 'deadline' => $funded,
            'age_days' => 0, 'link' => ['url' => '/admin/disbursements', 'method' => 'get'], 'retry' => null])
        ->and($props['exceptions'][0]['actions']['resolve'])->toBe(['url' => '/admin/exceptions/disbursement/'.$this->subject.'/resolve', 'method' => 'post'])
        ->and(collect($chips)->firstWhere('key', 'disbursement')['count'])->toBe(1);

    // Every role that works exceptions can open Disbursements today, so the link is withheld only once that permission is gone.
    $withoutDisbursements = unpaidRaiseStaff(['compliance']);
    Role::findByName('compliance', 'staff')->revokePermissionTo('disbursements.view');
    app(PermissionRegistrar::class)->forgetCachedPermissions();
    expect(($this->raise)($withoutDisbursements)['link'])->toBeNull();

    Sanctum::actingAs($treasury, ['staff:exceptions:read']);
    $this->getJson(route('api.v1.staff.exceptions.index', ['kind' => 'disbursement']))->assertOk()
        ->assertJsonPath('data.exceptions.0.id', $this->subject)->assertJsonPath('data.exceptions.0.actions', null)
        ->assertJsonPath('data.exceptions.0.link.url', route('api.v1.staff.disbursements.index', [], false));
});

it('says when no payout source exists here, or when staging pays out only the Businesses it names', function (): void {
    $treasury = unpaidRaiseStaff(['treasury']);
    $this->travel(11)->minutes();
    app()->instance(FundedCampaigns::class, new UnavailableFundedCampaigns);
    expect(($this->raise)($treasury)['description'])->toBe('Funded in full but not paid out: no payout source exists on this environment');

    $isolation = Mockery::mock(EnvironmentIsolation::class.'[profile]', [app(), app('config')]);
    $isolation->allows(['profile' => 'uat']);
    app()->instance(EnvironmentIsolation::class, $isolation);
    config(['isolation.live_money_enabled' => false, 'app.uat_money_simulation' => true, 'app.uat_money_simulation_businesses' => [(string) Str::ulid()]]);
    $source = Mockery::mock(FundedCampaigns::class);
    $source->allows(['funded' => []]);
    app()->instance(FundedCampaigns::class, $source);

    expect(($this->raise)($treasury)['description'])->toBe('Funded in full but not paid out: staging pays out only the Businesses its money simulation names');
});

it('leaves a raise once its disbursement is recorded, and once staff resolve it', function (): void {
    $treasury = unpaidRaiseStaff(['treasury']);
    $this->travel(11)->minutes();
    $this->actingAs($treasury)->post(route('staff.exceptions.resolve', ['kind' => 'disbursement', 'subject' => $this->subject]),
        ['request_id' => (string) Str::uuid(), 'reason' => 'Paid by bank transfer while the payout provider is built; reference TRX-0042.'])
        ->assertSessionHasNoErrors();
    // The desk confirms the step in a toast (QA #897).
    $this->get(route('staff.exceptions.index'))
        ->assertInertia(fn (Assert $page): Assert => $page->hasFlash('toast', ['type' => 'success', 'message' => 'Exception resolved. Your resolution is on record.']));

    expect(($this->raise)($treasury))->toBeNull()
        ->and(ExceptionAction::query()->where('action', 'resolve')->sole()->only(['kind', 'subject_id']))
        ->toBe(['kind' => 'disbursement', 'subject_id' => $this->subject]);
});

it('keeps unpaid raise handling on record past a rollback', function (): void {
    $migration = require database_path('migrations/2026_12_04_050000_allow_unpaid_raise_exceptions.php');
    $migration->down();
    $migration->up();
    $treasury = unpaidRaiseStaff(['treasury']);
    $this->travel(11)->minutes();
    $this->actingAs($treasury)->post(route('staff.exceptions.escalate', ['kind' => 'disbursement', 'subject' => $this->subject]),
        ['request_id' => (string) Str::uuid(), 'reason' => 'Payout provider not live yet.'])->assertSessionHasNoErrors();

    expect(fn () => $migration->down())->toThrow(QueryException::class, 'Unpaid raise exceptions are on record; rollback is refused');
});
