<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Your personal data on the profile settings page (BRS v4.2 OD-33): your requests, newest first,
 * whether you may ask for a copy or for deletion now (one open request of each kind at a time),
 * and the download of your copy while it is open.
 *
 * @phpstan-import-type PersonRequest from \App\Application\Identity\Contracts\PersonalDataRequests
 */
class PersonalDataRequestsResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var list<PersonRequest> $requests */
        $requests = $this->resource;
        $open = fn (string $kind): bool => array_filter($requests, fn (array $row): bool => $row['kind'] === $kind && $row['status'] === 'received') !== [];
        $copy = array_filter($requests, fn (array $row): bool => $row['kind'] === 'export' && $row['copy_until'] !== null && $row['copy_until'] > now('UTC')->toIso8601String());

        return ['requests' => $requests,
            'may' => ['export' => ! $open('export'), 'erasure' => ! $open('erasure')],
            'store' => ['url' => route('personal-data.store', [], false), 'method' => 'post'],
            'copy' => $copy === [] ? null : ['url' => route('personal-data.copy', [], false), 'method' => 'get']];
    }
}
