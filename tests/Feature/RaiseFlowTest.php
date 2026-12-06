<?php

declare(strict_types=1);

use App\Application\Business\Contracts\BusinessWaitlist;
use App\Application\Operations\Contracts\RaiseFlowRecords;
use App\Application\Operations\ReadRaiseFlow;
use App\Domain\Primary\RiskStatements;
use App\Models\BusinessCampaign;
use App\Models\BusinessProfile;
use App\Models\PrimaryHolding;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\PrimaryIssuanceFixture;
use Tests\Support\PrimaryReservationFixture;
use Tests\Support\StaffFixture;

use function Pest\Laravel\actingAs;

/*
 * BRS v4.1 ADM-R11: admin shows how fast raises fill and pay out, and where they slow down.
 * Every figure can be traced to the raises listed beneath it.
 */

function raiseFlowStaff(): User
{
    $staff = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($staff, ['superadmin'], 'Raise flow figures.');

    return $staff;
}

it('traces a paid-out raise to its listing, disbursement and automatic share', function (): void {
    $this->withoutVite();
    Carbon::setTestNow(CarbonImmutable::parse('2026-10-10 10:00:00', 'Africa/Kigali'));
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00', units: ['1000', '80', '1080'], buyers: ['solo', 'solo', 'other']);
    $campaign = BusinessCampaign::query()->sole();
    $holding = PrimaryHolding::query()->where('units', 1000)->sole();
    $reservation = DB::table('primary_reservations')->where('business_campaign_id', $campaign->id)->where('units', 1000)->value('id');
    $actor = User::query()->where('party_id', $holding->party_id)->value('id');
    $settings = strtolower((string) Str::ulid());
    DB::table('automatic_investing_settings')->insert(['id' => $settings, 'party_id' => $holding->party_id, 'revision' => 1, 'enabled' => true,
        'monthly_budget' => 5000000, 'style' => 'balanced', 'reinvest' => false, 'excluded_sectors' => '[]', 'actor_user_id' => $actor, 'created_at' => now('UTC')]);
    DB::table('automatic_commitments')->insert(['id' => strtolower((string) Str::ulid()), 'party_id' => $holding->party_id, 'business_campaign_id' => $campaign->id,
        'primary_reservation_id' => $reservation, 'settings_id' => $settings, 'units' => 1000, 'share' => 'automatic', 'created_at' => now('UTC')]);

    // Standby placed for the raise and used once to refill it.
    $standby = strtolower((string) Str::ulid());
    DB::table('automatic_standby')->insert(['id' => $standby, 'party_id' => $holding->party_id, 'business_campaign_id' => $campaign->id, 'settings_id' => $settings,
        'units' => 50, 'position' => 1, 'placed_at' => now('UTC')->subHours(2)]);
    DB::table('automatic_standby_events')->insert(['id' => strtolower((string) Str::ulid()), 'standby_id' => $standby, 'kind' => 'used', 'units' => 50,
        'primary_reservation_id' => DB::table('primary_reservations')->where('business_campaign_id', $campaign->id)->where('units', 80)->value('id'),
        'created_at' => now('UTC')->subHour()]);
    // Money waiting in the automatic queue since a day and a half ago.
    $waiting = PrimaryReservationFixture::investor('50000');
    actingAs($waiting['user'])->postJson(route('investor.risks.acknowledge'), [
        'request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'version' => RiskStatements::VERSION,
        'statements_sha256' => RiskStatements::sha256(), 'acknowledged' => true])->assertOk();
    actingAs($waiting['user'])->from(route('investor.profile', ['section' => 'automation']))->post(route('investor.profile.automation'), [
        'enabled' => true, 'monthly_budget' => 0, 'style' => 'balanced', 'reinvest' => true, 'excluded_sectors' => []])->assertSessionHasNoErrors();
    Carbon::setTestNow(now()->addHours(36));

    $units = intdiv((int) $campaign->principal, 5000);
    $paidAt = DB::table('disbursement_events')->join('disbursements', 'disbursements.id', '=', 'disbursement_events.disbursement_id')
        ->where('disbursements.business_campaign_id', $campaign->id)->where('disbursement_events.kind', 'succeeded')->min('disbursement_events.created_at');
    $hours = $paidAt === null ? null : round((CarbonImmutable::parse($paidAt)->getTimestamp() - $campaign->live_at->getTimestamp()) / 3600, 1);

    $props = null;
    actingAs(raiseFlowStaff())->get(route('staff.raise-flow.index'))->assertOk()->assertInertia(function (Assert $page) use (&$props): void {
        $page->component('admin/raise-flow');
        $props = $page->toArray()['props'];
    });

    expect($props['contract_version'])->toBe('staff-raise-flow-v1')
        ->and($props['raises'])->toBe(1)
        ->and($props['rows'])->toHaveCount(1)
        ->and($props['rows'][0]['id'])->toBe($campaign->id)
        ->and($props['rows'][0]['scheduled'])->toBeFalse()
        ->and($props['rows'][0]['commitments'])->toBe(3)
        ->and($props['rows'][0]['automatic_pct'])->toEqual(round(1000 / $units * 100, 1))
        ->and($props['rows'][0]['manual_pct'])->toEqual(round(1160 / $units * 100, 1))
        ->and($props['rows'][0]['hours_to_disbursement'])->toEqual($hours)
        ->and($props['rows'][0]['past_day_limit'])->toBeFalse()
        ->and($props['disbursement']['measured'])->toBe($hours === null ? 0 : 1)
        ->and($props['disbursement']['target_hours'])->toBe(24)
        ->and($props['opening']['at_once_pct'])->toEqual(100)
        ->and($props['fill']['automatic_pct'])->toEqual(round(1000 / $units * 100, 1))
        ->and($props['cancellations'])->toEqual(['automatic_pct' => 0, 'manual_pct' => 0, 'automatic' => 0, 'manual' => 0])
        ->and($props['waitlist'])->toBe(['waiting' => 0, 'longest_days' => null, 'releases' => []])
        ->and($props['standby']['raises'])->toBe(1)
        ->and($props['rows'][0]['standby_used'])->toBe(1)
        ->and($props['queue']['oldest_days'])->toBeGreaterThanOrEqual(1.5)
        ->and(app(RaiseFlowRecords::class)->commitments([]))->toBe([])
        ->and(app(RaiseFlowRecords::class)->standby([]))->toBe([])
        ->and(json_encode($props['nav']))->toContain('raise_flow');
});

