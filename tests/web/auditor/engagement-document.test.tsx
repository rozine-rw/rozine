import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AuditorEngagementDocument from '@/pages/auditor/engagement-document';
import type { AuditorEngagementDocumentProps } from '@/types/auditor';
import fixture from '../../../resources/fixtures/ui/auditor-engagement-document.json';
import { renderWithUser } from '../helpers/render-with-user';
import { inertia } from './inertia';

vi.mock('@inertiajs/react', () => import('./inertia'));

const props = (
    overrides: Partial<AuditorEngagementDocumentProps> = {},
): AuditorEngagementDocumentProps => ({
    ...(structuredClone(fixture.props) as AuditorEngagementDocumentProps),
    ...overrides,
});

beforeEach(() => inertia.reset());

describe('Auditor engagement document page', () => {
    it('renders the whole document with its version, hash and a way back to accept', () => {
        const page = props();
        render(<AuditorEngagementDocument {...page} />);

        expect(screen.getByTestId('head')).toHaveTextContent(
            page.document.title,
        );
        const article = screen.getByTestId('document-master_services');
        expect(article).toHaveTextContent(/40% of the 2% platform fee/u);
        expect(screen.getByRole('table')).toBeInTheDocument();
        expect(article).toHaveAttribute('translate', 'no');
        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'Audit Partner Master Services Agreement',
            }),
        ).toBeInTheDocument();
        expect(screen.getByText('Master Services Agreement')).toBeVisible();
        expect(
            screen.getByText(
                `Version ${page.version} · SHA-256 ${page.document.sha256.slice(0, 12)}…`,
            ),
        ).toBeInTheDocument();

        for (const link of screen.getAllByRole('link', {
            name: 'Back to accept the terms',
        })) {
            expect(link).toHaveAttribute('href', page.links.engagement.url);
        }

        expect(
            screen.queryByText('Synthetic test terms'),
        ).not.toBeInTheDocument();
    });

    it('says when the document is synthetic and offers a plain way back once accepted', () => {
        render(
            <AuditorEngagementDocument
                {...props({ synthetic: true, accepted: true })}
            />,
        );

        expect(screen.getByText('Synthetic test terms')).toBeInTheDocument();
        expect(
            screen.getAllByRole('link', {
                name: 'Back to the engagement terms',
            }),
        ).toHaveLength(2);
    });

    it('prints the document', async () => {
        const print = vi.spyOn(window, 'print').mockImplementation(() => {});
        const view = renderWithUser(<AuditorEngagementDocument {...props()} />);

        await view.user.click(
            screen.getByRole('button', { name: 'Print or save as PDF' }),
        );

        expect(print).toHaveBeenCalledOnce();
        print.mockRestore();
    });
});
