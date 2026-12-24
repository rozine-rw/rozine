<?php

declare(strict_types=1);

namespace App\Infrastructure\Operations;

use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Identity\Contracts\StaffDirectoryStore;
use App\Application\Operations\Contracts\OperationJournal;
use App\Application\Operations\Contracts\PolicyChangeStore;
use App\Domain\Identity\IdentityViolation;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\OperationResult;
use App\Domain\Operations\PolicyChange;
use App\Models\User;
use Closure;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use stdClass;

/**
 * Policy changes and the founders' decisions, under the journal. The setting's row is locked before
 * its change, so two founders deciding at once apply the change exactly once.
 *
 * @phpstan-import-type Board from PolicyChangeStore
 * @phpstan-import-type Change from PolicyChangeStore
 * @phpstan-import-type Decision from PolicyChangeStore
 */
final class EloquentPolicyChangeStore implements PolicyChangeStore
{
    private const string PROPOSE = 'policies.change';

    private const string APPROVE = 'policies.approve';

    private const string POLICY_VERSION = 'policy-changes-2026-11-26.1';

    /** Decided changes the board lists, newest first. */
    private const int HISTORY = 20;

    public function __construct(private AuthorizeStaffPermission $staff, private OperationJournal $journal, private StaffDirectoryStore $directory) {}

    public function board(int $actorId): array
    {
        $this->staff->check($actorId, 'admin.open');
        $permissions = $this->staff->permissions($actorId);
        $settings = DB::table('policy_settings')->get()->keyBy('key');
        $pending = DB::table('policy_changes')->where('status', 'pending')->get()->keyBy('setting_key');
        $history = DB::table('policy_changes')->where('status', '<>', 'pending')->orderByDesc('decided_at')->orderByDesc('id')->limit(self::HISTORY)->get();
        $changes = $pending->values()->concat($history);
        $decisions = DB::table('policy_change_decisions')->whereIn('policy_change_id', $changes->pluck('id'))->orderBy('id')->get()->groupBy('policy_change_id');
        $names = User::query()->whereKey($changes->pluck('proposed_by_user_id')->concat($decisions->flatten()->pluck('user_id'))->unique()->all())->pluck('name', 'id');
        /** @return Change */
        $change = function (stdClass $row) use ($decisions, $names, $actorId): array {
            /** @var Collection<int, stdClass> $made */
            $made = $decisions[$row->id] ?? collect();

            return ['id' => (string) $row->id, 'key' => (string) $row->setting_key, 'from_value' => (int) $row->from_value, 'to_value' => (int) $row->to_value,
                'status' => (string) $row->status, 'reason' => (string) $row->reason, 'proposed_by' => (string) ($names[$row->proposed_by_user_id] ?? ''),
                'proposed_at' => self::time($row->created_at), 'decided_at' => $row->decided_at === null ? null : self::time($row->decided_at),
                'decisions' => array_values(array_map(fn (stdClass $decision): array => self::decisionRow($decision, (string) ($names[$decision->user_id] ?? '')),
                    $made->all())),
                'viewer_decided' => $made->contains(fn (stdClass $decision): bool => (int) $decision->user_id === $actorId)];
        };
        $impact = self::impact();
        $rows = [];
        foreach (PolicyChange::SETTINGS as $key => $setting) {
            $stored = $settings[$key] ?? null;
            $rows[] = ['key' => $key, 'tab' => $setting['tab'], 'unit' => $setting['unit'], 'value' => $stored === null ? $setting['default'] : (int) $stored->value,
                'min' => $setting['min'], 'max' => $setting['max'], 'step' => $setting['step'] ?? 1, 'options' => $setting['options'] ?? null,
                'zero' => $setting['zero'] ?? null, 'revision' => $stored === null ? 0 : (int) $stored->revision,
                'updated_at' => $stored === null ? '' : self::time($stored->updated_at), 'impact' => $impact[$key] ?? null,
                'pending' => isset($pending[$key]) ? $change($pending[$key]) : null];
        }

        return ['settings' => $rows, 'history' => array_values(array_map($change, $history->all())), 'approvals_needed' => PolicyChange::FOUNDER_APPROVALS,
            'can_propose' => in_array(self::PROPOSE, $permissions, true), 'can_approve' => in_array(self::APPROVE, $permissions, true)];
    }

    public function decided(string $changeId): array
    {
        return array_values(array_map(intval(...), DB::table('policy_change_decisions')->where('policy_change_id', $changeId)->orderBy('id')->pluck('user_id')->all()));
    }

