<?php

declare(strict_types=1);

use App\Application\Identity\Contracts\AccountFreezes;
use App\Application\Identity\Contracts\ScreeningCases;
use App\Application\Identity\Contracts\ScreeningLists;
use App\Application\Identity\ReviewInvestorVerifications;
use App\Application\Identity\SaveInvestorVerification;
use App\Application\Identity\SubmitInvestorVerification;
use App\Application\Identity\UploadInvestorVerificationDocument;
use App\Application\Operations\ConfirmScreeningMatch;
use App\Models\ExceptionAction;
use App\Models\InvestorVerification;
use App\Models\Party;
use App\Models\ScreeningCase;
use App\Models\User;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\BusinessAuthorityFixture;
use Tests\Support\StaffFixture;

/*
 * Sanctions and PEP screening (#817; BRS KYC-R04): users, directors and beneficial owners are
 * screened before their identity is approved and every hour after. A possible match blocks the
 * approval and opens a case that only Compliance can clear, with a reason. Acceptance: a test name
 * on a sanctions list is blocked and appears in the Compliance queue.
 */

/** @param  list<string>  $roles */
function screeningStaff(array $roles): User
{
    $user = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($user, $roles, 'Sanctions screening.');

    return $user;
}

/** Drives a person's own identity check to `submitted` through the participant commands. */
function screenedSubmission(User $user): InvestorVerification
{
    $context = $user->context_revision;
    $png = "\x89PNG\r\n\x1a\nsynthetic identity image";
    $revision = 0;
    $step = function (array $result) use (&$revision): void {
        expect($result['status'])->toBe('completed');
        $revision++;
    };
    $step(app(SaveInvestorVerification::class)->handle($user->id, $context, $revision, 'personal', ['date_of_birth' => '1/5/1990'], (string) Str::uuid()));
    $step(app(UploadInvestorVerificationDocument::class)->handle($user->id, $context, $revision, 'id_front', 'front.png', $png, (string) Str::uuid()));
    $step(app(UploadInvestorVerificationDocument::class)->handle($user->id, $context, $revision, 'id_back', 'back.png', $png, (string) Str::uuid()));
    $step(app(SaveInvestorVerification::class)->handle($user->id, $context, $revision, 'document',
        ['id_type' => 'national_id', 'id_number' => '1 1990 8 '.random_int(1000000, 9999999).' 6 78'], (string) Str::uuid()));
    $step(app(UploadInvestorVerificationDocument::class)->handle($user->id, $context, $revision, 'selfie', 'selfie.png', $png, (string) Str::uuid()));
    $step(app(SubmitInvestorVerification::class)->handle($user->id, $context, $revision, (string) Str::uuid()));

    return InvestorVerification::query()->where('party_id', $user->party_id)->sole();
}

/**
 * Runs a statement the database refuses in its own savepoint, so the test's transaction carries on.
 *
 * @param  Closure(): mixed  $statement
 * @return Closure(): mixed
 */
function inScreeningSavepoint(Closure $statement): Closure
{
    return fn (): mixed => DB::transaction($statement);
}

/** The fixture's mandate with its second person named as on the PEP stub list. */
function withExposedDirector(mixed $authority): mixed
{
    $authority['terms']['people'][1]['name'] = 'Exposed Test Person';

    return $authority;
}

beforeEach(function (): void {
    $this->freezeSecond();
    $this->withoutVite();
    $this->compliance = screeningStaff(['compliance']);
    $this->listed = User::factory()->create(['name' => 'Sanctions Test Person', 'party_id' => Party::factory()]);
    $this->props = function (User $staff, string $route, array $query = []): array {
        $props = [];
        $this->actingAs($staff)->get(route($route, $query))->assertOk()
            ->assertInertia(function (Assert $page) use (&$props): void {
                $props = $page->toArray()['props'];
            });

        return $props;
    };
    $this->approve = fn (InvestorVerification $case): array => app(ReviewInvestorVerifications::class)
        ->approve($this->compliance->id, $case->id, $case->revision, 'Document and selfie match the account holder.', (string) Str::uuid());
});

