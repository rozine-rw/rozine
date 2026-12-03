<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The freeze fields every account 360 carries (#812): the freeze in force, attributed, every freeze
 * and release newest first, and the Freeze or Reactivate action for a viewer who holds
 * `accounts.freeze` on the web console. The API reads the state but does not offer the commands.
 *
 * @phpstan-import-type Freeze from \App\Application\Identity\Contracts\AccountFreezes
 * @phpstan-import-type FreezeEntry from \App\Application\Identity\Contracts\AccountFreezes
 *
 * @phpstan-type Fields array{freeze: Freeze|null, trail: list<FreezeEntry>}
 */
class StaffAccountFreezeResource extends JsonResource
{
    /** How each kind of entry reads on the 360's restrictions trail. */
    private const ACTIONS = [
        'freeze' => ['code' => 'account.freeze', 'label' => 'Account frozen', 'tone' => 'red'],
        'release' => ['code' => 'account.release', 'label' => 'Account reactivated', 'tone' => 'green'],
    ];

    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var array{party_id: string, fields: Fields|null, permissions: list<string>} $resource */
        $resource = $this->resource;
        $fields = $resource['fields'];
        $freeze = $fields['freeze'] ?? null;
        $may = ! $request->routeIs('api.*') && $fields !== null && in_array('accounts.freeze', $resource['permissions'], true);
        $action = fn (string $name): array => ['url' => route('staff.accounts.'.$name, ['party' => $resource['party_id']], false), 'method' => 'post'];

        return ['freeze' => $freeze, 'release_blocked' => null,
            'restrictions' => array_map(fn (array $entry): array => ['id' => $entry['id'], 'at' => $entry['at'], 'actor' => $entry['actor'], 'kind' => $entry['kind'],
                'action' => self::ACTIONS[$entry['kind']], 'reason' => $entry['reason']], $fields['trail'] ?? []),
            'actions' => ! $may ? (object) [] : ($freeze === null ? ['freeze' => $action('freeze')] : ['release' => $action('release')])];
    }
}
