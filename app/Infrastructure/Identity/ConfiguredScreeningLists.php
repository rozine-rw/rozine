<?php

declare(strict_types=1);

namespace App\Infrastructure\Identity;

use App\Application\Environment\EnvironmentIsolation;
use App\Application\Identity\Contracts\ScreeningLists;
use Illuminate\Support\Str;

/**
 * The stub screening list from `config/screening.php` (#817), used until a provider is chosen. A
 * name possibly matches an entry when both hold the same words, in any order, ignoring case,
 * accents and punctuation. On staging the list also holds `screening.staging_entries`, so QA can work
 * a held match on an existing test account; no other environment reads them.
 */
final class ConfiguredScreeningLists implements ScreeningLists
{
    private const array LISTS = ['UN', 'OFAC', 'EU', 'PEP'];

    public function __construct(private readonly EnvironmentIsolation $environment) {}

    public function matches(string $name): array
    {
        $words = self::words($name);
        if ($words === '') {
            return [];
        }
        $matches = [];
        $entries = [...(array) config('screening.entries', []),
            ...($this->environment->profile() === 'uat' ? (array) config('screening.staging_entries', []) : [])];
        foreach ($entries as $entry) {
            $list = is_array($entry) ? ($entry['list'] ?? null) : null;
            $listed = is_array($entry) && is_string($entry['name'] ?? null) ? $entry['name'] : '';
            if (in_array($list, self::LISTS, true) && self::words($listed) === $words) {
                $matches[] = ['list' => $list, 'entry' => $listed];
            }
        }

        return $matches;
    }

    private static function words(string $name): string
    {
        $words = preg_split('/[^a-z0-9]+/', Str::lower(Str::ascii($name)), -1, PREG_SPLIT_NO_EMPTY) ?: [];
        sort($words);

        return implode(' ', $words);
    }
}
