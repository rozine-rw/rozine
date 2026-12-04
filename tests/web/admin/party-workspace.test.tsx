import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminParties from '@/pages/admin/parties';
import AdminPartyWorkspace from '@/pages/admin/party-workspace';
import type {
    AdminPartiesProps,
    AdminPartyWorkspaceProps,
    BusinessAudit,
    PartyDetail,
} from '@/types/admin';
import auditorsFixture from '../../../resources/fixtures/ui/admin-auditors-licence.json';
import frozenFixture from '../../../resources/fixtures/ui/admin-businesses-frozen.json';
import overdueFixture from '../../../resources/fixtures/ui/admin-investors-kyc-overdue.json';
import { renderWithUser } from '../helpers/render-with-user';
import { inertia, resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const link = (url: string) => ({ url, method: 'get' as const });

const directory = (fixture: { props: unknown }) =>
    structuredClone(fixture.props) as AdminPartiesProps;

const party = (fixture: { props: unknown }): PartyDetail => {
    const detail = directory(fixture).party;

    if (detail === null) {
        throw new Error('fixture has a party');
    }

    return detail;
};

const workspace = (
    fixture: { props: unknown },
    url: string,
): AdminPartyWorkspaceProps => ({
    ...directory(fixture),
    party: party(fixture),
    links: { directory: link(url) },
});

beforeEach(resetInertia);

describe('Party workspace', () => {
    it("lays a Business's overview, controls and history out on its own page", async () => {
        inertia.succeed = true;
        const { user } = renderWithUser(
            <AdminPartyWorkspace
                {...workspace(frozenFixture, '/admin/businesses')}
            />,
        );

        expect(screen.getByTestId('head')).toHaveTextContent(
            'Business Directory',
        );
        expect(
            within(
                screen.getByRole('navigation', { name: 'Breadcrumb' }),
            ).getByRole('link', { name: 'Business Directory' }),
        ).toHaveAttribute('href', '/admin/businesses');
        expect(
            screen.getByRole('heading', { level: 1, name: 'Rugali Freight' }),
        ).toBeInTheDocument();
        expect(screen.getByText('Frozen')).toBeInTheDocument();
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(screen.queryByRole('tab')).not.toBeInTheDocument();
        expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();

        const overview = screen.getByRole('region', { name: 'Overview' });
        expect(
            within(overview).getByText('Distressed 1.8 / 5'),
        ).toBeInTheDocument();
        expect(
            within(
                screen.getByRole('complementary', { name: 'Activity' }),
            ).getByText('Investment RWF 48.5M received'),
        ).toBeInTheDocument();

        // The same reasoned release as the drawer, posting to the same place.
        const controls = screen.getByRole('region', { name: 'Controls' });
        expect(
            within(controls).getByRole('region', {
                name: 'KYC & verification',
            }),
        ).toHaveTextContent('Re-verification due 1 Mar 2027');
        await user.click(
            within(controls).getByRole('button', {
                name: 'Reactivate account',
            }),
        );
        const stage = within(controls).getByRole('form', {
            name: 'Reactivate Rugali Freight',
        });
        await user.type(within(stage).getByRole('textbox'), 'Cleared.');
        await user.click(
            within(stage).getByRole('button', { name: 'Reactivate account' }),
        );
        expect(inertia.posts).toEqual([
            {
                url: '/admin/parties/biz_rugali/release',
                data: { reason: 'Cleared.', request_id: expect.any(String) },
            },
        ]);
    });

    it('badges a Business with a red-flagged Flash visit on record, even when the visits shown are clean (#924)', () => {
        const props = workspace(frozenFixture, '/admin/businesses');
        const audit: BusinessAudit = {
            engagement: null,
            closed: false,
            request_flash: null,
            redispatch: null,
            withdraw: null,
            close: null,
            remedy: null,
            partners: {
                total: 0,
                can_take: 0,
                cannot_take: 0,
                reasons: [],
                items: [],
                matched: 0,
                search: '',
                reason: null,
            },
            declaration: null,
            statement_review: {
                verified: false,
                coverage: {
                    declared_month_count: 0,
                    first_month: null,
                    last_month: null,
                },
                reasons: ['STATEMENT_ORIGINAL_REQUIRED'],
                request: null,
            },
            visit: {
                id: 'v1',
                revision: 7,
                step: 'sealed',
                outcome: 'pass',
                check_in: null,
                fieldwork: {
                    stock_counted: null,
                    stock_declared: null,
                    stock_note: '',
                    ledgers: null,
                    ledgers_note: '',
                },
                difference: null,
                photos: [],
                open_items: {},
                findings: { outcome: 'pass', summary: 'All in order.' },
                no_access: null,
                timeline: [],
                sealed_at: '2026-10-30T10:00:00Z',
                seal_sha256: 'a'.repeat(64),
                actions: null,
            },
            red_flag: true,
        };
        props.party = { ...props.party, audit };

        render(<AdminPartyWorkspace {...props} />);

        expect(screen.getAllByText('Audit red flag').length).toBeGreaterThan(0);
    });

    it('names a party still in onboarding as pending and lights its own directory', () => {
        const props = workspace(overdueFixture, '/admin/investors');
        props.party.name = ' ';

        render(<AdminPartyWorkspace {...props} />);

        expect(screen.getByTestId('head')).toHaveTextContent(
            'Investor Directory',
        );
        expect(
            screen.getByRole('heading', { level: 1, name: 'Name pending' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('navigation', { name: 'Breadcrumb' }),
        ).toHaveTextContent('Investor Directory / Name pending');
    });

    it("opens an Audit Partner's licence decision on its page from the queue", () => {
        const props = workspace(auditorsFixture, '/admin/auditors');
        props.party = {
            ...props.party,
            licence: {
                member_id: null,
                licence: 'ICPAR-0042',
                expires_on: '2027-03-01',
                district: null,
                state: 'pending',
                review: { revision: 3, submission_id: 'sub_1' },
            },
            actions: {
                verify_licence: {
                    url: '/admin/auditors/p1/licence/approve',
                    method: 'post',
                },
            },
            stage: 'verify_licence',
        };

        render(<AdminPartyWorkspace {...props} />);

        expect(screen.getByTestId('head')).toHaveTextContent('Auditor Network');
        expect(
            within(screen.getByRole('region', { name: 'Controls' })).getByRole(
                'form',
            ),
        ).toBeInTheDocument();
    });
});

describe('Party quick look', () => {
    it('keeps the drawer to a quick look that opens the full page', async () => {
        const props = directory(frozenFixture);
        const detail = party(frozenFixture);
        props.party = {
            ...detail,
            links: {
                ...detail.links,
                workspace: link('/admin/businesses/biz_rugali'),
            },
        };
        const { user } = renderWithUser(<AdminParties {...props} />);
        const drawer = screen.getByRole('dialog', {
            name: 'Rugali Freight, party record',
        });

        expect(
            within(drawer)
                .getAllByRole('tab')
                .map((tab) => tab.textContent),
        ).toEqual(['Overview', 'Activity']);
        expect(
            within(drawer).getByText(
                'This is a quick look. Reviews, decisions and account controls are on the full page.',
            ),
        ).toBeInTheDocument();
        expect(
            within(drawer).getByRole('link', { name: 'Open full page' }),
        ).toHaveAttribute('href', '/admin/businesses/biz_rugali');
        expect(
            within(drawer).queryByRole('button', {
                name: 'Reactivate account',
            }),
        ).not.toBeInTheDocument();

        await user.click(within(drawer).getByRole('tab', { name: 'Activity' }));
        expect(
            within(drawer).queryByRole('link', { name: 'Open full page' }),
        ).not.toBeInTheDocument();
    });

    it('opens a quick look on Overview even for a waiting licence decision', () => {
        const props = directory(auditorsFixture);
        const detail = party(auditorsFixture);
        props.party = {
            ...detail,
            stage: 'verify_licence',
            links: {
                ...detail.links,
                workspace: link('/admin/auditors/p1'),
            },
        };

        render(<AdminParties {...props} />);

        expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute(
            'aria-selected',
            'true',
        );
    });
});
