<?php

declare(strict_types=1);

use App\Application\Auditor\PublishedAuditEngagementTerms;
use App\Application\Identity\PublishLegalTexts;
use App\Models\AuditEngagementRelease;
use App\Models\ConsentRelease;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\ConsentFixture;

/*
 * App Control's Legal texts card (Erastus, 16 Dec 2026: "I need steps that are reproducible in any
 * environment"). A deploy ships new legal texts; compliance publishes them here with a reason
 * recorded with their name, the same click on staging and production, instead of a terminal command.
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
    $this->publish = fn (User $staff, string $text, string $reason = 'Wording approved by both founders on 16 Dec 2026.') => $this->actingAs($staff)
        ->post(route('staff.legal-texts.publish'), ['text' => $text, 'reason' => $reason]);
});

it('shows compliance the texts this release carries, publishes the consent release with their name and reason, then reports it up to date', function (): void {
    $staff = ConsentFixture::staff();
    ConsentFixture::record($staff);
    $terms = PublishLegalTexts::document('terms')['version'];
    $privacy = PublishLegalTexts::document('privacy')['version'];

    $board = ($this->board)($staff);
    expect($board['action'])->toBe(['url' => '/admin/app-control/legal-texts', 'method' => 'post'])
        ->and($board['texts'][0])->toMatchArray(['key' => 'consent', 'pending' => true,
            'repository' => [['kind' => 'terms', 'version' => $terms], ['kind' => 'privacy', 'version' => $privacy],
                ['kind' => 'disclosures', 'version' => PublishLegalTexts::DISCLOSURES_VERSION]],
            'live' => []]);

    ($this->publish)($staff, 'consent')->assertRedirect(route('staff.sections.show', ['section' => 'app-control', 'tab' => 'legal']))
        ->assertSessionHasNoErrors()->assertInertiaFlash('toast.message', 'Published. Users are asked to accept the new version from now on.');

    $release = ConsentRelease::query()->orderByDesc('revision')->firstOrFail();
    expect(array_column($release->disclosures, 'text', 'key')['raise-platform-fee'])
        ->toContain('If the fee is waived, you receive the full amount raised.')
        ->and($release->actor_user_id)->toBe($staff->id)
        ->and($release->approval_reference)->toBe('app-control')
        ->and($release->reason)->toBe('Wording approved by both founders on 16 Dec 2026.')
        ->and($release->synthetic)->toBeFalse();
    expect(($this->board)($staff)['texts'][0])->toMatchArray(['pending' => false,
        'live' => [['kind' => 'terms', 'version' => $terms], ['kind' => 'privacy', 'version' => $privacy],
            ['kind' => 'disclosures', 'version' => PublishLegalTexts::DISCLOSURES_VERSION]]]);

    ($this->publish)($staff, 'consent')->assertSessionHasNoErrors()
        ->assertInertiaFlash('toast.message', 'This version is already live. Nothing changed.');
    expect(ConsentRelease::query()->count())->toBe(2);
});

it('publishes the Audit Partner engagement terms once and shows the live version', function (): void {
    $staff = ConsentFixture::staff();

    expect(($this->board)($staff)['texts'][1])->toMatchArray(['key' => 'auditor_terms', 'pending' => true,
        'repository' => [['kind' => 'engagement_terms', 'version' => PublishedAuditEngagementTerms::VERSION]], 'live' => []]);

    ($this->publish)($staff, 'auditor_terms')->assertSessionHasNoErrors();
    ($this->publish)($staff, 'auditor_terms')->assertSessionHasNoErrors()
        ->assertInertiaFlash('toast.message', 'This version is already live. Nothing changed.');

    expect(AuditEngagementRelease::query()->where('version', PublishedAuditEngagementTerms::VERSION)->count())->toBe(1)
        ->and(($this->board)($staff)['texts'][1])->toMatchArray(['pending' => false,
            'live' => [['kind' => 'engagement_terms', 'version' => PublishedAuditEngagementTerms::VERSION]]]);
});

it('hides the card from staff who cannot publish and refuses their publish on the reason field', function (): void {
    $analyst = ConsentFixture::staff('analyst');

    expect(($this->board)($analyst))->toBeNull();
    ($this->publish)($analyst, 'consent')
        ->assertSessionHasErrors(['reason' => 'Your account cannot publish legal texts. Compliance or a founder can.']);
    expect(ConsentRelease::query()->count())->toBe(0);
});

it('needs a reason and a known set of texts', function (): void {
    $staff = ConsentFixture::staff();

    ($this->publish)($staff, 'consent', '')->assertSessionHasErrors(['reason' => 'Write the reason. It is recorded with your name.']);
    ($this->publish)($staff, 'disclaimers')->assertSessionHasErrors('text');
    expect(ConsentRelease::query()->count())->toBe(0);
});
