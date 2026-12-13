<?php

declare(strict_types=1);

use App\Application\Business\Contracts\BusinessContacts;
use App\Application\Identity\Contracts\AccountPulse;
use App\Application\Identity\Contracts\IdentityAccessStore;
use App\Application\Identity\Contracts\InstitutionalInvestors;
use App\Application\Identity\Contracts\RoleApplicationStore;
use App\Application\Identity\GetInvestorVerification;
use App\Application\Identity\GetOnboardingHub;
use App\Application\Identity\ReviewRoleApplications;
use App\Application\Identity\SaveInvestorVerification;
use App\Application\Identity\SubmitInvestorVerification;
use App\Application\Identity\UploadInvestorVerificationDocument;
use App\Application\Operations\Contracts\PolicySettings;
use App\Domain\Identity\IdentityViolation;
use App\Domain\Identity\InstitutionalInvestorTerms;
use App\Domain\Operations\CommandRejection;
use App\Models\AuditorProfile;
use App\Models\BusinessCampaign;
use App\Models\BusinessContactVersion;
use App\Models\BusinessProfile;
use App\Models\CommandOperation;
use App\Models\IdentityAuditEvent;
use App\Models\InstitutionalInvestor;
use App\Models\InvestorVerification;
use App\Models\Party;
use App\Models\PartyNotice;
use App\Models\PrimaryHolding;
use App\Models\PrimaryReservationRecord;
use App\Models\RoleApplication;
use App\Models\RoleApplicationDocument;
use App\Models\RoleMembership;
use App\Models\User;
use App\Notifications\Account\OnboardingUpdate;
use App\Notifications\Investor\VerificationDecided;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;
use Symfony\Component\HttpFoundation\Response;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\PrimaryHoldingFixture;
use Tests\Support\StaffFixture;
use Tests\TestCase;

/*
 * Switching role (Erastus, 23 Nov 2026): everyone starts as an Investor through the same identity
 * check (KYC). Once that check is SENT, not yet approved, the person may apply to switch to Business
 * representative (company KYB) or Auditor (ICPAR licence). Compliance decides each application in one
 * place: business KYB on the Businesses page, Auditor licences on the Auditors page. Approval needs the
 * KYC approved and switches the role, so the account keeps exactly one.
 */

beforeEach(function (): void {
    $this->withoutVite();
    $this->travelTo(now()->setDate(2026, 11, 23)->setTime(9, 0));
    $this->officer = User::factory()->withTwoFactor()->create(['name' => 'Grace Officer']);
    StaffFixture::provision($this->officer, ['compliance'], 'Compliance review assignment.');
    $this->person = User::factory()->withTwoFactor()->create(['name' => 'Aline Uwase', 'party_id' => Party::factory()]);
});

/** The person's own Investor KYC, sent to Compliance and waiting. */
function kycSent(User $user, string $idNumber = 'PC 445566'): InvestorVerification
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
    $step(app(SaveInvestorVerification::class)->handle($user->id, $context, $revision, 'document', ['id_type' => 'passport', 'id_number' => $idNumber], (string) Str::uuid()));
    $step(app(UploadInvestorVerificationDocument::class)->handle($user->id, $context, $revision, 'selfie', 'selfie.png', $png, (string) Str::uuid()));
    $step(app(SubmitInvestorVerification::class)->handle($user->id, $context, $revision, (string) Str::uuid()));

    return InvestorVerification::query()->where('party_id', $user->party_id)->sole();
}

function approveKyc(TestCase $test, User $officer, InvestorVerification $case): void
{
    $test->actingAs($officer)->post(route('staff.investor-verifications.approve', $case), ['request_id' => (string) Str::uuid(),
        'expected_revision' => $case->revision, 'reason' => 'Passport and selfie match.'])->assertSessionHasNoErrors();
}

/** @return array<string, mixed> */
function roleEnvelope(User $user, ?int $revision = null): array
{
    return ['request_id' => (string) Str::uuid(), 'identity_context_revision' => $user->refresh()->context_revision,
        'expected_revision' => $revision ?? (int) (RoleApplication::query()->where('party_id', $user->party_id)->value('revision') ?? 0)];
}

/**
 * @param  array<string, string>  $overrides
 * @return array<string, mixed>
 */
function companyAnswers(array $overrides = []): array
{
    return ['legal_name' => 'Kivu Harvest Ltd', 'rdb_code' => '108 123 456', 'tin' => '108123456', 'company_type' => 'private_limited',
        'incorporation_date' => '2019-04-02', 'industry' => 'Agriculture', 'province' => 'Western', 'district' => 'Rubavu', 'sector' => 'Gisenyi', 'cell' => 'Amahoro', 'street' => 'KN 4 Ave',
        'phone' => '+250 788 000 111', ...$overrides];
}

/** @return array<string, mixed> */
function peopleAnswers(): array
{
    return ['representative' => ['title' => 'Managing Director', 'phone' => '+250 788 000 222', 'authorised' => true],
        'directors' => [['full_name' => 'Aline Uwase', 'id_type' => 'national_id', 'id_number' => '1199080012345678', 'nationality' => 'Rwandan']],
        'owners' => [['full_name' => 'Aline Uwase', 'id_type' => 'national_id', 'id_number' => '1199080012345678', 'nationality' => 'Rwandan',
            'ownership_pct' => '60', 'pep' => false], ['full_name' => 'Jean Habimana', 'id_type' => 'passport', 'id_number' => 'pc 99887', 'nationality' => 'Kenyan',
                'ownership_pct' => '40', 'pep' => true]]];
}

function rolePdf(string $name): UploadedFile
{
    return UploadedFile::fake()->createWithContent($name, "%PDF-1.4\nsynthetic {$name}");
}

/** A complete business application, sent. */
function businessSent(TestCase $test, User $user): RoleApplication
{
    $test->actingAs($user)->post(route('role-application.save'), [...roleEnvelope($user), 'role' => 'business', 'step' => 'company', 'answers' => companyAnswers()])
        ->assertSessionHasNoErrors();
    $test->post(route('role-application.save'), [...roleEnvelope($user), 'role' => 'business', 'step' => 'people', 'answers' => peopleAnswers()])->assertSessionHasNoErrors();
    foreach (['rdb_certificate', 'tin_certificate', 'articles', 'shareholder_register', 'id:1199080012345678', 'id:PC99887'] as $slot) {
        $test->post(route('role-application.upload'), [...roleEnvelope($user), 'slot' => $slot, 'file' => rolePdf(str_replace(':', '-', $slot).'.pdf')])->assertSessionHasNoErrors();
    }
    $test->post(route('role-application.save'), [...roleEnvelope($user), 'role' => 'business', 'step' => 'documents', 'answers' => []])->assertSessionHasNoErrors();
    $test->post(route('role-application.submit'), [...roleEnvelope($user), 'declared' => true])->assertRedirect(route('dashboard'))->assertSessionHasNoErrors();

    return RoleApplication::query()->where('party_id', $user->party_id)->sole();
}

/**
 * @param  list<array{key: string, note?: string}>  $items
 * @return TestResponse<Response>
 */
function decideApplication(TestCase $test, User $officer, RoleApplication $application, string $decision, string $note = '', array $items = []): TestResponse
{
    return $test->actingAs($officer)->post(route('staff.role-applications.decide', $application->id), ['request_id' => (string) Str::uuid(),
        'expected_revision' => $application->refresh()->revision, 'decision' => $decision, 'note' => $note, 'items' => $items]);
}

test('the role page waits for the person\'s own KYC to be sent, then offers both roles', function (): void {
    $this->actingAs($this->person)->get(route('role-application.show'))->assertRedirect(route('investor.verification'));
    $this->post(route('role-application.save'), [...roleEnvelope($this->person, 0), 'role' => 'business', 'step' => 'company', 'answers' => companyAnswers()])
        ->assertSessionHasErrors(['form' => 'Send your own identity check (KYC) first. You can continue here straight after.']);

    kycSent($this->person);
    $this->get(route('role-application.show'))->assertOk()->assertInertia(fn (Assert $page): Assert => $page->component('role/apply')
        ->where('role', null)->where('kyc', 'submitted')->where('application.status', 'none')->where('blockers', [])
        ->where('catalog.districts', fn (Collection $districts): bool => $districts->contains('Rubavu')));
    $this->get(route('role-application.show', ['for' => 'auditor']))->assertInertia(fn (Assert $page): Assert => $page->where('role', 'auditor'));
    $this->get(route('dashboard'))->assertInertia(fn (Assert $page): Assert => $page
        ->where('role_application', ['kyc' => 'submitted', 'status' => 'none', 'role' => null, 'held' => null]));
});

