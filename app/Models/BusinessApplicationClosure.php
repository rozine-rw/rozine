<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;

/**
 * A submitted application that closed itself because it can never be released (#820), written once.
 *
 * @property string $id
 * @property string $business_application_id
 * @property string $business_id
 * @property string $reason_code
 * @property CarbonImmutable $closed_at
 */
class BusinessApplicationClosure extends Model
{
    use HasUlids;

    public $timestamps = false;

    /** @var list<string> */
    protected $guarded = ['*'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['closed_at' => 'immutable_datetime'];
    }
}
