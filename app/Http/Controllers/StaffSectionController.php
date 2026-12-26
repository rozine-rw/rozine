<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Auditor\Contracts\PartnerPay;
use App\Application\Business\BrowseBusinessDirectory;
use App\Application\Identity\GetStaffAccess;
use App\Application\Identity\PublishLegalTexts;
use App\Application\Operations\BrowseLedger;
use App\Application\Operations\ChangePlatformPolicies;
use App\Application\Operations\EngineSettings;
use App\Application\Operations\PausePlatform;
use App\Application\Operations\PlatformPolicies;
use App\Application\Operations\ReadSandboxUsage;
use App\Application\Operations\SwitchPlatformFeatures;
use App\Application\Secondary\Contracts\SecondaryOversight;
use App\Http\Resources\StaffNavigationResource;
use App\Http\Resources\StaffViewerResource;
use Brick\Math\BigInteger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * A console section the design shows but whose screen is not wired yet: any staff member may open
 * it, and it renders the console frame with the section's title and an empty state. Nothing is
 * read beyond the viewer's own access, so nothing can be invented, except where a section has a live
 * read: Policies lists the rules the domain enforces, Finance shows the ledger's fee revenue to
 * whoever may read the ledger, over every posting or a window of Kigali dates, Engines and Ratings show underwriters the engine's settings and the
 * rating scorecard, Ratings lists every rated Business to whoever may view Businesses, Secondary Market shows Compliance
 * the halts in force and open listings with their halt, lift and cancel commands, and App
 * Control shows how much of the sandbox's limits is used, which app features are built and the largest Businesses.
 *
 * @phpstan-import-type LedgerStreams from BrowseLedger
 * @phpstan-import-type RevenueStreams from BrowseLedger
 * @phpstan-import-type Charged from BrowseLedger
 * @phpstan-import-type RaisedAt from BrowseLedger
 * @phpstan-import-type FeeCharge from BrowseLedger
 */
class StaffSectionController extends Controller
{
    /** URL slug to the frame's section key. */
    public const SECTIONS = [
        'secondary-market' => 'secondary_market', 'risk' => 'risk',
        'compliance' => 'compliance', 'ratings' => 'ratings', 'deferrals' => 'deferrals', 'plus' => 'plus',
        'finance' => 'finance', 'messaging' => 'messaging', 'academies' => 'academies', 'app-control' => 'app_control', 'engines' => 'engines',
        'policies' => 'policies',
    ];

    /**
     * App Control's apps: each is served by this deployment, so it is online, with whether each of
     * the design's features is built in this release. Nothing here can be switched off from the console.
     */
    public const APPS = [
        ['key' => 'investor', 'features' => [['key' => 'sign_ups', 'state' => 'live'], ['key' => 'secondary_market', 'state' => 'not_built'],
            ['key' => 'academy', 'state' => 'not_built']]],
        ['key' => 'business', 'features' => [['key' => 'sign_ups', 'state' => 'live'], ['key' => 'note_creation', 'state' => 'live'],
            ['key' => 'monthly_reports', 'state' => 'live']]],
        ['key' => 'auditor', 'features' => [['key' => 'auditor_sign_ups', 'state' => 'live'], ['key' => 'auto_dispatch', 'state' => 'live'],
            ['key' => 'flash_audits', 'state' => 'live']]],
    ];

    /** The most Businesses App Control's content list shows, largest raise first. */
    private const CONTENT_LIMIT = 6;

    /** The most Businesses the rating book reads at once. */
    private const BOOK_LIMIT = 500;

    /** The role the frame names, most privileged first. */
    private const ROLES = ['superadmin', 'compliance', 'approver', 'analyst'];

