<?php

declare(strict_types=1);

use App\Models\BusinessCampaign;
use App\Models\BusinessExposureReservation;
use App\Models\Disbursement;
use App\Models\PrimaryHolding;
use App\Models\PrimaryReservationRecord;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\PrimaryIssuanceFixture;
use Tests\Support\PrimaryReservationFixture;

/** The founders' unit price in force, as both founders' approval would leave it. */
function raiseUnitPrice(int $price): void
{
    DB::table('policy_settings')->upsert([['key' => 'unit_price', 'value' => $price, 'revision' => 2, 'updated_at' => now()]], ['key'], ['value', 'revision']);
}

it('sells a raise quoted at another unit price in units of that price, from its quote to every holding and its payout', function (): void {
    raiseUnitPrice(10000);
    ['campaign' => $funded] = PrimaryIssuanceFixture::close(now()->toIso8601String(), units: ['540', '540']);

    $campaign = BusinessCampaign::query()->whereKey($funded->campaignId)->sole();
    $quote = $campaign->payload['quote'];
    expect($campaign->unit_price)->toBe('10000')->and($campaign->principal)->toBe('10800000')
        ->and($quote['unit_price'])->toBe(['currency' => 'RWF', 'amount' => '10000'])->and($quote['units'])->toBe('1080')
        ->and(BusinessExposureReservation::query()->whereKey($campaign->exposure_reservation_id)->value('unit_price'))->toBe('10000');
    $reservations = PrimaryReservationRecord::query()->where('business_campaign_id', $campaign->id)->orderBy('id')->get();
    expect($reservations->pluck('unit_price')->all())->toBe(['10000', '10000'])
        ->and($reservations->pluck('principal')->all())->toBe(['5400000', '5400000'])
        ->and($reservations->pluck('units')->all())->toBe([540, 540]);
    $holdings = PrimaryHolding::query()->where('business_campaign_id', $campaign->id)->get();
    expect($holdings)->toHaveCount(2)
        ->and($holdings->pluck('unit_price')->unique()->all())->toBe(['10000'])
        ->and($holdings->pluck('principal')->unique()->all())->toBe(['5400000'])
        ->and(Disbursement::query()->where('business_campaign_id', $campaign->id)->value('unit_price'))->toBe('10000');
});

it('keeps an issued raise at its own unit price after the founders change it', function (): void {
    ['campaign' => $funded] = PrimaryIssuanceFixture::close(now()->toIso8601String());
    raiseUnitPrice(10000);
    expect(BusinessCampaign::query()->whereKey($funded->campaignId)->value('unit_price'))->toBe('5000')
        ->and(PrimaryHolding::query()->where('business_campaign_id', $funded->campaignId)->pluck('unit_price')->unique()->all())->toBe(['5000'])
        ->and(Disbursement::query()->where('business_campaign_id', $funded->campaignId)->value('unit_price'))->toBe('5000');
});

