<?php

declare(strict_types=1);

namespace App\Models;

use App\Casts\StoredFile;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;

/**
 * @property string $id
 * @property string $visit_id
 * @property string $label
 * @property string $media_type
 * @property int $size_bytes
 * @property string $sha256
 * @property string $content
 * @property array{latitude: float, longitude: float, accuracy_m: int, distance_m: int} $location
 * @property CarbonImmutable $captured_at
 * @property CarbonImmutable $created_at
 */
class FlashAuditPhoto extends Model
{
    use HasUlids;

    public const UPDATED_AT = null;

    /** @var list<string> */
    protected $guarded = ['*'];

    /** @var list<string> */
    protected $hidden = ['content', 'location'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['size_bytes' => 'integer', 'content' => StoredFile::class, 'location' => 'encrypted:array', 'captured_at' => 'immutable_datetime', 'created_at' => 'immutable_datetime'];
    }
}
