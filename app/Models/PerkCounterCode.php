<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;

/**
 * A perk location's counter code (BRS v4.1 PRK-R04): the QR the owner prints for the till. It is
 * only ever replaced, which stops it working at once.
 *
 * @property string $id
 * @property string $business_id
 * @property string $site_id
 * @property string $token
 * @property int $issued_by_user_id
 * @property CarbonImmutable $issued_at
 * @property CarbonImmutable|null $replaced_at
 */
class PerkCounterCode extends Model
{
    use HasUlids;

    public $timestamps = false;

    /** @var list<string> */
    protected $guarded = ['*'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['issued_by_user_id' => 'integer', 'issued_at' => 'immutable_datetime', 'replaced_at' => 'immutable_datetime'];
    }
}
