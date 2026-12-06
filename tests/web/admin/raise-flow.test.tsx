import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminRaiseFlow from '@/pages/admin/raise-flow';
import type { AdminRaiseFlowProps, RaiseFlowRow } from '@/types/admin';
import shellFixture from '../../../resources/fixtures/ui/admin-exceptions-empty.json';
import { resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const row = (
    id: string,
    overrides: Partial<RaiseFlowRow> = {},
): RaiseFlowRow => ({
    id,
    business: 'Kivu Harvest',
    principal: 5000000,
    listed_at: '2026-11-02T08:00:00+00:00',
    scheduled: false,
    delay_hours: null,
    hours_to_disbursement: 10,
    automatic_pct: 80,
    manual_pct: 10,
    manual_taken_pct: 50,
    standby_used: 0,
    cancelled: 1,
    commitments: 3,
    past_day_limit: false,
    ...overrides,
});

const props = (
    overrides: Partial<AdminRaiseFlowProps> = {},
): AdminRaiseFlowProps => {
    const { viewer, nav, badges, server_time } = structuredClone(
        shellFixture.props,
    );

    return {
        viewer,
        nav: {
            ...nav,
            raise_flow: { url: '/admin/raise-flow', method: 'get' },
        },
        badges,
        server_time,
        contract_version: 'staff-raise-flow-v1',
        staff_access_version: 'staff-access-v1',
        allowed_actions: [],
        weeks: 12,
        raises: 2,
        disbursement: {
            median_hours: 30,
            p90_hours: 54,
            target_hours: 24,
            on_target: false,
            measured: 2,
        },
        opening: {
            at_once_pct: 50,
            scheduled_pct: 50,
            average_delay_hours: 48,
        },
        fill: { automatic_pct: 90, manual_pct: 5, manual_taken_pct: 50 },
        standby: { raises: 2, used_pct: 50, refill_rounds: 2, held_hours: 24 },
        cancellations: {
            automatic_pct: 0,
            manual_pct: 50,
            automatic: 0,
            manual: 1,
        },
        queue: { oldest_days: 3.5 },
        unfilled: { count: 1, target: 0 },
        waitlist: { waiting: 2, longest_days: 4.5, releases: ['2027-03-10'] },
        rows: [
            row('r2', {
                business: 'Huye Dairy',
                scheduled: true,
                delay_hours: 48,
                hours_to_disbursement: null,
                past_day_limit: true,
            }),
            row('r1'),
        ],
        ...overrides,
    } as AdminRaiseFlowProps;
};

describe('Admin raise flow', () => {
    beforeEach(() => resetInertia());

    it('shows each figure with the raises behind it', () => {
        render(<AdminRaiseFlow {...props()} />);

        expect(
            screen.getByText(
                'Raises listed in the last 12 weeks. Every figure comes from the raises listed below.',
            ),
        ).toBeInTheDocument();
        expect(screen.getByText('30 h')).toBeInTheDocument();
        expect(
            screen.getByText('90th percentile 54 h · target 24 h'),
        ).toHaveClass('text-rz-danger-text');
        expect(
            screen.getByText('Scheduled 50% · average delay 48 h'),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                'Manual 5% · manual investors took 50% of the part left to them',
            ),
        ).toBeInTheDocument();
        expect(screen.getByText('3.5 days')).toBeInTheDocument();
        expect(
            screen.getByText(
                '2 raises with standby · 2 refill rounds · held 24 h on average',
            ),
        ).toBeInTheDocument();
        expect(
            screen.getByText('0 automatic · manual 50% (1)'),
        ).toBeInTheDocument();
        expect(screen.getByText('Target: none')).toHaveClass(
            'text-rz-danger-text',
        );
        expect(
            screen.getByText(
                'Longest wait 4.5 days · next releases 10 Mar 2027',
            ),
        ).toBeInTheDocument();

        const table = screen.getByRole('table', {
            name: 'Raises behind the figures',
        });
        const [, huye, kivu] = within(table).getAllByRole('row');
        expect(huye).toHaveTextContent('Huye Dairy');
        expect(huye).toHaveTextContent('Scheduled, opened after 48 h');
        expect(huye).toHaveTextContent('Past day 30');
        expect(huye).toHaveTextContent('Not disbursed yet');
        expect(kivu).toHaveTextContent('Opened at once');
        expect(kivu).toHaveTextContent('10 h');
        expect(kivu).toHaveTextContent('1 of 3');
        expect(kivu).not.toHaveTextContent('Past day 30');
    });

    it('explains empty delays and raises with no automatic investing', () => {
        render(
            <AdminRaiseFlow
                {...props({
                    opening: {
                        at_once_pct: 100,
                        scheduled_pct: 0,
                        average_delay_hours: null,
                    },
                    fill: {
                        automatic_pct: 0,
                        manual_pct: 74.6,
                        manual_taken_pct: 74.6,
                    },
                    waitlist: { waiting: 0, longest_days: null, releases: [] },
                })}
            />,
        );

        expect(screen.getByText('No business is waiting')).toBeInTheDocument();
        expect(
            screen.getByText('Scheduled 0% · no raise had to wait'),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                'Manual 74.6% · no automatic investing in these raises yet',
            ),
        ).toBeInTheDocument();
    });

    it('says when no raise was listed', () => {
        render(
            <AdminRaiseFlow
                {...props({
                    raises: 0,
                    rows: [],
                    disbursement: {
                        median_hours: null,
                        p90_hours: null,
                        target_hours: 24,
                        on_target: null,
                        measured: 0,
                    },
                    queue: { oldest_days: null },
                })}
            />,
        );

        expect(
            screen.getByText('No raise was listed in this period.'),
        ).toBeInTheDocument();
    });
});
