import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminMapPerks from '@/pages/admin/map-perks';
import type { AdminMapPerksProps, MapPerksWeek } from '@/types/admin';
import shellFixture from '../../../resources/fixtures/ui/admin-exceptions-empty.json';
import { resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const week = (
    week_start: string,
    overrides: Partial<MapPerksWeek> = {},
): MapPerksWeek => ({
    week_start,
    map_users: 0,
    raising_users: 0,
    map_investments: 0,
    alerts_sent: 0,
    alerts_opened: 0,
    perk_uses_after_alert: 0,
    ...overrides,
});

const props = (
    overrides: Partial<AdminMapPerksProps> = {},
): AdminMapPerksProps => {
    const { viewer, nav, badges, server_time } = structuredClone(
        shellFixture.props,
    );

    return {
        viewer,
        nav: {
            ...nav,
            map_perks: { url: '/admin/map-perks', method: 'get' },
        },
        badges,
        server_time,
        contract_version: 'staff-map-perks-v1',
        staff_access_version: 'staff-access-v1',
        allowed_actions: [],
        weeks: [
            week('2026-11-23'),
            week('2026-11-30', {
                map_users: 14,
                raising_users: 6,
                map_investments: 3,
                alerts_sent: 9,
                alerts_opened: 5,
                perk_uses_after_alert: 2,
            }),
        ],
        alerts: { on: 3, investors: 12 },
        perks: {
            offering: 2,
            paused: 1,
            ended: 0,
            months: [
                { month: '2026-12', uses: 7, claims: 2, decided: 1, upheld: 1 },
            ],
            costs: [
                {
                    business_id: 'b1',
                    name: 'Kivu Harvest',
                    uses: 4,
                    cost_at_most: '600',
                    limit: '100000',
                    over: false,
                },
                {
                    business_id: 'b2',
                    name: 'Lake Bakery',
                    uses: 40,
                    cost_at_most: '120000',
                    limit: '100000',
                    over: true,
                },
            ],
        },
        ...overrides,
    } as AdminMapPerksProps;
};

describe('Admin map, alerts and perks', () => {
    beforeEach(() => resetInertia());

    it('shows the weekly map and alert figures, perk uses and claims, and each perk cost against its limit', () => {
        render(<AdminMapPerks {...props()} />);

        expect(
            screen.getByText(
                'No admin view shows an investor’s location. Alerts record only which business and when.',
            ),
        ).toBeInTheDocument();
        expect(screen.getByText('25%')).toBeInTheDocument();
        expect(
            screen.getByText('3 of 12 investors holding a commercial paper'),
        ).toBeInTheDocument();

        const weeks = screen.getByRole('table', { name: 'Last 8 weeks' });
        const rows = within(weeks).getAllByRole('row');
        expect(rows).toHaveLength(3);
        expect(
            within(rows[2])
                .getAllByRole('cell')
                .slice(1)
                .map((cell) => cell.textContent),
        ).toEqual(['14', '6', '3', '9', '5', '2']);

        const months = screen.getByRole('table', {
            name: 'Perk uses and claims',
        });
        expect(within(months).getAllByRole('row')[1]).toHaveTextContent(
            '2026-1272' + '1 of 1 decided',
        );

        const costs = screen.getByRole('table', {
            name: 'Perk cost this month against the limit',
        });
        const [, kivu, lake] = within(costs).getAllByRole('row');
        expect(kivu).toHaveTextContent('Kivu Harvest');
        expect(kivu).toHaveTextContent('RWF 600');
        expect(kivu).toHaveTextContent('RWF 100,000');
        expect(kivu).toHaveTextContent('Within the limit');
        expect(lake).toHaveTextContent('RWF 120,000');
        expect(lake).toHaveTextContent('Over the limit');
    });

    it('says when no business has a live perk and no investor holds a note', () => {
        render(
            <AdminMapPerks
                {...props({
                    alerts: { on: 0, investors: 0 },
                    perks: {
                        offering: 0,
                        paused: 0,
                        ended: 0,
                        months: [],
                        costs: [],
                    },
                })}
            />,
        );

        expect(screen.getByText('0%')).toBeInTheDocument();
        expect(
            screen.getByText('No business has a live perk yet.'),
        ).toBeInTheDocument();
    });
});
