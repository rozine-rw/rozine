<?php

declare(strict_types=1);

use App\Application\Business\Contracts\BusinessWaitlist;
use App\Application\Business\OnboardingWaitlist;
use App\Application\Evidence\Contracts\StatementStore;
use App\Application\Evidence\IngestStatement;
use App\Application\Evidence\RequestStatementReviewAutomatically;
use App\Application\Operations\Contracts\MarketBalanceStore;
use App\Models\AuditAssignment;
use App\Models\BusinessProfile;
use App\Models\PartyNotice;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Sanctum\Sanctum;
use Tests\Support\AuditAssignmentFixture as Fixture;
use Tests\Support\PrimaryReservationFixture;
use Tests\Support\StatementFixture;

use function Pest\Laravel\getJson;
use function Pest\Laravel\postJson;

/**
 * BRS v4.1 UW-R07: onboarding follows the queue wait. While it is paused a new Business that has
 * finished KYB and statements joins the waitlist (no CPA visit booked); once it resumes the waitlist is
 * released in joining order and each released Business's Audit Partner visit is booked.
 */
beforeEach(function (): void {
    $this->freezeSecond();
    $this->travelTo(now('Africa/Kigali')->setTime(7, 0));
});

function queueWait(?int $days): void
{
    app()->instance(MarketBalanceStore::class, Mockery::mock(MarketBalanceStore::class, function ($store) use ($days): void {
        $store->shouldReceive('queueWaitDays')->andReturn($days);
    }));
}

/**
 * Uploads a statement and saves its figures over the API, as the Business app does.
 *
 * @param  array<string, mixed>  $fixture
 * @return array<string, mixed>
 */
function waitlistSaveFigures(array $fixture): array
{
    $owner = $fixture['authority']['users'][0];
    $business = $fixture['business'];
    $document = app(IngestStatement::class)->handle($owner->id, 1, $business, 0, 'momo.csv', StatementFixture::csv(), (string) Str::uuid())['data']['document_id'];
    Sanctum::actingAs($owner, ['business:read', 'business:command']);
    $draft = getJson("/api/v1/business/{$business}/statements/transcription-draft")->assertOk()->json('data');

    return postJson($draft['save']['url'], [...StatementFixture::transcription($document), 'request_id' => (string) Str::uuid(),
        'identity_context_revision' => 1, 'business_id' => $draft['business_id'],
        'expected_business_revision' => $draft['business_revision'], 'expected_mandate_version' => $draft['mandate_version'],
        'expected_evidence_revision' => $draft['evidence']['evidence_revision'], 'expected_transcription_id' => null,
        'expected_transcription_sha256' => null, 'source_binding' => $draft['evidence'], 'reviewed_against_originals' => true])->assertOk()->json();
}

/** @return list<string> */
function waitingBusinesses(int $count): array
{
    $waitlist = app(BusinessWaitlist::class);

    return array_map(function (int $index) use ($waitlist): string {
        $business = BusinessProfile::factory()->create()->id;
        Carbon::setTestNow(now()->addSecond());
        $waitlist->join($business, now('Africa/Kigali')->toDateString());

        return $business;
    }, range(1, $count));
}

it('keeps onboarding open with no raise waiting, and pauses it once the queue wait passes 5 days', function (): void {
    expect(Artisan::call('onboarding:pace'))->toBe(0)
        ->and(Artisan::output())->toContain('Onboarding open; released 0; 0 still waiting.')
        ->and(app(BusinessWaitlist::class)->paused())->toBeFalse();

    queueWait(6);
    Artisan::call('onboarding:pace');
    expect(Artisan::output())->toContain('Onboarding paused')
        ->and(app(BusinessWaitlist::class)->paused())->toBeTrue()
        ->and(DB::table('onboarding_pace_days')->where('day', now('Africa/Kigali')->toDateString())->value('queue_wait_days'))->toBe(6);
});