it('blocks a listed name at approval and opens one case on the Compliance queue', function (): void {
    $case = screenedSubmission($this->listed);

    expect(($this->approve)($case))->toMatchArray(['status' => 'rejected', 'code' => 'SCREENING_MATCH'])
        ->and(($this->approve)($case))->toMatchArray(['status' => 'rejected', 'code' => 'SCREENING_MATCH'])
        ->and(ScreeningCase::query()->sole()->only(['party_id', 'source', 'business_id', 'name', 'list', 'entry']))->toBe([
            'party_id' => $this->listed->party_id, 'source' => 'investor', 'business_id' => null, 'name' => 'Sanctions Test Person',
            'list' => 'UN', 'entry' => 'Sanctions Test Person'])
        ->and($case->fresh()?->status)->toBe('submitted');

    $this->actingAs($this->compliance)->post(route('staff.investor-verifications.approve', ['verification' => $case->id]),
        ['request_id' => (string) Str::uuid(), 'expected_revision' => $case->revision, 'reason' => 'Looks right.'])
        ->assertSessionHasErrors(['form' => 'A possible sanctions or PEP list match holds this case. Compliance clears it on Exceptions before it can be approved.']);

    $kyc = ($this->props)($this->compliance, 'staff.investor-verifications.index', ['verification' => $case->id]);
    expect($kyc['entries'][0]['blocked'])->toBe('SCREENING_MATCH')
        ->and($kyc['review']['blocked'])->toBe('SCREENING_MATCH')
        ->and(array_keys($kyc['review']['actions']))->toBe(['reject'])
        ->and($kyc['stats']['sanctions_hits'])->toBe(1)
        ->and($kyc['stats']['aml_alerts'])->toBeNull()
        ->and($kyc['review']['screening'])->toBe([['reference' => ScreeningCase::reference(ScreeningCase::query()->sole()->id), 'list' => 'UN',
            'entry' => 'Sanctions Test Person', 'status' => 'open']]);

    $screening = ScreeningCase::query()->sole();
    $props = ($this->props)($this->compliance, 'staff.exceptions.index', ['kind' => 'screening']);
    expect($props['exceptions'])->toHaveCount(1)
        ->and($props['exceptions'][0])->toMatchArray(['id' => $screening->id, 'kind' => 'screening',
            'reference' => 'SCR-'.Str::upper(Str::substr($screening->id, -6)), 'subject' => ['kind' => 'investor', 'label' => 'Sanctions Test Person'],
            'note_title' => null, 'description' => 'Possible match on the UN sanctions list. Listed entry: Sanctions Test Person. Screened name: Sanctions Test Person. '
                .'Basis: every word of the name matches the entry; the list gives no date of birth or nationality.', 'amount' => null,
            'deadline' => null, 'age_days' => 0, 'link' => ['url' => '/admin/investor-verifications?verification='.$case->id, 'method' => 'get']])
        ->and($props['exceptions'][0]['actions']['resolve'])->toBe(['url' => '/admin/exceptions/screening/'.$screening->id.'/resolve', 'method' => 'post'])
        ->and($props['exceptions'][0]['actions']['confirm'])->toBe(['url' => '/admin/exceptions/screening/'.$screening->id.'/confirm', 'method' => 'post']);
});

it('shows a possible match to Compliance alone, and lets no one else work it', function (): void {
    screenedSubmission($this->listed);
    expect(app(ScreeningCases::class)->sweep())->toBe(1);
    $screening = ScreeningCase::query()->sole();

    foreach ([screeningStaff(['treasury']), screeningStaff(['superadmin'])] as $other) {
        $props = ($this->props)($other, 'staff.exceptions.index');
        /** @var list<array{kind: string}> $exceptions */
        $exceptions = $props['exceptions'];
        /** @var list<array{key: string, count: int}> $chips */
        $chips = $props['chips'];
        expect(array_column($exceptions, 'kind'))->not->toContain('screening')
            ->and(array_column($chips, 'count', 'key')['screening'])->toBe(0);
        foreach (['resolve', 'escalate'] as $step) {
            $this->actingAs($other)->post(route('staff.exceptions.'.$step, ['kind' => 'screening', 'subject' => $screening->id]),
                ['request_id' => (string) Str::uuid(), 'reason' => 'Not a match.'])
                ->assertSessionHasErrors(['reason' => 'Only Compliance works and clears a possible sanctions or PEP match.']);
        }
    }
    expect(ExceptionAction::query()->count())->toBe(0);
});

