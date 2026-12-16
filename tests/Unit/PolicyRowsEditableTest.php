<?php

declare(strict_types=1);

use App\Domain\Business\RepeatRaiseWait;
use App\Domain\Operations\PolicyChange;
use App\Domain\Underwriting\ApplicationUnderwriting;
use App\Domain\Wallet\WalletMoney;
use App\Domain\Wallet\WithdrawalTerms;
use Tests\Support\UnderwritingEvidenceFixture;

/*
 * Erastus, 16 Dec 2026: "I thought we said all policies should be editable by admin." The Policies rows
 * that were only shown in words become settings the founders change, and each record keeps its value.
 */

it('refuses an offer below the founders\' revenue floor, and a quote keeps the floor it was sized under (UW-R01)', function (): void {
    $inputs = UnderwritingEvidenceFixture::application();
    // The fixture's verified revenue over the latest twelve months is RWF 48,000,000.
    $refused = ApplicationUnderwriting::under(['min_revenue' => 48000001])->evaluate($inputs);
    $met = ApplicationUnderwriting::under(['min_revenue' => 48000000])->evaluate($inputs);

    expect($refused['eligible'])->toBeFalse()->and($refused['code'])->toBe('REVENUE_BELOW_MINIMUM')
        ->and($refused['policy']['min_revenue'])->toBe(48000001)->and($refused['pricing'])->toBeNull()
        ->and($met['eligible'])->toBeTrue()->and($met['policy']['min_revenue'])->toBe(48000000)
        ->and(ApplicationUnderwriting::under($refused['policy'])->evaluate($inputs))->toBe($refused);
});

it('refuses an offer to a rating below the founders\' lowest, ranking Weak with Distressed (UW-R04)', function (): void {
    $inputs = UnderwritingEvidenceFixture::application();
    // Arrears after grace cap the score at 58: a 2.9 rating, Weak.
    $inputs['history']['post_grace_arrears'] = true;
    $stable = ApplicationUnderwriting::under(['min_rating' => 2])->evaluate($inputs);
    $distressed = ApplicationUnderwriting::under(['min_rating' => 1])->evaluate($inputs);

    expect($stable['scorecard']['band'])->toBe('Weak')->and($stable['code'])->toBe('RATING_BELOW_MINIMUM')->and($stable['eligible'])->toBeFalse()
        ->and($stable['policy']['min_rating'])->toBe(2)
        ->and($distressed['code'])->not->toBe('RATING_BELOW_MINIMUM')->and($distressed['pricing'])->not->toBeNull()
        ->and(ApplicationUnderwriting::under(['min_rating' => 3])->evaluate(UnderwritingEvidenceFixture::application())['eligible'])->toBeTrue()
        ->and(PolicyChange::problems('min_rating', '4', 0))->toBe(['value' => ['Enter a whole number from 0 to 3.']])
        ->and(PolicyChange::problems('min_rating', '2', 0))->toBe([])
        ->and(PolicyChange::SETTINGS['min_rating']['options'])->toBe(['none', 'distressed', 'stable', 'strong']);
});

it('lets a business run as many notes at once as the founders allow, and releases a raise under the number it opened with (REP-R03)', function (): void {
    $dues = ['2027-01-10', '2027-02-10', '2027-03-10'];
    $first = ['campaign_id' => 'first', 'due_dates' => $dues, 'paid_on' => [1 => '2027-01-10']];
    $second = ['campaign_id' => 'second', 'due_dates' => $dues, 'paid_on' => []];
    $new = ['campaign_id' => 'new', 'due_dates' => ['2027-04-10'], 'paid_on' => []];

    expect(RepeatRaiseWait::judge([$first], [], '2027-01-20'))->toBe(['reason' => 'REPEAT_NOTE_OUTSTANDING', 'until' => '2027-02-10'])
        ->and(RepeatRaiseWait::judge([$first], [], '2027-01-20', true, 2))->toBeNull()
        ->and(RepeatRaiseWait::judge([$first, $second], [], '2027-01-20', true, 2))->toBe(['reason' => 'REPEAT_NOTE_OUTSTANDING', 'until' => '2027-02-10'])
        ->and(RepeatRaiseWait::judge([$first, $second], [], '2027-01-20', false, 3))->toBeNull()
        ->and(RepeatRaiseWait::release([$first, $new], 'new', '2027-01-20'))->toBe('hold')
        ->and(RepeatRaiseWait::release([$first, $new], 'new', '2027-01-20', 2))->toBe('release')
        ->and(RepeatRaiseWait::release([$first, $second, $new], 'new', '2027-01-20', 2))->toBe('hold');
});

it('caps what one account withdraws in a day once the founders set a cap, and never before (LED-R04)', function (): void {
    $capped = new WithdrawalTerms(WalletMoney::of('0'), '1000', '2000000', '3000');
    $uncapped = new WithdrawalTerms(WalletMoney::of('0'));

    expect($uncapped->dailyCap())->toBeNull()
        ->and($uncapped->boundsError(WalletMoney::of('2000'), WalletMoney::of('10000'), WalletMoney::of('1999000')))->toBeNull()
        ->and($capped->dailyCap()?->amount())->toBe('3000')
        ->and($capped->version())->toBe(WithdrawalTerms::VERSION)
        ->and($capped->boundsError(WalletMoney::of('2000'), WalletMoney::of('10000'), WalletMoney::of('1500')))->toBe('You can withdraw at most RWF 3,000 a day.')
        ->and($capped->boundsError(WalletMoney::of('2000'), WalletMoney::of('10000'), WalletMoney::of('1000')))->toBeNull()
        ->and($capped->boundsError(WalletMoney::of('3000'), WalletMoney::of('10000')))->toBeNull()
        ->and($capped->boundsError(WalletMoney::of('3001'), WalletMoney::of('10000')))->toBe('You can withdraw at most RWF 3,000 a day.');
});