it('puts a new business on the waitlist instead of booking its CPA visit while onboarding is paused', function (): void {
    $fixture = Fixture::make(1);
    $business = $fixture['business'];
    app(BusinessWaitlist::class)->recordDay(now('Africa/Kigali')->toDateString(), 6, true, 0);

    expect(waitlistSaveFigures($fixture)['code'])->toBe('STATEMENT_RECONCILED_UNVERIFIED')
        ->and(AuditAssignment::query()->where('business_id', $business)->count())->toBe(0)
        ->and(app(BusinessWaitlist::class)->find($business))->toMatchArray(['position' => 1])
        ->and(app(StatementStore::class)->awaitingReview(100))->not->toContain($business);
    $notice = PartyNotice::query()->where('kind', 'business.waitlist_joined')->sole();
    expect($notice->facts)->toMatchArray(['business_id' => $business, 'expected_start_on' => now('Africa/Kigali')->addDays(5)->toDateString()]);
    // The sweep and a second save both keep it waiting, with one notice.
    expect(app(RequestStatementReviewAutomatically::class)->sweep())->toBe(0)
        ->and(app(RequestStatementReviewAutomatically::class)->handle($business))->toBeNull()
        ->and(PartyNotice::query()->where('kind', 'business.waitlist_joined')->count())->toBe(1);

    // The Business sees its place on Home, and may leave at any time.
    $owner = $fixture['authority']['users'][0];
    $this->actingAs($owner)->get(route('business.show', $business))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('waitlist.position', 1)
            ->where('waitlist.expected_start_on', now('Africa/Kigali')->addDays(5)->toDateString())
            ->where('waitlist.leave', ['url' => "/business/{$business}/waitlist/leave", 'method' => 'post'])->etc());
    $this->actingAs($owner)->post(route('business.waitlist.leave', $business))->assertRedirect(route('business.show', $business));
    expect(app(BusinessWaitlist::class)->find($business))->toBeNull();
    $this->actingAs($owner)->from(route('business.show', $business))->post(route('business.waitlist.leave', $business))
        ->assertSessionHasErrors(['waitlist' => 'This business is no longer on the waitlist.']);
    $this->actingAs($owner)->get(route('business.show', $business))->assertInertia(fn (Assert $page): Assert => $page->where('waitlist', null)->etc());
});

it('lets a business that already raised book its visit even while onboarding is paused', function (): void {
    $business = PrimaryReservationFixture::campaign()->business_id;
    app(BusinessWaitlist::class)->recordDay(now('Africa/Kigali')->toDateString(), 6, true, 0);

    expect(app(OnboardingWaitlist::class)->holds($business))->toBeFalse();
});

it('releases the waitlist in joining order once onboarding resumes, and redates everyone still waiting', function (): void {
    $businesses = waitingBusinesses(6);
    app(BusinessWaitlist::class)->recordDay(now('Africa/Kigali')->subDay()->toDateString(), 6, true, 0);

    // Still between 2 and 5 days: onboarding stays paused and the dates move to when it resumes.
    queueWait(3);
    Artisan::call('onboarding:pace');
    expect(Artisan::output())->toContain('Onboarding paused; released 0; 6 still waiting.')
        ->and(PartyNotice::query()->where('kind', 'business.waitlist_rescheduled')->count())->toBe(6);

    queueWait(1);
    Artisan::call('onboarding:pace');
    expect(Artisan::output())->toContain('Onboarding open; released 4; 2 still waiting.')
        ->and(PartyNotice::query()->where('kind', 'business.waitlist_released')->orderBy('id')->pluck('facts')->pluck('business_id')->all())
        ->toBe(array_slice($businesses, 0, 4))
        ->and(app(BusinessWaitlist::class)->find($businesses[4])['position'] ?? null)->toBe(1)
        ->and(app(BusinessWaitlist::class)->find($businesses[4])['entry']['expected_start_on'] ?? null)->toBe(now('Africa/Kigali')->toDateString())
        ->and(app(BusinessWaitlist::class)->find($businesses[0]))->toBeNull();
});
