<?php

declare(strict_types=1);

use App\Application\Identity\AcceptLegalDocuments;
use App\Application\Identity\LegalDocuments;
use App\Application\Identity\LegalTextLibrary;
use App\Domain\Identity\LegalText;
use App\Models\AuditEngagementRelease;
use App\Models\ConsentRelease;
use App\Models\LegalTextVersion;
use App\Models\Party;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\ConsentFixture;

/*
 * Legal texts edited in the app (Erastus, 16 Dec 2026: "the terms should be viewable and editable by
 * the super admin. Also versioned"). A Super-admin reads every legal text on App Control and edits it
 * there; each save is a new version with its author and note, and nothing reaches users until the set
 * is published with a recorded reason. Publishing new wording asks everyone to agree again.
 */

beforeEach(function (): void {
    $this->withoutVite();
    $this->board = function (User $staff): ?array {
        $props = [];
        $this->actingAs($staff)->get(route('staff.sections.show', ['section' => 'app-control']))->assertOk()
            ->assertInertia(function (Assert $page) use (&$props): void {
                $props = $page->toArray()['props'];
            });

        return $props['legal_texts'] ?? null;
    };
    $this->edit = fn (User $staff, string $text, string $body, string $reason = 'Clause 9 reworded after CMA feedback.', ?string $requestId = null) => $this->actingAs($staff)
        ->post(route('staff.legal-texts.edit', ['text' => $text]), ['body' => $body, 'reason' => $reason, 'request_id' => $requestId ?? (string) Str::uuid()]);
    $this->shipped = fn (LegalText $text): string => (string) file_get_contents(resource_path('legal/'.$text->file()));
    // Freeze the clock on the day the shipped Disclaimers were issued, so a same-day save always counts on
    // from the shipped version ("-2") whatever day the suite runs.
    $this->today = substr(LegalText::versionOf(($this->shipped)(LegalText::Disclaimers)), strlen('disclaimers-'));
    $this->travelTo(CarbonImmutable::parse($this->today.' 12:00', 'Africa/Kigali'));
});

it('shows every text to read, and the edit route only to a Super-admin', function (): void {
    $compliance = ConsentFixture::staff();
    $founder = ConsentFixture::staff('superadmin');

    $board = ($this->board)($compliance);
    $terms = $board['texts'][0]['documents'][0];
    expect(array_column($board['texts'][0]['documents'], 'key'))->toBe(['terms', 'privacy', 'disclaimers'])
        ->and(array_column($board['texts'][1]['documents'], 'key'))->toBe(['master_services', 'agreed_procedures'])
        ->and($terms)->toMatchArray(['title' => 'Terms and Conditions', 'version' => LegalText::versionOf(($this->shipped)(LegalText::Terms)),
            'body' => ($this->shipped)(LegalText::Terms), 'live' => true, 'history' => [], 'edit' => null])
        ->and($terms['html'])->toContain('<h1>Rozine Terms and Conditions</h1>');

    expect(($this->board)($founder)['texts'][1]['documents'][0]['edit'])
        ->toBe(['url' => '/admin/app-control/legal-texts/master_services', 'method' => 'post']);
});