    public function propose(int $actorId, string $key, string $value, string $reason, string $requestId): array
    {
        return $this->command($actorId, self::PROPOSE, 'policy.change.propose', $requestId, $key, $reason, ['key' => $key, 'value' => $value],
            function () use ($actorId, $key, $value, $reason): OperationResult {
                if (isset(PolicyChange::SETTINGS[$key])) {
                    DB::table('policy_settings')->insertOrIgnore(['key' => $key, 'value' => PolicyChange::SETTINGS[$key]['default'], 'revision' => 1, 'updated_at' => now()]);
                }
                $setting = DB::table('policy_settings')->where('key', $key)->lockForUpdate()->first();
                /** @var array<string, int> $inForce */
                $inForce = array_map(intval(...), DB::table('policy_settings')->pluck('value', 'key')->all());
                $problems = $setting === null ? ['key' => ['Choose a policy to change.']] : PolicyChange::problems($key, $value, (int) $setting->value, $inForce);
                if ($problems !== []) {
                    throw new CommandRejection('POLICY_VALUE_INVALID', 422, fieldErrors: $problems);
                }
                if (DB::table('policy_changes')->where('setting_key', $key)->where('status', 'pending')->exists()) {
                    throw new CommandRejection('POLICY_CHANGE_PENDING', 409);
                }
                $id = strtolower((string) Str::ulid());
                DB::table('policy_changes')->insert(['id' => $id, 'setting_key' => $key, 'from_value' => (int) $setting->value,
                    'to_value' => PolicyChange::value($value), 'reason' => $reason, 'proposed_by_user_id' => $actorId, 'status' => 'pending', 'created_at' => now()]);
                // A founder's own proposal is their approval (Erastus, 23 Dec 2026), so only the other founder is left to decide.
                // One approval never applies a change: every change needs FOUNDER_APPROVALS (two).
                if ($this->staff->currentlyHolds($actorId, self::APPROVE)) {
                    DB::table('policy_change_decisions')->insert(['policy_change_id' => $id, 'user_id' => $actorId, 'decision' => 'approve',
                        'reason' => $reason, 'created_at' => now()]);
                }

                return new OperationResult('POLICY_CHANGE_PROPOSED', ['policy_change_id' => $id, 'key' => $key, 'from_value' => (int) $setting->value,
                    'to_value' => PolicyChange::value($value), 'reason' => $reason], 1, [], self::POLICY_VERSION);
            });
    }

    public function decide(int $actorId, string $changeId, string $decision, string $reason, string $requestId): array
    {
        return $this->command($actorId, self::APPROVE, 'policy.change.decide', $requestId, $changeId, $reason, ['decision' => $decision],
            function () use ($actorId, $changeId, $decision, $reason): OperationResult {
                if (! in_array($decision, ['approve', 'reject'], true)) {
                    throw new CommandRejection('POLICY_DECISION_INVALID', 422);
                }
                $key = DB::table('policy_changes')->where('id', $changeId)->value('setting_key') ?? throw new CommandRejection('POLICY_CHANGE_NOT_FOUND', 404);
                $setting = DB::table('policy_settings')->where('key', $key)->lockForUpdate()->first();
                $change = DB::table('policy_changes')->where('id', $changeId)->lockForUpdate()->first();
                if ($setting === null || $change === null || $change->status !== 'pending') {
                    throw new CommandRejection('POLICY_CHANGE_CLOSED', 409);
                }
                if (DB::table('policy_change_decisions')->where('policy_change_id', $changeId)->where('user_id', $actorId)->exists()) {
                    throw new CommandRejection('POLICY_ALREADY_DECIDED', 409);
                }
                if ($decision === 'approve' && PolicyChange::outcome([...array_values(DB::table('policy_change_decisions')->where('policy_change_id', $changeId)
                    ->pluck('decision')->all()), 'approve']) === 'applied' && self::conflicts((string) $key, (int) $change->to_value)) {
                    throw new CommandRejection('POLICY_VALUE_CONFLICT', 409);
                }
                DB::table('policy_change_decisions')->insert(['policy_change_id' => $changeId, 'user_id' => $actorId, 'decision' => $decision,
                    'reason' => $reason, 'created_at' => now()]);
                /** @var list<'approve'|'reject'> $decisions */
                $decisions = DB::table('policy_change_decisions')->where('policy_change_id', $changeId)->pluck('decision')->all();
                $outcome = PolicyChange::outcome($decisions);
                if ($outcome !== 'pending') {
                    DB::table('policy_changes')->where('id', $changeId)->update(['status' => $outcome, 'decided_at' => now()]);
                }
                if ($outcome === 'applied') {
                    DB::table('policy_settings')->where('key', $key)->update(['value' => (int) $change->to_value, 'revision' => (int) $setting->revision + 1,
                        'updated_at' => now()]);
                }
                $this->owedDecisionNotices($actorId, $change, $outcome);

                return new OperationResult('POLICY_CHANGE_DECIDED', ['policy_change_id' => $changeId, 'key' => (string) $key, 'decision' => $decision,
                    'outcome' => $outcome, 'from_value' => (int) $change->from_value, 'to_value' => (int) $change->to_value, 'reason' => $reason], 1, [], self::POLICY_VERSION);
            });
    }

