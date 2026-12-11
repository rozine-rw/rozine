<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

/**
 * `AdminExceptionsProps` (`staff-exceptions-v1`) from the live exceptions read. A variance is an
 * open reconciliation break on a provider clearing account, worded as Reconciliation words it and
 * opening that page; a halt is an Investor account case in force, opening the Investor where the
 * viewer may open that directory; an audit is a Flash Audit unfinished after its 24-hour clock (BRS
 * AUD-R07), opening the Business where the viewer may open that directory; a complaint is one past its
 * 4-hour acknowledgement or 48-hour resolution clock (BRS CMP-R03), opening it on Complaints where the
 * viewer may answer it; a cart release is a whole-cart checkout whose group expiry failed or has not
 * run (#383 step 4c), which a viewer with `cart.releases.resolve` can retry from here. Arrears wait on
 * the servicing schedule, so their chip counts none.
 *
 * Each exception carries its deadline, its owner and its latest escalation (#813; BRS ADM-R04). On
 * the web console it offers Assign (to anyone who works exceptions), Escalate, and Resolve where it
 * is resolved here: a variance, halt, overdue audit, a raise funded but never paid out (#810), or a
 * possible sanctions or PEP match, which only Compliance sees and clears (#817). The API reads the handling but offers no
 * command. Unassigned counts the matched exceptions with no owner.
 *
 * The search matches the reference, the subject and the description; the chips count what the
 * search matches, and the kind filter and the limit then cut the list, oldest first.
 *
 * @phpstan-import-type Variance from \App\Application\Operations\BrowseExceptions
 * @phpstan-import-type Halt from \App\Application\Operations\BrowseExceptions
 * @phpstan-import-type Audit from \App\Application\Operations\BrowseExceptions
 * @phpstan-import-type LateComplaint from \App\Application\Operations\BrowseExceptions
 * @phpstan-import-type StuckCartRelease from \App\Application\Operations\BrowseExceptions
 * @phpstan-import-type ScreeningMatch from \App\Application\Operations\BrowseExceptions
 * @phpstan-import-type State from \App\Application\Operations\Contracts\ExceptionActions
 * @phpstan-import-type Owner from \App\Application\Operations\Contracts\ExceptionActions
 *
 * @phpstan-type Item array{
 *     id: string, kind: 'arrears'|'halt'|'variance'|'audit'|'complaint'|'cart_release'|'disbursement'|'screening', reference: string, subject: array{kind: 'account'|'investor'|'business', label: string},
 *     note_title: string|null, description: string, amount: array{currency: string, amount: string}|null, dpd: null, opened_at: string, age_days: int,
 *     owner: array{actor: string, at: string, reason: null}|null, link: array{url: string, method: string}|null,
 *     retry: array{url: string, method: string}|null
 * }
 */
class StaffExceptionsResource extends JsonResource
{
    private const array KINDS = ['arrears', 'halt', 'variance', 'audit', 'complaint', 'cart_release', 'disbursement', 'screening'];

    /** Resolved on this queue; a complaint and a cart release have their own remedy. */
    private const array RESOLVABLE = ['variance', 'halt', 'audit', 'disbursement', 'screening'];

    private const array LISTS = ['UN' => 'UN sanctions list', 'OFAC' => 'OFAC sanctions list', 'EU' => 'EU sanctions list', 'PEP' => 'politically exposed persons list'];

    private const array ACCOUNTS = ['deposits' => 'Deposit collections (provider clearing)', 'withdrawals' => 'Withdrawal payouts (provider clearing)'];

