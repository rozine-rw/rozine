<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Business\Contracts\InvestorDealCatalogue;
use App\Application\Business\Contracts\ServicingRecord;
use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Operations\Contracts\HolderRegisterStore;
use App\Application\Operations\Contracts\OperationsDashboardStore;
use App\Application\Secondary\Contracts\NoteUnitHolders;

/**
 * The Notes register (`primary.view`): every published raise as a note, by where it sits now (the
 * same rule the dashboard counts), with the economics the Investors saw: business, rate, term, fill
 * and what was raised. Capital raised is the dashboard's figure, the principal of every issued
 * Holding. A repaying note whose servicing record shows it repaid in full is matured. Read-only.
 * Each note's holder register (CMA sandbox point 15) is its holders now and every recorded change.
 *
 * @phpstan-type NoteRow array{
 *     campaign_id: string, state: 'live'|'funded'|'repaying'|'matured'|'failed', name: string, industry: string, rate_pct: string, term_months: int,
 *     funded_pct: string, raised: array{currency: string, amount: string}, target: array{currency: string, amount: string}, investors: int, live_at: string
 * }
 * @phpstan-type RegisterRow array{at: string, event: 'held'|'issued'|'refunded'|'bought'|'sold'|'repaid', holder: string, party_id: string, units: string,
 *     principal: string, return: string, fee: string, amount: string, reference: string}
 */
final readonly class BrowseNotes
{
    public function __construct(private OperationsDashboardStore $dashboard, private InvestorDealCatalogue $deals, private AuthorizeStaffPermission $staff,
        private NoteUnitHolders $lots, private ServicingRecord $servicing, private HolderRegisterStore $register) {}

    /** @return array{notes: list<NoteRow>, capital_raised: string} */
    public function handle(int $actorId): array
    {
        $this->staff->check($actorId, 'primary.view');
        $notes = [];
        $repaid = [];
        foreach ($this->dashboard->noteStates() as $note) {
            $repaid[$note['business_id']] ??= array_column($this->servicing->forBusiness($note['business_id'])['repaid'], 'campaign_id');
            $card = $this->deals->card($note['campaign_id']);
            if ($card === null) {
                continue;
            }
            $state = $note['state'] === 'repaying' && in_array($note['campaign_id'], $repaid[$note['business_id']], true) ? 'matured' : $note['state'];
            $notes[] = ['campaign_id' => $note['campaign_id'], 'state' => $state, 'name' => (string) $card['name'], 'industry' => (string) $card['industry'],
                'rate_pct' => (string) $card['rate_pct'], 'term_months' => (int) $card['term_months'], 'funded_pct' => (string) $card['funded_pct'],
                'raised' => $card['raised'], 'target' => $card['target'], 'investors' => $this->investors($note['campaign_id'], (int) $card['investors']), 'live_at' => $note['live_at']];
        }

        return ['notes' => $notes, 'capital_raised' => $this->dashboard->figures()['capital_raised']];
    }

    /**
     * How many Investors hold the note now, buyers on the market included, so the row agrees with
     * its drawer (#663). Before issuance nothing is held yet, and the raise's own count of Investors stands.
     */
    private function investors(string $noteId, int $committed): int
    {
        $parties = array_unique(array_column($this->lots->lots($noteId), 'party_id'));

        return $parties === [] ? $committed : count($parties);
    }

    /**
     * Who holds a note's units now, largest first: each holder's issued units and the units it bought
     * on the market, by its name.
     *
     * @return list<array{name: string, units: string, bought: bool}>
     */
    public function holders(int $actorId, string $noteId): array
    {
        $this->staff->check($actorId, 'primary.view');
        $lots = $this->lots->lots($noteId);
        $names = $this->dashboard->partyNames(array_values(array_unique(array_column($lots, 'party_id'))));
        // One row per holder and way in: a holder's lots bought on the market add up to one row.
        $holders = [];
        foreach ($lots as $lot) {
            $bought = $lot['lot_type'] === 'secondary_transfer';
            $key = $lot['party_id'].($bought ? ':bought' : ':issued');
            $holders[$key] = ['name' => $names[$lot['party_id']] ?? '—', 'units' => (string) ((int) ($holders[$key]['units'] ?? 0) + (int) $lot['units']),
                'bought' => $bought, 'party' => $lot['party_id']];
        }
        usort($holders, fn (array $left, array $right): int => (int) $right['units'] <=> (int) $left['units']);

        return array_map(fn (array $row): array => ['name' => $row['name'], 'units' => $row['units'], 'bought' => $row['bought']], $holders);
    }

    /**
     * The note's holder register: one `held` row per holder with what they hold at `$now`, then every
     * recorded change, oldest first. Amounts are whole RWF; a held row's amount is the principal its
     * units still hold, after the note's principal repaid so far.
     *
     * @return list<RegisterRow>
     */
    public function register(int $actorId, string $noteId, string $now): array
    {
        $this->staff->check($actorId, 'primary.view');
        $noteId = $this->register->noteId($noteId);
        if ($noteId === null) {
            return [];
        }
        $events = $this->register->events($noteId);
        $unit = $this->register->unitPrincipal($noteId);
        $held = [];
        foreach ($this->lots->lots($noteId) as $lot) {
            $held[$lot['party_id']] = (int) ($held[$lot['party_id']] ?? 0) + (int) $lot['units'];
        }
        arsort($held);
        $names = $this->dashboard->partyNames(array_values(array_unique([...array_map('strval', array_keys($held)), ...array_column($events, 'party_id')])));
        // A held row shows the principal still owed (QA #1148): the note's repaid principal is shared over its
        // issued units, so a note repaid in full has no holder left holding principal and lists no held rows.
        $issued = array_sum(array_map(fn (array $event): int => (int) $event['units'], array_filter($events, fn (array $event): bool => $event['event'] === 'issued')));
        $repaid = array_sum(array_map(fn (array $event): int => (int) $event['principal'], array_filter($events, fn (array $event): bool => $event['event'] === 'repaid')));
        $rows = [];
        foreach ($held as $party => $units) {
            $party = (string) $party;
            $outstanding = $unit === null ? null : $units * (int) $unit - ($issued === 0 ? 0 : intdiv($units * $repaid, $issued));
            if ($outstanding !== null && $outstanding <= 0) {
                continue;
            }
            $rows[] = ['at' => $now, 'event' => 'held', 'holder' => $names[$party] ?? '—', 'party_id' => $party, 'units' => (string) $units,
                'principal' => $outstanding === null ? '' : (string) $outstanding, 'return' => '', 'fee' => '',
                'amount' => $outstanding === null ? '' : (string) $outstanding, 'reference' => ''];
        }
        foreach ($events as $event) {
            $rows[] = [...$event, 'holder' => $names[$event['party_id']] ?? '—'];
        }

        return $rows;
    }
}
