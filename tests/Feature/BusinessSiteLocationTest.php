<?php

declare(strict_types=1);

use App\Application\Business\Contracts\BusinessContacts;
use App\Application\Map\ManageBusinessSites;
use App\Domain\Map\SitePin;
use App\Domain\Operations\CommandRejection;
use App\Models\AuditAssignment;
use App\Models\BusinessSite;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;
use Symfony\Component\HttpFoundation\Response;
use Tests\Support\AuditAssignmentFixture as Fixture;
use Tests\Support\BusinessAuthorityFixture as AuthorityFixture;

use function Pest\Laravel\actingAs;

/*
 * BRS v4.1 MAP-R01: the Audit Partner pins each business site on site; a pin's place never
 * changes; the business picks Exact pin, District only or Hidden before its first raise.
 */

beforeEach(function (): void {
    $this->withoutVite();
    $this->freezeSecond();
});

/** @return array{fixture: array<string, mixed>, user: User, assignment: AuditAssignment} */
function siteJob(): array
{
    $fixture = Fixture::make(1);
    $user = $fixture['partners'][0]['user'];
    app(BusinessContacts::class)->adopt($fixture['business'], $fixture['authority']['users'][0]->party_id, ['province' => 'Kigali City', 'district' => 'Gasabo',
        'sector' => 'Kimironko', 'cell' => 'Bibare', 'street' => 'KG 11 Ave', 'phone' => '0788123456', 'email' => 'shop@example.rw']);
    $assignment = Fixture::request($fixture);
    Fixture::respond($user, $assignment);

    return ['fixture' => $fixture, 'user' => $user, 'assignment' => $assignment->refresh()];
}

/**
 * @param  array<string, mixed>  $fields
 * @return TestResponse<Response>
 */
function pinSite(User $user, AuditAssignment $assignment, array $fields = []): TestResponse
{
    return actingAs($user)->postJson('/auditor/jobs/'.$assignment->id.'/sites', ['request_id' => (string) Str::uuid(), 'label' => 'Kimihurura café',
        'street' => 'KG 7 Ave 12', 'district' => 'Gasabo', 'latitude' => -1.9536, 'longitude' => 30.0911, 'accuracy' => 14.2, 'sells_direct' => true, ...$fields]);
}

it('pins a site at the partner\'s live position and shows it on the job page', function (): void {
    ['user' => $user, 'assignment' => $assignment] = siteJob();

    $this->actingAs($user)->get('/auditor/jobs/'.$assignment->id)->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->component('auditor/file')
            ->where('pins.sites', [])->where('pins.district', 'Gasabo')
            ->where('pins.pin', ['url' => '/auditor/jobs/'.$assignment->id.'/sites', 'method' => 'post']));

    $request = (string) Str::uuid();
    $pinned = pinSite($user, $assignment, ['request_id' => $request])->assertOk();
    expect($pinned->json('sites.sites'))->toHaveCount(1)
        ->and($pinned->json('sites.sites.0'))->toMatchArray(['label' => 'Kimihurura café', 'street' => 'KG 7 Ave 12', 'district' => 'Gasabo',
            'latitude' => '-1.953600', 'longitude' => '30.091100', 'accuracy_m' => 15, 'sells_direct' => true]);
    // The same request answers the same sites and pins nothing twice.
    pinSite($user, $assignment, ['request_id' => $request, 'label' => 'Other'])->assertOk();
    expect(BusinessSite::query()->count())->toBe(1)
        ->and(BusinessSite::query()->value('pinned_by_user_id'))->toBe($user->id);

    $this->get('/auditor/jobs/'.$assignment->id)->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('pins.sites.0.label', 'Kimihurura café')
            ->where('pins.sites.0.close.url', '/auditor/jobs/'.$assignment->id.'/sites/'.BusinessSite::query()->value('id').'/close'));
});

it('refuses a pin outside Rwanda, a rough fix, or missing details', function (): void {
    ['user' => $user, 'assignment' => $assignment] = siteJob();

    pinSite($user, $assignment, ['latitude' => 51.5, 'longitude' => -0.12])->assertUnprocessable()
        ->assertJsonPath('errors.position.0', 'This location is outside Rwanda. Pin the site while you are there.');
    pinSite($user, $assignment, ['accuracy' => 250])->assertUnprocessable()
        ->assertJsonPath('errors.position.0', 'The GPS fix is accurate to 250 m. Step outside or wait a moment, then pin again (it must be within 100 m).');
    pinSite($user, $assignment, ['latitude' => null])->assertUnprocessable()->assertJsonPath('errors.position.0', 'Allow location on this phone and try again.');
    pinSite($user, $assignment, ['label' => ' ', 'street' => '', 'district' => 'Atlantis', 'sells_direct' => null])->assertUnprocessable()
        ->assertJsonValidationErrors(['label', 'street', 'district', 'sells_direct']);
    expect(BusinessSite::query()->count())->toBe(0);
});

