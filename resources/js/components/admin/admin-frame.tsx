import type { CancelToken } from '@inertiajs/core';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import {
    CommandSearch,
    CommandSearchButton,
    MagnifierIcon,
    useCommandKey,
} from '@/components/admin/command-search/command-search';
import {
    GLYPHS,
    GROUPS,
    LIT_BY,
    SUB_PAGES,
} from '@/components/admin/navigation';
import { InfoTip } from '@/components/admin/ui';
import { ConnectivityNotice } from '@/components/rozine/connectivity-notice';
import { IconGradients } from '@/components/rozine/icon';
import { LogoLockup } from '@/components/rozine/logo';
import { MAIN_CONTENT_ID, SkipLink } from '@/components/rozine/skip-link';
import { useChangeBeacon } from '@/hooks/use-change-beacon';
import type { ChangeBeacon } from '@/hooks/use-change-beacon';
import { useFindAnchor } from '@/hooks/use-find-anchor';
import { useReconnectRefresh } from '@/hooks/use-reconnect-refresh';
import { useSearchAsYouType } from '@/hooks/use-search-as-you-type';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { logout } from '@/routes';
import type { AdminFrameSection, AdminFrameShellProps } from '@/types/admin';

type AdminFrameProps = AdminFrameShellProps & {
    section: AdminFrameSection;
    /**
     * How the page search reaches the server: the query parameter it fills (`q` by default) and
     * the parameters a new search clears, such as a paging cursor or an open drawer.
     */
    searchQuery?: { param: string; clears: string[] };
    /** False where the server applies no search, so the top bar shows no search box (#607). */
    searchable?: boolean;
    /** A drawer over the content column. */
    overlay?: ReactNode;
    /** The live page's change beacon; a preview passes none, so nothing polls. */
    beacon?: ChangeBeacon;
    children: ReactNode;
};

/**
 * The Admin console frame (design T87–182): a 216px grouped sidebar on its soft gradient, a 54px
 * glass top bar with the section title, its ⓘ, the page search and the operator menu, and the
 * content column that anchors every drawer. It is centred and capped at `--rz-desktop-max` (wider
 * than the design's 1113px, so wide screens use their room) and keeps the window's height. On a phone the sidebar becomes a menu sheet.
 */
