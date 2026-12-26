import {
    act,
    fireEvent,
    render,
    renderHook,
    screen,
    within,
} from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { AdminFrame } from '@/components/admin/admin-frame';
import { useFindAnchor } from '@/hooks/use-find-anchor';
import type {
    AdminFrameSection,
    AdminFrameShellProps,
    ConsoleRecord,
    ConsoleSearchResult,
    ConsoleSearchSettings,
} from '@/types/admin';
import coverageFixture from '../../../resources/fixtures/ui/admin-coverage.json';
import { answers, inertia, offline, resetInertia } from './inertia-mock';
import type { Responder } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const link = (url: string) => ({ url, method: 'get' as const });

const EVERY_PAGE: AdminFrameSection[] = [
    'today',
    'tasks',
    'applications',
    'audits',
    'users',
    'businesses',
    'auditors',
    'institutions',
    'staff',
    'notes',
    'payments',
    'disbursements',
    'ledger',
    'complaints',
    'personal_data',
    'exceptions',
    'finance',
    'ratings',
    'deferrals',
    'engines',
    'policies',
    'app_control',
    'messaging',
];

/** Each test is a different operator, as what one opened is remembered until a reload. */
let operator = 0;

const page = (sections: AdminFrameSection[] = EVERY_PAGE) => {
    const frame = structuredClone(coverageFixture.props) as unknown as Record<
        string,
        unknown
    > & { nav: Record<string, unknown> };

    return {
        ...frame,
        nav: {
            ...Object.fromEntries(
                Object.keys(frame.nav).map((key) => [key, null]),
            ),
            launcher: link('/'),
            ...Object.fromEntries(
                sections.map((key) => [key, link(`/admin/${key}`)]),
            ),
        },
        viewer: { ...(frame.viewer as object), id: `operator-${operator}` },
        search: '',
    } as unknown as AdminFrameShellProps;
};

const SETTINGS: ConsoleSearchSettings = {
    contract_version: 'staff-search-settings-v1',
    policies: [
        { key: 'platform_fee', tab: 'fees', value: '2%', version: null },
        {
            key: 'withdrawal_fee',
            tab: 'fees',
            value: '',
            term: 'none',
            version: null,
        },
        {
            key: 'cooling_off_hours',
            tab: 'investor',
            value: '12 h',
            version: null,
        },
        {
            key: 'withdrawal_max',
            tab: 'limits',
            value: 'RWF 2,000,000',
            version: null,
        },
    ] as unknown as ConsoleSearchSettings['policies'],
    engines: [
        { tab: 'sizing', key: 'target_dscr', value: '1.50×', source: 'UW' },
    ] as unknown as ConsoleSearchSettings['engines'],
    ratings: [
        { tab: 'weights', key: 'coverage', value: '30%', source: 'UW' },
    ] as unknown as ConsoleSearchSettings['ratings'],
    pauses: [
        { key: 'new_raises', paused: true },
        { key: 'withdrawals', paused: false },
    ],
    features: [
        { key: 'platform_fee', enabled: false },
        { key: 'resale_market', enabled: true },
    ],
    legal: true,
    automations: [
        {
            kind: 'business.disbursement_sent',
            category: 'money',
            audience: 'business',
            channels: ['mail'],
        },
    ] as unknown as ConsoleSearchSettings['automations'],
    templates: [
        { key: 'account.reset_password', audience: 'everyone' },
    ] as unknown as ConsoleSearchSettings['templates'],
};

const record = (
    given: Partial<ConsoleRecord> & Pick<ConsoleRecord, 'kind' | 'id'>,
): ConsoleRecord => ({
    title: 'Kivu Harvest Ltd',
    reference: null,
    status: null,
    detail: null,
    amount: null,
    link: link(`/admin/open/${given.id}`),
    ...given,
});

const found = (
    records: ConsoleRecord[],
    corrected: string | null = null,
): ConsoleSearchResult => ({
    contract_version: 'staff-search-v1',
    query: '',
    corrected,
    records,
});

const KIVU = record({
    kind: 'business',
    id: 'b1',
    reference: 'RDB 110294817',
    detail: 'Farming, Rubavu',
});