    /**
     * Compliance and Messaging each have one live page: whoever may review investor identities is
     * sent to that queue, and whoever may read message history to Messaging & Automations.
     */
    public function show(Request $request, GetStaffAccess $access, BrowseLedger $ledger, BrowseBusinessDirectory $businesses, ReadSandboxUsage $sandbox,
        ChangePlatformPolicies $policies, SecondaryOversight $oversight, PartnerPay $pay, PausePlatform $pauses,
        SwitchPlatformFeatures $features, PublishLegalTexts $legal, string $section): Response|RedirectResponse
    {
        $staff = $access->handle((int) $request->user()?->getAuthIdentifier(), true);
        /** @var list<string> $roles */
        $roles = $staff['roles'];
        /** @var list<string> $permissions */
        $permissions = $staff['allowed_actions'];
        if ($section === 'compliance' && in_array('investors.verify', $permissions, true)) {
            return to_route('staff.users.index', ['kyc' => 'in_review']);
        }
        if ($section === 'messaging' && in_array('messaging.view', $permissions, true)) {
            return to_route('staff.messaging.index');
        }
        $name = (string) $request->user()?->name;
        /** @var array{from?: string|null, to?: string|null, before?: string|null} $period */
        $period = $section === 'finance' ? $request->validate(['from' => ['sometimes', 'nullable', 'date_format:Y-m-d'],
            'to' => ['sometimes', 'nullable', 'date_format:Y-m-d', 'after_or_equal:from'], 'before' => ['sometimes', 'nullable', 'ulid']]) : [];
        $before = $period['before'] ?? null;
        $period = ['from' => $period['from'] ?? null, 'to' => $period['to'] ?? null];
        $finance = $section === 'finance' && in_array('ledger.view', $permissions, true)
            ? [...self::finance($ledger->revenue((int) $request->user()?->getAuthIdentifier(), $period['from'], $period['to']), $policies->values(),
                ['platform_fee' => ! $features->isOn('platform_fee'), 'resale_market' => ! $features->isOn('resale_market')]), 'period' => $period,
                'months' => self::earnedByMonth($ledger->revenueByMonth((int) $request->user()?->getAuthIdentifier(), $period['from'], $period['to'])),
                'businesses' => self::earnedByBusiness($ledger->revenueByBusiness((int) $request->user()?->getAuthIdentifier(), $period['from'], $period['to'])),
                'charges' => self::charges($ledger->charges((int) $request->user()?->getAuthIdentifier(), $period['from'], $period['to'], $before), $before),
                'sweep' => self::sweep($ledger->revenue((int) $request->user()?->getAuthIdentifier())['amounts']),
                'partner_pay' => self::partnerPay($pay->book((int) $request->user()?->getAuthIdentifier()), in_array('partners.pay.hold', $permissions, true))] : [];
        $underwriter = in_array('applications.review', $permissions, true);
        $content = $section === 'app-control' && in_array('businesses.view', $permissions, true)
            ? self::content($businesses->directory((int) $request->user()?->getAuthIdentifier(), 'all', 'raised', '', '', self::CONTENT_LIMIT)['rows']) : [];
        $book = $section === 'ratings' && in_array('businesses.view', $permissions, true)
            ? self::book($businesses->directory((int) $request->user()?->getAuthIdentifier(), 'all', 'name', '', '', self::BOOK_LIMIT)['rows']) : [];
        $overview = $section === 'secondary-market' && in_array('secondary.halt', $permissions, true)
            ? $oversight->overview((int) $request->user()?->getAuthIdentifier()) : null;
        // The page's tiles read the same overview as its tables, so they never contradict them (QA #867).
        $market = $overview === null ? [] : ['market_oversight' => self::oversight($overview, in_array('secondary.listings.cancel', $permissions, true)),
            'counts' => ['orders' => $overview['open_orders'], 'trades' => $overview['trade_count'], 'tradable' => $overview['tradable_notes']],
            'figures' => ['volume' => $overview['volume_today']]];

        return Inertia::render('admin/section', ['server_time' => now()->toIso8601String(),
            'viewer' => ['id' => (string) $request->user()?->getAuthIdentifier(), 'name' => $name, 'email' => (string) $request->user()?->email,
                'initials' => StaffViewerResource::initials($name), 'role' => current(array_intersect(self::ROLES, $roles)) ?: 'analyst'],
            'nav' => (new StaffNavigationResource($permissions))->resolve($request),
            'badges' => ['applications' => null, 'disbursements' => null], 'search' => '', 'section' => self::SECTIONS[$section],
            'rules' => $section === 'policies' ? PlatformPolicies::rules($policies->values()) : [], ...$finance, ...$book, ...$market,
            ...($section === 'policies' ? ['policy_changes' => self::changes($policies->board((int) $request->user()?->getAuthIdentifier()))] : []),
            ...($section === 'app-control' ? ['sandbox' => $sandbox->handle((int) $request->user()?->getAuthIdentifier()), 'apps' => self::APPS, 'content' => $content] : []),
            ...($section === 'app-control' && in_array('platform.pause', $permissions, true)
                ? ['platform_pauses' => self::pauses($pauses->board((int) $request->user()?->getAuthIdentifier())),
                    'platform_features' => [...$features->board((int) $request->user()?->getAuthIdentifier()),
                        'action' => ['url' => route('staff.platform.feature', [], false), 'method' => 'post']]] : []),
            ...($section === 'app-control' && in_array('consent.documents.record', $permissions, true)
                ? ['legal_texts' => ['texts' => self::legalTexts($legal->board(), in_array('legal.texts.edit', $permissions, true)),
                    'action' => ['url' => route('staff.legal-texts.publish', [], false), 'method' => 'post']]] : []),
            'engine' => match (true) {
                ! $underwriter => [],
                $section === 'engines' => EngineSettings::engines($policies->values()),
                $section === 'ratings' => EngineSettings::scorecard(),
                default => [],
            }]);
    }

