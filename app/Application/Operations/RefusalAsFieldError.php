<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Domain\Operations\CommandRejection;
use Closure;
use Illuminate\Validation\ValidationException;

/**
 * Runs a command for a browser form: a refusal with field errors shows them on their fields, a
 * refusal it names becomes a message on one field, and any other goes on to the usual handler.
 */
final class RefusalAsFieldError
{
    /**
     * @template TResult
     *
     * @param  Closure(): TResult  $command
     * @param  array<string, string>  $messages  refusal code to the person's words
     * @return TResult
     *
     * @throws ValidationException
     */
    public static function run(Closure $command, string $field, array $messages): mixed
    {
        try {
            return $command();
        } catch (CommandRejection $rejection) {
            if ($rejection->fieldErrors !== []) {
                throw ValidationException::withMessages($rejection->fieldErrors);
            }
            $message = $messages[$rejection->reason] ?? null;
            if ($message === null) {
                throw $rejection;
            }
            throw ValidationException::withMessages([$field => [$message]]);
        }
    }
}
