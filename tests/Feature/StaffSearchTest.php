<?php

declare(strict_types=1);

use App\Application\Business\Contracts\BusinessContacts;
use App\Application\Business\Contracts\ServicingRecord;
use App\Application\Identity\Contracts\ScreeningCases;
use App\Application\Operations\Contracts\UnpaidFundedRaises;
use App\Application\Primary\Contracts\CartCheckouts;
use App\Http\Resources\StaffViewerResource;
use App\Models\Complaint;
use App\Models\Party;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Mockery\MockInterface;
use Tests\Support\AuditAssignmentFixture;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\PrimaryIssuanceFixture;
use Tests\Support\StaffFixture;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\getJson;
use function Pest\Laravel\mock;

/*
 * The console's Command+K search (Erastus, 25 Dec 2026): "searches anything there ... should be very
 * good at searching". The server finds the records and gates each kind by the permission its own page
 * checks; the browser matches the pages, tabs and settings.
 */

beforeEach(function (): void {
    $this->freezeSecond();
    Notification::fake();
});

/** @param  list<string>  $roles */
function searchStaff(array $roles, string $name = 'Erastus Kirui'): User
{
    $user = User::factory()->withTwoFactor()->create(['name' => $name, 'email' => Str::slug($name).'@rozine.test']);
    StaffFixture::provision($user, $roles, 'Search assignment.');

    return $user;
}

/** @return array{corrected: string|null, records: list<array<string, mixed>>} */
function searched(User $viewer, string $query): array
{
    $response = actingAs($viewer)->getJson(route('staff.search.records', ['q' => $query]))->assertOk()->assertJsonPath('contract_version', 'staff-search-v1')
        ->assertJsonPath('query', $query);

    return ['corrected' => $response->json('corrected'), 'records' => $response->json('records')];
}

/** @return list<string> the titles found of one kind */
function titlesOf(User $viewer, string $query, string $kind = 'user'): array
{
    return array_column(array_filter(searched($viewer, $query)['records'], fn (array $record): bool => $record['kind'] === $kind), 'title');
}

/** @return array<string, array<string, mixed>> the first record found of each kind */
function firstOfEach(User $viewer, string $query): array
{
    return array_column(array_reverse(searched($viewer, $query)['records']), null, 'kind');
}

it('finds a person by any part of their name in any order, without accents, and puts the closest first', function (): void {
    $staff = searchStaff(['compliance']);
    User::factory()->create(['name' => 'Aline Uwase', 'email' => 'a.uwase@example.test']);
    User::factory()->create(['name' => 'Aliné Mukamana', 'email' => 'mukamana@example.test']);
    User::factory()->create(['name' => 'Rosalia N’Dayi', 'email' => 'rosalia@example.test']);

    expect(titlesOf($staff, 'uwase aline'))->toBe(['Aline Uwase'])
        ->and(titlesOf($staff, 'ALINE'))->toEqualCanonicalizing(['Aline Uwase', 'Aliné Mukamana'])
        ->and(titlesOf($staff, 'ali'))->not->toContain('Rosalia N’Dayi')
        ->and(titlesOf($staff, "n'dayi"))->toBe(['Rosalia N’Dayi'])
        ->and(titlesOf($staff, 'a.uwase@example.test'))->toBe(['Aline Uwase'])
        ->and(titlesOf($staff, 'where is the aline uwase account'))->toBe(['Aline Uwase'])
        ->and(titlesOf($staff, 'the'))->toBe([])->and(searched($staff, '???')['records'])->toBe([]);

    User::factory()->create(['name' => 'Marie Uwase Aline', 'email' => 'marie@example.test']);
    expect(titlesOf($staff, 'aline uwase'))->toBe(['Aline Uwase', 'Marie Uwase Aline']);
});

