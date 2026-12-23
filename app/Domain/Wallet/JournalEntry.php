<?php

declare(strict_types=1);

namespace App\Domain\Wallet;

/**
 * A balanced set of postings. It cannot be built unbalanced, one-sided or empty; the database checks
 * the same rule again at commit.
 */
final readonly class JournalEntry
{
    /** @param list<JournalLine> $lines */
    private function __construct(public string $kind, public array $lines)
    {
        $debits = WalletMoney::zero();
        $credits = WalletMoney::zero();
        foreach ($lines as $line) {
            if ($line->direction === 'debit') {
                $debits = $debits->plus($line->amount);
            } else {
                $credits = $credits->plus($line->amount);
            }
        }
        if ($debits->isZero() || $debits->compareTo($credits) !== 0) {
            throw new WalletViolation('JOURNAL_ENTRY_UNBALANCED');
        }
    }

    /** @param list<JournalLine> $lines */
    public static function balanced(string $kind, array $lines): self
    {
        return new self($kind, $lines);
    }

    /**
     * A verified deposit success: the gross amount leaves provider clearing, the net lands in the
     * Investor's available balance and any fee in fee revenue. A zero fee posts no fee line, and
     * a fee that would leave nothing (or less than nothing) to credit is refused outright.
     */
    public static function depositCredit(WalletMoney $gross, WalletMoney $fee): self
    {
        if ($gross->compareTo($fee) <= 0) {
            throw new WalletViolation('DEPOSIT_NET_NOT_POSITIVE');
        }
        $lines = [new JournalLine('deposit_clearing', 'debit', $gross), new JournalLine('investor_available', 'credit', $gross->minus($fee))];
        if (! $fee->isZero()) {
            $lines[] = new JournalLine('deposit_fee_revenue', 'credit', $fee);
        }

        return new self('deposit_credit', $lines);
    }

    /**
     * A credited Business deposit: the gross leaves deposit clearing, the net lands in the Business's
     * available balance and any fee in fee revenue, under the same fee rules as an Investor deposit.
     */
    public static function businessDepositCredit(WalletMoney $gross, WalletMoney $fee): self
    {
        if ($gross->compareTo($fee) <= 0) {
            throw new WalletViolation('DEPOSIT_NET_NOT_POSITIVE');
        }
        $lines = [new JournalLine('deposit_clearing', 'debit', $gross), new JournalLine('business_available', 'credit', $gross->minus($fee))];
        if (! $fee->isZero()) {
            $lines[] = new JournalLine('deposit_fee_revenue', 'credit', $fee);
        }

        return new self('business_deposit_credit', $lines);
    }

    /**
     * A Business repayment: the paid amount leaves the Business's available balance; the instalments
     * go to repayment clearing and Rozine's repayment fee, kept on the repayment, to fee revenue. A
     * zero fee posts no fee line.
     */
    public static function businessRepaymentDebit(WalletMoney $amount, ?WalletMoney $fee = null): self
    {
        $fee ??= WalletMoney::zero();
        if ($fee->compareTo($amount) >= 0) {
            throw new WalletViolation('JOURNAL_LINE_INVALID');
        }
        if ($fee->isZero()) {
            return self::balanced('business_repayment_debit', [new JournalLine('business_available', 'debit', $amount),
                new JournalLine('repayment_clearing', 'credit', $amount)]);
        }

        return self::balanced('business_repayment_debit', [new JournalLine('business_available', 'debit', $amount),
            new JournalLine('repayment_clearing', 'credit', $amount->minus($fee)), new JournalLine('repayment_fee_revenue', 'credit', $fee)]);
    }

    /**
     * A disbursement's platform fee (BRS v2.0 SVC-R01, FEE-R02): the fee leaves disbursement settlement,
     * the Audit Partner's share is credited to the payable account and the rest to Rozine's revenue.
     */
    public static function platformFee(WalletMoney $fee, WalletMoney $auditPartnerShare): self
    {
        if ($auditPartnerShare->isZero() || $fee->compareTo($auditPartnerShare) <= 0) {
            throw new WalletViolation('PLATFORM_FEE_SPLIT_INVALID');
        }

        return self::balanced('disbursement_platform_fee', [new JournalLine('disbursement_settlement', 'debit', $fee),
            new JournalLine('audit_partner_fee_payable', 'credit', $auditPartnerShare), new JournalLine('platform_fee_revenue', 'credit', $fee->minus($auditPartnerShare))]);
    }

    /**
     * A disbursement's payout (QA #663): the net the Business was sent, the principal less the
     * platform fee, leaves disbursement settlement for the provider's clearing account, as a paid
     * withdrawal does, so the settlement account holds nothing once the note is issued.
     */
    public static function disbursementPayout(WalletMoney $net): self
    {
        return self::balanced('disbursement_payout', [new JournalLine('disbursement_settlement', 'debit', $net),
            new JournalLine('withdrawal_clearing', 'credit', $net)]);
    }

    /**
     * A primary movement: the source bucket is debited and the destination credited by the same
     * amount. Between the Investor's own buckets (hold, commit, release, refund) the total never
     * changes; an issue moves committed principal out to the system settlement account, so it
     * lowers the Investor's total by exactly that amount.
     */
    public static function primary(string $kind, WalletMoney $amount): self
    {
        [$from, $to] = PrimaryPosting::MOVEMENTS[$kind] ?? throw new WalletViolation('WALLET_POSTING_KIND_INVALID');

        return new self($kind, [new JournalLine($from, 'debit', $amount), new JournalLine($to, 'credit', $amount)]);
    }

    /**
     * A withdrawal movement (LED-R04), of an Investor or a Business wallet: a hold moves the amount
     * from available to withdrawing; a paid withdrawal moves it out to withdrawal clearing; a failed
     * one returns it to available. An Investor withdrawal may instead leave from, and return to, the
     * Sale proceeds wallet (`investor_sale_proceeds`, LED-R07). A paid withdrawal sends Rozine's
     * withdrawal fee, kept on the withdrawal, to fee revenue and the rest out; a zero fee posts no
     * fee line, and a failed withdrawal returns the whole amount.
     */
    public static function withdrawal(string $kind, WalletMoney $amount, string $source = 'investor_available', ?WalletMoney $fee = null): self
    {
        if (! in_array($source, ['investor_available', 'investor_sale_proceeds'], true)) {
            throw new WalletViolation('WALLET_POSTING_KIND_INVALID');
        }
        [$from, $to] = match ($kind) {
            'withdrawal_hold' => [$source, 'investor_withdrawing'],
            'withdrawal_payout' => ['investor_withdrawing', 'withdrawal_clearing'],
            'withdrawal_return' => ['investor_withdrawing', $source],
            'business_withdrawal_hold' => ['business_available', 'business_withdrawing'],
            'business_withdrawal_payout' => ['business_withdrawing', 'withdrawal_clearing'],
            'business_withdrawal_return' => ['business_withdrawing', 'business_available'],
            default => throw new WalletViolation('WALLET_POSTING_KIND_INVALID'),
        };
        $fee ??= WalletMoney::zero();
        if (! $fee->isZero() && ($to !== 'withdrawal_clearing' || $fee->compareTo($amount) >= 0)) {
            throw new WalletViolation('WALLET_POSTING_KIND_INVALID');
        }
        if ($fee->isZero()) {
            return new self($kind, [new JournalLine($from, 'debit', $amount), new JournalLine($to, 'credit', $amount)]);
        }

        return new self($kind, [new JournalLine($from, 'debit', $amount), new JournalLine($to, 'credit', $amount->minus($fee)),
            new JournalLine('withdrawal_fee_revenue', 'credit', $fee)]);
    }

    /**
     * A Sale proceeds transfer (LED-R07): money moves one way only, from the Sale proceeds wallet to
     * the main wallet, at the Investor's request.
     */
    public static function saleProceedsTransfer(WalletMoney $amount): self
    {
        return new self('sale_proceeds_transfer', [new JournalLine('investor_sale_proceeds', 'debit', $amount),
            new JournalLine('investor_available', 'credit', $amount)]);
    }

    /**
     * A manual correction (#814; BRS ADM-R02, FEE-R03), on an Investor (`investor`) or Business
     * (`business`) wallet: a `credit` pays the amount into the wallet's available bucket from
     * Rozine's own funds; a `debit` takes it back from that bucket into them.
     */
    public static function correction(string $owner, string $direction, WalletMoney $amount): self
    {
        $bucket = match ($owner) {
            'investor' => 'investor_available', 'business' => 'business_available', default => throw new WalletViolation('WALLET_POSTING_KIND_INVALID'),
        };
        [$debit, $credit] = match ($direction) {
            'credit' => ['error_compensation', $bucket], 'debit' => [$bucket, 'error_compensation'], default => throw new WalletViolation('WALLET_POSTING_KIND_INVALID'),
        };

        return new self($owner.'_correction', [new JournalLine($debit, 'debit', $amount), new JournalLine($credit, 'credit', $amount)]);
    }
}
