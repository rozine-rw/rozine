import { useSyncExternalStore } from 'react';

/** How often a browser that says it is offline is checked against the server. */
const PROBE_INTERVAL_MS = 15_000;

/**
 * Whether the server answered the last probe while the browser reported offline. Some browsers
 * report offline while the network works (seen on staging Auditor Home, 3 Dec 2026), which showed a
 * false offline notice and paused live refresh, so the browser's flag alone is not trusted.
 */
let reachable = false;
let probe: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

const check = () => {
    void fetch('/up', { method: 'HEAD', cache: 'no-store' })
        .then((response) => response.ok)
        .catch(() => false)
        .then((ok) => {
            if (ok !== reachable) {
                reachable = ok;
                notify();
            }
        });
};

const sync = () => {
    if (navigator.onLine) {
        reachable = false;

        if (probe !== null) {
            clearInterval(probe);
            probe = null;
        }
    } else if (probe === null && listeners.size > 0) {
        check();
        probe = setInterval(check, PROBE_INTERVAL_MS);
    }

    notify();
};

const subscribe = (callback: () => void) => {
    listeners.add(callback);

    if (listeners.size === 1) {
        window.addEventListener('online', sync);
        window.addEventListener('offline', sync);
        sync();
    }

    return () => {
        listeners.delete(callback);

        if (listeners.size === 0) {
            window.removeEventListener('online', sync);
            window.removeEventListener('offline', sync);

            if (probe !== null) {
                clearInterval(probe);
                probe = null;
            }
        }
    };
};

/**
 * Whether Rozine can be reached: the browser reports a connection, or, when it says it is offline,
 * the server still answers a probe. It is a hint, not proof: commands still settle through their
 * own recorded outcome and lookup.
 */
export function useOnline(): boolean {
    return useSyncExternalStore(
        subscribe,
        () => navigator.onLine || reachable,
        () => true,
    );
}