    /**
     * The Secondary Market page's halts in force, open listings and issued notes for Compliance
     * (SEC-R08, SEC-R09), with the route each command posts to: a halt of the whole market unless one
     * is in force, a halt of one note (listed or not) unless it is halted, a lift for every halt, and
     * a cancel for every listing when the viewer may cancel. `mode` says how resale runs (`live`,
     * `simulated` on UAT, or `off`); `trading` is whether it runs at all.
     *
     * @param  array{mode: 'live'|'simulated'|'off', halts: list<array{halt_id: string, note_id: string|null, deal_name: string|null, reason: string, halted_at: string}>,
     *     listings: list<array{listing_id: string, note_id: string, deal_name: string, remaining_units: string, price: array{currency: string, amount: string}, listed_at: string, expires_at: string}>,
     *     notes: list<array{note_id: string, deal_name: string}>, trades: list<array<string, mixed>>, trade_count: int,
     *     fees_collected: array{currency: string, amount: string}, activity: list<array{day: string, trades: int, gross: array{currency: string, amount: string}}>}  $overview
     * @return array<string, mixed>
     */
    private static function oversight(array $overview, bool $mayCancel): array
    {
        $route = fn (string $name, array $parameters = []): array => ['url' => route($name, $parameters, false), 'method' => 'post'];
        $halted = array_map(fn (array $halt): ?string => $halt['note_id'], $overview['halts']);

        return ['trading' => $overview['mode'] !== 'off', 'mode' => $overview['mode'], 'market_halted' => in_array(null, $halted, true),
            'halt' => in_array(null, $halted, true) ? null : $route('staff.secondary.halt'),
            'halts' => array_map(fn (array $halt): array => [...$halt, 'lift' => $route('staff.secondary.lift')], $overview['halts']),
            'listings' => array_map(fn (array $listing): array => [...$listing,
                'halt_note' => in_array($listing['note_id'], $halted, true) ? null : $route('staff.secondary.halt'),
                'cancel' => $mayCancel ? $route('staff.secondary.listings.cancel', ['listing' => $listing['listing_id']]) : null], $overview['listings']),
            // While the whole market is halted every note already is, so none offers its own halt (QA #816).
            'notes' => array_map(fn (array $note): array => [...$note,
                'halt' => in_array(null, $halted, true) || in_array($note['note_id'], $halted, true) ? null : $route('staff.secondary.halt')], $overview['notes']),
            'trades' => $overview['trades'], 'trade_count' => $overview['trade_count'], 'fees_collected' => $overview['fees_collected'],
            'activity' => $overview['activity']];
    }

    /**
     * App Control's legal text sets, each text with the route a Super-admin saves an edit to
     * (`legal.texts.edit`, 16 Dec 2026); null for everyone else, who reads the texts only.
     *
     * @param  list<array{documents: list<array{key: string}>}&array<string, mixed>>  $board
     * @return list<array<string, mixed>>
     */
    private static function legalTexts(array $board, bool $editable): array
    {
        return array_map(fn (array $row): array => [...$row, 'documents' => array_map(fn (array $document): array => [...$document,
            'edit' => $editable ? ['url' => route('staff.legal-texts.edit', ['text' => $document['key']], false), 'method' => 'post'] : null],
            $row['documents'])], $board);
    }

