<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\AuthorizeActiveRole;
use App\Application\Perks\ManageInvestorPerks;
use App\Domain\Operations\CommandRejection;
use App\Http\Requests\Business\DraftInvestorPerkRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/**
 * The Listing Builder's perk step (BRS v4.1 PRK-R01, PRK-R02): the business drafts its investor
 * perk, or withdraws the draft, before its Audit Partner confirms it. Refusals return as field
 * errors on the builder.
 */
class BusinessInvestorPerkController extends Controller
{
    /** @var array<string, string> */
    private const array MESSAGES = [
        'ACTION_FORBIDDEN' => 'You do not have permission to change the perk.',
        'MANDATE_REQUIRED' => 'You do not have permission to change the perk.',
        'PERK_NOT_ELIGIBLE' => 'Only a business your CPA confirmed sells directly to people at a verified location can offer a perk.',
        'PERK_LOCKED' => 'The perk is confirmed or the prospectus is signed, so it can no longer change.',
        'PERK_BASIS_UNAVAILABLE' => 'Your offer is not current, so the perk cannot be checked yet.',
    ];

    public function __construct(private AuthorizeActiveRole $identity, private ManageInvestorPerks $perks) {}

    public function update(DraftInvestorPerkRequest $request): RedirectResponse
    {
        $this->refusing(fn (): array => $this->perks->draft($this->user($request), $this->revision($request), (string) $request->route('business'),
            (string) $request->route('application'), $request->perkInput(), (string) $request->validated('request_id')));

        return back();
    }

    public function destroy(Request $request): RedirectResponse
    {
        $this->refusing(fn (): array => $this->perks->withdraw($this->user($request), $this->revision($request), (string) $request->route('business'),
            (string) $request->route('application')));

        return back();
    }

    /** @param  \Closure(): array<string, mixed>  $write */
    private function refusing(\Closure $write): void
    {
        try {
            $write();
        } catch (CommandRejection $rejection) {
            if ($rejection->fieldErrors !== []) {
                throw ValidationException::withMessages($rejection->fieldErrors);
            }
            if (! isset(self::MESSAGES[$rejection->reason])) {
                throw $rejection;
            }
            throw ValidationException::withMessages(['perk' => [self::MESSAGES[$rejection->reason]]]);
        }
    }

    private function user(Request $request): int
    {
        return (int) $request->user()?->getAuthIdentifier();
    }

    private function revision(Request $request): int
    {
        $given = $request->input('identity_context_revision');

        return is_numeric($given) ? (int) $given : (int) $this->identity->context($this->user($request), 'business')['context_revision'];
    }
}