test('a business application is filled in step by step, checked, and sent before the KYC is approved', function (): void {
    kycSent($this->person);
    $this->actingAs($this->person);

    // Steps are taken in order and each is validated before it is kept.
    $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'business', 'step' => 'people', 'answers' => peopleAnswers()])
        ->assertSessionHasErrors(['form' => 'Finish the earlier steps first.']);
    $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'business', 'step' => 'company',
        'answers' => companyAnswers(['rdb_code' => '12', 'district' => 'Atlantis', 'incorporation_date' => '2030-01-01'])])
        ->assertSessionHasErrors(['company.rdb_code', 'company.district', 'company.incorporation_date']);
    expect(RoleApplication::query()->count())->toBe(0);

    $application = businessSent($this, $this->person);
    expect($application->status)->toBe('submitted')->and($application->role)->toBe('business')
        ->and($application->state['answers']['company']['rdb_code'] ?? null)->toBe('108123456')
        ->and($application->state['answers']['owners'][1]['id_number'] ?? null)->toBe('PC99887')
        ->and(array_keys($application->state['documents']))->toContain('id:PC99887')
        ->and(RoleApplicationDocument::query()->count())->toBe(6);

    // The applicant sees it under review and can view their own upload, but can no longer change it.
    $this->get(route('role-application.show'))->assertInertia(fn (Assert $page): Assert => $page->where('role', 'business')
        ->where('application.status', 'submitted')->where('application.uploads.articles.filename', 'articles.pdf')
        ->where('application.uploads.articles.id', fn (string $id): bool => RoleApplicationDocument::query()->whereKey($id)->exists()));
    expect($this->get(route('role-application.document', 'articles'))->assertOk()->headers->get('Content-Security-Policy'))
        ->toBe("default-src 'none'; sandbox");
    $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'business', 'step' => 'company', 'answers' => companyAnswers()])
        ->assertSessionHasErrors(['form' => 'Your application is with our Compliance team, so it can no longer be changed.']);
    $this->get(route('dashboard'))->assertInertia(fn (Assert $page): Assert => $page
        ->where('role_application', ['kyc' => 'submitted', 'status' => 'submitted', 'role' => 'business', 'held' => null]));
});

test('compliance reviews business KYB on the Businesses page and approves it only once the KYC is approved', function (): void {
    $kyc = kycSent($this->person);
    $application = businessSent($this, $this->person);

    $this->actingAs($this->officer)->get(route('staff.businesses.index', ['application' => $application->id]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->component('admin/parties')
            ->where('applications.role', 'business')->where('applications.counts.submitted', 1)
            ->where('applications.entries.0.company', 'Kivu Harvest Ltd')->where('applications.entries.0.kyc', 'submitted')
            ->where('application.id', $application->id)->where('application.kyc', 'submitted')->where('application.problems', [])
            ->where('application.allowed_actions', ['approve', 'more', 'reject'])->has('application.documents', 6));
    $document = RoleApplicationDocument::query()->where('slot', 'rdb_certificate')->sole();
    $this->get(route('staff.role-applications.document', [$application->id, $document->id]))->assertOk()
        ->assertHeader('Content-Type', 'application/pdf');
    // The Auditors page does not carry business applications.
    $this->get(route('staff.auditors.index', ['application' => $application->id]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('applications.role', 'auditor')->where('application', null));

    decideApplication($this, $this->officer, $application, 'approve')
        ->assertSessionHasErrors(['form' => "Approve the applicant's own KYC first (Users page). Then approve this application."]);

    approveKyc($this, $this->officer, $kyc);
    expect(RoleMembership::query()->where('party_id', $this->person->party_id)->sole()->only(['role', 'status']))->toBe(['role' => 'investor', 'status' => 'active']);

    decideApplication($this, $this->officer, $application, 'approve')->assertSessionHasNoErrors()
        ->assertRedirect(route('staff.businesses.index', ['application' => $application->id, 'kyb' => 'approved']));

    $application->refresh();
    $roles = RoleMembership::query()->where('party_id', $this->person->party_id)->pluck('status', 'role')->all();
    expect($application->status)->toBe('approved')->and(BusinessProfile::query()->whereKey($application->business_id)->exists())->toBeTrue()
        ->and($roles)->toEqual(['investor' => 'revoked', 'business' => 'active'])
        ->and(IdentityAuditEvent::query()->where('action', 'membership.role_switch')->sole()->actor_user_id)->toBe($this->officer->id)
        // The KYB registered address becomes the Business's first contact, so its Profile and audit dispatch start from Rubavu.
        ->and(BusinessContactVersion::query()->where('business_id', $application->business_id)->sole()->payload)
        ->toMatchArray(['province' => 'Western', 'district' => 'Rubavu', 'sector' => 'Gisenyi', 'cell' => 'Amahoro', 'street' => 'KN 4 Ave', 'phone' => '0788000111']);

    // Exactly one role now: the launcher no longer offers a switch and the page sends them home.
    $this->actingAs($this->person->refresh())->get(route('role-application.show', ['for' => 'auditor']))->assertRedirect(route('dashboard'));
    // It says why on the way back (QA #956), and the dashboard knows the role is held.
    $this->get(route('dashboard'))->assertInertia(fn (Assert $page): Assert => $page->where('role_application.held', 'business')
        ->hasFlash('toast', ['type' => 'info', 'message' => 'You are a Business representative. An account holds one role at a time, so it can\'t apply for another. Contact support@rozine.rw to change roles.']));
    // A retried approval replays without onboarding twice.
    expect(BusinessProfile::query()->count())->toBe(1);
});

test('the staff drawer lists approval problems in plain words, and only while the application can be approved (#752)', function (): void {
    $kyc = kycSent($this->person);
    $application = businessSent($this, $this->person);
    // A rule added after sending (24 Nov: Rwandan phone numbers only) now rejects a stored answer.
    $state = $application->state;
    $state['answers']['representative']['phone'] = '12345';
    $application->forceFill(['state' => $state])->save();
    $drawer = fn (): TestResponse => $this->actingAs($this->officer)
        ->get(route('staff.businesses.index', ['application' => $application->id]));

    $drawer()->assertInertia(fn (Assert $page): Assert => $page
        ->where('application.problems', ['Enter your phone number, for example +250 788 000 000.']));

    approveKyc($this, $this->officer, $kyc);
    $state['answers']['representative']['phone'] = '+250 788 000 222';
    $application->forceFill(['state' => $state])->save();
    decideApplication($this, $this->officer, $application, 'approve')->assertSessionHasNoErrors();
    $application->refresh();
    $state = $application->state;
    $state['answers']['representative']['phone'] = '12345';
    $application->forceFill(['state' => $state])->save();

    $drawer()->assertInertia(fn (Assert $page): Assert => $page->where('application.status', 'approved')
        ->where('application.problems', [])->where('application.blockers', [])->where('application.allowed_actions', []));
});

test('applications of a closed account leave the staff queue and its counts (#746)', function (): void {
    kycSent($this->person);
    businessSent($this, $this->person);
    User::query()->whereKey($this->person->id)->update(['closed_at' => now()]);

    $this->actingAs($this->officer)->get(route('staff.businesses.index'))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('applications.entries', [])->where('applications.counts', []));
});

test('compliance sends an application back naming the items to change, and the applicant fixes and resends it', function (): void {
    Notification::fake();
    kycSent($this->person);
    $application = businessSent($this, $this->person);

    // Compliance ticks the answers and documents to change (24 Nov 2026); only the case's own items may be named.
    decideApplication($this, $this->officer, $application, 'more', 'Please fix these.')->assertSessionHasErrors('items');
    decideApplication($this, $this->officer, $application, 'more', '', [['key' => 'licence.licence_number']])->assertSessionHasErrors('items');
    decideApplication($this, $this->officer, $application, 'more', '', [['key' => 'documents.articles', 'note' => str_repeat('x', 301)]])->assertSessionHasErrors('items.0.note');
    decideApplication($this, $this->officer, $application, 'more', 'The articles are unsigned. Upload the signed copy.',
        [['key' => 'documents.articles', 'note' => 'Signed copy, please.'], ['key' => 'company.tin']])->assertSessionHasNoErrors();
    expect($application->refresh()->status)->toBe('changes_requested')->and($application->state['note'])->toBe('The articles are unsigned. Upload the signed copy.')
        ->and($application->state['revision']['items'] ?? null)->toBe([
            ['key' => 'documents.articles', 'label' => 'Articles of Association', 'note' => 'Signed copy, please.'],
            ['key' => 'company.tin', 'label' => 'TIN', 'note' => ''],
        ]);
    Notification::assertSentTo($this->person, OnboardingUpdate::class, fn (OnboardingUpdate $mail): bool => $mail->event === 'role_returned'
        && $mail->items === [['label' => 'Articles of Association', 'note' => 'Signed copy, please.'], ['label' => 'TIN', 'note' => '']]);
    $notice = PartyNotice::query()->where('kind', 'role.application_returned')->sole();
    expect($notice->facts['items'])->toEqual([['label' => 'Articles of Association', 'note' => 'Signed copy, please.'], ['label' => 'TIN', 'note' => '']]);

    $this->actingAs($this->person)->get(route('role-application.show'))->assertInertia(fn (Assert $page): Assert => $page
        ->where('application.status', 'changes_requested')->where('application.note', 'The articles are unsigned. Upload the signed copy.')
        ->where('application.requested_changes.items.0.key', 'documents.articles')->where('application.requested_changes.items.1.label', 'TIN'));
    $this->get(route('dashboard'))->assertInertia(fn (Assert $page): Assert => $page->where('role_application.status', 'changes_requested')
        ->where('hub.actions.0.kind', 'role_changes')->where('hub.actions.0.urgent', true)->where('hub.actions.0.items.0.label', 'Articles of Association')
        ->where('hub.steps.3.state', 'attention')->where('hub.recent.0.kind', 'role.application_returned'));
    $this->post(route('role-application.upload'), [...roleEnvelope($this->person), 'slot' => 'articles', 'file' => rolePdf('articles-signed.pdf')])->assertSessionHasNoErrors();
    $this->post(route('role-application.submit'), [...roleEnvelope($this->person), 'declared' => false])->assertSessionHasErrors('declared');
    $this->post(route('role-application.submit'), [...roleEnvelope($this->person), 'declared' => true])->assertSessionHasNoErrors();
    expect($application->refresh()->status)->toBe('submitted')->and($application->state['note'])->toBeNull()
        // The send-back keeps what each item held, so Compliance sees the articles changed and the TIN did not.
        ->and($application->state['revision']['before']['answers']['company']['tin'] ?? null)->toBe($application->state['answers']['company']['tin'] ?? '')
        ->and($application->state['revision']['before']['documents']['articles'] ?? null)->not->toBe($application->state['documents']['articles'] ?? null);

    decideApplication($this, $this->officer, $application, 'reject', 'This company is already represented on Rozine.')->assertSessionHasNoErrors();
    expect($application->refresh()->status)->toBe('rejected')
        ->and(RoleMembership::query()->where('party_id', $this->person->party_id)->where('role', 'business')->exists())->toBeFalse();
});

test('an auditor sends their licence and coverage, and approval accredits them and ends their Investor role', function (): void {
    $kyc = kycSent($this->person);
    $this->actingAs($this->person);

    // The licence is kept only with its certificate, and the certificate's upload starts the application.
    $this->post(route('role-application.save'), [...roleEnvelope($this->person, 0), 'role' => 'auditor', 'step' => 'licence',
        'answers' => ['membership_number' => 'ICPAR/M/0042', 'licence_number' => 'PC-2026-118', 'expires_on' => '2027-12-31']])
        ->assertSessionHasErrors('documents.practising_certificate');
    $this->post(route('role-application.upload'), [...roleEnvelope($this->person, 0), 'slot' => 'articles', 'file' => rolePdf('articles.pdf')])
        ->assertSessionHasErrors(['form' => 'Finish the earlier steps first.']);
    expect(RoleApplication::query()->count())->toBe(0);
    $this->post(route('role-application.upload'), [...roleEnvelope($this->person, 0), 'slot' => 'practising_certificate', 'file' => rolePdf('icpar.pdf')])->assertSessionHasNoErrors();
    $application = RoleApplication::query()->where('party_id', $this->person->party_id)->sole();
    expect($application->status)->toBe('draft')->and($application->role)->toBe('auditor');
    $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'auditor', 'step' => 'licence',
        'answers' => ['membership_number' => 'ICPAR/M/0042', 'licence_number' => 'PC-2026-118', 'expires_on' => '2027-12-31', 'firm' => '']])->assertSessionHasNoErrors();
    $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'auditor', 'step' => 'coverage',
        'answers' => ['address' => ['province' => 'Kigali City', 'district' => 'Gasabo', 'sector' => 'Kacyiru', 'cell' => 'Kamatamu', 'street' => 'KG 7 Ave'],
            'districts' => ['Gasabo', 'Kicukiro'], 'no_conflicts' => true, 'will_declare' => true, 'ethics' => true]])->assertSessionHasNoErrors();

    // Without two-factor authentication the application is not sent.
    $this->person->forceFill(['two_factor_secret' => null, 'two_factor_confirmed_at' => null])->save();
    $this->post(route('role-application.submit'), [...roleEnvelope($this->person), 'declared' => true])
        ->assertSessionHasErrors(['form' => 'Turn on two-factor authentication in your security settings before you send your Auditor application.']);
    $this->person->forceFill(['two_factor_secret' => encrypt('JBSWY3DPEHPK3PXP'), 'two_factor_confirmed_at' => now()])->save();
    $this->post(route('role-application.submit'), [...roleEnvelope($this->person), 'declared' => true])->assertSessionHasNoErrors();
    $application->refresh();

    $this->actingAs($this->officer)->get(route('staff.auditors.index', ['application' => $application->id]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('applications.entries.0.id', $application->id)
            ->where('application.state.answers.licence.licence_number', 'PC-2026-118')->where('application.account.two_factor', true));

    approveKyc($this, $this->officer, $kyc);
    decideApplication($this, $this->officer, $application, 'approve')->assertSessionHasNoErrors()
        ->assertRedirect(route('staff.auditors.index', ['application' => $application->id, 'kyb' => 'approved']));

    $roles = RoleMembership::query()->where('party_id', $this->person->party_id)->pluck('status', 'role')->all();
    $profile = AuditorProfile::query()->where('party_id', $this->person->party_id)->sole();
    expect($application->refresh()->status)->toBe('approved')->and($roles)->toEqual(['investor' => 'revoked', 'auditor' => 'active'])
        ->and($profile->state['standing'])->toMatchArray(['status' => 'active', 'licence' => 'PC-2026-118', 'expires_on' => '2027-12-31'])
        // The districts and address from the application carry into dispatch, and approval switches Accepting audits on.
        ->and($profile->state)->toMatchArray(['accepting' => true, 'districts' => ['Gasabo', 'Kicukiro'], 'max_jobs_per_week' => 4,
            'address' => ['province' => 'Kigali City', 'district' => 'Gasabo', 'sector' => 'Kacyiru', 'cell' => 'Kamatamu', 'street' => 'KG 7 Ave']]);
});