    private const array SCOPES = ['deposits' => 'deposits', 'withdrawals' => 'withdrawals', 'primary_commitments' => 'new purchases',
        'secondary_trading' => 'secondary trading'];

    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var array{variances: list<Variance>, halts: list<Halt>, audits: list<Audit>, complaints: list<LateComplaint>, cart_releases: list<StuckCartRelease>, disbursements: list<array<string, mixed>>, screenings: list<ScreeningMatch>, owners: list<Owner>, search: string, kind: string|null, owner?: string|null, viewer_id?: int, limit: int, roles: list<string>, permissions: list<string>} $resource */
        $resource = $this->resource;
        $prefix = $request->routeIs('api.*') ? 'api.v1.' : '';
        $route = fn (string $name, array $query = []): array => ['url' => route($prefix.$name, $query, false), 'method' => 'get'];
        // The console opens an Investor or Business on its own page (#880); the API keeps the directory link.
        $investor = fn (string $party): array => $prefix === '' ? $route('staff.investors.show', ['investor' => $party]) : $route('staff.investors.index', ['investor' => $party]);
        $business = fn (string $id): array => $prefix === '' ? $route('staff.businesses.show', ['business' => $id]) : $route('staff.businesses.index', ['business' => $id]);
        $reconciliation = in_array('reconciliation.view', $resource['permissions'], true);
        $investors = in_array('investors.verify', $resource['permissions'], true);
        $businesses = in_array('businesses.view', $resource['permissions'], true);
        $complaints = in_array('complaints.answer', $resource['permissions'], true);
        $resolve = $prefix === '' && in_array('cart.releases.resolve', $resource['permissions'], true);
        // The CMA supervisor seat reads the queue but never works it (BRS ADM-R06).
        $seat = in_array('supervisor', $resource['roles'], true);
        $command = fn (string $step, string $kind, string $id): array => ['url' => route('staff.exceptions.'.$step, ['kind' => $kind, 'subject' => $id], false), 'method' => 'post'];
        /** @param State $handling */
        $handled = fn (string $kind, string $id, ?string $deadline, array $handling): array => ['deadline' => $deadline,
            'owner' => $handling['owner'] === null ? null : ['actor' => $handling['owner']['name'], 'at' => $handling['owner']['at'], 'reason' => null],
            'owner_id' => $handling['owner']['id'] ?? null,
            'escalation' => $handling['escalation'],
            'actions' => $prefix !== '' || $seat ? null : ['assign' => [...$command('assign', $kind, $id), 'owners' => $resource['owners'],
                'current' => $handling['owner']['id'] ?? null], 'escalate' => $command('escalate', $kind, $id),
                'resolve' => in_array($kind, self::RESOLVABLE, true) ? $command('resolve', $kind, $id) : null,
                // A sanctions or PEP match is cleared as a false positive by Resolve, or confirmed here (#817 QA).
                'confirm' => $kind === 'screening' ? ['url' => route('staff.exceptions.screening.confirm', ['match' => $id], false), 'method' => 'post'] : null]];

