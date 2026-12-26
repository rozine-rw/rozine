<?php

declare(strict_types=1);

use App\Application\Identity\ConfigureStaffAccess;
use App\Application\Operations\BrowseLedger;
use App\Application\Operations\Contracts\LedgerJournal;
use App\Models\BusinessProfile;
use App\Models\CommandOperation;
use App\Models\LedgerEntry;
use App\Models\User;
use Illuminate\Support\Str;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\PrimaryReservationFixture;

use function Pest\Laravel\mock;

/*
 * The Admin Ledger's edges: an opened entry whose money flow has no recorded origin, one started
 * by a staff member, and a purchase posting that moved under its Business rather than a provider
 * reference.
 */

beforeEach(function (): void {
    $this->freezeSecond();
    $this->staff = User::factory()->withTwoFactor()->create();
    app(ConfigureStaffAccess::class)->handle($this->staff->id, true, 'Ledger assignment.', (string) Str::uuid(), ['treasury']);

    /**
     * Opens one entry through BrowseLedger with the journal returning a single posting that
     * names the given origin operation.
     *
     * @return array<string, mixed>|null
     */
    $this->opened = function (?string $operationId): ?array {
        $entry = ['id' => '01k00000000000000000000001', 'kind' => 'deposit_credit', 'at' => '2026-10-14T05:00:00+00:00', 'reference' => null,
            'operation_id' => $operationId, 'lines' => []];
        app()->instance(LedgerJournal::class, new
        /** @phpstan-import-type Entry from LedgerJournal */
        class($entry) implements LedgerJournal
        {
            /** @param Entry $entry */
            public function __construct(private array $entry) {}

            public function entries(?string $search, int $limit, ?string $before = null): array
            {
                return ['entries' => [], 'total' => 0, 'next_before' => null, 'newer_before' => null];
            }

            public function latest(int $limit): array
            {
                return [];
            }

            public function entry(string $id): ?array
            {
                return $id === $this->entry['id'] ? $this->entry : null;
            }

            public function creditsByTerms(array $kinds, ?string $from = null, ?string $before = null): array
            {
                return [];
            }

            public function raises(?string $from = null, ?string $before = null): array
            {
                return [];
            }

            public function creditsByMonth(array $kinds, string $zone, int $limit, ?string $from = null, ?string $before = null): array
            {
                return [];
            }

            public function creditsByBusiness(array $kinds, int $limit, ?string $from = null, ?string $before = null): array
            {
                return [];
            }

            public function charges(array $kinds, int $limit, ?string $from = null, ?string $before = null, ?string $after = null): array
            {
                return ['charges' => [], 'total' => 0, 'next' => null];
            }
        });

        return app(BrowseLedger::class)->handle($this->staff->id, null, 50, '01k00000000000000000000001')['entry'];
    };
});

it('opens an entry with no origin when it carries no operation or none is recorded for it', function (): void {
    expect(($this->opened)(null))->toMatchArray(['id' => '01k00000000000000000000001', 'operation_id' => null, 'origin' => null])
        ->and(($this->opened)(strtolower((string) Str::ulid()))['origin'])->toBeNull();
});

it('names a staff-started origin by its staff reference, never by name', function (): void {
    $operation = CommandOperation::factory()->create(['actor_key' => 'staff:'.$this->staff->id, 'actor_user_id' => $this->staff->id]);
    $recorded = CommandOperation::query()->whereKey($operation->id)->sole();

    expect(($this->opened)($operation->id)['origin'])->toBe(['actor' => 'STAFF-'.$this->staff->id, 'at' => $recorded->created_at?->toIso8601String()]);
});

