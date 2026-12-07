<?php

declare(strict_types=1);

use App\Application\Business\Contracts\BusinessCampaignStore;
use App\Application\Business\Contracts\PrimaryCampaignSource;
use App\Application\Business\Contracts\RepeatRaiseHistory;
use App\Application\Primary\Contracts\CampaignFundingEvidence;
use App\Application\Primary\Contracts\PrimaryCheckout;
use App\Application\Primary\Contracts\PrimaryReservations;
use App\Domain\Operations\CommandRejection;
use App\Models\BusinessCampaign;
use App\Models\BusinessCampaignClosure;
use App\Models\LedgerEntry;
use App\Models\PartyNotice;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Testing\PendingCommand;
use Tests\Support\PrimaryHoldingFixture;
use Tests\Support\PrimaryReservationFixture;
use Tests\TestCase;

function cancelMissedFinal(TestCase $test): PendingCommand
{
    $pending = $test->artisan('raises:cancel-missed-final');
    if (! $pending instanceof PendingCommand) {
        throw new LogicException('Interactive command testing must be enabled.');
    }

    return $pending;
}

/**
 * BRS v4.1 REP-R03 / REP-R06: a repeat raise opened in the current note's final month is cancelled at
 * once, and every investor refunded in full, when that note's final instalment is not paid on its due date.
 */
/** @param list<array{campaign_id: string, due_dates: list<string>, paid_on: array<int, string>}> $notes */
function repeatHistory(array &$notes): void
{
    app()->instance(RepeatRaiseHistory::class, Mockery::mock(RepeatRaiseHistory::class, function ($history) use (&$notes): void {
        $history->shouldReceive('forBusiness')->andReturnUsing(function () use (&$notes): array {
            return ['notes' => $notes, 'failed_raises' => []];
        });
    }));
}

it('cancels a full repeat raise and refunds every investor once the current note\'s final instalment is missed', function (): void {
    ['campaign' => $publication, 'commitments' => $commitments] = PrimaryHoldingFixture::committed(units: ['1080', '1080'], fund: false);
    $campaign = BusinessCampaign::query()->whereKey($publication->id)->sole();
    $final = now('Africa/Kigali')->addDays(2)->toDateString();
    $notes = [['campaign_id' => 'current-note', 'due_dates' => [now('Africa/Kigali')->subMonth()->toDateString(), $final],
        'paid_on' => [1 => now('Africa/Kigali')->subMonth()->toDateString()]]];
    repeatHistory($notes);

    // Before the final due date passes, the raise only waits.
    cancelMissedFinal($this)->expectsOutputToContain('Cancelled 0 repeat raises')->assertSuccessful();
    expect(BusinessCampaignClosure::query()->count())->toBe(0);

    // The final instalment is not paid on its due date: cancelled at once, everyone refunded in full.
    $this->travelTo(now('Africa/Kigali')->addDays(3));
    cancelMissedFinal($this)->expectsOutputToContain('Cancelled 1 repeat raises')->assertSuccessful();

    $closure = BusinessCampaignClosure::query()->sole();
    expect($closure->phase)->toBe('missed_final')->and($closure->actor_user_id)->toBeNull()
        ->and($closure->payload['committed_refunded'])->toBe(['currency' => 'RWF', 'amount' => $campaign->principal])
        ->and($closure->payload['investors'])->toBe(2)
        ->and(LedgerEntry::query()->where('kind', 'primary_refund')->count())->toBe(count($commitments))
        ->and(PartyNotice::query()->where('kind', 'primary.refunded')->count())->toBe(2)
        ->and(PartyNotice::query()->where('kind', 'business.raise_cancelled_missed_final')->sole()->facts)
        ->toMatchArray(['committed' => $campaign->principal, 'campaign_id' => $campaign->id])
        ->and(app(CampaignFundingEvidence::class)->find($campaign->id))->toBeNull();
    // Everywhere else it reads as a cancelled raise.
    expect(app(PrimaryCampaignSource::class)->presentation($campaign->id)['closure'])->toBe('cancelled');

    // A second run finds nothing left to cancel.
    cancelMissedFinal($this)->expectsOutputToContain('Cancelled 0 repeat raises')->assertSuccessful();
});