    public function awaiting(int $actorId): ?int
    {
        if (! $this->staff->currentlyHolds($actorId, self::APPROVE)) {
            return null;
        }

        return DB::table('policy_changes')->where('status', 'pending')->whereNotExists(fn ($decided) => $decided->from('policy_change_decisions')
            ->whereColumn('policy_change_decisions.policy_change_id', 'policy_changes.id')->where('policy_change_decisions.user_id', $actorId))->count();
    }

    public function recordNotices(array $approverIds): void
    {
        foreach (DB::table('policy_changes')->where('status', 'pending')->pluck('id') as $changeId) {
            $decided = array_map(intval(...), DB::table('policy_change_decisions')->where('policy_change_id', $changeId)->pluck('user_id')->all());
            foreach (array_diff($approverIds, $decided) as $userId) {
                DB::table('policy_change_notices')->insertOrIgnore(['policy_change_id' => $changeId, 'user_id' => $userId, 'event' => 'waiting',
                    'created_at' => now()]);
            }
        }
    }

    public function unsentNotices(): array
    {
        $rows = DB::table('policy_change_notices as notice')->join('policy_changes as change', 'change.id', 'notice.policy_change_id')
            ->leftJoin('policy_change_decisions as decision', fn ($join) => $join->whereRaw("notice.event = 'decision:' || decision.id"))
            ->whereNull('notice.sent_at')
            // A waiting notice is owed only while the change waits and the founder has not decided it.
            ->where(fn ($owed) => $owed->where('notice.event', '<>', 'waiting')->orWhere(fn ($waiting) => $waiting->where('change.status', 'pending')
                ->whereNotExists(fn ($made) => $made->from('policy_change_decisions as made')->whereColumn('made.policy_change_id', 'notice.policy_change_id')
                    ->whereColumn('made.user_id', 'notice.user_id'))))
            ->orderBy('notice.id')
            ->get(['notice.id', 'notice.user_id', 'notice.event', 'notice.outcome', 'change.setting_key', 'change.from_value', 'change.to_value',
                'change.reason as proposal_reason', 'change.proposed_by_user_id', 'decision.user_id as decided_by_user_id', 'decision.decision',
                'decision.reason as decision_reason']);
        $names = User::query()->whereKey($rows->pluck('proposed_by_user_id')->concat($rows->pluck('decided_by_user_id'))->filter()->unique()->all())
            ->pluck('name', 'id');

        return array_values(array_map(function (stdClass $row) use ($names): array {
            $waiting = $row->event === 'waiting';

            return ['id' => (int) $row->id, 'user_id' => (int) $row->user_id, 'kind' => $waiting ? 'waiting' : 'decided', 'key' => (string) $row->setting_key,
                'from_value' => (int) $row->from_value, 'to_value' => (int) $row->to_value,
                'by' => (string) ($names[$waiting ? $row->proposed_by_user_id : $row->decided_by_user_id] ?? ''),
                'decision' => $row->decision === 'reject' ? 'reject' : 'approve', 'outcome' => (string) ($row->outcome ?? 'pending'),
                'reason' => (string) ($waiting ? $row->proposal_reason : $row->decision_reason)];
        }, $rows->all()));
    }

    public function markNoticeSent(int $noticeId): void
    {
        DB::table('policy_change_notices')->where('id', $noticeId)->whereNull('sent_at')->update(['sent_at' => now()]);
    }

    /**
     * Records, with the decision, that the proposer and every other founder are owed an e-mail saying
     * who decided and whether the change is now in force, still waiting, or refused (Erastus, 23 Dec
     * 2026). The scheduler sends it; a replayed request decides nothing, so it records nothing.
     */
    private function owedDecisionNotices(int $actorId, stdClass $change, string $outcome): void
    {
        $decisionId = (int) DB::table('policy_change_decisions')->where('policy_change_id', $change->id)->where('user_id', $actorId)->value('id');
        $founders = array_map(fn (array $holder): int => $holder['id'], $this->directory->holders(self::APPROVE));
        foreach (array_diff(array_unique([(int) $change->proposed_by_user_id, ...$founders]), [$actorId]) as $userId) {
            DB::table('policy_change_notices')->insert(['policy_change_id' => $change->id, 'user_id' => $userId, 'event' => 'decision:'.$decisionId,
                'outcome' => $outcome, 'created_at' => now()]);
        }
    }