it('saves an edit as a new version, keeps it off the public pages until published, then asks everyone to agree again', function (): void {
    $founder = ConsentFixture::staff('superadmin');
    $person = User::factory()->create(['party_id' => Party::factory()->withoutLegalConsent()->create()->id]);
    $agree = fn () => app(AcceptLegalDocuments::class)->handle($person->id,
        array_column(app(LegalDocuments::class)->current(), 'sha256', 'key'));
    $agree();
    expect(app(AcceptLegalDocuments::class)->satisfied($person->id))->toBeTrue();
    $shipped = ($this->shipped)(LegalText::Disclaimers);
    $edited = str_replace('This page brings together', 'This page gathers', $shipped);

    ($this->edit)($founder, 'disclaimers', str_replace("\n", "\r\n", $edited).'  ')
        ->assertRedirect(route('staff.sections.show', ['section' => 'app-control', 'tab' => 'legal']))->assertSessionHasNoErrors()
        ->assertInertiaFlash('toast.message', 'Saved as version disclaimers-'.$this->today.'-2. Publish it when it is ready.');

    $version = LegalTextVersion::query()->sole();
    expect($version->text)->toBe('disclaimers')
        ->and($version->version)->toBe('disclaimers-'.$this->today.'-2')
        ->and($version->body)->toBe(LegalText::withVersion($edited, 'disclaimers-'.$this->today.'-2'))
        ->and($version->sha256)->toBe(hash('sha256', $version->body))
        ->and($version->note)->toBe('Clause 9 reworded after CMA feedback.')
        ->and($version->saved_by_user_id)->toBe($founder->id)
        ->and($version->published_at)->toBeNull();

    // Saved but not published: people still read and agree to the shipped wording.
    $this->get('/disclaimers')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('document.version', LegalText::versionOf($shipped)));
    expect(app(AcceptLegalDocuments::class)->satisfied($person->id))->toBeTrue();
    $board = ($this->board)($founder);
    expect($board['texts'][0]['pending'])->toBeTrue()
        ->and($board['texts'][0]['documents'][2])->toMatchArray(['version' => 'disclaimers-'.$this->today.'-2', 'live' => false])
        ->and($board['texts'][0]['documents'][2]['history'])->toHaveCount(1)
        ->and($board['texts'][0]['documents'][2]['history'][0])->toMatchArray(['version' => 'disclaimers-'.$this->today.'-2',
            'note' => 'Clause 9 reworded after CMA feedback.', 'saved_by' => $founder->name, 'published_at' => null]);

    $this->actingAs($founder)->post(route('staff.legal-texts.publish'), ['text' => 'consent', 'reason' => 'Approved by both founders.'])
        ->assertSessionHasNoErrors()->assertInertiaFlash('toast.message', 'Published. Users are asked to accept the new version from now on.');

    expect($version->fresh()?->published_by_user_id)->toBe($founder->id)
        ->and(ConsentRelease::query()->count())->toBe(1);
    $this->get('/disclaimers')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('document.version', 'disclaimers-'.$this->today.'-2'));
    expect(app(AcceptLegalDocuments::class)->satisfied($person->id))->toBeFalse();
    $agree();
    expect(app(AcceptLegalDocuments::class)->satisfied($person->id))->toBeTrue()
        ->and(($this->board)($founder)['texts'][0])->toMatchArray(['pending' => false]);

    // Publishing again changes nothing.
    $this->actingAs($founder)->post(route('staff.legal-texts.publish'), ['text' => 'consent', 'reason' => 'Again.'])
        ->assertInertiaFlash('toast.message', 'This version is already live. Nothing changed.');

    // A later edit of the live set waits for its own publishing.
    ($this->edit)($founder, 'disclaimers', LegalText::withVersion($edited, 'disclaimers-'.$this->today.'-2')."\nOne more line.\n")->assertSessionHasNoErrors();
    expect(($this->board)($founder)['texts'][0])->toMatchArray(['pending' => true]);
});

it('numbers each save after the last and publishes edited Terms in the consent release', function (): void {
    $founder = ConsentFixture::staff('superadmin');
    $shipped = ($this->shipped)(LegalText::Terms);

    ($this->edit)($founder, 'terms', $shipped."\nFirst addition.\n")->assertSessionHasNoErrors();
    $first = LegalTextVersion::query()->sole()->version;
    ($this->edit)($founder, 'terms', $shipped."\nSecond addition.\n", 'Second pass.')->assertSessionHasNoErrors();
    $versions = LegalTextVersion::query()->orderBy('saved_at')->pluck('version')->all();
    expect($versions[1])->toBe(preg_replace('/^(.*-\d{4}-\d{2}-\d{2})(?:-(\d+))?$/', '$1', $first).'-'.((int) (explode('-', $first)[4] ?? 1) + 1));

    $history = ($this->board)($founder)['texts'][0]['documents'][0]['history'];
    expect(array_column($history, 'version'))->toBe([$versions[1], $versions[0]])
        ->and(array_column($history, 'note'))->toBe(['Second pass.', 'Clause 9 reworded after CMA feedback.']);

    $this->actingAs($founder)->post(route('staff.legal-texts.publish'), ['text' => 'consent', 'reason' => 'Approved.'])->assertSessionHasNoErrors();
    $release = ConsentRelease::query()->sole();
    expect(collect($release->documents)->firstWhere('kind', 'terms')['version'] ?? null)->toBe($versions[1]);
});