it('gives a purchase posting the Business it moved under as its reference, and finds it by that name', function (): void {
    InvestorWalletFixture::policy(maximum: null);
    $campaign = PrimaryReservationFixture::campaign();
    PrimaryReservationFixture::reserve($campaign, PrimaryReservationFixture::investor(), '3');
    $hold = (string) LedgerEntry::query()->where('kind', 'primary_hold')->sole()->id;
    $business = (string) BusinessProfile::query()->whereKey($campaign->business_id)->sole()->profile['name'];
    $journal = app(LedgerJournal::class);

    expect($journal->entry($hold))->toMatchArray(['id' => $hold, 'kind' => 'primary_hold', 'reference' => $business])
        ->and(array_column($journal->entries(mb_strtolower($business), 50)['entries'], 'reference', 'id'))->toMatchArray([$hold => $business]);
});

it('still counts a spread whose policy version Finance does not know, with no rate', function (): void {
    $amounts = [...array_fill_keys(['platform_fee_revenue', 'deposit_fee_revenue', 'earnings_fee_revenue', 'secondary_fee_revenue', 'withdrawal_fee_revenue',
        'repayment_fee_revenue'], '0'), 'spread_revenue' => '750', 'audit_partner_fee_payable' => '250'];
    $journal = mock(LedgerJournal::class);
    $journal->allows(['creditsByTerms' => [
        ['account' => 'spread_revenue', 'entry_kind' => 'servicing_spread', 'terms' => 'a-later-spread', 'amount' => '750', 'charged_on' => null],
        ['account' => 'audit_partner_fee_payable', 'entry_kind' => 'servicing_spread', 'terms' => 'a-later-spread', 'amount' => '250', 'charged_on' => null]], 'raises' => [],
        'charges' => ['charges' => [['id' => '01k00000000000000000000001', 'entry_kind' => 'servicing_spread',
            'at' => '2026-12-26T05:00:00+00:00', 'payer' => 'Kivu Harvest', 'business' => 'Kivu Harvest', 'charged_on' => null, 'terms' => 'a-later-spread',
            'amounts' => $amounts]], 'total' => 1, 'next' => null]]);
    $ledger = app(BrowseLedger::class);
    $revenue = $ledger->revenue($this->staff->id);

    expect([$revenue['amounts']['spread'], $revenue['amounts']['audit_partner_spread_share'], $revenue['charged']])->toBe(['750', '250', []])
        // The partner's share is still known to be of the whole spread.
        ->and($revenue['unrated'])->toBe(['audit_partner_spread_share' => ['amount' => '250', 'charged_on' => '1000']])
        ->and($ledger->charges($this->staff->id)['charges'][0])->toMatchArray(['stream' => 'spread', 'rate' => null, 'partner_rate' => null,
            'fee' => '1000', 'rozine' => '750', 'partner' => '250']);
});

it('adds raises up by the fee they paid, charges the Audit Partner share on the platform fee alone, and lists those that paid none last', function (): void {
    $line = fn (string $account, string $terms, string $amount, string $chargedOn): array => ['account' => $account, 'entry_kind' => 'disbursement_platform_fee',
        'terms' => $terms, 'amount' => $amount, 'charged_on' => $chargedOn];
    $raise = fn (?string $terms, string $amount, int $count, string $fee, string $partner): array => ['terms' => $terms, 'amount' => $amount, 'count' => $count,
        'fee' => $fee, 'partner' => $partner];
    // 4% and a 1% listing fee and RWF 5,000 on RWF 2,000,000: 80,000 + 20,000 + 5,000, of which 40% of the 80,000 is the Audit Partner's.
    $founders = 'policy-fee-400-4000-l100-a5000';
    mock(LedgerJournal::class)->allows(['creditsByTerms' => [
        $line('platform_fee_revenue', 'brs-2.0-fee-r01', '180000', '10000000'), $line('platform_fee_revenue', 'brs-4.1-fee-r01-r02', '36000', '3000000'),
        $line('platform_fee_revenue', $founders, '73000', '2000000'), $line('audit_partner_fee_payable', 'brs-2.0-fee-r01', '120000', '10000000'),
        $line('audit_partner_fee_payable', 'brs-4.1-fee-r01-r02', '24000', '3000000'), $line('audit_partner_fee_payable', $founders, '32000', '2000000')],
        'raises' => [$raise(null, '1000000', 1, '0', '0'), $raise('brs-2.0-fee-r01', '5000000', 2, '300000', '120000'), $raise('brs-4.1-fee-r01-r02', '1000000', 1, '20000', '8000'),
            $raise('brs-4.1-fee-r01-r02', '2000000', 1, '40000', '16000'), $raise('cma-sandbox-fee-waived', '4000000', 1, '0', '0'), $raise($founders, '2000000', 1, '105000', '32000')]]);
    $revenue = app(BrowseLedger::class)->revenue($this->staff->id);

    expect(array_column($revenue['charged']['platform_fee'], 'charged_on', 'value'))->toBe(['3%' => '10000000', '2%' => '3000000', '4%' => '2000000'])
        ->and($revenue['charged']['audit_partner_share'])->toBe([['unit' => 'percent', 'value' => '40%', 'listing_fee' => null, 'application_fee' => null,
            'amount' => '176000', 'charged_on' => '440000']])
        ->and(array_map(fn (array $row): array => [$row['rate']['value'] ?? $row['no_fee'], $row['partner_rate'], $row['count'], $row['raised'], $row['fee'], $row['rozine'], $row['partner']],
            $revenue['raises']))->toBe([['3%', '40%', 2, '10000000', '300000', '180000', '120000'], ['2%', '40%', 2, '3000000', '60000', '36000', '24000'],
                ['4%', '40%', 1, '2000000', '105000', '73000', '32000'], ['before_fees', null, 1, '1000000', '0', '0', '0'],
                ['switched_off', null, 1, '4000000', '0', '0', '0']]);
});

