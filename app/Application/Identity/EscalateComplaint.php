<?php

declare(strict_types=1);

namespace App\Application\Identity;

use App\Application\Identity\Contracts\Complaints;
use App\Domain\Identity\Complaint;

/**
 * `complaint.escalate` (`complaints.answer`, BRS v4.1 CMP-R03): staff escalate an open complaint to
 * the Compliance Officer and then the board, each once and in that order, with the reason recorded
 * under their name. Staff who handle complaints are e-mailed.
 */
final readonly class EscalateComplaint
{
    public function __construct(private Complaints $complaints) {}

    /** @return array<string, mixed> */
    public function handle(int $staffId, string $requestId, string $complaintId, mixed $level, mixed $reason): array
    {
        if (! in_array($level, Complaint::ESCALATION_LEVELS, true)) {
            return ['status' => 'rejected', 'code' => 'VALIDATION_FAILED', 'field_errors' => ['level' => ['Choose who it goes to.']], 'http_status' => 422];
        }

        return $this->complaints->escalate($staffId, $requestId, $complaintId, $level, Complaint::body($reason));
    }
}