it('puts who holds every word first, even a word that also names the kind (QA #1229)', function (): void {
    $staff = searchStaff(['compliance']);
    $investor = User::factory()->create(['name' => 'QA Investor', 'email' => 'qa-investor@example.test', 'created_at' => now()->subYear()]);
    foreach (range(1, 9) as $number) {
        User::factory()->create(['name' => 'QA Walk '.$number, 'email' => "qa-walk{$number}@example.test"]);
    }
    User::factory()->create(['name' => 'QA Investor', 'email' => 'old-qa-investor@example.test.invalid']);

    // Emails that differ by punctuation alone, under one name, are still different people.
    foreach (range(1, 9) as $number) {
        User::factory()->create(['name' => 'QA Investor', 'email' => str_repeat('.', $number % 2).'qa.investor@example'.str_repeat('-', $number).'test']);
    }
    $dotted = User::factory()->create(['name' => 'QA Investor', 'email' => 'qa.investor@example.test', 'created_at' => now()->subYears(2)]);

    expect(titlesOf($staff, 'qa-investor')[0])->toBe('QA Investor')
        ->and(searched($staff, 'qa-investor@example.test')['records'][0]['id'])->toBe((string) $investor->id)
        ->and(searched($staff, 'QA.Investor@example.test')['records'][0]['id'])->toBe((string) $dotted->id)
        ->and(titlesOf($staff, 'qa investor'))->toHaveCount(8);
});

it('puts a mistyped name right, but never turns it into a name that is not close', function (): void {
    $staff = searchStaff(['compliance']);
    User::factory()->create(['name' => 'Mukamana Keza', 'email' => 'keza@example.test']);

    expect(searched($staff, 'mukamnaa'))->toMatchArray(['corrected' => 'mukamana'])->and(titlesOf($staff, 'mukamnaa'))->toBe(['Mukamana Keza'])
        ->and(searched($staff, 'keaz account')['corrected'])->toBe('keza account')
        ->and(searched($staff, 'kabera'))->toBe(['corrected' => null, 'records' => []])
        ->and(searched($staff, 'mukamnaa nowhere'))->toBe(['corrected' => null, 'records' => []])
        ->and(searched($staff, 'xk99'))->toBe(['corrected' => null, 'records' => []]);
});

it('never finds, counts or corrects towards a record the viewer’s own pages do not show', function (): void {
    User::factory()->create(['name' => 'Mukamana Keza', 'email' => 'keza@example.test']);
    $analyst = searchStaff(['analyst'], 'Jean Bosco');

    expect(StaffFixture::permissions(['analyst']))->not->toContain('investors.verify')
        ->and(searched($analyst, 'mukamana'))->toBe(['corrected' => null, 'records' => []])
        ->and(searched($analyst, 'mukamnaa'))->toBe(['corrected' => null, 'records' => []])
        ->and(titlesOf($analyst, 'bosco', 'staff'))->toBe(['Jean Bosco']);

    actingAs(User::factory()->create())->getJson(route('staff.search.records', ['q' => 'mukamana']))->assertForbidden();
    actingAs(User::factory()->create())->getJson(route('staff.search.settings'))->assertForbidden();
    actingAs($analyst)->getJson(route('staff.search.records'))->assertUnprocessable();
    auth()->logout();
    getJson(route('staff.search.records', ['q' => 'mukamana']))->assertUnauthorized();
});