it('gives both Audit Partner texts the new version and publishes them as one engagement release', function (): void {
    $founder = ConsentFixture::staff('superadmin');
    $agreed = ($this->shipped)(LegalText::AgreedProcedures);

    ($this->edit)($founder, 'master_services', ($this->shipped)(LegalText::MasterServices)."\nA new clause.\n")->assertSessionHasNoErrors();

    $version = 'auditor-terms-'.$this->today;
    expect(LegalTextVersion::query()->orderBy('text')->pluck('version', 'text')->all())
        ->toBe(['agreed_procedures' => $version, 'master_services' => $version])
        ->and(LegalTextVersion::query()->where('text', 'agreed_procedures')->sole()->body)->toBe(LegalText::withVersion($agreed, $version));
    $board = ($this->board)($founder);
    expect($board['texts'][1])->toMatchArray(['pending' => true, 'repository' => [['kind' => 'engagement_terms', 'version' => $version]]]);

    $this->actingAs($founder)->post(route('staff.legal-texts.publish'), ['text' => 'auditor_terms', 'reason' => 'Approved.'])
        ->assertSessionHasNoErrors();
    $release = AuditEngagementRelease::query()->where('version', $version)->sole();
    expect(json_encode($release->documents))->toContain('A new clause.')
        ->and(LegalTextVersion::query()->whereNull('published_at')->count())->toBe(0);

    // A later edit the same day counts on from the published version.
    ($this->edit)($founder, 'agreed_procedures', LegalText::withVersion($agreed, $version)."\nAnother step.\n")->assertSessionHasNoErrors();
    expect(LegalTextVersion::query()->where('text', 'agreed_procedures')->orderByDesc('saved_at')->value('version'))->toBe($version.'-2');
});

it('refuses an edit from anyone but a Super-admin, with no version line, with nothing changed, or with no note', function (): void {
    $compliance = ConsentFixture::staff();
    $founder = ConsentFixture::staff('superadmin');
    $terms = ($this->shipped)(LegalText::Terms);

    ($this->edit)($compliance, 'terms', $terms."\nMore.\n")->assertSessionHasErrors(['reason' => 'Only a Super-admin can edit legal texts.']);
    ($this->edit)($founder, 'terms', "# Terms\n\nNo version line.\n")
        ->assertSessionHasErrors(['reason' => 'Keep the Version line under the title. The new version name is filled in for you.']);
    ($this->edit)($founder, 'terms', LegalText::withVersion($terms, 'terms-1999-01-01'))
        ->assertSessionHasErrors(['reason' => 'The wording is the same as the current version. Change the text before saving.']);
    ($this->edit)($founder, 'terms', $terms."\nMore.\n", '')->assertSessionHasErrors(['reason' => 'Say what changed. It is recorded with your name.']);
    ($this->edit)($founder, 'terms', '')->assertSessionHasErrors(['body' => 'The text cannot be empty.']);
    $this->actingAs($founder)->post('/admin/app-control/legal-texts/unknown', ['body' => 'x', 'reason' => 'y', 'request_id' => (string) Str::uuid()])->assertNotFound();

    expect(LegalTextVersion::query()->count())->toBe(0);
});

it('saves a replayed request once', function (): void {
    $founder = ConsentFixture::staff('superadmin');
    $body = ($this->shipped)(LegalText::Privacy)."\nMore.\n";
    $request = (string) Str::uuid();

    ($this->edit)($founder, 'privacy', $body, 'Once.', $request)->assertSessionHasNoErrors();
    $result = app(LegalTextLibrary::class)->edit($founder->id, 'privacy', $body.'Again.', 'Once.', $request);

    expect(LegalTextVersion::query()->count())->toBe(1)
        ->and($result['status'])->not->toBe('completed');
});

it('keeps a saved version as it was and never deletes it', function (): void {
    $founder = ConsentFixture::staff('superadmin');
    ($this->edit)($founder, 'privacy', ($this->shipped)(LegalText::Privacy)."\nMore.\n")->assertSessionHasNoErrors();
    $id = LegalTextVersion::query()->sole()->id;

    $rows = fn () => DB::table('legal_text_versions')->where('id', $id);

    expect(fn () => DB::transaction(fn () => $rows()->update(['body' => 'changed'])))->toThrow(QueryException::class)
        ->and(fn () => DB::transaction(fn () => $rows()->delete()))->toThrow(QueryException::class);
    $rows()->update(['published_by_user_id' => $founder->id, 'published_at' => DB::raw('saved_at')]);
    expect(fn () => DB::transaction(fn () => $rows()->update(['published_at' => DB::raw("saved_at + interval '1 minute'")])))->toThrow(QueryException::class);
});
