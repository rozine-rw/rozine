import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminPendingSection from '@/pages/admin/section';
import type { AdminPendingSectionProps, PlatformPauses } from '@/types/admin';
import sectionFixture from '../../../resources/fixtures/ui/admin-section.json';
import { inertia, resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const BUSINESS = '01jx5b3m2k4q6r8t0v2w4y6z8a';
const PAUSE = { url: '/admin/app-control/pauses', method: 'post' as const };

const pauseOf = (
    overrides: Partial<PlatformPauses['businesses'][number]> = {},
): PlatformPauses['businesses'][number] => ({
    pause_id: '01jx5b3m2k4q6r8t0v2w4y6z8c',
    switch: 'withdrawals',
    business_id: null,
    business_name: null,
    reason: 'Provider outage INC-88.',
    paused_by: 'Aline Compliance',
    paused_at: '2026-12-08T09:00:00+00:00',
    resume_reason: null,
    resumed_by: null,
    resumed_at: null,
    resume: {
        url: '/admin/app-control/pauses/01jx5b3m2k4q6r8t0v2w4y6z8c/resume',
        method: 'post',
    },
    ...overrides,
});

const board = (overrides: Partial<PlatformPauses> = {}): PlatformPauses => ({
    switches: [
        { key: 'new_raises', pause: null, pause_action: PAUSE },
        { key: 'sign_ups', pause: null, pause_action: PAUSE },
        { key: 'withdrawals', pause: null, pause_action: PAUSE },
    ],
    businesses: [],
    pausable: [{ business_id: BUSINESS, name: 'Kivu Harvest' }],
    pause_business: PAUSE,
    history: [],
    ...overrides,
});

const page = (pauses?: PlatformPauses) => (
    <AdminPendingSection
        {...({
            ...structuredClone(sectionFixture.props),
            section: 'app_control',
            platform_pauses: pauses,
        } as AdminPendingSectionProps)}
    />
);

beforeEach(resetInertia);

describe('App Control pause switches (BRS v4.2 OD-30)', () => {
    it('shows no switches to staff the server sent none for', () => {
        render(page());

        expect(
            screen.queryByRole('region', { name: 'Pause switches' }),
        ).not.toBeInTheDocument();
    });

    it('pauses withdrawals only with a written reason', () => {
        render(page(board()));

        expect(screen.getAllByText('Running')).toHaveLength(3);
        expect(screen.getByText('No business is paused.')).toBeInTheDocument();
        expect(
            screen.getByText('Nothing has been resumed yet.'),
        ).toBeInTheDocument();
        fireEvent.click(
            screen.getByRole('button', { name: 'Pause Withdrawals' }),
        );
        const stage = screen.getByRole('form', { name: 'Pause Withdrawals?' });
        const confirm = within(stage).getByRole('button', { name: 'Pause' });
        expect(confirm).toBeDisabled();

        fireEvent.change(within(stage).getByRole('textbox'), {
            target: { value: 'Provider outage INC-88.' },
        });
        fireEvent.click(confirm);

        expect(inertia.posts).toEqual([
            {
                url: '/admin/app-control/pauses',
                data: expect.objectContaining({
                    switch: 'withdrawals',
                    reason: 'Provider outage INC-88.',
                    request_id: expect.any(String),
                }),
            },
        ]);
        expect(inertia.posts[0]?.data).not.toHaveProperty('business_id');
    });

    it('pauses one business chosen from the list', () => {
        render(page(board()));

        const pauseBusiness = screen.getByRole('button', {
            name: 'Pause business',
        });
        expect(pauseBusiness).toBeDisabled();
        fireEvent.change(
            screen.getByRole('combobox', { name: 'Pause one business' }),
            { target: { value: BUSINESS } },
        );
        fireEvent.click(pauseBusiness);
        const stage = screen.getByRole('form', { name: 'Pause Kivu Harvest?' });
        fireEvent.change(within(stage).getByRole('textbox'), {
            target: { value: 'Fraud alert FA-12.' },
        });
        fireEvent.click(within(stage).getByRole('button', { name: 'Pause' }));

        expect(inertia.posts[0]).toEqual({
            url: '/admin/app-control/pauses',
            data: expect.objectContaining({
                switch: 'business',
                business_id: BUSINESS,
                reason: 'Fraud alert FA-12.',
            }),
        });
    });

    it('resumes a paused switch and a paused business, and lists what was resumed', () => {
        const paused = pauseOf();
        render(
            page(
                board({
                    switches: [
                        { key: 'new_raises', pause: null, pause_action: PAUSE },
                        { key: 'sign_ups', pause: null, pause_action: PAUSE },
                        {
                            key: 'withdrawals',
                            pause: paused,
                            pause_action: null,
                        },
                    ],
                    businesses: [
                        pauseOf({
                            pause_id: '01jx5b3m2k4q6r8t0v2w4y6z8d',
                            switch: 'business',
                            business_id: BUSINESS,
                            business_name: 'Kivu Harvest',
                            resume: {
                                url: '/admin/app-control/pauses/01jx5b3m2k4q6r8t0v2w4y6z8d/resume',
                                method: 'post',
                            },
                        }),
                        pauseOf({
                            pause_id: '01jx5b3m2k4q6r8t0v2w4y6z8g',
                            switch: 'business',
                            business_id: '01jx5b3m2k4q6r8t0v2w4y6z8h',
                            business_name: null,
                        }),
                    ],
                    history: [
                        {
                            ...pauseOf({
                                pause_id: '01jx5b3m2k4q6r8t0v2w4y6z8e',
                                switch: 'sign_ups',
                                resume_reason: 'Spam wave over.',
                                resumed_by: 'Aline Compliance',
                                resumed_at: '2026-12-08T10:00:00+00:00',
                            }),
                        },
                        {
                            ...pauseOf({
                                pause_id: '01jx5b3m2k4q6r8t0v2w4y6z8f',
                                switch: 'business',
                                business_name: 'Kivu Harvest',
                                resumed_at: null,
                            }),
                        },
                    ],
                }),
            ),
        );

        expect(screen.getByText('Paused')).toBeInTheDocument();
        expect(screen.getByText('Spam wave over.')).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Pause Withdrawals' }),
        ).not.toBeInTheDocument();
        fireEvent.click(
            screen.getByRole('button', { name: 'Resume Withdrawals' }),
        );
        let stage = screen.getByRole('form', { name: 'Resume Withdrawals?' });
        fireEvent.change(within(stage).getByRole('textbox'), {
            target: { value: 'Provider back.' },
        });
        fireEvent.click(within(stage).getByRole('button', { name: 'Resume' }));
        expect(inertia.posts[0]?.url).toBe(paused.resume.url);

        fireEvent.click(
            screen.getByRole('button', { name: 'Resume Kivu Harvest' }),
        );
        stage = screen.getByRole('form', { name: 'Resume Kivu Harvest?' });
        fireEvent.click(within(stage).getByRole('button', { name: 'Cancel' }));
        expect(
            screen.queryByRole('form', { name: 'Resume Kivu Harvest?' }),
        ).not.toBeInTheDocument();
    });
});
