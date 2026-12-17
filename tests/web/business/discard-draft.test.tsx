import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { DiscardDraft } from '@/components/business/apply/discard-draft';

type VisitOptions = {
    data: Record<string, unknown>;
    onError: (errors: Record<string, string>) => void;
    onFinish: () => void;
};

const visits = vi.hoisted(() => ({
    deletes: [] as Array<{ url: string; options: VisitOptions }>,
}));

vi.mock('@inertiajs/react', () => ({
    router: {
        delete: (url: string, options: VisitOptions) => {
            visits.deletes.push({ url, options });
        },
    },
}));

const renderDiscard = () =>
    render(
        <DiscardDraft
            businessId="01biz"
            applicationId="01app"
            identityContextRevision={4}
            revision={7}
        />,
    );

const confirmDiscard = () => {
    fireEvent.click(screen.getByRole('button', { name: 'Discard this draft' }));
    fireEvent.click(screen.getByRole('button', { name: 'Discard draft' }));

    return visits.deletes.at(-1)!;
};

beforeEach(() => {
    visits.deletes = [];
});

describe('Discard this draft (QA #1152)', () => {
    it('asks to confirm in place and can be cancelled without a request', () => {
        renderDiscard();

        fireEvent.click(
            screen.getByRole('button', { name: 'Discard this draft' }),
        );

        const group = screen.getByRole('group', {
            name: 'Discard this draft?',
        });
        expect(group).toHaveTextContent('kept only as history');

        fireEvent.click(screen.getByRole('button', { name: 'Keep it' }));

        expect(screen.queryByRole('group')).not.toBeInTheDocument();
        expect(visits.deletes).toHaveLength(0);
    });

    it('sends the discard with the revisions it saw and shows progress until it finishes', () => {
        renderDiscard();

        const visit = confirmDiscard();

        expect(visit.url).toContain('01biz');
        expect(visit.url).toContain('01app');
        expect(visit.options.data).toMatchObject({
            identity_context_revision: 4,
            expected_revision: 7,
        });
        expect(typeof visit.options.data.request_id).toBe('string');
        expect(
            screen.getByRole('button', { name: 'Discarding…' }),
        ).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Keep it' })).toBeDisabled();

        fireEvent.click(screen.getByRole('button', { name: 'Keep it' }));
        expect(screen.getByRole('group')).toBeInTheDocument();

        act(() => visit.options.onFinish());
        expect(
            screen.getByRole('button', { name: 'Discard draft' }),
        ).toBeEnabled();
    });

    it('shows the application refusal first, then any other field, then a fallback', () => {
        renderDiscard();

        let visit = confirmDiscard();
        act(() =>
            visit.options.onError({ application: 'A newer save exists.' }),
        );
        act(() => visit.options.onFinish());
        expect(screen.getByRole('alert')).toHaveTextContent(
            'A newer save exists.',
        );

        fireEvent.click(screen.getByRole('button', { name: 'Discard draft' }));
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
        visit = visits.deletes.at(-1)!;
        act(() =>
            visit.options.onError({ expected_revision: 'Revision moved.' }),
        );
        act(() => visit.options.onFinish());
        expect(screen.getByRole('alert')).toHaveTextContent('Revision moved.');

        fireEvent.click(screen.getByRole('button', { name: 'Discard draft' }));
        visit = visits.deletes.at(-1)!;
        act(() => visit.options.onError({}));
        act(() => visit.options.onFinish());
        expect(screen.getByRole('alert')).toHaveTextContent(
            'The draft could not be discarded. Try again.',
        );

        fireEvent.click(screen.getByRole('button', { name: 'Keep it' }));
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
});