    /**
     * App Control's finer halts (BRS v4.2 OD-30 under ADM-R02) for whoever holds `platform.pause`:
     * each platform-wide switch with the pause in force on it, if any, the businesses paused one by
     * one, the latest resumed pauses, and the businesses that can be paused. A switch offers its pause
     * route while it is running and every pause in force offers its resume.
     *
     * @param  array{in_force: list<array<string, mixed>>, history: list<array<string, mixed>>, businesses: list<array{business_id: string, name: string}>}  $board
     * @return array<string, mixed>
     */
    private static function pauses(array $board): array
    {
        $route = fn (string $name, array $parameters = []): array => ['url' => route($name, $parameters, false), 'method' => 'post'];
        $withResume = fn (array $pause): array => [...$pause, 'resume' => $route('staff.platform.resume', ['pause' => $pause['pause_id']])];
        $switches = [];
        foreach (['new_raises', 'sign_ups', 'withdrawals'] as $key) {
            $current = current(array_filter($board['in_force'], fn (array $pause): bool => $pause['switch'] === $key)) ?: null;
            $switches[] = ['key' => $key, 'pause' => $current === null ? null : $withResume($current), 'pause_action' => $current === null ? $route('staff.platform.pause') : null];
        }
        $paused = array_values(array_filter($board['in_force'], fn (array $pause): bool => $pause['switch'] === 'business'));
        $pausedIds = array_column($paused, 'business_id');

        return ['switches' => $switches, 'businesses' => array_map($withResume, $paused),
            'pausable' => array_values(array_filter($board['businesses'], fn (array $business): bool => ! in_array($business['business_id'], $pausedIds, true))),
            'pause_business' => $route('staff.platform.pause'), 'history' => $board['history']];
    }

    /**
     * The Policies page's changeable settings with the routes each one may be changed or decided by:
     * a proposal for staff who may propose and the setting has no change waiting, an approval and a
     * refusal for founders who have not decided the waiting change yet.
     *
     * @param  array{settings: list<array<string, mixed>>, history: list<array<string, mixed>>, approvals_needed: int, can_propose: bool, can_approve: bool}  $board
     * @return array<string, mixed>
     */
    private static function changes(array $board): array
    {
        $route = fn (string $name, array $parameters = []): array => ['url' => route($name, $parameters, false), 'method' => 'post'];
        $settings = array_map(function (array $setting) use ($board, $route): array {
            /** @var array{id: string, viewer_decided: bool}|null $pending */
            $pending = $setting['pending'];
            $decidable = $pending !== null && $board['can_approve'] && ! $pending['viewer_decided'];

            return [...$setting, 'pending' => $pending === null ? null : [...$pending,
                'approve' => $decidable ? $route('staff.policies.approve', ['change' => $pending['id']]) : null,
                'reject' => $decidable ? $route('staff.policies.reject', ['change' => $pending['id']]) : null]];
        }, $board['settings']);

        return ['settings' => $settings, 'history' => $board['history'], 'approvals_needed' => $board['approvals_needed'],
            'propose' => $board['can_propose'] ? $route('staff.policies.propose') : null, 'can_approve' => $board['can_approve']];
    }

    /**
     * The rating book: every Business with a published rating, by name, and how many there are. No
     * rating history is kept yet, so a band change, its trend and its reason are not read.
     *
     * @param  list<array{business_id: string, name: string, sector: string, rating: array{band: string, score: string}|null}>  $rows
     * @return array{counts: array{rated: int}, book: list<array{key: string, business: string, sector: string, rating: array{band: string, score: string}}>}
     */
    private static function book(array $rows): array
    {
        $book = [];
        foreach ($rows as $row) {
            if ($row['rating'] !== null) {
                $book[] = ['key' => $row['business_id'], 'business' => $row['name'], 'sector' => $row['sector'], 'rating' => $row['rating']];
            }
        }

        return ['counts' => ['rated' => count($book)], 'book' => $book];
    }

    /**
     * App Control's content: the Businesses that raised most, each with its sector and rating, active
     * once verified. Nothing can be edited, disabled or removed from here yet.
     *
     * @param  list<array{business_id: string, name: string, sector: string, kyc: string, rating: array{band: string, score: string}|null}>  $rows
     * @return list<array{key: string, type: string, name: string, sector: string, rating: array{band: string, score: string}|null, state: string}>
     */
    private static function content(array $rows): array
    {
        return array_map(fn (array $row): array => ['key' => $row['business_id'], 'type' => 'business', 'name' => $row['name'], 'sector' => $row['sector'],
            'rating' => $row['rating'], 'state' => $row['kyc'] === 'verified' ? 'active' : 'pending'], $rows);
    }

