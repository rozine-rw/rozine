<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Domain\Operations\CommandRejection;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * BRS v4.2 removed the cart (INV-R01–R03, APP-I01): an Investor invests in one note at a time from
 * its Invest panel, so no cart can be filled, quoted, reserved or confirmed, on the web session or
 * API v1. The refusal `CART_RETIRED` (410) comes before any validation. Releasing a checkout that
 * was already held, reading it and the hold expiry still run, so nothing held before the change is
 * stranded. `app.investor_cart_open` stays false; only the retiring cart code's own tests open it.
 */
class RefuseRetiredCart
{
    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (config('app.investor_cart_open') !== true) {
            throw new CommandRejection('CART_RETIRED', 410);
        }

        return $next($request);
    }
}
