import type { SearchEntry } from '@/components/admin/command-search/entries';

/** How many opened results are kept, and offered when the search opens. */
const KEPT = 6;

/** A page or setting by its id alone, or a record, which has a name in it. */
type Kept = string | SearchEntry;

/** What each operator opened since the console was last loaded, latest first. */
const opened = new Map<string, Kept[]>();

const keyOf = (viewer: string): string => `rozine.console.recent-ids.${viewer}`;

/** What was kept across a reload: ids only. Removes what an earlier format left, which held names. */
function stored(viewer: string): string[] {
    try {
        window.sessionStorage.removeItem(`rozine.console.recent.${viewer}`);
        const ids: unknown = JSON.parse(
            window.sessionStorage.getItem(keyOf(viewer)) ?? '[]',
        );

        return Array.isArray(ids)
            ? ids.filter((id) => typeof id === 'string')
            : [];
    } catch {
        return [];
    }
}

/** What this operator opened from the search in this browser tab, latest first. */
export function readRecent(viewer: string): readonly Kept[] {
    return opened.get(viewer) ?? stored(viewer);
}

/** The kept results that the menu and settings still offer, named as they are named now. */
export function recentEntries(
    kept: readonly Kept[],
    entries: readonly SearchEntry[],
): SearchEntry[] {
    return kept.flatMap((item) =>
        typeof item === 'string'
            ? entries.filter((entry) => entry.id === item)
            : [item],
    );
}

/**
 * Keeps an opened result. The browser stores only the ids of pages and settings. A record (`named`)
 * is held in memory until the console is reloaded, without its amount, state or details.
 */
export function keepRecent(
    viewer: string,
    entry: SearchEntry,
    named: boolean,
): void {
    const { id, kind, title, path, section, url } = entry;
    const kept: Kept[] = [
        named ? { id, kind, title, path, section, url } : id,
        ...readRecent(viewer).filter(
            (item) => (typeof item === 'string' ? item : item.id) !== id,
        ),
    ].slice(0, KEPT);

    opened.set(viewer, kept);

    try {
        window.sessionStorage.setItem(
            keyOf(viewer),
            JSON.stringify(kept.filter((item) => typeof item === 'string')),
        );
    } catch {
        // Storage is full or blocked: the recent list lasts until the console is reloaded.
    }
}
