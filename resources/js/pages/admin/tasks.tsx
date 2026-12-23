import { Link } from '@inertiajs/react';
import { AdminFrame } from '@/components/admin/admin-frame';
import { SearchEmpty } from '@/components/admin/search-empty';
import {
    CAPTION,
    EmptyState,
    HeadCell,
    ROW_RULE,
    SegmentedChips,
    ShowMoreLink,
    TABLE_HEAD,
    TONE_TEXT,
    TableCard,
} from '@/components/admin/ui';
import { usePolicyValue } from '@/hooks/use-policy-value';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateTime } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type { AdminTasksProps, StaffTask } from '@/types/admin';

const GRID =
    'grid grid-cols-[minmax(0,2.2fr)_minmax(0,1.7fr)_minmax(0,1.1fr)_90px] gap-4 px-5';

/** Tasks that only named people can do; for any other, whoever holds the role may take it. */
const NAMED: readonly StaffTask['kind'][] = ['policy_change', 'staff_access'];

/** What the task is about: its subject, or the policy's name with its value now and the new one. */
function useTaskDetail(): (task: StaffTask) => string | null {
    const { t } = useTranslation();
    const value = usePolicyValue();

    return ({ id, policy, subject, count }) => {
        if (id.endsWith(':more')) {
            return t('admin.tasks.more', { count });
        }

        return policy === null
            ? subject
            : t('admin.tasks.policy', {
                  name: t(`admin.policy.${policy.key}`),
                  from: value(policy, policy.from),
                  to: value(policy, policy.to),
              });
    };
}

/** Who has to act: its owner, the people it waits on, or a warning that nobody can do it yet. */
function NeededFrom({ task }: { task: StaffTask }) {
    const { t } = useTranslation();
    const roles = task.roles.map((role) => t(`admin.role.${role}`)).join(', ');
    const names = task.people.join(', ');

    if (task.people.length === 0) {
        return (
            <>
                <span className={cn('font-bold', TONE_TEXT.red)}>
                    {t('admin.tasks.nobody')}
                </span>
                <span className="mt-0.5 block text-[11px] text-rz-muted">
                    {t('admin.tasks.nobody_hint', { roles })}
                </span>
            </>
        );
    }

    if (task.owner !== null) {
        return t('admin.tasks.assigned', { name: task.owner });
    }

    if (NAMED.includes(task.kind)) {
        return names;
    }

    return (
        <>
            {t('admin.tasks.any_of', { roles })}
            <span className="mt-0.5 block text-[11px] font-medium text-rz-muted">
                {names}
            </span>
        </>
    );
}

/** One task; opening it goes to the page that handles it. */
function Row({ task }: { task: StaffTask }) {
    const { t, locale } = useTranslation();
    const detail = useTaskDetail()(task);
    const title = t(`admin.tasks.kind.${task.kind}`);
    const when = task.due_at ?? task.opened_at;

    return (
        <div
            role="row"
            className={cn(
                GRID,
                ROW_RULE,
                'items-center py-3.5 text-[12.5px] font-semibold text-rz-ink',
            )}
        >
            <span role="cell">
                {/* A phone shows this column first, so the title opens the task too. */}
                {task.link === null ? (
                    title
                ) : (
                    <Link href={task.link} className="hover:underline">
                        {title}
                    </Link>
                )}
                {detail !== null && (
                    <span className="mt-0.5 block text-[11.5px] font-medium break-words text-rz-muted">
                        {detail}
                    </span>
                )}
            </span>
            <span role="cell" className="font-medium text-rz-body">
                <NeededFrom task={task} />
            </span>
            <span
                role="cell"
                className={cn(
                    'text-[12px] font-medium',
                    task.overdue
                        ? cn('font-bold', TONE_TEXT.red)
                        : 'text-rz-body',
                )}
            >
                {when === null
                    ? '—'
                    : t(
                          task.overdue
                              ? 'admin.tasks.overdue'
                              : task.due_at === null
                                ? 'admin.tasks.since'
                                : 'admin.tasks.due',
                          { time: formatDateTime(when, locale) },
                      )}
            </span>
            <span role="cell" className="flex justify-end">
                {task.link !== null && (
                    <Link
                        href={task.link}
                        aria-label={t('admin.tasks.open_named', {
                            task:
                                detail === null ? title : `${title}, ${detail}`,
                        })}
                        className={cn(
                            'shrink-0 rounded-lg px-3 py-1.5 text-[11.5px] font-semibold',
                            task.mine
                                ? 'bg-[#1e3aff] text-white'
                                : 'border border-rz-hairline bg-rz-surface text-rz-slate',
                        )}
                    >
                        {t('admin.tasks.open')}
                    </Link>
                )}
            </span>
        </div>
    );
}