it('approves once Compliance clears a false match with a reason, and never reopens that match', function (): void {
    $case = screenedSubmission($this->listed);
    ($this->approve)($case);
    $screening = ScreeningCase::query()->sole();

    $this->actingAs($this->compliance)->post(route('staff.exceptions.resolve', ['kind' => 'screening', 'subject' => $screening->id]),
        ['request_id' => (string) Str::uuid(), 'reason' => 'Different date of birth and nationality from the UN entry.'])->assertSessionHasNoErrors();

    expect(ExceptionAction::query()->where('action', 'resolve')->sole()->only(['kind', 'subject_id', 'note']))
        ->toBe(['kind' => 'screening', 'subject_id' => $screening->id, 'note' => 'Different date of birth and nationality from the UN entry.'])
        ->and(app(ScreeningCases::class)->sweep())->toBe(0)
        ->and(ScreeningCase::query()->count())->toBe(1)
        ->and(($this->props)($this->compliance, 'staff.investor-verifications.index')['stats']['sanctions_hits'])->toBe(0)
        ->and(($this->approve)($case))->toMatchArray(['status' => 'completed'])
        ->and($case->fresh()?->status)->toBe('approved');
});

it('confirms a true match apart from clearing: the case closes, the account freezes and the person stays held', function (): void {
    $case = screenedSubmission($this->listed);
    ($this->approve)($case);
    $screening = ScreeningCase::query()->sole();
    $reference = ScreeningCase::reference($screening->id);
    $confirm = fn (string $requestId) => $this->actingAs($this->compliance)->post(route('staff.exceptions.screening.confirm', ['match' => $screening->id]),
        ['request_id' => $requestId, 'reason' => 'Same date of birth and nationality as the UN entry.']);

    $requestId = (string) Str::uuid();
    $confirm($requestId)->assertSessionHasNoErrors();
    $this->get(route('staff.exceptions.index'))
        ->assertInertia(fn (Assert $page): Assert => $page->hasFlash('toast', ['type' => 'success', 'message' => 'Match confirmed. The account is frozen and stays held.']));
    $confirm($requestId)->assertSessionHasNoErrors();

    expect(ExceptionAction::query()->sole()->only(['kind', 'subject_id', 'action', 'note']))
        ->toBe(['kind' => 'screening', 'subject_id' => $screening->id, 'action' => 'resolve', 'note' => 'Confirmed match. Same date of birth and nationality as the UN entry.'])
        ->and(DB::table('screening_confirmations')->get(['case_id', 'reason', 'actor_user_id'])->map(fn (object $row): array => (array) $row)->all())
        ->toBe([['case_id' => $screening->id, 'reason' => 'Same date of birth and nationality as the UN entry.', 'actor_user_id' => $this->compliance->id]])
        ->and(app(AccountFreezes::class)->trail($this->listed->party_id))->toHaveCount(1)
        ->and(app(AccountFreezes::class)->current($this->listed->party_id)['reason'] ?? null)
        ->toBe('Confirmed match on the UN sanctions list ('.$reference.'): Same date of birth and nationality as the UN entry.')
        ->and(app(ScreeningCases::class)->sweep())->toBe(0)
        ->and(app(ScreeningCases::class)->holds($this->listed->party_id))->toBeTrue()
        ->and(($this->approve)($case))->toMatchArray(['status' => 'rejected', 'code' => 'SCREENING_MATCH']);

    $kyc = ($this->props)($this->compliance, 'staff.investor-verifications.index', ['verification' => $case->id]);
    expect($kyc['review']['blocked'])->toBe('SCREENING_MATCH')
        ->and($kyc['review']['screening'])->toBe([['reference' => $reference, 'list' => 'UN', 'entry' => 'Sanctions Test Person', 'status' => 'confirmed']])
        ->and(($this->props)($this->compliance, 'staff.exceptions.index', ['kind' => 'screening'])['exceptions'])->toBe([]);
});

it('confirms a match on an account already frozen without freezing it twice', function (): void {
    screenedSubmission($this->listed);
    app(ScreeningCases::class)->sweep();
    $screening = ScreeningCase::query()->sole();
    expect(app(AccountFreezes::class)->freeze($this->compliance->id, $this->listed->party_id, 'Held while we check the match.', (string) Str::uuid()))
        ->toMatchArray(['status' => 'completed']);

    $this->actingAs($this->compliance)->post(route('staff.exceptions.screening.confirm', ['match' => $screening->id]),
        ['request_id' => (string) Str::uuid(), 'reason' => 'True match.'])->assertSessionHasNoErrors();

    expect(app(AccountFreezes::class)->trail($this->listed->party_id))->toHaveCount(1)
        ->and(app(AccountFreezes::class)->current($this->listed->party_id)['reason'] ?? null)->toBe('Held while we check the match.')
        ->and(DB::table('screening_confirmations')->count())->toBe(1);
});

