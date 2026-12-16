<?php

declare(strict_types=1);

namespace App\Infrastructure\Operations;

use App\Application\Operations\Contracts\PolicySettings;
use App\Domain\Operations\PolicyChange;
use Carbon\CarbonImmutable;
use DateTimeInterface;
use Illuminate\Support\Facades\DB;

final class EloquentPolicySettings implements PolicySettings
{
    public function value(string $key): int
    {
        $value = DB::table('policy_settings')->where('key', $key)->value('value');

        return $value === null ? PolicyChange::SETTINGS[$key]['default'] : (int) $value;
    }

    public function valueAt(string $key, DateTimeInterface $at): int
    {
        $later = DB::table('policy_changes')->where('setting_key', $key)->where('status', 'applied')
            ->where('decided_at', '>', CarbonImmutable::instance($at)->utc()->format('Y-m-d H:i:s.uP'))
            ->orderBy('decided_at')->orderBy('id')->value('from_value');

        return $later === null ? $this->value($key) : (int) $later;
    }

    public function values(): array
    {
        $stored = DB::table('policy_settings')->pluck('value', 'key');
        $values = [];
        foreach (PolicyChange::SETTINGS as $key => $setting) {
            $values[$key] = isset($stored[$key]) ? (int) $stored[$key] : $setting['default'];
        }

        return $values;
    }

    public function holdingCapPercent(string $partyId): int
    {
        $institution = $partyId !== '' && DB::table('institutional_investors')->where('party_id', $partyId)->exists();

        return $this->value($institution ? 'institution_cap_percent' : 'investor_cap_percent');
    }
}
