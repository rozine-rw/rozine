<?php

declare(strict_types=1);

namespace App\Infrastructure\Operations;

use App\Application\Operations\Contracts\MarketBalanceAlerts;
use App\Models\User;
use App\Notifications\Staff\MarketBalanceTurnedRed;
use Illuminate\Support\Facades\DB;
use Throwable;

/** E-mails every enabled staff account, Superadmins included, as the PAR30 alert does. */
final readonly class MailMarketBalanceAlerts implements MarketBalanceAlerts
{
    public function send(array $turnedRed, array $figures): void
    {
        $message = new MarketBalanceTurnedRed($turnedRed, $figures, route('staff.market-balance.index'));
        $recipients = DB::table('staff_accounts')->where('enabled', true)->orderBy('user_id')->pluck('user_id');
        foreach (User::query()->whereKey($recipients)->orderBy('id')->get() as $user) {
            try {
                $user->notifyNow($message);
            } catch (Throwable $failure) {
                report($failure);
            }
        }
    }
}