        $items = [];
        foreach ($resource['variances'] as $break) {
            $items[] = ['id' => $break['id'], 'kind' => 'variance', 'reference' => $break['reference'],
                'subject' => ['kind' => 'account', 'label' => self::ACCOUNTS[$break['account_id']]], 'note_title' => null,
                'description' => StaffReconciliationResource::describe($break), 'amount' => ['currency' => 'RWF', 'amount' => $break['amount']], 'dpd' => null,
                'opened_at' => $break['opened_at'], 'age_days' => $break['age_days'], ...$handled('variance', $break['id'], $break['deadline'], $break['handling']),
                'link' => $reconciliation ? $route('staff.reconciliation.index') : null];
        }
        foreach ($resource['halts'] as $hold) {
            $items[] = ['id' => $hold['id'], 'kind' => 'halt', 'reference' => 'HLD-'.Str::upper(Str::substr($hold['id'], -6)),
                'subject' => ['kind' => 'investor', 'label' => $hold['name'] ?? 'Investor without an account'], 'note_title' => null,
                'description' => self::hold($hold), 'amount' => null, 'dpd' => null, 'opened_at' => $hold['effective_at'], 'age_days' => $hold['age_days'],
                ...$handled('halt', $hold['id'], $hold['deadline'], $hold['handling']), 'link' => $investors ? $investor($hold['party_id']) : null];
        }
        foreach ($resource['audits'] as $audit) {
            $items[] = ['id' => $audit['id'], 'kind' => 'audit', 'reference' => 'AUD-'.Str::upper(Str::substr($audit['id'], -6)),
                'subject' => ['kind' => 'business', 'label' => $audit['business']], 'note_title' => null,
                'description' => ! $audit['overdue'] ? 'No Audit Partner can take this audit: open the business to see why and redispatch'
                    : 'Flash audit unfinished after 24 hours: '.match ($audit['status']) {
                        'offered' => 'offered to a partner, not yet accepted',
                        'accepted' => 'with '.($audit['partner'] ?? 'its partner').', report not sealed',
                        'operations' => 'no partner found, with Audit Operations',
                    }, 'amount' => null, 'dpd' => null, 'opened_at' => $audit['due_at'], 'age_days' => $audit['age_days'],
                ...$handled('audit', $audit['id'], $audit['deadline'], $audit['handling']), 'link' => $businesses ? $business($audit['business_id']) : null];
        }
        foreach ($resource['complaints'] as $complaint) {
            $items[] = ['id' => $complaint['id'], 'kind' => 'complaint', 'reference' => $complaint['reference'],
                'subject' => ['kind' => $complaint['role'], 'label' => $complaint['customer']], 'note_title' => null,
                'description' => $complaint['stage'] === 'acknowledge' ? 'Complaint not acknowledged within 4 hours'
                    : 'Complaint acknowledged but not resolved within 48 hours', 'amount' => null, 'dpd' => null, 'opened_at' => $complaint['due_at'],
                'age_days' => $complaint['age_days'], ...$handled('complaint', $complaint['id'], $complaint['deadline'], $complaint['handling']),
                'link' => $complaints ? $route('staff.complaints.index', ['complaint' => $complaint['id']]) : null];
        }
        foreach ($resource['cart_releases'] as $release) {
            $items[] = ['id' => $release['checkout_id'], 'kind' => 'cart_release', 'reference' => 'CRT-'.Str::upper(Str::substr($release['checkout_id'], -6)),
                'subject' => ['kind' => 'investor', 'label' => $release['investor'] ?? 'Investor without an account'], 'note_title' => null,
                'description' => ($release['reason_code'] === null ? 'Cart hold past its deadline, not yet released'
                    : 'Cart release failed ('.$release['reason_code'].', '.$release['attempts'].' '.Str::plural('attempt', $release['attempts']).')')
                    .': '.$release['lines'].' '.Str::plural('line', $release['lines']).' still held',
                'amount' => ['currency' => 'RWF', 'amount' => $release['total']], 'dpd' => null, 'opened_at' => $release['settles_at'],
                'age_days' => $release['age_days'], ...$handled('cart_release', $release['checkout_id'], $release['deadline'], $release['handling']),
                'link' => $investors ? $investor($release['party_id']) : null,
                'retry' => $resolve ? ['url' => route('staff.exceptions.cart-releases.retry', ['checkout' => $release['checkout_id']], false), 'method' => 'post'] : null];
        }
        $disbursements = in_array('disbursements.view', $resource['permissions'], true);
        foreach ($resource['disbursements'] as $raise) {
            $items[] = ['id' => $raise['id'], 'kind' => 'disbursement', 'reference' => 'RSE-'.Str::upper(Str::substr($raise['id'], -6)),
                'subject' => ['kind' => 'business', 'label' => $raise['business']], 'note_title' => $raise['title'],
                'description' => 'Funded in full but not paid out: '.match ($raise['reason']) {
                    'PAYOUT_SOURCE_UNAVAILABLE' => 'no payout source exists on this environment',
                    'OUTSIDE_MONEY_SIMULATION' => 'staging pays out only the Businesses its money simulation names',
                    default => 'the disbursement was never opened',
                }, 'amount' => ['currency' => 'RWF', 'amount' => $raise['amount']], 'dpd' => null, 'opened_at' => $raise['funded_at'],
                'age_days' => $raise['age_days'], ...$handled('disbursement', $raise['id'], $raise['deadline'], $raise['handling']),
                'link' => $disbursements ? $route('staff.disbursements.index') : null];
        }
        foreach ($resource['screenings'] as $case) {
            $items[] = ['id' => $case['id'], 'kind' => 'screening', 'reference' => 'SCR-'.Str::upper(Str::substr($case['id'], -6)),
                'subject' => $case['business'] === null ? ['kind' => 'investor', 'label' => $case['name']] : ['kind' => 'business', 'label' => $case['name'].' ('.$case['business'].')'],
                // What it matched against, so Compliance can judge it (#817 QA): the stub list matches every word of the name.
                'note_title' => null, 'description' => 'Possible match on the '.self::LISTS[$case['list']].'. Listed entry: '.$case['entry']
                    .'. Screened name: '.$case['name'].'. Basis: every word of the name matches the entry; the list gives no date of birth or nationality.',
                'amount' => null, 'dpd' => null, 'opened_at' => $case['opened_at'], 'age_days' => $case['age_days'],
                ...$handled('screening', $case['id'], null, $case['handling']),
                'link' => $investors && $case['verification_id'] !== null ? $route('staff.investor-verifications.index', ['verification' => $case['verification_id']]) : null];
        }
        $items = array_map(fn (array $item): array => $item + ['retry' => null], $items);
        usort($items, fn (array $a, array $b): int => [$a['opened_at'], $a['id']] <=> [$b['opened_at'], $b['id']]);