    /**
     * Finance's figures for whoever may read the ledger: everything Rozine earned, the primary market's
     * part of it (the platform fee and the spread on older papers), the fee on investors' earnings and
     * the resale fee, and one row per stream: what the ledger holds for it, the rates its transactions
     * were charged at when they happened with what came in at each, the rate the founders have in
     * force now, whether App Control has it switched off and who pays it. New papers carry no spread,
     * so it has no rate now. The withdrawal and repayment fees are the founders'
     * (zero while LED-R04 and FEE-R01 list none); there is no loss reserve (GEN-R01).
     *
     * `raises` lists every raise paid out by the fee it paid, so the total raised and the raises that
     * paid no fee are both in view.
     *
     * @param  array{amounts: LedgerStreams, charged: array<string, list<Charged>>, unrated: array<string, array{amount: string, charged_on: string}>, raises: list<RaisedAt>}  $revenue
     * @param  array<string, int>  $policies  the settings in force
     * @param  array{platform_fee: bool, resale_market: bool}  $off  the App Control features switched off now
     * @return array{figures: array<string, array{currency: string, amount: string}>, streams: list<array{key: string, rate: array{key: string, value: string, term?: string}|null, charged: list<array<string, mixed>>, unrated: array<string, mixed>|null, off: bool, paid_by: string|null, collected: array{currency: string, amount: string}|null}>, raises: list<array<string, mixed>>}
     */
    private static function finance(array $revenue, array $policies, array $off): array
    {
        $amounts = $revenue['amounts'];
        $rules = array_column(PlatformPolicies::rules($policies), null, 'key');
        $stream = fn (string $key, ?string $rate, bool $isOff, string $paidBy): array => ['key' => $key,
            'rate' => $rate === null ? null : array_intersect_key($rules[$rate], array_flip(['key', 'value', 'term'])),
            'charged' => array_map(self::charged(...), $revenue['charged'][$key] ?? []),
            'unrated' => isset($revenue['unrated'][$key]) ? ['collected' => self::rwf($revenue['unrated'][$key]['amount']), 'charged_on' => self::rwf($revenue['unrated'][$key]['charged_on'])] : null,
            'off' => $isOff, 'paid_by' => $paidBy, 'collected' => self::rwf($amounts[$key])];

        return ['figures' => ['revenue' => self::rwf(self::earned($amounts)), 'primary' => self::rwf((string) BigInteger::of($amounts['platform_fee'])->plus($amounts['spread'])),
            'investor_fees' => self::rwf($amounts['earnings_fee']), 'secondary' => self::rwf($amounts['resale_fee'])],
            'streams' => [$stream('platform_fee', 'platform_fee', $off['platform_fee'], 'business'),
                $stream('audit_partner_share', 'cpa_share', $off['platform_fee'], 'business'),
                $stream('spread', null, false, 'business'),
                $stream('audit_partner_spread_share', null, false, 'business'),
                $stream('deposit_fees', null, false, 'investor'),
                $stream('earnings_fee', 'earnings_fee', false, 'investor'),
                $stream('resale_fee', 'resale_fee', $off['resale_market'], 'seller'),
                $stream('withdrawal_fee', 'withdrawal_fee', $off['platform_fee'], 'investor'),
                $stream('repayment_fee', 'repayment_fee', $off['platform_fee'], 'business')],
            'raises' => array_map(fn (array $row): array => [...$row, 'raised' => self::rwf($row['raised']), 'fee' => self::rwf($row['fee']),
                'rozine' => self::rwf($row['rozine']), 'partner' => self::rwf($row['partner'])], $revenue['raises'])];
    }

    /**
     * A rate transactions were charged at, what came in at it and the amount it was charged on.
     *
     * @param  Charged  $charged
     * @return array<string, mixed>
     */
    private static function charged(array $charged): array
    {
        return ['unit' => $charged['unit'], 'value' => $charged['value'], 'listing_fee' => $charged['listing_fee'], 'application_fee' => $charged['application_fee'],
            'collected' => self::rwf($charged['amount']), 'charged_on' => $charged['charged_on'] === null ? null : self::rwf($charged['charged_on'])];
    }

    /**
     * Finance's list of charges, each with the ledger entry that holds its lines. `before` is the
     * page's own cursor, so the page can offer the way back to the newest.
     *
     * @param  array{charges: list<FeeCharge>, total: int, next: string|null}  $page
     * @return array<string, mixed>
     */
    private static function charges(array $page, ?string $before): array
    {
        return ['rows' => array_map(fn (array $row): array => [...$row, 'charged_on' => $row['charged_on'] === null ? null : self::rwf($row['charged_on']),
            'fee' => self::rwf($row['fee']), 'rozine' => self::rwf($row['rozine']), 'partner' => self::rwf($row['partner']),
            'url' => route('staff.ledger.index', ['entry' => $row['id']], false)], $page['charges']),
            'total' => $page['total'], 'next' => $page['next'], 'before' => $before];
    }

