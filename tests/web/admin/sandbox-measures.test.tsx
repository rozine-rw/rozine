import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminSandboxMeasures from '@/pages/admin/sandbox-measures';
import type { AdminSandboxMeasuresProps, SandboxMeasure } from '@/types/admin';
import shellFixture from '../../../resources/fixtures/ui/admin-exceptions-empty.json';
import { resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const measure = (
    key: SandboxMeasure['key'],
    overrides: Partial<SandboxMeasure> = {},
): SandboxMeasure => ({
    key,
    compare: '>=',
    target: 50,
    unit: 'percent',
    value: null,
    status: 'none',
    not_measured: null,
    window: 'weeks_12',
    trend: [],
    ...overrides,
});

const props = (
    overrides: Partial<AdminSandboxMeasuresProps> = {},
): AdminSandboxMeasuresProps => {
    const { viewer, nav, badges, server_time } = structuredClone(
        shellFixture.props,
    );

    return {
        viewer,
        nav: {
            ...nav,
            sandbox_measures: { url: '/admin/sandbox-measures', method: 'get' },
        },
        badges,
        server_time,
        contract_version: 'staff-sandbox-measures-v1',
        staff_access_version: 'staff-access-v1',
        allowed_actions: [],
        measured_at: '2026-11-30',
        measures: [
            measure('listing_to_disbursement', {
                compare: '<=',
                target: 24,
                unit: 'hours',
                value: 30.5,
                status: 'red',
                trend: [
                    { week_start: '2026-11-23', value: 20 },
                    { week_start: '2026-11-30', value: 30.5 },
                ],
            }),
            measure('small_first_investment', {
                value: 62.5,
                status: 'green',
                window: 'all_time',
                trend: [{ week_start: '2026-11-30', value: 62.5 }],
            }),
            measure('return_vs_table', {
                compare: '<=',
                target: 1,
                unit: 'points',
                not_measured: 'no_completed_payouts',
            }),
            measure('reconciliation_variance', {
                compare: '=',
                target: 0,
                unit: 'count',
                value: 0,
                status: 'green',
                window: 'days_30',
            }),
            measure('automatic_kept_on', {
                target: 70,
                not_measured: 'no_investor_3_months',
            }),
        ],
        ...overrides,
    } as AdminSandboxMeasuresProps;
};

describe('Admin sandbox measures', () => {
    beforeEach(() => resetInertia());

    it('lists each CMA measure with its target, value, status and trend', () => {
        render(<AdminSandboxMeasures {...props()} />);

        const table = screen.getByRole('table', {
            name: 'Measures promised to the CMA',
        });
        const [, listing, small, payout, variance, keptOn] =
            within(table).getAllByRole('row');
        expect(listing).toHaveTextContent(
            'Median time from listing to disbursement',
        );
        expect(listing).toHaveTextContent('24 h or less');
        expect(listing).toHaveTextContent('30.5 h');
        expect(listing).toHaveTextContent('Off target');
        expect(
            within(listing).getByRole('img', {
                name: 'Median time from listing to disbursement, last 12 weeks',
            }),
        ).toBeInTheDocument();
        expect(small).toHaveTextContent('At least 50%');
        expect(small).toHaveTextContent('62.5%');
        expect(small).toHaveTextContent('On target');
        expect(payout).toHaveTextContent(
            'Measured once investor payouts are recorded against completed notes.',
        );
        expect(payout).toHaveTextContent('1 pt or less');
        expect(payout).toHaveTextContent('—');
        expect(payout).not.toHaveTextContent('On target');
        expect(variance).toHaveTextContent('On target');

        // QA #1011: each measure names its span, a lone first week says so, and an empty value says why.
        expect(listing).toHaveTextContent('Last 12 weeks');
        expect(small).toHaveTextContent('All time');
        expect(small).toHaveTextContent('First week');
        expect(variance).toHaveTextContent('Last 30 days');
        expect(keptOn).toHaveTextContent(
            'No investor has had automatic investing for 3 months yet.',
        );
    });

    it('says when nothing has been measured yet', () => {
        render(
            <AdminSandboxMeasures
                {...props({ measured_at: null, measures: [] })}
            />,
        );

        expect(
            screen.getAllByText(
                'Not measured yet. The first run is at 06:00 Kigali.',
            ).length,
        ).toBeGreaterThan(0);
    });
});
