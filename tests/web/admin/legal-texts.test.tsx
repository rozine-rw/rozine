import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminPendingSection from '@/pages/admin/section';
import type { AdminPendingSectionProps, LegalTexts } from '@/types/admin';
import sectionFixture from '../../../resources/fixtures/ui/admin-section.json';
import { inertia, resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const ACTION = {
    url: '/admin/app-control/legal-texts',
    method: 'post' as const,
};

const board = (): LegalTexts => ({
    texts: [
        {
            key: 'consent',
            pending: true,
            repository: [
                { kind: 'terms', version: 'terms-2026-12-16' },
                { kind: 'privacy', version: 'privacy-2026-11-23' },
                { kind: 'disclosures', version: 'raise-risk-2026-12-08' },
            ],
            live: [
                { kind: 'terms', version: 'terms-2026-11-30' },
                { kind: 'privacy', version: 'privacy-2026-11-23' },
                { kind: 'disclosures', version: 'raise-risk-2026-12-08' },
            ],
        },
        {
            key: 'auditor_terms',
            pending: false,
            repository: [
                {
                    kind: 'engagement_terms',
                    version: 'auditor-terms-2026-11-30',
                },
            ],
            live: [
                {
                    kind: 'engagement_terms',
                    version: 'auditor-terms-2026-11-30',
                },
            ],
        },
    ],
    action: ACTION,
});

const page = (texts?: LegalTexts) => (
    <AdminPendingSection
        {...({
            ...structuredClone(sectionFixture.props),
            section: 'app_control',
            legal_texts: texts,
        } as AdminPendingSectionProps)}
    />
);

beforeEach(() => {
    resetInertia();
    // A tab click keeps its tab in the address; each test opens the page fresh.
    window.history.replaceState(null, '', '/');
});

describe('App Control legal texts (16 Dec 2026)', () => {
    it('shows no card to staff the server sent none for', () => {
        render(page());

        expect(
            screen.queryByRole('region', { name: 'Legal texts' }),
        ).not.toBeInTheDocument();
    });

    it('compares the versions in this release with the live ones and publishes only with a written reason', () => {
        render(page(board()));
        fireEvent.click(screen.getByRole('tab', { name: 'Legal texts' }));

        const region = screen.getByRole('region', { name: 'Legal texts' });
        expect(
            within(region).getByText('Ready to publish'),
        ).toBeInTheDocument();
        expect(within(region).getByText('Up to date')).toBeInTheDocument();
        expect(
            within(region).getByText(
                'Live now: Terms terms-2026-11-30 · Privacy Notice privacy-2026-11-23 · Raise risk disclosures raise-risk-2026-12-08',
            ),
        ).toBeInTheDocument();
        expect(
            within(region).queryByRole('button', {
                name: 'Publish Audit Partner engagement terms',
            }),
        ).not.toBeInTheDocument();

        fireEvent.click(
            within(region).getByRole('button', {
                name: 'Publish Terms, Privacy Notice and raise risk disclosures',
            }),
        );
        const stage = screen.getByRole('form', {
            name: 'Publish Terms, Privacy Notice and raise risk disclosures?',
        });
        const confirm = within(stage).getByRole('button', { name: 'Publish' });
        expect(confirm).toBeDisabled();
        fireEvent.change(within(stage).getByRole('textbox'), {
            target: { value: 'Both founders approved the wording.' },
        });
        fireEvent.click(confirm);

        expect(inertia.posts).toEqual([
            {
                url: '/admin/app-control/legal-texts',
                data: expect.objectContaining({
                    text: 'consent',
                    reason: 'Both founders approved the wording.',
                }),
            },
        ]);
    });

    it('says when nothing is live yet', () => {
        const texts = board();
        texts.texts[1] = { ...texts.texts[1], pending: true, live: [] };
        render(page(texts));
        fireEvent.click(screen.getByRole('tab', { name: 'Legal texts' }));

        expect(
            screen.getByText('Live now: nothing published yet'),
        ).toBeInTheDocument();
        fireEvent.click(
            screen.getByRole('button', {
                name: 'Publish Audit Partner engagement terms',
            }),
        );
        expect(
            screen.getByText(
                'Every Audit Partner is asked to accept these terms before their next job: Engagement terms auditor-terms-2026-11-30.',
            ),
        ).toBeInTheDocument();
    });
});