        $search = $resource['search'];
        $matched = $search === '' ? $items : array_values(array_filter($items, fn (array $item): bool => Str::contains(
            $item['reference'].' '.$item['subject']['label'].' '.$item['description'], $search, true)));
        // All, Mine (owned by the viewer) or Unassigned (#880 Needs attention); the kind chips count within it.
        $owner = $resource['owner'] ?? null;
        $viewer = $resource['viewer_id'] ?? null;
        $owned = fn (?string $filter): array => array_values(array_filter($matched, fn (array $item): bool => match ($filter) {
            'mine' => $item['owner_id'] !== null && $item['owner_id'] === $viewer,
            'unassigned' => $item['owner'] === null,
            default => true,
        }));
        $mine = $owned($owner);
        $kind = $resource['kind'];
        $listed = $kind === null ? $mine : array_values(array_filter($mine, fn (array $item): bool => $item['kind'] === $kind));
        $query = array_filter(['q' => $search === '' ? null : $search, 'owner' => $owner, 'kind' => $kind]);
        $strip = fn (array $item): array => array_diff_key($item, ['owner_id' => true]);

        return ['contract_version' => 'staff-exceptions-v1', 'staff_access_version' => 'staff-access-v1', 'server_time' => now()->toIso8601String(),
            'allowed_actions' => [], 'viewer' => (new StaffViewerResource($resource['roles']))->resolve($request),
            'nav' => (new StaffNavigationResource($resource['permissions']))->resolve($request),
            'badges' => ['applications' => null, 'disbursements' => null], 'search' => $search,
            'counts' => ['open' => count($matched), 'unassigned' => count(array_filter($matched, fn (array $item): bool => $item['owner'] === null))],
            'owners' => array_map(fn (?string $key): array => ['key' => $key ?? 'all', 'count' => count($owned($key)),
                'link' => $route('staff.exceptions.index', array_filter([...array_diff_key($query, ['owner' => true, 'kind' => true]), 'owner' => $key])), 'active' => $owner === $key],
                [null, 'mine', 'unassigned']),
            'chips' => [['key' => 'all', 'count' => count($mine), 'link' => $route('staff.exceptions.index', array_diff_key($query, ['kind' => true])), 'active' => $kind === null],
                ...array_map(fn (string $key): array => ['key' => $key, 'count' => count(array_filter($mine, fn (array $item): bool => $item['kind'] === $key)),
                    'link' => $route('staff.exceptions.index', [...$query, 'kind' => $key]), 'active' => $kind === $key], self::KINDS)],
            'exceptions' => array_map($strip, array_slice($listed, 0, $resource['limit'])),
            'pagination' => ['next' => count($listed) > $resource['limit'] && $resource['limit'] < 500 ? $route('staff.exceptions.index', [...$query, 'limit' => 500]) : null]];
    }

    /**
     * What an account case holds, in the words the console shows.
     *
     * @param  Halt  $hold
     */
    private static function hold(array $hold): string
    {
        $paused = implode(', ', array_map(fn (string $scope): string => self::SCOPES[$scope] ?? Str::headline($scope), $hold['scope']));
        $until = $hold['expires_at'] === null ? '' : ' until '.CarbonImmutable::parse($hold['expires_at'])->format('j M Y');

        return match ($hold['cause']) {
            'high_risk_hold' => 'Account on high-risk hold',
            'external_order' => 'Account restricted by an external order',
            default => 'Account case '.Str::headline($hold['cause']),
        }.': '.$paused.' paused'.$until;
    }
}
