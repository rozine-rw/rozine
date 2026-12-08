<?php

declare(strict_types=1);

namespace App\Application\Payments;

/** The kinds of money movement a payment provider carries in or out of Rozine (BRS v4.2 OD-34). */
enum PaymentMovement: string
{
    /** Money an Investor or a Business pays into its Rozine wallet. */
    case Deposit = 'deposit';

    /** Money paid out of a wallet to the holder's own verified account. */
    case Withdrawal = 'withdrawal';

    /** A funded raise paid to the Business's own linked account. */
    case Disbursement = 'disbursement';
}