test('a staff member who does not verify businesses sees no applications and cannot decide one', function (): void {
    kycSent($this->person);
    $application = businessSent($this, $this->person);
    $analyst = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($analyst, ['analyst'], 'Reporting.');

    $this->actingAs($analyst)->get(route('staff.businesses.index', ['application' => $application->id]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('applications', null)->where('application', null));
    decideApplication($this, $analyst, $application, 'approve')->assertSessionHasErrors(['form' => 'Your staff role cannot decide this application.']);
    expect($application->refresh()->status)->toBe('submitted');
});

test('everyone\'s own KYC is reviewed and approved from the account\'s drawer on the Users page', function (): void {
    $case = kycSent($this->person);

    $this->actingAs($this->officer)->get(route('staff.users.index', ['user' => $this->person->id]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->component('admin/users')->where('kyc_review.id', $case->id)
            ->where('kyc_review.status', 'submitted')->where('kyc_review.blocked', null)->has('kyc_review.actions.approve')
            // With no live session the account still shows when it last acted: here, sending its KYC.
            ->where('user.last_seen_at', fn (?string $seen): bool => is_string($seen)));

    $this->post(route('staff.investor-verifications.approve', $case), ['request_id' => (string) Str::uuid(), 'expected_revision' => $case->revision,
        'reason' => 'Passport and selfie match.', 'return_to' => 'users', 'return_user' => $this->person->id])
        ->assertSessionHasNoErrors()->assertRedirect(route('staff.users.index', ['user' => $this->person->id]));
    expect($case->refresh()->status)->toBe('approved');
});

test('the dashboard hub follows the person through their KYC and application, and its pulse moves with every change', function (): void {
    Notification::fake();
    $pulse = fn (): string => $this->actingAs($this->person)->getJson(route('dashboard.version'))->assertOk()
        ->assertHeader('Cache-Control', 'no-store, private')->json('version');
    $hub = fn (): array => $this->actingAs($this->person)->get(route('dashboard'))->assertOk()->viewData('page')['props']['hub'];

    $start = $pulse();
    expect($pulse())->toBe($start)
        // The page carries the fingerprint of what it rendered, so it can tell when the facts moved on.
        ->and($this->actingAs($this->person)->get(route('dashboard'))->viewData('page')['props']['pulse'])->toBe($start);
    $before = $hub();
    expect($before['name'])->toBe('Aline')
        ->and(array_column($before['steps'], 'state', 'key'))->toBe(['account' => 'done', 'email' => 'done', 'kyc' => 'current', 'open' => 'upcoming'])
        ->and(array_column($before['actions'], 'kind'))->toBe(['kyc_start'])->and($before['next'])->toBe(['kyc_send'])
        ->and(array_column($before['done'], 'key'))->toBe(['account', 'email', 'two_factor'])->and($before['recent'])->toBe([]);

    // Sending the KYC is emailed and moves the pulse.
    $kyc = kycSent($this->person);
    Notification::assertSentTo($this->person, OnboardingUpdate::class, fn (OnboardingUpdate $mail): bool => $mail->event === 'kyc_received');
    $sent = $pulse();
    expect($sent)->not->toBe($start)
        ->and($this->actingAs($this->person)->get(route('dashboard'))->viewData('page')['props']['pulse'])->toBe($sent);
    $hub = $hub();
    expect($hub['steps'][2]['state'])->toBe('review')->and($hub['next'])->toBe(['kyc_review'])->and($hub['actions'])->toBe([])
        ->and($hub['recent'][0]['kind'])->toBe('verification.submitted');

    // Compliance sends it back naming the items; the hub raises an urgent action with them.
    $this->actingAs($this->officer)->post(route('staff.investor-verifications.reject', $kyc), ['request_id' => (string) Str::uuid(),
        'expected_revision' => $kyc->refresh()->revision, 'reason' => 'The selfie is too dark.', 'items' => [['key' => 'selfie', 'note' => 'Use daylight.'], ['key' => 'id_back']]])
        ->assertSessionHasErrors(['form' => 'One of the ticked items is not on this case. Review it again.']);
    $this->post(route('staff.investor-verifications.reject', $kyc), ['request_id' => (string) Str::uuid(),
        'expected_revision' => $kyc->refresh()->revision, 'reason' => 'The selfie is too dark.', 'items' => [['key' => 'selfie', 'note' => 'Use daylight.']]])
        ->assertSessionHasNoErrors();
    Notification::assertSentTo($this->person, VerificationDecided::class, fn (VerificationDecided $mail): bool => $mail->items === [['label' => 'Selfie', 'note' => 'Use daylight.']]);
    expect($pulse())->not->toBe($sent);
    $returned = $this->actingAs($this->person)->get(route('dashboard'))->viewData('page')['props']['hub'];
    expect($returned['actions'][0])->toMatchArray(['kind' => 'kyc_changes', 'urgent' => true, 'note' => 'The selfie is too dark.',
        'items' => [['key' => 'selfie', 'label' => 'Selfie', 'note' => 'Use daylight.']]])
        ->and($returned['steps'][2]['state'])->toBe('attention')->and($returned['next'])->toBe(['kyc_resend']);
    $this->get(route('investor.verification'))->assertInertia(fn (Assert $page): Assert => $page
        ->where('requested_changes.items.0.key', 'selfie')->where('requested_changes.reason', 'The selfie is too dark.'));

    // Editing it makes it a draft again, but the hub keeps the request until it is sent.
    $png = "\x89PNG\r\n\x1a\nbrighter selfie";
    expect(app(UploadInvestorVerificationDocument::class)->handle($this->person->id, $this->person->context_revision, $kyc->refresh()->revision, 'selfie', 'selfie.png', $png,
        (string) Str::uuid())['status'])->toBe('completed');
    expect($kyc->refresh()->status)->toBe('draft');
    $draft = $this->actingAs($this->person)->get(route('dashboard'))->viewData('page')['props']['hub'];
    expect($draft['actions'][0]['kind'])->toBe('kyc_changes');
    expect(app(SubmitInvestorVerification::class)->handle($this->person->id, $this->person->context_revision, $kyc->refresh()->revision, (string) Str::uuid())['status'])
        ->toBe('completed');

    // The business application is sent, then approved after the KYC; the hub says the account is ready.
    $application = businessSent($this, $this->person);
    $pending = $this->actingAs($this->person)->get(route('dashboard'))->viewData('page')['props']['hub'];
    expect($pending['steps'][3])->toMatchArray(['key' => 'role', 'state' => 'review', 'role' => 'business'])
        ->and($pending['next'])->toBe(['kyc_review', 'role_review', 'role_switch'])->and($pending['company'])->toBe('Kivu Harvest Ltd');
    approveKyc($this, $this->officer, $kyc->refresh());
    decideApplication($this, $this->officer, $application, 'approve')->assertSessionHasNoErrors();
    Notification::assertSentTo($this->person, OnboardingUpdate::class, fn (OnboardingUpdate $mail): bool => $mail->event === 'role_approved' && $mail->company === 'Kivu Harvest Ltd');
    $ready = $this->actingAs($this->person)->get(route('dashboard'))->viewData('page')['props']['hub'];
    expect(array_column($ready['steps'], 'state'))->toBe(['done', 'done', 'done', 'done', 'done'])
        ->and($ready['next'])->toBe(['business_ready'])
        ->and(array_column($ready['done'], 'key'))->toBe(['account', 'email', 'two_factor', 'kyc_sent', 'kyc_approved', 'role_sent', 'role_approved']);
});

test('a rejected application and an unsent draft each get their own next step on the hub', function (): void {
    Notification::fake();
    $kyc = kycSent($this->person);
    $application = businessSent($this, $this->person);
    decideApplication($this, $this->officer, $application, 'reject', 'This company is already represented on Rozine.')->assertSessionHasNoErrors();
    Notification::assertSentTo($this->person, OnboardingUpdate::class, fn (OnboardingUpdate $mail): bool => $mail->event === 'role_rejected');
    $hub = $this->actingAs($this->person)->get(route('dashboard'))->viewData('page')['props']['hub'];
    expect($hub['actions'][0])->toMatchArray(['kind' => 'role_rejected', 'urgent' => false, 'note' => 'This company is already represented on Rozine.'])
        ->and($hub['steps'][3]['state'])->toBe('rejected')->and($hub['next'])->toBe(['kyc_review', 'role_reapply', 'role_switch']);

    // Starting again leaves a draft to finish.
    $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'business', 'step' => 'company', 'answers' => companyAnswers()])->assertSessionHasNoErrors();
    expect($application->refresh()->status)->toBe('rejected');
    approveKyc($this, $this->officer, $kyc);
    $after = $this->actingAs($this->person)->get(route('dashboard'))->viewData('page')['props']['hub'];
    expect($after['steps'][2]['state'])->toBe('done');
});

