<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\GetStaffAccess;
use App\Application\Operations\BrowseNotes;
use App\Http\Requests\Staff\ListNotesRequest;
use App\Http\Resources\StaffNotesResource;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * The designed Notes register (`primary.view`): every published raise as a note, by where it sits now, searched and tabbed.
 * `?register=<note>` downloads that note's holder register as CSV instead (CMA sandbox point 15).
 */
class StaffNotesController extends Controller
{
    /** The design shows a first page and opens the rest on request. */
    private const LIMIT = 50;

    public function __invoke(ListNotesRequest $request, BrowseNotes $notes, GetStaffAccess $access): Response|StreamedResponse
    {
        $actorId = (int) $request->user()?->getAuthIdentifier();
        $register = $request->validated('register');
        if ($register !== null) {
            return $this->register($notes->register($actorId, strtolower((string) $register), now('UTC')->format('Y-m-d\TH:i:s\Z')), (string) $register);
        }
        $page = $notes->handle($actorId);
        $staff = $access->handle($actorId);
        $open = $request->validated('note');
        $note = $open === null ? null : array_find($page['notes'], fn (array $row): bool => strtolower($row['campaign_id']) === strtolower((string) $open));

        return Inertia::render('admin/notes', (new StaffNotesResource([...$page, 'tab' => (string) $request->validated('tab', 'all'),
            'open' => $note === null ? null : ['note' => $note, 'holders' => $notes->holders($actorId, $note['campaign_id'])],
            'search' => trim((string) $request->validated('q', '')), 'sort' => (string) $request->validated('sort', 'newest'), 'limit' => (int) $request->validated('limit', self::LIMIT),
            'roles' => $staff['roles'], 'permissions' => $staff['allowed_actions']]))->resolve($request));
    }

    /** The holder register's columns, in order. */
    private const array REGISTER_COLUMNS = ['at', 'event', 'holder', 'party_id', 'units', 'principal_rwf', 'return_rwf', 'fee_rwf', 'amount_rwf', 'reference'];

    /**
     * @param  list<array{at: string, event: string, holder: string, party_id: string, units: string, principal: string, return: string, fee: string, amount: string, reference: string}>  $rows
     */
    private function register(array $rows, string $noteId): StreamedResponse
    {
        return response()->streamDownload(function () use ($rows): void {
            $out = fopen('php://output', 'wb') ?: throw new RuntimeException('The CSV output stream could not be opened.');
            fputcsv($out, self::REGISTER_COLUMNS, escape: '');
            foreach ($rows as $row) {
                fputcsv($out, array_map(self::cell(...), [$row['at'], $row['event'], $row['holder'], $row['party_id'], $row['units'], $row['principal'],
                    $row['return'], $row['fee'], $row['amount'], $row['reference']]), escape: '');
            }
            fclose($out);
        }, 'rozine-holder-register-'.strtoupper($noteId).'-'.now('Africa/Kigali')->format('Y-m-d-His').'.csv',
            ['Content-Type' => 'text/csv; charset=UTF-8', 'Cache-Control' => 'private, no-store']);
    }

    /** A cell a spreadsheet will not run as a formula. */
    private static function cell(string $value): string
    {
        return preg_match('/^[=+\-@\t\r]/', $value) === 1 ? "'".$value : $value;
    }
}
