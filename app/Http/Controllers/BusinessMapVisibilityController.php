<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\AuthorizeActiveRole;
use App\Application\Map\ManageBusinessSites;
use App\Domain\Operations\CommandRejection;
use App\Http\Requests\Business\ChooseMapVisibilityRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

/** Saves how much of the business's verified locations investors see (BRS v4.1 MAP-R01), then goes back. */
class BusinessMapVisibilityController extends Controller
{
    public function __construct(private AuthorizeActiveRole $identity) {}

    public function update(ChooseMapVisibilityRequest $request, ManageBusinessSites $sites): RedirectResponse
    {
        $userId = (int) $request->user()?->getAuthIdentifier();
        $revision = (int) ($request->validated('identity_context_revision') ?? $this->identity->context($userId, 'business')['context_revision']);
        try {
            $sites->choose($userId, $revision, (string) $request->route('business'), (string) $request->validated('map_visibility'));
        } catch (CommandRejection $rejection) {
            if (! in_array($rejection->reason, ['ACTION_FORBIDDEN', 'MANDATE_REQUIRED'], true)) {
                throw $rejection;
            }
            throw ValidationException::withMessages(['map_visibility' => ['You do not have permission to change the map setting.']]);
        }

        return back();
    }
}
