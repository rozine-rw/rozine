<?php

declare(strict_types=1);

use App\Domain\Primary\PrimaryDisclosure;

it('says there is no earnings fee only for a quote that charges none (QA #1055)', function (): void {
    expect(PrimaryDisclosure::points('Kivu Harvest', 2, 6, '13.5')[2])
        ->toBe('There is no fee on your earnings and no purchase fee: you receive the full return shown (BRS v4.1).')
        ->and(PrimaryDisclosure::points('Kivu Harvest', 2, 6, '13.5', chargesEarningsFee: true)[2])
        ->toBe('A fee on earnings is taken from the return in each payout, never from your principal, at the rate shown; there is no purchase fee.');
});