it('refuses to confirm a match without Compliance, a reason, or an open case, and records nothing', function (): void {
    screenedSubmission($this->listed);
    app(ScreeningCases::class)->sweep();
    $screening = ScreeningCase::query()->sole();
    $confirm = fn (User $staff, string $case, ?string $reason) => $this->actingAs($staff)
        ->post(route('staff.exceptions.screening.confirm', ['match' => $case]), ['request_id' => (string) Str::uuid(), 'reason' => $reason]);

    foreach ([screeningStaff(['treasury']), screeningStaff(['superadmin'])] as $other) {
        $confirm($other, $screening->id, 'True match.')->assertSessionHasErrors(['reason' => 'Only Compliance confirms a sanctions or PEP match.']);
    }
    $confirm($this->compliance, $screening->id, '  ')->assertSessionHasErrors(['reason' => 'Write why this is a true match. It is recorded with your name.']);
    $confirm($this->compliance, (string) Str::ulid(), 'True match.')->assertSessionHasErrors(['reason' => 'This match is no longer open. Refresh the page.']);

    expect(ExceptionAction::query()->count())->toBe(0)->and(DB::table('screening_confirmations')->count())->toBe(0)
        ->and(app(AccountFreezes::class)->isFrozen($this->listed->party_id))->toBeFalse();

    $this->actingAs($this->compliance)->post(route('staff.exceptions.resolve', ['kind' => 'screening', 'subject' => $screening->id]),
        ['request_id' => (string) Str::uuid(), 'reason' => 'Different date of birth.'])->assertSessionHasNoErrors();
    $confirm($this->compliance, $screening->id, 'True match.')->assertSessionHasErrors(['reason' => 'This match is no longer open. Refresh the page.']);
    expect(DB::table('screening_confirmations')->count())->toBe(0)
        ->and(app(ScreeningCases::class)->forParty($this->listed->party_id))->toBe([]);
});

it('undoes the whole confirmation when the freeze is refused', function (): void {
    screenedSubmission($this->listed);
    app(ScreeningCases::class)->sweep();
    $screening = ScreeningCase::query()->sole();
    $this->mock(AccountFreezes::class, function ($freezes): void {
        $freezes->shouldReceive('isFrozen')->andReturn(false);
        $freezes->shouldReceive('freeze')->andReturn(['status' => 'rejected', 'code' => 'ACCOUNT_ALREADY_FROZEN', 'data' => []]);
    });

    expect(app(ConfirmScreeningMatch::class)->handle($this->compliance->id, (string) Str::uuid(), $screening->id, 'True match.'))
        ->toBe(['status' => 'rejected', 'code' => 'ACCOUNT_ALREADY_FROZEN', 'field_errors' => [], 'http_status' => 409])
        ->and(ExceptionAction::query()->count())->toBe(0)
        ->and(DB::table('screening_confirmations')->count())->toBe(0);
});

