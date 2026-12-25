<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * `staff-search-v1`: the records a console search found, each with the page that opens it. A ledger
 * entry reads as its row on the Ledger.
 *
 * @phpstan-import-type Found from \App\Application\Operations\Contracts\ConsoleRecords
 * @phpstan-import-type Entry from \App\Application\Operations\Contracts\LedgerJournal
 */
class StaffSearchResource extends JsonResource
{
    /** @var string|null */
    public static $wrap = null;

    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var array{records: list<array{kind: string, found: list<Found>}>, ledger: list<Entry>, corrected: string|null, permissions: list<string>, query: string} $page */
        $page = $this->resource;
        $rows = [];
        foreach ($page['records'] as ['kind' => $kind, 'found' => $found]) {
            foreach ($found as $record) {
                $rows[] = ['kind' => $kind, ...array_diff_key($record, ['extra' => true, 'amount' => true]),
                    'amount' => $record['amount'] === null ? null : ['currency' => 'RWF', 'amount' => $record['amount']],
                    'link' => self::open($kind, $record, $page['permissions'])];
            }
        }
        foreach ($page['ledger'] as $entry) {
            $row = StaffLedgerResource::row($entry, ['url' => route('staff.ledger.index', ['entry' => $entry['id']], false), 'method' => 'get']);
            $rows[] = ['kind' => 'ledger', 'id' => $row['id'], 'title' => $row['from'].' → '.$row['to'], 'reference' => $row['reference'], 'status' => $row['kind'], 'detail' => null,
                'amount' => $row['amount'], 'link' => $row['link']];
        }

        return ['contract_version' => 'staff-search-v1', 'query' => $page['query'], 'corrected' => $page['corrected'], 'records' => $rows];
    }

    /**
     * @param  Found  $record
     * @param  list<string>  $permissions
     * @return array{url: string, method: string}
     */
    private static function open(string $kind, array $record, array $permissions): array
    {
        [$name, $query] = match ($kind) {
            'user' => ['staff.users.index', ['user' => $record['id'], ...($record['status'] === 'closed' ? ['status' => 'deleted'] : [])]],
            'business' => ['staff.businesses.show', ['business' => $record['id']]],
            'institution' => ['staff.institutions.index', ['institution' => $record['id']]],
            'auditor' => ['staff.auditors.show', ['auditor' => $record['id']]],
            'staff' => ['staff.staff.index', ['operator' => $record['id']]],
            'note' => ['staff.notes.index', ['note' => $record['id']]],
            'application' => ['staff.applications.index', ['application' => $record['id'], ...($record['status'] === 'pending' ? [] : ['tab' => $record['status']])]],
            'withdrawal' => ['staff.payments.index', ['q' => $record['reference']]],
            'disbursement' => ['staff.disbursements.show', ['disbursement' => $record['id']]],
            'complaint' => ['staff.complaints.index', ['complaint' => $record['id']]],
            'data_request' => ['staff.personal-data.index', ['request' => $record['id']]],
            'audit' => in_array('businesses.view', $permissions, true) ? ['staff.businesses.show', ['business' => $record['extra']]] : ['staff.audits.index', []],
            default => ['staff.exceptions.index', ['kind' => $record['status'], 'q' => $record['reference']]],
        };

        return ['url' => route($name, $query, false), 'method' => 'get'];
    }
}
