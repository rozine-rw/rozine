<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\AuthorizeActiveRole;
use App\Application\Map\ManageBusinessSites;
use App\Http\Requests\Auditor\PinBusinessSiteRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * A business's verified locations (BRS v4.1 MAP-R01), pinned by the Audit Partner on site during an
 * accepted assignment there. Each write answers the business's current sites.
 */
class AuditorBusinessSiteController extends Controller
{
    public function __construct(private AuthorizeActiveRole $identity, private ManageBusinessSites $sites) {}

    public function store(PinBusinessSiteRequest $request): JsonResponse
    {
        [$userId, $revision] = $this->reader($request);
        $replaces = $request->validated('replaces');

        return response()->json(['sites' => $this->sites->pin($userId, $revision, (string) $request->route('assignment'),
            is_string($replaces) ? $replaces : null, $request->pinInput(), (string) $request->validated('request_id'))]);
    }

    public function close(Request $request): JsonResponse
    {
        [$userId, $revision] = $this->reader($request);

        return response()->json(['sites' => $this->sites->close($userId, $revision, (string) $request->route('assignment'), (string) $request->route('site'))]);
    }

    /** @return array{0: int, 1: int} */
    private function reader(Request $request): array
    {
        $userId = (int) $request->user()?->getAuthIdentifier();

        return [$userId, (int) $this->identity->context($userId, 'auditor')['context_revision']];
    }
}