it('screens directors and beneficial owners on current mandates and everyone under review, every hour', function (): void {
    $business = BusinessAuthorityFixture::configure(withExposedDirector(BusinessAuthorityFixture::make('organization', 2)))['data']['business']['id'];
    screenedSubmission(User::factory()->create(['name' => 'person  TEST, ofac', 'party_id' => Party::factory()]));
    screenedSubmission(User::factory()->create(['name' => 'Aline Uwase', 'party_id' => Party::factory()]));
    User::factory()->create(['name' => 'Eu Test Person', 'party_id' => Party::factory()]);

    expect(Artisan::call('screening:run'))->toBe(0)
        ->and(trim(Artisan::output()))->toBe('Opened 2 screening cases.')
        ->and(ScreeningCase::query()->orderBy('list')->get()->map->only(['source', 'business_id', 'list', 'entry'])->all())->toBe([
            ['source' => 'investor', 'business_id' => null, 'list' => 'OFAC', 'entry' => 'Ofac Test Person'],
            ['source' => 'business_person', 'business_id' => $business, 'list' => 'PEP', 'entry' => 'Exposed Test Person'],
        ]);
    expect(Artisan::call('screening:run'))->toBe(0)->and(trim(Artisan::output()))->toBe('Opened 0 screening cases.');

    /** @var list<array{description: string, subject: array{kind: string, label: string}, link: mixed}> $exceptions */
    $exceptions = ($this->props)($this->compliance, 'staff.exceptions.index')['exceptions'];
    $director = array_values(array_filter($exceptions, fn (array $item): bool => str_starts_with($item['description'], 'Possible match on the politically exposed persons list. Listed entry: Exposed Test Person.')))[0];
    expect($director['subject'])->toBe(['kind' => 'business', 'label' => 'Exposed Test Person (Synthetic business)'])
        ->and($director['link'])->toBeNull();

    $events = array_values(array_filter(app(Schedule::class)->events(), fn ($event): bool => str_contains($event->command ?? '', 'screening:run')));
    expect($events)->toHaveCount(1)->and($events[0]->expression)->toBe('0 * * * *')->and($events[0]->withoutOverlapping)->toBeTrue();
});

it('matches the stub list by its words in any order, ignoring case, accents and punctuation', function (): void {
    config(['screening.entries' => [['list' => 'EU', 'name' => 'Émile Ndoli-Kagabo'], ['list' => 'XX', 'name' => 'Unknown List'], 'malformed', ['list' => 'UN']]]);
    $lists = app(ScreeningLists::class);

    expect($lists->matches('kagabo, emile NDOLI'))->toBe([['list' => 'EU', 'entry' => 'Émile Ndoli-Kagabo']])
        ->and($lists->matches('Emile Kagabo'))->toBe([])
        ->and($lists->matches('Unknown List'))->toBe([])
        ->and($lists->matches(' - '))->toBe([]);
});

it('flags the staging QA test account on staging only', function (string $environment, array $expected): void {
    app()->detectEnvironment(fn (): string => $environment);

    expect(app(ScreeningLists::class)->matches('QA KYC Tester 3'))->toBe($expected);
})->with([
    'staging' => ['uat', [['list' => 'UN', 'entry' => 'QA KYC Tester 3']]],
    'production' => ['production', []],
    'tests' => ['testing', []],
]);

it('keeps screening cases append-only and on record past a rollback', function (): void {
    $confirmations = require database_path('migrations/2026_12_04_110000_create_screening_confirmations.php');
    $migration = require database_path('migrations/2026_12_04_060000_create_screening_cases.php');
    $confirmations->down();
    $migration->down();
    $migration->up();
    $confirmations->up();
    screenedSubmission($this->listed);
    app(ScreeningCases::class)->sweep();

    expect(inScreeningSavepoint(fn () => DB::table('screening_cases')->update(['entry' => 'Someone else'])))->toThrow(QueryException::class, 'Screening cases are append-only')
        ->and(inScreeningSavepoint(fn () => DB::table('screening_cases')->delete()))->toThrow(QueryException::class, 'Screening cases are append-only')
        ->and(inScreeningSavepoint(fn () => $migration->down()))->toThrow(QueryException::class, 'Screening cases are on record; rollback is refused');

    $screening = ScreeningCase::query()->sole();
    $this->actingAs($this->compliance)->post(route('staff.exceptions.screening.confirm', ['match' => $screening->id]),
        ['request_id' => (string) Str::uuid(), 'reason' => 'True match.'])->assertSessionHasNoErrors();
    expect(inScreeningSavepoint(fn () => DB::table('screening_confirmations')->update(['reason' => 'Changed'])))->toThrow(QueryException::class, 'Screening confirmations are append-only')
        ->and(inScreeningSavepoint(fn () => DB::table('screening_confirmations')->delete()))->toThrow(QueryException::class, 'Screening confirmations are append-only')
        ->and(inScreeningSavepoint(fn () => DB::table('screening_confirmations')->insert(['id' => (string) Str::ulid(), 'case_id' => $screening->id, 'reason' => ' ',
            'actor_user_id' => $this->compliance->id, 'created_at' => now()])))->toThrow(QueryException::class)
        ->and(inScreeningSavepoint(fn () => $confirmations->down()))->toThrow(QueryException::class, 'Screening confirmations are on record; rollback is refused');
});
