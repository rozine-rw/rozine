<?php

declare(strict_types=1);

namespace App\Application\Identity\Contracts;

/**
 * The sanctions (UN, OFAC, EU) and politically-exposed-person lists a name is screened against
 * (#817; BRS KYC-R04). A provider stands behind it once one is chosen; until then a stub list does.
 */
interface ScreeningLists
{
    /**
     * The list entries this name possibly matches, if any.
     *
     * @return list<array{list: 'UN'|'OFAC'|'EU'|'PEP', entry: string}>
     */
    public function matches(string $name): array;
}
