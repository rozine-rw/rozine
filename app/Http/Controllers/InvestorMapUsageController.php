<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\AuthorizeActiveRole;
use App\Application\Map\MapPerkMeasures;
use App\Http\Requests\Investor\RecordMapUsageRequest;
use Illuminate\Http\Response;

/** Counts a use of the Portfolio map, once a day per kind (BRS v4.1 ADM-R13). */
class InvestorMapUsageController extends Controller
{
    public function __invoke(RecordMapUsageRequest $request, AuthorizeActiveRole $identity, MapPerkMeasures $measures): Response
    {
        $userId = (int) $request->user()?->getAuthIdentifier();
        $identity->context($userId, 'investor');
        $campaign = $request->validated('campaign_id');
        /** @var 'opened'|'raising'|'deal' $kind */
        $kind = (string) $request->validated('kind');
        $measures->record($userId, $kind, is_string($campaign) ? $campaign : null);

        return response()->noContent();
    }
}
