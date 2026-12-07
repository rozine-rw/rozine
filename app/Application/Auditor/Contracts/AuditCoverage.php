<?php

declare(strict_types=1);

namespace App\Application\Auditor\Contracts;

use DateTimeImmutable;

/**
 * Audit Partner coverage across every district of Rwanda (MVP-ADMIN-SCR-07). Reads only;
 * the caller checks the staff permission.
 *
 * A partner reaches a Business when dispatch would accept them on everything that does not depend
 * on that Business (BRS AUD-R01, AUD-R02): current standing, accepting work, accepted engagement
 * terms, open capacity, and the Business's district among the districts the partner accepts.
 * Conflicts and rotation are judged per assignment, so they are not counted here. A district is
 * covered when at least one partner reaches it, whether or not a Business operates there yet, so
 * staff see the gaps before a Business in that district asks for an audit.
 *
 * Each district also lists the partners who accept it, with the first reason dispatch would pass
 * them over there (null when they can take an audit now), so staff can see why a district a
 * partner accepts is still uncovered.
 *
 * @phpstan-type Partner array{party_id: string, name: string, reason: string|null}
 * @phpstan-type District array{district: string, province: string, businesses: int, active_partners: int, audits_open: int, covered: bool, partners: list<Partner>}
 */
interface AuditCoverage
{
    /**
     * Every district of Rwanda, in the order of `config/rwanda.php`.
     *
     * @return list<District>
     */
    public function districts(DateTimeImmutable $now): array;
}
