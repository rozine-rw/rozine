<?php

declare(strict_types=1);

use App\Application\Auditor\Contracts\AuditAssignmentStore;
use App\Application\Auditor\Contracts\AuditDispatchAlerts;
use App\Application\Auditor\Contracts\FlashAuditVisitStore;
use App\Application\Auditor\GetFlashAuditVisit;
use App\Application\Auditor\ReadFlashAuditPhoto;
use App\Application\Auditor\RequestAuditAssignment;
use App\Application\Business\Contracts\BusinessContacts;
use App\Application\Identity\AuthorizeActiveRole;
use App\Application\Primary\Contracts\BusinessHolders;
use App\Domain\Auditor\FlashFieldVisit;
use App\Domain\Identity\IdentityViolation;
use App\Domain\Identity\PartyNoticeKind;
use App\Domain\Operations\CommandRejection;
use App\Models\AuditAssignment;
use App\Models\AuditAssignmentVersion;
use App\Models\FlashAuditPhoto;
use App\Models\FlashAuditVisit;
use App\Models\PartyNotice;
use App\Models\User;
use App\Notifications\Investor\FlashAuditRedFlag;
use App\Notifications\Staff\FlashAuditVisitUpdate;
use Illuminate\Database\QueryException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;
use Symfony\Component\HttpFoundation\Response;
use Tests\Support\AuditAssignmentFixture as Fixture;

use function Pest\Laravel\actingAs;

const FLASH_VISIT_JPEG = '/9j/4AAQSkZJRgABAQEAYABgAAD//gA+Q1JFQVRPUjogZ2QtanBlZyB2MS4wICh1c2luZyBJSkcgSlBFRyB2ODApLCBkZWZhdWx0IHF1YWxpdHkK/9sAQwAIBgYHBgUIBwcHCQkICgwUDQwLCwwZEhMPFB0aHx4dGhwcICQuJyAiLCMcHCg3KSwwMTQ0NB8nOT04MjwuMzQy/9sAQwEJCQkMCwwYDQ0YMiEcITIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIy/8AAEQgAAgACAwEiAAIRAQMRAf/EAB8AAAEFAQEBAQEBAAAAAAAAAAABAgMEBQYHCAkKC//EALUQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygZGhCCNCscEVUtHwJDNicoIJChYXGBkaJSYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2drh4uPk5ebn6Onq8fLz9PX29/j5+v/EAB8BAAMBAQEBAQEBAQEAAAAAAAABAgMEBQYHCAkKC//EALURAAIBAgQEAwQHBQQEAAECdwABAgMRBAUhMQYSQVEHYXETIjKBCBRCkaGxwQkjM1LwFWJy0QoWJDThJfEXGBkaJicoKSo1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoKDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uLj5OXm5+jp6vLz9PX29/j5+v/aAAwDAQACEQMRAD8A+f6KKKAP/9k=';

/** Kigali, at the synthetic business's door. */
const FLASH_VISIT_DOOR = ['latitude' => -1.9441, 'longitude' => 30.0619, 'accuracy' => 12];

beforeEach(function (): void {
    $this->withoutVite();
    $this->freezeSecond();
});

/**
 * An accepted Flash audit of a business with no submitted application: the work is an on-site visit.
 *
 * @return array{fixture: array<string, mixed>, user: User, assignment: AuditAssignment, document: string|null}
 */
function flashVisitJob(bool $contact = true, bool $statements = false): array
{
    $fixture = Fixture::make(1);
    $document = $statements ? Fixture::statements($fixture)['document_id'] : null;
    $user = $fixture['partners'][0]['user'];
    $contact && app(BusinessContacts::class)->adopt($fixture['business'], $fixture['authority']['users'][0]->party_id, ['province' => 'Kigali City', 'district' => 'Gasabo',
        'sector' => 'Kimironko', 'cell' => 'Bibare', 'street' => 'KG 11 Ave', 'phone' => '0788123456', 'email' => 'shop@example.rw']);
    $assignment = Fixture::request($fixture);
    Fixture::respond($user, $assignment);

    return ['fixture' => $fixture, 'user' => $user, 'assignment' => $assignment->refresh(), 'document' => $document];
}

/** A second Flash audit of the same business, requested by the staff member who requested the first. */
function flashVisitRepeat(AuditAssignment $first): AuditAssignment
{
    $receipt = app(RequestAuditAssignment::class)->handle((int) AuditAssignmentVersion::query()->where('assignment_id', $first->id)
        ->where('command', 'audit.assignment.request')->value('actor_user_id'), $first->business_id, 'flash', 'Repeat visit.', (string) Str::uuid());

    return AuditAssignment::query()->whereKey($receipt['data']['assignment_id'])->firstOrFail();
}

