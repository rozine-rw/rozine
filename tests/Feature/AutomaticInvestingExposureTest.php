<?php

declare(strict_types=1);

use App\Application\Primary\Contracts\AutomaticInvestingStore;
use App\Models\BusinessCampaign;
use App\Models\CommandOperation;
use App\Models\PrimaryHolding;
use Carbon\CarbonImmutable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Tests\Support\BusinessRepaymentFixture;
use Tests\Support\PrimaryIssuanceFixture;

/**
 * A recorded repayment naming the given instalments of the note, as the servicing record reads it.
 *
 * @param  list<int>  $instalments
 */
function repayInstalments(BusinessCampaign $campaign, array $instalments): void
{
    $wallet = BusinessRepaymentFixture::fundedWallet();
    DB::table('business_repayments')->insert(['id' => strtolower((string) Str::ulid()), 'wallet_id' => $wallet['wallet_id'],
        'business_id' => $wallet['business_id'], 'party_id' => $wallet['party_id'], 'note_id' => strtolower($campaign->id),
        'operation_id' => CommandOperation::factory()->create()->id, 'request_id' => (string) Str::uuid(), 'option' => 'due_now', 'amount' => '50000',
        'servicing_revision' => 1, 'sha256' => str_repeat('0', 64), 'created_at' => now(),
        'payload' => Crypt::encryptString(json_encode(['instalment_indexes' => $instalments, 'recorded_at' => now()->toIso8601String()], JSON_THROW_ON_ERROR))]);
}

it('counts an issued paper against its business until every instalment is repaid, then not at all (QA #1240)', function (): void {
    Carbon::setTestNow(CarbonImmutable::parse('2026-10-10 10:00:00', 'Africa/Kigali'));
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00');
    $holding = PrimaryHolding::query()->orderBy('id')->firstOrFail();
    $campaign = BusinessCampaign::query()->findOrFail($holding->business_campaign_id);
    $party = (string) $holding->party_id;
    $instalments = count(json_decode((string) DB::table('disbursements')->join('disbursement_closings', 'disbursement_closings.disbursement_id', '=', 'disbursements.id')
        ->where('disbursements.business_campaign_id', $campaign->id)->whereNotNull('disbursement_closings.due_dates')->value('disbursement_closings.due_dates'), true));
    $held = fn (): array => array_column(app(AutomaticInvestingStore::class)->exposure($party), 'campaign_id');

    // Issued and unpaid, the paper is held in the business.
    expect($instalments)->toBeGreaterThan(1)->and($held())->toContain($campaign->id);

    // Partly repaid, it is still owed.
    repayInstalments($campaign, [1]);
    expect($held())->toContain($campaign->id);

    // Repaid in full, it holds nothing there.
    repayInstalments($campaign, range(2, $instalments));
    expect($held())->not->toContain($campaign->id);
});
