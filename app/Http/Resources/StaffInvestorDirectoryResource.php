<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The designed Investor directory (`admin/parties`, kind investor) from live records: the four
 * figures, the chips with their counts, the first sixty matches and one person's 360. Fields the
 * platform does not record yet are not invented: no country is captured at sign-up, and no
 * Investor can fall KYC-overdue, so those read empty or zero. A staff freeze (#812) marks the row and
 * its 360, where Compliance and Super-admins freeze or reactivate the account with a reason. The person's identity
 * submission rides on the 360 with the same documents and decisions as the review queue. The 360
 * lists the person's holdings by Business, largest first, with the principal and the notes held,
 * and the cash committed to raises whose notes are not issued yet, which the portfolio also counts.
 *
 * @phpstan-import-type DirectoryRow from \App\Application\Identity\Contracts\InvestorDirectoryStore
 * @phpstan-import-type Counts from \App\Application\Identity\Contracts\InvestorDirectoryStore
 * @phpstan-import-type Detail from \App\Application\Identity\Contracts\InvestorDirectoryStore
 * @phpstan-import-type Review from \App\Application\Identity\Contracts\InvestorVerificationReviewStore
 * @phpstan-import-type Fields from StaffAccountFreezeResource
 *
 * @phpstan-type Page array{
 *     rows: list<DirectoryRow>, matching: int, counts: Counts, awaiting_review: int, aum: string, chip: string, sort: string,
 *     search: string, party: Detail|null, review: Review|null, roles: list<string>, permissions: list<string>,
 *     freeze?: Fields|null
 * }
 */
class StaffInvestorDirectoryResource extends JsonResource
{
    private const CHIPS = ['all', 'verified', 'pending', 'kyc_overdue', 'frozen', 'restricted'];

    /** How each identity command reads in the 360's activity. */
    private const COMMANDS = [
        'verification.save' => ['Saved a step', 'grey'], 'verification.upload' => ['Uploaded a document', 'grey'],
        'verification.submit' => ['Submitted for review', 'blue'], 'verification.approve' => ['Approved by Compliance', 'green'],
        'verification.reject' => ['Sent back by Compliance', 'red'],
    ];

    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var Page $page */
        $page = $this->resource;
        $prefix = $request->routeIs('api.*') ? 'api.v1.' : '';
        $link = fn (array $query): array => ['url' => route($prefix.'staff.investors.index', $query, false), 'method' => 'get'];
        $money = fn (string $amount): array => ['currency' => 'RWF', 'amount' => $amount];
        $filters = array_filter(['q' => $page['search'], 'sort' => $page['sort'] === 'portfolio' ? '' : $page['sort']], fn (string $value): bool => $value !== '');
        $position = array_filter([...$filters, 'chip' => $page['chip'] === 'all' ? '' : $page['chip']], fn (string $value): bool => $value !== '');
        $counts = $page['counts'];
        $name = (string) $request->user()?->name;
        // Only compliance and superadmin hold investors.verify, so the directory is never shown to another role.
        $role = in_array('superadmin', $page['roles'], true) ? 'superadmin' : 'compliance';

        return ['contract_version' => 'staff-investor-directory-v1', 'server_time' => now()->toIso8601String(),
            'viewer' => ['id' => (string) $request->user()?->getAuthIdentifier(), 'name' => $name, 'email' => (string) $request->user()?->email,
                'initials' => StaffViewerResource::initials($name), 'role' => $role],
            'nav' => (new StaffNavigationResource($page['permissions']))->resolve($request),
            'badges' => ['applications' => null, 'disbursements' => null], 'search' => $page['search'], 'kind' => 'investor', 'policy' => [],
            'stats' => [['key' => 'total_investors', 'value' => ['kind' => 'count', 'value' => $counts['all']]],
                ['key' => 'kyc_verified', 'value' => ['kind' => 'percent', 'value' => (string) ($counts['all'] === 0 ? 0 : intdiv($counts['verified'] * 100, $counts['all']))]],
                ['key' => 'awaiting_kyc', 'value' => ['kind' => 'count', 'value' => $page['awaiting_review']]],
                ['key' => 'total_aum', 'value' => ['kind' => 'money', 'value' => $money($page['aum'])]]],
            'chips' => array_map(fn (string $chip): array => ['key' => $chip, 'count' => $counts[$chip], 'link' => $link([...$filters, ...($chip === 'all' ? [] : ['chip' => $chip])]),
                'active' => $chip === $page['chip']], self::CHIPS),
            'filters' => [['key' => 'sort', 'value' => $page['sort'], 'options' => [['value' => 'portfolio', 'label' => 'Sort: Portfolio value'],
                ['value' => 'holdings', 'label' => 'Sort: Holdings'], ['value' => 'wallet', 'label' => 'Sort: Wallet balance'], ['value' => 'name', 'label' => 'Sort: Name (A–Z)']]]],
            'shown' => count($page['rows']), 'total' => $page['matching'],
            'directory' => ['kind' => 'investor', 'rows' => array_map(fn (array $row): array => ['id' => $row['party_id'], 'name' => $row['name'], 'country' => '',
                'kyc' => $row['kyc'], 'portfolio' => $money($row['portfolio']), 'wallet' => $money($row['wallet']), 'holdings' => $row['holdings'],
                'businesses' => $row['businesses'], 'frozen' => $row['frozen'], 'restricted' => $row['restricted'], 'link' => $link([...$position, 'investor' => $row['party_id']])], $page['rows'])],
            'party' => $page['party'] === null ? null : self::party($page['party'], $page['review'], $link($position), $prefix,
                (new StaffAccountFreezeResource(['party_id' => $page['party']['row']['party_id'], 'fields' => $page['freeze'] ?? null, 'permissions' => $page['permissions']]))->resolve($request))];
    }

    /**
     * @param  Detail  $party
     * @param  Review|null  $review
     * @param  array{url: string, method: string}  $close
     * @param  array<string, mixed>  $freeze  the freeze fields and actions, from `StaffAccountFreezeResource`
     * @return array<string, mixed>
     */
    private static function party(array $party, ?array $review, array $close, string $prefix, array $freeze): array
    {
        $row = $party['row'];
        $money = fn (string $amount): array => ['kind' => 'money', 'value' => ['currency' => 'RWF', 'amount' => $amount]];

        return ['id' => $row['party_id'], 'kind' => 'investor', 'name' => $row['name'], 'subtitle' => $row['email'],
            'health' => $row['kyc'] === 'verified' ? 'active' : 'kyc_pending',
            'stats' => [['key' => 'portfolio', 'value' => $money($row['portfolio'])], ['key' => 'wallet', 'value' => $money($row['wallet'])],
                ['key' => 'holdings', 'value' => ['kind' => 'count', 'value' => $row['holdings']]], ['key' => 'businesses', 'value' => ['kind' => 'count', 'value' => $row['businesses']]]],
            'list' => ['key' => 'holdings', 'rows' => array_map(fn (array $holding): array => ['id' => $holding['business_id'], 'title' => $holding['name'],
                'tone' => 'green', 'detail' => ['kind' => 'holding', 'value' => ['currency' => 'RWF', 'amount' => $holding['principal']], 'notes' => $holding['notes']]],
                $party['holdings'])],
            // Cash committed to raises still filling or awaiting issue: in the portfolio, not yet a holding.
            'committed' => ['currency' => 'RWF', 'amount' => $party['committed']],
            'history' => array_map(fn (array $entry): array => ['id' => $entry['id'], 'at' => $entry['at'], 'actor' => $entry['actor'],
                'action' => ['code' => $entry['command'], 'label' => self::COMMANDS[$entry['command']][0] ?? $entry['command'], 'tone' => self::COMMANDS[$entry['command']][1] ?? 'grey'],
                'reason' => $entry['reason']], $party['history']),
            'kyc' => ['state' => $row['kyc'], 'due_on' => null], 'licence' => null, ...$freeze,
            'restricted_since' => $party['restricted_since'],
            // The console manages an Investor on their own page; the drawer is a quick look that opens it.
            'links' => ['close' => $close, ...($prefix === '' ? ['workspace' => ['url' => route('staff.investors.show', ['investor' => $row['party_id']], false), 'method' => 'get']] : [])],
            // KYC is decided in the Users drawer only (Erastus, 23 Nov 2026): on the web the 360 shows
            // the submission read-only, with a link to the account there.
            'verification' => $review === null ? null : ($prefix === '' ? [...StaffInvestorVerificationsResource::review($review, $close, $prefix),
                'actions' => (object) [], 'decide' => ['url' => route('staff.users.index', ['q' => $review['account']['email']], false), 'method' => 'get']]
                : StaffInvestorVerificationsResource::review($review, $close, $prefix))];
    }
}
