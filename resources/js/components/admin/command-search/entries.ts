import { automationName } from '@/components/admin/automation-name';
import {
    PAGE_WORDS,
    POLICY_WORDS,
} from '@/components/admin/command-search/words';
import { GROUPS, LIT_BY } from '@/components/admin/navigation';
import {
    POLICY_TABS,
    SECTION_DESIGNS,
} from '@/components/admin/section-designs';
import { policyValue } from '@/components/admin/ui';
import type { useTranslation } from '@/hooks/use-translation';
import en from '@/lib/i18n/catalogs/en';
import { translate } from '@/lib/i18n/translate';
import type { MessageCode } from '@/lib/i18n/types';
import { formatRwf } from '@/lib/rozine/format';
import type {
    AdminFrameSection,
    AdminFrameShellProps,
    ConsoleRecord,
    ConsoleRecordKind,
    ConsoleSearchSettings,
    Tone,
} from '@/types/admin';

/** One thing the console search can open. */
export type SearchEntry = {
    id: string;
    kind:
        | 'page'
        | 'tab'
        | 'section'
        | 'setting'
        | 'switch'
        | 'person'
        | 'business'
        | 'raise'
        | 'money'
        | 'case';
    title: string;
    /** Where it sits, from the outside in; a page at the top of the menu has none. */
    path: string[];
    /** The page it opens, which gives it its icon. */
    section: AdminFrameSection;
    url: string;
    /** What it is set to, or the state it is in. */
    value?: string;
    /** The colour `value` is shown in; there whenever a value is. */
    tone?: Tone;
    /** A reference, an email or an amount beside the path. */
    meta?: string;
    /** What it means, shown when only this holds the searched words. */
    hint?: string;
    keywords?: string;
    /** Its place among results that match equally well. */
    boost?: number;
    /** The least a record the server found scores, though the browser cannot see why it matched. */
    base?: number;
};

type Translate = ReturnType<typeof useTranslation>['t'];
type Nav = AdminFrameShellProps['nav'];

/** Adds to a page's address the tab it opens on and the row it lands on. */
function at(
    url: string,
    query: Record<string, string> = {},
    find?: string,
): string {
    const search = new URLSearchParams(query).toString();

    return `${url}${search === '' ? '' : `?${search}`}${find === undefined ? '' : `#find-${find}`}`;
}

/** The English wording too, so a page is found by either name in the other languages. */
const english = (code: MessageCode): string => translate(en, 'en', code);

/** The tabs a page of its own reads from its address, with the label each shows. */
const PAGE_TABS: Partial<
    Record<AdminFrameSection, { param: string; tabs: [string, MessageCode][] }>
> = {
    applications: {
        param: 'tab',
        tabs: [
            ['pending', 'admin.applications.tab.pending'],
            ['approved', 'admin.applications.tab.approved'],
            ['rejected', 'admin.applications.tab.rejected'],
            ['closed', 'admin.applications.tab.closed'],
        ],
    },
    audits: {
        param: 'tab',
        tabs: [
            ['needs_action', 'admin.audits.tab.needs_action'],
            ['flash', 'admin.audits.tab.flash'],
            ['dispatching', 'admin.audits.tab.dispatching'],
            ['fieldwork', 'admin.audits.tab.fieldwork'],
            ['cosign', 'admin.audits.tab.cosign'],
            ['sealed', 'admin.audits.tab.sealed'],
        ],
    },
    notes: {
        param: 'tab',
        tabs: [
            ['live', 'admin.design.notes.tab.live'],
            ['repaying', 'admin.design.notes.tab.repaying'],
            ['matured', 'admin.design.notes.tab.matured'],
            ['failed', 'admin.design.notes.tab.failed'],
        ],
    },
    messaging: {
        param: 'tab',
        tabs: [
            ['automations', 'admin.design.messaging.tab.automations'],
            ['templates', 'admin.design.messaging.tab.templates'],
            ['campaigns', 'admin.design.messaging.tab.campaigns'],
            ['history', 'admin.design.messaging.tab.history'],
        ],
    },
    users: {
        param: 'status',
        tabs: [['deleted', 'admin.users.tab.deleted']],
    },
};

/** The pages drawn from the section designs, whose tabs and tables are listed there. */
const DESIGNED = [
    'ratings',
    'deferrals',
    'plus',
    'finance',
    'app_control',
    'engines',
] as const;

/** App Control's tabs only some staff see. */
const GUARDED_TAB_WORDS: Partial<Record<string, string>> = {
    pauses: 'stop halt freeze',
    sandbox: 'cma limits features',
    legal: 'terms privacy contract disclaimer',
};

