import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminTasks from '@/pages/admin/tasks';
import type { AdminTasksProps, StaffTask } from '@/types/admin';
import exceptionsFixture from '../../../resources/fixtures/ui/admin-exceptions.json';
import { resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const link = (url: string) => ({ url, method: 'get' as const });

const task = (over: Partial<StaffTask>): StaffTask => ({
    id: `${over.kind ?? 'application'}:1`,
    kind: 'application',
    subject: 'Kivu Harvest',
    policy: null,
    count: 1,
    opened_at: '2026-12-22T08:00:00Z',
    due_at: null,
    overdue: false,
    owner: null,
    people: ['Erastus Kirui', 'Aline Uwase'],
    roles: ['analyst', 'superadmin'],
    mine: true,
    link: link('/admin/applications?application=1'),
    ...over,
});

const props = (over: Partial<AdminTasksProps> = {}): AdminTasksProps => {
    const frame = structuredClone(
        exceptionsFixture.props,
    ) as unknown as AdminTasksProps;

    return {
        server_time: '2026-12-23T09:00:00Z',
        viewer: frame.viewer,
        nav: { ...frame.nav, tasks: link('/admin/tasks') },
        badges: { applications: null, disbursements: null, tasks: 4 },
        search: '',
        scopes: [
            { key: 'me', count: 4, link: link('/admin/tasks'), active: true },
            {
                key: 'all',
                count: 9,
                link: link('/admin/tasks?for=all'),
                active: false,
            },
        ],
        by_role: [
            {
                key: 'founder',
                count: 1,
                link: link('/admin/tasks?for=founder'),
                active: false,
            },
        ],
        by_person: [
            {
                key: '2',
                name: 'Robert Mugisha',
                count: 1,
                link: link('/admin/tasks?for=2'),
                active: false,
            },
        ],
        tasks: [],
        pagination: { next: null },
        ...over,
    };
};

const rowOf = (text: string) => {
    const [row] = screen
        .getAllByRole('row')
        .filter((candidate) => within(candidate).queryByText(text));

    return row;
};

beforeEach(resetInertia);

describe('Tasks', () => {
    it('sits in the sidebar with the number waiting on the viewer', () => {
        render(<AdminTasks {...props()} />);

        const item = within(
            screen.getByRole('navigation', { name: 'Console navigation' }),
        ).getByRole('link', { name: /Tasks/ });

        expect(item).toHaveAttribute('aria-current', 'page');
        expect(item).toHaveTextContent('4');
    });

    it('shows a policy change with both values and the founder it waits on', () => {
        render(
            <AdminTasks
                {...props({
                    tasks: [
                        task({
                            kind: 'policy_change',
                            subject: null,
                            policy: {
                                key: 'platform_fee',
                                unit: 'bps',
                                options: null,
                                zero: null,
                                from: 200,
                                to: 400,
                            },
                            people: ['Robert Mugisha'],
                            roles: ['founder'],
                            mine: false,
                            link: link('/admin/policies'),
                        }),
                    ],
                })}
            />,
        );

        const row = rowOf('Decide a policy change');

        expect(row).toHaveTextContent('2% → 4%');
        expect(row).toHaveTextContent('Robert Mugisha');
        expect(row).not.toHaveTextContent('Any one of');
        expect(row).toHaveTextContent(/Waiting since/);
        expect(
            within(row).getByRole('link', {
                name: /^Open: Decide a policy change, /,
            }),
        ).toHaveAttribute('href', '/admin/policies');
        expect(
            within(row).getByRole('link', { name: 'Decide a policy change' }),
        ).toHaveAttribute('href', '/admin/policies');
    });

    it('names the roles that may take a task, its owner, its deadline, or that nobody can do it', () => {
        render(
            <AdminTasks
                {...props({
                    tasks: [
                        task({}),
                        task({
                            kind: 'complaint_acknowledge',
                            due_at: '2026-12-23T08:00:00Z',
                            overdue: true,
                            owner: 'Grace Mukamana',
                            people: ['Grace Mukamana'],
                        }),
                        task({
                            kind: 'personal_data_export',
                            due_at: '2027-01-03T08:00:00Z',
                        }),
                        task({
                            kind: 'staff_access',
                            people: [],
                            roles: ['superadmin'],
                            opened_at: null,
                            link: null,
                        }),
                        task({
                            id: 'identity:more',
                            kind: 'identity',
                            subject: null,
                            count: 12,
                        }),
                        task({
                            id: 'application:more',
                            subject: null,
                            count: 1,
                        }),
                        task({ kind: 'legal_consent', subject: null }),
                    ],
                })}
            />,
        );

        expect(rowOf('Review a raise application')).toHaveTextContent(
            'Any one of: Analyst, Super-admin',
        );
        expect(rowOf('Acknowledge a complaint')).toHaveTextContent(
            'Assigned to Grace Mukamana',
        );
        expect(rowOf('Acknowledge a complaint')).toHaveTextContent(
            /Overdue since/,
        );
        expect(
            rowOf('Answer a request for a copy of personal data'),
        ).toHaveTextContent(/Due /);

        const stuck = rowOf('Approve staff access');

        expect(stuck).toHaveTextContent('Nobody can do this yet');
        expect(stuck).toHaveTextContent(
            'Another person needs this role: Super-admin',
        );
        expect(within(stuck).queryByRole('link')).not.toBeInTheDocument();
        expect(rowOf('12 more in this queue')).toBeInTheDocument();
        expect(rowOf('1 more in this queue')).toBeInTheDocument();
        expect(
            screen.getByRole('link', {
                name: 'Open: Publish the updated Terms and Privacy Notice',
            }),
        ).toBeInTheDocument();
    });

    it('filters by role and by person', () => {
        render(<AdminTasks {...props()} />);

        expect(
            within(
                screen.getByRole('navigation', { name: 'By role' }),
            ).getByRole('link', { name: /Founder\s*1/ }),
        ).toHaveAttribute('href', '/admin/tasks?for=founder');
        expect(
            within(
                screen.getByRole('navigation', { name: 'By person' }),
            ).getByRole('link', { name: /Robert Mugisha\s*1/ }),
        ).toHaveAttribute('href', '/admin/tasks?for=2');
    });

    it('says when nothing waits, on the viewer, on a choice or on a search', () => {
        const { rerender } = render(<AdminTasks {...props()} />);

        expect(screen.getByText('Nothing is waiting on you')).toBeVisible();
        expect(
            screen.getByRole('link', { name: 'See everyone’s tasks' }),
        ).toHaveAttribute('href', '/admin/tasks?for=all');

        const scopes = props().scopes.map((scope) => ({
            ...scope,
            count: 0,
            active: false,
        }));

        rerender(<AdminTasks {...props({ scopes })} />);
        expect(screen.getByText('Nothing is waiting here')).toBeVisible();

        rerender(<AdminTasks {...props({ search: 'zebra' })} />);
        expect(screen.getByRole('status')).toHaveTextContent('zebra');
    });

    it('opens the rest of a long list', () => {
        render(
            <AdminTasks
                {...props({
                    tasks: [task({})],
                    pagination: { next: link('/admin/tasks?limit=1000') },
                })}
            />,
        );

        expect(
            screen.getByRole('link', { name: 'Show all tasks' }),
        ).toHaveAttribute('href', '/admin/tasks?limit=1000');
    });
});
