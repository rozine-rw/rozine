<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;

/**
 * One staff change of a CMA sandbox feature switch (13 Dec 2026): the feature turned on or off, with
 * its written reason. Never changed or deleted; a feature's state is its latest row.
 *
 * @property string $id
 * @property string $feature
 * @property bool $enabled
 * @property string $reason
 * @property int $changed_by_user_id
 * @property string $operation_id
 * @property CarbonImmutable $changed_at
 */
class PlatformFeatureSwitch extends Model
{
    use HasUlids;

    public $timestamps = false;

    protected $dateFormat = 'Y-m-d H:i:s.uP';

    /** @var list<string> */
    protected $guarded = ['*'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['enabled' => 'boolean', 'changed_at' => 'immutable_datetime', 'changed_by_user_id' => 'integer'];
    }
}