it('works out scheduling, standby, cooling-off cancellations and day-30 raises from the records', function (): void {
    Carbon::setTestNow(CarbonImmutable::parse('2026-12-05 12:00:00', 'UTC'));
    app()->instance(RaiseFlowRecords::class, new class implements RaiseFlowRecords
    {
        public function raises(string $since): array
        {
            return [
                ['id' => 'r1', 'business' => 'Kivu Harvest', 'principal' => 5000000, 'units' => 1000, 'live_at' => '2026-10-01T08:00:00+00:00',
                    'approved_at' => null, 'funded_at' => '2026-10-01T20:00:00+00:00', 'disbursed_at' => '2026-10-01T18:00:00+00:00'],
                ['id' => 'r2', 'business' => 'Nyamirambo Tailors', 'principal' => 5000000, 'units' => 1000, 'live_at' => '2026-10-10T08:00:00+00:00',
                    'approved_at' => '2026-10-08T08:00:00+00:00', 'funded_at' => '2026-10-11T20:00:00+00:00', 'disbursed_at' => '2026-10-12T14:00:00+00:00'],
                ['id' => 'r3', 'business' => 'Huye Dairy', 'principal' => 5000000, 'units' => 1000, 'live_at' => '2026-11-01T08:00:00+00:00',
                    'approved_at' => null, 'funded_at' => null, 'disbursed_at' => null],
            ];
        }

        public function commitments(array $campaignIds): array
        {
            return [
                ['campaign_id' => 'r1', 'units' => 800, 'share' => 'automatic', 'confirmed_at' => '2026-10-01T08:05:00+00:00', 'standby_at' => null, 'withdrawn_at' => null],
                ['campaign_id' => 'r1', 'units' => 100, 'share' => null, 'confirmed_at' => '2026-10-01T09:00:00+00:00', 'standby_at' => null, 'withdrawn_at' => null],
                // Withdrawn after 2 hours: inside the 12-hour cooling-off.
                ['campaign_id' => 'r1', 'units' => 100, 'share' => null, 'confirmed_at' => '2026-10-01T09:00:00+00:00', 'standby_at' => null, 'withdrawn_at' => '2026-10-01T11:00:00+00:00'],
                // Withdrawn after a day: outside the cooling-off.
                ['campaign_id' => 'r2', 'units' => 500, 'share' => 'automatic', 'confirmed_at' => '2026-10-10T08:05:00+00:00', 'standby_at' => null, 'withdrawn_at' => '2026-10-11T09:00:00+00:00'],
                // Refilled from standby placed early: cooling-off counts from the standby's placing, so this is outside it.
                ['campaign_id' => 'r2', 'units' => 500, 'share' => 'standby', 'confirmed_at' => '2026-10-11T09:00:00+00:00', 'standby_at' => '2026-10-10T08:05:00+00:00', 'withdrawn_at' => '2026-10-11T10:00:00+00:00'],
                ['campaign_id' => 'r2', 'units' => 1000, 'share' => 'automatic', 'confirmed_at' => '2026-10-11T12:00:00+00:00', 'standby_at' => null, 'withdrawn_at' => null],
            ];
        }

        public function standby(array $campaignIds): array
        {
            return [
                ['campaign_id' => 'r1', 'placed_at' => '2026-10-01T08:05:00+00:00', 'ended_at' => '2026-10-01T20:05:00+00:00', 'used' => 0],
                ['campaign_id' => 'r2', 'placed_at' => '2026-10-10T08:05:00+00:00', 'ended_at' => '2026-10-11T20:05:00+00:00', 'used' => 2],
            ];
        }
    });
    // Two Businesses wait on the waitlist (BRS v4.1 UW-R07), the first since 4 December at noon.
    $waitlist = app(BusinessWaitlist::class);
    foreach (['2026-12-04 12:00:00', '2026-12-05 06:00:00'] as $joined) {
        Carbon::setTestNow(CarbonImmutable::parse($joined, 'UTC'));
        $waitlist->join(BusinessProfile::factory()->create()->id, '2026-12-08');
    }
    Carbon::setTestNow(CarbonImmutable::parse('2026-12-05 12:00:00', 'UTC'));
    $flow = app(ReadRaiseFlow::class)->handle(raiseFlowStaff()->id);

    expect($flow['raises'])->toBe(3)
        ->and($flow['disbursement'])->toMatchArray(['median_hours' => 32.0, 'p90_hours' => 49.6, 'on_target' => false, 'measured' => 2])
        ->and($flow['opening'])->toBe(['at_once_pct' => 66.7, 'scheduled_pct' => 33.3, 'average_delay_hours' => 48.0])
        ->and($flow['standby'])->toBe(['raises' => 2, 'used_pct' => 50.0, 'refill_rounds' => 2.0, 'held_hours' => 24.0])
        ->and($flow['cancellations'])->toBe(['automatic_pct' => 0.0, 'manual_pct' => 50.0, 'automatic' => 0, 'manual' => 1])
        ->and($flow['unfilled'])->toBe(['count' => 1, 'target' => 0])
        ->and($flow['waitlist'])->toBe(['waiting' => 2, 'longest_days' => 1.0, 'releases' => ['2026-12-08']]);

    $rows = collect($flow['rows'])->keyBy('id');
    expect($rows['r1'])->toMatchArray(['automatic_pct' => 80.0, 'manual_pct' => 10.0, 'manual_taken_pct' => 50.0, 'cancelled' => 1, 'commitments' => 3,
        'hours_to_disbursement' => 10.0, 'scheduled' => false, 'past_day_limit' => false])
        ->and($rows['r2'])->toMatchArray(['automatic_pct' => 100.0, 'manual_pct' => 0.0, 'scheduled' => true, 'delay_hours' => 48.0, 'standby_used' => 2])
        ->and($rows['r3'])->toMatchArray(['past_day_limit' => true, 'automatic_pct' => 0.0, 'commitments' => 0])
        ->and($flow['rows'][0]['id'])->toBe('r3');
});

it('keeps the raise flow to staff who may view the market', function (): void {
    $investor = User::factory()->withTwoFactor()->create();

    actingAs($investor)->get(route('staff.raise-flow.index'))->assertForbidden();
});