it('records a move as a new pin that replaces the old one, and ends a closed site', function (): void {
    ['user' => $user, 'assignment' => $assignment, 'fixture' => $fixture] = siteJob();
    pinSite($user, $assignment)->assertOk();
    pinSite($user, $assignment, ['label' => 'Remera', 'street' => 'KK 15 Rd', 'latitude' => -1.9590, 'longitude' => 30.1120])->assertOk();
    [$first, $second] = BusinessSite::query()->orderBy('pinned_at')->orderBy('id')->get()->all();

    $moved = pinSite($user, $assignment, ['replaces' => $first->id, 'label' => 'Kimihurura café', 'latitude' => -1.9500, 'longitude' => 30.0950])->assertOk();
    expect($moved->json('sites.sites'))->toHaveCount(2)
        ->and($first->refresh()->end_reason)->toBe('moved')
        ->and(BusinessSite::query()->where('replaces_id', $first->id)->value('latitude'))->toBe('-1.950000');

    $closed = actingAs($user)->postJson('/auditor/jobs/'.$assignment->id.'/sites/'.$second->id.'/close')->assertOk();
    expect($closed->json('sites.sites'))->toHaveCount(1)->and($second->refresh()->end_reason)->toBe('closed');
    actingAs($user)->postJson('/auditor/jobs/'.$assignment->id.'/sites/'.$second->id.'/close')->assertConflict()->assertJsonPath('code', 'SITE_ALREADY_ENDED');
    pinSite($user, $assignment, ['replaces' => $second->id])->assertConflict()->assertJsonPath('code', 'SITE_ALREADY_ENDED');
    actingAs($user)->postJson('/auditor/jobs/'.$assignment->id.'/sites/'.strtolower((string) Str::ulid()).'/close')->assertNotFound();

    $owner = app(ManageBusinessSites::class)->forOwner($fixture['business']);
    expect($owner['visibility'])->toBeNull()
        ->and(array_column($owner['sites'], 'label'))->toBe(['Kimihurura café'])
        ->and($owner['sites'][0])->not->toHaveKeys(['latitude', 'longitude']);
});

it('lets only the partner who accepted the job pin its business', function (): void {
    ['assignment' => $assignment] = siteJob();
    $other = siteJob();

    pinSite($other['user'], $assignment)->assertNotFound();
    expect(BusinessSite::query()->count())->toBe(0);
});

it('keeps a pin\'s place fixed and never deletes it', function (): void {
    ['user' => $user, 'assignment' => $assignment] = siteJob();
    pinSite($user, $assignment)->assertOk();
    $site = BusinessSite::query()->firstOrFail();

    foreach (["UPDATE business_sites SET latitude = -1.9 WHERE id = '{$site->id}'", "UPDATE business_sites SET label = 'X' WHERE id = '{$site->id}'",
        "DELETE FROM business_sites WHERE id = '{$site->id}'"] as $statement) {
        expect(fn () => DB::transaction(fn () => DB::statement($statement)))->toThrow(QueryException::class);
    }
    DB::statement("UPDATE business_sites SET ended_at = now(), end_reason = 'closed' WHERE id = '{$site->id}'");
    expect(fn () => DB::transaction(fn () => DB::statement("UPDATE business_sites SET end_reason = 'moved' WHERE id = '{$site->id}'")))
        ->toThrow(QueryException::class);
});

it('lets a profile editor choose the map visibility, and refuses a viewer', function (): void {
    $authority = AuthorityFixture::make('organization', 2, requiredSignatories: 1);
    $viewer = $authority['people'][1]->id;
    $authority['terms']['people'] = array_map(fn (array $person): array => $person['party_id'] === $viewer
        ? [...$person, 'permissions' => ['business.view']] : $person, $authority['terms']['people']);
    $business = AuthorityFixture::configure($authority)['data']['business']['id'];

    $this->actingAs($authority['users'][0])->get(route('business.profile', ['business' => $business]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('map.visibility', null)->where('map.sites', [])
            ->where('map.save', ['url' => '/business/'.$business.'/profile/map', 'method' => 'put'])->where('map.counter', null));
    $this->from('/business/'.$business.'/profile')->put('/business/'.$business.'/profile/map', ['map_visibility' => 'exact'])
        ->assertRedirect('/business/'.$business.'/profile')->assertSessionHasNoErrors();
    $this->put('/business/'.$business.'/profile/map', ['map_visibility' => 'everywhere'])->assertSessionHasErrors('map_visibility');
    expect(app(ManageBusinessSites::class)->forOwner($business)['visibility'])->toBe('exact');

    $this->actingAs($authority['users'][1])->get(route('business.profile', ['business' => $business]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('map.visibility', 'exact')->where('map.save', null));
    $this->put('/business/'.$business.'/profile/map', ['map_visibility' => 'hidden'])
        ->assertSessionHasErrors(['map_visibility' => 'You do not have permission to change the map setting.']);
    expect(app(ManageBusinessSites::class)->forOwner($business)['visibility'])->toBe('exact');
    expect(fn () => app(ManageBusinessSites::class)->choose($authority['users'][0]->id, 1, $business, 'everywhere'))
        ->toThrow(CommandRejection::class);
    expect(fn () => DB::transaction(fn () => DB::table('business_profiles')->where('id', $business)->update(['map_visibility' => 'exact', 'map_visibility_set_at' => null])))
        ->toThrow(QueryException::class);
});

it('keeps a pin inside Rwanda\'s bounds and to the accuracy limit', function (): void {
    expect(SitePin::fromInput(['latitude' => '-1.5', 'longitude' => '29.6', 'accuracy' => '100', 'label' => '  Musanze   shop ', 'street' => 'NM 1',
        'district' => 'Musanze', 'sells_direct' => false], ['Musanze']))
        ->toBe(['label' => 'Musanze shop', 'latitude' => '-1.500000', 'longitude' => '29.600000', 'accuracy_m' => 100, 'street' => 'NM 1', 'district' => 'Musanze', 'sells_direct' => false]);
});
