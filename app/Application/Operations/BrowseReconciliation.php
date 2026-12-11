<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Operations\Contracts\ExceptionActions;
use App\Application\Operations\Contracts\ReconciliationStore;
use App\Domain\Operations\ReconciliationBalances;
use Carbon\CarbonImmutable;

/**
 * Reconciliation for Treasury and Compliance (`reconciliation.view`, MVP-ADMIN-SCR-04, AC-05): the
 * close of the last Kigali business day, each provider clearing account as of that close, and every
 * break open now. A complete set of equal cutoff balances and no unresolved cutoff break is
 * required to reconcile; absence of provider-event exceptions alone proves nothing. A break is
 * worked as a variance (#813; BRS ADM-R04, LED-R05), from this page or from Exceptions: it carries
 * its owner, its latest escalation and a deadline a day after it opened, and once resolved with a
 * written resolution it no longer counts as open here. `owners` is everyone who may own it.
 *
 * @phpstan-import-type Account from ReconciliationStore
 * @phpstan-import-type Step from ExceptionActions
 * @phpstan-import-type Owner from ExceptionActions
 *
 * @phpstan-type OpenBreak array{
 *     id: string, account_id: 'deposits'|'withdrawals', flow: 'investor'|'business'|'clearing', kind: 'conflict'|'reversed'|'mismatch'|'key_conflict'|'balance_variance',
 *     reference: string, amount: string, opened_at: string, party_id: string|null, business_id: string|null, age_days: int, cutoff_at?: string,
 *     owner: array{actor: string, at: string, reason: null}|null, owner_id: int|null, escalation: Step|null, deadline: string
 * }
 * @phpstan-type Reconciliation array{
 *     business_date: string, as_of: CarbonImmutable, complete: bool, closed: bool, accounts: list<Account>, breaks: list<OpenBreak>,
 *     owners: list<Owner>
 * }
 */
final readonly class BrowseReconciliation
{
    private const string ZONE = 'Africa/Kigali';

    public function __construct(private ReconciliationStore $store, private AuthorizeStaffPermission $staff, private ExceptionActions $actions) {}

    /** @return Reconciliation */
    public function handle(int $actorId): array
    {
        $this->staff->check($actorId, 'reconciliation.view');
        $now = CarbonImmutable::now(self::ZONE);
        $asOf = $now->subDay()->endOfDay();
        $accounts = $this->store->accounts($asOf);
        $states = $this->actions->states();
        $breaks = array_values(array_filter($this->store->breaks($now), fn (array $break): bool => ($states['variance:'.$break['id']]['resolution'] ?? null) === null));
        $owner = function (string $id) use ($states): ?array {
            $assigned = $states['variance:'.$id]['owner'] ?? null;

            return $assigned === null ? null : ['actor' => $assigned['name'], 'at' => $assigned['at'], 'reason' => null];
        };
        $handling = fn (string $id): array => ['owner' => $owner($id), 'owner_id' => $states['variance:'.$id]['owner']['id'] ?? null,
            'escalation' => $states['variance:'.$id]['escalation'] ?? null];
        $opened = fn (array $break): CarbonImmutable => CarbonImmutable::parse($break['opened_at'])->setTimezone(self::ZONE);

        return ['business_date' => $asOf->format('Y-m-d'), 'as_of' => $asOf, 'accounts' => $accounts, 'complete' => ReconciliationBalances::complete($accounts),
            'closed' => ReconciliationBalances::balanced($accounts) && array_filter($breaks,
                fn (array $break): bool => CarbonImmutable::parse($break['cutoff_at'] ?? $break['opened_at'])->lessThanOrEqualTo($asOf)) === [],
            'breaks' => array_map(fn (array $break): array => [...$break, 'opened_at' => $opened($break)->toIso8601String(),
                'age_days' => (int) $opened($break)->startOfDay()->diffInDays($now->startOfDay()), ...$handling($break['id']),
                'deadline' => $opened($break)->addDay()->toIso8601String()], $breaks),
            'owners' => $this->actions->owners()];
    }
}
