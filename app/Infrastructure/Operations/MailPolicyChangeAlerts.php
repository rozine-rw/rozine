<?php

declare(strict_types=1);

namespace App\Infrastructure\Operations;

use App\Application\Operations\Contracts\PolicyChangeAlerts;
use App\Domain\Operations\PolicyChange;
use App\Models\User;
use App\Notifications\Staff\PolicyChangeDecided;
use App\Notifications\Staff\PolicyChangeWaiting;
use Illuminate\Notifications\Notification;
use Throwable;

/** E-mails the founder or proposer, with a link that opens the Policies page, where a waiting change is approved or refused. */
final readonly class MailPolicyChangeAlerts implements PolicyChangeAlerts
{
    public function waiting(array $notice): void
    {
        $setting = PolicyChange::SETTINGS[$notice['key']];
        $this->send($notice['user_id'], new PolicyChangeWaiting(self::name($notice['key']), self::shown($setting, $notice['from_value']),
            self::shown($setting, $notice['to_value']), $notice['proposed_by'], $notice['reason'], self::page()));
    }

    public function decided(array $notice): void
    {
        $setting = PolicyChange::SETTINGS[$notice['key']];
        $this->send($notice['user_id'], new PolicyChangeDecided(self::name($notice['key']), self::shown($setting, $notice['from_value']),
            self::shown($setting, $notice['to_value']), $notice['decided_by'], $notice['decision'], $notice['outcome'], $notice['reason'], self::page()));
    }

    private function send(int $userId, Notification $message): void
    {
        try {
            User::query()->findOrFail($userId)->notifyNow($message);
        } catch (Throwable $failure) {
            report($failure);
        }
    }

    private static function name(string $key): string
    {
        return ucfirst(str_replace('_', ' ', $key));
    }

    private static function page(): string
    {
        return route('staff.sections.show', ['section' => 'policies']);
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
