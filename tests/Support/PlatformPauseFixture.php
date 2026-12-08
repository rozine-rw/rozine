<?php

declare(strict_types=1);

namespace Tests\Support;

use App\Application\Operations\PausePlatform;
use App\Domain\Operations\PlatformSwitch;
use App\Models\User;
use Illuminate\Support\Str;
use RuntimeException;

/** Pauses and resumes a platform switch the way Compliance does from App Control (BRS v4.2 OD-30). */
final class PlatformPauseFixture
{
    /** Pauses the switch (or one business) and returns the pause id. */
    public static function pause(PlatformSwitch $switch, ?string $businessId = null, ?User $officer = null, string $reason = 'Provider outage INC-88 under review.'): string
    {
        $officer ??= AccountFreezeFixture::officer();
        $result = app(PausePlatform::class)->pause($officer->id, $switch->value, $businessId, $reason, (string) Str::uuid());
        if ($result['status'] !== 'completed') {
            throw new RuntimeException($result['code']);
        }

        return (string) $result['data']['pause_id'];
    }

    public static function resume(string $pauseId, ?User $officer = null, string $reason = 'Provider confirmed INC-88 resolved.'): void
    {
        $officer ??= AccountFreezeFixture::officer();
        $result = app(PausePlatform::class)->resume($officer->id, $pauseId, $reason, (string) Str::uuid());
        if ($result['status'] !== 'completed') {
            throw new RuntimeException($result['code']);
        }
    }
}
