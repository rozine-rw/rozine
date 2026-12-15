<?php

declare(strict_types=1);

use App\Application\Operations\Contracts\CmaAlerts;
use App\Application\Operations\Contracts\OverdueAudits;
use App\Application\Operations\Contracts\ReconciliationStore;
use App\Infrastructure\Secondary\EloquentSecondaryMarket;
use App\Models\User;
use App\Models\WalletProviderEvent;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\AuditAssignmentFixture;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\StaffFixture;

/*
 * BRS v4.2 ADM-R07: the CMA is told automatically, once each, when a CPA deadline is missed (a Flash
 * audit unfinished at 24 hours), reconciliation breaks, or the whole resale market is halted. The
 * alerts wait in an outbox until the CMA names a delivery route; the supervisor seat reads them
 * beside the sandbox measures. Arrears are not alerted.
 */

/** @param  list<string>  $roles */
function cmaAlertStaff(array $roles): User
{
    $user = User::factory()->withTwoFactor()->create(['name' => 'Grace Mukamana']);
    StaffFixture::provision($user, $roles, 'CMA alert duty.');

    return $user;
}

/** @return array{0: string, 1: string} the output and the exit code */
function raiseCmaAlerts(): array
{
    $code = Artisan::call('cma:raise-alerts');

    return [trim(Artisan::output()), (string) $code];
}

beforeEach(function (): void {
    $this->withoutVite();
    $this->freezeSecond();
    $this->travelTo(now('Africa/Kigali')->setTime(10, 0));
    Notification::fake();
});

it('raises one alert for a missed CPA deadline, a reconciliation break and a market halt, and never twice', function (): void {
    expect(raiseCmaAlerts())->toBe(['Raised 0 CMA alerts.', '0']);

    $audit = AuditAssignmentFixture::make(1);
    $assignment = AuditAssignmentFixture::request($audit);
    InvestorWalletFixture::policy(maximum: null);
    $investor = InvestorWalletFixture::ready();
    InvestorWalletFixture::settle(InvestorWalletFixture::deposit($investor, '20000')['data']['intent_id'], eventId: 'evt-cma', amount: '1025000');
    $break = (string) WalletProviderEvent::query()->where('provider_event_id', 'evt-cma')->value('id');
    config(['app.secondary_trading' => true]);
    $compliance = cmaAlertStaff(['compliance']);
    $market = app(EloquentSecondaryMarket::class);
    expect($market->halt($compliance->id, null, 'Payment provider outage.', (string) Str::uuid())['status'])->toBe('completed');
    $halt = (string) DB::table('secondary_halts')->value('id');

    // The audit is not overdue yet: only the break and the halt are raised.
    expect(raiseCmaAlerts())->toBe(['Raised 2 CMA alerts.', '0']);
    $this->travel(25)->hours();
    expect(raiseCmaAlerts())->toBe(['Raised 1 CMA alerts.', '0'])
        ->and(raiseCmaAlerts())->toBe(['Raised 0 CMA alerts.', '0']);

    $alerts = DB::table('cma_alerts')->orderBy('raised_at')->orderBy('trigger')->get()->keyBy('trigger');
    expect($alerts)->toHaveCount(3)
        ->and($alerts['reconciliation_break']->subject_id)->toBe($break)
        ->and($alerts['reconciliation_break']->summary)->toContain('on deposit collections: RWF ')
        ->and($alerts['market_halted']->subject_id)->toBe($halt)
        ->and($alerts['market_halted']->summary)->toBe('Resale market halted at '.now('Africa/Kigali')->subHours(25)->format('j M Y H:i').' Kigali. Reason: Payment provider outage.')
        ->and($alerts['cpa_deadline_missed']->subject_id)->toBe($assignment->id)
        ->and($alerts['cpa_deadline_missed']->summary)->toContain('not sealed by its 24-hour deadline')
        ->and($alerts->pluck('delivered_at')->filter()->all())->toBe([]);
});