    /**
     * Checks the staff member's current permission under its account lock, then records the change in
     * the journal, which keeps the reason and replays a repeated request instead of applying it twice.
     *
     * @param  array<string, mixed>  $input
     * @param  Closure(): OperationResult  $operation
     * @return array<string, mixed>
     */
    private function command(int $actorId, string $permission, string $command, string $requestId, string $targetId, string $reason, array $input, Closure $operation): array
    {
        if (trim($reason) === '' || mb_strlen($reason) > 1000) {
            return ['status' => 'rejected', 'code' => 'CHANGE_REASON_REQUIRED', 'field_errors' => ['reason' => ['Give the reason for this change, in at most 1,000 characters.']], 'http_status' => 422];
        }

        try {
            return DB::transaction(fn (): array => $this->staff->handle($actorId, $permission, fn (): array => $this->journal->execute(
                'staff:'.$actorId, $actorId, $command, $requestId, 'policy.change', $targetId, [...$input, 'reason' => $reason],
                static function (): void {},
                static function () use ($operation): OperationResult {
                    try {
                        return $operation();
                    } catch (CommandRejection $rejection) {
                        throw $rejection->underPolicy(self::POLICY_VERSION);
                    }
                })), 3);
        } catch (CommandRejection $exception) {
            return ['status' => 'rejected', 'code' => $exception->reason, 'field_errors' => $exception->fieldErrors, 'http_status' => $exception->status];
        } catch (IdentityViolation $exception) {
            return ['status' => 'rejected', 'code' => $exception->reason, 'field_errors' => [], 'http_status' => $exception->status];
        }
    }

    /**
     * How many records already made keep the value they were made under when a setting changes, for
     * the settings whose records carry it: open complaints keep their deadlines, open resale listings
     * their end time and seller fee, Audit Partners their own weekly limit, and disbursements their
     * platform fee, Audit Partner share, listing and application fees, and raises not yet past their deadline keep it; every raise
     * keeps its unit price. Every other setting shows what it
     * affects in words only.
     *
     * @return array<string, int>
     */
    private static function impact(): array
    {
        $complaints = DB::table('complaints')->whereNotIn('id', DB::table('complaint_messages')->select('complaint_id')->where('resolves', true))->count();
        $listings = DB::table('secondary_listings')->where('state', 'open')->count();

        $disbursed = DB::table('disbursements')->count();
        $quotes = DB::table('business_application_quotes')->count();
        $raising = DB::table('business_campaigns')->where('expires_at', '>', now())->count();
        $withdrawals = DB::table('wallet_withdrawals')->count() + DB::table('business_withdrawals')->count();

        return ['complaint_acknowledge' => $complaints, 'complaint_resolve' => $complaints, 'resale_listing_days' => $listings,
            'cpa_weekly_limit' => DB::table('auditor_profiles')->count(), 'platform_fee' => $disbursed, 'cpa_share' => $disbursed, 'resale_fee' => $listings,
            'raise_days' => $raising,
            'cooling_off_hours' => DB::table('business_campaigns')->where('live_at', '<=', now())->where('expires_at', '>', now())->count(),
            'min_revenue' => $quotes, 'min_rating' => $quotes, 'max_notes' => $raising, 'listing_fee' => $disbursed, 'application_fee' => $disbursed,
            'withdrawal_daily_cap' => $withdrawals, 'withdrawal_fee' => $withdrawals,
            'repayment_fee' => DB::table('business_repayments')->count(), 'unit_price' => DB::table('business_campaigns')->count()];
    }

    /**
     * Whether applying this value now would break a pair that must stay ordered, because the other
     * setting of the pair changed since the proposal.
     */
    private static function conflicts(string $key, int $value): bool
    {
        /** @var array<string, int> $inForce */
        $inForce = array_map(intval(...), DB::table('policy_settings')->pluck('value', 'key')->all());

        return PolicyChange::problems($key, (string) $value, -1, $inForce) !== [];
    }

    /** @return Decision */
    private static function decisionRow(stdClass $decision, string $by): array
    {
        return ['by' => $by, 'decision' => $decision->decision === 'reject' ? 'reject' : 'approve', 'reason' => (string) $decision->reason,
            'at' => self::time($decision->created_at)];
    }

    private static function time(mixed $value): string
    {
        return now()->parse((string) $value)->utc()->toIso8601String();
    }
}