it('keeps the amount an older repayment fee was charged on beside the rated ones, with no rate worked out for it', function (): void {
    $line = fn (?string $terms, string $amount, ?string $chargedOn): array => ['account' => 'repayment_fee_revenue', 'entry_kind' => 'business_repayment_debit',
        'terms' => $terms, 'amount' => $amount, 'charged_on' => $chargedOn];
    $none = array_fill_keys(['platform_fee_revenue', 'spread_revenue', 'deposit_fee_revenue', 'earnings_fee_revenue', 'secondary_fee_revenue', 'withdrawal_fee_revenue',
        'audit_partner_fee_payable'], '0');
    $charge = fn (string $id, ?string $terms, string $amount, ?string $chargedOn): array => ['id' => $id, 'entry_kind' => 'business_repayment_debit',
        'at' => '2026-12-26T05:00:00+00:00', 'payer' => 'Kivu Harvest', 'business' => 'Kivu Harvest', 'charged_on' => $chargedOn, 'terms' => $terms,
        'amounts' => [...$none, 'repayment_fee_revenue' => $amount]];
    // The last of the francs came from an entry that records neither a rate nor an amount.
    mock(LedgerJournal::class)->allows(['raises' => [], 'creditsByTerms' => [$line('100', '33', '3333'), $line(null, '100', '10000'), $line(null, '7', null)],
        'charges' => ['charges' => [$charge('01k00000000000000000000003', '100', '33', '3333'), $charge('01k00000000000000000000002', null, '100', '10000'),
            $charge('01k00000000000000000000001', null, '7', null)], 'total' => 3, 'next' => null]]);
    $ledger = app(BrowseLedger::class);
    $revenue = $ledger->revenue($this->staff->id);
    $charges = $ledger->charges($this->staff->id)['charges'];

    expect($revenue['amounts']['repayment_fee'])->toBe('140')
        ->and($revenue['charged']['repayment_fee'])->toBe([['unit' => 'percent', 'value' => '1%', 'listing_fee' => null, 'application_fee' => null, 'amount' => '33', 'charged_on' => '3333']])
        ->and($revenue['unrated'])->toBe(['repayment_fee' => ['amount' => '100', 'charged_on' => '10000']])
        ->and(array_sum(array_column($charges, 'charged_on')))->toBe(13333)->and(array_column($charges, 'rate'))->toBe([
            ['unit' => 'percent', 'value' => '1%', 'listing_fee' => null, 'application_fee' => null], null, null]);
});
