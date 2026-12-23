<?php

declare(strict_types=1);

namespace App\Domain\Wallet;

/**
 * The withdrawal rule (BRS v2.0 LED-R04): only to the Investor's own verified account, RWF 1,000 to
 * 2,000,000 per withdrawal, and no Rozine fee. The provider's own charge is shown before the request
 * and comes out of what reaches the account. Rozine's withdrawal fee (`withdrawal_fee`, Erastus,
 * 16 Dec 2026) is a founder-approved flat amount that stays at zero while LED-R04 says no fee; once
 * set, it is shown beside the provider's charge and also comes out of what reaches the account. Holding unusual requests for review (OD-17) is not yet
 * decided, so nothing here holds one.
 */
final readonly class WithdrawalTerms
{
    public const string VERSION = 'LED-R04/2026-10';

    public const string MINIMUM = '1000';

    public const string MAXIMUM = '2000000';

    /**
     * @param  string  $minimumAmount  the smallest withdrawal in force on the Policies page, MINIMUM by default
     * @param  string  $maximumAmount  the largest, MAXIMUM by default
     * @param  string  $dailyCapAmount  the most one account may withdraw in a Kigali day (`withdrawal_daily_cap`); 0 sets no cap
     * @param  string  $rozineFeeAmount  Rozine's withdrawal fee in force (`withdrawal_fee`); 0 charges none
     */
    public function __construct(public WalletMoney $providerCharge, private string $minimumAmount = self::MINIMUM, private string $maximumAmount = self::MAXIMUM,
        private string $dailyCapAmount = '0', private string $rozineFeeAmount = '0') {}

    /** Rozine's withdrawal fee in force, kept on each withdrawal it is charged on. */
    public function rozineFee(): WalletMoney
    {
        return $this->rozineFeeAmount === '0' ? WalletMoney::zero() : WalletMoney::of($this->rozineFeeAmount);
    }

    /**
     * The terms a withdrawal is recorded under: the rule's version, with the bounds in force appended
     * once the founders have changed them (`LED-R04/2026-10;5000-3000000`), so each withdrawal keeps the
     * bounds it was made under.
     */
    public function version(): string
    {
        return $this->minimumAmount === self::MINIMUM && $this->maximumAmount === self::MAXIMUM
            ? self::VERSION : self::VERSION.';'.$this->minimumAmount.'-'.$this->maximumAmount;
    }

    /** The daily cap in force, or null when there is none. Each withdrawal records it in its payload. */
    public function dailyCap(): ?WalletMoney
    {
        return $this->dailyCapAmount === '0' ? null : WalletMoney::of($this->dailyCapAmount);
    }

    public function minimum(): WalletMoney
    {
        return WalletMoney::of($this->minimumAmount);
    }

    public function maximum(): WalletMoney
    {
        return WalletMoney::of($this->maximumAmount);
    }

    /**
     * Why the amount cannot be withdrawn from this available balance, or null when it can.
     *
     * @param  WalletMoney|null  $withdrawnToday  what the account has already asked to withdraw this Kigali day, for the daily cap
     */
    public function boundsError(WalletMoney $amount, WalletMoney $available, ?WalletMoney $withdrawnToday = null): ?string
    {
        if ($amount->compareTo($this->minimum()) < 0) {
            return 'Withdraw at least RWF '.$this->minimumAmount.'.';
        }
        if ($amount->compareTo($this->maximum()) > 0) {
            return 'Withdraw at most RWF '.$this->maximumAmount.'.';
        }
        if ($amount->compareTo($this->providerCharge->plus($this->rozineFee())) <= 0) {
            return $this->rozineFee()->isZero() ? 'Withdraw more than the RWF '.$this->providerCharge->amount().' provider charge.'
                : 'Withdraw more than the RWF '.$this->providerCharge->amount().' provider charge and the RWF '.$this->rozineFee()->amount().' withdrawal fee.';
        }
        if ($amount->compareTo($available) > 0) {
            return 'Amount exceeds your available balance.';
        }
        $cap = $this->dailyCap();
        if ($cap !== null && ($withdrawnToday ?? WalletMoney::zero())->plus($amount)->compareTo($cap) > 0) {
            return 'You can withdraw at most RWF '.number_format((int) $this->dailyCapAmount).' a day.';
        }

        return null;
    }

    /**
     * Why a confirmation is refused when it was quoted under another withdrawal fee: the fee the
     * Investor or Business saw must be the fee in force, so a fee change between the quote and the
     * confirmation never silently reduces what reaches the account. A confirmation that names no
     * fee was quoted with none, so it is refused once a fee is in force.
     */
    public function quotedFeeError(?string $quotedFee): ?string
    {
        $quoted = ltrim($quotedFee ?? '0', '0');

        return ($quoted === '' ? '0' : $quoted) === $this->rozineFee()->amount() ? null
            : 'Rozine\'s withdrawal fee is now RWF '.number_format((int) $this->rozineFee()->amount()).'. Check what you will receive and confirm again.';
    }

    /** What reaches the account: the amount less the provider's charge and Rozine's withdrawal fee. */
    public function received(WalletMoney $amount): WalletMoney
    {
        return $amount->minus($this->providerCharge)->minus($this->rozineFee());
    }
}