    /** @return array{currency: string, amount: string} */
    private static function rwf(string $amount): array
    {
        return ['currency' => 'RWF', 'amount' => $amount];
    }

    /**
     * What Rozine keeps: every stream but the Audit Partners' shares.
     *
     * @param  RevenueStreams  $streams
     */
    private static function earned(array $streams): string
    {
        return (string) BigInteger::sum($streams['platform_fee'], $streams['spread'], $streams['deposit_fees'], $streams['earnings_fee'], $streams['resale_fee'],
            $streams['withdrawal_fee'], $streams['repayment_fee']);
    }

    /**
     * One row of Finance's month and Business tables: the main streams, the small ones (deposit,
     * withdrawal and repayment fees) together, and what they add up to.
     *
     * @param  RevenueStreams  $streams
     * @return array<string, array{currency: string, amount: string}>
     */
    private static function split(array $streams): array
    {
        return ['platform_fee' => self::rwf($streams['platform_fee']), 'spread' => self::rwf($streams['spread']), 'earnings_fee' => self::rwf($streams['earnings_fee']),
            'resale_fee' => self::rwf($streams['resale_fee']),
            'other' => self::rwf((string) BigInteger::sum($streams['deposit_fees'], $streams['withdrawal_fee'], $streams['repayment_fee'])),
            'total' => self::rwf(self::earned($streams))];
    }

    /**
     * @param  list<array{month: string, streams: RevenueStreams}>  $months
     * @return list<array<string, mixed>>
     */
    private static function earnedByMonth(array $months): array
    {
        return array_map(fn (array $row): array => ['month' => $row['month'], ...self::split($row['streams'])], $months);
    }

    /**
     * @param  list<array{business_id: string|null, name: string|null, streams: RevenueStreams}>  $businesses
     * @return list<array<string, mixed>>
     */
    private static function earnedByBusiness(array $businesses): array
    {
        return array_map(fn (array $row): array => ['business_id' => $row['business_id'], 'name' => $row['name'], ...self::split($row['streams'])], $businesses);
    }

    /**
     * The fee sweep (BRS LED-R06): what Rozine has earned on each stream since the ledger began,
     * what has moved to the operating account and what waits for the next daily sweep. Fees move by
     * system instruction only, matched to fee entries, once an operating account is connected (OD-18
     * proposes daily after reconciliation); none is yet, so nothing has been swept and everything
     * earned is awaiting. The Audit Partners' share is theirs, not Rozine's, so it is not swept.
     *
     * @param  LedgerStreams  $revenue
     * @return list<array{key: string, earned: array{currency: string, amount: string}, swept: array{currency: string, amount: string}, awaiting: array{currency: string, amount: string}}>
     */
    private static function sweep(array $revenue): array
    {
        $rows = [];
        foreach (['platform_fee', 'spread', 'deposit_fees', 'earnings_fee', 'resale_fee', 'withdrawal_fee', 'repayment_fee'] as $key) {
            $rows[] = ['key' => $key, 'earned' => ['currency' => 'RWF', 'amount' => $revenue[$key]], 'swept' => ['currency' => 'RWF', 'amount' => '0'],
                'awaiting' => ['currency' => 'RWF', 'amount' => $revenue[$key]]];
        }

        return $rows;
    }

    /**
     * What Rozine owes each Audit Partner (BRS FEE-R02), with Treasury's hold and, for a viewer who
     * holds `partners.pay.hold`, the command that holds or releases it.
     *
     * @param  list<array{party_id: string, name: string, credits: int, owed: string, paid: string, hold: array{actor: string, at: string, reason: string}|null}>  $book
     * @return list<array<string, mixed>>
     */
    private static function partnerPay(array $book, bool $mayHold): array
    {
        $rows = [];
        foreach ($book as $row) {
            $command = $row['hold'] === null ? 'hold' : 'release';
            $rows[] = ['party_id' => $row['party_id'], 'name' => $row['name'], 'credits' => $row['credits'],
                'owed' => ['currency' => 'RWF', 'amount' => $row['owed']], 'paid' => ['currency' => 'RWF', 'amount' => $row['paid']], 'hold' => $row['hold'],
                'actions' => $mayHold ? [$command => ['url' => route('staff.partner-pay.'.$command, ['party' => $row['party_id']], false), 'method' => 'post']] : (object) []];
        }

        return $rows;
    }
}
