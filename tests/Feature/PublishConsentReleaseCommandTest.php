<?php

declare(strict_types=1);

use App\Application\Identity\Contracts\ConsentCatalog;
use App\Application\Identity\RecordConsentRelease;
use App\Console\Commands\PublishConsentReleaseCommand;
use App\Domain\Operations\CommandRejection;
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

it('publishes over a real release whose documents are an older version', function (): void {
    $staff = ConsentFixture::staff();
    app(RecordConsentRelease::class)->handle($staff->id, 0, 'active', ConsentFixture::documents('terms-2026-01-01'),
        ConsentFixture::disclosures(), false, 'fixture:not-legal-approval', 'Older real release.', (string) Str::uuid());

    expect(Artisan::call('consent:publish-release', ['actor' => $staff->id]))->toBe(0)
        ->and(Artisan::output())->toContain('CONSENT_RELEASE_RECORDED', 'revision=2');
});

it('retries once on a version conflict thrown by the catalog, then reports a refusal it cannot resolve', function (): void {
    $catalog = new class implements ConsentCatalog
    {
        /** @var list<int> */
        public array $revisions = [];

        public function record(int $actorId, int $expectedRevision, string $status, array $documents, array $disclosures, bool $synthetic, string $approvalReference, string $reason, string $requestId): array
        {
            $this->revisions[] = $expectedRevision;
            if (count($this->revisions) === 1) {
                throw new CommandRejection('VERSION_CONFLICT', revision: 4);
            }

            return ['status' => 'rejected', 'code' => 'CONSENT_RELEASE_REFUSED', 'revision' => null];
        }

        public function withCurrent(Closure $operation): mixed
        {
            return $operation(null);
        }
    };
    app()->instance(ConsentCatalog::class, $catalog);

    expect(Artisan::call('consent:publish-release', ['actor' => 1]))->toBe(1)
        ->and(Artisan::output())->toContain('CONSENT_RELEASE_REFUSED (revision: unavailable)')
        ->and($catalog->revisions)->toBe([0, 4]);
});

it('refuses a legal page without a version line', function (): void {
    expect(fn () => PublishConsentReleaseCommand::document('../../README'))
        ->toThrow(RuntimeException::class, 'CONSENT_DOCUMENT_VERSION_MISSING');
});
