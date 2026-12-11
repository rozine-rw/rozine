<?php

declare(strict_types=1);

namespace App\Infrastructure\Operations;

use App\Application\Operations\Contracts\PolicySettings;
use App\Application\Operations\Contracts\SandboxLimits;
use App\Application\Wallet\Contracts\NoteRepayments;
use App\Domain\Operations\CommandRejection;
use Brick\Math\BigInteger;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;

/**
 * Counts what the sandbox holds the way App Control shows it: verified Investors, Businesses whose
 * current mandate is active and in force, and principal outstanding as every raise that is live,
 * funded or repaying (its whole principal, since a live raise may still fill) less notes repaid in full.
 */
final readonly class EloquentSandboxLimits implements SandboxLimits
{
    public function __construct(private PolicySettings $policies, private NoteRepayments $notes) {}

    public function admitInvestor(string $partyId): void
    {
        $this->lock('investors');
        $verified = fn (Builder $party): Builder => $party->whereNotNull('parties.verified_at')
            ->whereExists(fn (Builder $membership) => $membership->selectRaw('1')->from('role_memberships')
                ->whereColumn('role_memberships.party_id', 'parties.id')->where('role_memberships.role', 'investor')->where('role_memberships.status', '<>', 'revoked'));
        if ($verified(DB::table('parties')->where('parties.id', $partyId))->exists()) {
            return;
        }
        if ($verified(DB::table('parties'))->count() >= $this->policies->value('sandbox_investors')) {
            throw new CommandRejection('SANDBOX_INVESTOR_LIMIT', 409);
        }
    }

    public function admitBusiness(?string $businessId): void
    {
        $this->lock('businesses');
        $now = now('UTC')->format('Y-m-d\TH:i:s\Z');
        $active = fn (): Builder => DB::table('business_profiles AS b')
            ->join('business_mandates AS m', fn ($join) => $join->on('m.business_id', '=', 'b.id')->on('m.version', '=', 'b.mandate_version'))
            ->whereRaw("m.terms->>'status' = 'active'")->whereRaw("m.terms->>'effective_at' <= ?", [$now])
            ->whereRaw("(m.terms->>'expires_at' IS NULL OR m.terms->>'expires_at' > ?)", [$now]);
        if ($businessId !== null && $active()->where('b.id', $businessId)->exists()) {
            return;
        }
        if ($active()->count() >= $this->policies->value('sandbox_businesses')) {
            throw new CommandRejection('SANDBOX_BUSINESS_LIMIT', 409);
        }
    }

    public function admitRaise(string $principal): void
    {
        $this->lock('principal');
        $outstanding = BigInteger::zero();
        $raises = DB::table('business_campaigns AS c')
            ->leftJoin('business_campaign_closures AS closure', 'closure.business_campaign_id', '=', 'c.id')
            ->leftJoin('disbursements AS d', 'd.business_campaign_id', '=', 'c.id')
            ->leftJoin('disbursement_closings AS closing', 'closing.disbursement_id', '=', 'd.id')
            ->whereNull('closure.id')->groupBy('c.id', 'c.principal')
            ->havingRaw("NOT bool_or(coalesce(closing.kind = 'failed_closing', false))")
            ->selectRaw("c.id, c.principal::text AS principal, bool_or(coalesce(closing.kind = 'issued', false)) AS issued")->get();
        foreach ($raises as $raise) {
            if ($raise->issued === true && $this->notes->repaid((string) $raise->id)) {
                continue;
            }
            $outstanding = $outstanding->plus(BigInteger::of((string) $raise->principal));
        }
        if ($outstanding->plus(BigInteger::of($principal))->isGreaterThan($this->policies->value('sandbox_principal'))) {
            throw new CommandRejection('SANDBOX_PRINCIPAL_LIMIT', 409);
        }
    }

    /** Serializes every check of one limit until the deciding transaction ends. */
    private function lock(string $limit): void
    {
        DB::select('SELECT pg_advisory_xact_lock(hashtextextended(?, 0))', ['sandbox-limit:'.$limit]);
    }
}
