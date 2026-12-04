<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;

/**
 * @phpstan-import-type State from \App\Domain\Auditor\FlashFieldVisit
 *
 * @property string $id
 * @property string $assignment_id
 * @property string $business_id
 * @property string $party_id
 * @property int $auditor_user_id
 * @property int $revision
 * @property string $stage
 * @property string|null $outcome
 * @property State $state
 * @property CarbonImmutable|null $checked_in_at
 * @property CarbonImmutable|null $fieldwork_completed_at
 * @property CarbonImmutable|null $findings_recorded_at
 * @property CarbonImmutable|null $sealed_at
 * @property string|null $seal_sha256
 */
class FlashAuditVisit extends Model
{
    use HasUlids;

    /** @var list<string> */
    protected $guarded = ['*'];

    /** @var list<string> */
    protected $hidden = ['state'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['revision' => 'integer', 'auditor_user_id' => 'integer', 'state' => 'encrypted:array', 'checked_in_at' => 'immutable_datetime',
            'fieldwork_completed_at' => 'immutable_datetime', 'findings_recorded_at' => 'immutable_datetime', 'sealed_at' => 'immutable_datetime'];
    }
}
