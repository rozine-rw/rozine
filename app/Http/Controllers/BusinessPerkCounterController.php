<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\AuthorizeActiveRole;
use App\Application\Perks\Contracts\PerkRedemptions;
use App\Application\Perks\RedeemPerks;
use App\Domain\Operations\CommandRejection;
use App\Http\Resources\BusinessHomeResource;
use App\Http\Resources\InvestorPerkResource;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The owner's perk counter (BRS v4.1 PRK-R04): each perk location's counter code to view, print
 * and replace, and the one-page counter guide for staff. Rozine gives no staff logins, point-of-sale
 * tools or customer lists.
 *
 * @phpstan-import-type Counter from PerkRedemptions
 */
class BusinessPerkCounterController extends Controller
{
    public function __construct(private AuthorizeActiveRole $identity, private RedeemPerks $perks) {}

    public function show(Request $request): Response
    {
        return Inertia::render('business/perks', $this->page($request, $this->perks->counter($this->user($request), $this->revision($request), $this->business($request))));
    }

    public function guide(Request $request): Response
    {
        return Inertia::render('business/perk-guide', $this->page($request, $this->perks->counter($this->user($request), $this->revision($request), $this->business($request))));
    }

    public function replace(Request $request): RedirectResponse
    {
        try {
            $this->perks->replaceCode($this->user($request), $this->revision($request), $this->business($request), (string) $request->route('site'));
        } catch (CommandRejection $rejection) {
            if (! in_array($rejection->reason, ['ACTION_FORBIDDEN', 'MANDATE_REQUIRED'], true)) {
                throw $rejection;
            }
            throw ValidationException::withMessages(['code' => ['You do not have permission to replace counter codes.']]);
        }

        return back();
    }

    /**
     * @param  Counter  $counter
     * @return array<string, mixed>
     */
    private function page(Request $request, array $counter): array
    {
        $business = $counter['business_id'];

        return ['server_time' => now()->toIso8601String(),
            'shell_links' => ['home' => ['url' => route('business.show', ['business' => $business], false), 'method' => 'get'],
                'launcher' => ['url' => route('dashboard', [], false), 'method' => 'get'], ...BusinessHomeResource::tabs($request, $business)],
            'business_name' => $counter['business_name'], 'phone' => $counter['phone'],
            'perks' => array_map(fn (array $perk): array => InvestorPerkResource::forInvestor($perk) ?? [], $counter['perks']),
            'notice' => InvestorPerkResource::NOTICE,
            'locations' => array_map(fn (array $location): array => [...$location, 'code' => $location['code'] === null ? null : [
                'issued_at' => $location['code']['issued_at'], 'svg' => self::qr(route('perks.code', ['token' => $location['code']['token']]))],
                'replace' => ['url' => route('business.perks.code', ['business' => $business, 'site' => $location['site_id']], false), 'method' => 'post']],
                $counter['locations']),
            'links' => ['counter' => ['url' => route('business.perks', ['business' => $business], false), 'method' => 'get'],
                'guide' => ['url' => route('business.perks.guide', ['business' => $business], false), 'method' => 'get']]];
    }

    /** The counter code as an SVG QR of its scan link, drawn on the server so a print needs no script. */
    private static function qr(string $url): string
    {
        return (new Writer(new ImageRenderer(new RendererStyle(240, 2), new SvgImageBackEnd)))->writeString($url);
    }

    private function user(Request $request): int
    {
        return (int) $request->user()?->getAuthIdentifier();
    }

    private function business(Request $request): string
    {
        return (string) $request->route('business');
    }

    private function revision(Request $request): int
    {
        return (int) $this->identity->context($this->user($request), 'business')['context_revision'];
    }
}