it('keeps a raise quoted before a change at its own unit price, and refuses any row priced differently from its raise', function (): void {
    // Quoted at RWF 5,000; the founders change the price before the raise is released, opened and bought into.
    $campaign = PrimaryReservationFixture::campaign(beforeRelease: fn () => raiseUnitPrice(10000));
    InvestorWalletFixture::policy(maximum: null);
    $investor = PrimaryReservationFixture::investor();
    $reserved = PrimaryReservationFixture::reserve($campaign, $investor, '200');
    $reservation = PrimaryReservationRecord::query()->whereKey($reserved['data']['reservation_id'])->sole();
    expect($campaign->unit_price)->toBe('5000')->and($campaign->payload['quote']['unit_price']['amount'])->toBe('5000')
        ->and(BusinessExposureReservation::query()->whereKey($campaign->exposure_reservation_id)->value('unit_price'))->toBe('5000')
        ->and($reservation->unit_price)->toBe('5000')->and($reservation->principal)->toBe('1000000');

    // Every unit-priced row is keyed to its raise's unit price, and its amount is whole units of it.
    $definitions = collect(DB::select("SELECT conname, pg_get_constraintdef(oid) AS definition FROM pg_constraint
        WHERE conname IN ('primary_reservation_unit_price', 'primary_reservation_amount', 'primary_holding_unit_price', 'primary_holding_facts',
            'disbursement_facts', 'campaign_exposure_unit_price', 'campaign_principal_grid')"))->pluck('definition', 'conname');
    expect($definitions['primary_reservation_unit_price'])->toBe('FOREIGN KEY (business_campaign_id, unit_price) REFERENCES business_campaigns(id, unit_price) ON DELETE RESTRICT')
        ->and($definitions['primary_holding_unit_price'])->toBe('FOREIGN KEY (primary_reservation_id, unit_price) REFERENCES primary_reservations(id, unit_price) ON DELETE RESTRICT')
        ->and($definitions['campaign_exposure_unit_price'])
        ->toBe('FOREIGN KEY (exposure_reservation_id, unit_price) REFERENCES business_exposure_reservations(id, unit_price) ON DELETE RESTRICT')
        ->and($definitions['primary_reservation_amount'])->toContain('(principal = ((units)::numeric * unit_price))')
        ->and($definitions['primary_holding_facts'])->toContain('(principal = ((units)::numeric * unit_price))')
        ->and($definitions['disbursement_facts'])->toContain('((amount % unit_price) = (0)::numeric)')
        ->and($definitions['campaign_principal_grid'])->toContain('(mod(principal, unit_price) = (0)::numeric)');
});

it('refuses a unit price the raise is not a whole number of, or one past 20,000 units of the raise', function (): void {
    ['campaign' => $funded] = PrimaryIssuanceFixture::close(now()->toIso8601String());
    $exposure = BusinessExposureReservation::query()->whereKey(BusinessCampaign::query()->whereKey($funded->campaignId)->value('exposure_reservation_id'))->sole();
    $copy = fn (array $changes): bool => DB::table('business_exposure_reservations')->insert([...collect($exposure->getAttributes())
        ->except(['id', 'business_application_submission_id', 'business_application_id'])->all(), 'id' => strtolower((string) Str::ulid()),
        'business_application_id' => strtolower((string) Str::ulid()), 'business_application_submission_id' => strtolower((string) Str::ulid()), ...$changes]);

    expect(fn () => DB::transaction(fn () => $copy(['principal' => '10805000', 'unit_price' => 10000])))->toThrow(QueryException::class, 'exposure_principal_grid')
        ->and(fn () => DB::transaction(fn () => $copy(['principal' => '30000000', 'unit_price' => 1000])))->toThrow(QueryException::class, 'exposure_principal_grid')
        ->and(fn () => DB::transaction(fn () => $copy(['principal' => '10800000', 'unit_price' => 1500])))->toThrow(QueryException::class, 'exposure_principal_grid');
});

it('refuses a payout off the unit price grid even with no raise to key it to, and a rollback that would lose any price other than RWF 5,000', function (): void {
    ['campaign' => $funded] = PrimaryIssuanceFixture::close(now()->toIso8601String());
    $disbursement = Disbursement::query()->where('business_campaign_id', $funded->campaignId)->sole();
    // A synthetic source pays a raise kept elsewhere, so its payout has no campaign row to key its price to.
    $orphan = fn (array $changes): bool => DB::table('disbursements')->insert([...collect($disbursement->getAttributes())->except(['id'])->all(),
        'id' => strtolower((string) Str::ulid()), 'business_campaign_id' => strtolower((string) Str::ulid()),
        'exposure_reservation_id' => strtolower((string) Str::ulid()), ...$changes]);
    expect($disbursement->amount)->toBe('10800000');
    foreach ([['unit_price' => 1500], ['unit_price' => 500], ['unit_price' => 200000], ['unit_price' => 1000, 'amount' => '20001000']] as $changes) {
        expect(fn () => DB::transaction(fn () => $orphan($changes)))->toThrow(QueryException::class, 'disbursement_facts');
    }
    $migration = require database_path('migrations/2026_12_24_090100_keep_each_payout_unit_price.php');
    expect(DB::transaction(fn () => $orphan(['unit_price' => 10000])))->toBeTrue()
        ->and(fn () => $migration->down())->toThrow(QueryException::class, 'rollback is refused')
        ->and(DB::scalar("SELECT count(*) FROM information_schema.columns WHERE table_name = 'disbursements' AND column_name = 'unit_price'"))->toBe(1);
});
