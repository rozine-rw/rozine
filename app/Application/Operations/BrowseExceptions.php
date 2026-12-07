<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Identity\Contracts\Complaints;
use App\Application\Identity\Contracts\ScreeningCases;
use App\Application\Operations\Contracts\AccountHolds;
use App\Application\Operations\Contracts\ExceptionActions;
use App\Application\Operations\Contracts\OverdueAudits;
use App\Application\Operations\Contracts\ReconciliationStore;
use App\Application\Operations\Contracts\UnpaidFundedRaises;
use App\Application\Primary\Contracts\CartCheckouts;
use Carbon\CarbonImmutable;

/**
 * Exceptions for Treasury, Compliance and superadmin (`exceptions.view`, MVP-ADMIN-SCR-06): every
 * open variance, halt and overdue audit, aged in Kigali days. A variance is an open reconciliation
 * break; a halt is an Investor account case in force; an overdue audit is a Flash Audit still
 * unfinished after its 24-hour clock (BRS AUD-R07), or any audit dispatch found no partner for; a late complaint is one not acknowledged within 4
 * hours or not resolved within 48 (BRS CMP-R03); a stuck cart release is a whole-cart checkout whose group
 * expiry failed or has not run (#383 step 4c), the one exception a viewer with `cart.releases.resolve`
 * can retry here. An unpaid raise is one that funded in full with no disbursement recorded ten minutes later (#810;
 * BRS SVC-R01), with why. Arrears wait on the servicing schedule, so none is read yet.
 *
 * Staff assign each exception an owner, escalate it and resolve it with a written resolution
 * (#813; BRS ADM-R04, LED-R05); a resolved exception leaves the queue. Each carries its deadline
 * (ADM-R04): a variance is due within a day of opening, as reconciliation runs daily; a late
 * complaint and an overdue audit are due at the clock they passed; a halt at its expiry, if any; a
 * stuck cart release at the moment the hold should have settled; an unpaid raise when it funded. Only a variance, halt, audit or unpaid raise is
 * resolved here: a complaint is resolved on Complaints and a cart release by retrying it. A possible
 * sanctions or PEP match (#817; BRS KYC-R04) has no deadline; only Compliance (`screening.clear`)
 * sees it, and resolving it clears the match with the recorded reason.
 *
 * @phpstan-import-type BreakRecord from ReconciliationStore
 * @phpstan-import-type Hold from AccountHolds
 * @phpstan-import-type State from ExceptionActions
 * @phpstan-import-type Owner from ExceptionActions
 *
 * @phpstan-type Variance array{
 *     id: string, account_id: 'deposits'|'withdrawals', flow: 'investor'|'business'|'clearing', kind: 'conflict'|'reversed'|'mismatch'|'key_conflict'|'balance_variance',
 *     reference: string, amount: string, opened_at: string, party_id: string|null, business_id: string|null, age_days: int, deadline: string|null, handling: State, cutoff_at?: string
 * }
 * @phpstan-type Halt array{
 *     id: string, party_id: string, name: string|null, cause: string, scope: list<string>, effective_at: string, expires_at: string|null, age_days: int, deadline: string|null, handling: State
 * }
 * @phpstan-type Audit array{
 *     id: string, business_id: string, business: string, partner: string|null, status: 'offered'|'accepted'|'operations', due_at: string, age_days: int, deadline: string|null, handling: State, overdue: bool
 * }
 * @phpstan-type StuckCartRelease array{
 *     checkout_id: string, party_id: string, investor: string|null, total: string, lines: int, settles_at: string, attempts: int,
 *     reason_code: string|null, last_attempted_at: string|null, age_days: int, deadline: string|null, handling: State
 * }
 * @phpstan-type UnpaidRaiseException array{
 *     id: string, business_id: string, business: string, title: string, amount: string, funded_at: string,
 *     reason: 'PAYOUT_SOURCE_UNAVAILABLE'|'OUTSIDE_MONEY_SIMULATION'|'NOT_OPENED', age_days: int, deadline: string, handling: State
 * }
 * @phpstan-type ScreeningMatch array{
 *     id: string, party_id: string, name: string, list: 'UN'|'OFAC'|'EU'|'PEP', entry: string, source: 'investor'|'business_person',
 *     business: string|null, verification_id: string|null, opened_at: string, age_days: int, deadline: null, handling: State
 * }
 * @phpstan-type LateComplaint array{
 *     id: string, reference: string, party_id: string, role: 'investor'|'business', customer: string, stage: 'acknowledge'|'resolve', due_at: string, age_days: int, deadline: string|null, handling: State
 * }
 */
