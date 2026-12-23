<?php

declare(strict_types=1);

namespace App\Infrastructure\Operations;

use App\Application\Operations\Contracts\PolicyChangeAlerts;
use App\Domain\Operations\PolicyChange;
use App\Models\User;
use App\Notifications\Staff\PolicyChangeDecided;
use App\Notifications\Staff\PolicyChangeWaiting;
use Illuminate\Contracts\Events\Dispatcher;
use Illuminate\Notifications\Events\NotificationSent;
use Throwable;

/**
 * E-mails a founder or proposer, with a link to the Policies page, where a waiting change is approved or refused.
 * A message the mailer withheld (on staging, a recipient who is not an approved tester or a spent hourly
 * allowance) reports no sent message: it counts as not delivered, so it stays owed and goes out once it may.
 */
final class MailPolicyChangeAlerts implements PolicyChangeAlerts
{
    private bool $withheld = false;

    public function __construct(Dispatcher $events)
    {
        $events->listen(NotificationSent::class, function (NotificationSent $sent): void {
            if ($sent->channel === 'mail' && $sent->response === null
                && ($sent->notification instanceof PolicyChangeWaiting || $sent->notification instanceof PolicyChangeDecided)) {
                $this->withheld = true;
            }
        });
    }

    public function deliver(array $notice): bool
    {
        $this->withheld = false;
        $setting = PolicyChange::SETTINGS[$notice['key']];
        [$policy, $from, $to] = [ucfirst(str_replace('_', ' ', $notice['key'])), self::shown($setting, $notice['from_value']), self::shown($setting, $notice['to_value'])];
        $page = route('staff.sections.show', ['section' => 'policies']);

        try {
            User::query()->findOrFail($notice['user_id'])->notifyNow($notice['kind'] === 'waiting'
                ? new PolicyChangeWaiting($policy, $from, $to, $notice['by'], $notice['reason'], $page)
                : new PolicyChangeDecided($policy, $from, $to, $notice['by'], $notice['decision'], $notice['outcome'], $notice['reason'], $page));

            return ! $this->withheld();
        } catch (Throwable $failure) {
            report($failure);

            return false;
        }
    }

    /** Whether the mailer withheld the message just sent (the listener sets it while the notification goes out). */
    private function withheld(): bool
    {
        return $this->withheld;
    }

    /**
     * A value as the Policies page shows it.
     *
     * @param  array{unit: string, options?: list<string>, zero?: string}  $setting
     */
    private static function shown(array $setting, int $value): string
    {
        if ($setting['unit'] === 'choice') {
            return ucfirst($setting['options'][$value] ?? (string) $value);
        }
        if ($value === 0 && isset($setting['zero'])) {
            return ucfirst($setting['zero']);
        }

        return match ($setting['unit']) {
            'percent' => number_format($value).'%',
            'bps' => rtrim(rtrim(number_format($value / 100, 2), '0'), '.').'%',
            'rwf' => 'RWF '.number_format($value),
            'ratio' => number_format($value / 100, 2).'×',
            'day' => __('Day :day', ['day' => $value]),
            'count' => number_format($value),
            default => number_format($value).' '.$setting['unit'],
        };
    }
}
