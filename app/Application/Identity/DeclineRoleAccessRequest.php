<?php

declare(strict_types=1);

namespace App\Application\Identity;

use App\Application\Identity\Contracts\RoleAccessRequests;

/**
 * `identity.access.decline` (#620): staff who grant a role decline a launcher request for it with
 * the reason the person is sent. The request itself never changes; the decline is a record of its
 * own, and the person corrects their details and applies again from the launcher's card.
 */
final readonly class DeclineRoleAccessRequest
{
    public function __construct(private RoleAccessRequests $requests) {}

    /**
     * The outcome code: ACCESS_REQUEST_DECLINED, or why it was refused.
     */
    public function handle(int $actorId, string $accessRequestId, string $reason, string $requestId): string
    {
        /** @var array{code: string} $result */
        $result = $this->requests->decline($actorId, $accessRequestId, $reason, $requestId);

        return $result['code'];
    }
}
