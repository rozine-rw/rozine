import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminPendingSection from '@/pages/admin/section';
import type { AdminPendingSectionProps, PlatformFeatures } from '@/types/admin';
import sectionFixture from '../../../resources/fixtures/ui/admin-section.json';
import { inertia, resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const ACTION = { url: '/admin/app-control/features', method: 'post' as const };

const CHANGE = {
    feature: 'resale_market' as const,
    enabled: true,
    reason: 'CMA allowed resale on 2027-02-01.',
    changed_by: 'Aline Compliance',
    changed_at: '2026-12-13T09:00:00+00:00',
};

const board = (
    overrides: Partial<PlatformFeatures> = {},
): PlatformFeatures => ({
    features: [
        { feature: 'platform_fee', enabled: false, change: null },
        { feature: 'resale_market', enabled: false, change: null },
        { feature: 'automatic_investing', enabled: false, change: null },
        { feature: 'concurrent_raises', enabled: false, change: null },
        { feature: 'final_month_raise', enabled: false, change: null },
    ],
    history: [],
    action: ACTION,
    ...overrides,
});

const page = (features?: PlatformFeatures) => (
    <AdminPendingSection
        {...({
            ...structuredClone(sectionFixture.props),
            section: 'app_control',
            platform_features: features,
        } as AdminPendingSectionProps)}
    />
);

beforeEach(resetInertia);

describe('App Control sandbox feature switches (CMA, 13 Dec 2026)', () => {
    it('shows no switches to staff the server sent none for', () => {
        render(page());

        expect(
            screen.queryByRole('region', { name: 'Sandbox feature switches' }),
        ).not.toBeInTheDocument();
    });

    it('starts every held-back feature off and turns one on only with a written reason', () => {
        render(page(board()));

        expect(screen.getAllByText('Off')).toHaveLength(5);
        expect(
            screen.getByText(
                'A raise disburses with no platform fee: the business receives the whole amount raised, and withdrawals and repayments carry no Rozine fee.',
            ),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                'No switch has been changed yet. Every feature is off.',
            ),
        ).toBeInTheDocument();
        fireEvent.click(
            screen.getByRole('button', { name: 'Turn on Platform fee' }),
        );
        const stage = screen.getByRole('form', {
            name: 'Turn on Platform fee?',
        });
        const confirm = within(stage).getByRole('button', { name: 'Turn on' });
        expect(confirm).toBeDisabled();

        fireEvent.change(within(stage).getByRole('textbox'), {
            target: { value: 'CMA approved fees after the test.' },
        });
        fireEvent.click(confirm);

        expect(inertia.posts).toEqual([
            {
                url: '/admin/app-control/features',
                data: expect.objectContaining({
                    feature: 'platform_fee',
                    enabled: '1',
                    reason: 'CMA approved fees after the test.',
                    request_id: expect.any(String),
                }),
            },
        ]);
    });

    it('shows who switched a feature on and why, offers to turn it off, and lists the change', () => {
        render(
            page(
                board({
                    features: [
                        {
                            feature: 'resale_market',
                            enabled: true,
                            change: CHANGE,
                        },
                    ],
                    history: [CHANGE],
                }),
            ),
        );

        const region = screen.getByRole('region', {
            name: 'Sandbox feature switches',
        });
        expect(within(region).getAllByText('On').length).toBeGreaterThanOrEqual(
            2,
        );
        expect(
            within(region).getByText(
                'Investors can list and buy commercial papers on the resale market.',
            ),
        ).toBeInTheDocument();
        expect(
            within(region).getAllByText('CMA allowed resale on 2027-02-01.', {
                exact: false,
            }).length,
        ).toBeGreaterThanOrEqual(1);
        fireEvent.click(
            within(region).getByRole('button', {
                name: 'Turn off Resale market',
            }),
        );
        const stage = screen.getByRole('form', {
            name: 'Turn off Resale market?',
        });
        fireEvent.change(within(stage).getByRole('textbox'), {
            target: { value: 'CMA asked us to stop resale.' },
        });
        fireEvent.click(
            within(stage).getByRole('button', { name: 'Turn off' }),
        );

        expect(inertia.posts[0]).toEqual({
            url: '/admin/app-control/features',
            data: expect.objectContaining({
                feature: 'resale_market',
                enabled: '0',
            }),
        });

        fireEvent.click(
            within(region).getByRole('button', {
                name: 'Turn off Resale market',
            }),
        );
        fireEvent.click(
            within(
                screen.getByRole('form', { name: 'Turn off Resale market?' }),
            ).getByRole('button', { name: 'Cancel' }),
        );
        expect(
            screen.queryByRole('form', { name: 'Turn off Resale market?' }),
        ).not.toBeInTheDocument();
    });
});
