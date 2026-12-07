<?php

declare(strict_types=1);

use App\Application\Business\Contracts\AcceptedApplicationStore;
use App\Application\Business\Contracts\BusinessCampaignStore;
use App\Application\Business\Contracts\BusinessExposureStore;
use App\Application\Business\CreateBusinessApplication;
use App\Application\Business\GetBusinessHome;
use App\Application\Identity\Contracts\PartyNotices;
use App\Application\Identity\RecordConsentRelease;
use App\Domain\Identity\PartyNoticeKind;
use App\Models\BusinessApplication;
use App\Models\BusinessApplicationClosure;
use App\Models\BusinessApplicationQuote;
use App\Models\BusinessApplicationSubmission;
use App\Models\BusinessProfile;
use App\Models\PartyNotice;
use App\Notifications\Business\ApplicationDecided;
use App\Notifications\Business\ApplicationOutcome;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\AuditSealingFixture;
use Tests\Support\BusinessAuthorityFixture;
use Tests\Support\BusinessCreditFactsFixture;

beforeEach(function (): void {
    $this->freezeSecond();
    $this->withoutVite();
    $this->fixture = AuditSealingFixture::ready();
    AuditSealingFixture::seal($this->fixture);
    AuditSealingFixture::publish($this->fixture);
    $this->business = $this->fixture['audit']['business'];
    $this->holder = $this->fixture['audit']['authority']['users'][0];
});

/** Makes the fixture's submission unreleasable for good, the way each cause happens. */
function breakRelease(mixed $fixture, string $cause): void
{
    match ($cause) {
        'QUOTE_STALE' => BusinessCreditFactsFixture::record($fixture['audit']['staff'], $fixture['audit']['business'], 1,
            facts: [...BusinessCreditFactsFixture::facts(), 'restriction_active' => false]),
        'TERMS_CHANGED' => app(RecordConsentRelease::class)->handle($fixture['audit']['staff']->id, 1, 'withdrawn', [], [], false,
            'fixture:withdrawn', 'Withdraw the accepted release.', (string) Str::uuid()),
        'AUTHORITY_CHANGED' => BusinessAuthorityFixture::configure(newerMandate($fixture), 1),
        default => throw new LogicException('Unknown cause.'),
    };
}

/** The fixture's mandate made effective again just now, which changes the authority its submission bound. */
function newerMandate(mixed $fixture): mixed
{
    return [...$fixture['audit']['authority'], 'terms' => [...$fixture['audit']['authority']['terms'],
        'effective_at' => now('UTC')->subSeconds(30)->format('Y-m-d\TH:i:s\Z')]];
}

/** Submits another application for the Business straight at the database boundary. */
function submitAgain(string $businessId): BusinessApplication
{
    return DB::transaction(function () use ($businessId): BusinessApplication {
        $another = BusinessApplication::query()->where('business_id', $businessId)->where('status', 'draft')->first()
            ?? BusinessApplication::factory()->create(['business_id' => $businessId]);
        $quote = BusinessApplicationQuote::factory()->create(['business_application_id' => $another->id]);
        $submission = BusinessApplicationSubmission::factory()->create(['business_application_id' => $another->id, 'business_application_quote_id' => $quote->id]);
        $another->forceFill(['status' => 'submitted', 'step' => 'submitted', 'current_quote_id' => $quote->id, 'current_submission_id' => $submission->id])->save();

        return $another->refresh();
    });
}

