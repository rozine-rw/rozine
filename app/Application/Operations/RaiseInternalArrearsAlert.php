<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Operations\Contracts\Par30Alerts;
use App\Application\Operations\Contracts\StaffServicingStore;
use Brick\Math\BigDecimal;

/**
 * BRS v4.1 ADM-R08: when arrears of more than 30 days reach 3% of principal outstanding (PAR30 ≥ 3%)
 * every console user is e-mailed, once a Kigali day while it stays there; below 3% nothing is sent
 * and the console alert clears. PAR30 is the Risk Center's own figure, so an unavailable read never
 * counts as zero and never alerts.
 */
final readonly class RaiseInternalArrearsAlert
{
    public const string THRESHOLD_PERCENT = '3';

    public const string SANDBOX_TARGET_PERCENT = '5';

    public function __construct(private StaffServicingStore $servicing, private Par30Alerts $alerts) {}

    /** @return array{percent: string, threshold_percent: string, sandbox_target_percent: string}|null */
    public function current(): ?array
    {
        /** @var array{percent: string|null} $par30 */
        $par30 = $this->servicing->read()['par30'];

        return self::reached($par30['percent']) ? ['percent' => (string) $par30['percent'], 'threshold_percent' => self::THRESHOLD_PERCENT,
            'sandbox_target_percent' => self::SANDBOX_TARGET_PERCENT] : null;
    }

    /** @return 'below'|'already_sent'|'sent' */
    public function handle(): string
    {
        $alert = $this->current();
        if ($alert === null) {
            return 'below';
        }
        $now = now();
        if (! $this->alerts->claim($now->copy()->setTimezone('Africa/Kigali')->toDateString(), $alert['percent'], $now)) {
            return 'already_sent';
        }
        $this->alerts->send($alert['percent'], self::THRESHOLD_PERCENT, self::SANDBOX_TARGET_PERCENT);

        return 'sent';
    }

    public static function reached(?string $percent): bool
    {
        return $percent !== null && BigDecimal::of($percent)->isGreaterThanOrEqualTo(self::THRESHOLD_PERCENT);
    }
}
