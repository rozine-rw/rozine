<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\AuthorizeActiveRole;
use App\Application\Perks\ReviewPerkClaims;
use App\Http\Requests\Auditor\DecidePerkClaimRequest;
use App\Http\Requests\Auditor\ResumePerkRequest;
use App\Http\Resources\PerkClaimResource;
use Illuminate\Http\JsonResponse;

/**
 * The perk check at a visit (BRS v4.1 PRK-R06, VIS-R01 step 15): the Audit Partner marks each
 * claim Upheld or Not upheld, and lifts a pause once staff are briefed and the code is displayed.
 */
class AuditorPerkClaimController extends Controller
{
    public function __construct(private AuthorizeActiveRole $identity, private ReviewPerkClaims $claims) {}

    public function decide(DecidePerkClaimRequest $request): JsonResponse
    {
        [$userId, $revision, $assignment] = $this->reader($request->user()?->getAuthIdentifier(), (string) $request->route('assignment'));
        $decision = $request->validated('decision') === 'upheld' ? 'upheld' : 'not_upheld';

        return response()->json(['perk_check' => PerkClaimResource::forPartner($assignment,
            $this->claims->decide($userId, $revision, $assignment, (string) $request->route('claim'), $decision))]);
    }

    public function resume(ResumePerkRequest $request): JsonResponse
    {
        [$userId, $revision, $assignment] = $this->reader($request->user()?->getAuthIdentifier(), (string) $request->route('assignment'));

        return response()->json(['perk_check' => PerkClaimResource::forPartner($assignment,
            $this->claims->resume($userId, $revision, $assignment, (string) $request->route('pause')))]);
    }

    /** @return array{int, int, string} */
    private function reader(mixed $identifier, string $assignment): array
    {
        $userId = (int) $identifier;

        return [$userId, (int) $this->identity->context($userId, 'auditor')['context_revision'], $assignment];
    }
}
