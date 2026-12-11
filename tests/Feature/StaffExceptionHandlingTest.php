<?php

declare(strict_types=1);

use App\Application\Operations\HandleException;
use App\Models\Complaint;
use App\Models\ExceptionAction;
use App\Models\InvestorAccountRestriction;
use App\Models\User;
use App\Models\WalletProviderEvent;
use Carbon\CarbonImmutable;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Sanctum\Sanctum;
use Tests\Support\AuditAssignmentFixture;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\StaffFixture;

/*
 * Working the exceptions queue (#813; BRS ADM-R04, LED-R05): staff assign an owner, escalate with a
 * reason and resolve with a written resolution, which closes the exception; a reconciliation break
 * is a variance, so it closes only with its resolution.
 */

/** @param list<string> $roles */
function exceptionHandler(array $roles, string $name): User
{
    $user = User::factory()->withTwoFactor()->create(['name' => $name]);
    StaffFixture::provision($user, $roles, 'Exceptions assignment.');

    return $user;
}

beforeEach(function (): void {
    $this->freezeSecond();
    $this->travelTo(now('Africa/Kigali')->setTime(10, 0));
    InvestorWalletFixture::policy(maximum: null);
    $investor = InvestorWalletFixture::ready();
    $this->investor = $investor;
    $this->hold = InvestorAccountRestriction::factory()->create(['party_id' => $investor['party']->id, 'effective_at' => now()->subDays(3)]);
    InvestorWalletFixture::settle(InvestorWalletFixture::deposit($investor, '20000')['data']['intent_id'], eventId: 'evt-mismatch', amount: '25000');
    $this->variance = (string) WalletProviderEvent::query()->where('provider_event_id', 'evt-mismatch')->value('id');
    $this->compliance = exceptionHandler(['compliance'], 'Grace Mukamana');
    $this->treasury = exceptionHandler(['treasury'], 'Eric Nshuti');
    $this->page = function (User $staff, array $query = []): array {
        $props = [];
        $this->actingAs($staff)->get(route('staff.exceptions.index', $query))->assertOk()
            ->assertInertia(function (Assert $page) use (&$props): void {
                $props = $page->toArray()['props'];
            });

        return $props;
    };
    $this->item = function (string $kind, string $id): ?array {
        $exceptions = ($this->page)($this->compliance)['exceptions'];

        return is_array($exceptions) ? collect($exceptions)->first(fn (array $item): bool => $item['kind'] === $kind && $item['id'] === $id) : null;
    };
    $this->step = fn (string $step, string $kind, string $id, array $body = [], ?User $as = null, ?string $request = null) => $this->actingAs($as ?? $this->compliance)
        ->from('/admin/exceptions')->post(route('staff.exceptions.'.$step, ['kind' => $kind, 'subject' => $id]), ['request_id' => $request ?? (string) Str::uuid(), ...$body]);
});

it('assigns an owner from everyone who works exceptions, and reassigns', function (): void {
    expect(($this->page)($this->compliance)['counts'])->toBe(['open' => 2, 'unassigned' => 2])
        ->and(($this->item)('halt', $this->hold->id)['actions']['assign']['owners'])->toBe([
            ['id' => $this->treasury->id, 'name' => 'Eric Nshuti'], ['id' => $this->compliance->id, 'name' => 'Grace Mukamana']]);

    ($this->step)('assign', 'halt', $this->hold->id, ['owner' => (string) $this->treasury->id])->assertRedirect('/admin/exceptions')->assertSessionHasNoErrors();
    $halt = ($this->item)('halt', $this->hold->id);
    expect($halt['owner'])->toBe(['actor' => 'Eric Nshuti', 'at' => now()->toIso8601String(), 'reason' => null])
        ->and($halt['actions']['assign']['current'])->toBe($this->treasury->id)
        ->and(($this->page)($this->compliance)['counts'])->toBe(['open' => 2, 'unassigned' => 1]);

    ($this->step)('assign', 'halt', $this->hold->id, ['owner' => $this->compliance->id], $this->treasury)->assertSessionHasNoErrors();
    expect(($this->item)('halt', $this->hold->id)['owner']['actor'])->toBe('Grace Mukamana');

    $analyst = exceptionHandler(['analyst'], 'Aline Uwase');
    ($this->step)('assign', 'halt', $this->hold->id, ['owner' => $analyst->id])->assertSessionHasErrors(['owner' => 'Choose someone who works exceptions.']);
    ($this->step)('assign', 'halt', $this->hold->id, ['owner' => 'someone'])->assertSessionHasErrors(['owner' => 'Choose who owns it.']);
    ($this->step)('assign', 'halt', $this->hold->id)->assertSessionHasErrors(['owner' => 'Choose who owns it.']);
    expect(ExceptionAction::query()->count())->toBe(2);
});

