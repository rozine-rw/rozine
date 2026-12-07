<?php

declare(strict_types=1);

namespace Tests\Support;

use App\Application\Identity\FreezeAccount;
use App\Models\User;
use Illuminate\Support\Str;
use RuntimeException;

/** Freezes and releases an account the way Compliance does from its 360 (#812). */
final class AccountFreezeFixture
{
    public static function officer(): User
    {
        $user = User::factory()->withTwoFactor()->create();
        StaffFixture::provision($user, ['compliance'], 'Account freeze duty.');

        return $user;
    }

    public static function freeze(string $partyId, ?User $officer = null, string $reason = 'Provider fraud alert FA-2291 on the payout destination.'): User
    {
        return self::run('freeze', $partyId, $officer, $reason);
    }

    public static function release(string $partyId, ?User $officer = null, string $reason = 'Provider closed FA-2291 as a false positive.'): User
    {
        return self::run('release', $partyId, $officer, $reason);
    }

    /** @param 'freeze'|'release' $command */
    private static function run(string $command, string $partyId, ?User $officer, string $reason): User
    {
        $officer ??= self::officer();
        $result = app(FreezeAccount::class)->{$command}($officer->id, $partyId, $reason, (string) Str::uuid());
        if ($result['status'] !== 'completed') {
            throw new RuntimeException($result['code']);
        }

        return $officer;
    }
}
