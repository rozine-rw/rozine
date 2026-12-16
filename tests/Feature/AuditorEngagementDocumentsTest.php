<?php

declare(strict_types=1);

use App\Application\Auditor\GetAuditEngagementTerms;
use App\Application\Auditor\PublishedAuditEngagementTerms;
use App\Models\AuditEngagementRelease;
use Illuminate\Support\Facades\Artisan;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\AuditEngagementFixture;
use Tests\Support\AuditorFixture;

beforeEach(function (): void {
    $this->withoutVite();
});

it('links each engagement document from the agreement page and renders it on a page of its own', function (): void {
    $actor = AuditorFixture::make();
    AuditEngagementFixture::release($actor['staff']);
    $this->actingAs($actor['user']);
    $props = [];
    $this->get(route('auditor.engagement.show'))->assertOk()->assertInertia(function (Assert $page) use (&$props): Assert {
        $props = $page->toArray()['props'];

        return $page->component('auditor/engagement');
    });
    expect($props['links']['documents'])->toBe([
        'master_services' => ['url' => '/auditor/engagement/documents/master_services', 'method' => 'get'],
        'agreed_procedures' => ['url' => '/auditor/engagement/documents/agreed_procedures', 'method' => 'get'],
    ])->and($props['document_html']['master_services'])->toContain('SYNTHETIC ALPHA ONLY.<br>');

    $this->get($props['links']['documents']['agreed_procedures']['url'])->assertOk()
        ->assertHeaderContains('Cache-Control', 'no-store')
        ->assertInertia(fn (Assert $page): Assert => $page->component('auditor/engagement-document')
            ->where('kind', 'agreed_procedures')
            ->where('document.title', 'Synthetic MVP-AUP-1 procedure terms')
            ->where('version', 'synthetic-terms-1')
            ->where('synthetic', true)
            ->where('accepted', false)
            ->where('links.engagement', ['url' => '/auditor/engagement', 'method' => 'get'])
            ->where('document.html', fn (string $html): bool => str_contains($html, 'retain factual findings')));
    $documentProps = [];
    $this->get($props['links']['documents']['master_services']['url'])->assertOk()
        ->assertInertia(function (Assert $page) use (&$documentProps): Assert {
            $documentProps = $page->toArray()['props'];

            return $page;
        });
    /** @var array{component: string, props: array<string, mixed>} $fixture */
    $fixture = json_decode((string) file_get_contents(resource_path('fixtures/ui/auditor-engagement-document.json')), true, flags: JSON_THROW_ON_ERROR);
    expect($fixture['component'])->toBe('auditor/engagement-document')
        ->and(array_keys($fixture['props']))->toEqualCanonicalizing(['kind', 'document', 'version', 'procedure_version', 'synthetic', 'accepted', 'open_jobs', 'links'])
        ->and(array_keys(array_intersect_key($documentProps, $fixture['props'])))->toEqualCanonicalizing(array_keys($fixture['props']))
        ->and(array_keys($fixture['props']['document']))->toEqualCanonicalizing(array_keys($documentProps['document']))
        ->and(array_keys($fixture['props']['links']))->toEqualCanonicalizing(array_keys($documentProps['links']));
    $this->get('/auditor/engagement/documents/unknown')->assertNotFound();
});

it('has no document page while no terms are published', function (): void {
    $actor = AuditorFixture::make();
    $this->actingAs($actor['user']);
    $this->get(route('auditor.engagement.documents.show', ['kind' => 'master_services']))->assertNotFound();
});

it('renders retained Markdown with raw HTML stripped', function (): void {
    $html = PublishedAuditEngagementTerms::html("## Fees\n\n<script>alert(1)</script>\n\n[x](javascript:alert(1)) and **bold**");

    expect($html)->toContain('<h2>Fees</h2>', '<strong>bold</strong>')->not->toContain('<script>', 'javascript:');
});

it('publishes the Audit Partner agreement and agreed procedures once, as real terms', function (): void {
    $actor = AuditorFixture::make();
    AuditEngagementFixture::release($actor['staff']);

    expect(Artisan::call('auditor:publish-engagement-terms', ['actor' => $actor['staff']->id]))->toBe(0)
        ->and(Artisan::output())->toContain('AUDIT_ENGAGEMENT_TERMS_RECORDED', 'version='.PublishedAuditEngagementTerms::VERSION, 'revision=2');
    $release = app(GetAuditEngagementTerms::class)->handle($actor['user']->id, 1)['release'];
    expect($release['version'])->toBe(PublishedAuditEngagementTerms::VERSION)
        ->and($release['synthetic'])->toBeFalse()
        ->and($release['documents']['master_services']['title'])->toBe('Audit Partner Master Services Agreement')
        ->and($release['documents']['master_services']['body'])->toBe(file_get_contents(resource_path('legal/auditor/master-services.md')))
        ->and($release['documents']['agreed_procedures']['body'])->toBe(file_get_contents(resource_path('legal/auditor/agreed-procedures.md')))
        ->and($release['documents']['master_services']['body'])->toContain('40% of the platform fee', 'platform fee is waived', 'registered district', 'ICPAR')
        ->and($release['documents']['agreed_procedures']['body'])->toContain('ISRS 4400', '**Seal.**');

    expect(Artisan::call('auditor:publish-engagement-terms', ['actor' => $actor['staff']->id]))->toBe(0)
        ->and(Artisan::output())->toContain('AUDIT_ENGAGEMENT_TERMS_ALREADY_PUBLISHED');
    $this->assertDatabaseCount('audit_engagement_releases', 2);
});

it('refuses publication without compliance authority', function (): void {
    $actor = AuditorFixture::make();

    expect(Artisan::call('auditor:publish-engagement-terms', ['actor' => $actor['user']->id]))->toBe(1);
    expect(AuditEngagementRelease::query()->count())->toBe(0);
});

it('reports a refused publication without recording terms', function (): void {
    $actor = AuditorFixture::make();

    expect(Artisan::call('auditor:publish-engagement-terms', ['actor' => $actor['staff']->id, '--approval-reference' => ' ']))->toBe(1)
        ->and(Artisan::output())->toContain('AUDIT_ENGAGEMENT_INPUT_INVALID (revision: ');
    expect(AuditEngagementRelease::query()->count())->toBe(0);
});
