<?php

declare(strict_types=1);

namespace App\Infrastructure\Operations;

use App\Application\Operations\Contracts\PolicyChangeAlerts;
use App\Domain\Operations\PolicyChange;
use App\Models\User;
use App\Notifications\Staff\PolicyChangeDecided;
use App\Notifications\Staff\PolicyChangeWaiting;
use Throwable;

/** E-mails a founder or proposer, with a link to the Policies page, where a waiting change is approved or refused. */
final readonly class MailPolicyChangeAlerts implements PolicyChangeAlerts
{
    public function deliver(array $notice): bool
    {
        $setting = PolicyChange::SETTINGS[$notice['key']];
        [$policy, $from, $to] = [ucfirst(str_replace('_', ' ', $notice['key'])), self::shown($setting, $notice['from_value']), self::shown($setting, $notice['to_value'])];
        $page = route('staff.sections.show', ['section' => 'policies']);

        try {
            User::query()->findOrFail($notice['user_id'])->notifyNow($notice['kind'] === 'waiting'
                ? new PolicyChangeWaiting($policy, $from, $to, $notice['by'], $notice['reason'], $page)
                : new PolicyChangeDecided($policy, $from, $to, $notice['by'], $notice['decision'], $notice['outcome'], $notice['reason'], $page));

            return true;
        } catch (Throwable $failure) {
            report($failure);

            return false;
        }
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