test('the pulse needs a signed-in, verified account and says nothing about an account without a Party', function (): void {
    $this->getJson(route('dashboard.version'))->assertUnauthorized();
    $staff = User::factory()->create(['party_id' => null]);
    $this->actingAs($staff)->getJson(route('dashboard.version'))->assertOk()->assertJsonStructure(['version']);
    $this->get(route('dashboard'))->assertOk()->assertInertia(fn (Assert $page): Assert => $page->where('hub', null));
    // An account that is gone has one fixed version, the same for every missing id.
    expect(app(AccountPulse::class)->version(0))->toBe(hash('sha256', 'none'));
});

test('phone numbers must be Rwandan numbers, so an 11-digit local number is refused (QA 24 Nov 2026)', function (): void {
    kycSent($this->person);
    $this->actingAs($this->person)->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'business', 'step' => 'company',
        'answers' => companyAnswers(['phone' => '07897267365'])])->assertSessionHasErrors(['company.phone']);
    $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'business', 'step' => 'company',
        'answers' => companyAnswers(['phone' => '0788 000 111'])])->assertSessionHasNoErrors();

    $people = peopleAnswers();
    $people['representative']['phone'] = '07897267365';
    $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'business', 'step' => 'people', 'answers' => $people])
        ->assertSessionHasErrors(['representative.phone']);
    $people['representative']['phone'] = '250788000222';
    $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'business', 'step' => 'people', 'answers' => $people])
        ->assertSessionHasNoErrors();
});

test('owners hold 25 to 100 percent between them, are listed once, and a director\'s ID stays that director\'s (#761)', function (): void {
    kycSent($this->person);
    $this->actingAs($this->person)->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'business', 'step' => 'company',
        'answers' => companyAnswers()])->assertSessionHasNoErrors();
    $save = fn (array $people) => $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'business', 'step' => 'people', 'answers' => $people]);

    $people = peopleAnswers();
    $people['owners'][1]['ownership_pct'] = '50';
    $save($people)->assertSessionHasErrors(['owners' => 'The shares add up to more than 100%.']);

    $people = peopleAnswers();
    $people['owners'][1]['ownership_pct'] = '0';
    $save($people)->assertSessionHasErrors(['owners.1.ownership_pct']);

    foreach (['3e1', '+25', '-25', '25.5.5', '2a5', '25.'] as $unreadable) {
        $people = peopleAnswers();
        $people['owners'][1]['ownership_pct'] = $unreadable;
        $save($people)->assertSessionHasErrors(['owners.1.ownership_pct']);
    }

    $people = peopleAnswers();
    $people['owners'][0]['ownership_pct'] = '59.5';
    $save($people)->assertSessionHasNoErrors();

    $people = peopleAnswers();
    $people['owners'][1] = [...$people['owners'][0], 'ownership_pct' => '40'];
    $save($people)->assertSessionHasErrors(['owners.1.id_number' => 'This person is already listed.']);

    $people = peopleAnswers();
    $people['owners'][0]['full_name'] = 'Someone Else';
    $save($people)->assertSessionHasErrors(['owners.0.id_number' => 'This ID number is the director Aline Uwase’s. Pick them from the directors instead.']);

    $people = peopleAnswers();
    $people['owners'][0]['full_name'] = 'aline uwase';
    $save($people)->assertSessionHasNoErrors();
});

/**
 * @param  array{type?: string, monthly_commitment?: string, bank_name?: string, account_name?: string, account_number?: string, automates?: bool, own_rules?: bool}  $overrides
 * @return array<string, mixed>
 */
function institutionAnswers(array $overrides = []): array
{
    return ['type' => 'pension_fund', 'monthly_commitment' => '45,000,000', 'bank_name' => 'Bank of Kigali', 'account_name' => 'KIVU HARVEST LTD.',
        'account_number' => '0004 1234 5678', 'automates' => true, 'own_rules' => true, ...$overrides];
}

