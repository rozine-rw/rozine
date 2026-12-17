<?php

declare(strict_types=1);

use App\Application\Business\Contracts\BusinessApplicationStore;
use App\Application\Evidence\Contracts\StatementStore;
use App\Application\Evidence\IngestStatement;
use App\Application\Evidence\RecordStatementTranscription;
use App\Models\StatementTranscription;
use Carbon\CarbonImmutable;
use Illuminate\Support\Str;
use Tests\Support\BusinessQuoteFixture;
use Tests\Support\StatementFixture;

beforeEach(function (): void {
    $this->travelTo(CarbonImmutable::parse('2026-09-25T03:00:00Z'));
});

/**
 * Uploads one more month and saves the transcription again with every earlier month restated, and the
 * given month's figures changed when named.
 *
 * @param  array<string, mixed>  $fixture
 */
function addStatementMonth(array $fixture, string $month, ?string $changed = null): string
{
    $owner = $fixture['audit']['authority']['users'][0];
    $business = $fixture['audit']['business'];
    $csv = "date,reference,amount\n{$month}-05,sales,4092000\n{$month}-05,costs,-1000000\n";
    $source = app(IngestStatement::class)->handle($owner->id, 1, $business, 2, 'next-month.csv', $csv, (string) Str::uuid())['data']['document_id'];
    $payload = StatementTranscription::query()->orderByDesc('evidence_revision')->firstOrFail()->payload;
    $statements = array_map(function (array $statement) use ($changed): array {
        if ($statement['month'] !== $changed) {
            return $statement;
        }
        $statement['transactions'][1]['amount'] = '-1500000';
        $statement['closing_balance'] = (string) ((int) $statement['closing_balance'] - 500000);

        return $statement;
    }, $payload['statements']);
    $last = $statements[count($statements) - 1];
    $statements[] = ['rail_id' => 'bank-a', 'month' => $month, 'opening_balance' => $last['closing_balance'],
        'closing_balance' => (string) ((int) $last['closing_balance'] + 3092000), 'source_ids' => [$source], 'transactions' => [
            StatementFixture::transaction('sales', '4092000', 'operating_inflow', $month.'-05', $source),
            StatementFixture::transaction('costs', '-1000000', 'operating_outflow', $month.'-05', $source),
        ]];
    $saved = app(RecordStatementTranscription::class)->handle($owner->id, 1, $business, 3, $payload['rails'], [...$payload['months'], $month],
        $statements, StatementFixture::reviewed($owner->id, $business), (string) Str::uuid());
    expect($saved['status'])->toBe('completed');

    return $source;
}

it('keeps verified months counting after the Business adds a newer month, which alone awaits review', function (): void {
    $fixture = BusinessQuoteFixture::make();
    $owner = $fixture['audit']['authority']['users'][0];
    $business = $fixture['audit']['business'];
    $before = app(BusinessApplicationStore::class)->page($owner->id, 1, $business, $fixture['application']->id)['evidence'];
    $verifiedSources = $before['verified']['documents'];
    expect($before['requirement']['months_verified'])->toBe(36)->and($before['verified']['statements'])->toBeTrue()->and($verifiedSources)->toHaveCount(1);

    $this->travelTo(CarbonImmutable::parse('2026-10-05T03:00:00Z'));
    $added = addStatementMonth($fixture, '2026-09');
    $verification = app(StatementStore::class)->verification($owner->id, 1, $business, null);
    expect($verification['current'])->toBeFalse()->and($verification['standing'])->toHaveCount(36);
    $after = app(BusinessApplicationStore::class)->page($owner->id, 1, $business, $fixture['application']->id)['evidence'];
    expect($after['requirement']['months_verified'])->toBe(36)
        ->and($after['period']['through_month'])->toBe('2026-08')
        ->and($after['verified']['statements'])->toBeFalse()
        ->and($after['verified']['documents'])->toBe($verifiedSources)->not->toContain($added)
        ->and($after['eligibility']['code'])->toBe('STATEMENT_REVIEW_PENDING');
});

it('stops counting a verified month whose figures the Business changed', function (): void {
    $fixture = BusinessQuoteFixture::make();
    $owner = $fixture['audit']['authority']['users'][0];
    addStatementMonth($fixture, '2026-09', changed: '2026-08');
    $standing = app(StatementStore::class)->verification($owner->id, 1, $fixture['audit']['business'], null)['standing'];
    expect($standing)->toHaveCount(35)->and(array_column($standing, 'month'))->not->toContain('2026-08');
});
