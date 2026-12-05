<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\AuthorizeActiveRole;
use App\Application\Perks\ManageInvestorPerks;
use App\Http\Requests\Auditor\ConfirmInvestorPerkRequest;
use Illuminate\Http\JsonResponse;

/**
 * The Audit Partner confirms a business's drafted investor perk on site, with their authenticator
 * code (BRS v4.1 PRK-R02). It answers the business's perks.
 */
class AuditorInvestorPerkController extends Controller
{
    public function __construct(private AuthorizeActiveRole $identity, private ManageInvestorPerks $perks) {}

    public function confirm(ConfirmInvestorPerkRequest $request): JsonResponse
    {
        $userId = (int) $request->user()?->getAuthIdentifier();
        $revision = (int) $this->identity->context($userId, 'auditor')['context_revision'];

        return response()->json(['perks' => $this->perks->confirm($userId, $revision, (string) $request->route('assignment'),
            (string) $request->route('perk'), (string) $request->validated('code'))]);
    }
}
