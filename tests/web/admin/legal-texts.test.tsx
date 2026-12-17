import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminPendingSection from '@/pages/admin/section';
import type {
    AdminPendingSectionProps,
    LegalTextDocument,
    LegalTexts,
} from '@/types/admin';
import sectionFixture from '../../../resources/fixtures/ui/admin-section.json';
import { inertia, resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const ACTION = {
    url: '/admin/app-control/legal-texts',
    method: 'post' as const,
};

const document = (
    overrides: Partial<LegalTextDocument> = {},
): LegalTextDocument => ({
    key: 'terms',
    title: 'Terms and Conditions',
    version: 'terms-2026-12-16',
    body: '# Rozine Terms and Conditions\n\nVersion `terms-2026-12-16`\n\nThese Terms apply.\n',
    html: '<h1>Rozine Terms and Conditions</h1><p>These Terms apply.</p>',
    live: true,
    history: [],
    edit: null,
    ...overrides,
});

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
            documents: [document()],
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
            documents: [],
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

    it('reads a text in full, with no editor for staff who may not edit', () => {
        render(page(board()));
        fireEvent.click(screen.getByRole('tab', { name: 'Legal texts' }));

        expect(
            screen.queryByRole('button', { name: 'Edit Terms and Conditions' }),
        ).not.toBeInTheDocument();
        fireEvent.click(
            screen.getByRole('button', { name: 'Read Terms and Conditions' }),
        );

        expect(
            screen.getByRole('article', { name: 'Terms and Conditions' }),
        ).toHaveTextContent('These Terms apply.');
        fireEvent.click(
            screen.getByRole('button', { name: 'Read Terms and Conditions' }),
        );
        expect(
            screen.queryByRole('article', { name: 'Terms and Conditions' }),
        ).not.toBeInTheDocument();
    });

    it('lets a Super-admin save an edit as a new version with a note', () => {
        const texts = board();
        texts.texts[0].documents = [
            document({
                live: false,
                edit: {
                    url: '/admin/app-control/legal-texts/terms',
                    method: 'post',
                },
            }),
        ];
        render(page(texts));
        fireEvent.click(screen.getByRole('tab', { name: 'Legal texts' }));

        expect(
            screen.getByText('Saved, not published yet'),
        ).toBeInTheDocument();
        fireEvent.click(
            screen.getByRole('button', { name: 'Edit Terms and Conditions' }),
        );
        const editor = screen.getByRole('textbox', {
            name: 'Wording of Terms and Conditions (Markdown)',
        });
        const save = screen.getByRole('button', {
            name: 'Save as new version',
        });
        expect(save).toBeDisabled();
        fireEvent.change(editor, {
            target: { value: `${document().body}A new clause.\n` },
        });
        fireEvent.click(save);

        const stage = screen.getByRole('form', {
            name: 'Save Terms and Conditions as a new version?',
        });
        fireEvent.click(within(stage).getByRole('button', { name: 'Cancel' }));
        expect(
            screen.queryByRole('form', {
                name: 'Save Terms and Conditions as a new version?',
            }),
        ).not.toBeInTheDocument();

        fireEvent.click(save);
        const again = screen.getByRole('form', {
            name: 'Save Terms and Conditions as a new version?',
        });
        fireEvent.change(within(again).getByRole('textbox'), {
            target: { value: 'Clause 9 per CMA feedback.' },
        });
        fireEvent.click(
            within(again).getByRole('button', { name: 'Save as new version' }),
        );

        expect(inertia.posts).toEqual([
            {
                url: '/admin/app-control/legal-texts/terms',
                data: expect.objectContaining({
                    body: `${document().body}A new clause.\n`,
                    reason: 'Clause 9 per CMA feedback.',
                    request_id: expect.stringMatching(/^[0-9a-f-]{36}$/u),
                }),
            },
        ]);

        fireEvent.click(screen.getAllByRole('button', { name: 'Cancel' })[0]);
        expect(
            screen.queryByRole('textbox', {
                name: 'Wording of Terms and Conditions (Markdown)',
            }),
        ).not.toBeInTheDocument();
    });

    it('lists every saved version with who saved it, its note, and its text', () => {
        const texts = board();
        texts.texts[0].documents = [
            document({
                history: [
                    {
                        id: 'v2',
                        version: 'terms-2026-12-16-2',
                        body: 'Version `terms-2026-12-16-2`\nSecond wording',
                        note: 'Second pass',
                        saved_by: 'Erastus',
                        saved_at: '2026-12-16T10:00:00Z',
                        published_at: null,
                    },
                    {
                        id: 'v1',
                        version: 'terms-2026-12-16',
                        body: 'First wording',
                        note: 'First pass',
                        saved_by: 'Erastus',
                        saved_at: '2026-12-16T09:00:00Z',
                        published_at: '2026-12-16T09:30:00Z',
                    },
                ],
            }),
        ];
        render(page(texts));
        fireEvent.click(screen.getByRole('tab', { name: 'Legal texts' }));
        fireEvent.click(
            screen.getByRole('button', {
                name: 'Versions of Terms and Conditions',
            }),
        );

        expect(
            screen.getByText(
                'terms-2026-12-16-2 · Erastus · 2026-12-16 12:00:00 CAT',
            ),
        ).toBeInTheDocument();
        expect(screen.getByText('Second pass')).toBeInTheDocument();
        expect(screen.getByText('Not published')).toBeInTheDocument();
        expect(
            screen.getByText('Published 2026-12-16 11:30:00 CAT'),
        ).toBeInTheDocument();
        const [show] = screen.getAllByRole('button', { name: 'Show text' });
        fireEvent.click(show);
        expect(screen.getByLabelText('terms-2026-12-16-2')).toHaveTextContent(
            'Second wording',
        );
        fireEvent.click(screen.getByRole('button', { name: 'Hide text' }));
        expect(
            screen.queryByLabelText('terms-2026-12-16-2'),
        ).not.toBeInTheDocument();
    });

    it('says when a text has no saved versions yet', () => {
        render(page(board()));
        fireEvent.click(screen.getByRole('tab', { name: 'Legal texts' }));
        fireEvent.click(
            screen.getByRole('button', {
                name: 'Versions of Terms and Conditions',
            }),
        );
        expect(
            screen.getByText(
                'No edits yet. The text is the version this release ships.',
            ),
        ).toBeInTheDocument();
    });
});
