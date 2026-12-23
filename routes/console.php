<?php

declare(strict_types=1);

use App\Application\Environment\UatMoneySimulation;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Schedule::command('audits:advance-offers')->everyMinute()->withoutOverlapping(5);

Schedule::command('statements:extract')->everyMinute()->withoutOverlapping(5);

Schedule::command('audits:advance-reviews')->everyMinute()->withoutOverlapping(5);

Schedule::command('audits:request-monthly')->hourly()->withoutOverlapping(30);

Schedule::command('audits:request-flash')->hourly()->withoutOverlapping(30);

Schedule::command('audits:request-statement-reviews')->everyTenMinutes()->withoutOverlapping(10);

Schedule::command('audits:alert-overdue-flash')->everyFiveMinutes()->withoutOverlapping(10);

Schedule::command('auditors:remind-renewals')->hourly()->withoutOverlapping(30);

Schedule::command('readiness:evaluate')->hourly()->withoutOverlapping(30);
Schedule::command('business:remind-visit-ready')->hourly()->withoutOverlapping(30);

Schedule::command('arrears:alert-par30')->hourly()->withoutOverlapping(30);

// BRS v4.2 ADM-R07: alerts to the CMA for a missed CPA deadline, a reconciliation break or a market halt.
Schedule::command('cma:raise-alerts')->everyFiveMinutes()->withoutOverlapping(10);

Schedule::command('market:balance')->dailyAt('06:00')->timezone('Africa/Kigali')->withoutOverlapping(30);
Schedule::command('onboarding:pace')->dailyAt('06:10')->timezone('Africa/Kigali')->withoutOverlapping(30);

Schedule::command('complaints:notify-breaches')->everyFiveMinutes()->withoutOverlapping(10);
// A founder hears about a policy change waiting for their decision within a minute (Erastus, 23 Dec 2026).
Schedule::command('policies:notify-decisions')->everyMinute()->withoutOverlapping(5);

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('campaigns:expire')->everyMinute()->withoutOverlapping(5);

Schedule::command('applications:close-unreleasable')->hourly()->withoutOverlapping(30);

Schedule::command('screening:run')->hourly()->withoutOverlapping(30);

Schedule::command('primary:expire-reservations')->everyMinute()->withoutOverlapping(5);

Schedule::command('cart:expire-checkouts')->everyMinute()->withoutOverlapping(5);

// Automatic investing (BRS v4.1 INV-R04): place waiting money every five minutes, remind budgets daily from 09:00 Kigali.
Schedule::command('primary:auto-invest')->everyFiveMinutes()->withoutOverlapping(10);
// Raise scheduling (BRS v4.1 NOTE-R03): open waiting raises once automatic-investing money is ready, just before each engine pass.
Schedule::command('raises:open-scheduled')->everyFiveMinutes()->withoutOverlapping(10);
Schedule::command('raises:cancel-missed-final')->everyFiveMinutes()->withoutOverlapping(10);
Schedule::command('primary:remind-budgets')->dailyAt('09:00')->timezone('Africa/Kigali')->withoutOverlapping(30);
Schedule::command('sandbox:measures')->dailyAt('06:00')->timezone('Africa/Kigali')->withoutOverlapping(30);

Schedule::command('secondary:expire')->everyMinute()->withoutOverlapping(5);

Schedule::command('disbursements:reconcile')->everyMinute()->withoutOverlapping(5);

Schedule::command('reconciliation:record-day')->hourly()->withoutOverlapping(30);

Schedule::command('staging:record-audit-sources')->everyMinute()->withoutOverlapping(5);

Schedule::command('staging:open-monthly-audit')->everyFiveMinutes()->withoutOverlapping(10)
    ->when(fn (): bool => app(UatMoneySimulation::class)->active());

Schedule::command('broadcasts:deliver')->everyMinute()->withoutOverlapping(5);

Schedule::command('changes:prune')->daily()->withoutOverlapping(60);
