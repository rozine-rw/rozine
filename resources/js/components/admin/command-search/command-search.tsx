import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
    businessParts,
    consoleEntries,
    partEntries,
    recordEntries,
} from '@/components/admin/command-search/entries';
import type { SearchEntry } from '@/components/admin/command-search/entries';
import {
    correct,
    highlight,
    indexEntries,
    rank,
    searchWords,
} from '@/components/admin/command-search/match';
import type { Hit } from '@/components/admin/command-search/match';
import {
    keepRecent,
    readRecent,
    recentEntries,
} from '@/components/admin/command-search/recent';
import { useConsoleSearch } from '@/components/admin/command-search/use-console-search';
import { GLYPHS } from '@/components/admin/navigation';
import { Chip } from '@/components/admin/ui';
import { useModalDialog } from '@/hooks/use-modal-dialog';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type {
    AdminFrameSection,
    AdminFrameShellProps,
    StaffViewer,
} from '@/types/admin';

type Nav = AdminFrameShellProps['nav'];

/** The filters, each with what it holds and the pages whose links show the viewer may have any. */
const SCOPES = {
    pages: { kinds: ['page', 'tab', 'section'], from: null },
    settings: { kinds: ['setting', 'switch'], from: null },
    people: {
        kinds: ['person'],
        from: ['users', 'auditors', 'institutions', 'staff'],
    },
    businesses: { kinds: ['business'], from: ['businesses'] },
    raises: { kinds: ['raise'], from: ['notes', 'applications'] },
    money: { kinds: ['money'], from: ['payments', 'disbursements', 'ledger'] },
    cases: {
        kinds: ['case'],
        from: ['audits', 'complaints', 'personal_data', 'exceptions'],
    },
} as const satisfies Record<
    string,
    {
        kinds: readonly SearchEntry['kind'][];
        from: readonly AdminFrameSection[] | null;
    }
>;

type Scope = keyof typeof SCOPES;

const SCOPE_KEYS = Object.keys(SCOPES) as Scope[];

const scopeOf = (entry: SearchEntry): Scope =>
    SCOPE_KEYS.find((key) =>
        (SCOPES[key].kinds as readonly string[]).includes(entry.kind),
    ) as Scope;

/** The pages offered before anything is typed. */
const GO_TO: readonly AdminFrameSection[] = [
    'tasks',
    'applications',
    'users',
    'businesses',
    'payments',
    'policies',
    'app_control',
];

/** How many results a group shows before "Show all", and a single group shows at most. */
const PER_GROUP = 4;
const PER_SCOPE = 60;

const KEY =
    'rounded-[6px] border border-rz-hairline bg-rz-surface-muted px-1.5 py-1 font-sans text-[11px] leading-none font-semibold whitespace-nowrap text-rz-body';

const SUGGESTION =
    'm-[3px] rounded-[9px] border border-rz-hairline px-3 py-[7px] text-[13px] font-semibold text-rz-slate hover:border-rz-accent-app-text';

const isMac = (): boolean =>
    /Mac|iPhone|iPad/u.test(window.navigator.userAgent);

export function MagnifierIcon({ size }: { size: number }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden
            className="shrink-0"
        >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
        </svg>
    );
}

/** The sidebar's Search button, naming the shortcut that does the same. */
export function CommandSearchButton({ onOpen }: { onOpen: () => void }) {
    const { t } = useTranslation();

    return (
        <button
            type="button"
            onClick={onOpen}
            aria-keyshortcuts="Meta+K Control+K"
            className="mx-3 mt-3 flex h-[38px] shrink-0 items-center gap-[9px] rounded-[10px] border border-rz-hairline bg-rz-surface pr-2 pl-[11px] text-left text-[13px] font-medium text-rz-muted shadow-[0_1px_2px_rgba(16,32,58,.05)] hover:border-rz-accent-app-text dark:shadow-none"
        >
            <MagnifierIcon size={15} />
            <span className="flex-1">{t('admin.command.open')}</span>
            <kbd aria-hidden className={KEY}>
                {isMac() ? '⌘ K' : 'Ctrl K'}
            </kbd>
        </button>
    );
}