it('leaves a raise alone when its Business paid on time or has no other note', function (): void {
    ['campaign' => $publication] = PrimaryHoldingFixture::committed(units: ['1080'], fund: false);
    $notes = [['campaign_id' => 'current-note', 'due_dates' => [now('Africa/Kigali')->subDays(3)->toDateString()],
        'paid_on' => [1 => now('Africa/Kigali')->subDays(3)->toDateString()]],
        ['campaign_id' => $publication->id, 'due_dates' => [], 'paid_on' => []]];
    repeatHistory($notes);

    cancelMissedFinal($this)->expectsOutputToContain('Cancelled 0 repeat raises')->assertSuccessful();
    $notes = [];
    cancelMissedFinal($this)->expectsOutputToContain('Cancelled 0 repeat raises')->assertSuccessful();
    expect(BusinessCampaignClosure::query()->count())->toBe(0);
});

it('waits for a live hold to settle before cancelling, and never cancels a closed raise', function (): void {
    ['campaign' => $publication] = PrimaryHoldingFixture::committed(units: ['1080'], fund: false);
    $investor = PrimaryReservationFixture::investor();
    app(PrimaryCheckout::class)->reserve($investor['user']->id, 1, $publication->id, '3', (string) Str::uuid(), PrimaryReservationFixture::terms(...));
    $notes = [['campaign_id' => 'current-note', 'due_dates' => [now('Africa/Kigali')->subDay()->toDateString()], 'paid_on' => []]];
    repeatHistory($notes);

    cancelMissedFinal($this)->expectsOutputToContain('Cancelled 0 repeat raises')->assertSuccessful();
    expect(BusinessCampaignClosure::query()->count())->toBe(0);

    // Once the hold has lapsed, the cancellation goes ahead.
    $this->travel(1)->days();
    expect(Artisan::call('primary:expire-reservations'))->toBe(0);
    $this->travelTo(now()->subDay()->addMinutes(30));
    cancelMissedFinal($this)->expectsOutputToContain('Cancelled 1 repeat raises')->assertSuccessful();
    expect(app(BusinessCampaignStore::class)->cancelForMissedFinal($publication->id))->toBeFalse();
});

it('refuses to settle a missed final instalment once the raise funded', function (): void {
    ['campaign' => $publication] = PrimaryHoldingFixture::committed(units: ['1080', '1080']);

    expect(fn (): array => app(PrimaryReservations::class)->settleMissedFinalCampaign($publication->id))
        ->toThrow(CommandRejection::class, 'CAMPAIGN_FUNDED');
    expect(app(BusinessCampaignStore::class)->cancelForMissedFinal($publication->id))->toBeFalse();
});

it('passes on any other refusal while cancelling, leaving the raise open', function (): void {
    ['campaign' => $publication] = PrimaryHoldingFixture::committed(units: ['1080'], fund: false);
    $live = app(PrimaryReservations::class);
    app()->instance(PrimaryReservations::class, Mockery::mock(PrimaryReservations::class, function ($reservations) use ($live): void {
        $reservations->shouldReceive('settleMissedFinalCampaign')->andThrow(new CommandRejection('RESERVATION_NOT_FOUND', 404));
        $reservations->shouldReceive('lockReturnedCampaign')->andReturnUsing(fn (string $id) => $live->lockReturnedCampaign($id));
    }));
    app()->forgetInstance(BusinessCampaignStore::class);

    expect(fn (): bool => app(BusinessCampaignStore::class)->cancelForMissedFinal($publication->id))
        ->toThrow(CommandRejection::class, 'RESERVATION_NOT_FOUND');
    expect(BusinessCampaignClosure::query()->count())->toBe(0);
});

it('refuses to cancel a missed final raise at or after its own deadline in the database', function (): void {
    ['campaign' => $publication] = PrimaryHoldingFixture::committed(units: ['1080'], fund: false);
    $campaign = BusinessCampaign::query()->whereKey($publication->id)->sole();

    expect(fn () => DB::table('business_campaign_closures')->insert(['id' => strtolower((string) Str::ulid()), 'business_campaign_id' => $campaign->id,
        'business_id' => $campaign->business_id, 'exposure_reservation_id' => $campaign->exposure_reservation_id, 'principal' => $campaign->principal,
        'phase' => 'missed_final', 'actor_user_id' => null, 'closed_at' => $campaign->expires_at, 'payload' => '{}', 'sha256' => str_repeat('0', 64),
        'created_at' => $campaign->expires_at]))->toThrow(QueryException::class, 'retained deadline');
});
