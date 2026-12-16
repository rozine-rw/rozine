<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\LegalTextLibrary;
use App\Application\Identity\PublishLegalTexts;
use App\Http\Requests\Staff\EditLegalTextRequest;
use App\Http\Requests\Staff\PublishLegalTextRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

/**
 * App Control's Legal texts card (16 Dec 2026): publish the Terms and Privacy Notice, or the Audit
 * Partner engagement terms, as this release of the code carries them, with a written reason recorded
 * with the staff member's name (`consent.documents.record`). The same click works on staging and
 * production, so no environment needs a terminal step. A refusal comes back on the reason field.
 */
class StaffLegalTextController extends Controller
{
    private const array MESSAGES = [
        'STAFF_PERMISSION_REQUIRED' => 'Your account cannot publish legal texts. Compliance or a founder can.',
        'VERSION_CONFLICT' => 'Someone published just now. Refresh the page.',
        'DOCUMENT_VERSION_CONFLICT' => 'This version was published before with different wording. The text needs a new version number.',
    ];

    public function publish(PublishLegalTextRequest $request, PublishLegalTexts $texts): RedirectResponse
    {
        /** @var 'consent'|'auditor_terms' $text */
        $text = (string) $request->validated('text');
        $result = $texts->publish((int) $request->user()?->getAuthIdentifier(), $text, 'app-control', (string) $request->validated('reason'));
        if ($result['status'] !== 'completed') {
            throw ValidationException::withMessages(['reason' => [self::MESSAGES[$result['code']] ?? 'We could not publish this. Try again.']]);
        }
        Inertia::flash('toast', ['type' => 'success', 'message' => __(str_ends_with($result['code'], 'ALREADY_PUBLISHED')
            ? 'This version is already live. Nothing changed.' : 'Published. Users are asked to accept the new version from now on.')]);

        return to_route('staff.sections.show', ['section' => 'app-control', 'tab' => 'legal']);
    }

    /** Why an edit was not saved, said on the note field. */
    private const array EDIT_MESSAGES = [
        'STAFF_PERMISSION_REQUIRED' => 'Only a Super-admin can edit legal texts.',
        'VERSION_LINE_MISSING' => 'Keep the Version line under the title. The new version name is filled in for you.',
        'NOTHING_CHANGED' => 'The wording is the same as the current version. Change the text before saving.',
    ];

    /**
     * Saves an edited legal text as a new version (Erastus, 16 Dec 2026). Only a Super-admin may
     * (`legal.texts.edit`). Nothing goes live until its set is published.
     */
    public function edit(EditLegalTextRequest $request, string $text, LegalTextLibrary $texts): RedirectResponse
    {
        $result = $texts->edit((int) $request->user()?->getAuthIdentifier(), $text, (string) $request->validated('body'),
            (string) $request->validated('reason'), (string) $request->validated('request_id'));
        if ($result['status'] !== 'completed') {
            throw ValidationException::withMessages(['reason' => [self::EDIT_MESSAGES[$result['code']] ?? 'We could not save this. Try again.']]);
        }
        /** @var array{version: string} $data */
        $data = $result['data'];
        Inertia::flash('toast', ['type' => 'success', 'message' => __('Saved as version :version. Publish it when it is ready.', ['version' => $data['version']])]);

        return to_route('staff.sections.show', ['section' => 'app-control', 'tab' => 'legal']);
    }
}