/** Opens and closes the search with Command+K or Control+K, from anywhere on the page. */
export function useCommandKey(toggle: () => void): void {
    const latest = useRef(toggle);

    useEffect(() => {
        latest.current = toggle;
    });

    useEffect(() => {
        const onKey = (event: globalThis.KeyboardEvent) => {
            if (
                (event.metaKey || event.ctrlKey) &&
                !event.altKey &&
                !event.shiftKey &&
                event.key.toLowerCase() === 'k'
            ) {
                event.preventDefault();
                latest.current();
            }
        };

        window.addEventListener('keydown', onKey);

        return () => window.removeEventListener('keydown', onKey);
    }, []);
}

/** A text with the searched words marked. */
function Marked({ text, words }: { text: string; words: readonly string[] }) {
    return highlight(text, words).map((run, at) =>
        run.hit ? (
            <mark
                key={at}
                className="bg-transparent font-bold text-rz-accent-app-text underline decoration-2 underline-offset-[3px]"
            >
                {run.text}
            </mark>
        ) : (
            run.text
        ),
    );
}

const Divider = ({ children }: { children: string }) => (
    <span aria-hidden className="px-[5px] opacity-60">
        {children}
    </span>
);

function Result({
    entry,
    words,
    viaHint,
    selected,
    id,
    onPick,
    onOpen,
}: {
    entry: SearchEntry;
    words: readonly string[];
    viaHint: boolean;
    selected: boolean;
    id: string;
    onPick: () => void;
    onOpen: (newTab: boolean) => void;
}) {
    const { t } = useTranslation();
    const beside = entry.meta ?? (viaHint ? entry.hint : undefined);

    return (
        <div
            role="option"
            id={id}
            aria-selected={selected}
            onMouseMove={selected ? undefined : onPick}
            onClick={(event) => onOpen(event.metaKey || event.ctrlKey)}
            className={cn(
                'flex cursor-pointer scroll-my-10 items-center gap-3 rounded-[11px] p-2.5 lg:py-2',
                selected &&
                    'bg-[rgba(30,58,255,.08)] dark:bg-[rgba(99,120,255,.2)]',
            )}
        >
            <span
                className={cn(
                    'grid size-[34px] shrink-0 place-items-center rounded-[9px]',
                    selected
                        ? 'bg-rz-accent-fill text-white'
                        : 'bg-rz-surface-muted text-rz-body',
                )}
            >
                <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden
                >
                    {GLYPHS[entry.section]}
                </svg>
            </span>
            <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-semibold text-rz-ink">
                    <Marked text={entry.title} words={words} />
                </span>
                <span className="block truncate text-[12.5px] text-rz-body">
                    {entry.path.length === 0
                        ? t('admin.command.main_menu')
                        : entry.path.map((part, at) => (
                              <span key={at}>
                                  {at > 0 && <Divider>›</Divider>}
                                  <Marked text={part} words={words} />
                              </span>
                          ))}
                    {beside !== undefined && (
                        <span className="text-rz-muted">
                            <Divider>·</Divider>
                            <Marked text={beside} words={words} />
                        </span>
                    )}
                </span>
            </span>
            {entry.tone !== undefined && (
                <Chip
                    tone={entry.tone}
                    className="block max-w-[112px] shrink-0 truncate text-[11.5px] font-semibold lg:max-w-[190px]"
                >
                    {entry.value}
                </Chip>
            )}
            <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
                className={cn(
                    'hidden shrink-0 text-rz-accent-app-text lg:block',
                    !selected && 'invisible',
                )}
            >
                <path d="M19 6v5a3 3 0 0 1-3 3H5M9 10l-4 4 4 4" />
            </svg>
        </div>
    );
}

/** What was searched, once spelling is settled: the results, their words and any correction. */
type Search = { hits: Hit[]; words: string[]; corrected: string | null };

type Group = {
    key: string;
    heading: string | null;
    hits: Hit[];
    /** The filter "Show all" opens, when the group holds more than it shows. */
    more: { scope: Scope; count: number } | null;
};

