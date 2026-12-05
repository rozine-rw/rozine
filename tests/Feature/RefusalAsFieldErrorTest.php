<?php

declare(strict_types=1);

use App\Application\Operations\RefusalAsFieldError;
use App\Domain\Operations\CommandRejection;
use Illuminate\Validation\ValidationException;

it('answers the command, names a known refusal on its field and passes any other on', function (): void {
    expect(RefusalAsFieldError::run(fn (): string => 'saved', 'answer', []))->toBe('saved');

    $errors = null;
    try {
        RefusalAsFieldError::run(fn () => throw new CommandRejection('PERK_ANSWER_CLOSED', 409), 'answer', ['PERK_ANSWER_CLOSED' => 'Too late.']);
    } catch (ValidationException $error) {
        $errors = $error->errors();
    }
    expect($errors)->toBe(['answer' => ['Too late.']]);

    $fields = null;
    try {
        RefusalAsFieldError::run(fn () => throw new CommandRejection('PERK_INVALID', 422, fieldErrors: ['percent' => ['Too high.']]), 'perk', []);
    } catch (ValidationException $error) {
        $fields = $error->errors();
    }
    expect($fields)->toBe(['percent' => ['Too high.']]);

    expect(fn () => RefusalAsFieldError::run(fn () => throw new CommandRejection('OTHER', 409), 'answer', ['PERK_ANSWER_CLOSED' => 'Too late.']))
        ->toThrow(CommandRejection::class, 'OTHER');
});
