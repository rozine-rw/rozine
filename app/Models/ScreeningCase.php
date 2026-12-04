<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

/**
 * A possible sanctions or PEP list match on one person (#817; BRS KYC-R04), written once. Compliance
 * clears it on Exceptions; until then it holds the person's identity approval.
 *
 * @property string $id
 * @property string $party_id
 * @property 'investor'|'business_person' $source
 * @property string|null $business_id
 * @property string $name
 * @property 'UN'|'OFAC'|'EU'|'PEP' $list
 * @property string $entry
 * @property CarbonImmutable $opened_at
 */
class ScreeningCase extends Model
{
    use HasUlids;

    public $timestamps = false;

    /** @var list<string> */
    protected $guarded = ['*'];

    /** The reference staff see for a case on Exceptions and on the person's records. */
    public static function reference(string $caseId): string
    {
        return 'SCR-'.Str::upper(Str::substr($caseId, -6));
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['opened_at' => 'immutable_datetime'];
    }
}
