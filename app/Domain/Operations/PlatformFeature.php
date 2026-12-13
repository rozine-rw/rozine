<?php

declare(strict_types=1);

namespace App\Domain\Operations;

/**
 * The features the CMA held back from the first sandbox test (Jerome Ndayambaje to Robert, 13 Dec
 * 2026), each with its own on/off switch on App Control (Erastus, 13 Dec 2026). Every one starts
 * off until staff turn it on with a written reason; turning one off again only stops new work.
 *
 * - `PlatformFee`: a raise disburses with the 2% platform fee. Off, it disburses with none.
 * - `ResaleMarket`: investors may list and buy notes on the resale market.
 * - `AutomaticInvesting`: the automatic-investing engine (and Auto-Deploy) places money and sends
 *   budget reminders, and a new raise waits for it before opening to everyone.
 * - `ConcurrentRaises`: more than one raise may be open on Rozine at a time. Off, one at a time.
 * - `FinalMonthRaise`: a business may start its next raise in the final month of a note it repaid on
 *   time (REP-R03). Off, it waits until the note is repaid in full.
 */
enum PlatformFeature: string
{
    case PlatformFee = 'platform_fee';
    case ResaleMarket = 'resale_market';
    case AutomaticInvesting = 'automatic_investing';
    case ConcurrentRaises = 'concurrent_raises';
    case FinalMonthRaise = 'final_month_raise';
}
