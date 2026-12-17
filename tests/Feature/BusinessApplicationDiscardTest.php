<?php

declare(strict_types=1);

use App\Application\Business\SaveBusinessApplication;
use App\Models\BusinessApplication;
use App\Models\BusinessApplicationVersion;
use Carbon\CarbonImmutable;
use Illuminate\Database\QueryException;
use Illuminate\Support\Str;
use Tests\Support\BusinessApplicationFixture as DraftFixture;
use Tests\Support\BusinessQuoteFixture as QuoteFixture;
use Tests\Support\ConsentFixture;

beforeEach(function (): void {
    $this->travelTo(CarbonImmutable::parse('2026-09-25T03:00:00Z'));
    $this->withoutVite();
});

/** @return array{identity_context_revision: int, expected_revision: int, request_id: string} */
function discardEnvelope(int $revision): array
{
    return ['identity_context_revision' => 1, 'expected_revision' => $revision, 'request_id' => (string) Str::uuid()];
}

it('lets a business discard an open draft, keeps it as history and frees the slot for a new application (QA #1152)', function (): void {
    $fixture = DraftFixture::make();
    $user = $fixture['authority']['users'][0];
    $business = $fixture['business']->id;
    $path = "/business/{$business}/applications/{$fixture['application']->id}";

    $this->actingAs($user)->delete($path, discardEnvelope(1))->assertRedirect("/business/{$business}")->assertSessionHasNoErrors();

    $discarded = $fixture['application']->fresh();
    expect($discarded->status)->toBe('discarded')->and($discarded->revision)->toBe(2)
        ->and(BusinessApplicationVersion::query()->where('business_application_id', $discarded->id)->orderBy('revision')->pluck('revision')->all())->toBe([1, 2]);
    $this->actingAs($user)->get($path)->assertNotFound();
    $this->actingAs($user)->delete($path, discardEnvelope(2))->assertSessionHasErrors(['application' => 'This application is no longer open.']);

    // Home offers Apply again, and Apply starts a new draft rather than resuming the discarded one.
    $created = $this->actingAs($user)->postJson("/business/{$business}/applications", [...discardEnvelope(0)])->assertOk()->json();
    expect($created['code'])->toBe('APPLICATION_CREATED')
        ->and(BusinessApplication::query()->where('business_id', $business)->where('status', 'draft')->value('id'))->not->toBe($discarded->id);

    // A discarded draft never changes again.
    expect(fn () => BusinessApplication::query()->whereKey($discarded->id)->update(['status' => 'draft']))->toThrow(QueryException::class);
});

it('refuses to discard a draft another save moved on, leaving it open', function (): void {
    $fixture = DraftFixture::make();
    DraftFixture::save($fixture);
    $user = $fixture['authority']['users'][0];

    $this->actingAs($user)->from("/business/{$fixture['business']->id}/applications/{$fixture['application']->id}")
        ->delete("/business/{$fixture['business']->id}/applications/{$fixture['application']->id}", discardEnvelope(1))
        ->assertSessionHasErrors(['application' => 'This application changed since you opened it. Reload the page and try again.']);

    expect($fixture['application']->fresh()->status)->toBe('draft');
});

it('never discards a submitted application', function (): void {
    $fixture = QuoteFixture::make();
    ConsentFixture::record($fixture['audit']['staff']);
    QuoteFixture::evaluate($fixture);
    $owner = $fixture['audit']['authority']['users'][0];
    app(SaveBusinessApplication::class)->handle($owner->id, 1, $fixture['audit']['business'], $fixture['application']->id,
        3, DraftFixture::fields('12000000'), 'review', (string) Str::uuid());
    expect(QuoteFixture::submit($fixture, QuoteFixture::acceptance($fixture))['code'])->toBe('APPLICATION_SUBMITTED');
    $submitted = $fixture['application']->fresh();

    $this->actingAs($owner)->delete("/business/{$fixture['audit']['business']}/applications/{$submitted->id}", discardEnvelope($submitted->revision))
        ->assertSessionHasErrors(['application' => 'This application was submitted, so it can no longer be discarded.']);

    expect($submitted->fresh()->status)->toBe('submitted');
});