/** @return list<array<string, mixed>> the Audit reports register's rows */
function auditVisitRegister(User $staff): array
{
    $rows = [];
    actingAs($staff)->get(route('staff.reports.index'))->assertOk()->assertInertia(function (Assert $page) use (&$rows): Assert {
        $rows = $page->toArray()['props']['rows'];

        return $page;
    });

    return $rows;
}

/**
 * @param  array<string, mixed>  $fields
 * @return TestResponse<Response>
 */
function flashVisitStep(User $user, AuditAssignment $assignment, int $revision, string $action, array $fields = []): TestResponse
{
    return actingAs($user)->postJson('/auditor/jobs/'.$assignment->id.'/visit', ['action' => $action, 'expected_revision' => $revision, ...$fields]);
}

/**
 * @param  array<string, mixed>  $at
 * @return TestResponse<Response>
 */
function flashVisitPhoto(User $user, AuditAssignment $assignment, string $label, array $at = FLASH_VISIT_DOOR, ?string $capturedAt = null): TestResponse
{
    return actingAs($user)->post('/auditor/jobs/'.$assignment->id.'/visit/photos', [
        'photo' => UploadedFile::fake()->createWithContent($label.'.jpg', (string) base64_decode(FLASH_VISIT_JPEG, true)),
        'label' => $label, ...$at, 'captured_at' => $capturedAt ?? now('UTC')->toIso8601String(),
    ], ['Accept' => 'application/json']);
}

