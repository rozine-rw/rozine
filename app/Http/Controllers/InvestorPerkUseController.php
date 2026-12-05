<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\AuthorizeActiveRole;
use App\Application\Operations\RefusalAsFieldError;
use App\Application\Perks\Contracts\PerkRedemptions;
use App\Application\Perks\PerkChoiceRequired;
use App\Application\Perks\RedeemPerks;
use App\Http\Requests\Investor\ClaimPerkUseRequest;
use App\Http\Requests\Investor\ScanPerkCodeRequest;
use App\Http\Resources\InvestorPerkResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Using a perk at the till (BRS v4.1 PRK-R05): "Use perk" opens the camera; the scan of the
 * counter code, with the phone's position read at that moment, is the use; the green screen shows
 * the cashier a live clock and a moving pattern, and "Discount applied" closes it. A counter code
 * scanned with the phone's own camera opens the same scanner with the code filled in. A use the
 * cashier never closed can be claimed "Perk not honoured" within 2 hours (PRK-R06).
 *
 * @phpstan-import-type PerkUseView from PerkRedemptions
 */
class InvestorPerkUseController extends Controller
{
    /** Refusals of a close or a claim, in the Investor's words. */
    private const array REFUSALS = [
        'PERK_USE_CLAIMED' => 'This use was reported as not honoured, so it can no longer be marked applied.',
        'PERK_CLAIM_CLOSED' => 'The cashier marked this use "Discount applied", so it cannot be claimed.',
        'PERK_CLAIM_LATE' => 'A claim must be made within 2 hours of the scan.',
        'PERK_CLAIM_EXISTS' => 'This use is already claimed.',
    ];

    public function __construct(private AuthorizeActiveRole $identity, private RedeemPerks $perks) {}

    public function code(string $token): RedirectResponse
    {
        return redirect()->route('investor.perks.scan', ['code' => $token]);
    }

    public function scanner(Request $request): Response
    {
        $userId = $this->investor($request);
        $code = $request->query('code');

        return Inertia::render('investor/perk-scan', ['notice' => InvestorPerkResource::NOTICE,
            'code' => is_string($code) && preg_match('/^[A-Za-z0-9]{32}$/D', $code) === 1 ? $code : null,
            'held' => array_map(fn (array $held): array => ['business_id' => $held['business_id'], 'business_name' => $held['business_name'],
                'uses_left' => $held['uses_left'], 'paused' => $held['paused'], 'perk' => ['id' => $held['perk']['id'], ...(InvestorPerkResource::forInvestor($held['perk']) ?? [])]],
                $this->perks->held($userId)),
            'log' => array_map(fn (array $use): array => $this->present($use)['use'], $this->perks->log($userId)),
            'links' => ['scan' => ['url' => route('investor.perks.uses.store', [], false), 'method' => 'post'],
                'back' => ['url' => route('investor.portfolio', [], false), 'method' => 'get']]]);
    }

    public function store(ScanPerkCodeRequest $request): JsonResponse
    {
        $userId = $this->investor($request);
        $perk = $request->validated('perk_id');
        try {
            $useId = $this->perks->scan($userId, (string) $request->validated('code'), (float) $request->validated('latitude'),
                (float) $request->validated('longitude'), (float) $request->validated('accuracy'), is_string($perk) ? $perk : null,
                (string) $request->validated('request_id'));
        } catch (PerkChoiceRequired $choice) {
            // Two notes of this business with different perks: the Investor chooses which one to use (PRK-R05).
            return response()->json(['code' => 'PERK_CHOOSE', 'perks' => array_map(fn (array $perk): array => ['id' => $perk['id'],
                ...(InvestorPerkResource::forInvestor($perk) ?? [])], $choice->perks)], 409);
        }

        return response()->json(['use' => ['url' => route('investor.perks.uses.show', ['use' => $useId], false), 'method' => 'get']]);
    }

    public function show(Request $request): Response
    {
        return Inertia::render('investor/perk-use', $this->present($this->perks->use($this->investor($request), (string) $request->route('use'))));
    }

    public function apply(Request $request): RedirectResponse
    {
        $userId = $this->investor($request);
        RefusalAsFieldError::run(fn (): array => $this->perks->apply($userId, (string) $request->route('use')), 'apply', self::REFUSALS);

        return back();
    }

    public function claim(ClaimPerkUseRequest $request): RedirectResponse
    {
        $note = $request->validated('note');
        $userId = $this->investor($request);
        RefusalAsFieldError::run(fn (): array => $this->perks->claim($userId, (string) $request->route('use'), is_string($note) ? $note : null),
            'claim', self::REFUSALS);

        return back();
    }

    /**
     * @param  PerkUseView  $use
     * @return array<string, mixed>
     */
    private function present(array $use): array
    {
        return ['server_time' => now()->toIso8601String(), 'use' => [...$use, 'perk' => InvestorPerkResource::forInvestor($use['perk']),
            'claim' => $use['claimable'] ? ['url' => route('investor.perks.uses.claim', ['use' => $use['id']], false), 'method' => 'post'] : null,
            'url' => route('investor.perks.uses.show', ['use' => $use['id']], false)],
            'links' => ['apply' => $use['status'] === 'open' ? ['url' => route('investor.perks.uses.apply', ['use' => $use['id']], false), 'method' => 'post'] : null,
                'done' => ['url' => route('investor.portfolio', [], false), 'method' => 'get']]];
    }

    private function investor(Request $request): int
    {
        $userId = (int) $request->user()?->getAuthIdentifier();
        $this->identity->context($userId, 'investor');

        return $userId;
    }
}
