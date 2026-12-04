<?php

declare(strict_types=1);

namespace App\Domain\Auditor;

use App\Domain\Operations\CommandRejection;
use App\Domain\Underwriting\ExactFinancialValue;

/**
 * The on-site steps of a Flash audit (BRS v4.1 AUD-R07, with the evidence rules of AUD-R03 and the
 * ISRS 4400 agreed-upon procedures): check in at the premises with live location, then fieldwork
 * (in-app camera photos inside the premises geofence, a stock count and value with any difference
 * explained, the ledgers reconciled against the statements), then findings with a pass, concern or
 * fail outcome, then the seal. A partner who cannot get in (the business was closed or entry was
 * refused) records that instead, with their live location; it seals at once as a red flag.
 *
 * @phpstan-type Position array{latitude: float, longitude: float, accuracy_m: int}
 * @phpstan-type Fieldwork array{stock_counted: string|null, stock_declared: string|null, stock_note: string, ledgers: string|null, ledgers_note: string}
 * @phpstan-type State array{check_in: array{latitude: float, longitude: float, accuracy_m: int, at: string}|null, fieldwork: Fieldwork, findings: array{outcome: string, summary: string}|null, no_access: array{reason: string, note: string, position: Position, at: string}|null}
 */
final class FlashFieldVisit
{
    /** The steps the partner sees, in order. "accepted" is the assignment's own state before check-in. */
    public const array STEPS = ['accepted', 'checked_in', 'fieldwork', 'findings', 'sealed'];

    public const array OUTCOMES = ['pass', 'concern', 'fail'];

    /** Outcomes that alert Rozine as a red flag and tell the business's holders (AUD-R07, SEC alerts). */
    public const array SERIOUS = ['fail', 'no_access'];

    public const array NO_ACCESS_REASONS = ['closed', 'refused', 'not_found'];

    public const array PHOTO_LABELS = ['premises', 'stock', 'records', 'other'];

    /** Photos the fieldwork needs before it can be completed. */
    public const array REQUIRED_PHOTOS = ['premises', 'stock'];

    /** A photo must be taken within this distance of the check-in (BRS AUD-R03 geofence, VIS-R01 300 m). */
    public const int GEOFENCE_M = 300;

    /** The widest location fix accepted for a check-in or a photo. */
    public const int MAX_ACCURACY_M = 500;

    public const int MAX_PHOTOS = 20;

    public const int MAX_PHOTO_BYTES = 6_000_000;

    /** @return State */
    public static function initial(): array
    {
        return ['check_in' => null, 'fieldwork' => ['stock_counted' => null, 'stock_declared' => null, 'stock_note' => '', 'ledgers' => null, 'ledgers_note' => ''],
            'findings' => null, 'no_access' => null];
    }

    /**
     * A live location fix from the partner's device.
     *
     * @return Position
     */
    public static function position(mixed $latitude, mixed $longitude, mixed $accuracy): array
    {
        if (! is_numeric($latitude) || ! is_numeric($longitude) || ! is_numeric($accuracy)
            || abs((float) $latitude) > 90 || abs((float) $longitude) > 180 || (float) $accuracy < 0) {
            throw new CommandRejection('FLASH_VISIT_LOCATION_REQUIRED', 422, fieldErrors: ['location' => ['Allow location so your live position can be logged.']]);
        }
        if ((float) $accuracy > self::MAX_ACCURACY_M) {
            throw new CommandRejection('FLASH_VISIT_LOCATION_IMPRECISE', 422, fieldErrors: ['location' => ['Your location is not precise enough. Step outside or turn on precise location, then try again.']]);
        }

        return ['latitude' => round((float) $latitude, 6), 'longitude' => round((float) $longitude, 6), 'accuracy_m' => (int) ceil((float) $accuracy)];
    }

    /**
     * Great-circle distance in whole metres.
     *
     * @param  array{latitude: float, longitude: float}  $from
     * @param  array{latitude: float, longitude: float}  $to
     */
    public static function distance(array $from, array $to): int
    {
        $earth = 6_371_000;
        $lat1 = deg2rad($from['latitude']);
        $lat2 = deg2rad($to['latitude']);
        $dLat = $lat2 - $lat1;
        $dLng = deg2rad($to['longitude'] - $from['longitude']);
        $a = sin($dLat / 2) ** 2 + cos($lat1) * cos($lat2) * sin($dLng / 2) ** 2;

        return (int) round(2 * $earth * asin(min(1.0, sqrt($a))));
    }

    /**
     * Where a photo was taken, measured from the check-in. Outside the geofence it is refused.
     *
     * @param  array{latitude: float, longitude: float}  $checkIn
     * @param  Position  $taken
     */
    public static function photoDistance(array $checkIn, array $taken): int
    {
        $distance = self::distance($checkIn, $taken);
        // A fix's own uncertainty is allowed for, so a phone with a wide fix at the door is not refused.
        if ($distance - min($taken['accuracy_m'], 100) > self::GEOFENCE_M) {
            throw new CommandRejection('FLASH_VISIT_OUTSIDE_PREMISES', 422, fieldErrors: ['photo' => ['This photo was taken '.$distance.' m from where you checked in. Take it at the business.']]);
        }

        return $distance;
    }

