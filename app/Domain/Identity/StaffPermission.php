<?php

declare(strict_types=1);

namespace App\Domain\Identity;

final class StaffPermission
{
    /**
     * The design's capabilities no role holds, and why: `not_built` until the console has the
     * command (a capacity override, record edit and ledger correction as a linked entry under
     * ADM-R02), and `by_rule` where BRS v2.0 bars every role, Superadmin included (ledger and audit
     * entries are never deleted). Freezing an account is built (#812), so it is held, not withheld.
     */
    private const WITHHELD = ['capacity.adjust' => 'not_built', 'records.edit' => 'not_built',
        'ledger.correct' => 'not_built', 'records.delete' => 'by_rule'];

    /**
     * The console's roles from most to least privileged, as the matrix lists them. A founder approves
     * policy changes (26 Nov 2026), and usually holds another role beside it. The CMA supervisor
     * (ADM-R06, #818) only reads, and holds no other role, so their account can change nothing.
     */
    private const ORDER = ['superadmin', 'founder', 'compliance', 'approver', 'treasury', 'analyst', 'supervisor'];

    /** @return list<string> */
    public static function roles(): array
    {
        return self::ORDER;
    }

    /** @return list<array{key: string, roles: list<string>, withheld: string}> */
    public static function withheld(): array
    {
        return array_map(fn (string $key, string $why): array => ['key' => $key, 'roles' => [], 'withheld' => $why],
            array_keys(self::WITHHELD), array_values(self::WITHHELD));
    }

    /**
     * @param  list<string>  $roles
     * @return list<string>
     */
    public static function normalizeRoles(array $roles): array
    {
        foreach ($roles as $role) {
            if (! in_array($role, self::ORDER, true)) {
                throw new IdentityViolation('STAFF_ROLE_INVALID', 422);
            }
        }
        $roles = array_values(array_unique($roles));
        if (in_array('supervisor', $roles, true) && count($roles) > 1) {
            throw new IdentityViolation('STAFF_ROLE_EXCLUSIVE', 422);
        }
        sort($roles);

        return $roles;
    }
}