it('closes a submission that can never be released, frees its slot and exposure, and tells the Business why', function (string $cause): void {
    Notification::fake();
    $application = $this->fixture['application'];
    expect(app(BusinessExposureStore::class)->current($this->business))->toHaveCount(1)
        ->and(fn () => submitAgain($this->business))->toThrow(QueryException::class, 'A business may have only one pending application');

    breakRelease($this->fixture, $cause);
    expect(Artisan::call('applications:close-unreleasable'))->toBe(0)->and(trim(Artisan::output()))->toBe('Closed 1 applications.');
    expect(Artisan::call('applications:close-unreleasable'))->toBe(0)->and(trim(Artisan::output()))->toBe('Closed 0 applications.');

    $closure = BusinessApplicationClosure::query()->sole();
    expect($closure->business_application_id)->toBe($application->id)->and($closure->business_id)->toBe($this->business)
        ->and($closure->reason_code)->toBe($cause)->and($closure->closed_at->equalTo(now()))->toBeTrue()
        ->and(app(BusinessExposureStore::class)->current($this->business))->toBe([])
        ->and(app(BusinessCampaignStore::class)->release($this->fixture['audit']['staff']->id, $application->id, 0, 'Reviewed.', (string) Str::uuid())['code'])
        ->toBe('APPLICATION_CLOSED');

    $notice = PartyNotice::query()->where('kind', 'business.application_closed')->sole();
    expect($notice->party_id)->toBe(BusinessProfile::query()->whereKey($this->business)->value('entity_party_id'))
        ->and($notice->facts)->toMatchArray(['business' => BusinessProfile::query()->whereKey($this->business)->value('profile->name'),
            'title' => $application->draft['title'], 'amount' => (string) $application->draft['target'], 'currency' => 'RWF',
            'term_months' => (string) $application->draft['term_months'], 'reason' => $cause, 'business_id' => $this->business,
            'application_id' => $application->id]);
    Notification::assertSentToTimes($this->holder, ApplicationDecided::class, 1);
    Notification::assertSentTo($this->holder, ApplicationDecided::class, fn (ApplicationDecided $mail): bool => $mail->outcome === ApplicationOutcome::Closed
        && $mail->url === route('business.show', ['business' => $this->business]) && $mail->reason !== null);
    $this->actingAs($this->holder)->getJson(route('business.notices.index', $this->business))->assertOk()
        ->assertJsonPath('data.notices.0.kind', 'business.application_closed')
        ->assertJsonPath('data.notices.0.link.url', route('business.show', ['business' => $this->business], false));

    expect(app(GetBusinessHome::class)->handle($this->holder->id, 1, $this->business)['entry'])
        ->toMatchArray(['allowed_actions' => ['application.create'], 'application' => null])
        ->and(app(CreateBusinessApplication::class)->handle($this->holder->id, 1, $this->business, 0, (string) Str::uuid())['code'])->toBe('APPLICATION_CREATED')
        ->and(submitAgain($this->business)->status)->toBe('submitted');
})->with(['QUOTE_STALE', 'TERMS_CHANGED', 'AUTHORITY_CHANGED']);

it('leaves a submission waiting while it may still be released', function (string $state): void {
    if ($state === 'restricted') {
        BusinessCreditFactsFixture::record($this->fixture['audit']['staff'], $this->business, 1,
            facts: [...BusinessCreditFactsFixture::facts(), 'restriction_active' => true]);
    } elseif ($state === 'released') {
        expect(app(BusinessCampaignStore::class)->release($this->fixture['audit']['staff']->id, $this->fixture['application']->id, 0, 'Reviewed.',
            (string) Str::uuid())['code'])->toBe('APPLICATION_RELEASED');
        breakRelease($this->fixture, 'QUOTE_STALE');
    }

    expect(Artisan::call('applications:close-unreleasable'))->toBe(0)->and(trim(Artisan::output()))->toBe('Closed 0 applications.');

    expect(BusinessApplicationClosure::query()->count())->toBe(0)
        ->and(app(BusinessExposureStore::class)->current($this->business))->toHaveCount(1)
        ->and(PartyNotice::query()->where('kind', 'business.application_closed')->count())->toBe(0);
})->with(['current', 'restricted', 'released']);

it('closes a stale submission whose listing audit is still to come, oldest first within the limit', function (): void {
    $fixture = AuditSealingFixture::ready();
    expect(Artisan::call('applications:close-unreleasable'))->toBe(0)->and(trim(Artisan::output()))->toBe('Closed 0 applications.');
    breakRelease($fixture, 'QUOTE_STALE');
    expect(Artisan::call('applications:close-unreleasable', ['--limit' => 1]))->toBe(0)->and(trim(Artisan::output()))->toBe('Closed 0 applications.');
    expect(Artisan::call('applications:close-unreleasable', ['--limit' => 1000]))->toBe(0)->and(trim(Artisan::output()))->toBe('Closed 1 applications.');

    expect(BusinessApplicationClosure::query()->sole()->business_application_id)->toBe($fixture['application']->id);
});

it('logs a submission the gates cannot read and goes on with the rest', function (): void {
    $log = Log::spy();
    app()->instance(AcceptedApplicationStore::class, new class implements AcceptedApplicationStore
    {
        public function withReleaseInput(string $businessId, string $applicationId, Closure $operation, ?Closure $passedGate = null): mixed
        {
            throw new RuntimeException('APPLICATION_SUBMISSION_INTEGRITY_FAILED');
        }

        public function publicationPrerequisites(string $businessId, string $applicationId): array
        {
            return ['signatures_retained' => false, 'quote_current' => false, 'terms_current' => false];
        }
    });

    expect(Artisan::call('applications:close-unreleasable'))->toBe(0)->and(trim(Artisan::output()))->toBe('Closed 0 applications.');

    expect(BusinessApplicationClosure::query()->count())->toBe(0);
    $log->shouldHaveReceived('warning', ['Application closure check failed.', [
        'application_id' => $this->fixture['application']->id, 'business_id' => $this->business,
        'exception' => RuntimeException::class, 'message' => 'APPLICATION_SUBMISSION_INTEGRITY_FAILED']]);
});

it('refuses a sweep limit outside 1 to 1000', function (string $limit): void {
    expect(Artisan::call('applications:close-unreleasable', ['--limit' => $limit]))->toBe(2)
        ->and(trim(Artisan::output()))->toBe('The limit must be an integer from 1 to 1000.');
})->with(['0', '1001', 'many']);

