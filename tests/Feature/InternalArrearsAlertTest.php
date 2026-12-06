<?php

declare(strict_types=1);

use App\Application\Environment\EnvironmentIsolation;
use App\Application\Operations\Contracts\Par30Alerts;
use App\Application\Operations\Contracts\StaffServicingStore;
use App\Application\Operations\RaiseInternalArrearsAlert;
use App\Models\User;
use App\Notifications\Staff\Par30AlertRaised;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia;
use Tests\Support\PrimaryIssuanceFixture;
use Tests\Support\StaffFixture;

beforeEach(function (): void {
    $this->withoutVite();
    $this->freezeSecond();
    Notification::fake();
    $this->superadmin = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($this->superadmin, ['superadmin'], 'Synthetic arrears alert recipient.');
    $this->treasury = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($this->treasury, ['treasury'], 'Synthetic arrears alert recipient.');
});

function runInternalArrearsAlert(): string
{
    expect(Artisan::call('arrears:alert-par30'))->toBe(0);

    return Artisan::output();
}

function internalArrearsPar30(?string $percent): void
{
    app()->instance(StaffServicingStore::class, new readonly class($percent) implements StaffServicingStore
    {
        public function __construct(private ?string $percent) {}

        public function read(): array
        {
            return ['par30' => ['percent' => $this->percent]];
        }
    });
}

it('raises no alert at 2.99% and one, to every console user, at 3.00% in the same run', function (): void {
    internalArrearsPar30('2.990000');
    expect(runInternalArrearsAlert())->toContain('below 3%');
    Notification::assertNothingSent();
    expect(DB::table('par30_alert_days')->count())->toBe(0);

    internalArrearsPar30('3.000000');
    expect(runInternalArrearsAlert())->toContain('alerted every console user');
    Notification::assertSentTo([$this->superadmin, $this->treasury], Par30AlertRaised::class,
        fn (Par30AlertRaised $mail): bool => $mail->percent === '3.000000' && $mail->thresholdPercent === '3' && $mail->sandboxTargetPercent === '5'
            && str_ends_with($mail->url, '/admin/arrears'));
    Notification::assertCount(2);
});

it('repeats once a Kigali day while PAR30 stays at or above 3% and never e-mails a disabled account', function (): void {
    DB::table('staff_accounts')->where('user_id', $this->treasury->id)->update(['enabled' => false]);
    internalArrearsPar30('4.5');
    $this->travelTo(CarbonImmutable::parse('2026-12-05 06:00', 'Africa/Kigali'));
    runInternalArrearsAlert();
    expect(runInternalArrearsAlert())->toContain('already went out');
    Notification::assertSentToTimes($this->superadmin, Par30AlertRaised::class, 1);
    Notification::assertNotSentTo($this->treasury, Par30AlertRaised::class);

    $this->travelTo(CarbonImmutable::parse('2026-12-06 00:30', 'Africa/Kigali'));
    runInternalArrearsAlert();
    Notification::assertSentToTimes($this->superadmin, Par30AlertRaised::class, 2);
    expect(DB::table('par30_alert_days')->orderBy('kigali_date')->pluck('kigali_date')->map(fn ($day): string => substr((string) $day, 0, 10))->all())
        ->toBe(['2026-12-05', '2026-12-06']);
});

it('never treats an unmeasurable PAR30 as an alert', function (): void {
    internalArrearsPar30(null);
    expect(app(RaiseInternalArrearsAlert::class)->current())->toBeNull()
        ->and(app(RaiseInternalArrearsAlert::class)->handle())->toBe('below');
    Notification::assertNothingSent();
});

it('renders the alert e-mail with the figures and the arrears link', function (): void {
    $html = (string) (new Par30AlertRaised('3.456789', '3', '5', 'https://example.test/admin/arrears'))->toMail($this->superadmin)->render();
    expect($html)->toContain('3.46%')->toContain('Below 5%')->toContain('https://example.test/admin/arrears');
});

it('leads the console home with the alert, linking arrears only for a payments viewer', function (): void {
    internalArrearsPar30('3.2');
    $this->actingAs($this->treasury)->get(route('staff.dashboard'))->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('admin/today')
            ->where('par30_alert.percent', '3.2')->where('par30_alert.threshold_percent', '3')
            ->where('par30_alert.sandbox_target_percent', '5')->where('par30_alert.link.url', '/admin/arrears'));

    $viewer = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($viewer, ['analyst'], 'Synthetic console viewer without payments.');
    $this->actingAs($viewer)->get(route('staff.dashboard'))->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->where('par30_alert.link', null));

    internalArrearsPar30('2.5');
    $this->actingAs($this->treasury)->get(route('staff.dashboard'))->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->where('par30_alert', null));
});

it('flags the Risk Center PAR30 from 3% with the 5% sandbox target', function (): void {
    ['campaign' => $campaign, 'instruction' => $instruction] = PrimaryIssuanceFixture::close(now()->toIso8601String());
    $isolation = Mockery::mock(EnvironmentIsolation::class.'[profile]', [app(), app('config')]);
    $isolation->allows(['profile' => 'uat']);
    app()->instance(EnvironmentIsolation::class, $isolation);
    config(['app.uat_money_simulation' => true, 'app.uat_money_simulation_businesses' => [$campaign->businessId]]);
    $this->travelTo(CarbonImmutable::parse($instruction->dueDates[0])->setTimezone('Africa/Kigali')->startOfDay()->addDays(31));
    $this->actingAs($this->treasury)->getJson(route('staff.repayments.data'))->assertOk()
        ->assertJsonPath('data.par30.threshold_percent', '3')->assertJsonPath('data.par30.sandbox_target_percent', '5')
        ->assertJsonPath('data.par30.threshold_exceeded', true);
    runInternalArrearsAlert();
    Notification::assertSentTo($this->superadmin, Par30AlertRaised::class, fn (Par30AlertRaised $mail): bool => $mail->percent === '100.000000');
});

it('keeps e-mailing the other console users when one alert cannot be sent', function (): void {
    Exceptions::fake();
    $recipients = DB::table('staff_accounts')->where('enabled', true)->count();
    Notification::shouldReceive('sendNow')->times($recipients)->andThrow(new RuntimeException('Mail server down.'));
    app(Par30Alerts::class)->send('3.000000', '3', '5');
    Exceptions::assertReported(RuntimeException::class);
    expect($recipients)->toBe(2);
});