/** The console's pages, tabs and tables this viewer's menu links to, and their settings once known. */
export function consoleEntries(
    nav: Nav,
    settings: ConsoleSearchSettings | null,
    t: Translate,
): SearchEntry[] {
    const entries: SearchEntry[] = [];
    const name = (section: AdminFrameSection) => t(`admin.nav.${section}`);
    const link = (section: AdminFrameSection) => nav[section]?.url;

    const page = (section: AdminFrameSection, path: string[]) => {
        const url = link(section);

        if (url !== undefined) {
            entries.push({
                id: `page:${section}`,
                kind: 'page',
                title: name(section),
                path,
                section,
                url,
                hint: t(`admin.section.${section}.subtitle`),
                keywords: `${PAGE_WORDS[section]} ${english(`admin.nav.${section}`)}`,
            });
        }
    };

    for (const { group, items } of GROUPS) {
        for (const section of items) {
            page(
                section,
                group === null ? [] : [t(`admin.nav.group.${group}`)],
            );
        }
    }

    for (const [section, parent] of Object.entries(LIT_BY)) {
        page(section as AdminFrameSection, [name(parent)]);
    }

    const tab = (
        section: AdminFrameSection,
        key: string,
        label: MessageCode,
        url: string,
        keywords = '',
        hint?: MessageCode,
    ) =>
        entries.push({
            id: `tab:${section}:${key}`,
            kind: 'tab',
            title: t(label),
            path: [name(section)],
            section,
            url,
            keywords: `${keywords} ${english(label)}`,
            hint: hint && t(hint),
        });

    for (const [key, { param, tabs }] of Object.entries(PAGE_TABS)) {
        const section = key as AdminFrameSection;
        const url = link(section);

        for (const [value, label] of url === undefined ? [] : tabs) {
            tab(section, value, label, at(String(url), { [param]: value }));
        }
    }

    for (const section of DESIGNED) {
        const url = link(section);
        const design = SECTION_DESIGNS[section];

        if (url === undefined || design === undefined) {
            continue;
        }

        const hidden = (key: string | undefined): boolean =>
            section === 'app_control' &&
            ((key === 'pauses' && !settings?.pauses.length) ||
                (key === 'legal' && !settings?.legal));

        for (const { key, label } of design.tabs ?? []) {
            // The tab listing everything is the page itself.
            if (key !== 'all' && !hidden(key)) {
                tab(
                    section,
                    key,
                    label,
                    at(url, { tab: key }),
                    GUARDED_TAB_WORDS[key],
                );
            }
        }

        for (const block of design.blocks) {
            const under = design.tabs?.find((item) => item.key === block.tab);
            const title = t(block.title);

            if (under === undefined || t(under.label) !== title) {
                entries.push({
                    id: `section:${section}:${block.key}`,
                    kind: 'section',
                    title,
                    path: [name(section), ...(under ? [t(under.label)] : [])],
                    section,
                    url: at(
                        url,
                        block.tab === undefined ? {} : { tab: block.tab },
                        `block-${block.key}`,
                    ),
                    hint: block.sub && t(block.sub),
                    keywords: english(block.title),
                });
            }
        }
    }

    const policies = link('policies');

    if (policies !== undefined) {
        for (const group of POLICY_TABS) {
            tab(
                'policies',
                group,
                `admin.design.policies.tab.${group}`,
                at(policies, {}, `block-${group}`),
                '',
                `admin.design.policies.${group}.sub`,
            );
        }
    }

    return settings === null
        ? entries
        : [...entries, ...settingEntries(nav, settings, t)];
}