/** Opens the search over a page, answering its settings, then types and lets the records settle. */
async function open(
    typed: string,
    replies: Responder[] = [answers(found([]))],
    sections?: AdminFrameSection[],
    settings: Responder = answers(SETTINGS),
) {
    inertia.queue = [settings, ...replies];
    render(
        <AdminFrame section="today" {...page(sections)}>
            <p>Page</p>
        </AdminFrame>,
    );
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    await act(async () => vi.advanceTimersByTimeAsync(0));

    if (typed !== '') {
        await type(typed);
    }
}

const box = () => screen.getByRole('combobox', { name: 'Search the console' });

async function type(typed: string) {
    fireEvent.change(box(), { target: { value: typed } });
    await act(async () => vi.advanceTimersByTimeAsync(200));
}

const options = () =>
    screen.queryAllByRole('option').map((option) => option.textContent);

const scopes = () =>
    within(screen.getByRole('group', { name: 'Show' }))
        .getAllByRole('button')
        .map((button) => button.textContent);

beforeEach(() => {
    operator += 1;
    resetInertia();
    window.sessionStorage.clear();
    vi.useFakeTimers();
    Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    window.history.replaceState(null, '', '/');
});

describe('console search', () => {
    it('opens and closes with the shortcut and gives focus back', async () => {
        await open('');
        expect(box()).toHaveFocus();
        expect(options()[0]).toBe('TasksMain menu');
        fireEvent.keyDown(window, { key: 'K', metaKey: true });
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        fireEvent.keyDown(window, { key: 'k', ctrlKey: true, shiftKey: true });
        fireEvent.keyDown(window, { key: 'k' });
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

        // The sidebar's button and the phone's magnifier open it too, and Escape or Cancel closes it.
        const button = screen.getByRole('button', { name: 'Search' });
        button.focus();
        fireEvent.click(button);
        expect(box()).toHaveFocus();
        fireEvent.keyDown(window, { key: 'Escape' });
        expect(button).toHaveFocus();
        fireEvent.click(
            screen.getByRole('button', { name: 'Search the console' }),
        );
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('finds a setting by its name, with its path and value, and goes to its row', async () => {
        await open('platform fee');
        expect(options()[0]).toBe(
            'Platform fee · at disbursementPolicies›Fees2%',
        );
        expect(options()).toContain(
            'Platform feeApp Control›Sandbox›Sandbox feature switchesOff',
        );
        fireEvent.keyDown(box(), { key: 'Enter' });
        expect(inertia.visits).toEqual(['/admin/policies#find-platform_fee']);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it.each([
        ['cooling off', 'Review window', '#find-cooling_off_hours'],
        ['payout', 'Disbursements', '/admin/disbursements'],
        [
            'what is the largest withdrawal',
            'Largest withdrawal',
            '#find-withdrawal_max',
        ],
        ['pause new raises', 'New raises', '?tab=pauses#find-pause-new_raises'],
        ['deleted accounts', 'Deleted accounts', '?status=deleted'],
        [
            'engagement terms',
            'Engagement terms',
            '?tab=legal#find-legal-auditor_terms',
        ],
        [
            'reset password template',
            'Reset password',
            '?tab=templates#find-account.reset_password',
        ],
        [
            'funds disbursed',
            'Funds disbursed',
            '#find-business-business.disbursement_sent',
        ],
        ['sizing', 'Sizing', '/admin/engines?tab=sizing'],
        ['fee', 'Fees', '/admin/policies#find-block-fees'],
    ])('understands “%s”', async (typed, title, url) => {
        await open(typed);
        expect(options()[0]).toContain(title);
        fireEvent.click(screen.getAllByRole('option')[0]);
        expect(inertia.visits[0]).toContain(url);
    });

    it('puts a mistyped word right and says so', async () => {
        await open('withdrawl limt');
        expect(
            screen.getByText('Showing results for withdrawal limit'),
        ).toBeInTheDocument();
        expect(options()[0]).toContain('Largest withdrawal');
    });

    it('uses the server’s spelling of a name when nothing matches as typed', async () => {
        await open('kivuu harvst', [answers(found([KIVU], 'kivu harvest'))]);
        expect(
            screen.getByText('Showing results for kivu harvest'),
        ).toBeInTheDocument();
        expect(options()).toEqual([
            'Kivu Harvest LtdBusinesses·RDB 110294817 · Farming, Rubavu',
        ]);
    });

    it('lists every kind of record with its state, reference and amount', async () => {
        await open('kivu', [
            answers(
                found([
                    KIVU,
                    record({ kind: 'user', id: 'u', status: 'closed' }),
                    record({
                        kind: 'note',
                        id: 'n',
                        status: 'live',
                        reference: 'NTE-1',
                        amount: { currency: 'RWF', amount: '24000000' },
                    }),
                    record({ kind: 'ledger', id: 'l', status: 'platform_fee' }),
                    record({ kind: 'audit', id: 'a', status: 'operations' }),
                    record({ kind: 'auditor', id: 'p', status: 'unheard' }),
                ]),
            ),
        ]);
        expect(options()).toEqual([
            'Kivu Harvest LtdBusinesses·RDB 110294817 · Farming, Rubavu',
            'Kivu Harvest LtdUsersDeleted',
            'Kivu Harvest LtdAuditors',
            'Kivu Harvest LtdCommercial papers·NTE-1 · RWF 24,000,000Live',
            'Kivu Harvest LtdPayments›LedgerPlatform fee',
            'Kivu Harvest LtdAudit operationsWith Rozine',
        ]);
        expect(scopes()).toEqual([
            'All6',
            'People2',
            'Businesses1',
            'Raises1',
            'Money1',
            'Audits & cases1',
        ]);
        expect(inertia.calls.map((call) => call.url)).toEqual([
            '/admin/search/settings',
            '/admin/search?q=kivu',
        ]);
    });

    it('opens one business at the part named', async () => {
        await open('kivu controls', [answers(found([KIVU]))]);
        expect(inertia.calls[1].url).toBe('/admin/search?q=kivu');
        expect(options()[0]).toBe('ControlsBusinesses›Kivu Harvest Ltd');
        fireEvent.click(screen.getAllByRole('option')[0]);
        expect(inertia.visits).toEqual(['/admin/open/b1#find-controls']);
    });

    it('narrows to one kind, shows all of it, and offers the way back', async () => {
        const people = Array.from({ length: 7 }, (_, at) =>
            record({ kind: 'user', id: `u${at}`, title: `Keza ${at}` }),
        );
        await open('keza', [answers(found(people)), answers(found([]))]);
        expect(options()).toHaveLength(5);
        fireEvent.click(screen.getByRole('button', { name: 'Show all 7' }));
        expect(options()).toHaveLength(7);
        await type('sizing');
        expect(
            screen.getByText('There are 3 results outside People.'),
        ).toBeInTheDocument();
        fireEvent.click(
            screen.getByRole('button', { name: 'Search everything' }),
        );
        expect(options()[0]).toContain('Sizing');
        fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
        fireEvent.click(screen.getByRole('button', { name: 'People' }));
        expect(screen.getByText('Type to search People.')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
        expect(options()).toContain('Withdrawal feePolicies›FeesNone');
    });

    it('moves with the arrows and the pointer, and opens a new tab with Control', async () => {
        const tab = vi.spyOn(window, 'open').mockReturnValue(null);
        await open('');
        fireEvent.keyDown(box(), { key: 'ArrowUp' });
        const all = screen.getAllByRole('option');
        expect(all.at(-1)).toHaveAttribute('aria-selected', 'true');
        expect(box()).toHaveAttribute('aria-activedescendant', all.at(-1)?.id);
        fireEvent.keyDown(box(), { key: 'ArrowDown' });
        expect(all[0]).toHaveAttribute('aria-selected', 'true');
        fireEvent.mouseMove(all[2]);
        fireEvent.keyDown(box(), { key: 'Enter', ctrlKey: true });
        expect(tab).toHaveBeenCalledWith('/admin/users', '_blank', 'noopener');
        expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('says when nothing is found, offers somewhere to start, and keeps recent results', async () => {
        await open('zzqq');
        expect(
            screen.getByRole('heading', { name: 'Nothing found for “zzqq”' }),
        ).toBeInTheDocument();
        fireEvent.keyDown(box(), { key: 'Enter' });
        expect(inertia.visits).toEqual([]);
        fireEvent.click(screen.getByRole('button', { name: 'Fees' }));
        expect(options()[0]).toBe('FeesPolicies');
        fireEvent.keyDown(box(), { key: 'Enter' });
        fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
        expect(
            within(screen.getByRole('group', { name: 'Recent' }))
                .getAllByRole('option')
                .map((option) => option.textContent),
        ).toEqual(['FeesPolicies']);
    });

    it('says when records could not be loaded and tries again', async () => {
        await open('kivu', [offline()], undefined, offline());
        expect(screen.getByRole('status')).toHaveTextContent(
            'Some results couldn’t be loaded just now.',
        );
        inertia.queue = [answers(SETTINGS), answers(found([KIVU]))];
        fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
        await act(async () => vi.advanceTimersByTimeAsync(200));
        expect(options()).toHaveLength(1);
        expect(screen.getByRole('status')).toBeEmptyDOMElement();
    });

    it('never lets a late answer replace a newer one', async () => {
        let late: (value: unknown) => void = () => undefined;
        await open('kivu', [
            () => new Promise((resolve) => (late = resolve)),
            answers(found([record({ kind: 'user', id: 'u', title: 'Keza' })])),
        ]);
        expect(screen.getByRole('status')).toHaveTextContent(
            'Searching records…',
        );
        await type('keza');
        await act(async () => late(found([KIVU])));
        expect(options()).toEqual(['KezaUsers']);
    });

    it('puts the person whose email was typed first, over others it is close to (QA #1229)', async () => {
        const people = [
            ['u5', 'Walk Five', 'qa-walk5@rozine.test'],
            ['u66', 'QA Investor', 'qa-investor@rozine.test'],
        ].map(([id, title, detail]) =>
            record({ kind: 'user', id, title, detail }),
        );
        const complaint = record({
            kind: 'complaint',
            id: 'c1',
            title: 'QA Investor',
            reference: 'CMP-AG79DTY9',
        });
        await open('qa-investor@rozine.test', [
            answers(found([...people, complaint])),
            answers(found([...people, complaint])),
        ]);
        expect(options()[0]).toBe('QA InvestorUsers·qa-investor@rozine.test');
        await type('qa-investor');
        expect(options()[0]).toBe('QA InvestorUsers·qa-investor@rozine.test');
    });

    it('tells apart two people of one name whose emails differ by a dot (QA #1229)', async () => {
        const twins = [
            'controls.qa@rozine.test',
            'controls-qa@rozine.test',
        ].map((detail) =>
            record({ kind: 'user', id: detail, title: 'QA Twin', detail }),
        );
        await open('controls.qa@rozine.test', [
            answers(found(twins)),
            answers(found(twins)),
        ]);
        expect(options()[0]).toContain('controls.qa@rozine.test');
        await type(' Controls-QA@rozine.test ');
        expect(options()[0]).toContain('controls-qa@rozine.test');
    });

    it('offers nothing drawn from the last answer until the new one comes', async () => {
        let answer: (value: unknown) => void = () => undefined;
        const later = () => new Promise((resolve) => (answer = resolve));
        await open('kivu', [answers(found([KIVU])), later]);
        await type('umucyo controls');
        expect(options()).toEqual([]);
        fireEvent.keyDown(box(), { key: 'Enter' });
        expect(inertia.visits).toEqual([]);
        const umucyo = record({
            kind: 'business',
            id: 'b2',
            title: 'Umucyo Ltd',
        });
        await act(async () => answer(found([umucyo])));
        expect(options()[0]).toBe('ControlsBusinesses›Umucyo Ltd');

        // A name put right for one search is not offered for the next.
        inertia.queue = [answers(found([KIVU], 'kivu')), later];
        await type('kivvu');
        expect(options()).toEqual([
            'Kivu Harvest LtdBusinesses·RDB 110294817 · Farming, Rubavu',
        ]);
        await type('umucyo');
        expect(options()).toEqual([]);
        expect(
            screen.queryByText(/Showing results for/),
        ).not.toBeInTheDocument();

        // What still matches the new words stays while they are searched.
        await act(async () => answer(found([umucyo])));
        inertia.queue = [later];
        await type('umucyo ltd');
        expect(options()).toEqual(['Umucyo LtdBusinesses']);
    });

    it('remembers a record only until a reload, and never stores what it is called', async () => {
        const viewer = page().viewer.id;
        const before = `rozine.console.recent.${viewer}`;
        window.sessionStorage.setItem(
            before,
            JSON.stringify([
                {
                    id: 'user:u9',
                    title: 'Mutesi Test',
                    meta: 'mutesi@example.test',
                    section: 'users',
                    path: [],
                    url: '/admin/users',
                },
            ]),
        );
        await open('keza', [
            answers(
                found([
                    record({
                        kind: 'withdrawal',
                        id: 'w1',
                        title: 'Keza Test',
                        reference: 'WDR-ABC123',
                        detail: 'keza@example.test',
                        amount: { currency: 'RWF', amount: '450000' },
                        status: 'pending',
                    }),
                ]),
            ),
        ]);
        expect(options()[0]).toContain('450,000');
        fireEvent.keyDown(box(), { key: 'Enter' });
        inertia.queue = [answers(SETTINGS), answers(found([]))];
        fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
        await type('fees');
        fireEvent.keyDown(box(), { key: 'Enter' });

        // Opening the same page again keeps it once.
        inertia.queue = [answers(SETTINGS), answers(found([]))];
        fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
        await type('fees');
        fireEvent.keyDown(box(), { key: 'Enter' });

        // Only the page's id reaches the browser's storage, and the earlier format is gone.
        expect({ ...window.sessionStorage }).toEqual({
            [`rozine.console.recent-ids.${viewer}`]:
                expect.stringMatching(/^\["[a-z_:]+"\]$/u),
        });

        inertia.queue = [answers(SETTINGS)];
        fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
        await act(async () => vi.advanceTimersByTimeAsync(0));
        expect(
            within(screen.getByRole('group', { name: 'Recent' }))
                .getAllByRole('option')
                .map((option) => option.textContent),
        ).toEqual(['FeesPolicies', 'Keza TestPayments›Withdrawals']);
    });

    it('offers only what the viewer’s menu links to', async () => {
        await open(
            '',
            [],
            ['today', 'policies'],
            answers({ ...SETTINGS, pauses: [], features: [], legal: false }),
        );
        expect(scopes()).toEqual(['All', 'Pages', 'Settings']);
        expect(options()).toEqual(['PoliciesPlatform']);
        inertia.queue = [answers(found([]))];
        await type('pauses');
        expect(options()).toEqual([]);
    });

    it('names the Command key on a Mac', async () => {
        vi.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue(
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        );
        await open('');
        expect(screen.getByText('⌘ K')).toBeInTheDocument();
        expect(screen.getByText('⌘ ↵')).toBeInTheDocument();
    });

    it('finds a reference typed without its dash, and marks a letter only when it is all there is', async () => {
        const note = record({ kind: 'note', id: 'n', reference: 'NTE-RX2NWD' });
        await open('nte rx2 nwd', [
            answers(found([note])),
            answers(found([note])),
        ]);
        expect(options()[0]).toContain('NTE-RX2NWD');
        await type('k h');
        expect(screen.queryByText('K')).not.toBeInTheDocument();
    });

    it('puts right swapped letters here and a name on the server together, a recent result first', async () => {
        window.sessionStorage.setItem(
            `rozine.console.recent-ids.${page().viewer.id}`,
            JSON.stringify(['policy:withdrawal_fee', 7]),
        );
        await open('wihtdrawal', [
            answers(
                found(
                    [
                        record({
                            kind: 'user',
                            id: 'w',
                            title: 'Withdrawa Keza',
                        }),
                    ],
                    'withdrawa',
                ),
            ),
        ]);
        expect(
            screen.getByText('Showing results for withdrawal · withdrawa'),
        ).toBeInTheDocument();
        expect(options()).toContain('Withdrawa KezaUsers');
        expect(options()).toContain('Withdrawal feePolicies›FeesNone');
        await type('drawal');
        expect(options()).toContain('Withdrawal feePolicies›FeesNone');
    });

    it('keeps the results here when the server only has another spelling', async () => {
        await open('fees', [answers(found([KIVU], 'kivu'))]);
        expect(options()[0]).toBe('FeesPolicies');
        expect(options().join()).not.toContain('Kivu');
        expect(
            screen.queryByText(/Showing results for/),
        ).not.toBeInTheDocument();
    });

    it('offers a value on a tab it does not know under its page alone, and no switches or texts the viewer may not see', async () => {
        window.sessionStorage.setItem(
            `rozine.console.recent-ids.${page().viewer.id}`,
            '{}',
        );
        const [fee] = SETTINGS.policies;
        const [size] = SETTINGS.engines;
        await open(
            'platform fee',
            undefined,
            undefined,
            answers({
                ...SETTINGS,
                policies: [{ ...fee, tab: 'later' }],
                engines: [{ ...size, tab: 'later' }],
                pauses: [],
                features: [],
                legal: false,
            }),
        );
        expect(options()[0]).toBe('Platform fee · at disbursementPolicies2%');
        inertia.queue = [answers(found([])), answers(found([]))];
        await type('dscr');
        expect(options()[0]).toMatch(/Engines1\.50×$/u);
        await type('pause');
        expect(options().join()).not.toMatch(/Running|Paused/u);
    });

    it('works without storage, and without the settings', async () => {
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('blocked');
        });
        vi.spyOn(Storage.prototype, 'getItem').mockReturnValue('{');
        await open(
            'tasks',
            [answers(undefined)],
            undefined,
            answers(undefined),
        );
        expect(screen.getByRole('status')).toHaveTextContent('Try again');
        inertia.queue = [answers(SETTINGS), offline()];
        fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
        await act(async () => vi.advanceTimersByTimeAsync(200));
        inertia.queue = [answers(SETTINGS), answers(found([]))];
        fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
        await act(async () => vi.advanceTimersByTimeAsync(200));
        expect(screen.getByRole('status')).toBeEmptyDOMElement();
        fireEvent.keyDown(box(), { key: 'Enter' });
        expect(inertia.visits).toEqual(['/admin/tasks']);
    });

    it('sends no setting of a page the menu does not link to', async () => {
        await open('fee', [answers(found([]))], ['today', 'tasks']);
        expect(options()).toEqual([]);
    });
});

describe('landing on a found row', () => {
    const land = async (key: string, height = 40) => {
        window.history.replaceState(null, '', `/#find-${key}`);
        const row = document.createElement('div');
        row.dataset.find = 'withdrawal_fee';
        Object.defineProperty(row, 'offsetHeight', { value: height });
        document.body.append(row);
        render(
            <AdminFrame section="today" {...page()}>
                <p>Page</p>
            </AdminFrame>,
        );
        await act(async () => vi.advanceTimersByTimeAsync(100));

        return row;
    };

    it('scrolls to the row and marks it for a moment', async () => {
        const row = await land('withdrawal_fee');
        expect(row.scrollIntoView).toHaveBeenCalledWith({ block: 'center' });
        expect(row).toHaveAttribute('data-found');
        await act(async () => vi.advanceTimersByTimeAsync(3000));
        expect(row).not.toHaveAttribute('data-found');
        row.remove();
    });

    it('shows one taller than the window from its heading', async () => {
        const row = await land('withdrawal_fee', 2000);
        expect(row.scrollIntoView).toHaveBeenCalledWith({ block: 'start' });
        row.remove();
    });

    it('moves only the content, never the frame around it', async () => {
        const frame = document.createElement('div');
        const main = document.createElement('main');
        frame.append(main);
        document.body.append(frame);
        const row = document.createElement('div');
        row.dataset.find = 'controls';
        main.append(row);
        // As a browser does: every box that can scroll is scrolled, the frame too.
        row.scrollIntoView = () => {
            main.scrollTop = 386;
            frame.scrollTop = 54;
        };
        window.history.replaceState(null, '', '#find-controls');

        for (const [overflow, shifted] of [
            ['auto', 0],
            ['visible', 54],
        ] as const) {
            main.style.overflowY = overflow;
            const { unmount } = renderHook(() => useFindAnchor());
            await act(async () => vi.advanceTimersByTimeAsync(100));
            expect([main.scrollTop, frame.scrollTop]).toEqual([386, shifted]);
            unmount();
        }

        frame.remove();
    });

    it('gives up on a row the page never shows', async () => {
        const row = await land('nowhere');
        await act(async () => vi.advanceTimersByTimeAsync(3000));
        expect(row).not.toHaveAttribute('data-found');
        expect(vi.getTimerCount()).toBe(0);
        row.remove();
    });
});
