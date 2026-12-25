<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Business\Contracts\ServicingRecord;
use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Identity\BrowseMessageHistory;
use App\Application\Operations\Contracts\ConsoleRecords;
use App\Application\Operations\Contracts\PlatformFeatures;
use App\Application\Operations\Contracts\PlatformPauses;
use App\Application\Operations\Contracts\PolicySettings;
use App\Domain\Operations\PlatformFeature;
use App\Domain\Operations\PlatformSwitch;
use Illuminate\Support\Str;

/**
 * The console's Command+K search (Erastus, 25 Dec 2026). It finds records by any words of their name,
 * in any order, by reference, RDB code or phone number, and forgives a mistyped name. A kind of record
 * is searched only for a viewer who holds the permission its own page checks, and a correction is
 * drawn only from those kinds, so nothing hints that a hidden record exists. It reads only.
 *
 * The console's pages, tabs and settings are matched in the browser; `settings` sends the values it
 * shows beside them.
 *
 * @phpstan-import-type Found from ConsoleRecords
 * @phpstan-import-type Entry from \App\Application\Operations\Contracts\LedgerJournal
 * @phpstan-import-type PolicyRule from PlatformPolicies
 * @phpstan-import-type EngineRow from EngineSettings
 * @phpstan-import-type Automation from BrowseMessageHistory
 * @phpstan-import-type Template from BrowseMessageHistory
 *
 * @phpstan-type Settings array{policies: list<PolicyRule>, engines: list<EngineRow>, ratings: list<EngineRow>, pauses: list<array{key: string, paused: bool}>,
 *     features: list<array{key: string, enabled: bool}>, legal: bool, automations: list<Automation>, templates: list<Template>}
 */