/** Every setting with what it is set to now: policies, engine inputs, switches, legal texts, messages. */
function settingEntries(
    nav: Nav,
    settings: ConsoleSearchSettings,
    t: Translate,
): SearchEntry[] {
    const entries: SearchEntry[] = [];
    const policies = nav.policies?.url;
    const engines = nav.engines?.url;
    const ratings = nav.ratings?.url;
    const control = nav.app_control?.url;
    const messaging = nav.messaging?.url;

    for (const rule of policies === undefined ? [] : settings.policies) {
        const label = `admin.policy.${rule.key}` as const;
        const group = POLICY_TABS.find((key) => key === rule.tab);

        entries.push({
            id: `policy:${rule.key}`,
            kind: 'setting',
            title: t(label),
            path: [
                t('admin.nav.policies'),
                ...(group ? [t(`admin.design.policies.tab.${group}`)] : []),
            ],
            section: 'policies',
            url: at(String(policies), {}, rule.key),
            value: policyValue(rule, t),
            tone: 'blue',
            hint: t(`admin.policy.hint.${rule.key}` as MessageCode),
            keywords: `${POLICY_WORDS[rule.key] ?? ''} ${english(label)}`,
            boost: 1,
        });
    }

    for (const [section, url, rows] of [
        ['engines', engines, settings.engines],
        ['ratings', ratings, settings.ratings],
    ] as const) {
        const design = SECTION_DESIGNS[section];

        for (const row of url === undefined ? [] : rows) {
            const label = `admin.engine.${row.key}` as const;
            const under =
                design?.tabs?.find((item) => item.key === row.tab)?.label ??
                design?.blocks.find((item) => item.key === row.tab)?.title;

            entries.push({
                id: `${section}:${row.tab}:${row.key}`,
                kind: 'setting',
                title: t(label),
                path: [t(`admin.nav.${section}`), ...(under ? [t(under)] : [])],
                section,
                url: at(
                    String(url),
                    section === 'engines' ? { tab: row.tab } : {},
                    row.key,
                ),
                value: row.value,
                tone: 'blue',
                keywords: `${section === 'ratings' ? 'score weight' : ''} ${english(label)}`,
                boost: -1.5,
            });
        }
    }

    if (control !== undefined) {
        const app = t('admin.nav.app_control');
        const pause = (
            key: 'new_raises' | 'sign_ups' | 'withdrawals' | 'business',
            paused?: boolean,
        ) =>
            entries.push({
                id: `pause:${key}`,
                kind: 'switch',
                title: t(`admin.pauses.switch.${key}`),
                path: [app, t('admin.design.app_control.tab.pauses')],
                section: 'app_control',
                url: at(control, { tab: 'pauses' }, `pause-${key}`),
                ...(paused !== undefined && {
                    value: t(
                        paused
                            ? 'admin.pauses.state.paused'
                            : 'admin.pauses.state.running',
                    ),
                    tone: paused ? 'red' : 'green',
                }),
                hint: t(`admin.pauses.effect.${key}`),
                keywords: `pause stop halt switch ${english(`admin.pauses.switch.${key}`)}`,
            });

        for (const row of settings.pauses) {
            pause(row.key, row.paused);
        }

        if (settings.pauses.length > 0) {
            pause('business');
        }

        for (const { key, enabled } of settings.features) {
            entries.push({
                id: `feature:${key}`,
                kind: 'switch',
                title: t(`admin.features.name.${key}`),
                path: [
                    app,
                    t('admin.design.app_control.tab.sandbox'),
                    t('admin.features.title'),
                ],
                section: 'app_control',
                url: at(control, { tab: 'sandbox' }, `feature-${key}`),
                value: t(
                    enabled
                        ? 'admin.features.state.on'
                        : 'admin.features.state.off',
                ),
                tone: enabled ? 'green' : 'grey',
                hint: t(`admin.features.${enabled ? 'on' : 'off'}.${key}`),
                keywords: `switch toggle turn on enable feature ${english(`admin.features.name.${key}`)}`,
            });
        }

        for (const [key, row] of settings.legal ? LEGAL_TEXTS : []) {
            entries.push({
                id: `legal:${key}`,
                kind: 'setting',
                title: t(`admin.legal.kind.${key}`),
                path: [app, t('admin.design.app_control.tab.legal')],
                section: 'app_control',
                url: at(control, { tab: 'legal' }, `legal-${row}`),
                keywords: `legal agreement contract wording ${english(`admin.legal.kind.${key}`)}`,
            });
        }
    }

    if (messaging !== undefined) {
        const place = (tab: 'automations' | 'templates', audience: string) => [
            t('admin.nav.messaging'),
            t(`admin.design.messaging.tab.${tab}`),
            audience,
        ];

        for (const row of settings.automations) {
            const label = automationName(row.kind);

            entries.push({
                id: `automation:${row.audience}:${row.kind}`,
                kind: 'setting',
                title: t(label),
                path: place(
                    'automations',
                    t(`admin.messaging.audience.${row.audience}`),
                ),
                section: 'messaging',
                url: at(
                    messaging,
                    { tab: 'automations' },
                    `${row.audience}-${row.kind}`,
                ),
                hint: t(`admin.messaging.trigger.${row.kind}`),
                keywords: `email notification message automation ${english(label)}`,
                boost: -1.5,
            });
        }

        for (const row of settings.templates) {
            const label = `admin.messaging.template.${row.key}` as const;

            entries.push({
                id: `template:${row.key}`,
                kind: 'setting',
                title: t(label),
                path: place(
                    'templates',
                    t(`admin.messaging.audience.${row.audience}`),
                ),
                section: 'messaging',
                url: at(messaging, { tab: 'templates' }, row.key),
                keywords: `email notification message template ${english(label)}`,
                boost: -1.5,
            });
        }
    }

    return entries;
}