const plainHit = (entry: SearchEntry): Hit => ({
    entry,
    score: 0,
    viaHint: false,
});

/**
 * The console's Command+K search (Erastus, 25 Dec 2026): every page, tab, setting and record this
 * operator may open, each with its path and what it is set to now. Pages and settings are matched
 * here as you type; people, businesses, money and cases come from the server, which returns only what
 * the role may read. Opening a result goes to it, and changes nothing.
 */
export function CommandSearch({
    nav,
    viewer,
    onClose,
}: {
    nav: Nav;
    viewer: StaffViewer;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const dialog = useModalDialog<HTMLDivElement>(onClose);
    const input = useRef<HTMLInputElement>(null);
    const list = useRef<HTMLDivElement>(null);
    const [query, setQuery] = useState('');
    const [scope, setScope] = useState<Scope | 'all'>('all');
    /** The result picked with the keyboard or pointer; the first one until then. */
    const [picked, setPicked] = useState<string | null>(null);
    const [kept] = useState(() => readRecent(viewer.id));
    const words = searchWords(query);
    const typed = words.length > 0;
    // An email is searched whole, even one like activity@ that starts with the name of a tab.
    const { parts, rest } = businessParts(query.includes('@') ? [] : words);
    const term =
        words.join('').length < 2
            ? ''
            : parts.length > 0
              ? rest.join(' ')
              : query.trim().slice(0, 120);
    const { settings, result, current, loading, failed, retry } =
        useConsoleSearch(term);

    useEffect(() => {
        input.current?.focus({ preventScroll: true });
    }, []);

    const entries = consoleEntries(nav, settings, t);
    const recent = recentEntries(kept, entries).filter(
        (entry) => nav[entry.section] != null,
    );

    const search = (): Search => {
        const index = indexEntries(entries);
        const opened = new Set(recent.map((entry) => entry.id));
        const here = rank(index, words, opened);
        const found = recordEntries(result?.records ?? [], query, t);
        // The last answer's correction and business tabs belong to the last words, so they wait too.
        const corrected = current ? (result?.corrected ?? null) : null;
        const businesses = current
            ? found.filter((entry) => entry.kind === 'business')
            : [];
        const records = indexEntries([
            // Until the new answer comes, the last one's records stay only where they still match.
            ...(current
                ? found
                : found.map((entry) => ({ ...entry, base: undefined }))),
            ...partEntries(businesses.slice(0, PER_GROUP), parts, t),
        ]);

        if (here.length > 0 || (corrected === null && found.length > 0)) {
            return {
                hits: [
                    ...here,
                    ...(corrected === null ? rank(records, words, opened) : []),
                ].sort((a, b) => b.score - a.score),
                words,
                corrected: null,
            };
        }

        const right = loading ? null : correct(index, words);
        const names = corrected === null ? [] : searchWords(corrected);
        const hits = [
            ...(right === null ? [] : rank(index, right, opened)),
            ...rank(records, names, opened),
        ].sort((a, b) => b.score - a.score);

        return {
            hits,
            words: [...(right ?? []), ...names],
            corrected:
                hits.length === 0
                    ? null
                    : [...new Set([right?.join(' '), corrected])]
                          .filter((term) => term != null)
                          .join(' · '),
        };
    };
    const {
        hits,
        words: marked,
        corrected,
    } = typed ? search() : { hits: [], words: [], corrected: null };
    const counts = Object.fromEntries(
        SCOPE_KEYS.map((key) => [
            key,
            hits.filter((hit) => scopeOf(hit.entry) === key).length,
        ]),
    ) as Record<Scope, number>;
    const offered = SCOPE_KEYS.filter((key) => {
        const from: readonly AdminFrameSection[] | null = SCOPES[key].from;

        return (
            (from === null || from.some((section) => nav[section] != null)) &&
            (!typed || counts[key] > 0 || key === scope)
        );
    });

    const groups = (): Group[] => {
        const single = (
            key: string,
            heading: string | null,
            shown: Hit[],
        ): Group[] =>
            shown.length === 0
                ? []
                : [{ key, heading, hits: shown, more: null }];

        if (scope !== 'all') {
            const shown = typed ? hits : entries.map(plainHit);

            return single(
                scope,
                null,
                shown
                    .filter((hit) => scopeOf(hit.entry) === scope)
                    .slice(0, PER_SCOPE),
            );
        }

        if (!typed) {
            const last = recent.slice(0, PER_GROUP);

            return [
                ...single(
                    'recent',
                    t('admin.command.recent'),
                    last.map(plainHit),
                ),
                ...single(
                    'go_to',
                    t('admin.command.go_to'),
                    GO_TO.flatMap((section) =>
                        entries.filter(
                            (entry) => entry.id === `page:${section}`,
                        ),
                    )
                        .filter((entry) =>
                            last.every((item) => item.id !== entry.id),
                        )
                        .map(plainHit),
                ),
            ];
        }

        const others = hits.slice(1);

        return [
            ...single('best', t('admin.command.best'), hits.slice(0, 1)),
            ...[...new Set(others.map((hit) => scopeOf(hit.entry)))].map(
                (key) => {
                    const held = others.filter(
                        (hit) => scopeOf(hit.entry) === key,
                    );

                    return {
                        key,
                        heading: t(`admin.command.scope.${key}`),
                        hits: held.slice(0, PER_GROUP),
                        more:
                            held.length > PER_GROUP
                                ? { scope: key, count: counts[key] }
                                : null,
                    };
                },
            ),
        ];
    };
    const shown = groups();
    const results = shown.flatMap((group) => group.hits);
    const selected = Math.max(
        0,
        results.findIndex((hit) => hit.entry.id === picked),
    );
    const optionId = (at: number) => `console-result-${at}`;

    const ask = (next: string) => {
        setQuery(next);
        setPicked(null);
        list.current?.scrollTo?.({ top: 0 });
    };
    const show = (next: Scope | 'all') => {
        setScope(next);
        setPicked(null);
        list.current?.scrollTo?.({ top: 0 });
        input.current?.focus({ preventScroll: true });
    };
    const open = (entry: SearchEntry, newTab: boolean) => {
        keepRecent(
            viewer.id,
            entry,
            entries.every((item) => item.id !== entry.id),
        );

        if (newTab) {
            window.open(entry.url, '_blank', 'noopener');

            return;
        }

        onClose();
        router.visit(entry.url);
    };
    const onKey = (event: KeyboardEvent<HTMLInputElement>) => {
        if (results.length === 0 || event.nativeEvent.isComposing) {
            return;
        }

        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const next =
                (selected +
                    (event.key === 'ArrowDown' ? 1 : -1) +
                    results.length) %
                results.length;
            setPicked(results[next].entry.id);
            document
                .getElementById(optionId(next))
                ?.scrollIntoView({ block: 'nearest' });
        }

        if (event.key === 'Enter') {
            event.preventDefault();
            open(results[selected].entry, event.metaKey || event.ctrlKey);
        }
    };

    const scopeName = scope === 'all' ? '' : t(`admin.command.scope.${scope}`);
    let at = -1;

    return (
        <div className="fixed inset-0 z-[70] flex items-start justify-center lg:px-4 lg:pt-[min(9vh,76px)] lg:pb-4">
            <button
                type="button"
                tabIndex={-1}
                aria-hidden
                onClick={onClose}
                className="absolute inset-0 cursor-default bg-[rgba(8,14,28,.34)] dark:bg-[rgba(2,6,14,.62)]"
            />
            <div
                ref={dialog}
                role="dialog"
                aria-modal="true"
                aria-label={t('admin.command.title')}
                tabIndex={-1}
                className="relative flex h-full w-full flex-col overflow-hidden bg-rz-surface outline-none lg:h-auto lg:max-h-[min(600px,100%)] lg:max-w-[680px] lg:rounded-[18px] lg:border lg:border-rz-hairline lg:shadow-[0_30px_80px_-20px_rgba(12,24,48,.45),0_4px_14px_rgba(12,24,48,.08)] dark:lg:shadow-[0_30px_80px_-10px_rgba(0,0,0,.8)]"
            >
                <div className="flex h-[58px] shrink-0 items-center gap-3 border-b border-rz-hairline pr-3.5 pl-[18px] text-rz-muted">
                    <MagnifierIcon size={18} />
                    <input
                        ref={input}
                        type="text"
                        role="combobox"
                        aria-expanded={results.length > 0}
                        aria-controls="console-results"
                        aria-autocomplete="list"
                        aria-activedescendant={
                            results.length > 0 ? optionId(selected) : undefined
                        }
                        aria-label={t('admin.command.title')}
                        placeholder={t('admin.command.placeholder')}
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        enterKeyHint="go"
                        maxLength={120}
                        value={query}
                        onChange={(event) => ask(event.target.value)}
                        onKeyDown={onKey}
                        className="h-full min-w-0 flex-1 border-0 bg-transparent text-[16px] text-rz-ink outline-none! placeholder:text-rz-muted"
                    />
                    {query !== '' && (
                        <button
                            type="button"
                            onClick={() => {
                                ask('');
                                input.current?.focus();
                            }}
                            className="min-h-8 px-1.5 text-[12.5px] font-semibold text-rz-body"
                        >
                            {t('admin.command.clear')}
                        </button>
                    )}
                    <button
                        type="button"
                        aria-label={t('admin.command.close')}
                        onClick={onClose}
                        className="hidden min-h-8 px-1.5 lg:block"
                    >
                        <kbd className={KEY}>esc</kbd>
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="min-h-11 text-[14px] font-semibold text-rz-accent-app-text lg:hidden"
                    >
                        {t('admin.command.cancel')}
                    </button>
                </div>
                <div
                    role="group"
                    aria-label={t('admin.command.scopes')}
                    className="flex shrink-0 [scrollbar-width:none] gap-1.5 overflow-x-auto border-b border-rz-divider px-4 py-2.5"
                >
                    {(['all', ...offered] as const).map((key) => (
                        <button
                            key={key}
                            type="button"
                            aria-pressed={key === scope}
                            onClick={() => show(key)}
                            className={cn(
                                'shrink-0 rounded-[8px] px-3 py-[9px] text-[12.5px] font-semibold lg:px-2.5 lg:py-[5px]',
                                key === scope
                                    ? 'bg-[rgba(30,58,255,.09)] text-rz-accent-app-text dark:bg-[rgba(99,120,255,.18)]'
                                    : 'text-rz-body hover:bg-rz-surface-muted',
                            )}
                        >
                            {t(`admin.command.scope.${key}`)}
                            {typed && (
                                <span className="ml-1 font-medium opacity-75">
                                    {key === 'all' ? hits.length : counts[key]}
                                </span>
                            )}
                        </button>
                    ))}
                </div>
                <div
                    ref={list}
                    className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pt-1.5 pb-2.5"
                >
                    {corrected !== null && results.length > 0 && (
                        <p className="mx-2.5 mt-2 text-[13px] text-rz-body">
                            {t('admin.command.corrected', { words: corrected })}
                        </p>
                    )}
                    <div
                        id="console-results"
                        role="listbox"
                        aria-label={t('admin.command.results')}
                    >
                        {shown.map((group) => (
                            <div
                                key={group.key}
                                role="group"
                                aria-label={group.heading ?? scopeName}
                            >
                                {group.heading !== null && (
                                    <div className="flex items-center justify-between px-2.5 pt-3 pb-[5px] text-[12px] font-semibold text-rz-body">
                                        <span aria-hidden>{group.heading}</span>
                                        {group.more !== null && (
                                            <ShowAll
                                                {...group.more}
                                                onShow={show}
                                            />
                                        )}
                                    </div>
                                )}
                                {group.hits.map((hit) => {
                                    at += 1;

                                    return (
                                        <Result
                                            key={hit.entry.id}
                                            id={optionId(at)}
                                            entry={hit.entry}
                                            words={marked}
                                            viaHint={hit.viaHint}
                                            selected={at === selected}
                                            onPick={() =>
                                                setPicked(hit.entry.id)
                                            }
                                            onOpen={(newTab) =>
                                                open(hit.entry, newTab)
                                            }
                                        />
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                    {results.length === 0 && (
                        <div className="px-6 py-8 text-center text-[13.5px] text-rz-body empty:hidden">
                            <Nothing
                                term={typed ? query.trim() : null}
                                waiting={loading}
                                elsewhere={hits.length}
                                scope={scopeName}
                                onEverything={() => show('all')}
                                onTry={(next) => {
                                    ask(next);
                                    show('all');
                                }}
                            />
                        </div>
                    )}
                    <p
                        role="status"
                        className="mx-2.5 mt-2 text-[12.5px] text-rz-muted empty:hidden"
                    >
                        {typed && loading && t('admin.command.searching')}
                        {failed && (
                            <>
                                {t('admin.command.failed')}{' '}
                                <button
                                    type="button"
                                    onClick={retry}
                                    className="font-semibold text-rz-accent-app-text"
                                >
                                    {t('admin.command.retry')}
                                </button>
                            </>
                        )}
                    </p>
                </div>
                <div className="hidden shrink-0 items-center gap-4 border-t border-rz-hairline bg-rz-surface-sunken px-[18px] py-[9px] text-[12px] text-rz-body lg:flex">
                    <span className="flex items-center gap-1.5">
                        <kbd className={KEY}>↑</kbd>
                        <kbd className={KEY}>↓</kbd>
                        {t('admin.command.key.move')}
                    </span>
                    <span className="flex items-center gap-1.5">
                        <kbd className={KEY}>↵</kbd>
                        {t('admin.command.key.open')}
                    </span>
                    <span className="flex items-center gap-1.5">
                        <kbd className={KEY}>{isMac() ? '⌘ ↵' : 'Ctrl ↵'}</kbd>
                        {t('admin.command.key.new_tab')}
                    </span>
                    <span className="ml-auto truncate">
                        {t('admin.command.role')}
                    </span>
                </div>
            </div>
        </div>
    );
}

function ShowAll({
    scope,
    count,
    onShow,
}: {
    scope: Scope;
    count: number;
    onShow: (scope: Scope) => void;
}) {
    const { t } = useTranslation();

    return (
        <button
            type="button"
            onClick={() => onShow(scope)}
            className="py-2.5 text-[12px] font-semibold text-rz-accent-app-text lg:py-1"
        >
            {t('admin.command.show_all', { count })}
        </button>
    );
}

/** What a list with no results says: how to start one, or where else to look. */
function Nothing({
    term,
    waiting,
    elsewhere,
    scope,
    onEverything,
    onTry,
}: {
    /** The search, or null before anything is typed. */
    term: string | null;
    waiting: boolean;
    /** How many results the other filters hold. */
    elsewhere: number;
    scope: string;
    onEverything: () => void;
    onTry: (term: string) => void;
}) {
    const { t } = useTranslation();

    if (term === null) {
        return t('admin.command.browse', { scope });
    }

    if (waiting) {
        return null;
    }

    return (
        <>
            <h3 className="mb-1 text-[15px] font-bold break-words text-rz-ink">
                {t('admin.command.none', { term })}
            </h3>
            <p className="mx-auto mb-3.5 max-w-[400px]">
                {elsewhere > 0
                    ? t('admin.command.elsewhere', { count: elsewhere, scope })
                    : t('admin.command.none_hint')}
            </p>
            {elsewhere > 0 ? (
                <button
                    type="button"
                    onClick={onEverything}
                    className={SUGGESTION}
                >
                    {t('admin.command.everything')}
                </button>
            ) : (
                (
                    [
                        'admin.design.policies.tab.fees',
                        'admin.design.payments.kpi.withdrawals',
                        'admin.design.policies.tab.kyc',
                    ] as const
                ).map((code) => (
                    <button
                        key={code}
                        type="button"
                        onClick={() => onTry(t(code))}
                        className={SUGGESTION}
                    >
                        {t(code)}
                    </button>
                ))
            )}
        </>
    );
}
