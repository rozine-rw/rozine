<?php

declare(strict_types=1);

namespace App\Application\Perks;

use App\Application\Perks\Contracts\InvestorPerks;
use RuntimeException;

/**
 * A scan at a business where the Investor holds two notes with different perks, each with a use
 * left: they choose which one to use (BRS v4.1 PRK-R05). Nothing was logged.
 *
 * @phpstan-import-type Perk from InvestorPerks
 */
final class PerkChoiceRequired extends RuntimeException
{
    /** @param  list<Perk>  $perks */
    public function __construct(public readonly array $perks)
    {
        parent::__construct('PERK_CHOOSE');
    }
}