/** Each legal document and the row of Legal texts it is read under. */
const LEGAL_TEXTS = [
    ['terms', 'consent'],
    ['privacy', 'consent'],
    ['disclosures', 'consent'],
    ['engagement_terms', 'auditor_terms'],
] as const;

type Labels = Record<string, [MessageCode, Tone]>;

const COMPLAINT: Labels = {
    awaiting: ['admin.complaints.status.awaiting', 'amber'],
    acknowledged: ['admin.complaints.status.acknowledged', 'blue'],
    answered: ['admin.complaints.status.answered', 'green'],
    resolved: ['admin.complaints.status.resolved', 'grey'],
};

/** How each kind of record reads: its group, the page it opens and the name of each state. */
const RECORDS: Record<
    ConsoleRecordKind,
    {
        kind: SearchEntry['kind'];
        section: AdminFrameSection;
        path: MessageCode[];
        states?: Labels;
    }
> = {
    user: {
        kind: 'person',
        section: 'users',
        path: ['admin.nav.users'],
        states: {
            verified: ['admin.users.kyc.verified', 'green'],
            in_review: ['admin.users.kyc.in_review', 'amber'],
            in_progress: ['admin.users.kyc.in_progress', 'blue'],
            rejected: ['admin.users.kyc.rejected', 'red'],
            not_started: ['admin.users.kyc.not_started', 'grey'],
            closed: ['admin.command.state.deleted', 'red'],
        },
    },
    business: {
        kind: 'business',
        section: 'businesses',
        path: ['admin.nav.businesses'],
    },
    institution: {
        kind: 'person',
        section: 'institutions',
        path: ['admin.nav.institutions'],
        states: {
            approved: ['admin.institutions.status.approved', 'green'],
            submitted: ['admin.institutions.status.submitted', 'amber'],
            changes_requested: [
                'admin.institutions.status.changes_requested',
                'amber',
            ],
            draft: ['admin.institutions.status.draft', 'grey'],
            rejected: ['admin.institutions.status.rejected', 'red'],
        },
    },
    auditor: {
        kind: 'person',
        section: 'auditors',
        path: ['admin.nav.auditors'],
    },
    staff: {
        kind: 'person',
        section: 'staff',
        path: ['admin.nav.staff'],
        states: {
            active: ['admin.command.state.active', 'green'],
            frozen: ['admin.command.state.frozen', 'red'],
        },
    },
    note: {
        kind: 'raise',
        section: 'notes',
        path: ['admin.nav.notes'],
        states: {
            live: ['admin.notes.state.live', 'blue'],
            funded: ['admin.notes.state.funded', 'green'],
            repaying: ['admin.notes.state.repaying', 'green'],
            matured: ['admin.notes.state.matured', 'grey'],
            failed: ['admin.notes.state.failed', 'red'],
        },
    },
    application: {
        kind: 'raise',
        section: 'applications',
        path: ['admin.nav.applications'],
        states: {
            pending: ['admin.applications.state.submitted', 'amber'],
            approved: ['admin.applications.state.approved', 'green'],
            closed: ['admin.applications.state.closed', 'grey'],
        },
    },
    withdrawal: {
        kind: 'money',
        section: 'payments',
        path: ['admin.nav.payments', 'admin.design.payments.kpi.withdrawals'],
        states: {
            pending: ['admin.payments.state.pending', 'amber'],
            unknown: ['admin.payments.state.unknown', 'red'],
        },
    },
    disbursement: {
        kind: 'money',
        section: 'disbursements',
        path: ['admin.nav.payments', 'admin.nav.disbursements'],
        states: {
            ready: ['admin.disbursements.state.ready', 'blue'],
            awaiting_second_approver: [
                'admin.disbursements.state.awaiting_second_approver',
                'amber',
            ],
            on_hold: ['admin.disbursements.state.on_hold', 'red'],
            queued: ['admin.disbursements.state.queued', 'blue'],
            dispatched: ['admin.disbursements.state.dispatched', 'blue'],
            paid: ['admin.disbursements.state.paid', 'green'],
            succeeded: ['admin.disbursements.state.succeeded', 'green'],
            failed: ['admin.disbursements.state.failed', 'red'],
            failed_closing: ['admin.disbursements.state.failed_closing', 'red'],
        },
    },
    complaint: {
        kind: 'case',
        section: 'complaints',
        path: ['admin.nav.compliance', 'admin.nav.complaints'],
        states: COMPLAINT,
    },
    data_request: {
        kind: 'case',
        section: 'personal_data',
        path: ['admin.nav.personal_data'],
        states: {
            received: ['admin.personal_data.status.received', 'amber'],
            ready: ['admin.personal_data.status.ready', 'green'],
            erased: ['admin.personal_data.status.erased', 'grey'],
            refused: ['admin.personal_data.status.refused', 'red'],
        },
    },
    audit: {
        kind: 'case',
        section: 'audits',
        path: ['admin.nav.audits'],
        states: {
            offered: ['admin.command.state.offered', 'blue'],
            accepted: ['admin.command.state.accepted', 'blue'],
            operations: ['admin.command.state.with_rozine', 'amber'],
            completed: ['admin.command.state.completed', 'green'],
            closed: ['admin.applications.state.closed', 'grey'],
            withdrawn: ['admin.command.state.withdrawn', 'grey'],
        },
    },
    exception: {
        kind: 'case',
        section: 'exceptions',
        path: ['admin.nav.risk', 'admin.nav.exceptions'],
        states: {
            halt: ['admin.exceptions.kind.halt', 'red'],
            cart_release: ['admin.exceptions.kind.cart_release', 'amber'],
            screening: ['admin.exceptions.kind.screening', 'red'],
            disbursement: ['admin.exceptions.kind.disbursement', 'amber'],
            variance: ['admin.exceptions.kind.variance', 'amber'],
        },
    },
    ledger: {
        kind: 'money',
        section: 'ledger',
        path: ['admin.nav.payments', 'admin.nav.ledger'],
    },
};

