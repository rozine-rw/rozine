<?php

declare(strict_types=1);

/*
 * Sanctions and PEP screening (#817; BRS KYC-R04). Until a screening provider is chosen, these
 * entries stand in for the UN, OFAC and EU sanctions lists and the PEP list, so a test name is
 * blocked end to end. A provider replaces the stub behind the same screening contract.
 */
return [
    'entries' => [
        ['list' => 'UN', 'name' => 'Sanctions Test Person'],
        ['list' => 'OFAC', 'name' => 'Ofac Test Person'],
        ['list' => 'EU', 'name' => 'Eu Test Person'],
        ['list' => 'PEP', 'name' => 'Exposed Test Person'],
    ],
    // Staging only: approved QA accounts the hourly sweep flags, so QA can work a held match
    // without submitting a new identity check (QA #817, 4 Dec 2026). A resolved case never reopens,
    // so a fresh retest needs a fresh account. Never read in production.
    'staging_entries' => [
        ['list' => 'UN', 'name' => 'QA KYC Tester 3'],
        ['list' => 'UN', 'name' => 'Walk Three Again'],
    ],
];
