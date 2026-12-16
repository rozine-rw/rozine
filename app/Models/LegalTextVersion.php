<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;

/**
 * One saved version of a legal text (16 Dec 2026): its whole wording, digest, author and note, and
 * once published, who published it and when. Never changed otherwise, and never deleted.
 *
 * @property string $id
 * @property string $text
 * @property string $version
 * @property string $body
 * @property string $sha256
 * @property string $note
 * @property int $saved_by_user_id
 * @property string $operation_id
 * @property CarbonImmutable $saved_at
 * @property int|null $published_by_user_id
 * @property CarbonImmutable|null $published_at
 */
class LegalTextVersion extends Model
{
    use HasUlids;

    public $timestamps = false;

    protected $dateFormat = 'Y-m-d H:i:s.uP';

    /** @var list<string> */
    protected $guarded = ['*'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['saved_at' => 'immutable_datetime', 'published_at' => 'immutable_datetime',
            'saved_by_user_id' => 'integer', 'published_by_user_id' => 'integer'];
    }
}