final readonly class BrowseExceptions
{
    private const string ZONE = 'Africa/Kigali';

    /** The kinds of exception resolved on this queue; the others have their own remedy. */
    public const array RESOLVABLE = ['variance', 'halt', 'audit', 'disbursement', 'screening'];

    public function __construct(private ReconciliationStore $reconciliation, private AccountHolds $holds, private OverdueAudits $audits, private Complaints $complaints,
        private AuthorizeStaffPermission $staff, private CartCheckouts $checkouts, private ExceptionActions $actions, private UnpaidFundedRaises $raises,
        private ScreeningCases $screening) {}

    /**
     * @return array{variances: list<Variance>, halts: list<Halt>, audits: list<Audit>, complaints: list<LateComplaint>, cart_releases: list<StuckCartRelease>,
     *     disbursements: list<UnpaidRaiseException>, screenings: list<ScreeningMatch>, owners: list<Owner>}
     */
    public function handle(int $actorId): array
    {
        $this->staff->check($actorId, 'exceptions.view');
        $open = $this->open();
        // A possible sanctions or PEP match is Compliance's alone to see and clear (#817).
        if (! in_array('screening.clear', $this->staff->permissions($actorId), true)) {
            $open['screenings'] = [];
        }

        return [...$open, 'owners' => $this->actions->owners()];
    }

    /**
     * Whether this exception is in the queue now, unresolved.
     *
     * @param  'variance'|'halt'|'audit'|'complaint'|'cart_release'|'disbursement'|'screening'  $kind
     */
    public function isOpen(string $kind, string $subjectId): bool
    {
        $open = $this->open();
        $ids = match ($kind) {
            'variance' => array_column($open['variances'], 'id'),
            'halt' => array_column($open['halts'], 'id'),
            'audit' => array_column($open['audits'], 'id'),
            'complaint' => array_column($open['complaints'], 'id'),
            'cart_release' => array_column($open['cart_releases'], 'checkout_id'),
            'disbursement' => array_column($open['disbursements'], 'id'),
            'screening' => array_column($open['screenings'], 'id'),
        };

        return in_array(strtolower($subjectId), $ids, true);
    }

    /** @return array{variances: list<Variance>, halts: list<Halt>, audits: list<Audit>, complaints: list<LateComplaint>, cart_releases: list<StuckCartRelease>, disbursements: list<UnpaidRaiseException>,
     *     screenings: list<ScreeningMatch>} */
    private function open(): array
    {
        $now = CarbonImmutable::now(self::ZONE);
        $states = $this->actions->states();
        $handling = fn (string $kind, string $id): array => $states[$kind.':'.$id] ?? ['owner' => null, 'escalation' => null, 'resolution' => null];
        $resolved = fn (string $kind, string $id): bool => isset($states[$kind.':'.$id]) && $states[$kind.':'.$id]['resolution'] !== null;
        $kigali = fn (string $at): CarbonImmutable => CarbonImmutable::parse($at)->setTimezone(self::ZONE);
        $age = fn (CarbonImmutable $at): int => (int) $at->startOfDay()->diffInDays($now->startOfDay());

        $variances = [];
        foreach ($this->reconciliation->breaks($now) as $break) {
            if ($resolved('variance', $break['id'])) {
                continue;
            }
            $opened = $kigali($break['opened_at']);
            $variances[] = [...$break, 'opened_at' => $opened->toIso8601String(), 'age_days' => $age($opened),
                'deadline' => $opened->addDay()->toIso8601String(), 'handling' => $handling('variance', $break['id'])];
        }
        $halts = [];
        foreach ($this->holds->inForce($now) as $hold) {
            if ($resolved('halt', $hold['id'])) {
                continue;
            }
            $effective = $kigali($hold['effective_at']);
            $halts[] = [...$hold, 'effective_at' => $effective->toIso8601String(),
                'expires_at' => $hold['expires_at'] === null ? null : $kigali($hold['expires_at'])->toIso8601String(), 'age_days' => $age($effective),
                'deadline' => $hold['expires_at'] === null ? null : $kigali($hold['expires_at'])->toIso8601String(), 'handling' => $handling('halt', $hold['id'])];
        }

        $audits = [];
        foreach ($this->audits->flashOverdue($now) as $audit) {
            if ($resolved('audit', $audit['id'])) {
                continue;
            }
            $due = $kigali($audit['due_at']);
            $audits[] = [...$audit, 'due_at' => $due->toIso8601String(), 'age_days' => $age($due), 'deadline' => $due->toIso8601String(),
                'handling' => $handling('audit', $audit['id']), 'overdue' => true];
        }
        foreach ($this->audits->waitingForPartner($now) as $audit) {
            if ($resolved('audit', $audit['id'])) {
                continue;
            }
            $due = $kigali($audit['due_at']);
            $audits[] = [...$audit, 'due_at' => $due->toIso8601String(), 'age_days' => 0, 'deadline' => $due->toIso8601String(),
                'handling' => $handling('audit', $audit['id']), 'overdue' => false];
        }

        $complaints = [];
        foreach ($this->complaints->overdue($now) as $complaint) {
            $due = $kigali($complaint['due_at']);
            $complaints[] = [...$complaint, 'due_at' => $due->toIso8601String(), 'age_days' => $age($due), 'deadline' => $due->toIso8601String(),
                'handling' => $handling('complaint', $complaint['id'])];
        }

        $releases = [];
        foreach ($this->checkouts->stuck() as $release) {
            $due = $kigali($release['settles_at']);
            $releases[] = [...$release, 'settles_at' => $due->toIso8601String(), 'age_days' => $age($due), 'deadline' => $due->toIso8601String(),
                'handling' => $handling('cart_release', $release['checkout_id'])];
        }

        $disbursements = [];
        foreach ($this->raises->unopened($now) as $raise) {
            if ($resolved('disbursement', $raise['id'])) {
                continue;
            }
            $funded = $kigali($raise['funded_at']);
            $disbursements[] = [...$raise, 'funded_at' => $funded->toIso8601String(), 'age_days' => $age($funded), 'deadline' => $funded->toIso8601String(),
                'handling' => $handling('disbursement', $raise['id'])];
        }

        $screenings = [];
        foreach ($this->screening->open() as $case) {
            $opened = $kigali($case['opened_at']);
            $screenings[] = [...$case, 'opened_at' => $opened->toIso8601String(), 'age_days' => $age($opened), 'deadline' => null,
                'handling' => $handling('screening', $case['id'])];
        }

        return ['variances' => $variances, 'halts' => $halts, 'audits' => $audits, 'complaints' => $complaints, 'cart_releases' => $releases,
            'disbursements' => $disbursements, 'screenings' => $screenings];
    }
}