/** A complete institutional investor application, sent (26 Nov 2026). */
function institutionSent(TestCase $test, User $user): RoleApplication
{
    $test->actingAs($user)->post(route('role-application.save'), [...roleEnvelope($user), 'role' => 'institution', 'step' => 'company', 'answers' => companyAnswers()])
        ->assertSessionHasNoErrors();
    $test->post(route('role-application.save'), [...roleEnvelope($user), 'role' => 'institution', 'step' => 'people', 'answers' => peopleAnswers()])->assertSessionHasNoErrors();
    $test->post(route('role-application.save'), [...roleEnvelope($user), 'role' => 'institution', 'step' => 'institution', 'answers' => institutionAnswers()])
        ->assertSessionHasNoErrors();
    foreach (['rdb_certificate', 'tin_certificate', 'articles', 'shareholder_register', 'authorisation_letter', 'bank_letter', 'id:1199080012345678', 'id:PC99887'] as $slot) {
        $test->post(route('role-application.upload'), [...roleEnvelope($user), 'slot' => $slot, 'file' => rolePdf(str_replace(':', '-', $slot).'.pdf')])->assertSessionHasNoErrors();
    }
    $test->post(route('role-application.save'), [...roleEnvelope($user), 'role' => 'institution', 'step' => 'documents', 'answers' => []])->assertSessionHasNoErrors();
    $test->post(route('role-application.submit'), [...roleEnvelope($user), 'declared' => true])->assertRedirect(route('dashboard'))->assertSessionHasNoErrors();

    return RoleApplication::query()->where('party_id', $user->party_id)->sole();
}

test('an investor applies to invest for an institution: its KYB, a monthly commitment of RWF 30M or more and an account in its own name', function (): void {
    kycSent($this->person);
    $this->actingAs($this->person)->get(route('role-application.show', ['for' => 'institution']))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('role', 'institution')->where('catalog.min_monthly_commitment', 30000000)
            ->where('catalog.institution_types', ['pension_fund', 'venture_capital', 'asset_manager', 'insurer', 'bank', 'corporate_treasury', 'other']));

    // The institution's step comes after the company and its people.
    $this->post(route('role-application.save'), [...roleEnvelope($this->person, 0), 'role' => 'institution', 'step' => 'institution', 'answers' => institutionAnswers()])
        ->assertSessionHasErrors(['form' => 'Finish the earlier steps first.']);
    $this->post(route('role-application.save'), [...roleEnvelope($this->person, 0), 'role' => 'institution', 'step' => 'company', 'answers' => companyAnswers()])->assertSessionHasNoErrors();
    $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'institution', 'step' => 'people', 'answers' => peopleAnswers()])->assertSessionHasNoErrors();

    // Robert's rules: at least RWF 30,000,000 a month, automated under the institution's own rules, from an account in its own name.
    $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'institution', 'step' => 'institution',
        'answers' => institutionAnswers(['type' => 'hedge', 'monthly_commitment' => '29,999,999', 'account_name' => 'Aline Uwase', 'account_number' => '12',
            'bank_name' => ' ', 'automates' => false, 'own_rules' => false])])
        ->assertSessionHasErrors(['institution.type' => 'Choose the type of institution.',
            'institution.monthly_commitment' => 'Institutions commit to distributing at least RWF 30,000,000 a month.',
            'institution.account_name' => 'The account must be in the institution’s registered name, exactly as on the RDB certificate.',
            'institution.account_number' => 'Enter the account number, 6 to 20 digits.',
            'institution.bank_name' => 'Enter the bank that holds the institution’s account.',
            'institution.automates' => 'Confirm the institution will distribute this amount every month through Auto-Deploy.',
            'institution.own_rules' => 'Confirm the institution sets its own investing rules. Rozine does not recommend businesses.']);
    // An amount over the form's maximum says so, not that it is too small (QA #805).
    $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'institution', 'step' => 'institution',
        'answers' => institutionAnswers(['monthly_commitment' => '6,000,000,000'])])
        ->assertSessionHasErrors(['institution.monthly_commitment' => 'The most the form takes is RWF 5,000,000,000 a month.']);
    $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'institution', 'step' => 'institution', 'answers' => institutionAnswers()])
        ->assertSessionHasNoErrors();
    $application = RoleApplication::query()->where('party_id', $this->person->party_id)->sole();
    $institution = $application->state['answers']['institution'] ?? null;
    expect($institution)->not->toBeNull('The application lost its institution section.');
    expect($application->role)->toBe('institution')->and($application->state['step'])->toBe('documents')
        ->and($institution)->toMatchArray(['monthly_commitment' => '45000000', 'account_number' => '000412345678']);

    // The authorisation letter and the bank's letter are required; the business's optional board resolution is not a slot.
    $this->post(route('role-application.upload'), [...roleEnvelope($this->person), 'slot' => 'board_resolution', 'file' => rolePdf('board.pdf')])
        ->assertSessionHasErrors('slot');
    $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'institution', 'step' => 'documents', 'answers' => []])
        ->assertSessionHasErrors(['documents.authorisation_letter', 'documents.bank_letter', 'documents.rdb_certificate']);
});

test('compliance reviews an institution with the business KYB and approval keeps the person an Investor, investing for it', function (): void {
    Notification::fake();
    $kyc = kycSent($this->person);
    $application = institutionSent($this, $this->person);
    Notification::assertSentTo($this->person, OnboardingUpdate::class, fn (OnboardingUpdate $mail): bool => $mail->event === 'role_received'
        && $mail->role === 'institution' && $mail->company === 'Kivu Harvest Ltd');

    $this->actingAs($this->officer)->get(route('staff.businesses.index', ['application' => $application->id]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('applications.role', 'business')->where('applications.counts.submitted', 1)
            ->where('applications.entries.0.role', 'institution')->where('applications.entries.0.company', 'Kivu Harvest Ltd')
            ->where('application.role', 'institution')->where('application.problems', [])->has('application.documents', 8)
            ->where('application.revisable', fn (Collection $items): bool => $items->get('institution.monthly_commitment') === 'Monthly distribution commitment'
                && ! $items->has('documents.board_resolution'))
            ->where('application.state.answers.institution.type', 'pension_fund'));
    // The Auditors page does not carry it.
    $this->get(route('staff.auditors.index', ['application' => $application->id]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('application', null));

    // Sent back naming the commitment, then fixed and sent again.
    decideApplication($this, $this->officer, $application, 'more', '', [['key' => 'institution.monthly_commitment', 'note' => 'Board letter says 40M.']])
        ->assertSessionHasNoErrors();
    $this->actingAs($this->person)->get(route('dashboard'))->assertInertia(fn (Assert $page): Assert => $page
        ->where('hub.actions.0.kind', 'role_changes')->where('hub.actions.0.role', 'institution'));
    $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'institution', 'step' => 'institution',
        'answers' => institutionAnswers(['monthly_commitment' => '40000000'])])->assertSessionHasNoErrors();
    $this->post(route('role-application.submit'), [...roleEnvelope($this->person), 'declared' => true])->assertSessionHasNoErrors();

    approveKyc($this, $this->officer, $kyc);
    decideApplication($this, $this->officer, $application, 'approve')->assertSessionHasNoErrors()
        // An institution's review returns to its 360 on the Institutions page.
        ->assertRedirect(route('staff.institutions.index', ['institution' => $application->id, 'application' => $application->id]));

    $roles = RoleMembership::query()->where('party_id', $this->person->party_id)->pluck('status', 'role')->all();
    $institution = InstitutionalInvestor::query()->where('party_id', $this->person->party_id)->sole();
    expect($application->refresh()->status)->toBe('approved')->and($application->business_id)->toBeNull()
        // No business is onboarded and the Investor role stays: the account now invests for the institution.
        ->and($roles)->toEqual(['investor' => 'active'])->and(BusinessProfile::query()->count())->toBe(0)
        // It is now held to the institution's cap of any one raise, not the individual's.
        ->and(app(PolicySettings::class)->holdingCapPercent((string) $this->person->party_id))->toBe(25)
        ->and($institution->only(['role_application_id', 'legal_name', 'rdb_code', 'institution_type', 'monthly_commitment', 'approved_by_user_id']))
        ->toBe(['role_application_id' => $application->id, 'legal_name' => 'Kivu Harvest Ltd', 'rdb_code' => '108123456',
            'institution_type' => 'pension_fund', 'monthly_commitment' => 40000000, 'approved_by_user_id' => $this->officer->id])
        ->and(app(InstitutionalInvestors::class)->forParty((string) $this->person->party_id))->toMatchArray(['legal_name' => 'Kivu Harvest Ltd', 'monthly_commitment' => 40000000])
        ->and(app(InstitutionalInvestors::class)->forParty('01JZZZZZZZZZZZZZZZZZZZZZZZ'))->toBeNull();
    Notification::assertSentTo($this->person, OnboardingUpdate::class, fn (OnboardingUpdate $mail): bool => $mail->event === 'role_approved'
        && $mail->role === 'institution' && str_contains((string) $mail->toMail($this->person)->subject, 'You now invest for Kivu Harvest Ltd'));

    $hub = $this->actingAs($this->person)->get(route('dashboard'))->viewData('page')['props']['hub'];
    expect(array_column($hub['steps'], 'state'))->toBe(['done', 'done', 'done', 'done', 'done'])->and($hub['next'])->toBe(['institution_ready'])
        ->and($hub['role'])->toBe('institution');
    // The decided application closes the role page.
    $this->get(route('role-application.show'))->assertRedirect(route('dashboard'));
});

