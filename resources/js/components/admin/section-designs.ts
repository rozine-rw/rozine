import type { MessageCode } from '@/lib/i18n/types';
import type { AdminPendingSectionProps } from '@/types/admin';

/**
 * The design's layout for each console section whose live reads are not wired yet (Rozine Admin
 * standalone design): its KPI tiles, tabs and tables, named by message code. The page renders the
 * labels, column heads and empty states only. No figure, policy value or sample record from the
 * design is carried here, and none of its actions are, because no server read or command backs them.
 */

type ColumnOf<C> = C extends `admin.design.col.${infer K}` ? K : never;

/** A shared column head, `admin.design.col.{column}`. */
export type DesignColumn = ColumnOf<MessageCode>;

export type DesignKpi = { label: MessageCode; sub?: MessageCode };

export type DesignTab = { key: string; label: MessageCode };

export type DesignBlock = {
    key: string;
    title: MessageCode;
    empty: MessageCode;
    sub?: MessageCode;
    /** A chart panel in the design: it renders as its titled empty state. */
    chart?: boolean;
    columns?: DesignColumn[];
    /** Shown only while this tab is selected; untabbed blocks always show. */
    tab?: string;
};

export type SectionDesign = {
    kpis?: DesignKpi[];
    /** The first tab is selected on open. */
    tabs?: DesignTab[];
    blocks: DesignBlock[];
};

/** Message codes under `admin.design.{section}`, checked against the catalog at build time. */
function codes<S extends string>(section: S) {
    const prefix = `admin.design.${section}` as const;

    return {
        kpi: <K extends string>(key: K) => ({
            label: `${prefix}.kpi.${key}` as const,
        }),
        captioned: <K extends string>(key: K) => ({
            label: `${prefix}.kpi.${key}` as const,
            sub: `${prefix}.kpi.${key}.sub` as const,
        }),
        tab: <K extends string>(key: K) => ({
            key,
            label: `${prefix}.tab.${key}` as const,
        }),
        sub: <K extends string>(key: K) => `${prefix}.${key}.sub` as const,
        block: <K extends string>(
            key: K,
            extra: Omit<DesignBlock, 'key' | 'title' | 'empty'> = {},
        ) => ({
            key,
            title: `${prefix}.${key}.title` as const,
            empty: `${prefix}.${key}.empty` as const,
            ...extra,
        }),
    };
}

const notes = codes('notes');
const primary = codes('primary_market');
const secondary = codes('secondary_market');
const reports = codes('reports');
const risk = codes('risk');
const compliance = codes('compliance');
const payments = codes('payments');
const ratings = codes('ratings');
const deferrals = codes('deferrals');
const plus = codes('plus');
const finance = codes('finance');
const messaging = codes('messaging');
const appControl = codes('app_control');
const engines = codes('engines');
const policies = codes('policies');
const health = codes('system_health');

const ENGINE_COLUMNS: DesignColumn[] = ['input', 'value', 'source'];

/** What Rozine kept, split by stream: Finance's month and Business tables. */
const EARNED_COLUMNS: DesignColumn[] = [
    'platform_fee',
    'spread',
    'earnings_fee',
    'resale_fee',
    'other_fees',
    'total',
];

/** Finance's revenue streams, grouped as the design groups them: by who pays and why. */
export const FINANCE_GROUPS = [
    'raise',
    'earnings',
    'trades',
    'residual',
] as const;

/** Policies' groups, in the design's order: each lists its rules under its title and what the rules decide. */
/** The Policies page's groups, in the order its tables and its founders' card list them. */
export const POLICY_TABS = [
    'fees',
    'underwriting',
    'business',
    'investor',
    'kyc',
    'penalties',
    'limits',
] as const;

export type PolicyGroup = (typeof POLICY_TABS)[number];

export const SECTION_DESIGNS: Record<
    AdminPendingSectionProps['section'],
    SectionDesign | undefined