    /**
     * The fieldwork as saved so far. Every field may be blank while the partner works.
     *
     * @param  array<string, mixed>  $input
     * @return Fieldwork
     */
    public static function draft(array $input): array
    {
        $amount = function (mixed $value, string $field): ?string {
            if ($value === null || $value === '') {
                return null;
            }
            $digits = is_int($value) ? (string) $value : (is_string($value) ? str_replace([',', ' '], '', $value) : '');
            if (preg_match('/^\d{1,13}$/', $digits) !== 1) {
                throw new CommandRejection('FLASH_VISIT_INPUT_INVALID', 422, fieldErrors: [$field => ['Enter a whole amount in RWF.']]);
            }

            return ltrim($digits, '0') === '' ? '0' : ltrim($digits, '0');
        };
        $ledgers = $input['ledgers'] ?? null;
        if ($ledgers !== null && ! in_array($ledgers, ['reconciled', 'exceptions'], true)) {
            throw new CommandRejection('FLASH_VISIT_INPUT_INVALID', 422, fieldErrors: ['ledgers' => ['Choose whether the ledgers reconcile.']]);
        }

        return ['stock_counted' => $amount($input['stock_counted'] ?? null, 'stock_counted'), 'stock_declared' => $amount($input['stock_declared'] ?? null, 'stock_declared'),
            'stock_note' => self::text($input['stock_note'] ?? '', 'stock_note', 1000), 'ledgers' => $ledgers,
            'ledgers_note' => self::text($input['ledgers_note'] ?? '', 'ledgers_note', 1000)];
    }

    /**
     * The counted value less the declared value, or null until both are entered.
     *
     * @param  Fieldwork  $fieldwork
     */
    public static function difference(array $fieldwork): ?string
    {
        if ($fieldwork['stock_counted'] === null || $fieldwork['stock_declared'] === null) {
            return null;
        }

        return (string) ExactFinancialValue::amount($fieldwork['stock_counted'])->minus(ExactFinancialValue::amount($fieldwork['stock_declared']));
    }

    /**
     * What still keeps the fieldwork open, as field errors. Empty when it can be completed.
     *
     * @param  Fieldwork  $fieldwork
     * @param  list<string>  $photoLabels
     * @return array<string, list<string>>
     */
    public static function openItems(array $fieldwork, array $photoLabels): array
    {
        $errors = [];
        $missing = array_values(array_diff(self::REQUIRED_PHOTOS, $photoLabels));
        if ($missing !== []) {
            $errors['photos'] = ['Take the '.implode(' and ', $missing).' photo'.(count($missing) > 1 ? 's' : '').' with the in-app camera.'];
        }
        if ($fieldwork['stock_counted'] === null) {
            $errors['stock_counted'] = ['Enter the value of the stock you counted.'];
        }
        if ($fieldwork['stock_declared'] === null) {
            $errors['stock_declared'] = ['Enter the stock value the business declared or its records show.'];
        }
        $difference = self::difference($fieldwork);
        if ($difference !== null && $difference !== '0' && mb_strlen(trim($fieldwork['stock_note'])) < 10) {
            $errors['stock_note'] = ['Explain the difference between the counted and declared stock.'];
        }
        if ($fieldwork['ledgers'] === null) {
            $errors['ledgers'] = ['Record whether the ledgers reconcile with the statements.'];
        } elseif ($fieldwork['ledgers'] === 'exceptions' && mb_strlen(trim($fieldwork['ledgers_note'])) < 10) {
            $errors['ledgers_note'] = ['Describe each exception you found in the ledgers.'];
        }

        return $errors;
    }

    /** @return array{outcome: string, summary: string} */
    public static function findings(mixed $outcome, mixed $summary): array
    {
        if (! in_array($outcome, self::OUTCOMES, true)) {
            throw new CommandRejection('FLASH_VISIT_INPUT_INVALID', 422, fieldErrors: ['outcome' => ['Choose pass, concern or fail.']]);
        }
        $text = self::text($summary, 'summary', 2000);
        if ($outcome !== 'pass' && mb_strlen(trim($text)) < 20) {
            throw new CommandRejection('FLASH_VISIT_INPUT_INVALID', 422, fieldErrors: ['summary' => ['Describe what you found, in at least a sentence.']]);
        }

        return ['outcome' => $outcome, 'summary' => trim($text)];
    }

    /** @return array{reason: string, note: string} */
    public static function noAccess(mixed $reason, mixed $note): array
    {
        if (! in_array($reason, self::NO_ACCESS_REASONS, true)) {
            throw new CommandRejection('FLASH_VISIT_INPUT_INVALID', 422, fieldErrors: ['reason' => ['Say why you could not get in.']]);
        }
        $text = trim(self::text($note, 'note', 1000));
        if (mb_strlen($text) < 10) {
            throw new CommandRejection('FLASH_VISIT_INPUT_INVALID', 422, fieldErrors: ['note' => ['Say what you saw and who you spoke to.']]);
        }

        return ['reason' => $reason, 'note' => $text];
    }

    /** The step the partner is on, from the stored stage (null before check-in). */
    public static function current(?string $stage): string
    {
        return match ($stage) {
            null => 'accepted',
            'checked_in' => 'checked_in',
            'fieldwork' => 'fieldwork',
            'findings' => 'findings',
            'sealed' => 'sealed',
            default => throw new CommandRejection('FLASH_VISIT_STAGE_INVALID', 409),
        };
    }

    public static function require(?string $stage, string $expected): void
    {
        if (self::current($stage) !== $expected) {
            throw new CommandRejection('FLASH_VISIT_STEP_NOT_OPEN', 409);
        }
    }

    private static function text(mixed $value, string $field, int $max): string
    {
        if (! is_string($value) || mb_strlen($value) > $max || preg_match('//u', $value) !== 1 || preg_match('/[\x{0000}-\x{0008}\x{000B}\x{000C}\x{000E}-\x{001F}\x{007F}]/u', $value) === 1) {
            throw new CommandRejection('FLASH_VISIT_INPUT_INVALID', 422, fieldErrors: [$field => ['Use plain text of at most '.$max.' characters.']]);
        }

        return $value;
    }
}
