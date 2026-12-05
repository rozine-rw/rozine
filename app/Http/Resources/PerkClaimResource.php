<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Application\Perks\Contracts\PerkClaims;

/**
 * The redemption log and claims as the owner and the Audit Partner see them (BRS v4.1 PRK-R06),
 * with the routes each may use.
 *
 * @phpstan-import-type OwnerLog from PerkClaims
 * @phpstan-import-type PerkCheck from PerkClaims
 */
final class PerkClaimResource
{
    /**
     * @param  OwnerLog  $log
     * @return array<string, mixed>
     */
    public static function forOwner(string $businessId, array $log, bool $canAnswer): array
    {
        return [...$log, 'claims' => array_map(fn (array $claim): array => [...$claim,
            'answer_link' => $canAnswer && $claim['can_answer'] ? ['url' => route('business.perks.claims.answer',
                ['business' => $businessId, 'claim' => $claim['id']], false), 'method' => 'post'] : null], $log['claims'])];
    }

    /**
     * @param  PerkCheck  $check
     * @return array<string, mixed>
     */
    public static function forPartner(string $assignmentId, array $check): array
    {
        return ['claims' => array_map(fn (array $claim): array => [...$claim, 'decide' => ['url' => route('auditor.jobs.perk-claims.decide',
            ['assignment' => $assignmentId, 'claim' => $claim['id']], false), 'method' => 'post']], $check['claims']),
            'decided' => $check['decided'],
            'pauses' => array_map(fn (array $pause): array => [...$pause, 'resume' => $pause['ended'] ? null : ['url' => route('auditor.jobs.perk-pauses.resume',
                ['assignment' => $assignmentId, 'pause' => $pause['id']], false), 'method' => 'post']], $check['pauses'])];
    }
}