it('words a missed deadline with its partner, and a break of any size exactly', function (): void {
    app()->instance(OverdueAudits::class, new class implements OverdueAudits
    {
        public function flashOverdue(DateTimeInterface $at): array
        {
            return [['id' => 'aud-1', 'business_id' => 'biz', 'business' => 'Kivu Harvest', 'partner' => 'Amina CPA', 'status' => 'accepted', 'due_at' => '2026-12-01T08:00:00+00:00'],
                ['id' => 'aud-2', 'business_id' => 'biz', 'business' => 'Kivu Harvest', 'partner' => null, 'status' => 'operations', 'due_at' => '2026-12-01T08:00:00+00:00']];
        }

        public function waitingForPartner(DateTimeInterface $at): array
        {
            return [];
        }

        public function isFlashOverdue(string $assignmentId, DateTimeInterface $at): bool
        {
            return true;
        }

        public function claimFlashOverdueAlert(string $assignmentId, DateTimeInterface $at): bool
        {
            return true;
        }
    });
    app()->instance(ReconciliationStore::class, new class implements ReconciliationStore
    {
        public function accounts(DateTimeInterface $asOf): array
        {
            return [];
        }

        public function breaks(DateTimeInterface $asOf): array
        {
            return [['id' => 'var-1', 'account_id' => 'withdrawals', 'flow' => 'clearing', 'kind' => 'balance_variance', 'reference' => 'REC-1',
                'amount' => '-99999999999999999999', 'opened_at' => '2026-12-01T06:00:00+00:00', 'party_id' => null, 'business_id' => null]];
        }
    });

    expect(raiseCmaAlerts())->toBe(['Raised 3 CMA alerts.', '0'])
        ->and(DB::table('cma_alerts')->orderBy('subject_id')->pluck('summary', 'subject_id')->all())->toBe([
            'aud-1' => 'Flash audit of Kivu Harvest not sealed by its 24-hour deadline (1 Dec 2026 10:00 Kigali); it is with Amina CPA.',
            'aud-2' => 'Flash audit of Kivu Harvest not sealed by its 24-hour deadline (1 Dec 2026 10:00 Kigali); no Audit Partner has accepted it.',
            'var-1' => 'Reconciliation break REC-1 on withdrawal payouts: RWF 99,999,999,999,999,999,999 unexplained since 1 Dec 2026 08:00 Kigali.']);
});

it('keeps an alert as raised: only marked delivered once, never edited or deleted', function (): void {
    $alerts = app(CmaAlerts::class);
    expect($alerts->raise('market_halted', 'halt-1', 'Resale market halted.', now()))->toBeTrue()
        ->and($alerts->raise('market_halted', 'halt-1', 'Again.', now()))->toBeFalse();
    $id = DB::table('cma_alerts')->value('id');

    expect(fn () => DB::transaction(fn () => DB::table('cma_alerts')->where('id', $id)->update(['summary' => 'Changed.'])))->toThrow(QueryException::class, 'only ever marked delivered once');
    expect(DB::table('cma_alerts')->where('id', $id)->update(['delivered_at' => now()->addMinute()]))->toBe(1);
    expect(fn () => DB::transaction(fn () => DB::table('cma_alerts')->where('id', $id)->update(['delivered_at' => now()->addMinutes(2)])))->toThrow(QueryException::class, 'only ever marked delivered once')
        ->and(fn () => DB::transaction(fn () => DB::table('cma_alerts')->where('id', $id)->delete()))->toThrow(QueryException::class, 'only ever marked delivered once')
        ->and(fn () => DB::transaction(fn () => DB::table('cma_alerts')->insert(['id' => strtolower((string) Str::ulid()), 'trigger' => 'arrears', 'subject_id' => 'par-1', 'summary' => 'PAR30 above target.',
            'raised_at' => now()])))->toThrow(QueryException::class, 'cma_alert_facts');
    expect($alerts->latest(5)[0])->toMatchArray(['id' => $id, 'trigger' => 'market_halted', 'subject_id' => 'halt-1', 'summary' => 'Resale market halted.',
        'raised_at' => now()->toIso8601String(), 'delivered_at' => now()->addMinute()->toIso8601String()]);
});

it('shows the outbox, newest first, to the supervisor seat beside the sandbox measures', function (): void {
    $alerts = app(CmaAlerts::class);
    $alerts->raise('reconciliation_break', 'brk-1', 'Reconciliation break REC-1.', now()->subHour());
    $alerts->raise('cpa_deadline_missed', 'aud-1', 'Flash audit of Kivu Harvest not sealed.', now());

    $this->actingAs(cmaAlertStaff(['supervisor']))->get(route('staff.sandbox-measures.index'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/sandbox-measures')->has('cma_alerts', 2)
            ->where('cma_alerts.0.trigger', 'cpa_deadline_missed')->where('cma_alerts.0.delivered_at', null)
            ->where('cma_alerts.1', fn (mixed $alert): bool => $alert['trigger'] === 'reconciliation_break' && $alert['raised_at'] === now()->subHour()->toIso8601String()));
});
