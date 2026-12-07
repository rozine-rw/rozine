<?php

declare(strict_types=1);

namespace App\Domain\Map;

use App\Domain\Operations\CommandRejection;

/**
 * What an Audit Partner records when pinning a business site on site (BRS v4.1 MAP-R01): the
 * phone's live GPS fix, inside Rwanda and accurate to 100 m, the street address and district, a
 * short name for the site, and whether it sells directly to people there (PRK-R01).
 *
 * @phpstan-type Pin array{label: string, latitude: string, longitude: string, accuracy_m: int, street: string, district: string, sells_direct: bool}
 */
final class SitePin
{
    public const int MAX_ACCURACY_M = 100;

    /** Rwanda's bounding box, with a small margin, so a fix taken elsewhere is refused. */
    public const array BOUNDS = ['south' => -2.9, 'north' => -1.0, 'west' => 28.8, 'east' => 31.0];

    public const array VISIBILITIES = ['exact', 'district', 'hidden'];

    /**
     * @param  array<string, mixed>  $input
     * @param  list<string>  $districts
     * @return Pin
     */
    public static function fromInput(array $input, array $districts): array
    {
        $errors = [];
        $latitude = $input['latitude'] ?? null;
        $longitude = $input['longitude'] ?? null;
        $accuracy = $input['accuracy'] ?? null;
        if (! is_numeric($latitude) || ! is_numeric($longitude) || ! is_numeric($accuracy) || (float) $accuracy < 0) {
            $errors['position'] = ['Allow location on this phone and try again.'];
        } elseif ((float) $latitude < self::BOUNDS['south'] || (float) $latitude > self::BOUNDS['north']
            || (float) $longitude < self::BOUNDS['west'] || (float) $longitude > self::BOUNDS['east']) {
            $errors['position'] = ['This location is outside Rwanda. Pin the site while you are there.'];
        } elseif ((float) $accuracy > self::MAX_ACCURACY_M) {
            $errors['position'] = ['The GPS fix is accurate to '.(int) ceil((float) $accuracy).' m. Step outside or wait a moment, then pin again (it must be within '.self::MAX_ACCURACY_M.' m).'];
        }
        $label = self::text($input['label'] ?? null);
        if ($label === '' || mb_strlen($label) > 80) {
            $errors['label'] = ['Name the site, for example "Kimihurura café".'];
        }
        $street = self::text($input['street'] ?? null);
        if ($street === '' || mb_strlen($street) > 160) {
            $errors['street'] = ['Enter the street address.'];
        }
        $district = self::text($input['district'] ?? null);
        if (! in_array($district, $districts, true)) {
            $errors['district'] = ['Choose the district.'];
        }
        $sellsDirect = $input['sells_direct'] ?? null;
        if (! is_bool($sellsDirect)) {
            $errors['sells_direct'] = ['Say whether the business sells directly to people here.'];
        }
        if ($errors !== []) {
            throw new CommandRejection('SITE_PIN_INVALID', 422, fieldErrors: $errors);
        }

        return ['label' => $label, 'latitude' => number_format((float) $latitude, 6, '.', ''), 'longitude' => number_format((float) $longitude, 6, '.', ''),
            'accuracy_m' => (int) ceil((float) $accuracy), 'street' => $street, 'district' => $district, 'sells_direct' => (bool) $sellsDirect];
    }

    private static function text(mixed $value): string
    {
        return is_string($value) ? trim((string) preg_replace('/\s+/u', ' ', $value)) : '';
    }
}