> = {
    notes: {
        kpis: [
            notes.kpi('total'),
            notes.kpi('live'),
            notes.kpi('repaying'),
            notes.kpi('raised'),
        ],
        tabs: [
            notes.tab('all'),
            notes.tab('live'),
            notes.tab('repaying'),
            notes.tab('matured'),
            notes.tab('failed'),
        ],
        blocks: [
            notes.block('notes', {
                columns: [
                    'note',
                    'issuer',
                    'state',
                    'yield',
                    'term',
                    'funded',
                    'raised',
                ],
            }),
        ],
    },
    primary_market: {
        kpis: [
            primary.captioned('active'),
            primary.captioned('in_flight'),
            primary.captioned('fill'),
            primary.captioned('completion'),
        ],
        blocks: [
            primary.block('trend', { chart: true }),
            primary.block('raises', {
                columns: ['raise', 'funded', 'progress', 'closes'],
            }),
        ],
    },
    secondary_market: {
        kpis: [
            secondary.kpi('volume'),
            secondary.captioned('orders'),
            secondary.captioned('trades'),
            secondary.captioned('tradable'),
        ],
        blocks: [
            secondary.block('activity', { chart: true }),
            secondary.block('market', {
                sub: secondary.sub('market'),
                columns: [
                    'note',
                    'issuer',
                    'orders',
                    'avg_ask',
                    'spread',
                    'volume_30d',
                    'trades',
                ],
            }),
        ],
    },
    reports: {
        kpis: [
            reports.kpi('published'),
            reports.kpi('awaiting'),
            reports.kpi('breached'),
            reports.kpi('on_time'),
        ],
        blocks: [
            reports.block('field', {
                sub: reports.sub('field'),
                columns: [
                    'business',
                    'assigned_cpa',
                    'status',
                    'variance',
                    'signed',
                ],
            }),
            reports.block('monthly', {
                sub: reports.sub('monthly'),
                columns: ['business', 'period', 'audit_partner', 'status'],
            }),
        ],
    },
    risk: {
        kpis: [
            risk.kpi('exposure'),
            risk.kpi('late'),
            risk.kpi('distressed'),
            risk.kpi('default_probability'),
        ],
        blocks: [
            risk.block('distressed', {
                columns: [
                    'business',
                    'outstanding',
                    'days_late',
                    'risk',
                    'default_probability',
                ],
            }),
        ],
    },
    compliance: {
        kpis: [
            compliance.kpi('kyc_completion'),
            compliance.kpi('aml_alerts'),
            compliance.kpi('sanctions'),
            compliance.kpi('pending'),
        ],
        blocks: [
            compliance.block('queue', {
                columns: ['applicant', 'document', 'checks', 'decision'],
            }),
        ],
    },
    payments: {
        kpis: [
            payments.kpi('deposits'),
            payments.kpi('withdrawals'),
            payments.captioned('disbursed'),
            payments.captioned('awaiting'),
        ],
        blocks: [
            payments.block('movement', { chart: true }),
            payments.block('approvals', {
                columns: ['reference', 'user', 'type', 'amount', 'compliance'],
            }),
        ],
    },
    ratings: {
        kpis: [
            ratings.kpi('rated'),
            ratings.kpi('changed'),
            ratings.kpi('trending_down'),
            ratings.kpi('pinned'),
        ],
        tabs: [
            ratings.tab('all'),
            ratings.tab('changed'),
            ratings.tab('trending_down'),
        ],
        blocks: [
            ratings.block('book', {
                sub: ratings.sub('book'),
                columns: ['business', 'sector', 'band', 'change', 'reason'],
            }),
            ratings.block('weights', {
                sub: ratings.sub('weights'),
                columns: ENGINE_COLUMNS,
            }),
            ratings.block('bands', { columns: ENGINE_COLUMNS }),
            ratings.block('movers', {
                sub: ratings.sub('movers'),
                columns: ENGINE_COLUMNS,
            }),
        ],
    },
    deferrals: {
        kpis: [
            deferrals.kpi('this_month'),
            deferrals.kpi('live'),
            deferrals.kpi('deferred'),
            deferrals.kpi('extra_paid'),
        ],
        blocks: [
            deferrals.block('awaiting', {
                columns: ['business', 'why', 'ask', 'deferred', 'opened'],
            }),
            deferrals.block('live_plans', {
                sub: deferrals.sub('live_plans'),
                columns: [
                    'business',
                    'why',
                    'plan',
                    'deferred',
                    'due',
                    'state',
                ],
            }),
            deferrals.block('decided', {
                columns: ['business', 'plan', 'decision', 'decided'],
            }),
        ],
    },
    plus: {
        tabs: [plus.tab('tiers'), plus.tab('institutions'), plus.tab('all')],
        blocks: [
            plus.block('subscribers', {
                columns: ['investor', 'type', 'tier', 'monthly'],
            }),
            plus.block('orders', {
                sub: plus.sub('orders'),
                columns: [
                    'investor',
                    'min_interest',
                    'bands',
                    'filled_mtd',
                    'state',
                ],
            }),
        ],
    },
    finance: {
        kpis: [
            finance.captioned('revenue'),
            finance.captioned('primary'),
            finance.captioned('investor_fees'),
            finance.captioned('secondary'),
        ],
        tabs: [
            finance.tab('streams'),
            finance.tab('charges'),
            finance.tab('months'),
            finance.tab('businesses'),
            finance.tab('sweep'),
            finance.tab('partner_pay'),
        ],
        blocks: [
            finance.block('money_raised', {
                tab: 'streams',
                sub: finance.sub('money_raised'),
                columns: [
                    'rate_charged',
                    'raises',
                    'raised',
                    'fee',
                    'rozine_keeps',
                    'partner',
                ],
            }),
            ...FINANCE_GROUPS.map((key) =>
                finance.block(key, {
                    tab: 'streams',
                    sub: finance.sub(key),
                    columns: [
                        'stream',
                        'charged_on',
                        'rate_charged',
                        'rate_now',
                        'paid_by',
                        'collected',
                    ],
                }),
            ),
            finance.block('charges', {
                tab: 'charges',
                sub: finance.sub('charges'),
                columns: [
                    'posted',
                    'stream',
                    'paid_by',
                    'charged_on',
                    'rate_charged',
                    'fee',
                    'rozine_keeps',
                    'partner',
                ],
            }),
            finance.block('trend', { tab: 'months', chart: true }),
            finance.block('months', {
                tab: 'months',
                sub: finance.sub('months'),
                columns: ['month', ...EARNED_COLUMNS],
            }),
            finance.block('businesses', {
                tab: 'businesses',
                sub: finance.sub('businesses'),
                columns: ['business', ...EARNED_COLUMNS],
            }),
            finance.block('sweep', {
                tab: 'sweep',
                sub: finance.sub('sweep'),
                columns: ['stream', 'earned', 'swept', 'awaiting'],
            }),
            finance.block('partner_pay', {
                tab: 'partner_pay',
                sub: finance.sub('partner_pay'),
            }),
        ],
    },
    messaging: {
        tabs: [
            messaging.tab('automations'),
            messaging.tab('templates'),
            messaging.tab('campaigns'),
            messaging.tab('history'),
        ],
        blocks: [
            messaging.block('automations', {
                tab: 'automations',
                columns: ['rule', 'fires_when', 'timing', 'state'],
            }),
            messaging.block('templates', {
                tab: 'templates',
                columns: ['template', 'channel', 'updated'],
            }),
            messaging.block('campaigns', {
                tab: 'campaigns',
                columns: ['campaign', 'audience', 'sent'],
            }),
            messaging.block('history', {
                tab: 'history',
                columns: ['message', 'recipient', 'channel', 'sent'],
            }),
        ],
    },
    /** Academies has its own screen over the lesson catalogue. */
    academies: undefined,
    // Each of App Control's boards sits under its own tab; Pauses and Legal texts show only to staff
    // the server sends those boards for (APP_CONTROL_BOARD_TABS).
    app_control: {
        tabs: [
            appControl.tab('pauses'),
            appControl.tab('sandbox'),
            appControl.tab('apps'),
            appControl.tab('legal'),
        ],
        blocks: [
            appControl.block('sandbox', {
                tab: 'sandbox',
                sub: appControl.sub('sandbox'),
                columns: ['limit', 'used', 'cap', 'share'],
            }),
            appControl.block('apps', {
                tab: 'apps',
                sub: appControl.sub('apps'),
                columns: ['app', 'status', 'features'],
            }),
            appControl.block('content', {
                tab: 'apps',
                sub: appControl.sub('content'),
                columns: ['type', 'entity', 'status'],
            }),
        ],
    },
    engines: {
        tabs: [
            engines.tab('sizing'),
            engines.tab('refinance'),
            engines.tab('queue'),
            engines.tab('floors'),
            engines.tab('cpa'),
            engines.tab('loss'),
        ],
        blocks: [
            engines.block('sizing', {
                tab: 'sizing',
                sub: engines.sub('sizing'),
                columns: ENGINE_COLUMNS,
            }),
            engines.block('refinance', {
                tab: 'refinance',
                columns: ENGINE_COLUMNS,
            }),
            engines.block('queue', { tab: 'queue', columns: ENGINE_COLUMNS }),
            engines.block('floors', { tab: 'floors', columns: ENGINE_COLUMNS }),
            engines.block('cpa', { tab: 'cpa', columns: ENGINE_COLUMNS }),
            engines.block('loss', { tab: 'loss', columns: ENGINE_COLUMNS }),
        ],
    },
    // The design lists every policy group on one page, each titled with what its rules decide.
    policies: {
        blocks: POLICY_TABS.map((key) => ({
            key,
            tab: key,
            title: policies.tab(key).label,
            sub: policies.sub(key),
            empty: 'admin.design.policies.rules.empty',
            columns: ['rule', 'value', 'updated'],
        })),
    },
    system_health: {
        blocks: [
            health.block('signals', {
                columns: ['signal', 'status', 'reading', 'recommendation'],
            }),
        ],
    },
    // Designed screens whose live reads land in their own branches keep the plain empty state.
    today: undefined,
    businesses: undefined,
    auditors: undefined,
    staff: undefined,
    events: undefined,
};