test('an institution is recorded once, and its account name must match its registered name', function (): void {
    expect(InstitutionalInvestorTerms::accountNameMatches('KIVU HARVEST LTD.', 'Kivu Harvest Ltd'))->toBeTrue()
        ->and(InstitutionalInvestorTerms::accountNameMatches('Kivu Harvest', 'Kivu Harvest Ltd'))->toBeFalse()
        ->and(InstitutionalInvestorTerms::accountNameMatches('...', ''))->toBeFalse();

    $kyc = kycSent($this->person);
    $application = institutionSent($this, $this->person);
    approveKyc($this, $this->officer, $kyc);
    $store = app(InstitutionalInvestors::class);
    $store->record($this->officer->id, (string) $this->person->party_id, $application->id, 'Kivu Harvest Ltd', '108123456', 'pension_fund', 45000000);
    // A second record for the same Party is refused, so a replayed approval cannot write two institutions.
    expect(fn () => $store->record($this->officer->id, (string) $this->person->party_id, $application->id, 'Kivu Harvest Ltd', '108123456', 'pension_fund', 45000000))
        ->toThrow(CommandRejection::class);
});

test('an institution may be in financial services and may have no one owning 25%, which a business may not (QA #800)', function (): void {
    kycSent($this->person);
    $this->actingAs($this->person);
    $people = [...peopleAnswers(), 'owners' => [], 'no_major_owner' => true];

    // A business still lists its 25% owners and keeps to the business sectors.
    $this->post(route('role-application.save'), [...roleEnvelope($this->person, 0), 'role' => 'business', 'step' => 'company',
        'answers' => companyAnswers(['industry' => 'Financial services'])])->assertSessionHasErrors('company.industry');
    $this->post(route('role-application.save'), [...roleEnvelope($this->person, 0), 'role' => 'business', 'step' => 'company', 'answers' => companyAnswers()])
        ->assertSessionHasNoErrors();
    $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'business', 'step' => 'people', 'answers' => $people])
        ->assertSessionHasErrors(['owners' => 'Add every person who owns or controls 25% or more of the company.']);

    // Choosing the institution instead starts over. A pension fund records financial services, says no one owns 25%,
    // and its directors stand as the people who control it.
    $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'institution', 'step' => 'company',
        'answers' => companyAnswers(['industry' => 'Financial services'])])->assertSessionHasNoErrors();
    $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'institution', 'step' => 'people', 'answers' => [...$people, 'no_major_owner' => false]])
        ->assertSessionHasErrors('owners');
    // Ticking the declaration after listing an owner is refused rather than sending Compliance both (#801 review).
    $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'institution', 'step' => 'people',
        'answers' => [...peopleAnswers(), 'no_major_owner' => true]])
        ->assertSessionHasErrors(['owners' => 'You said no one owns or controls 25% or more. Remove the owners listed, or untick that box.']);
    $this->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'institution', 'step' => 'people', 'answers' => $people])
        ->assertSessionHasNoErrors();

    $answers = RoleApplication::query()->where('party_id', $this->person->party_id)->sole()->state['answers'];
    expect($answers['company']['industry'] ?? null)->toBe('Financial services')
        ->and($answers['owners'] ?? null)->toBe([])
        ->and($answers['no_major_owner'] ?? null)->toBeTrue();
});

test('the Institutions page lists every institution and opens its 360, the Users page filters to them (27 Nov 2026)', function (): void {
    $kyc = kycSent($this->person);
    $application = institutionSent($this, $this->person);
    $directory = fn (array $query = []): TestResponse => $this->actingAs($this->officer)->get(route('staff.institutions.index', $query));

    $directory()->assertOk()->assertInertia(fn (Assert $page): Assert => $page->component('admin/institutions')
        ->where('nav.institutions.url', '/admin/institutions')->where('total', 1)
        ->where('rows.0.name', 'Kivu Harvest Ltd')->where('rows.0.rdb_code', '108123456')->where('rows.0.type', 'pension_fund')
        ->where('rows.0.status', 'submitted')->where('rows.0.monthly_commitment.amount', '45000000')->where('rows.0.email', $this->person->email)
        ->where('chips.0.count', 1)->where('chips.2.key', 'submitted')->where('chips.2.count', 1)->where('chips.1.count', 0)
        ->where('stats.1.value.value', 1)->where('stats.2.value.value.amount', '0')->where('institution', null)->where('application', null));
    // Search reads the company name and the representative, and once approved its RDB code; a status chip narrows it.
    $directory(['q' => 'kivu'])->assertInertia(fn (Assert $page): Assert => $page->where('total', 1));
    $directory(['q' => 'Aline'])->assertInertia(fn (Assert $page): Assert => $page->where('total', 1));
    $directory(['q' => 'nobody'])->assertInertia(fn (Assert $page): Assert => $page->where('total', 0));
    $directory(['status' => 'approved'])->assertInertia(fn (Assert $page): Assert => $page->where('total', 0)->where('chips.1.active', true));

    $directory(['institution' => $application->id])->assertOk()->assertInertia(fn (Assert $page): Assert => $page
        ->where('institution.id', $application->id)->where('institution.company.legal_name', 'Kivu Harvest Ltd')
        ->where('institution.account_details.bank_name', 'Bank of Kigali')->has('institution.documents', 8)
        ->where('institution.documents.0.link.url', fn (string $url): bool => str_contains($url, '/admin/role-applications/'.$application->id.'/documents/'))
        ->where('institution.account.email', $this->person->email)->where('institution.account.kyc', 'submitted')
        ->where('institution.directors', fn (Collection $people): bool => $people->isNotEmpty())->where('institution.auto_deploy.enabled', false)
        ->where('institution.approved_at', null)->where('institution.approved_by', null)->where('institution.cap_percent', 50)
        ->where('institution.raises', [])->where('institution.holdings', [])
        ->where('institution.history.0.status', 'submitted')
        ->where('institution.links.review.url', '/admin/institutions?institution='.$application->id.'&application='.$application->id)
        ->where('institution.links.user.url', '/admin/users?user='.$this->person->id)
        ->where('institution.links.investor.url', '/admin/investors?investor='.$this->person->party_id)
        ->where('application', null));
    // The 360 opens the review drawer, which closes back to it.
    $directory(['institution' => $application->id, 'application' => $application->id])->assertInertia(fn (Assert $page): Assert => $page
        ->where('application.id', $application->id)->where('application.role', 'institution')
        ->where('applications_close', '/admin/institutions?institution='.$application->id));
    $this->get(route('staff.institutions.index', ['institution' => '01JZZZZZZZZZZZZZZZZZZZZZZZ']))->assertNotFound();
    // Before approval, Users lists the account as applying for an institution.
    $this->get(route('staff.users.index', ['role' => 'institution']))->assertInertia(fn (Assert $page): Assert => $page
        ->where('rows.0.requested', ['institution'])->where('rows.0.institution', null));

    approveKyc($this, $this->officer, $kyc);
    decideApplication($this, $this->officer, $application, 'approve')->assertSessionHasNoErrors();
    // The Investor app names the institution its holder invests for (QA #826).
    $membership = RoleMembership::query()->where('party_id', $this->person->party_id)->where('role', 'investor')->sole();
    $this->person->forceFill(['active_membership_id' => $membership->id, 'active_membership_revision' => $membership->revision])->save();
    $this->actingAs($this->person)->get(route('investor.deals'))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('investing_for', 'Kivu Harvest Ltd'));
    // Auto-Deploy (BRS v4.1 INV-R04): while on, the institution's budget may not go below the founders' minimum.
    $automation = fn (array $input): TestResponse => $this->actingAs($this->person)->from(route('investor.profile', ['section' => 'automation']))
        ->post(route('investor.profile.automation'), [...['enabled' => true, 'monthly_budget' => 45000000, 'style' => 'balanced', 'reinvest' => true,
            'excluded_sectors' => []], ...$input]);
    $this->actingAs($this->person)->get(route('investor.profile', ['section' => 'automation']))->assertOk()->assertInertia(fn (Assert $page): Assert => $page
        ->where('automation.configured', false)->where('automation.settings.enabled', false)->where('automation.settings.monthly_budget', 45000000)
        ->where('automation.institution', ['monthly_commitment' => 45000000, 'min_budget' => 30000000])->where('automation.reminder_day', 25));
    $automation(['monthly_budget' => 1000000])->assertSessionHasErrors(['monthly_budget' => 'An institution distributes at least RWF 30,000,000 a month through Auto-Deploy.']);
    $automation(['enabled' => false, 'monthly_budget' => 1000000])->assertSessionHasNoErrors();
    $automation(['style' => 'steady', 'reinvest' => false, 'excluded_sectors' => ['Tobacco', ' Tobacco ', '']])->assertSessionHasNoErrors()
        ->assertRedirect(route('investor.profile', ['section' => 'automation']));
    $this->get(route('investor.profile', ['section' => 'automation']))->assertInertia(fn (Assert $page): Assert => $page
        ->where('automation.configured', true)->where('automation.settings.revision', 2)->where('automation.settings.style', 'steady')
        ->where('automation.settings.excluded_sectors', ['Tobacco'])->where('automation.recent', []));
    $this->actingAs($this->officer);
    // A commitment to a raise counts against the cap of that raise: held at the institution's cap.
    $campaign = BusinessCampaign::factory()->create();
    $reservation = PrimaryReservationRecord::factory()->withInitialVersion()->create(['party_id' => $this->person->party_id, 'units' => 10, 'principal' => '50000',
        'business_campaign_id' => $campaign->id, 'origin_operation_id' => CommandOperation::factory()->create(['actor_key' => 'party:'.$this->person->party_id,
            'actor_user_id' => $this->person->id, 'command' => 'primary.reserve', 'target_type' => 'campaign', 'target_id' => $campaign->id])->id]);
    $raise = (int) DB::table('business_campaigns')->where('id', $reservation->business_campaign_id)->value('principal');

    $directory(['institution' => $application->id])->assertInertia(fn (Assert $page): Assert => $page
        ->where('rows.0.status', 'approved')->where('stats.2.value.value.amount', '45000000')
        ->where('institution.approved_by', 'Grace Officer')->where('institution.approved_at', fn (?string $at): bool => $at !== null)
        ->where('institution.cap_percent', 25)->where('institution.raises.0.units', '10')->where('institution.raises.0.amount.amount', '50000')
        ->where('institution.raises.0.share_bps', intdiv(50000 * 10000, $raise))->where('institution.raises.0.cap_percent', 25)
        ->where('institution.auto_deploy', fn (Collection $auto): bool => $auto->only(['enabled', 'configured', 'monthly_budget', 'style', 'reinvest', 'excluded_sectors', 'revision'])->all()
            === ['enabled' => true, 'configured' => true, 'monthly_budget' => ['currency' => 'RWF', 'amount' => '45000000'], 'style' => 'steady', 'reinvest' => false,
                'excluded_sectors' => ['Tobacco'], 'revision' => 2]));
    $directory(['q' => '108123'])->assertInertia(fn (Assert $page): Assert => $page->where('total', 1));

    // Users can be filtered to the accounts that invest for an institution, each naming the institution once approved.
    $this->get(route('staff.users.index', ['role' => 'institution']))->assertOk()->assertInertia(fn (Assert $page): Assert => $page
        ->where('chips.2.key', 'institution')->where('chips.2.count', 1)->where('chips.2.active', true)
        ->where('total', 1)->where('rows.0.email', $this->person->email)
        ->where('rows.0.institution', 'Kivu Harvest Ltd')->where('rows.0.requested', []));

    // Only staff who review business KYB see the page.
    $this->actingAs($this->person)->get(route('staff.institutions.index'))->assertForbidden();
});