it('lists what the viewer owns, what nobody owns, or everything (Needs attention)', function (): void {
    ($this->step)('assign', 'halt', $this->hold->id, ['owner' => (string) $this->compliance->id])->assertSessionHasNoErrors();
    $ids = fn (array $query, ?User $as = null): array => array_column(($this->page)($as ?? $this->compliance, $query)['exceptions'], 'kind');

    expect($ids(['owner' => 'mine']))->toBe(['halt'])->and($ids(['owner' => 'unassigned']))->toBe(['variance'])
        ->and($ids([]))->toHaveCount(2)->and($ids(['owner' => 'mine'], $this->treasury))->toBe([])
        ->and($ids(['owner' => 'mine', 'kind' => 'variance']))->toBe([]);
    $page = ($this->page)($this->compliance, ['owner' => 'mine']);
    expect($page['owners'])->toBe([
        ['key' => 'all', 'count' => 2, 'link' => ['url' => '/admin/exceptions', 'method' => 'get'], 'active' => false],
        ['key' => 'mine', 'count' => 1, 'link' => ['url' => '/admin/exceptions?owner=mine', 'method' => 'get'], 'active' => true],
        ['key' => 'unassigned', 'count' => 1, 'link' => ['url' => '/admin/exceptions?owner=unassigned', 'method' => 'get'], 'active' => false],
    ])->and(array_column($page['chips'], 'count', 'key'))->toMatchArray(['all' => 1, 'halt' => 1, 'variance' => 0])
        ->and($page['chips'][0]['link'])->toBe(['url' => '/admin/exceptions?owner=mine', 'method' => 'get'])
        ->and($page['exceptions'][0])->not->toHaveKey('owner_id');
    $this->actingAs($this->compliance)->get(route('staff.exceptions.index', ['owner' => 'theirs']))->assertSessionHasErrors('owner');
});

it('escalates with a reason, shown on the row, and replays a repeated request', function (): void {
    ($this->step)('escalate', 'variance', $this->variance, ['reason' => '  '])
        ->assertSessionHasErrors(['reason' => 'Write why it is escalated. It is recorded with your name.']);

    $request = (string) Str::uuid();
    ($this->step)('escalate', 'variance', $this->variance, ['reason' => 'Provider has not answered in two days.'], request: $request)->assertSessionHasNoErrors();
    ($this->step)('escalate', 'variance', $this->variance, ['reason' => 'Provider has not answered in two days.'], request: $request)->assertSessionHasNoErrors();
    expect(($this->item)('variance', $this->variance))->toMatchArray([
        'escalation' => ['actor' => 'Grace Mukamana', 'at' => now()->toIso8601String(), 'reason' => 'Provider has not answered in two days.'],
        'deadline' => now('Africa/Kigali')->addDay()->toIso8601String()])
        ->and(ExceptionAction::query()->where('action', 'escalate')->count())->toBe(1);
});

it('works a break from Reconciliation with the same commands, deadline and escalation as Exceptions (LED-R05)', function (): void {
    $break = function (User $staff): array {
        $props = [];
        $this->actingAs($staff)->get(route('staff.reconciliation.index'))->assertOk()
            ->assertInertia(function (Assert $page) use (&$props): void {
                $props = $page->toArray()['props']['breaks'];
            });

        return $props[0];
    };
    $command = fn (string $step): array => ['url' => '/admin/exceptions/variance/'.$this->variance.'/'.$step, 'method' => 'post'];

    expect($break($this->treasury))->toMatchArray(['id' => $this->variance, 'owner' => null, 'escalation' => null,
        'deadline' => now('Africa/Kigali')->addDay()->toIso8601String(),
        'actions' => ['assign' => [...$command('assign'), 'owners' => [['id' => $this->treasury->id, 'name' => 'Eric Nshuti'], ['id' => $this->compliance->id, 'name' => 'Grace Mukamana']],
            'current' => null], 'escalate' => $command('escalate'), 'resolve' => $command('resolve'), 'confirm' => null]]);

    ($this->step)('assign', 'variance', $this->variance, ['owner' => $this->compliance->id], $this->treasury)->assertSessionHasNoErrors();
    ($this->step)('escalate', 'variance', $this->variance, ['reason' => 'Bank has not answered.'], $this->treasury)->assertSessionHasNoErrors();
    $worked = $break($this->treasury);
    expect($worked['owner']['actor'])->toBe('Grace Mukamana')->and($worked['actions']['assign']['current'])->toBe($this->compliance->id)
        ->and($worked['escalation'])->toBe(['actor' => 'Eric Nshuti', 'at' => now()->toIso8601String(), 'reason' => 'Bank has not answered.'])
        ->and($worked)->not->toHaveKey('owner_id');

    $supervisor = exceptionHandler(['supervisor'], 'Cleo CMA');
    expect($break($supervisor)['actions'])->toBeNull();
    Sanctum::actingAs($this->treasury, ['staff:reconciliation:read']);
    $this->getJson(route('api.v1.staff.reconciliation.index'))->assertOk()->assertJsonPath('data.breaks.0.actions', null)
        ->assertJsonPath('data.breaks.0.escalation.reason', 'Bank has not answered.');
});

