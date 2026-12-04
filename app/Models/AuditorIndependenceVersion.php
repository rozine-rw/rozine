<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\AuditorIndependenceVersionFactory;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @phpstan-import-type State from \App\Domain\Auditor\AuditorIndependence
 *
 * A declaration's version: the partner's own (`source` partner, `kind` declared, confirmed or
 * conflict) or, before 4 Dec 2026, a staff review (no `source`).
 *
 * @property string $review_id
 * @property int $revision
 * @property int $actor_user_id
 * @property string $reason
 * @property array{id: string, business_id: string, party_id: string, revision: int, state: State, source?: string, kind?: string} $snapshot
 */
class AuditorIndependenceVersion extends Model
{
    /** @use HasFactory<AuditorIndependenceVersionFactory> */
    use HasFactory, HasUlids;

    public const UPDATED_AT = null;

    /** @var list<string> */
    protected $guarded = ['*'];

    /** @var list<string> */
    protected $hidden = ['snapshot', 'reason'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['revision' => 'integer', 'snapshot' => 'encrypted:array', 'reason' => 'encrypted'];
    }
}
