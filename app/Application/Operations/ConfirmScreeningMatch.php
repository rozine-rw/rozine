<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Identity\Contracts\AccountFreezes;
use App\Application\Identity\Contracts\ScreeningCases;
use App\Application\Operations\Contracts\ExceptionActions;
use App\Models\ScreeningCase;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * Compliance confirms a sanctions or PEP match as a true match (#817 QA; BRS KYC-R04), apart from
 * clearing a false positive. One request closes the case on Exceptions with the written reason,
 * records the confirmation, which keeps holding the person's identity approval, and freezes the
 * account unless it is frozen already. Only Compliance (`screening.clear` and `accounts.freeze`).
 */
final readonly class ConfirmScreeningMatch
{
    private const array LISTS = ['UN' => 'UN sanctions list', 'OFAC' => 'OFAC sanctions list', 'EU' => 'EU sanctions list', 'PEP' => 'politically exposed persons list'];

    public function __construct(private ExceptionActions $actions, private BrowseExceptions $exceptions, private AuthorizeStaffPermission $staff,
        private ScreeningCases $screening, private AccountFreezes $freezes) {}

    /** @return array<string, mixed> */
    public function handle(int $staffId, string $requestId, string $caseId, mixed $reason): array
    {
        $reason = is_string($reason) ? trim($reason) : '';
        if (! $this->staff->currentlyHolds($staffId, 'screening.clear') || ! $this->staff->currentlyHolds($staffId, 'accounts.freeze')) {
            return ['status' => 'rejected', 'code' => 'SCREENING_CLEARANCE_REQUIRED', 'field_errors' => [], 'http_status' => 403];
        }
        if ($reason === '') {
            return ['status' => 'rejected', 'code' => 'VALIDATION_FAILED', 'field_errors' => ['reason' => ['Write why this is a true match. It is recorded with your name.']], 'http_status' => 422];
        }
        $case = $this->screening->find($caseId);
        if ($case === null) {
            return ['status' => 'rejected', 'code' => 'EXCEPTION_NOT_OPEN', 'field_errors' => [], 'http_status' => 404];
        }

        try {
            return DB::transaction(function () use ($staffId, $requestId, $caseId, $reason, $case): array {
                $closed = $this->actions->record($staffId, $requestId, 'screening', strtolower($caseId), 'resolve', null,
                    'Confirmed match. '.$reason, fn (): bool => $this->exceptions->isOpen('screening', strtolower($caseId)));
                if ($closed['status'] !== 'completed') {
                    return $closed;
                }
                $this->screening->confirm($caseId, $staffId, $reason);
                if (! $this->freezes->isFrozen($case['party_id'])) {
                    $frozen = $this->freezes->freeze($staffId, $case['party_id'], 'Confirmed match on the '.self::LISTS[$case['list']].' ('
                        .ScreeningCase::reference(strtolower($caseId)).'): '.$reason, $requestId);
                    if ($frozen['status'] !== 'completed') {
                        throw new RuntimeException($frozen['code']);
                    }
                }

                return $closed;
            });
        } catch (RuntimeException $failure) {
            return ['status' => 'rejected', 'code' => $failure->getMessage(), 'field_errors' => [], 'http_status' => 409];
        }
    }
}