it('resolves a variance only with a written resolution, closing it here and on Reconciliation', function (): void {
    ($this->step)('assign', 'variance', $this->variance, ['owner' => $this->treasury->id])->assertSessionHasNoErrors();
    $breaks = function (): array {
        $props = [];
        $this->actingAs($this->treasury)->get(route('staff.reconciliation.index'))->assertOk()
            ->assertInertia(function (Assert $page) use (&$props): void {
                $props = $page->toArray()['props']['breaks'];
            });

        return $props;
    };
    expect($breaks()[0]['owner'])->toBe(['actor' => 'Eric Nshuti', 'at' => now()->toIso8601String(), 'reason' => null]);

    ($this->step)('resolve', 'variance', $this->variance, ['reason' => ''], $this->treasury)
        ->assertSessionHasErrors(['reason' => 'Write the resolution. It is recorded with your name.']);
    ($this->step)('resolve', 'variance', $this->variance, ['reason' => 'Provider confirmed RWF 25,000; manual credit posted as LED-0042.'], $this->treasury)
        ->assertSessionHasNoErrors();
    expect(($this->item)('variance', $this->variance))->toBeNull()
        ->and($breaks())->toBe([])
        ->and(ExceptionAction::query()->where('action', 'resolve')->sole()->only(['kind', 'subject_id', 'note', 'actor_user_id']))->toBe(['kind' => 'variance',
            'subject_id' => $this->variance, 'note' => 'Provider confirmed RWF 25,000; manual credit posted as LED-0042.', 'actor_user_id' => $this->treasury->id]);

    ($this->step)('resolve', 'variance', $this->variance, ['reason' => 'Again.'])->assertSessionHasErrors(['reason' => 'This exception is no longer open. Refresh the page.']);
    ($this->step)('assign', 'variance', $this->variance, ['owner' => $this->treasury->id])->assertSessionHasErrors(['owner' => 'This exception is no longer open. Refresh the page.']);
    ($this->step)('resolve', 'halt', $this->hold->id, ['reason' => 'Hold reviewed with the customer; it stays until the case closes.'])->assertSessionHasNoErrors();
    expect(($this->page)($this->compliance)['exceptions'])->toBe([]);
    expect(fn () => DB::table('exception_actions')->update(['note' => 'changed']))->toThrow(QueryException::class);
});

it('refuses a complaint or cart release resolved elsewhere, an exception that is not open, and staff who cannot work exceptions', function (): void {
    $ulid = strtolower((string) Str::ulid());
    ($this->step)('resolve', 'complaint', $ulid, ['reason' => 'Done.'])
        ->assertSessionHasErrors(['reason' => 'Resolve this on its own page: a complaint on Complaints, a cart release by retrying it.']);
    ($this->step)('escalate', 'halt', $ulid, ['reason' => 'Urgent.'])->assertSessionHasErrors(['reason' => 'This exception is no longer open. Refresh the page.']);
    ($this->step)('escalate', 'arrears', $ulid, ['reason' => 'Urgent.'])->assertSessionHasErrors(['reason' => 'This exception is no longer open. Refresh the page.']);
    ($this->step)('escalate', 'halt', $this->hold->id, ['reason' => 'Urgent.'], exceptionHandler(['analyst'], 'Aline Uwase'))->assertForbidden();
    expect(ExceptionAction::query()->count())->toBe(0);

    ($this->step)('assign', 'halt', $this->hold->id, ['owner' => $this->treasury->id])->assertSessionHasNoErrors();
    Sanctum::actingAs($this->treasury, ['staff:exceptions:read']);
    $this->getJson(route('api.v1.staff.exceptions.index', ['kind' => 'halt']))->assertOk()
        ->assertJsonPath('data.exceptions.0.owner.actor', 'Eric Nshuti')->assertJsonPath('data.exceptions.0.actions', null);
});