it('runs the sweep every hour without overlapping', function (): void {
    $events = array_values(array_filter(app(Schedule::class)->events(), fn ($event): bool => str_contains($event->command ?? '', 'applications:close-unreleasable')));

    expect($events)->toHaveCount(1)->and($events[0]->expression)->toBe('0 * * * *')->and($events[0]->withoutOverlapping)->toBeTrue();
});

it('lists a closed application on its own staff tab with its reason and no review', function (): void {
    breakRelease($this->fixture, 'QUOTE_STALE');
    expect(Artisan::call('applications:close-unreleasable'))->toBe(0);
    $id = $this->fixture['application']->id;

    $this->actingAs($this->fixture['audit']['staff'])->get(route('staff.applications.index'))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->has('applications', 0)->where('tabs.0.count', 0)
            ->where('tabs.3.key', 'closed')->where('tabs.3.count', 1)->where('badges.applications', 0));
    $this->get(route('staff.applications.index', ['tab' => 'closed']))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('active_tab', 'closed')->has('applications', 1)
            ->where('applications.0.id', $id)->where('applications.0.state', 'closed')->where('applications.0.link', null)
            ->where('applications.0.decision', ['code' => 'reject', 'reason' => '', 'reason_code' => 'QUOTE_STALE']));
    $this->get(route('staff.applications.index', ['tab' => 'closed', 'search' => 'no such business']))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->has('applications', 0)->where('tabs.3.count', 0));
});

it('keeps closures append-only and only for a submission never released', function (): void {
    breakRelease($this->fixture, 'QUOTE_STALE');
    expect(Artisan::call('applications:close-unreleasable'))->toBe(0);
    $closure = BusinessApplicationClosure::query()->sole();
    // Each refused statement runs in its own savepoint, so PostgreSQL keeps the test's transaction usable after it.

    expect(fn () => DB::transaction(fn () => DB::table('business_application_closures')->where('id', $closure->id)->update(['reason_code' => 'TERMS_CHANGED'])))
        ->toThrow(QueryException::class, 'Business application closures are append-only')
        ->and(fn () => DB::transaction(fn () => DB::table('business_application_closures')->where('id', $closure->id)->delete()))
        ->toThrow(QueryException::class, 'Business application closures are append-only');

    $draft = BusinessApplication::factory()->create();
    expect(fn () => DB::transaction(fn () => DB::table('business_application_closures')->insert(['id' => (string) Str::ulid(), 'business_application_id' => $draft->id,
        'business_id' => $draft->business_id, 'reason_code' => 'QUOTE_STALE', 'closed_at' => now('UTC')])))
        ->toThrow(QueryException::class, 'Only a submitted application that was never released can close');
});

it('refuses a closure for a submission staff already released', function (): void {
    $application = $this->fixture['application'];
    expect(app(BusinessCampaignStore::class)->release($this->fixture['audit']['staff']->id, $application->id, 0, 'Reviewed.', (string) Str::uuid())['status'])
        ->toBe('completed');
    expect(fn () => DB::transaction(fn () => DB::table('business_application_closures')->insert(['id' => (string) Str::ulid(), 'business_application_id' => $application->id,
        'business_id' => $this->business, 'reason_code' => 'QUOTE_STALE', 'closed_at' => now('UTC')])))
        ->toThrow(QueryException::class, 'Only a submitted application that was never released can close');
});

it('words why an application closed in its e-mail', function (string $reason, string $words): void {
    Notification::fake();
    $party = (string) BusinessProfile::query()->whereKey($this->business)->value('entity_party_id');
    app(PartyNotices::class)->record($party, PartyNoticeKind::BusinessApplicationClosed, ['business' => 'Kivu Harvest', 'title' => 'Cold room',
        'amount' => '5000000', 'currency' => 'RWF', 'term_months' => '12', 'reason' => $reason, 'business_id' => $this->business,
        'application_id' => $this->fixture['application']->id], 'fixture:closed:'.$reason, [$this->holder->id]);

    Notification::assertSentTo($this->holder, ApplicationDecided::class, function (ApplicationDecided $mail) use ($words): bool {
        $rendered = (string) $mail->toMail($this->holder)->render();

        return $mail->reason === $words && str_contains($rendered, 'Your application has closed')
            && str_contains($rendered, 'Start a new application for Kivu Harvest');
    });
})->with([
    ['QUOTE_STALE', 'its offer is no longer current because the figures it was based on changed'],
    ['AUTHORITY_CHANGED', 'the people who sign for the business changed after it was signed'],
    ['TERMS_CHANGED', 'Rozine\'s terms changed after it was signed'],
    ['ENGINE_GATE_FAILED', 'its offer no longer passes the published checks'],
    ['SIGNATURES_REQUIRED', 'its signatures no longer bind the offer'],
]);
