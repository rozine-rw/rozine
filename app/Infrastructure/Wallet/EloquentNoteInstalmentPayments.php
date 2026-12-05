<?php

declare(strict_types=1);

namespace App\Infrastructure\Wallet;

use App\Application\Business\Contracts\NoteInstalmentPayments;
use App\Models\BusinessRepayment;
use Carbon\CarbonImmutable;

/**
 * An instalment is paid on the Kigali day of the first repayment that names it.
 */
final class EloquentNoteInstalmentPayments implements NoteInstalmentPayments
{
    private const string ZONE = 'Africa/Kigali';

    public function paidOn(string $noteId): array
    {
        $paidOn = [];
        foreach (BusinessRepayment::query()->where('note_id', strtolower($noteId))->orderBy('id')->get() as $repayment) {
            $on = CarbonImmutable::parse((string) $repayment->payload['recorded_at'])->setTimezone(self::ZONE)->toDateString();
            /** @var list<int> $indexes */
            $indexes = $repayment->payload['instalment_indexes'];
            foreach ($indexes as $index) {
                $paidOn[$index] ??= $on;
            }
        }

        return $paidOn;
    }
}