it('works an overdue audit to its resolution, which takes it off the queue', function (): void {
    $audit = AuditAssignmentFixture::request(AuditAssignmentFixture::make());
    $this->travelTo(CarbonImmutable::parse($audit->state['complete_by'])->addMinute());
    expect(($this->item)('audit', $audit->id))->toMatchArray(['owner' => null, 'escalation' => null]);

    ($this->step)('assign', 'audit', $audit->id, ['owner' => $this->treasury->id])->assertSessionHasNoErrors();
    ($this->step)('escalate', 'audit', $audit->id, ['reason' => 'No partner has answered the offer.'])->assertSessionHasNoErrors();
    expect(($this->item)('audit', $audit->id))->toMatchArray([
        'owner' => ['actor' => 'Eric Nshuti', 'at' => now()->toIso8601String(), 'reason' => null],
        'escalation' => ['actor' => 'Grace Mukamana', 'at' => now()->toIso8601String(), 'reason' => 'No partner has answered the offer.']]);

    ($this->step)('resolve', 'audit', $audit->id, ['reason' => 'Offered again to a second partner by phone.'], $this->treasury)->assertSessionHasNoErrors();
    expect(($this->item)('audit', $audit->id))->toBeNull()
        ->and(array_column(($this->page)($this->compliance)['exceptions'], 'kind'))->toEqualCanonicalizing(['variance', 'halt']);
});

it('lists an audit no partner could take before it is due, and resolving it takes it off the queue', function (): void {
    $audit = AuditAssignmentFixture::request(AuditAssignmentFixture::make(0));
    expect($audit->status)->toBe('operations')
        ->and(($this->item)('audit', $audit->id))->toMatchArray(['age_days' => 0, 'description' => 'No Audit Partner can take this audit: open the business to see why and redispatch']);

    ($this->step)('resolve', 'audit', $audit->id, ['reason' => 'Offered by phone to a partner in the next district.'])->assertSessionHasNoErrors();
    expect(($this->item)('audit', $audit->id))->toBeNull();
});

it('assigns and escalates a late complaint, which stays on the queue until resolved on Complaints', function (): void {
    $this->actingAs($this->investor['user'])->post(route('investor.complaints.store'), ['request_id' => (string) Str::uuid(), 'body' => 'My deposit is missing.'])
        ->assertSessionHasNoErrors();
    $complaint = Complaint::query()->sole();
    $this->travel(4)->hours();

    ($this->step)('assign', 'complaint', $complaint->id, ['owner' => $this->compliance->id])->assertSessionHasNoErrors();
    ($this->step)('escalate', 'complaint', $complaint->id, ['reason' => 'The customer called twice.'])->assertSessionHasNoErrors();
    expect(($this->item)('complaint', $complaint->id))->toMatchArray([
        'owner' => ['actor' => 'Grace Mukamana', 'at' => now()->toIso8601String(), 'reason' => null],
        'escalation' => ['actor' => 'Grace Mukamana', 'at' => now()->toIso8601String(), 'reason' => 'The customer called twice.']])
        ->and(($this->item)('complaint', $complaint->id)['actions']['resolve'])->toBeNull();
});

it('refuses a request id reused for a different step, and a cart release that is not stuck', function (): void {
    $request = (string) Str::uuid();
    ($this->step)('assign', 'halt', $this->hold->id, ['owner' => $this->treasury->id], request: $request)->assertSessionHasNoErrors();
    ($this->step)('assign', 'halt', $this->hold->id, ['owner' => $this->compliance->id], request: $request)
        ->assertSessionHasErrors(['owner' => 'We could not record this. Try again.']);
    expect(app(HandleException::class)->assign($this->compliance->id, $request, 'halt', $this->hold->id, $this->compliance->id))
        ->toMatchArray(['status' => 'rejected', 'code' => 'IDEMPOTENCY_CONFLICT'])
        ->and(($this->item)('halt', $this->hold->id)['owner']['actor'])->toBe('Eric Nshuti');

    ($this->step)('assign', 'cart_release', strtolower((string) Str::ulid()), ['owner' => $this->treasury->id])
        ->assertSessionHasErrors(['owner' => 'This exception is no longer open. Refresh the page.']);
    expect(ExceptionAction::query()->count())->toBe(1);
});
