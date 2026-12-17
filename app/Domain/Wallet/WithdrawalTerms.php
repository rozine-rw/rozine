<?php

declare(strict_types=1);

namespace App\Domain\Wallet;

/**
 * The withdrawal rule (BRS v2.0 LED-R04): only to the Investor's own verified account, RWF 1,000 to
 * 2,000,000 per withdrawal, and no Rozine fee. The provider's own charge is shown before the request
 * and comes out of what reaches the account. Holding unusual requests for review (OD-17) is not yet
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
     */
    public function __construct(public WalletMoney $providerCharge, private string $minimumAmount = self::MINIMUM, private string $maximumAmount = self::MAXIMUM,
        private string $dailyCapAmount = '0') {}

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
        if ($amount->compareTo($this->providerCharge) <= 0) {
            return 'Withdraw more than the RWF '.$this->providerCharge->amount().' provider charge.';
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

    /** What reaches the account: the amount less the provider's charge. */
    public function received(WalletMoney $amount): WalletMoney
    {
        return $amount->minus($this->providerCharge);
    }
}
