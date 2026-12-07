import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { ConnectivityNotice } from '@/components/rozine/connectivity-notice';

const goOffline = (offline: boolean) => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(!offline);
    act(() => {
        window.dispatchEvent(new Event(offline ? 'offline' : 'online'));
    });
};

afterEach(() => {
    vi.restoreAllMocks();
});

describe('The connectivity notice', () => {
    it('says nothing while online, then speaks up offline and clears on reconnect', () => {
        render(<ConnectivityNotice />);

        expect(screen.queryByRole('status')).not.toBeInTheDocument();

        goOffline(true);
        expect(screen.getByRole('status')).toHaveTextContent(
            "You're offline. What you see may be out of date, and nothing can be sent until you're back online.",
        );

        goOffline(false);
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it("uses a page's own wording when it has one", () => {
        render(<ConnectivityNotice message="auditor.audit.offline" />);
        goOffline(true);

        expect(screen.getByRole('status')).toHaveTextContent(
            /the capture app keeps your evidence encrypted/u,
        );
    });

    it('stays quiet when the browser says offline but Rozine still answers', async () => {
        const probe = vi
            .spyOn(globalThis, 'fetch')
            .mockResolvedValue(new Response(null, { status: 200 }));
        render(<ConnectivityNotice />);

        goOffline(true);
        await waitFor(() =>
            expect(screen.queryByRole('status')).not.toBeInTheDocument(),
        );
        expect(probe).toHaveBeenCalledWith('/up', {
            method: 'HEAD',
            cache: 'no-store',
        });

        goOffline(false);
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('speaks up when the browser says offline and Rozine does not answer', async () => {
        vi.spyOn(globalThis, 'fetch').mockRejectedValue(
            new TypeError('offline'),
        );
        render(<ConnectivityNotice />);

        goOffline(true);
        await act(async () => {
            await Promise.resolve();
        });
        expect(screen.getByRole('status')).toBeInTheDocument();

        goOffline(false);
    });
});