it('finds a business and everything recorded about its raise, each opening its own page', function (): void {
    $note = PrimaryIssuanceFixture::close()['campaign'];
    $admin = searchStaff(['superadmin', 'compliance', 'treasury', 'approver', 'analyst']);
    DB::statement("UPDATE business_profiles SET profile = profile || '{\"company_code\":\"123456789\"}' WHERE id = ?", [$note->businessId]);
    $business = DB::table('business_profiles')->where('id', $note->businessId)->selectRaw("profile->>'name' AS name, profile->>'company_code' AS code")->sole();
    $disbursement = (string) DB::table('disbursements')->value('id');
    $end = fn (string $id, int $length = 6): string => strtoupper(substr($id, -$length));

    $found = firstOfEach($admin, (string) $business->name);
    expect($found['business'])->toMatchArray(['id' => $note->businessId, 'title' => $business->name, 'link' => ['url' => '/admin/businesses/'.$note->businessId, 'method' => 'get']])
        ->and($found['note'])->toMatchArray(['reference' => 'NTE-'.$end($note->campaignId), 'status' => 'repaying', 'link' => ['url' => '/admin/notes?note='.$note->campaignId, 'method' => 'get']])
        ->and($found['application'])->toMatchArray(['status' => 'approved'])->and($found['application']['link']['url'])->toEndWith('&tab=approved')
        ->and($found['disbursement'])->toMatchArray(['reference' => 'DSB-'.$end($disbursement, 8), 'link' => ['url' => '/admin/disbursements/'.$disbursement, 'method' => 'get']])
        ->and($found['ledger']['link']['url'])->toStartWith('/admin/ledger?entry=');

    // A reference is found however it is typed, and an RDB code too.
    expect(firstOfEach($admin, 'nte '.strtolower($end($note->campaignId)))['note']['id'])->toBe($note->campaignId)
        ->and(firstOfEach($admin, 'DSB'.$end($disbursement, 8))['disbursement']['id'])->toBe($disbursement)
        ->and(firstOfEach($admin, 'RDB '.$business->code)['business']['id'])->toBe($note->businessId);

    // Once the servicing record shows it repaid in full, the note is matured here as on Notes.
    mock(ServicingRecord::class, fn (MockInterface $mock) => $mock->allows(['forBusiness' => ['repaid' => [['campaign_id' => $note->campaignId]]]]));
    expect(firstOfEach($admin, 'nte '.$end($note->campaignId))['note']['status'])->toBe('matured');
});

it('gives each role only the kinds it may read, and every result it gives opens', function (): void {
    $note = PrimaryIssuanceFixture::close()['campaign'];
    $name = (string) DB::table('business_profiles')->where('id', $note->businessId)->selectRaw("profile->>'name' AS name")->value('name');
    User::factory()->create(['name' => $name.' Owner']);
    $needs = ['user' => 'investors.verify', 'business' => 'businesses.view', 'note' => 'primary.view', 'application' => 'applications.review', 'disbursement' => 'disbursements.view',
        'ledger' => 'ledger.view', 'audit' => 'audit.reports.view'];

    foreach (StaffViewerResource::ROLES as $role) {
        $viewer = searchStaff([$role], 'Viewer '.$role);
        $permissions = StaffFixture::permissions([$role]);
        $found = firstOfEach($viewer, $name);

        expect(array_keys($found))->toEqualCanonicalizing(array_keys(array_filter($needs, fn (string $permission): bool => in_array($permission, $permissions, true))), $role);
        foreach ($found as $kind => $record) {
            expect(actingAs($viewer)->get($record['link']['url'])->status())->toBe(200, "{$role} opens {$kind}");
        }
    }
});

it('finds a business by the phone number on file, for whoever verifies businesses', function (): void {
    $business = AuditAssignmentFixture::make(1)['business'];
    app(BusinessContacts::class)->adopt($business, (string) User::query()->whereNotNull('party_id')->value('party_id'), ['province' => 'Kigali City', 'district' => 'Gasabo',
        'sector' => 'Remera', 'cell' => 'Rukiri', 'street' => 'KG 11 Ave', 'phone' => '0788123456', 'email' => 'shop@example.test']);
    $staff = searchStaff(['compliance']);

    expect(DB::table('business_contact_versions')->count())->toBe(1)
        ->and(array_column(searched($staff, '+250 788 123 456')['records'], 'id'))->toBe([$business])
        ->and(array_column(searched($staff, '0788 123')['records'], 'id'))->toBe([$business])
        ->and(searched($staff, '0789 999 999')['records'])->toBe([])->and(searched($staff, '25078')['records'])->toBe([]);
});