test('an institution\'s 360 lists the notes its account holds, by business (27 Nov 2026)', function (): void {
    ['campaign' => $campaign, 'commitments' => $commitments] = PrimaryHoldingFixture::committed();
    $closing = PrimaryHoldingFixture::issuedClosing($campaign);
    foreach ($commitments as $each) {
        PrimaryHoldingFixture::insert($each->id, $closing);
        PrimaryHoldingFixture::issue($each->id, $closing);
    }
    PrimaryHoldingFixture::flushDeferredChecks();
    $commitment = $commitments[0];
    $holding = PrimaryHolding::query()->where('commitment_id', $commitment->id)->sole();
    $holder = User::query()->where('party_id', $holding->party_id)->sole();
    $application = institutionSent($this, $holder);

    $this->actingAs($this->officer)->get(route('staff.institutions.index', ['institution' => $application->id]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('rows.0.holdings', 1)
            ->where('institution.holdings.0.principal.amount', (string) $holding->principal)->where('institution.holdings.0.notes', (int) $holding->units)
            ->where('institution.holdings.0.business_id', (string) $campaign->business_id));
});

test('an institution is not approved while its applicant still holds money in their own Investor wallet (QA #828)', function (): void {
    $investor = InvestorWalletFixture::funded('114504');
    $application = institutionSent($this, $investor['user']);

    // The applicant is told on the role page, and Compliance sees it in the review drawer.
    $this->actingAs($investor['user'])->get(route('role-application.show', ['for' => 'institution']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('blockers', ['INVESTOR_WALLET_BALANCE']));
    $this->actingAs($this->officer)->get(route('staff.institutions.index', ['institution' => $application->id, 'application' => $application->id]))
        ->assertInertia(fn (Assert $page): Assert => $page->where('application.blockers', ['INVESTOR_WALLET_BALANCE']));

    decideApplication($this, $this->officer, $application, 'approve')
        ->assertSessionHasErrors(['form' => 'The applicant still holds investments, open orders or money in their Investor wallet. They must clear these before switching role.']);
    expect($application->refresh()->status)->toBe('submitted')->and(InstitutionalInvestor::query()->count())->toBe(0);
});

test('staff find sent applications by company, name or email, and each party\'s sent application is listed', function (): void {
    kycSent($this->person);
    $application = businessSent($this, $this->person);
    $review = app(ReviewRoleApplications::class);
    $found = fn (string $search): array => array_column($review->queue($this->officer->id, 'business', 'submitted', $search)['entries'], 'id');

    expect($found('kivu harvest'))->toBe([$application->id])
        ->and($found('ALINE'))->toBe([$application->id])
        ->and($found(Str::before($this->person->email, '@')))->toBe([$application->id])
        ->and($found('100%_match'))->toBe([])
        ->and($review->forParties([$this->person->party_id, (string) Str::ulid()]))
        ->toBe([$this->person->party_id => ['id' => $application->id, 'role' => 'business', 'status' => 'submitted']]);
});

test('the review page leaves the drawer closed for an application it cannot open', function (): void {
    expect(app(ReviewRoleApplications::class)->page($this->officer->id, 'business', true, 'submitted', 'no-such-application'))
        ->toMatchArray(['application' => null]);
});

test('compliance cannot decide an unknown decision, a rejection without a reason, a missing or stale application, or one not sent', function (): void {
    kycSent($this->person);
    $review = app(ReviewRoleApplications::class);
    $decide = fn (string $id, int $revision, string $decision, string $note = ''): string => $review->decide($this->officer->id, $id, $revision, $decision, $note, (string) Str::uuid())['code'];
    $this->actingAs($this->person)->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'business', 'step' => 'company', 'answers' => companyAnswers()])
        ->assertSessionHasNoErrors();
    $draft = RoleApplication::query()->where('party_id', $this->person->party_id)->sole();

    expect($decide($draft->id, $draft->revision, 'maybe'))->toBe('DECISION_INVALID')
        ->and($decide($draft->id, $draft->revision, 'reject', '  '))->toBe('DECISION_NOTE_REQUIRED')
        ->and($decide($draft->id, $draft->revision, 'approve', str_repeat('n', 1001)))->toBe('DECISION_NOTE_REQUIRED')
        ->and($decide((string) Str::ulid(), 1, 'approve'))->toBe('APPLICATION_NOT_FOUND')
        ->and($decide($draft->id, $draft->revision + 5, 'approve'))->toBe('VERSION_CONFLICT')
        ->and($decide($draft->id, $draft->revision, 'approve'))->toBe('APPLICATION_NOT_SUBMITTED');
});

test('a staff member cannot open a document of a missing application, or a document the application does not hold', function (): void {
    kycSent($this->person);
    $application = businessSent($this, $this->person);
    $review = app(ReviewRoleApplications::class);

    expect(fn () => $review->document($this->officer->id, (string) Str::ulid(), (string) Str::ulid()))->toThrow(CommandRejection::class, 'APPLICATION_NOT_FOUND')
        ->and(fn () => $review->document($this->officer->id, $application->id, (string) Str::ulid()))->toThrow(CommandRejection::class, 'APPLICATION_DOCUMENT_NOT_FOUND');
});

test('an application cannot be sent before it is started', function (): void {
    kycSent($this->person);
    $result = app(RoleApplicationStore::class)->submit($this->person->id, $this->person->refresh()->context_revision, 0, true, (string) Str::uuid());

    expect($result)->toMatchArray(['status' => 'rejected', 'code' => 'APPLICATION_STEP_OUT_OF_ORDER'])
        ->and(RoleApplication::query()->where('party_id', $this->person->party_id)->exists())->toBeFalse();
});

test('an account without a Party has no onboarding hub and no identity check standing', function (): void {
    $user = User::factory()->withTwoFactor()->create(['party_id' => null]);

    expect(app(GetOnboardingHub::class)->handle($user->id))->toBeNull()
        ->and(app(GetInvestorVerification::class)->standing($user->id))->toBeNull();
});

