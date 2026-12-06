<?php

declare(strict_types=1);

use App\Infrastructure\Business\EloquentStaffApplicationQueue;

it('shows capacity as unknown for a quote recorded without its cash-flow figures', function (): void {
    $capacity = new ReflectionMethod(EloquentStaffApplicationQueue::class, 'capacity');

    expect($capacity->invoke(null, null, '1000000', []))->toBe(['used_pct' => null, 'active_notes' => null, 'outstanding' => null, 'other_debts' => null])
        ->and($capacity->invoke(null, ['result' => ['cash_flow' => ['exposure_limit' => ['numerator' => '1', 'denominator' => '1']]]], '1000000', []))
        ->toBe(['used_pct' => null, 'active_notes' => null, 'outstanding' => null, 'other_debts' => null]);
});
