<?php

declare(strict_types=1);

use App\Application\Identity\Contracts\ConsentCatalog;
use App\Application\Identity\RecordConsentRelease;
use App\Console\Commands\PublishConsentReleaseCommand;
use App\Models\ConsentRelease;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Str;
use Tests\Support\ConsentFixture;

it('replaces a seeded test release with the real Terms, Privacy Notice and raise risk disclosures, once (QA #1026)', function (): void {
    $staff = ConsentFixture::staff();
    ConsentFixture::record($staff);

    expect(Artisan::call('consent:publish-release', ['actor' => $staff->id]))->toBe(0)
        ->and(Artisan::output())->toContain('CONSENT_RELEASE_RECORDED', 'revision=2');
    $release = app(ConsentCatalog::class)->withCurrent(fn (?array $current): ?array => $current);
    $documents = array_column($release['documents'], null, 'kind');
    expect($release['synthetic'])->toBeFalse()
        ->and($documents['terms']['version'])->toBe('terms-2026-11-30')
        ->and($documents['terms']['body'])->toBe(file_get_contents(resource_path('legal/terms.md')))
        ->and($documents['terms']['summary'][0]['heading'])->toBe('The short version')
        ->and($documents['privacy']['body'])->toBe(file_get_contents(resource_path('legal/privacy.md')))
        ->and(array_column($release['disclosures'], 'text', 'key'))->toEqualCanonicalizing(PublishConsentReleaseCommand::DISCLOSURES)
        ->and(implode(' ', array_column($release['disclosures'], 'text')))->not->toContain('Synthetic', 'isolated');

    expect(Artisan::call('consent:publish-release', ['actor' => $staff->id]))->toBe(0)
        ->and(Artisan::output())->toContain('CONSENT_RELEASE_ALREADY_PUBLISHED');
    expect(ConsentRelease::query()->count())->toBe(2);
});

it('publishes after a withdrawn release, which is no longer current', function (): void {
    $staff = ConsentFixture::staff();
    ConsentFixture::record($staff);
    app(RecordConsentRelease::class)->handle($staff->id, 1, 'withdrawn', [], [], true, 'fixture:not-legal-approval', 'Withdraw the fixture.', (string) Str::uuid());

    expect(Artisan::call('consent:publish-release', ['actor' => $staff->id]))->toBe(0)
        ->and(Artisan::output())->toContain('CONSENT_RELEASE_RECORDED', 'revision=3');
});

it('refuses publication without compliance authority', function (): void {
    $staff = ConsentFixture::staff('analyst');

    expect(Artisan::call('consent:publish-release', ['actor' => $staff->id]))->toBe(1);
    expect(ConsentRelease::query()->count())->toBe(0);
});
