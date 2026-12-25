import type { SearchEntry } from '@/components/admin/command-search/entries';

/** How many opened results are kept, and offered when the search opens. */
const KEPT = 6;

const keyOf = (viewer: string): string => `rozine.console.recent.${viewer}`;

/** What this operator opened from the search in this browser tab, latest first. */
export function readRecent(viewer: string): SearchEntry[] {
    try {
        const kept: unknown = JSON.parse(
            window.sessionStorage.getItem(keyOf(viewer)) ?? '[]',
        );

        return Array.isArray(kept) ? (kept as SearchEntry[]) : [];
    } catch {
        return [];
    }
}

/**
 * Keeps only what a result is called and where it leads. Its value, state and details (an amount, an
 * email, a reference) may change, and are not left behind in the browser.
 */
export function keepRecent(viewer: string, entry: SearchEntry): void {
    const { id, kind, title, path, section, url } = entry;
    const kept = [
        { id, kind, title, path, section, url },
        ...readRecent(viewer).filter((item) => item.id !== id),
    ].slice(0, KEPT);

    try {
        window.sessionStorage.setItem(keyOf(viewer), JSON.stringify(kept));
    } catch {
        // Storage is full or blocked: the search works without its recent list.
    }
}
