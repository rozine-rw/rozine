<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Operations\SearchConsole;
use App\Http\Requests\Staff\SearchConsoleRequest;
use App\Http\Resources\StaffSearchResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * The Command+K search of every console page (`admin.open`; Erastus, 25 Dec 2026). Each viewer finds
 * only what their own pages show them, and nothing can be changed from it.
 */
class StaffSearchController extends Controller
{
    public function records(SearchConsoleRequest $request, SearchConsole $search): StaffSearchResource
    {
        $query = (string) $request->validated('q');

        return new StaffSearchResource([...$search->handle((int) $request->user()?->getAuthIdentifier(), $query), 'query' => $query]);
    }

    public function settings(Request $request, SearchConsole $search): JsonResponse
    {
        return response()->json(['contract_version' => 'staff-search-settings-v1', ...$search->settings((int) $request->user()?->getAuthIdentifier())]);
    }
}
