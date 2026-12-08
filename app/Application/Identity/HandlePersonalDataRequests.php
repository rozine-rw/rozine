<?php

declare(strict_types=1);

namespace App\Application\Identity;

use App\Application\Identity\Contracts\PersonalDataRequests;
use App\Domain\Identity\PersonalDataInventory;

/**
 * Personal-data requests (BRS v4.2 OD-33; Law N° 058/2021): the person asks for a copy of their
 * data or for its deletion, and Compliance (`personal_data.handle`) answers from its queue, with
 * the data inventory beside it.
 *
 * @phpstan-import-type Result from PersonalDataRequests
 * @phpstan-import-type PersonRequest from PersonalDataRequests
 * @phpstan-import-type QueueRequest from PersonalDataRequests
 * @phpstan-import-type Category from PersonalDataInventory
 */
final readonly class HandlePersonalDataRequests
{
    public function __construct(private PersonalDataRequests $requests) {}

    /** @return list<PersonRequest> */
    public function forPerson(int $userId): array
    {
        return $this->requests->forPerson($userId);
    }

    /**
     * @param  'export'|'erasure'  $kind
     * @return Result
     */
    public function open(int $userId, string $kind, string $requestId): array
    {
        return $this->requests->open($userId, $kind, $requestId);
    }

    /**
     * @param  'export'|'erasure'  $kind
     * @return Result
     */
    public function log(int $staffId, string $email, string $kind, ?string $note, string $requestId): array
    {
        return $this->requests->log($staffId, $email, $kind, $note, $requestId);
    }

    /** @return array{requests: list<QueueRequest>, inventory: list<Category>, retention_years: int, answer_days: int} */
    public function queue(int $staffId): array
    {
        return ['requests' => $this->requests->queue($staffId), 'inventory' => PersonalDataInventory::categories(),
            'retention_years' => PersonalDataInventory::RETENTION_YEARS, 'answer_days' => PersonalDataInventory::ANSWER_DAYS];
    }

    /** @return array<string, mixed> */
    public function copyForStaff(int $staffId, string $id): array
    {
        return $this->requests->copyForStaff($staffId, $id);
    }

    /** @return array<string, mixed>|null */
    public function copyForPerson(int $userId): ?array
    {
        return $this->requests->copyForPerson($userId);
    }

    /** @return Result */
    public function complete(int $staffId, string $id, string $requestId): array
    {
        return $this->requests->complete($staffId, $id, $requestId);
    }

    /** @return Result */
    public function refuse(int $staffId, string $id, string $reason, string $requestId): array
    {
        return $this->requests->refuse($staffId, $id, $reason, $requestId);
    }
}