it('shows the partner where to go and the visit to work when the business has no application to audit', function (): void {
    ['fixture' => $fixture, 'user' => $user, 'assignment' => $assignment] = flashVisitJob();

    $this->actingAs($fixture['staff'])->get(route('staff.businesses.index', ['business' => $fixture['business']]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.visit', null)->where('party.audit.red_flag', false));
    $this->actingAs($user)->get('/auditor/jobs/'.$assignment->id)->assertOk()->assertInertia(fn (Assert $page): Assert => $page
        ->component('auditor/file')
        ->where('visit.step', 'accepted')->where('visit.revision', 0)->where('visit.photos', [])->where('visit.check_in', null)
        ->where('visit.actions.step.url', '/auditor/jobs/'.$assignment->id.'/visit')
        ->where('visit.actions.photo.url', '/auditor/jobs/'.$assignment->id.'/visit/photos')
        ->where('site.district', 'Gasabo')->where('site.phone_url', 'tel:+250788123456')
        ->where('site.address', 'KG 11 Ave, Bibare, Kimironko, Gasabo, Kigali City, Rwanda')
        ->where('site.map_url', fn (string $url): bool => str_starts_with($url, 'https://www.google.com/maps/search/?api=1&query='))
        ->where('site.address', fn (string $address): bool => str_ends_with($address, 'Rwanda'))->where('site.complete', true));
});

it('still tells the partner where to go when the business has no saved contact (#922)', function (): void {
    ['fixture' => $fixture, 'user' => $user, 'assignment' => $assignment] = flashVisitJob(contact: false);
    $district = (string) DB::table('business_profiles')->where('id', $fixture['business'])->selectRaw("profile->>'district' AS district")->value('district');

    $this->actingAs($user)->get('/auditor/jobs/'.$assignment->id)->assertOk()->assertInertia(fn (Assert $page): Assert => $page
        ->where('site.complete', false)->where('site.district', $district)->where('site.street', '')->where('site.phone_url', null)
        ->where('site.email', $fixture['authority']['users'][0]->email)
        ->where('site.address', fn (string $address): bool => str_contains($address, $district) && str_ends_with($address, 'Rwanda')));
    expect(app(BusinessContacts::class)->onFile('01aaaaaaaaaaaaaaaaaaaaaaaa'))->toBeNull();
});

it('walks a Flash audit from check-in to a sealed pass, telling staff at each step', function (): void {
    Notification::fake();
    ['fixture' => $fixture, 'user' => $user, 'assignment' => $assignment] = flashVisitJob();
    // Staff hear the moment the partner accepts, the first step on the bar (#925).
    Notification::assertSentTo($fixture['staff'], FlashAuditVisitUpdate::class,
        fn (FlashAuditVisitUpdate $mail): bool => $mail->event === 'accepted' && str_starts_with($mail->detail, 'Visit due by ') && str_ends_with($mail->detail, ' CAT.'));
    Notification::fake();

    flashVisitPhoto($user, $assignment, 'premises')->assertStatus(409)->assertJsonPath('code', 'FLASH_VISIT_STEP_NOT_OPEN');
    flashVisitStep($user, $assignment, 0, 'save_fieldwork')->assertStatus(409)->assertJsonPath('code', 'FLASH_VISIT_STEP_NOT_OPEN');
    flashVisitStep($user, $assignment, 0, 'check_in')->assertStatus(422)->assertJsonPath('code', 'FLASH_VISIT_LOCATION_REQUIRED');
    flashVisitStep($user, $assignment, 0, 'check_in', [...FLASH_VISIT_DOOR, 'accuracy' => 900])->assertStatus(422)->assertJsonPath('code', 'FLASH_VISIT_LOCATION_IMPRECISE');
    flashVisitStep($user, $assignment, 0, 'check_in', FLASH_VISIT_DOOR)->assertOk()
        ->assertJsonPath('visit.step', 'checked_in')->assertJsonPath('visit.revision', 1)->assertJsonPath('visit.check_in.accuracy_m', 12);
    flashVisitStep($user, $assignment, 0, 'check_in', FLASH_VISIT_DOOR)->assertStatus(409)->assertJsonPath('code', 'VERSION_CONFLICT');
    flashVisitStep($user, $assignment, 1, 'check_in', FLASH_VISIT_DOOR)->assertStatus(409)->assertJsonPath('code', 'FLASH_VISIT_STEP_NOT_OPEN');

    // The autosave keeps a partial draft; finishing the fieldwork lists everything still open.
    flashVisitStep($user, $assignment, 1, 'save_fieldwork', ['stock_counted' => '1,200,000'])->assertOk()
        ->assertJsonPath('visit.fieldwork.stock_counted', '1200000')->assertJsonPath('visit.difference', null);
    flashVisitStep($user, $assignment, 2, 'save_fieldwork', ['ledgers' => 'maybe'])->assertStatus(422)->assertJsonValidationErrors('ledgers');
    flashVisitStep($user, $assignment, 2, 'save_fieldwork', ['stock_counted' => '12.5'])->assertStatus(422)->assertJsonPath('errors.stock_counted.0', 'Enter a whole amount in RWF.');
    flashVisitStep($user, $assignment, 2, 'complete_fieldwork', ['stock_counted' => '1200000', 'stock_declared' => '1500000', 'ledgers' => 'exceptions'])
        ->assertStatus(422)->assertJsonPath('code', 'FLASH_VISIT_FIELDWORK_OPEN')
        ->assertJsonPath('errors.photos.0', 'Take the premises and stock photos with the in-app camera.')
        ->assertJsonPath('errors.stock_note.0', 'Explain the difference between the counted and declared stock.')
        ->assertJsonPath('errors.ledgers_note.0', 'Describe each exception you found in the ledgers.');

    // Photos come from the camera at the premises; one taken far away is refused.
    flashVisitPhoto($user, $assignment, 'premises', ['latitude' => -1.9541, 'longitude' => 30.0619, 'accuracy' => 10])
        ->assertStatus(422)->assertJsonPath('code', 'FLASH_VISIT_OUTSIDE_PREMISES');
    flashVisitPhoto($user, $assignment, 'premises', capturedAt: 'not a time')->assertOk()->assertJsonPath('visit.revision', 3)
        ->assertJsonPath('visit.photos.0.label', 'premises')->assertJsonPath('visit.photos.0.captured_at', now('UTC')->format('Y-m-d\TH:i:s\Z'));
    flashVisitPhoto($user, $assignment, 'stock', capturedAt: now('UTC')->addHour()->toIso8601String())->assertOk()
        ->assertJsonPath('visit.photos.1.captured_at', now('UTC')->format('Y-m-d\TH:i:s\Z'));
    flashVisitPhoto($user, $assignment, 'records', capturedAt: now('UTC')->subMinute()->toIso8601String())->assertOk()
        ->assertJsonPath('visit.open_items.stock_declared.0', 'Enter the stock value the business declared or its records show.');

    $photo = FlashAuditPhoto::query()->where('label', 'premises')->sole();
    $this->actingAs($user)->get('/auditor/jobs/'.$assignment->id.'/visit/photos/'.$photo->id)->assertOk()
        ->assertHeader('Content-Type', 'image/jpeg')->assertHeader('X-Content-Type-Options', 'nosniff')
        ->assertHeader('Content-Disposition', 'inline; filename=flash-audit-premises-'.now('Africa/Kigali')->format('Ymd-His').'.jpg');
    $this->actingAs($fixture['staff'])->get('/admin/audit-assignments/'.$assignment->id.'/visit/photos/'.$photo->id)->assertOk()
        ->assertHeader('Content-Type', 'image/jpeg');
    $this->actingAs($user)->get('/auditor/jobs/'.$assignment->id.'/visit/photos/01aaaaaaaaaaaaaaaaaaaaaaaa')->assertNotFound();

    flashVisitStep($user, $assignment, 5, 'findings', ['outcome' => 'pass'])->assertStatus(409)->assertJsonPath('code', 'FLASH_VISIT_STEP_NOT_OPEN');
    flashVisitStep($user, $assignment, 5, 'complete_fieldwork', ['stock_counted' => '1200000', 'stock_declared' => '1500000',
        'stock_note' => 'Two sacks were sold this morning before the count.', 'ledgers' => 'exceptions', 'ledgers_note' => 'One receipt book is missing for March.'])
        ->assertOk()->assertJsonPath('visit.step', 'fieldwork')->assertJsonPath('visit.difference', '-300000')->assertJsonPath('visit.open_items', []);
    flashVisitPhoto($user, $assignment, 'other')->assertStatus(409);

    flashVisitStep($user, $assignment, 6, 'findings', ['outcome' => 'maybe'])->assertStatus(422)->assertJsonPath('errors.outcome.0', 'Choose pass, concern or fail.');
    flashVisitStep($user, $assignment, 6, 'findings', ['outcome' => 'concern', 'summary' => 'Short.'])->assertStatus(422)
        ->assertJsonPath('errors.summary.0', 'Describe what you found, in at least a sentence.');
    flashVisitStep($user, $assignment, 6, 'findings', ['outcome' => 'pass'])->assertOk()->assertJsonPath('visit.step', 'findings')->assertJsonPath('visit.outcome', 'pass');
    flashVisitStep($user, $assignment, 7, 'no_access', [...FLASH_VISIT_DOOR, 'reason' => 'closed', 'note' => 'The shutters were down all day.'])
        ->assertStatus(409)->assertJsonPath('code', 'FLASH_VISIT_STEP_NOT_OPEN');
    flashVisitStep($user, $assignment, 7, 'seal', ['confirm' => false])->assertStatus(422)->assertJsonPath('errors.confirm.0', 'Confirm the findings are factual and complete before you seal.');
    flashVisitStep($user, $assignment, 7, 'seal', ['confirm' => true])->assertOk()
        ->assertJsonPath('visit.step', 'sealed')->assertJsonPath('visit.sealed_at', now('UTC')->format('Y-m-d\TH:i:s\Z'))
        ->assertJsonPath('visit.seal_sha256', fn (string $digest): bool => strlen($digest) === 64)
        ->assertJsonPath('visit.timeline.*.step', ['checked_in', 'fieldwork', 'findings', 'sealed']);

    expect($assignment->refresh()->status)->toBe('completed')
        ->and(PartyNotice::query()->where('kind', PartyNoticeKind::FlashAuditRedFlag->value)->exists())->toBeFalse();

    // The sealed visit stays the partner's: the job reopens read-only, and Home and Profile count it as done (#921).
    $this->actingAs($user)->get('/auditor/jobs/'.$assignment->id)->assertOk()->assertInertia(fn (Assert $page): Assert => $page
        ->component('auditor/file')->where('visit.step', 'sealed')->where('visit.actions', null)
        ->where('visit.seal_sha256', fn (string $digest): bool => strlen($digest) === 64)->where('site', null)
        // Sealed work is held, not offered: no offer clock and no "Application preview" eyebrow (#954).
        ->where('job.state', 'assigned')->where('job.accept_by', null)->where('job.independence', null)
        ->where('jobs.assigned', []));
    $this->actingAs($user)->get('/auditor')->assertOk()->assertInertia(fn (Assert $page): Assert => $page
        ->where('standing.jobs_done', 1)->where('in_progress', [])
        ->where('activity.0.kind', 'visit_sealed')->where('activity.0.outcome', 'pass')
        ->where('activity.0.link.url', '/auditor/jobs/'.$assignment->id));
    $this->actingAs($user)->get('/auditor/profile')->assertOk()->assertInertia(fn (Assert $page): Assert => $page->where('jobs_done', 1));
    expect(fn () => DB::transaction(fn () => FlashAuditVisit::query()->sole()->forceFill(['outcome' => 'fail'])->save()))
        ->toThrow(QueryException::class);

    $events = [];
    Notification::assertSentTo($fixture['staff'], FlashAuditVisitUpdate::class, function (FlashAuditVisitUpdate $mail) use (&$events, $fixture): bool {
        $events[] = $mail->event;
        expect((string) $mail->toMail($fixture['staff'])->subject)->not->toBe('');

        return true;
    });
    expect($events)->toBe(['checked_in', 'fieldwork', 'findings', 'sealed']);

    // The sealed visit is finished work: no 24-hour alert, and the register lists it published.
    $this->travel(25)->hours();
    expect(Artisan::call('audits:alert-overdue-flash'))->toBe(0)->and(trim(Artisan::output()))->toBe('Alerted 0 overdue Flash audits.');
});

it('seals a visit the partner could not get into as a red flag and tells staff and every holder', function (): void {
    Notification::fake();
    ['fixture' => $fixture, 'user' => $user, 'assignment' => $assignment] = flashVisitJob();
    $holder = $fixture['authority']['users'][0];
    app()->instance(BusinessHolders::class, new class($holder->party_id) implements BusinessHolders
    {
        public function __construct(private string $party) {}

        public function parties(string $businessId): array
        {
            return [$this->party];
        }
    });

    flashVisitStep($user, $assignment, 0, 'no_access', [...FLASH_VISIT_DOOR, 'reason' => 'gone'])->assertStatus(422)->assertJsonPath('errors.reason.0', 'Say why you could not get in.');
    flashVisitStep($user, $assignment, 0, 'no_access', [...FLASH_VISIT_DOOR, 'reason' => 'refused', 'note' => 'No'])->assertStatus(422)
        ->assertJsonPath('errors.note.0', 'Say what you saw and who you spoke to.');
    flashVisitStep($user, $assignment, 0, 'no_access', [...FLASH_VISIT_DOOR, 'reason' => 'refused', 'note' => "Manager refused\u{0007} entry."])->assertStatus(422)
        ->assertJsonPath('errors.note.0', 'Use plain text of at most 1000 characters.');
    flashVisitStep($user, $assignment, 0, 'no_access', [...FLASH_VISIT_DOOR, 'reason' => 'refused', 'note' => 'The manager refused entry and would not give a reason.'])->assertOk()
        ->assertJsonPath('visit.step', 'sealed')->assertJsonPath('visit.outcome', 'no_access')
        ->assertJsonPath('visit.no_access.reason', 'refused')->assertJsonPath('visit.timeline.*.step', ['no_access', 'sealed']);

    expect($assignment->refresh()->status)->toBe('completed')
        ->and(PartyNotice::query()->where('party_id', $holder->party_id)->where('kind', PartyNoticeKind::FlashAuditRedFlag->value)->count())->toBe(1);
    Notification::assertSentTo($fixture['staff'], FlashAuditVisitUpdate::class,
        fn (FlashAuditVisitUpdate $mail): bool => $mail->event === 'no_access' && str_contains($mail->detail, 'Entry was refused.'));
    Notification::assertSentTo($holder, FlashAuditRedFlag::class, function (FlashAuditRedFlag $mail) use ($holder): bool {
        expect((string) $mail->toMail($holder)->subject)->toContain('Audit alert');

        return $mail->outcome === 'no_access';
    });

    $this->actingAs($fixture['staff'])->get(route('staff.reports.index'))->assertOk()->assertInertia(fn (Assert $page): Assert => $page
        ->where('rows', fn (Collection $rows): bool => $rows->contains(fn (array $row): bool => $row['id'] === $assignment->id && $row['status'] === 'escalated'
            && $row['sealed_at'] === now('UTC')->format('Y-m-d\TH:i:s\Z'))));

    // A repeat Flash audit shows the partner what the last visit found and its red flag (#924).
    $this->travel(1)->hours();
    $again = flashVisitRepeat($assignment);
    Fixture::respond($user, $again);
    $again->refresh();
    $this->actingAs($user)->get('/auditor/jobs/'.$again->id)->assertOk()->assertInertia(fn (Assert $page): Assert => $page
        ->where('file.history.last_audit.kind', 'flash')->where('file.history.last_audit.by', $user->name)
        ->where('file.history.last_audit.summary', 'Could not access the business (refused): The manager refused entry and would not give a reason.')
        ->where('file.history.flags', fn (Collection $flags): bool => $flags->count() === 1
            && str_contains((string) $flags->first(), 'Could not access the business (refused)')));

    // Staff keep the earlier visit, with its photos, once the new one starts.
    flashVisitStep($user, $again, 0, 'check_in', FLASH_VISIT_DOOR)->assertOk();
    $this->actingAs($fixture['staff'])->get(route('staff.businesses.index', ['business' => $fixture['business']]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.visit.step', 'checked_in')
            ->where('party.audit.past_visits.0.outcome', 'no_access')->count('party.audit.past_visits', 1)
            // The red flag stays on the business while a newer, clean visit is under way.
            ->where('party.audit.red_flag', true));

    // The flag does not depend on the visits loaded: with only the newest (clean) visit in the window,
    // the no-access visit outside it still flags the business.
    $visits = app(GetFlashAuditVisit::class);
    $window = $visits->forBusiness($fixture['staff']->id, $fixture['business'], 1);
    expect($window)->toHaveCount(1)
        ->and($window[0]['assignment_id'])->toBe($again->id)
        ->and($window[0]['visit']['outcome'])->toBeNull()
        ->and($visits->redFlagged($fixture['staff']->id, $fixture['business']))->toBeTrue();

    // Once the later visit is sealed too, the earlier sealed visit's page lists no visit after it (QA #929).
    $this->travel(1)->hours();
    flashVisitStep($user, $again, 1, 'no_access', [...FLASH_VISIT_DOOR, 'reason' => 'closed', 'note' => 'The shop was shut with no notice on the door.'])->assertOk();
    $this->actingAs($user)->get('/auditor/jobs/'.$assignment->id)->assertOk()->assertInertia(fn (Assert $page): Assert => $page
        ->where('file.history.last_audit', null)->where('file.history.flags', []));
    $this->actingAs($fixture['staff']);
});

it('keeps the statements the partner checked on a sealed visit, and lets them open each one (QA #929)', function (): void {
    Notification::fake();
    ['fixture' => $fixture, 'user' => $user, 'assignment' => $assignment, 'document' => $document] = flashVisitJob(statements: true);
    flashVisitStep($user, $assignment, 0, 'check_in', FLASH_VISIT_DOOR)->assertOk();
    flashVisitStep($user, $assignment, 1, 'no_access', [...FLASH_VISIT_DOOR, 'reason' => 'closed', 'note' => 'The shutters were down all day.'])->assertOk();

    expect($assignment->refresh()->status)->toBe('completed');
    $this->actingAs($user)->get('/auditor/jobs/'.$assignment->id)->assertOk()->assertInertia(fn (Assert $page): Assert => $page
        ->where('visit.step', 'sealed')->where('file.documents.0.id', $document));
    $this->actingAs($user)->get('/auditor/jobs/'.$assignment->id.'/statements/'.$document)->assertOk();
    $this->actingAs($fixture['staff']);
});

it('records each way in which the partner could not get in, and a failed visit, as a red flag', function (string $reason, string $text): void {
    Notification::fake();
    ['fixture' => $fixture, 'user' => $user, 'assignment' => $assignment] = flashVisitJob();
    flashVisitStep($user, $assignment, 0, 'check_in', FLASH_VISIT_DOOR)->assertOk();
    flashVisitStep($user, $assignment, 1, 'no_access', [...FLASH_VISIT_DOOR, 'reason' => $reason, 'note' => 'Neighbours said it moved away last month.'])->assertOk()
        ->assertJsonPath('visit.check_in.accuracy_m', 12)->assertJsonPath('visit.outcome', 'no_access');

    Notification::assertSentTo($fixture['staff'], FlashAuditVisitUpdate::class, fn (FlashAuditVisitUpdate $mail): bool => str_starts_with($mail->detail, $text));
})->with([['closed', 'The business was closed.'], ['not_found', 'The business was not at its registered address.']]);

it('seals a failed visit as a red flag for staff', function (): void {
    Notification::fake();
    ['fixture' => $fixture, 'user' => $user, 'assignment' => $assignment] = flashVisitJob();
    flashVisitStep($user, $assignment, 0, 'check_in', FLASH_VISIT_DOOR)->assertOk();
    flashVisitPhoto($user, $assignment, 'premises')->assertOk();
    flashVisitPhoto($user, $assignment, 'stock')->assertOk();
    flashVisitStep($user, $assignment, 3, 'complete_fieldwork', ['stock_counted' => '500000', 'stock_declared' => '500000', 'ledgers' => 'reconciled'])->assertOk();
    flashVisitStep($user, $assignment, 4, 'findings', ['outcome' => 'fail', 'summary' => 'The shop holds a fraction of the stock its records show.'])->assertOk();
    flashVisitStep($user, $assignment, 5, 'seal', ['confirm' => true])->assertOk()->assertJsonPath('visit.outcome', 'fail');

    Notification::assertSentTo($fixture['staff'], FlashAuditVisitUpdate::class,
        fn (FlashAuditVisitUpdate $mail): bool => $mail->event === 'fieldwork' && str_contains($mail->detail, 'no difference') && str_contains($mail->detail, 'reconciled'));
    Notification::assertSentTo($fixture['staff'], FlashAuditVisitUpdate::class, fn (FlashAuditVisitUpdate $mail): bool => $mail->event === 'sealed' && $mail->outcome === 'fail');
    $this->actingAs($fixture['staff'])->get(route('staff.businesses.index', ['business' => $fixture['business']]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('party.audit.visit.step', 'sealed')->where('party.audit.visit.outcome', 'fail')->where('party.audit.red_flag', true)
            ->where('party.audit.visit.actions', null)
            ->where('party.audit.visit.photos.0.url', fn (string $url): bool => str_starts_with($url, '/admin/audit-assignments/'.$assignment->id.'/visit/photos/'))
            // The business's activity shows the audit and each step of the visit, the fail as a red flag (#924).
            ->where('party.history', fn (Collection $history): bool => $history->pluck('action.code')->intersect(
                ['audit.request', 'audit.accept', 'visit.check_in', 'visit.fieldwork', 'visit.findings', 'visit.red_flag'])->count() === 6
                && $history->firstWhere('action.code', 'visit.red_flag')['action']['label'] === 'Red flag: visit sealed · Flash audit · Fail'
                && $history->firstWhere('action.code', 'visit.red_flag')['reason'] === 'The shop holds a fraction of the stock its records show.'));

    // The escalated register row opens the business's page, where the audit is managed (#924).
    $row = collect(auditVisitRegister($fixture['staff']))->firstWhere('id', $assignment->id);
    expect($row['status'])->toBe('escalated')
        ->and($row['links']['business'])->toBe(['url' => '/admin/businesses/'.$fixture['business'], 'method' => 'get']);

    // The partner's next visit to the business reads the failed one back, with its findings, as a flag.
    $again = flashVisitRepeat($assignment);
    Fixture::respond($user, $again);
    $this->actingAs($user)->get('/auditor/jobs/'.$again->id)->assertOk()->assertInertia(fn (Assert $page): Assert => $page
        ->where('file.history.last_audit.summary', 'Fail: The shop holds a fraction of the stock its records show.')
        ->where('file.history.flags', fn (Collection $flags): bool => $flags->count() === 1 && str_contains((string) $flags->first(), 'Fail: The shop')));
});

it('keeps a partner on the Flash audit they took when the staff e-mail cannot be sent', function (): void {
    $fixture = Fixture::make(1);
    $user = $fixture['partners'][0]['user'];
    $assignment = Fixture::request($fixture);
    app()->instance(AuditDispatchAlerts::class, Mockery::mock(AuditDispatchAlerts::class, fn ($mock) => $mock->shouldReceive('flashVisit')->andThrow(new RuntimeException('Mail is down.'))));
    app()->forgetInstance(AuditAssignmentStore::class);
    $log = Log::spy();

    Fixture::respond($user, $assignment);

    expect($assignment->refresh()->status)->toBe('accepted');
    $log->shouldHaveReceived('error', ['Mail is down.', Mockery::any()]);
});

it('refuses a visit on work that is not an on-site Flash visit and keeps photos to their limits', function (): void {
    ['fixture' => $fixture, 'user' => $user, 'assignment' => $assignment] = flashVisitJob();
    $other = Fixture::request(Fixture::make(1), 'routine');

    flashVisitStep($user, $assignment, 0, 'teleport')->assertUnprocessable()->assertJsonValidationErrors('action');
    // A failed staff e-mail never undoes the step; the visit then reads as in progress, overdue after its deadline.
    app()->instance(AuditDispatchAlerts::class, Mockery::mock(AuditDispatchAlerts::class, fn ($mock) => $mock->shouldReceive('flashVisit')->andThrow(new RuntimeException('Mail is down.'))));
    app()->forgetInstance(FlashAuditVisitStore::class);
    flashVisitStep($user, $assignment, 0, 'check_in', FLASH_VISIT_DOOR)->assertOk();
    $assignments = app(AuditAssignmentStore::class);
    $context = (int) app(AuthorizeActiveRole::class)->context($user->id, 'auditor')['context_revision'];
    expect($assignments->withAccepted($user->id, $context, $assignment->id, fn (array $accepted): bool => $assignments->completeFlashVisit($accepted, 'none', $user->id)))->toBeFalse();
    $register = fn (): string => (string) collect(auditVisitRegister($fixture['staff']))->firstWhere('id', $assignment->id)['status'];
    expect($register())->toBe('in_progress');
    $this->travel(25)->hours();
    expect($register())->toBe('overdue');
    $this->travelBack();
    flashVisitPhoto($user, $assignment, 'selfie')->assertUnprocessable()->assertJsonValidationErrors('label');
    $this->actingAs($user)->post('/auditor/jobs/'.$assignment->id.'/visit/photos', ['photo' => UploadedFile::fake()->createWithContent('a.txt', 'text'),
        'label' => 'other', ...FLASH_VISIT_DOOR, 'captured_at' => 'now'], ['Accept' => 'application/json'])->assertUnprocessable()->assertJsonValidationErrors('photo');

    $store = app(FlashAuditVisitStore::class);
    $position = ['latitude' => -1.9441, 'longitude' => 30.0619, 'accuracy_m' => 5];
    $rejected = function (callable $call): CommandRejection {
        try {
            $call();
        } catch (CommandRejection $rejection) {
            return $rejection;
        }

        throw new RuntimeException('Expected a refusal.');
    };
    $context = (int) app(AuthorizeActiveRole::class)->context($user->id, 'auditor')['context_revision'];
    expect($rejected(fn () => $store->addPhoto($user->id, $context, $assignment->id, 'selfie', 'x', 'image/jpeg', $position, 'now'))->fieldErrors)
        ->toBe(['label' => ['Choose what the photo shows.']])
        ->and($rejected(fn () => $store->addPhoto($user->id, $context, $assignment->id, 'other', '', 'image/jpeg', $position, 'now'))->fieldErrors)
        ->toBe(['photo' => ['Take the photo again with the in-app camera.']])
        ->and($rejected(fn () => $store->act($user->id, $context, $assignment->id, 1, 'teleport', []))->reason)->toBe('FLASH_VISIT_STEP_INVALID');

    $visit = FlashAuditVisit::query()->sole();
    foreach (range(1, FlashFieldVisit::MAX_PHOTOS) as $index) {
        (new FlashAuditPhoto)->forceFill(['visit_id' => $visit->id, 'label' => 'other', 'media_type' => $index === 1 ? 'image/png' : 'image/webp', 'size_bytes' => 1,
            'sha256' => hash('sha256', 'x'), 'content' => 'x', 'location' => $position, 'captured_at' => now('UTC'), 'created_at' => now('UTC')])->save();
    }
    $photos = FlashAuditPhoto::query()->orderBy('id')->pluck('media_type', 'id')->all();
    foreach ($photos as $id => $type) {
        $response = $this->actingAs($user)->get('/auditor/jobs/'.$assignment->id.'/visit/photos/'.$id)->assertOk()->assertHeader('Content-Type', $type);
        expect((string) $response->headers->get('Content-Disposition'))->toEndWith($type === 'image/png' ? '.png' : '.webp');
    }
    expect($rejected(fn () => $store->addPhoto($user->id, $context, $assignment->id, 'other', 'x', 'image/png', $position, 'now'))->fieldErrors)
        ->toBe(['photo' => ['A visit keeps at most 20 photos.']]);

    Fixture::respond($other->party_id === $user->party_id ? $user : User::query()->where('party_id', $other->party_id)->sole(), $other);
    $partner = User::query()->where('party_id', $other->refresh()->party_id)->sole();
    expect(app(FlashAuditVisitStore::class)->find($partner->id, (int) app(AuthorizeActiveRole::class)->context($partner->id, 'auditor')['context_revision'], $other->id))->toBeNull();
    flashVisitStep($partner, $other, 0, 'check_in', FLASH_VISIT_DOOR)->assertStatus(409)->assertJsonPath('code', 'FLASH_VISIT_NOT_APPLICABLE');
    flashVisitPhoto($partner, $other, 'premises')->assertStatus(409)->assertJsonPath('code', 'FLASH_VISIT_NOT_APPLICABLE');
    $this->actingAs($partner)->get('/auditor/jobs/'.$other->id)->assertOk()->assertInertia(fn (Assert $page): Assert => $page->where('visit', null));

    $this->actingAs($partner)->get('/auditor/jobs/'.$assignment->id.'/visit/photos/'.FlashAuditPhoto::query()->value('id'))->assertNotFound();
    expect(fn () => FlashFieldVisit::draft(['ledgers' => 'maybe']))->toThrow(CommandRejection::class, 'FLASH_VISIT_INPUT_INVALID');
    expect(fn () => app(ReadFlashAuditPhoto::class)->forStaff($partner->id, $assignment->id, (string) FlashAuditPhoto::query()->value('id')))->toThrow(IdentityViolation::class, 'STAFF_ACCESS_REQUIRED');
});

it('words each step of the visit for the staff e-mail', function (string $event, ?string $outcome, string $headline, ?string $verdict): void {
    $staff = User::factory()->create();
    $mail = new FlashAuditVisitUpdate('Kivu Harvest', 'Jean Habimana', $event, $outcome, 'Detail.', 'https://rozine.test/admin/audits');
    $rendered = $mail->toMail($staff);
    $text = (string) $rendered->render();

    expect((string) $rendered->subject)->toContain($headline)->and($mail->redFlag())->toBe(in_array($outcome, ['fail', 'no_access'], true));
    if ($verdict !== null) {
        expect($text)->toContain($verdict);
    }
})->with([
    ['accepted', null, 'Jean Habimana accepted the Flash audit of Kivu Harvest', null],
    ['checked_in', null, 'Jean Habimana checked in at Kivu Harvest', null],
    ['fieldwork', null, 'finished fieldwork', null],
    ['findings', 'pass', 'recorded findings', 'Pass'],
    ['findings', 'concern', 'recorded findings', 'Concern'],
    ['sealed', 'fail', 'sealed the Flash audit', 'Fail'],
    ['no_access', 'no_access', 'could not get into', 'Could not access the business'],
]);

it('does not count on-site Flash visits toward rotation, so the same partner can take the next job', function (): void {
    ['fixture' => $fixture, 'user' => $user, 'assignment' => $assignment] = flashVisitJob();
    $note = ['reason' => 'refused', 'note' => 'The manager refused entry and would not give a reason.'];
    flashVisitStep($user, $assignment, 0, 'no_access', [...FLASH_VISIT_DOOR, ...$note])->assertOk();
    foreach ([1, 2] as $visit) {
        $assignment = flashVisitRepeat($assignment);
        expect($assignment->party_id)->toBe($user->party_id);
        Fixture::respond($user, $assignment);
        flashVisitStep($user, $assignment->refresh(), 0, 'no_access', [...FLASH_VISIT_DOOR, ...$note])->assertOk();
    }

    $fourth = flashVisitRepeat($assignment);

    expect($fourth->status)->toBe('offered')->and($fourth->party_id)->toBe($user->party_id)
        ->and(AuditAssignmentVersion::query()->where('assignment_id', $fourth->id)->sole()->selection_basis['candidates'][0]['consecutive_reports'])->toBe(0);
});