final readonly class SearchConsole
{
    /** How many records of one kind a search returns. */
    private const int LIMIT = 8;

    /**
     * What each kind needs to be seen (as StaffNavigationResource links its page) and the everyday
     * words for it, which narrow a search to a kind without having to be in the record's name.
     */
    private const array KINDS = [
        'user' => ['investors.verify', ['user', 'users', 'person', 'people', 'account', 'investor', 'customer', 'kyc']],
        'business' => ['businesses.view', ['business', 'businesses', 'company', 'client', 'rdb']],
        'institution' => ['businesses.verify', ['institution', 'institutions', 'fund', 'company', 'rdb']],
        'auditor' => ['audit.partners.verify', ['auditor', 'auditors', 'partner', 'cpa']],
        'staff' => ['admin.open', ['staff', 'admin', 'team', 'role']],
        'note' => ['primary.view', ['raise', 'raises', 'note', 'notes', 'paper', 'papers', 'commercial', 'loan']],
        'application' => ['applications.review', ['application', 'applications', 'raise', 'loan']],
        'withdrawal' => ['payments.view', ['withdrawal', 'withdrawals', 'payout', 'payment']],
        'disbursement' => ['disbursements.view', ['disbursement', 'disbursements', 'payout', 'payment']],
        'complaint' => ['complaints.answer', ['complaint', 'complaints', 'case']],
        'data_request' => ['personal_data.handle', ['personal', 'data', 'request', 'requests', 'deletion', 'export']],
        'audit' => ['audit.reports.view', ['audit', 'audits', 'flash', 'monthly', 'visit']],
    ];

    /** Words that only join a question together. */
    private const array JOINING = ['the', 'a', 'an', 'of', 'what', 'to', 'for', 'in', 'on', 'how', 'do', 'i', 'where', 'is', 'my', 'change', 'edit', 'set', 'find', 'open', 'show',
        'see', 'go', 'and', 's'];

    public function __construct(private AuthorizeStaffPermission $staff, private ConsoleRecords $records, private BrowseLedger $ledger, private BrowseExceptions $exceptions,
        private PolicySettings $policies, private PlatformPauses $pauses, private PlatformFeatures $features, private BrowseMessageHistory $messages,
        private ServicingRecord $servicing) {}

    /**
     * @return array{records: list<array{kind: string, found: list<Found>}>, ledger: list<Entry>, corrected: string|null, permissions: list<string>}
     */
    public function handle(int $actorId, string $query): array
    {
        $this->staff->check($actorId, 'admin.open');
        $permissions = $this->staff->permissions($actorId);
        $words = self::words($query);
        if ($words === []) {
            return ['records' => [], 'ledger' => [], 'corrected' => null, 'permissions' => $permissions];
        }
        $kinds = array_keys(array_filter(self::KINDS, fn (array $kind): bool => in_array($kind[0], $permissions, true)));
        $records = $this->find($kinds, $words, trim($query));
        $digits = self::phone($query);
        if ($digits !== null && in_array('businesses.verify', $permissions, true) && in_array('businesses.view', $permissions, true)) {
            $records = self::add($records, 'business', $this->records->businesses($this->records->businessesByPhone($digits)));
        }
        if (in_array('exceptions.view', $permissions, true)) {
            $records = self::add($records, 'exception', $this->exceptionsWith($actorId, implode('', $words)));
        }
        $term = trim($query);
        $ledger = in_array('ledger.view', $permissions, true) && mb_strlen($term) > 2 ? $this->ledger->handle($actorId, $term, self::LIMIT, null)['entries'] : [];
        $corrected = null;
        if ($records === [] && $ledger === []) {
            $corrected = $this->corrected($kinds, $words);
            $records = $corrected === null ? [] : $this->find($kinds, $corrected, implode(' ', $corrected));
        }

        return ['records' => $records, 'ledger' => $ledger, 'corrected' => $records === [] || $corrected === null ? null : implode(' ', $corrected),
            'permissions' => $permissions];
    }

    /**
     * What the pages' settings are set to now, each part only for a viewer whose page shows it.
     *
     * @return Settings
     */
    public function settings(int $actorId): array
    {
        $this->staff->check($actorId, 'admin.open');
        $permissions = $this->staff->permissions($actorId);
        $holds = fn (string $permission): bool => in_array($permission, $permissions, true);
        $values = $this->policies->values();
        $messages = $holds('messaging.view') ? $this->messages->handle($actorId, null, null, 1) : ['automations' => [], 'templates' => []];
        // One business is paused by choosing it on the page, so that switch has no state of its own.
        $switches = [PlatformSwitch::NewRaises, PlatformSwitch::SignUps, PlatformSwitch::Withdrawals];

        return ['policies' => PlatformPolicies::rules($values),
            'engines' => $holds('applications.review') ? EngineSettings::engines($values) : [],
            'ratings' => $holds('applications.review') ? EngineSettings::scorecard() : [],
            'pauses' => ! $holds('platform.pause') ? [] : array_map(fn (PlatformSwitch $switch): array => ['key' => $switch->value, 'paused' => $this->pauses->paused($switch)], $switches),
            'features' => ! $holds('platform.pause') ? [] : array_map(fn (PlatformFeature $feature): array => ['key' => $feature->value, 'enabled' => $this->features->enabled($feature)],
                PlatformFeature::cases()),
            'legal' => $holds('consent.documents.record'), 'automations' => $messages['automations'], 'templates' => $messages['templates']];
    }

    /**
     * The search's own words in plain lower case. The words that only join a question are left out,
     * unless the whole search is made of them.
     *
     * @return list<string>
     */
    private static function words(string $query): array
    {
        $plain = Str::lower(Str::ascii(str_replace(["'", '’'], '', $query)));
        $plain = (string) preg_replace('/(\d),(?=\d)/', '$1', $plain);
        $all = array_values(array_unique(preg_split('/[^a-z0-9]+/', $plain, -1, PREG_SPLIT_NO_EMPTY) ?: []));
        $words = array_values(array_diff($all, self::JOINING));

        return array_slice($words === [] ? $all : $words, 0, 8);
    }

    /** The digits of a search that reads as a phone number, in the national form contacts are kept in. */
    private static function phone(string $query): ?string
    {
        if (preg_match('/^[+\d][\d\s()-]{5,}$/', trim($query)) !== 1) {
            return null;
        }
        $digits = (string) preg_replace('/\D/', '', $query);
        $digits = str_starts_with($digits, '250') ? '0'.substr($digits, 3) : $digits;

        return strlen($digits) < 6 ? null : $digits;
    }

    /**
     * Every kind's records holding the words, leaving out the words that name the kind itself: in
     * "aline complaint" the complaint is looked for by "aline". A record that does hold those words,
     * such as a person called "QA Investor", still comes first (QA #1229).
     *
     * @param  list<key-of<self::KINDS>>  $kinds
     * @param  non-empty-list<string>  $words
     * @return list<array{kind: string, found: list<Found>}>
     */
    private function find(array $kinds, array $words, string $query): array
    {
        $records = [];
        foreach ($kinds as $kind) {
            $own = array_values(array_diff($words, self::KINDS[$kind][1]));
            $found = $this->records->find($kind, $own === [] ? $words : $own, $words, $query, self::LIMIT);
            $records = self::add($records, $kind, $kind === 'note' ? array_map($this->matured(...), $found) : $found);
        }

        return $records;
    }

    /**
     * A repaying note whose servicing record shows it repaid in full is matured, as on Notes.
     *
     * @param  Found  $note
     * @return Found
     */
    private function matured(array $note): array
    {
        $repaid = $note['status'] === 'repaying' && in_array($note['id'], array_column($this->servicing->forBusiness((string) $note['extra'])['repaid'], 'campaign_id'), true);

        return $repaid ? [...$note, 'status' => 'matured'] : $note;
    }

    /**
     * @param  list<array{kind: string, found: list<Found>}>  $records
     * @param  list<Found>  $found
     * @return list<array{kind: string, found: list<Found>}>
     */
    private static function add(array $records, string $kind, array $found): array
    {
        return $found === [] ? $records : [...$records, ['kind' => $kind, 'found' => $found]];
    }

    /**
     * The words with each mistyped name put right, or null when none is close enough. A short word may
     * be one slip away and a long one two, and the first letter has to be right, so a name that is
     * simply not here is not turned into someone else's.
     *
     * @param  list<key-of<self::KINDS>>  $kinds
     * @param  non-empty-list<string>  $words
     * @return non-empty-list<string>|null
     */
    private function corrected(array $kinds, array $words): ?array
    {
        $known = array_merge([], ...array_map(fn (string $kind): array => self::KINDS[$kind][1], $kinds));
        $right = [];
        foreach ($words as $word) {
            $length = strlen($word);
            if ($length < 4 || in_array($word, $known, true) || preg_match('/\d/', $word) === 1) {
                $right[] = $word;

                continue;
            }
            $slips = $length < 7 ? 1 : 2;
            $closest = [$slips + 1, $word];
            foreach ($this->records->nameWords($kinds, $word[0], $length - $slips, $length + $slips) as $name) {
                $closest = min($closest, [self::slips($word, $name), $name]);
            }
            $right[] = $closest[1];
        }

        return $right === $words ? null : $right;
    }

    /** How many slips separate two words: a letter missing, added or wrong, or two letters swapped. */
    private static function slips(string $typed, string $name): int
    {
        $rows = [range(0, strlen($name))];
        for ($i = 1; $i <= strlen($typed); $i++) {
            $rows[$i] = [$i];
            for ($j = 1; $j <= strlen($name); $j++) {
                $rows[$i][$j] = min($rows[$i - 1][$j] + 1, $rows[$i][$j - 1] + 1, $rows[$i - 1][$j - 1] + ($typed[$i - 1] === $name[$j - 1] ? 0 : 1));
                if ($i > 1 && $j > 1 && $typed[$i - 1] === $name[$j - 2] && $typed[$i - 2] === $name[$j - 1]) {
                    $rows[$i][$j] = min($rows[$i][$j], $rows[$i - 2][$j - 2] + 1);
                }
            }
        }

        return $rows[strlen($typed)][strlen($name)];
    }

    /**
     * Open exceptions by the reference their queue shows: `HLD-`, `CRT-`, `SCR-` and `RSE-` with the
     * end of the id, or a variance's own. The queue is read only for a search that starts as one.
     *
     * @return list<Found>
     */
    private function exceptionsWith(int $actorId, string $joined): array
    {
        if (preg_match('/^(hld|crt|scr|rse|rec)[a-z0-9]{3,}$/', $joined) !== 1) {
            return [];
        }
        $open = $this->exceptions->handle($actorId);
        $row = fn (string $kind, string $id, string $reference, ?string $name, ?string $amount = null): array => ['id' => $id, 'title' => $name ?? $reference,
            'reference' => $reference, 'status' => $kind, 'amount' => $amount, 'detail' => null, 'extra' => null];
        $end = fn (string $prefix, string $id): string => $prefix.strtoupper(substr($id, -6));
        $rows = [
            ...array_map(fn (array $hold): array => $row('halt', $hold['id'], $end('HLD-', $hold['id']), $hold['name']), $open['halts']),
            ...array_map(fn (array $cart): array => $row('cart_release', $cart['checkout_id'], $end('CRT-', $cart['checkout_id']), $cart['investor'], $cart['total']), $open['cart_releases']),
            ...array_map(fn (array $case): array => $row('screening', $case['id'], $end('SCR-', $case['id']), $case['name']), $open['screenings']),
            ...array_map(fn (array $raise): array => $row('disbursement', $raise['id'], $end('RSE-', $raise['id']), $raise['business'], $raise['amount']), $open['disbursements']),
            ...array_map(fn (array $break): array => $row('variance', $break['id'], $break['reference'], null, $break['amount']), $open['variances']),
        ];

        return array_slice(array_values(array_filter($rows, fn (array $row): bool => str_starts_with(
            (string) preg_replace('/[^a-z0-9]/', '', strtolower((string) $row['reference'])), $joined))), 0, self::LIMIT);
    }
}