it('finds audits, auditors, institutions, complaints, data requests and withdrawals', function (): void {
    $fixture = AuditAssignmentFixture::make(1);
    $audit = AuditAssignmentFixture::request($fixture);
    $name = (string) DB::table('business_profiles')->where('id', $audit->business_id)->selectRaw("profile->>'name' AS name")->value('name');
    $admin = searchStaff(['superadmin', 'compliance', 'treasury']);
    expect(firstOfEach($admin, $name.' audit')['audit'])->toMatchArray(['reference' => 'AUD-'.strtoupper(substr($audit->id, -6)), 'status' => 'offered',
        'link' => ['url' => '/admin/businesses/'.$audit->business_id, 'method' => 'get']]);
    $partner = User::query()->where('party_id', $audit->party_id)->firstOrFail();
    expect(firstOfEach($admin, 'auditor '.$partner->name)['auditor'])->toMatchArray(['id' => $audit->party_id, 'link' => ['url' => '/admin/auditors/'.$audit->party_id, 'method' => 'get']]);

    InvestorWalletFixture::policy(fee: '0', minimum: '1000', maximum: null);
    $investor = InvestorWalletFixture::funded('300000');
    $investor['user']->forceFill(['name' => 'Claudine Ingabire'])->save();
    $withdrawal = (string) InvestorWalletFixture::withdraw($investor, '20000')['data']['withdrawal_id'];
    actingAs($investor['user'])->post(route('investor.complaints.store'), ['request_id' => (string) Str::uuid(), 'body' => 'I was charged twice.'])->assertSessionHasNoErrors();
    $complaint = Complaint::query()->sole();
    $request = substr(strtolower((string) Str::ulid()), 0, -8).'qwertygh';
    DB::table('personal_data_requests')->insert(['id' => $request, 'user_id' => $investor['user']->id, 'kind' => 'export', 'channel' => 'in_app', 'request_id' => (string) Str::uuid(),
        'due_at' => now()->addDays(30), 'created_at' => now()]);
    $found = firstOfEach($admin, 'claudine');
    expect($found['user'])->toMatchArray(['id' => (string) $investor['user']->id, 'link' => ['url' => '/admin/users?user='.$investor['user']->id, 'method' => 'get']])
        ->and($found['withdrawal'])->toMatchArray(['status' => 'pending', 'amount' => ['currency' => 'RWF', 'amount' => '20000'],
            'link' => ['url' => '/admin/payments?q=WDR-'.strtoupper(substr($withdrawal, -6)), 'method' => 'get']])
        ->and($found['complaint'])->toMatchArray(['reference' => $complaint->reference, 'status' => 'awaiting', 'link' => ['url' => '/admin/complaints?complaint='.$complaint->id, 'method' => 'get']])
        ->and($found['data_request'])->toMatchArray(['reference' => 'PDR-'.strtoupper(substr($request, -8)), 'status' => 'received'])
        ->and(firstOfEach($admin, 'claudine complaint')['complaint']['id'])->toBe($complaint->id);

    // Some references happen to hold no digit, and are found without their dash all the same.
    expect(firstOfEach($admin, 'pdrqwertygh')['data_request']['id'])->toBe($request);

    // The references on the person's own receipts find it too, on Payments and on the Ledger (QA #1228).
    $entry = (string) DB::table('ledger_entries')->where('source_id', $withdrawal)->value('id');
    $receipt = fn (string $prefix, string $id): string => $prefix.strtoupper(substr($id, -10));
    expect(firstOfEach($admin, $receipt('RZX-', $withdrawal)))->toHaveKeys(['withdrawal', 'ledger'])
        ->and(firstOfEach($admin, $receipt('RZX-', $withdrawal))['ledger']['id'])->toBe($entry)
        ->and(firstOfEach($admin, $receipt('rzw ', $entry))['ledger']['id'])->toBe($entry)
        ->and(firstOfEach($admin, substr($receipt('RZX-', $withdrawal), 0, 10))['ledger']['id'])->toBe($entry)
        ->and(firstOfEach($admin, (string) $found['ledger']['reference'])['ledger']['id'])->toBe($entry)
        ->and(searched($admin, 'RZX-0000000000')['records'])->toBe([]);

    $party = Party::factory()->verified()->create();
    User::factory()->for($party)->create(['name' => 'Olivier Habimana']);
    DB::table('role_applications')->insert(['id' => strtolower((string) Str::ulid()), 'party_id' => $party->id, 'role' => 'institution', 'revision' => 1, 'status' => 'submitted',
        'state' => 'sealed', 'search_name' => 'kigali pension fund', 'submitted_at' => now(), 'created_at' => now(), 'updated_at' => now()]);
    expect(firstOfEach($admin, 'pension')['institution'])->toMatchArray(['title' => 'Kigali Pension Fund', 'detail' => 'Olivier Habimana', 'status' => 'submitted']);
});

