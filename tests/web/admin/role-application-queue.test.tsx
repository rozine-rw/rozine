import { render, screen, within } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminParties from '@/pages/admin/parties';
import type { AdminPartiesProps } from '@/types/admin';
import type { LicenceQueues } from '@/types/admin-audit';
import type {
    RoleApplicationQueue,
    RoleApplicationReview,
    RoleApplicationRow,
} from '@/types/role-application';
import businessesFixture from '../../../resources/fixtures/ui/admin-businesses.json';
import { resetInertia } from './inertia-mock';

/** The queue links by plain URL, which the shared mock's Link does not read. */
vi.mock('@inertiajs/react', async () => {
    const shared = await import('./inertia-mock');

    return {
        ...shared,
        Link: ({
            href,
            preserveScroll: _preserveScroll,
            ...rest
        }: Omit<ComponentProps<'a'>, 'href'> & {
            href: string | { url: string };
            preserveScroll?: boolean;
        }) => <a href={typeof href === 'string' ? href : href.url} {...rest} />,
    };
});

type Page = AdminPartiesProps &
    LicenceQueues & {
        applications?: RoleApplicationQueue | null;
        application?: RoleApplicationReview | null;
        applications_close?: string;
    };

const businesses = (overrides: Partial<Page> = {}): Page => ({
    ...(structuredClone(businessesFixture.props) as Page),
    ...overrides,
});

const entry = (
    overrides: Partial<RoleApplicationRow> & Pick<RoleApplicationRow, 'id'>,
): RoleApplicationRow => ({
    revision: 3,
    role: 'business',
    status: 'submitted',
    name: 'Aline Uwase',
    email: 'aline@example.rw',
    company: 'Kivu Harvest Ltd',
    company_code: '108123456',
    submitted_at: '2026-11-23T17:02:00+02:00',
    kyc: 'approved',
    ...overrides,
});

const queue = (
    overrides: Partial<RoleApplicationQueue> = {},
): RoleApplicationQueue => ({
    role: 'business',
    tab: 'submitted',
    counts: { submitted: 3, approved: 1 },
    entries: [
        entry({ id: 'A1' }),
        entry({
            id: 'B2',
            role: 'institution',
            company: 'Umurage Pension Fund',
            company_code: null,
            kyc: 'submitted',
            submitted_at: null,
        }),
        entry({
            id: 'C3',
            company: null,
            name: '',
            email: 'nameless@example.rw',
        }),
    ],
    ...overrides,
});

const application: RoleApplicationReview = {
    id: 'A1',
    revision: 9,
    role: 'business',
    status: 'submitted',
    submitted_at: '2026-11-23T17:02:00+02:00',
    decided_at: null,
    account: {
        name: 'Aline Uwase',
        email: 'aline@example.rw',
        two_factor: true,
    },
    kyc: 'approved',
    kyc_verification_id: null,
    state: {
        role: 'business',
        step: 'review',
        answers: { declared: true },
        documents: {},
        note: null,
    },
    people: {},
    documents: [],
    history: [],
    blockers: [],
    problems: [],
    business_id: null,
    allowed_actions: [],
    revisable: {},
};

beforeEach(resetInertia);

describe('Role application queue on the Businesses page', () => {
    it('lists waiting applications with their tabs, KYC state and review links', () => {
        render(
            <AdminParties
                {...businesses({
                    applications: queue(),
                    applications_close: '/admin/businesses?kyb=submitted',
                })}
            />,
        );
        const panel = screen.getByRole('region', {
            name: 'Business applications (KYB)',
        });
        const tabs = within(panel).getByRole('navigation');

        expect(
            within(tabs)
                .getAllByRole('link')
                .map((tab) => tab.textContent),
        ).toEqual(['Waiting3', 'Sent back0', 'Approved1', 'Rejected0']);
        expect(
            within(tabs).getByRole('link', { name: /^Waiting/u }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            within(tabs).getByRole('link', { name: /^Sent back/u }),
        ).toHaveAttribute('href', '/admin/businesses?kyb=changes_requested');

        const items = within(panel).getAllByRole('listitem');

        expect(items[0]).toHaveTextContent('Kivu Harvest Ltd');
        expect(items[0]).toHaveTextContent('Aline Uwase · RDB 108123456');
        expect(items[0]).toHaveTextContent('KYC approved');
        expect(items[0]).toHaveTextContent(/^.*Sent /u);
        expect(
            within(items[0]).getByRole('link', { name: 'Review' }),
        ).toHaveAttribute(
            'href',
            '/admin/businesses?kyb=submitted&application=A1',
        );
        expect(items[1]).toHaveTextContent('Institutional investor');
        expect(items[1]).toHaveTextContent('Aline Uwase · RDB ');
        expect(items[1]).toHaveTextContent('KYC pending');
        expect(items[1]).not.toHaveTextContent('Sent ');
        expect(items[2]).toHaveTextContent('?');
        expect(items[2]).toHaveTextContent('nameless@example.rw');
    });

    it('says when a tab holds nothing', () => {
        render(
            <AdminParties
                {...businesses({
                    applications: queue({ tab: 'rejected', entries: [] }),
                    applications_close: '/admin/businesses',
                })}
            />,
        );

        expect(
            screen.getByText('No rejected applications.'),
        ).toBeInTheDocument();
    });

    it('opens an application over the page, and shows no queue without its close link', () => {
        const { rerender } = render(
            <AdminParties
                {...businesses({
                    applications: queue(),
                    application,
                    applications_close: '/admin/businesses?kyb=submitted',
                })}
            />,
        );

        expect(screen.getByRole('dialog')).toHaveTextContent('Aline Uwase');

        rerender(
            <AdminParties
                {...businesses({
                    applications: queue(),
                    application,
                    applications_close: undefined,
                })}
            />,
        );
        expect(
            screen.queryByRole('region', {
                name: 'Business applications (KYB)',
            }),
        ).not.toBeInTheDocument();
    });
});
