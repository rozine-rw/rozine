<?php

declare(strict_types=1);

namespace App\Application\Payments;

/**
 * Which movements the test payment provider fails on purpose, so the CMA demo can show a declined
 * deposit, a returned withdrawal and a failed disbursement on demand (BRS v4.2 OD-34). A movement
 * fails when it is one of the chosen kinds and its whole-RWF amount ends in one of the chosen
 * endings; the ending `*` fails every amount. Every other provider fails nothing on purpose.
 */
final readonly class DeliberatePaymentFailures
{
    /**
     * @param  list<PaymentMovement>  $movements
     * @param  list<string>  $amountEndings
     */
    public function __construct(public array $movements = [], public array $amountEndings = []) {}

    public static function none(): self
    {
        return new self;
    }

    /**
     * Reads `app.payment_test_failures`; unknown movements and malformed endings are dropped, so a
     * typo fails less rather than more.
     *
     * @param  array<array-key, mixed>  $config
     */
    public static function fromConfig(array $config): self
    {
        $strings = fn (mixed $values): array => is_array($values) ? array_values(array_filter($values, is_string(...))) : [];
        $movements = array_values(array_filter(array_map(PaymentMovement::tryFrom(...), $strings($config['movements'] ?? null))));
        $endings = array_values(array_filter($strings($config['amounts_ending_in'] ?? null),
            fn (string $ending): bool => preg_match('/^(\*|[0-9]{1,12})$/D', $ending) === 1));

        return new self($movements, $endings);
    }

    public function fails(PaymentMovement $movement, string $amount): bool
    {
        if (! in_array($movement, $this->movements, true)) {
            return false;
        }

        return array_any($this->amountEndings, fn (string $ending): bool => $ending === '*' || str_ends_with($amount, $ending));
    }
}