export function AdminFrame({
    section,
    viewer,
    nav,
    badges,
    search,
    searchQuery,
    searchable = true,
    overlay,
    beacon,
    children,
}: AdminFrameProps) {
    const { t } = useTranslation();
    useChangeBeacon(beacon);
    const [menuOpen, setMenuOpen] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);
    const [finding, setFinding] = useState(false);
    useCommandKey(() => setFinding((open) => !open));
    useFindAnchor();
    useReconnectRefresh();
    const title = t(`admin.section.${section}.title`);
    /** The sidebar entry this page sits under, named before its title (#623). */
    const parent = LIT_BY[section];
    const entry = parent ?? section;
    const related = [entry, ...(SUB_PAGES[entry] ?? [])].flatMap((key) => {
        const href = nav[key];

        return href === null || href === undefined ? [] : [{ key, href }];
    });

    const runSearch = (
        q: string,
        onCancelToken: (token: CancelToken) => void,
    ) => {
        router.reload({
            data:
                searchQuery === undefined
                    ? { q }
                    : Object.fromEntries([
                          [searchQuery.param, q],
                          ...searchQuery.clears.map((key) => [key, undefined]),
                      ]),
            onCancelToken,
        });
    };
    const typing = useSearchAsYouType(search, runSearch);
    const submitSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        typing.submit(String(new FormData(event.currentTarget).get('q')));
    };

    const sidebar = (
        <>
            <div className="flex items-center gap-[11px] border-b border-[#eef2f8] px-[18px] py-[17px] dark:border-[rgba(255,255,255,.07)]">
                <LogoLockup
                    title={t('common.brand.name')}
                    className="block h-auto w-[83px] text-rz-accent-lockup"
                />
            </div>
            <CommandSearchButton
                onOpen={() => {
                    setMenuOpen(false);
                    setFinding(true);
                }}
            />
            <nav
                aria-label={t('admin.nav.label')}
                className="rz-scroll min-h-0 flex-1 overflow-y-auto px-3 pt-3.5 pb-[22px]"
            >
                {GROUPS.map(({ group, items }) => {
                    /*
                     * A live Resource sends only the destinations it serves, and an optional
                     * section may be absent altogether; a group with none is left out.
                     */
                    const served = items.flatMap((key) => {
                        const href = nav[key];

                        return href === null || href === undefined
                            ? []
                            : [{ key, href }];
                    });

                    if (served.length === 0) {
                        return null;
                    }

                    return (
                        <div key={group ?? 'home'}>
                            {group !== null && (
                                <div className="px-3 pt-5 pb-[7px] text-[9.5px] font-extrabold tracking-[.15em] text-rz-group uppercase">
                                    {t(`admin.nav.group.${group}`)}
                                </div>
                            )}
                            {served.map(({ key, href }) => {
                                const active =
                                    key === (LIT_BY[section] ?? section);
                                const badge =
                                    key === 'applications'
                                        ? (badges.applications ?? 0)
                                        : key === 'payments'
                                          ? (badges.disbursements ?? 0)
                                          : key === 'tasks'
                                            ? (badges.tasks ?? 0)
                                            : 0;

                                return (
                                    <Link
                                        key={key}
                                        href={href}
                                        aria-current={
                                            active ? 'page' : undefined
                                        }
                                        className={cn(
                                            'relative mb-[3px] flex w-full items-center gap-[11px] rounded-[11px] py-2.5 pr-3 pl-[13px] text-left text-[13.5px] transition-[background,color] duration-100',
                                            active
                                                ? 'bg-[linear-gradient(90deg,rgba(30,58,255,.13),rgba(91,43,217,.07))] font-bold text-[#1e3aff] dark:bg-[linear-gradient(90deg,rgba(30,58,255,.32),rgba(30,58,255,.12))] dark:text-white'
                                                : 'font-medium text-[#636e86] hover:bg-[rgba(30,58,255,.04)] dark:text-[#93a1bd]',
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                'absolute top-2 bottom-2 left-0 w-[3px] rounded-[3px]',
                                                active &&
                                                    'bg-[#1e3aff] dark:bg-[#5b74ff]',
                                            )}
                                        />
                                        <span
                                            className={cn(
                                                'flex w-[18px] justify-center',
                                                active
                                                    ? 'text-[#1e3aff] dark:text-[#99a3ff]'
                                                    : 'text-[#636e86] dark:text-[#6b7a99]',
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
                                                {GLYPHS[key]}
                                            </svg>
                                        </span>
                                        <span className="min-w-0 flex-1 truncate">
                                            {t(`admin.nav.${key}`)}
                                        </span>
                                        {badge > 0 && (
                                            <span className="rounded-[20px] bg-[#1e3aff] px-[7px] py-0.5 text-[10px] font-semibold text-white dark:bg-[#3d57ff]">
                                                {badge}
                                            </span>
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    );
                })}
            </nav>
            <Link
                href={nav.launcher}
                className="m-3 flex items-center gap-[9px] rounded-[10px] border border-rz-hairline bg-white px-3 py-[11px] text-[13px] font-semibold text-rz-body dark:border-[rgba(255,255,255,.1)] dark:bg-[rgba(255,255,255,.05)] dark:text-[#93a1bd]"
            >
                {t('admin.nav.all_apps')}
            </Link>
        </>
    );

    return (
        <div
            data-audience="admin"
            className="rz-surface min-h-svh bg-rz-page-console lg:bg-rz-frame"
        >
            <Head title={title} />
            <SkipLink />
            <IconGradients />
            <ConnectivityNotice />
            <div className="relative lg:mx-auto lg:flex lg:h-svh lg:min-h-[640px] lg:max-w-[var(--rz-desktop-max)] lg:overflow-hidden lg:bg-rz-page-console">
                <aside className="hidden h-full w-[216px] shrink-0 flex-col border-r border-[#e8eef7] bg-[linear-gradient(190deg,#ffffff_0%,#f3f6fd_55%,#eef3fc_100%)] lg:flex dark:border-[#0c1830] dark:bg-[linear-gradient(185deg,#0e1b34,#0a1428_60%,#0b1730)]">
                    {sidebar}
                </aside>

                {menuOpen && (
                    <div className="lg:hidden">
                        <button
                            type="button"
                            aria-label={t('admin.nav.close_menu')}
                            onClick={() => setMenuOpen(false)}
                            className="fixed inset-0 z-[60] animate-[rz-scrim_.18s_ease] bg-[rgba(8,14,28,.34)]"
                        />
                        <aside className="fixed inset-y-0 left-0 z-[61] flex w-[264px] max-w-[85vw] flex-col bg-[linear-gradient(190deg,#ffffff_0%,#f3f6fd_55%,#eef3fc_100%)] shadow-rz-lifted dark:bg-[linear-gradient(185deg,#0e1b34,#0a1428_60%,#0b1730)]">
                            {sidebar}
                        </aside>
                    </div>
                )}

                <div className="flex min-w-0 flex-1 flex-col lg:min-h-0">
                    <header className="sticky top-0 z-10 flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2.5 border-b border-[rgba(226,233,245,.75)] bg-[rgba(255,255,255,.72)] px-4 py-2.5 backdrop-blur-[10px] lg:h-[54px] lg:flex-nowrap lg:px-[22px] lg:py-0 dark:border-[rgba(255,255,255,.07)] dark:bg-[rgba(10,18,32,.85)]">
                        <div className="flex min-w-0 flex-1 items-center gap-2">
                            <button
                                type="button"
                                aria-label={t('admin.nav.open_menu')}
                                aria-expanded={menuOpen}
                                onClick={() => setMenuOpen(true)}
                                className="-ml-1 flex size-9 shrink-0 items-center justify-center rounded-[10px] text-rz-slate lg:hidden"
                            >
                                <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    aria-hidden
                                >
                                    <path
                                        d="M4 7h16M4 12h16M4 17h16"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </button>
                            {parent && (
                                <span
                                    data-testid="frame-parent"
                                    className="shrink-0 text-[13px] font-semibold text-rz-muted"
                                >
                                    {t(`admin.nav.${parent}`)}
                                    <span aria-hidden> ›</span>
                                </span>
                            )}
                            <h1 className="truncate text-[15px] font-bold tracking-[-.01em] text-rz-ink">
                                {title}
                            </h1>
                            <InfoTip
                                label={t('admin.section.about', { title })}
                            >
                                {t(`admin.section.${section}.subtitle`)}
                            </InfoTip>
                        </div>
                        {searchable && (
                            <form
                                role="search"
                                onSubmit={submitSearch}
                                className="order-3 flex w-full items-center gap-2 rounded-[10px] border border-rz-hairline bg-rz-surface px-3 py-2 lg:order-none lg:w-[280px]"
                            >
                                <svg
                                    width="15"
                                    height="15"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    aria-hidden
                                >
                                    <circle
                                        cx="11"
                                        cy="11"
                                        r="7"
                                        stroke="#8a94a8"
                                        strokeWidth="2"
                                    />
                                    <path
                                        d="m20 20-3-3"
                                        stroke="#8a94a8"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <input
                                    type="search"
                                    name="q"
                                    defaultValue={search}
                                    onChange={typing.onChange}
                                    aria-label={t('admin.search.label')}
                                    placeholder={t(
                                        `admin.section.${section}.search`,
                                    )}
                                    className="min-w-0 flex-1 border-none bg-transparent text-[13px] text-rz-ink outline-none placeholder:text-rz-muted"
                                />
                            </form>
                        )}
                        <button
                            type="button"
                            aria-label={t('admin.command.title')}
                            onClick={() => setFinding(true)}
                            className="flex size-9 shrink-0 items-center justify-center rounded-[10px] text-rz-slate lg:hidden"
                        >
                            <MagnifierIcon size={20} />
                        </button>
                        <div className="relative">
                            <button
                                type="button"
                                aria-label={t('admin.account.open', {
                                    name: viewer.name,
                                })}
                                aria-expanded={accountOpen}
                                onClick={() => setAccountOpen((open) => !open)}
                                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#1e3aff] text-[13px] font-semibold text-white dark:bg-[#3d57ff]"
                            >
                                {viewer.initials}
                            </button>
                            {accountOpen && (
                                <>
                                    <button
                                        type="button"
                                        tabIndex={-1}
                                        aria-label={t('admin.account.close')}
                                        onClick={() => setAccountOpen(false)}
                                        className="fixed inset-0 z-40 cursor-default"
                                    />
                                    <div className="absolute top-[46px] right-0 z-[41] w-[264px] overflow-hidden rounded-[18px] border border-[#edf1f8] bg-rz-surface shadow-[0_20px_48px_-16px_rgba(16,32,58,.32)] dark:border-rz-border">
                                        <div className="flex items-center gap-3 border-b border-[#eef1f7] px-[17px] py-4 dark:border-rz-divider">
                                            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#1e3aff] text-[15px] font-bold text-white dark:bg-[#3d57ff]">
                                                {viewer.initials}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="text-[14px] font-bold text-rz-ink">
                                                    {viewer.name}
                                                </div>
                                                <div className="truncate text-[11.5px] text-[#636e86] dark:text-rz-muted">
                                                    {viewer.email}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 px-[17px] py-2.5">
                                            <span className="size-[7px] rounded-full bg-[#1d9e75]" />
                                            <span className="text-[11.5px] font-semibold text-[#4f5d77] dark:text-rz-secondary">
                                                {t(`admin.role.${viewer.role}`)}
                                            </span>
                                            <span className="ml-auto rounded-md bg-[rgba(29,158,117,.12)] px-2 py-0.5 text-[10px] font-bold text-[#157357] dark:text-[#3fcda0]">
                                                {t(
                                                    `admin.role.access.${viewer.role}`,
                                                )}
                                            </span>
                                        </div>
                                        <div className="border-t border-[#eef1f7] p-1.5 dark:border-rz-divider">
                                            <Link
                                                href={logout()}
                                                as="button"
                                                className="flex w-full items-center gap-[11px] rounded-[10px] px-[11px] py-2.5 text-left text-[13px] font-semibold text-[#b3352a] hover:bg-[rgba(255,77,79,.07)] dark:text-[#ff6b6f]"
                                            >
                                                <svg
                                                    width="16"
                                                    height="16"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    aria-hidden
                                                >
                                                    <path
                                                        d="M15 4h3a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-3M10 8l-4 4 4 4M6 12h11"
                                                        stroke="currentColor"
                                                        strokeWidth="1.8"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                                {t('admin.account.sign_out')}
                                            </Link>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </header>

                    <div className="relative flex flex-col lg:min-h-0 lg:flex-1">
                        <main
                            id={MAIN_CONTENT_ID}
                            tabIndex={-1}
                            className="rz-scroll px-4 pt-5 pb-10 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:px-7 lg:pt-[26px] lg:pb-[34px]"
                        >
                            {related.length > 1 && (
                                <nav
                                    aria-label={t('admin.nav.related', {
                                        title: t(`admin.nav.${entry}`),
                                    })}
                                    className="mb-4 flex flex-wrap gap-2"
                                >
                                    {related.map(({ key, href }) => (
                                        <Link
                                            key={key}
                                            href={href}
                                            aria-current={
                                                key === section
                                                    ? 'page'
                                                    : undefined
                                            }
                                            className={cn(
                                                'rounded-[10px] border px-3 py-[7px] text-[12.5px] font-semibold',
                                                key === section
                                                    ? 'border-[#1e3aff] bg-[rgba(30,58,255,.08)] text-[#1e3aff] dark:border-[#8fa2ff] dark:text-white'
                                                    : 'border-rz-hairline bg-rz-surface text-rz-slate',
                                            )}
                                        >
                                            {t(`admin.nav.${key}`)}
                                        </Link>
                                    ))}
                                </nav>
                            )}
                            {children}
                        </main>
                        {overlay}
                    </div>
                </div>
            </div>
            {finding && (
                <CommandSearch
                    nav={nav}
                    viewer={viewer}
                    onClose={() => setFinding(false)}
                />
            )}
        </div>
    );
}