/**
 * Tasks (`staff-tasks-v1`; Erastus, 23 Dec 2026): what is needed from the viewer, from each role and
 * from each staff member. Nothing is handled or stored here: every row is read live from the queue it
 * belongs to and opens the page that handles it, so it goes away once that work is done.
 */
export default function AdminTasks(props: AdminTasksProps) {
    const { t } = useTranslation();
    const everyone = props.scopes.find((scope) => scope.key === 'all');
    const mine = props.scopes.some(
        (scope) => scope.key === 'me' && scope.active,
    );

    return (
        <AdminFrame section="tasks" {...props}>
            <div className="mb-3.5 flex flex-col items-start gap-3">
                <SegmentedChips
                    label={t('admin.tasks.scope')}
                    chips={props.scopes.map((scope) => ({
                        ...scope,
                        label: t(`admin.tasks.scope.${scope.key}`),
                    }))}
                />
                <div className="flex max-w-full flex-wrap items-center gap-2">
                    <span className={cn('text-[12px] font-semibold', CAPTION)}>
                        {t('admin.tasks.by_role')}
                    </span>
                    <SegmentedChips
                        label={t('admin.tasks.by_role')}
                        chips={props.by_role.map((role) => ({
                            ...role,
                            label: t(`admin.role.${role.key}`),
                        }))}
                    />
                </div>
                <div className="flex max-w-full flex-wrap items-center gap-2">
                    <span className={cn('text-[12px] font-semibold', CAPTION)}>
                        {t('admin.tasks.by_person')}
                    </span>
                    <SegmentedChips
                        label={t('admin.tasks.by_person')}
                        chips={props.by_person.map((person) => ({
                            ...person,
                            label: person.name,
                        }))}
                    />
                </div>
                <p className={cn('text-[12px]', CAPTION)}>
                    {t('admin.tasks.visible')}
                </p>
            </div>
            {props.tasks.length === 0 && props.search !== '' && (
                <SearchEmpty section="tasks" term={props.search} />
            )}
            <TableCard
                label={t('admin.tasks.table')}
                minWidth="min-w-[760px]"
                empty={
                    props.tasks.length === 0 && props.search === '' ? (
                        <>
                            <EmptyState
                                title={t(
                                    mine
                                        ? 'admin.tasks.empty_me_title'
                                        : 'admin.tasks.empty_title',
                                )}
                                body={t(
                                    mine
                                        ? 'admin.tasks.empty_me_body'
                                        : 'admin.tasks.empty_body',
                                )}
                            />
                            {mine &&
                                everyone !== undefined &&
                                everyone.count > 0 && (
                                    <ShowMoreLink link={everyone.link}>
                                        {t('admin.tasks.see_all')}
                                    </ShowMoreLink>
                                )}
                        </>
                    ) : undefined
                }
                footer={
                    props.pagination.next !== null && (
                        <ShowMoreLink link={props.pagination.next}>
                            {t('admin.tasks.show_more')}
                        </ShowMoreLink>
                    )
                }
            >
                <div role="row" className={cn(GRID, TABLE_HEAD, 'py-[13px]')}>
                    <HeadCell>{t('admin.tasks.col.task')}</HeadCell>
                    <HeadCell>{t('admin.tasks.col.needed')}</HeadCell>
                    <HeadCell>{t('admin.tasks.col.when')}</HeadCell>
                    <HeadCell end>{t('admin.tasks.col.open')}</HeadCell>
                </div>
                {props.tasks.map((task) => (
                    <Row key={task.id} task={task} />
                ))}
            </TableCard>
        </AdminFrame>
    );
}
