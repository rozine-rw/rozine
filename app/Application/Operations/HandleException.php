<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Operations\Contracts\ExceptionActions;

/**
 * `exception.assign`, `exception.escalate` and `exception.resolve` (`exceptions.view`, #813; BRS
 * ADM-R04, LED-R05): staff give an open exception an owner, escalate it with a reason, or resolve a
 * variance, halt, overdue audit or unpaid raise (#810) with a written resolution, which closes it. A complaint is resolved
 * on Complaints and a stuck cart release by retrying it, so neither is resolved here. A possible
 * sanctions or PEP match (#817; BRS KYC-R04) is worked and cleared only by Compliance (`screening.clear`).
 */
final readonly class HandleException
{
    public const array KINDS = ['variance', 'halt', 'audit', 'complaint', 'cart_release', 'disbursement', 'screening'];

    public function __construct(private ExceptionActions $actions, private BrowseExceptions $exceptions, private AuthorizeStaffPermission $staff) {}

    /** @return array<string, mixed> */
    public function assign(int $staffId, string $requestId, string $kind, string $subjectId, mixed $ownerId): array
    {
        if (! is_int($ownerId) && ! (is_string($ownerId) && ctype_digit($ownerId))) {
            return self::refused('owner', 'Choose who owns it.');
        }

        return $this->step($staffId, $requestId, $kind, $subjectId, 'assign', (int) $ownerId, null);
    }

    /** @return array<string, mixed> */
    public function escalate(int $staffId, string $requestId, string $kind, string $subjectId, mixed $reason): array
    {
        return $this->step($staffId, $requestId, $kind, $subjectId, 'escalate', null, is_string($reason) ? trim($reason) : '');
    }

    /** @return array<string, mixed> */
    public function resolve(int $staffId, string $requestId, string $kind, string $subjectId, mixed $resolution): array
    {
        if (! in_array($kind, BrowseExceptions::RESOLVABLE, true)) {
            return ['status' => 'rejected', 'code' => 'RESOLVED_ELSEWHERE', 'field_errors' => [], 'http_status' => 409];
        }

        return $this->step($staffId, $requestId, $kind, $subjectId, 'resolve', null, is_string($resolution) ? trim($resolution) : '');
    }

    /**
     * @param  'assign'|'escalate'|'resolve'  $action
     * @return array<string, mixed>
     */
    private function step(int $staffId, string $requestId, string $kind, string $subjectId, string $action, ?int $ownerId, ?string $note): array
    {
        if (! in_array($kind, self::KINDS, true)) {
            return ['status' => 'rejected', 'code' => 'EXCEPTION_NOT_OPEN', 'field_errors' => [], 'http_status' => 404];
        }
        if ($kind === 'screening' && ! $this->staff->currentlyHolds($staffId, 'screening.clear')) {
            return ['status' => 'rejected', 'code' => 'SCREENING_CLEARANCE_REQUIRED', 'field_errors' => [], 'http_status' => 403];
        }

        return $this->actions->record($staffId, $requestId, $kind, $subjectId, $action, $ownerId, $note, fn (): bool => $this->exceptions->isOpen($kind, $subjectId));
    }

    /** @return array<string, mixed> */
    private static function refused(string $field, string $message): array
    {
        return ['status' => 'rejected', 'code' => 'VALIDATION_FAILED', 'field_errors' => [$field => [$message]], 'http_status' => 422];
    }
}
