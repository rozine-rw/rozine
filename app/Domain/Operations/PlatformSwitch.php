<?php

declare(strict_types=1);

namespace App\Domain\Operations;

/**
 * The finer switches staff can pause beside the SEC-R08 market and note halts (BRS v4.2 OD-30,
 * under ADM-R02). Work already under way keeps going: a paused raise keeps its commitments and its
 * 30-day clock, a withdrawal already requested is still paid, and people already signed up keep
 * using Rozine.
 *
 * - `NewRaises`: no business publishes a new raise, and a raise waiting in line does not open.
 * - `SignUps`: nobody new can create an account.
 * - `Withdrawals`: no investor or business can request a new withdrawal.
 * - `Business`: one business can't publish or open a new raise, and nobody can make a new
 *   investment in its open raise.
 */
enum PlatformSwitch: string
{
    case NewRaises = 'new_raises';
    case SignUps = 'sign_ups';
    case Withdrawals = 'withdrawals';
    case Business = 'business';

    /** The refusal a command answers with while this switch is paused. */
    public function refusal(): string
    {
        return match ($this) {
            self::NewRaises => 'RAISES_PAUSED',
            self::SignUps => 'SIGN_UPS_PAUSED',
            self::Withdrawals => 'WITHDRAWALS_PAUSED',
            self::Business => 'BUSINESS_PAUSED',
        };
    }
}