it('switches role only for a verified person who holds the role, replays a repeat, and refuses an unknown access request', function (): void {
    $access = app(IdentityAccessStore::class);
    $switch = fn (bool $business, ?string $request = null): array => $access->switchRole($this->officer->id, 'audit.partners.verify', (string) $this->person->party_id,
        $business ? 'business' : 'auditor', 'Role application approved.', $request ?? (string) Str::uuid());
    expect(fn () => $switch(false))->toThrow(IdentityViolation::class, 'IDENTITY_VERIFICATION_REQUIRED');

    approveKyc($this, $this->officer, kycSent($this->person));
    expect(fn () => $switch(true))->toThrow(IdentityViolation::class, 'ROLE_MEMBERSHIP_REQUIRED');
    $request = (string) Str::uuid();
    $switched = $switch(false, $request);
    expect($switched['membership']['role'])->toBe('auditor')->and($switch(false, $request))->toBe($switched)
        ->and(fn () => $access->grantRequestedAuditorAccess($this->officer->id, (string) Str::ulid(), 'Granted.', (string) Str::uuid()))
        ->toThrow(IdentityViolation::class, 'IDENTITY_RECORD_NOT_FOUND');
});

it('gives each onboarding email its own subject, naming the institution an investor joins', function (): void {
    $subject = fn (OnboardingUpdate $mail): string => (string) $mail->toMail($this->person)->subject;
    expect($subject(OnboardingUpdate::roleReceived('institution', 'Kigali Pension Fund', '/dashboard')))->toBe('We have your institutional investor application')
        ->and($subject(OnboardingUpdate::roleApproved('institution', 'Kigali Pension Fund', '/dashboard')))->toBe('You now invest for Kigali Pension Fund on Rozine')
        ->and($subject(OnboardingUpdate::roleReturned('business', 'Kivu Harvest Ltd', 'Upload the RDB certificate.', [['label' => 'RDB certificate', 'note' => 'Upload a clear copy.']], '/dashboard')))
        ->toBe('Compliance needs changes to your application')
        ->and($subject(OnboardingUpdate::roleRejected('auditor', null, 'The licence has expired.', '/dashboard')))->toBe('Your application was not approved');
});

it('keeps the contact adopted at approval, ignoring a second adoption and details that are not a valid contact', function (): void {
    approveKyc($this, $this->officer, kycSent($this->person));
    decideApplication($this, $this->officer, businessSent($this, $this->person), 'approve')->assertSessionHasNoErrors();
    $adopted = BusinessContactVersion::query()->sole();
    $contacts = app(BusinessContacts::class);
    $contacts->adopt($adopted->business_id, (string) $this->person->party_id, [...$adopted->payload, 'email' => 'other@example.test']);
    $contacts->adopt((string) Str::ulid(), (string) $this->person->party_id, ['email' => 'not an email', 'phone' => '12']);
    expect(BusinessContactVersion::query()->sole()->payload)->toBe($adopted->payload);
});

it('refuses role application writes it cannot tie to one person, their current role or the request first sent', function (): void {
    $store = app(RoleApplicationStore::class);
    $save = fn (User $user, int $context, int $expected = 0, ?string $request = null, array $answers = []): array => $store->save($user->id, $context, $expected,
        'business', 'company', companyAnswers($answers), $request ?? (string) Str::uuid());

    $unlinked = User::factory()->create();
    expect(fn () => $save($unlinked, $unlinked->context_revision))->toThrow(IdentityViolation::class, 'IDENTITY_NOT_LINKED')
        ->and(fn () => $save($this->person, $this->person->context_revision + 1))->toThrow(IdentityViolation::class, 'ACTIVE_ROLE_REVISION_CONFLICT');
    $organisation = User::factory()->create(['party_id' => Party::factory()->create(['kind' => 'organization'])->id]);
    expect(fn () => $save($organisation, $organisation->context_revision))->toThrow(IdentityViolation::class, 'PARTY_AUTHORITY_REQUIRED');

    kycSent($this->person);
    $context = $this->person->refresh()->context_revision;
    expect($save($this->person, $context, 5)['code'])->toBe('VERSION_CONFLICT');
    $request = (string) Str::uuid();
    expect($save($this->person, $context, 0, $request)['status'])->toBe('completed')
        ->and($save($this->person, $context, 0, $request, ['legal_name' => 'Another Name Ltd'])['code'])->toBe('IDEMPOTENCY_CONFLICT');

    approveKyc($this, $this->officer, InvestorVerification::query()->where('party_id', $this->person->party_id)->sole());
    $application = businessSent($this, $this->person);
    decideApplication($this, $this->officer, $application, 'approve')->assertSessionHasNoErrors();
    $person = $this->person->refresh();
    expect($save($person, $person->context_revision, $application->refresh()->revision)['code'])->toBe('ROLE_ALREADY_HELD');
});

it('refuses to approve an application it cannot pin on one account, one that is incomplete or one whose document is missing, and replays only the same decision', function (): void {
    $store = app(RoleApplicationStore::class);
    approveKyc($this, $this->officer, kycSent($this->person));
    $application = businessSent($this, $this->person);
    $decide = fn (string $decision = 'approve', ?string $request = null, string $note = '', ?Closure $switch = null): array => $store->decide($this->officer->id,
        $application->id, $application->refresh()->revision, $decision, $note, $request ?? (string) Str::uuid(), $switch ?? fn (array $approval): ?string => null);

    // A second account on the same person: Compliance cannot tell whose role to switch.
    $second = User::factory()->create(['party_id' => $this->person->party_id]);
    expect($decide()['code'])->toBe('IDENTITY_RECONCILIATION_REQUIRED');
    $second->forceFill(['party_id' => null])->save();

    $state = $application->refresh()->state;
    $application->forceFill(['state' => [...$state, 'answers' => [...$state['answers'], 'company' => companyAnswers(['district' => 'Nowhere'])]]])->save();
    expect($decide()['code'])->toBe('APPLICATION_INCOMPLETE');

    $documents = $state['documents'];
    $documents['articles'] = strtolower((string) Str::ulid());
    $application->forceFill(['state' => [...$state, 'documents' => $documents]])->save();
    expect($decide()['code'])->toBe('APPLICATION_DOCUMENT_INTEGRITY_FAILED');

    // The role switch itself refuses: the decision is refused with its reason.
    $application->forceFill(['state' => $state])->save();
    expect($decide(switch: fn (array $approval): never => throw new IdentityViolation('ROLE_MEMBERSHIP_REQUIRED'))['code'])->toBe('ROLE_MEMBERSHIP_REQUIRED');

    $request = (string) Str::uuid();
    expect($decide('reject', $request, 'Not a fit.')['code'])->toBe('APPLICATION_REJECTED')
        ->and($decide('reject', $request, 'Another reason.')['code'])->toBe('IDEMPOTENCY_CONFLICT');
});

it('refuses to serve a document whose stored bytes no longer match their fingerprint', function (): void {
    kycSent($this->person);
    $this->actingAs($this->person)->post(route('role-application.save'), [...roleEnvelope($this->person), 'role' => 'business', 'step' => 'company', 'answers' => companyAnswers()])
        ->assertSessionHasNoErrors();
    $application = RoleApplication::query()->where('party_id', $this->person->party_id)->sole();
    $document = (new RoleApplicationDocument)->forceFill(['role_application_id' => $application->id, 'slot' => 'articles', 'filename' => 'articles.pdf',
        'media_type' => 'application/pdf', 'size_bytes' => 16, 'content' => "%PDF-1.4\nchanged", 'sha256' => hash('sha256', "%PDF-1.4\noriginal"),
        'actor_user_id' => $this->person->id, 'created_at' => now()]);
    $document->save();
    $id = $document->id;
    $state = $application->state;
    $application->forceFill(['state' => [...$state, 'documents' => ['articles' => $id]]])->save();

    expect(fn () => app(RoleApplicationStore::class)->ownDocument($this->person->id, 'articles'))->toThrow(CommandRejection::class, 'APPLICATION_DOCUMENT_INTEGRITY_FAILED');
});

test('a second applicant for a company already onboarded is refused with the onboarding refusal, and nothing changes for them', function (): void {
    approveKyc($this, $this->officer, kycSent($this->person));
    decideApplication($this, $this->officer, businessSent($this, $this->person), 'approve')->assertSessionHasNoErrors();

    $other = User::factory()->withTwoFactor()->create(['name' => 'Eric Habimana', 'party_id' => Party::factory()]);
    approveKyc($this, $this->officer, kycSent($other, 'PC 778899'));
    $second = businessSent($this, $other);
    // The company's mandate already moved past its first version, so onboarding refuses and the refusal is passed on.
    expect(app(ReviewRoleApplications::class)->decide($this->officer->id, $second->id, $second->revision, 'approve', '', (string) Str::uuid()))
        ->toMatchArray(['status' => 'rejected', 'code' => 'VERSION_CONFLICT', 'http_status' => 409]);

    expect($second->refresh()->status)->toBe('submitted')
        ->and(RoleMembership::query()->where('party_id', $other->party_id)->pluck('status', 'role')->all())->toBe(['investor' => 'active']);
});
