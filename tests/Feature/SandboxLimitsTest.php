<?php

declare(strict_types=1);

use App\Application\Operations\Contracts\SandboxLimits;
use App\Application\Wallet\Contracts\NoteRepayments;
use App\Domain\Operations\CommandRejection;
use App\Models\BusinessCampaign;
use App\Models\BusinessProfile;
use Illuminate\Support\Facades\DB;
use Tests\Support\BusinessAuthorityFixture;
use Tests\Support\PrimaryHoldingFixture;

/** Sets one of SBX-R01's limits in force, as an applied founders' change would. */
function sandboxLimit(string $key, int $value): void
{
    DB::table('policy_settings')->updateOrInsert(['key' => $key], ['value' => $value, 'revision' => 2, 'updated_at' => now()]);
}

it('refuses a new active business past the sandbox limit, and never one already active changing its mandate (SBX-R01)', function (): void {
    $first = BusinessAuthorityFixture::make();
    expect(BusinessAuthorityFixture::configure($first)['code'])->toBe('BUSINESS_AUTHORITY_RECORDED');
    sandboxLimit('sandbox_businesses', 1);

    $second = BusinessAuthorityFixture::make();
    expect(BusinessAuthorityFixture::configure($second)['code'])->toBe('SANDBOX_BUSINESS_LIMIT')
        ->and(BusinessProfile::query()->count())->toBe(1);
    expect(BusinessAuthorityFixture::configure($first, 1)['code'])->toBe('BUSINESS_AUTHORITY_RECORDED');

    sandboxLimit('sandbox_businesses', 2);
    expect(BusinessAuthorityFixture::configure($second)['code'])->toBe('BUSINESS_AUTHORITY_RECORDED')
        ->and(BusinessProfile::query()->count())->toBe(2);
});

it('counts every live, funded or repaying raise as principal outstanding, less notes repaid in full (SBX-R01)', function (): void {
    // A real funded raise with its issued closing: the limit reads business_campaigns, which the synthetic disbursement sources never write.
    ['campaign' => $campaign] = PrimaryHoldingFixture::committed();
    PrimaryHoldingFixture::issuedClosing($campaign);
    $principal = (int) BusinessCampaign::query()->sole()->principal;
    $limits = fn (): SandboxLimits => app(SandboxLimits::class);
    sandboxLimit('sandbox_principal', $principal + 1000000);

    DB::transaction(fn () => $limits()->admitRaise('1000000'));
    expect(fn () => DB::transaction(fn () => $limits()->admitRaise('1000001')))->toThrow(CommandRejection::class, 'SANDBOX_PRINCIPAL_LIMIT');

    app()->instance(NoteRepayments::class, new class implements NoteRepayments
    {
        public function repaid(string $campaignId): bool
        {
            return true;
        }
    });
    DB::transaction(fn () => $limits()->admitRaise((string) ($principal + 1000000)));
    expect(fn () => DB::transaction(fn () => $limits()->admitRaise((string) ($principal + 1000001))))->toThrow(CommandRejection::class, 'SANDBOX_PRINCIPAL_LIMIT');
});
