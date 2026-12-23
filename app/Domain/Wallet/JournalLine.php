<?php

declare(strict_types=1);

namespace App\Domain\Wallet;

/** One positive posting on a named account kind. */
final readonly class JournalLine
{
    public const array ACCOUNTS = ['investor_available', 'investor_held', 'investor_committed', 'investor_withdrawing', 'investor_sale_proceeds', 'business_available', 'business_withdrawing', 'deposit_clearing', 'deposit_fee_revenue', 'disbursement_settlement', 'repayment_clearing', 'withdrawal_clearing', 'platform_fee_revenue', 'withdrawal_fee_revenue', 'repayment_fee_revenue', 'audit_partner_fee_payable', 'error_compensation'];

    /** Direction is 'debit' or 'credit'; anything else is refused. */
    public function __construct(public string $account, public string $direction, public WalletMoney $amount)
    {
        if (! in_array($account, self::ACCOUNTS, true) || ! in_array($direction, ['debit', 'credit'], true) || $amount->isZero()) {
            throw new WalletViolation('JOURNAL_LINE_INVALID');
        }
    }
}
