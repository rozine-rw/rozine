<?php

declare(strict_types=1);

use App\Domain\Primary\PrimaryDisclosure;

it('says there is no earnings fee only for a quote that charges none (QA #1055)', function (): void {
    expect(PrimaryDisclosure::points('Kivu Harvest', 2, 6, '13.5', '5000')[2])
        ->toBe('There is no fee on your earnings and no purchase fee: you receive the full return shown (BRS v4.1).')
        ->and(PrimaryDisclosure::points('Kivu Harvest', 2, 6, '13.5', '5000', chargesEarningsFee: true)[2])
        ->toBe('A fee on earnings is taken from the return in each payout, never from your principal, at the rate shown; there is no purchase fee.');
});

it('states each paper at the raise\'s own unit price (QA #1238)', function (): void {
    expect(PrimaryDisclosure::points('Kivu Harvest Ltd', 3, 3, '11.0', '10000')[0])
        ->toBe('You buy 3 commercial papers of RWF 10,000 principal each in Kivu Harvest Ltd, repaid monthly over 3 months.')
        ->and(PrimaryDisclosure::points('Kivu Harvest Ltd', 1, 6, '13.5', '5000')[0])
        ->toBe('You buy 1 commercial paper of RWF 5,000 principal in Kivu Harvest Ltd, repaid monthly over 6 months.');
});

it('carries a new version for the unit-price wording, so holds reserved under the old one are requoted (QA #1238)', function (): void {
    expect(PrimaryDisclosure::VERSION)->toBe('primary-disclosure-2026-12-26');
});
