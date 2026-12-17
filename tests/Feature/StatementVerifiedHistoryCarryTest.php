<?php

declare(strict_types=1);

use App\Application\Business\Contracts\BusinessApplicationStore;
use App\Application\Evidence\Contracts\StatementStore;
use App\Application\Evidence\GetStatementEvidence;
use App\Application\Evidence\IngestStatement;
use App\Application\Evidence\RecordStatementTranscription;
use App\Models\StatementOriginal;
use Carbon\CarbonImmutable;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\BusinessQuoteFixture;
use Tests\Support\StatementFixture;

use function Pest\Laravel\actingAs;

beforeEach(function (): void {
    $this->travelTo(CarbonImmutable::parse('2026-09-25T03:00:00Z'));
});

/**
 * Uploads one more month and saves the transcription again. A transcription holds at most 36 months, so the
 * oldest month (Sep 2023) drops out: Oct 2023 to Aug 2026 restated as before, the named month's costs changed
 * when given, plus the new month.
 *
 * @param  array<string, mixed>  $fixture
 */
function addStatementMonth(array $fixture, string $month, ?string $changed = null): string
{
    $owner = $fixture['audit']['authority']['users'][0];
    $business = $fixture['audit']['business'];
    $original = (string) StatementOriginal::query()->orderBy('evidence_revision')->value('id');
    $csv = "date,reference,amount\n{$month}-05,sales,4092000\n{$month}-05,costs,-1000000\n";
    $revision = app(GetStatementEvidence::class)->handle($owner->id, 1, $business)['revision'];
    $ingested = app(IngestStatement::class)->handle($owner->id, 1, $business, $revision, 'next-month.csv', $csv, (string) Str::uuid());
    expect($ingested['status'])->toBe('completed');
    $source = (string) $ingested['data']['document_id'];
    $first = CarbonImmutable::parse('2023-09-01');
    $months = $statements = [];
    $balance = 0;
    for ($index = 0; $index <= 36; $index++) {
        $date = $first->addMonths($index);
        $label = $date->format('Y-m');
        $from = $index === 36 ? $source : $original;
        $costs = $label === $changed ? '-1500000' : '-1000000';
        $closing = $balance + 4092000 + (int) $costs;
        $months[] = $label;
        $statements[] = ['rail_id' => 'bank-a', 'month' => $label, 'opening_balance' => (string) $balance,
            'closing_balance' => (string) $closing, 'source_ids' => [$from], 'transactions' => [
                StatementFixture::transaction('sales', '4092000', 'operating_inflow', $date->format('Y-m-d'), $from),
                StatementFixture::transaction('costs', $costs, 'operating_outflow', $date->format('Y-m-d'), $from),
            ]];
        $balance = $closing;
    }
    // The oldest month leaves the 36-month transcription; its closing balance still opens the next one.
    array_shift($months);
    array_shift($statements);
    expect($months)->toHaveCount(36)->and($months[35])->toBe($month);
    $saved = app(RecordStatementTranscription::class)->handle($owner->id, 1, $business, $revision + 1,
        [['id' => 'bank-a', 'active_from' => '2023-09', 'active_until' => null]], $months, $statements,
        StatementFixture::reviewed($owner->id, $business), (string) Str::uuid());
    expect($saved)->toMatchArray(['status' => 'completed']);

    return $source;
}

it('keeps the verified months that still hold after the Business adds a newer month, which alone awaits review', function (): void {
    $fixture = BusinessQuoteFixture::make();
    $owner = $fixture['audit']['authority']['users'][0];
    $business = $fixture['audit']['business'];
    $before = app(BusinessApplicationStore::class)->page($owner->id, 1, $business, $fixture['application']->id)['evidence'];
    $verifiedSources = $before['verified']['documents'];
    expect($before['requirement']['months_verified'])->toBe(36)->and($before['verified']['statements'])->toBeTrue()->and($verifiedSources)->toHaveCount(1);

    $this->travelTo(CarbonImmutable::parse('2026-10-05T03:00:00Z'));
    $added = addStatementMonth($fixture, '2026-09');
    $verification = app(StatementStore::class)->verification($owner->id, 1, $business, null);
    expect($verification['current'])->toBeFalse()->and($verification['standing'])->toHaveCount(35)
        ->and($verification['standing_documents'])->toBe($verifiedSources);
    $after = app(BusinessApplicationStore::class)->page($owner->id, 1, $business, $fixture['application']->id)['evidence'];
    // Sep 2023 left the transcription, so 35 verified months still count (Oct 2023 to Aug 2026) and the Business is told which months are missing.
    expect($after['requirement']['months_verified'])->toBe(35)
        ->and($after['period']['from_month'])->toBe('2023-10')
        ->and($after['period']['through_month'])->toBe('2026-08')
        ->and($after['verified']['statements'])->toBeFalse()
        ->and($after['verified']['documents'])->toBe($verifiedSources)->not->toContain($added)
        ->and($after['eligibility']['code'])->toBe('VERIFIED_HISTORY_INSUFFICIENT');

    // The statements page shows the same without an open application (QA #1157 retest).
    $this->withoutVite();
    actingAs($owner)->get("/business/{$business}/statements/transcription")->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('business/statement-transcription')
            ->where('verified', ['months' => 35, 'first_month' => '2023-10', 'last_month' => '2026-08', 'current' => false, 'documents' => $verifiedSources]));
});

it('stops counting a verified month whose figures the Business changed', function (): void {
    $fixture = BusinessQuoteFixture::make();
    $owner = $fixture['audit']['authority']['users'][0];
    $this->travelTo(CarbonImmutable::parse('2026-10-05T03:00:00Z'));
    addStatementMonth($fixture, '2026-09', changed: '2026-08');
    $verification = app(StatementStore::class)->verification($owner->id, 1, $fixture['audit']['business'], null);
    expect($verification['standing'])->toHaveCount(34)->and(array_column($verification['standing'], 'month'))->not->toContain('2026-08')
        // The file backing the revised month no longer reads as verified, though its other months still count.
        ->and($verification['standing_documents'])->toBe([]);
});