/** What a record the server found scores at least, before its place in the server's own order. */
const FOUND = 6;

/** Puts the person whose email was typed in full above everything else. */
const EXACT = 40;

/** The server's records as results. Their order within a kind is the server's. */
export function recordEntries(
    records: readonly ConsoleRecord[],
    query: string,
    t: Translate,
): SearchEntry[] {
    const email = query.includes('@') ? query.trim().toLowerCase() : null;

    return records.map((record, order) => {
        const { kind, section, path, states } = RECORDS[record.kind];
        const [label, tone]: [MessageCode | undefined, Tone] =
            record.kind === 'ledger'
                ? [`admin.ledger.kind.${record.status}` as MessageCode, 'grey']
                : (states?.[record.status ?? ''] ?? [undefined, 'grey']);
        const meta = [
            record.reference,
            record.detail,
            record.amount && formatRwf(record.amount),
        ].filter((part) => part !== null);

        return {
            id: `${record.kind}:${record.id}`,
            kind,
            title: record.title,
            path: path.map((code) => t(code)),
            section,
            url: record.link.url,
            ...(label !== undefined && { value: t(label), tone }),
            ...(meta.length > 0 && { meta: meta.join(' · ') }),
            base: FOUND,
            // Compared with its dots and dashes, which the words leave out.
            boost:
                (record.detail?.toLowerCase() === email ? EXACT : 0) -
                order / 100,
        };
    });
}

/** The words that name a part of one business's page. */
const BUSINESS_PARTS = {
    overview: ['overview', 'details'],
    controls: ['controls', 'control', 'freeze', 'unfreeze'],
    activity: ['activity', 'history'],
} as const;

/** The parts of a business's page the words name, and the words left to find the business by. */
export function businessParts(words: readonly string[]): {
    parts: (keyof typeof BUSINESS_PARTS)[];
    rest: string[];
} {
    const named = (word: string) =>
        (Object.keys(BUSINESS_PARTS) as (keyof typeof BUSINESS_PARTS)[]).filter(
            (part) =>
                (BUSINESS_PARTS[part] as readonly string[]).includes(word),
        );
    const rest = words.filter((word) => named(word).length === 0);

    return rest.length === 0
        ? { parts: [], rest: [...words] }
        : { parts: words.flatMap(named), rest };
}

/** "Kivu controls": the named parts of each business found, opening its page at that part. */
export function partEntries(
    businesses: readonly SearchEntry[],
    parts: readonly (keyof typeof BUSINESS_PARTS)[],
    t: Translate,
): SearchEntry[] {
    return businesses.flatMap((business) =>
        parts.map((part) => ({
            ...business,
            id: `${business.id}:${part}`,
            kind: 'tab' as const,
            title: t(`admin.parties.tab.${part}`),
            path: [...business.path, business.title],
            url: `${business.url}#find-${part}`,
            value: undefined,
            tone: undefined,
            meta: undefined,
            keywords: BUSINESS_PARTS[part].join(' '),
            boost: 6,
        })),
    );
}
