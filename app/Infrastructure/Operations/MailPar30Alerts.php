<?php

declare(strict_types=1);

namespace App\Infrastructure\Operations;

use App\Application\Operations\Contracts\Par30Alerts;
use App\Models\User;
use App\Notifications\Staff\Par30AlertRaised;
use Carbon\CarbonImmutable;
use DateTimeInterface;
use Illuminate\Support\Facades\DB;
use Throwable;

/** Keeps one row a Kigali day in `par30_alert_days` and e-mails every enabled staff account. */
final readonly class MailPar30Alerts implements Par30Alerts
{
    public function claim(string $kigaliDate, string $percent, DateTimeInterface $at): bool
    {
        return DB::table('par30_alert_days')->insertOrIgnore([
            'kigali_date' => $kigaliDate, 'percent' => $percent, 'alerted_at' => CarbonImmutable::instance($at)->utc(),
        ]) === 1;
    }

    public function send(string $percent, string $thresholdPercent, string $sandboxTargetPercent): void
    {
        $message = new Par30AlertRaised($percent, $thresholdPercent, $sandboxTargetPercent, route('staff.arrears.index'));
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