it('opens a closed account among the deleted ones, and an audit on Audit operations without the business page', function (): void {
    $admin = searchStaff(['superadmin', 'compliance']);
    $closed = User::factory()->create(['name' => 'Closed account', 'email' => 'closed-1@closed.invalid']);
    DB::table('users')->where('id', $closed->id)->update(['closed_at' => now(), 'closure_reason' => 'Asked to leave.', 'closed_email' => 'gone@example.test']);

    expect(firstOfEach($admin, 'gone@example.test')['user'])->toMatchArray(['status' => 'closed', 'detail' => 'gone@example.test',
        'link' => ['url' => '/admin/users?user='.$closed->id.'&status=deleted', 'method' => 'get']]);
});

it('opens an exception by the reference its queue shows', function (): void {
    $admin = searchStaff(['superadmin', 'compliance', 'treasury']);
    $party = Party::factory()->create();
    User::factory()->for($party)->create(['name' => 'Held Investor']);
    $id = '01jz0000000000000000000abc';
    $at = now()->subHour()->toIso8601String();
    mock(CartCheckouts::class, fn (MockInterface $mock) => $mock->allows(['stuck' => [['checkout_id' => $id, 'investor' => 'Aline Uwase', 'total' => '50000', 'settles_at' => $at]]]));
    mock(UnpaidFundedRaises::class, fn (MockInterface $mock) => $mock->allows(['unopened' => [['id' => $id, 'business' => 'Kivu Harvest', 'amount' => '6000000', 'funded_at' => $at]]]));
    mock(ScreeningCases::class, fn (MockInterface $mock) => $mock->allows(['open' => [['id' => $id, 'name' => 'Test Match', 'opened_at' => $at]]]));

    expect(searched($admin, 'CRT-000abc')['records'])->toBe([['kind' => 'exception', 'id' => $id, 'title' => 'Aline Uwase', 'reference' => 'CRT-000ABC', 'status' => 'cart_release',
        'detail' => null, 'amount' => ['currency' => 'RWF', 'amount' => '50000'], 'link' => ['url' => '/admin/exceptions?kind=cart_release&q=CRT-000ABC', 'method' => 'get']]])
        ->and(array_column(searched($admin, 'scr 000abc')['records'], 'title'))->toBe(['Test Match'])
        ->and(array_column(searched($admin, 'rse-000abc')['records'], 'title'))->toBe(['Kivu Harvest'])
        ->and(searched($admin, 'hld-000abc')['records'])->toBe([]);
});

it('sends the values of the settings each viewer’s pages show', function (): void {
    $settings = fn (User $viewer): array => actingAs($viewer)->getJson(route('staff.search.settings'))->assertOk()->assertJsonPath('contract_version', 'staff-search-settings-v1')->json();
    $all = $settings(searchStaff(['superadmin', 'compliance', 'analyst']));
    $few = $settings(searchStaff(['treasury'], 'Grace Mukamana'));

    expect(array_column($all['policies'], 'value', 'key'))->toHaveKey('platform_fee', '2%')->and($all['engines'])->not->toBe([])->and($all['ratings'])->not->toBe([])
        ->and($all['pauses'])->toBe([['key' => 'new_raises', 'paused' => false], ['key' => 'sign_ups', 'paused' => false], ['key' => 'withdrawals', 'paused' => false]])
        ->and(array_column($all['features'], 'key'))->toContain('platform_fee')->and($all['legal'])->toBeTrue()->and($all['templates'])->not->toBe([])->and($all['automations'])->not->toBe([])
        ->and($few['policies'])->toBe($all['policies'])->and($few)->toMatchArray(['engines' => [], 'ratings' => [], 'pauses' => [], 'features' => [], 'legal' => false]);
});
