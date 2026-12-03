<?php

declare(strict_types=1);

namespace App\Application\Identity;

use App\Application\Identity\Contracts\Complaints;

/**
 * `complaint.acknowledge` (`complaints.answer`, BRS v4.1 CMP-R03): staff acknowledge a complaint as
 * its own step, which stops its 4-hour clock; the customer gets an in-app notice that it was received.
 */
final readonly class AcknowledgeComplaint
{
    public function __construct(private Complaints $complaints) {}

    /** @return array<string, mixed> */
    public function handle(int $staffId, string $requestId, string $complaintId): array
    {
        return $this->complaints->acknowledge($staffId, $requestId, $complaintId);
    }
}
