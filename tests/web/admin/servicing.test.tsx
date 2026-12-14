import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminServicing from '@/pages/admin/servicing';
import type { AdminServicingProps, ServicingNoteRow } from '@/types/admin';
import coverageFixture from '../../../resources/fixtures/ui/admin-coverage.json';
import { resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const rwf = (amount: string) => ({ currency: 'RWF' as const, amount });

const note = (overrides: Partial<ServicingNoteRow> = {}): ServicingNoteRow => ({
    id: '01KNOTE0000000000000000001',
    title: 'Kivu Harvest working capital',
    business_id: '01KBIZ',
    business: 'Kivu Harvest Ltd',
    availability: 'simulation',
    reason: null,
    state: 'overdue',
    dpd: 31,
    next_due_on: '2026-12-05',
    next_amount: rwf('1250000'),
    principal_outstanding: rwf('9000000'),
    repaid_pct: '25.00',
    payments_made: 3,
    payments_total: 12,
    policy_stage_due: 'default',
    link: { url: '/admin/businesses?business=01KBIZ', method: 'get' },
    ...overrides,
});

const props = (
    overrides: Partial<AdminServicingProps> = {},
): AdminServicingProps => {
    const shell = structuredClone(coverageFixture.props);

    return {
        viewer: shell.viewer,
        nav: shell.nav,
        badges: shell.badges,
        search: '',
        server_time: shell.server_time,
        contract_version: 'staff-servicing-read-v1',
        staff_access_version: 'staff-access-v1',
        allowed_actions: [],
        board: 'repayments',
        in_arrears: 1,
        mode: 'simulation',
        as_of: shell.server_time,
        coverage: { issued_notes: 1, available_notes: 1, complete: true },
        par30: {
            state: 'simulation',
            percent: '100.000000',
            principal_outstanding: rwf('9000000'),
            principal_at_risk: rwf('9000000'),
            threshold_percent: '3',
            sandbox_target_percent: '5',
            threshold_exceeded: true,
            basis: 'outstanding_principal_on_notes_more_than_30_kigali_days_late',
        },
        pd: { state: 'not_calibrated', value: null },
        unavailable_capabilities: ['late_charges', 'collection_actions'],
        notes: [note()],
        ...overrides,
    } as AdminServicingProps;
};

beforeEach(resetInertia);

describe('Repayments board', () => {
    it('shows each repaying note with its lateness, what is owed and the policy stage due', () => {
        render(<AdminServicing {...props()} />);

        const row = screen
            .getAllByRole('row')
            .find((candidate) =>
                within(candidate).queryByText('Kivu Harvest working capital'),
            ) as HTMLElement;
        expect(within(row).getByText('Kivu Harvest Ltd')).toBeInTheDocument();
        expect(within(row).getByText('Overdue')).toBeInTheDocument();
        expect(within(row).getByText('31')).toBeInTheDocument();
        expect(within(row).getByText('3 of 12 paid')).toBeInTheDocument();
        expect(within(row).getByText('Default')).toBeInTheDocument();
        expect(
            within(row).getByRole('link', {
                name: 'Open the business for Kivu Harvest working capital',
            }),
        ).toHaveAttribute('href', '/admin/businesses?business=01KBIZ');
        expect(screen.getByText('Simulated on staging')).toBeInTheDocument();
        expect(screen.getByText('100.00%')).toBeInTheDocument();
        expect(screen.getByRole('alert')).toHaveTextContent(
            'PAR30 has reached the 3% internal alert.',
        );
        expect(
            screen.getByText(/PD is not calibrated yet/),
        ).toBeInTheDocument();
    });

    it('lights Payments in the sidebar and offers no action that collects', () => {
        render(<AdminServicing {...props()} />);

        expect(
            within(
                screen.getByRole('navigation', { name: 'Console navigation' }),
            ).getByRole('link', { name: /^Payments/ }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            screen.queryByRole('button', { name: /collect/i }),
        ).not.toBeInTheDocument();
        expect(screen.queryByText(/collect now/i)).not.toBeInTheDocument();
    });

    it('shows an unreadable note as unavailable and the portfolio figures as unavailable, not zero', () => {
        render(
            <AdminServicing
                {...props({
                    mode: 'unavailable',
                    coverage: {
                        issued_notes: 2,
                        available_notes: 1,
                        complete: false,
                    },
                    par30: {
                        state: 'unavailable',
                        percent: null,
                        principal_outstanding: null,
                        principal_at_risk: null,
                        threshold_percent: '3',
                        sandbox_target_percent: '5',
                        threshold_exceeded: null,
                        basis: 'outstanding_principal_on_notes_more_than_30_kigali_days_late',
                    },
                    notes: [
                        note({
                            id: '01KNOTE0000000000000000002',
                            title: null,
                            availability: 'unavailable',
                            reason: 'outside_simulation_coverage',
                            state: null,
                            dpd: null,
                            next_due_on: null,
                            next_amount: null,
                            principal_outstanding: null,
                            repaid_pct: null,
                            payments_made: null,
                            payments_total: null,
                            policy_stage_due: null,
                        }),
                        note({
                            state: 'current',
                            dpd: null,
                            policy_stage_due: null,
                        }),
                    ],
                })}
            />,
        );

        expect(
            screen.getByText('Commercial paper 01KNOTE0000000000000000002'),
        ).toBeInTheDocument();
        expect(
            screen.getByText('Outside the staging simulation'),
        ).toBeInTheDocument();
        expect(
            screen.getAllByText('Unavailable').length,
        ).toBeGreaterThanOrEqual(4);
        expect(screen.getByText('Current')).toBeInTheDocument();
        expect(screen.getByText('Servicing not connected')).toBeInTheDocument();
        expect(screen.getByText('1 readable')).toBeInTheDocument();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
        expect(
            screen.getByText(/the portfolio figures are unavailable/),
        ).toBeInTheDocument();
    });

    it('reads "Nothing owed" when no principal is outstanding, and shows the empty state', () => {
        render(
            <AdminServicing
                {...props({
                    coverage: {
                        issued_notes: 0,
                        available_notes: 0,
                        complete: true,
                    },
                    par30: {
                        state: 'no_outstanding_principal',
                        percent: null,
                        principal_outstanding: rwf('0'),
                        principal_at_risk: rwf('0'),
                        threshold_percent: '3',
                        sandbox_target_percent: '5',
                        threshold_exceeded: null,
                        basis: 'outstanding_principal_on_notes_more_than_30_kigali_days_late',
                    },
                    notes: [],
                })}
            />,
        );

        expect(screen.getByText('Nothing owed')).toBeInTheDocument();
        expect(
            screen.getByText('No commercial papers are repaying'),
        ).toBeInTheDocument();
    });

    it('says when a search matches no note', () => {
        render(
            <AdminServicing {...props({ search: 'Atlantis', notes: [] })} />,
        );

        expect(
            screen.queryByText('No commercial papers are repaying'),
        ).not.toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveTextContent('Atlantis');
        expect(
            screen.getByRole('link', { name: 'Clear search' }),
        ).toHaveAttribute('href', '/admin/repayments');
    });

    it('clears a search on the arrears board back to every late note', () => {
        render(
            <AdminServicing
                {...props({ board: 'arrears', search: 'Atlantis', notes: [] })}
            />,
        );

        expect(
            screen.getByRole('link', { name: 'Clear search' }),
        ).toHaveAttribute('href', '/admin/arrears');
    });

    it('tones a due-today, repaid and escalation-due note', () => {
        render(
            <AdminServicing
                {...props({
                    notes: [
                        note({
                            id: 'a',
                            title: 'A',
                            state: 'due_today',
                            dpd: 0,
                            policy_stage_due: 'late',
                        }),
                        note({
                            id: 'b',
                            title: 'B',
                            state: 'repaid',
                            dpd: null,
                            policy_stage_due: null,
                        }),
                        note({
                            id: 'c',
                            title: 'C',
                            state: 'overdue',
                            dpd: 8,
                            policy_stage_due: 'escalation',
                        }),
                        note({
                            id: 'd',
                            title: 'D',
                            state: 'overdue',
                            dpd: 30,
                            policy_stage_due: 'legal_demand',
                        }),
                    ],
                })}
            />,
        );

        expect(screen.getByText('Due today')).toBeInTheDocument();
        expect(screen.getByText('Repaid')).toBeInTheDocument();
        expect(screen.getByText('Escalation due')).toBeInTheDocument();
        expect(screen.getByText('Legal demand due')).toBeInTheDocument();
        expect(screen.getByText('Late')).toBeInTheDocument();
    });

    it('shows the Risk Center arrears board with how many notes are late and PD as not calibrated', () => {
        render(<AdminServicing {...props({ board: 'arrears' })} />);

        expect(
            screen.getByRole('group', { name: 'Late commercial papers' }),
        ).toBeInTheDocument();
        expect(
            screen.getByText('Commercial papers past due'),
        ).toBeInTheDocument();
        expect(screen.getByText('PD: not calibrated')).toBeInTheDocument();
        expect(
            screen.queryByText('Issued commercial papers'),
        ).not.toBeInTheDocument();
    });

    it('marks the late-note count as partial when some notes cannot be read (#863 review)', () => {
        render(
            <AdminServicing
                {...props({
                    board: 'arrears',
                    in_arrears: 0,
                    coverage: {
                        issued_notes: 3,
                        available_notes: 1,
                        complete: false,
                    },
                })}
            />,
        );

        expect(screen.getByText('At least 0')).toBeInTheDocument();
        expect(
            screen.getByText(
                '2 commercial papers can’t be read, so this is a partial count',
            ),
        ).toBeInTheDocument();
        expect(
            screen.queryByText('PD: not calibrated'),
        ).not.toBeInTheDocument();
    });

    it('says no note is late on an empty arrears board', () => {
        render(
            <AdminServicing
                {...props({ board: 'arrears', in_arrears: 0, notes: [] })}
            />,
        );

        expect(
            screen.getByText('No commercial paper is late'),
        ).toBeInTheDocument();
    });
});
