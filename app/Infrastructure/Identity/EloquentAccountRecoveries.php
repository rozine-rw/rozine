<?php

declare(strict_types=1);

namespace App\Infrastructure\Identity;

use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Identity\Contracts\AccountRecoveries;
use App\Application\Operations\Contracts\OperationJournal;
use App\Domain\Identity\ActiveRolePolicy;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\OperationResult;
use App\Models\IdentityAuditEvent;
use App\Models\StaffAccount;
use App\Models\User;
use App\Notifications\Account\AccountRecovered;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;

/**
 * Recoveries journalled as `account.two_factor_reset` and `account.email_change` on the user, so a
 * replay of one request id sees one effect, each with its identity audit event (which the Users
 * page's identity history shows). The account row is locked while it changes. The person is
 * emailed once the change commits.
 *
 * @phpstan-import-type RecoveryResult from AccountRecoveries
 */
final readonly class EloquentAccountRecoveries implements AccountRecoveries
{
    public function __construct(private AuthorizeStaffPermission $staff, private OperationJournal $journal) {}

    public function resetTwoFactor(int $staffUserId, int $userId, string $reason, string $requestId): array
    {
        return $this->command($staffUserId, 'account.two_factor_reset', $userId, ['reason' => $reason], $requestId,
            fn (User $user, string $operationId): OperationResult => $this->reset($staffUserId, $user, $reason, $requestId));
    }

    public function changeEmail(int $staffUserId, int $userId, string $email, string $reason, string $requestId): array
    {
        return $this->command($staffUserId, 'account.email_change', $userId, ['email' => $email, 'reason' => $reason], $requestId,
            fn (User $user, string $operationId): OperationResult => $this->change($staffUserId, $user, $email, $reason, $requestId));
    }

    public function recoverable(int $staffUserId, int $userId): bool
    {
        return $staffUserId !== $userId && User::query()->whereKey($userId)->whereNull('closed_at')->exists()
            && ! StaffAccount::query()->where('user_id', $userId)->exists();
    }

    /**
     * @param  array<string, string>  $input
     * @param  \Closure(User, string): OperationResult  $step
     * @return RecoveryResult
     */
    private function command(int $staffUserId, string $command, int $userId, array $input, string $requestId, \Closure $step): array
    {
        try {
            return $this->journaled($staffUserId, $command, $userId, $input, $requestId, $step);
        } catch (CommandRejection $rejection) {
            return ['status' => 'rejected', 'code' => $rejection->reason, 'data' => []];
        }
    }

    /**
     * The command under the staff member's journal, in one transaction. A refusal the journal raises
     * before the step runs, such as a reused request id, is thrown.
     *
     * @param  array<string, string>  $input
     * @param  \Closure(User, string): OperationResult  $step
     * @return RecoveryResult
     */
    private function journaled(int $staffUserId, string $command, int $userId, array $input, string $requestId, \Closure $step): array
    {
        return DB::transaction(fn (): array => $this->staff->handle($staffUserId, 'accounts.recover', function () use ($staffUserId, $command, $userId, $input, $requestId, $step): array {
            $recorded = $this->journal->execute('staff:'.$staffUserId, $staffUserId, $command, $requestId, 'user', (string) $userId, $input,
                function (): void {}, function (string $operationId) use ($staffUserId, $userId, $input, $step): OperationResult {
                    if (trim($input['reason']) === '') {
                        throw new CommandRejection('REASON_REQUIRED', 422);
                    }
                    $user = User::query()->lockForUpdate()->find($userId) ?? throw new CommandRejection('USER_NOT_FOUND', 404);
                    match (true) {
                        $user->id === $staffUserId => throw new CommandRejection('OWN_ACCOUNT'),
                        $user->isClosed() => throw new CommandRejection('ACCOUNT_CLOSED'),
                        StaffAccount::query()->where('user_id', $user->id)->exists() => throw new CommandRejection('ACCOUNT_IS_STAFF'),
                        default => null,
                    };

                    return $step($user, $operationId);
                });

            return ['status' => (string) $recorded['status'], 'code' => (string) $recorded['code'], 'data' => (array) $recorded['data']];
        }), 3);
    }

    private function reset(int $staffUserId, User $user, string $reason, string $requestId): OperationResult
    {
        if ($user->two_factor_secret === null && $user->two_factor_confirmed_at === null) {
            throw new CommandRejection('TWO_FACTOR_NOT_SET');
        }
        $user->forceFill(['two_factor_secret' => null, 'two_factor_recovery_codes' => null, 'two_factor_confirmed_at' => null])->save();
        $at = $this->signOut($user);
        $this->audit($staffUserId, $user, 'account.two_factor_reset', $reason, $requestId, ['two_factor' => true], ['two_factor' => false]);
        DB::afterCommit(fn () => $user->notifyNow(new AccountRecovered('two_factor', $at, route('login'))));

        return new OperationResult('TWO_FACTOR_RESET', ['user_id' => $user->id], 1);
    }

    private function change(int $staffUserId, User $user, string $email, string $reason, string $requestId): OperationResult
    {
        $email = mb_strtolower(trim($email));
        if (filter_var($email, FILTER_VALIDATE_EMAIL) === false || mb_strlen($email) > 255) {
            throw new CommandRejection('EMAIL_INVALID', 422);
        }
        $old = (string) $user->email;
        if (mb_strtolower($old) === $email) {
            throw new CommandRejection('EMAIL_UNCHANGED', 422);
        }
        if (User::query()->whereRaw('lower(email) = ?', [$email])->exists()) {
            throw new CommandRejection('EMAIL_TAKEN');
        }
        $user->forceFill(['email' => $email, 'email_verified_at' => null])->save();
        $at = $this->signOut($user);
        $this->audit($staffUserId, $user, 'account.email_change', $reason, $requestId, ['email' => $old], ['email' => $email, 'email_verified' => false]);
        DB::afterCommit(function () use ($user, $old, $email, $at): void {
            $mail = new AccountRecovered('email', $at, route('login'), $email);
            $user->notifyNow($mail);
            Notification::route('mail', $old)->notifyNow($mail);
        });

        return new OperationResult('EMAIL_CHANGED', ['user_id' => $user->id], 1);
    }

    /** Ends every session and API token, so whoever holds them is signed out. */
    private function signOut(User $user): CarbonImmutable
    {
        DB::table('sessions')->where('user_id', $user->id)->delete();
        $user->tokens()->delete();

        return CarbonImmutable::now('UTC')->startOfSecond();
    }

    /**
     * @param  array<string, mixed>  $before
     * @param  array<string, mixed>  $after
     */
    private function audit(int $staffUserId, User $user, string $action, string $reason, string $requestId, array $before, array $after): void
    {
        (new IdentityAuditEvent)->forceFill([
            'id' => strtolower((string) Str::ulid()), 'actor_key' => 'staff:'.$staffUserId, 'actor_user_id' => $staffUserId,
            'target_type' => 'user', 'target_id' => (string) $user->id, 'action' => $action, 'reason' => trim($reason), 'request_id' => $requestId,
            'request_hash' => hash('sha256', json_encode([$user->id, $action, $after], JSON_THROW_ON_ERROR)),
            'before' => $before, 'after' => $after, 'result' => ['status' => 'completed'], 'policy_version' => ActiveRolePolicy::POLICY_VERSION,
        ])->save();
    }
}
