import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { formatTimestamp } from '@/components/admin/format';
import { ReasonStage } from '@/components/admin/reason-stage';
import type { PolicyGroup } from '@/components/admin/section-designs';
import {
    CardTitle,
    Chip,
    EXPLAIN,
    Panel,
    ROW_RULE,
} from '@/components/admin/ui';
import { useTranslation } from '@/hooks/use-translation';
import { formatCount } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type {
    PolicyChange,
    PolicyChangeBoard,
    PolicyOption,
    PolicySetting,
    PolicySettingKey,
    StaffViewer,
} from '@/types/admin';

type Stage =
    | { kind: 'propose'; setting: PolicySetting; value: number }
    | {
          kind: 'approve' | 'reject';
          setting: PolicySetting;
          change: PolicyChange;
      };

const FIELD =
    'h-[38px] w-[150px] rounded-[10px] border border-rz-hairline bg-[#f7f9fd] px-3 text-[13px] text-rz-ink outline-none focus:border-rz-focus-border focus:shadow-[0_0_0_3.5px_var(--rz-focus-ring)] dark:bg-rz-field';

const BUTTON =
    'h-[34px] rounded-[10px] px-3.5 text-[12.5px] font-bold disabled:cursor-not-allowed disabled:opacity-50';

/**
 * The policies that change only once both founders approve (Erastus, 26 Nov 2026; every number the
 * engine enforces since 14 Dec 2026). Staff who may propose enter a new value and a reason; each
 * founder then approves or refuses it separately, and the value in force changes only after the last
 * approval. Each value says what a change affects and what keeps its old value (14 Dec 2026). Given
 * `groups` (the Policies page's tables), the values are listed under the same group headings. The
 * server rechecks every permission, range and decision.
 */
export function PolicyChanges({
    board,
    viewer,
    groups = [],
}: {
    board: PolicyChangeBoard;
    viewer: StaffViewer;
    groups?: readonly PolicyGroup[];
}) {
    const { t } = useTranslation();
    const { errors } = usePage<{ errors: Record<string, string> }>().props;
    const [stage, setStage] = useState<Stage | null>(null);
    const [editing, setEditing] = useState<string | null>(null);
    const [draft, setDraft] = useState('');
    const [requestId, setRequestId] = useState(() => crypto.randomUUID());

    type Shown = Pick<PolicySetting, 'unit'> &
        Partial<Pick<PolicySetting, 'key' | 'options' | 'zero'>>;
    const value = (setting: Shown, amount: number) => {
        if (setting.unit === 'choice') {
            return t(
                `admin.policy.option.${setting.key}.${setting.options?.[amount]}` as `admin.policy.option.${PolicyOption}`,
            );
        }

        if (amount === 0 && setting.zero) {
            return t(`admin.policy.term.${setting.zero}`);
        }

        switch (setting.unit) {
            case 'percent':
                return `${formatCount(amount)}%`;
            case 'rwf':
                return `RWF ${formatCount(amount)}`;
            case 'count':
                return formatCount(amount);
            case 'ratio':
                return `${(amount / 100).toFixed(2)}×`;
            case 'bps':
                return `${Number((amount / 100).toFixed(2))}%`;
            case 'day':
                return t('admin.policy_changes.day', { day: amount });
            default:
                return t(`admin.policy_changes.unit.${setting.unit}`, {
                    count: amount,
                });
        }
    };
    const unitOf = (key: PolicySettingKey) =>
        board.settings.find((setting) => setting.key === key) ?? {
            unit: 'percent' as const,
        };
    /* Each group's settings under its heading; a setting in no listed group comes last, unheaded. */
    const listed: readonly string[] = groups;
    const sections = [
        ...groups.map((group) => ({
            group: group as PolicyGroup | null,
            settings: board.settings.filter((setting) => setting.tab === group),
        })),
        {
            group: null,
            settings: board.settings.filter(
                (setting) => !listed.includes(setting.tab),
            ),
        },
    ].filter((section) => section.settings.length > 0);
    /**
     * A coverage ratio or a fee rate is typed as it reads (1.50, 2.5) and kept in hundredths (150, 250
     * basis points).
     */
    const hundredths = (setting: Pick<PolicySetting, 'unit'>) =>
        setting.unit === 'ratio' || setting.unit === 'bps';
    const shown = (setting: PolicySetting, amount: number) =>
        setting.unit === 'ratio'
            ? (amount / 100).toFixed(2)
            : setting.unit === 'bps'
              ? String(Number((amount / 100).toFixed(2)))
              : String(amount);
    const parse = (setting: PolicySetting) => {
        const typed = draft.replace(/[\s,%]/g, '');

        return hundredths(setting)
            ? Math.round(Number(typed) * 100)
            : Number(typed);
    };
    const affects = (setting: PolicySetting) =>
        t(`admin.policy.affects.${setting.key}`, {
            count: formatCount(setting.impact ?? 0),
        });
    const open = (next: Stage) => {
        setRequestId(crypto.randomUUID());
        setStage(next);
        setEditing(null);
    };
    const valid = (setting: PolicySetting) => {
        const parsed = parse(setting);

        return (
            draft.trim() !== '' &&
            Number.isInteger(parsed) &&
            parsed >= setting.min &&
            parsed <= setting.max &&
            parsed % setting.step === 0 &&
            parsed !== setting.value
        );
    };
    const stageProposal = (event: FormEvent, setting: PolicySetting) => {
        event.preventDefault();

        if (valid(setting)) {
            open({ kind: 'propose', setting, value: parse(setting) });
        }
    };
    const pageError = errors.form ?? errors.value ?? errors.key;

    return (
        <Panel label={t('admin.policy_changes.title')} className="mb-4">
            <CardTitle>{t('admin.policy_changes.title')}</CardTitle>
            <p className={cn('mt-1 max-w-[720px] text-[12.5px]', EXPLAIN)}>
                {t('admin.policy_changes.intro', {
                    count: board.approvals_needed,
                })}
            </p>
            {pageError && (
                <p
                    role="alert"
                    className="mt-3 rounded-[11px] bg-[rgba(229,72,77,.1)] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#c2292e] dark:text-rz-danger-text"
                >
                    {pageError}
                </p>
            )}
            {sections.map((section) => (
                <div key={section.group ?? 'other'} className="mt-3">
                    {section.group !== null && (
                        <h3 className="text-[12px] font-bold tracking-[.05em] text-rz-muted uppercase">
                            {t(`admin.design.policies.tab.${section.group}`)}
                        </h3>
                    )}
                    <ul className="mt-1">
                        {section.settings.map((setting) => {
                            const pending = setting.pending;
                            const approvals =
                                pending?.decisions.filter(
                                    (decision) =>
                                        decision.decision === 'approve',
                                ) ?? [];

                            return (
                                <li
                                    key={setting.key}
                                    className={cn(
                                        'flex flex-wrap items-start justify-between gap-3 py-3 last:border-b-0',
                                        ROW_RULE,
                                    )}
                                >
                                    <div className="min-w-[220px] flex-1">
                                        <div className="text-[13px] font-semibold text-rz-ink">
                                            {t(`admin.policy.${setting.key}`)}
                                        </div>
                                        <div
                                            className={cn(
                                                'mt-0.5 text-[12px]',
                                                EXPLAIN,
                                            )}
                                        >
                                            {t(
                                                `admin.policy.hint.${setting.key}`,
                                            )}
                                        </div>
                                        <div
                                            className={cn(
                                                'mt-0.5 text-[12px]',
                                                EXPLAIN,
                                            )}
                                        >
                                            {affects(setting)}
                                        </div>
                                        {pending && (
                                            <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px] text-rz-ink">
                                                <Chip tone="amber">
                                                    {t(
                                                        'admin.policy_changes.waiting',
                                                        {
                                                            done: approvals.length,
                                                            count: board.approvals_needed,
                                                        },
                                                    )}
                                                </Chip>
                                                <span>
                                                    {t(
                                                        'admin.policy_changes.proposed',
                                                        {
                                                            from: value(
                                                                setting,
                                                                pending.from_value,
                                                            ),
                                                            to: value(
                                                                setting,
                                                                pending.to_value,
                                                            ),
                                                            name: pending.proposed_by,
                                                        },
                                                    )}
                                                </span>
                                                {approvals.map((decision) => (
                                                    <span
                                                        key={decision.by}
                                                        className="text-rz-muted"
                                                    >
                                                        {t(
                                                            'admin.policy_changes.approved_by',
                                                            {
                                                                name: decision.by,
                                                            },
                                                        )}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-[15px] font-bold text-rz-ink tabular-nums">
                                            {value(setting, setting.value)}
                                        </span>
                                        {pending?.approve && (
                                            <button
                                                type="button"
                                                className={cn(
                                                    BUTTON,
                                                    'bg-[#1d9e75] text-white',
                                                )}
                                                onClick={() =>
                                                    open({
                                                        kind: 'approve',
                                                        setting,
                                                        change: pending,
                                                    })
                                                }
                                            >
                                                {t(
                                                    'admin.policy_changes.approve',
                                                )}
                                            </button>
                                        )}
                                        {pending?.reject && (
                                            <button
                                                type="button"
                                                className={cn(
                                                    BUTTON,
                                                    'border border-rz-hairline bg-rz-surface text-[#c2292e] dark:text-rz-danger-text',
                                                )}
                                                onClick={() =>
                                                    open({
                                                        kind: 'reject',
                                                        setting,
                                                        change: pending,
                                                    })
                                                }
                                            >
                                                {t(
                                                    'admin.policy_changes.reject',
                                                )}
                                            </button>
                                        )}
                                        {pending?.viewer_decided && (
                                            <span className="text-[12px] text-rz-muted">
                                                {t(
                                                    'admin.policy_changes.you_decided',
                                                )}
                                            </span>
                                        )}
                                        {board.propose && !pending && (
                                            <button
                                                type="button"
                                                className={cn(
                                                    BUTTON,
                                                    'border border-rz-hairline bg-rz-surface text-rz-ink',
                                                )}
                                                onClick={() => {
                                                    setStage(null);
                                                    setDraft(
                                                        shown(
                                                            setting,
                                                            setting.value,
                                                        ),
                                                    );
                                                    setEditing(setting.key);
                                                }}
                                            >
                                                {t(
                                                    'admin.policy_changes.change',
                                                )}
                                            </button>
                                        )}
                                    </div>
                                    {editing === setting.key && (
                                        <form
                                            onSubmit={(event) =>
                                                stageProposal(event, setting)
                                            }
                                            aria-label={t(
                                                'admin.policy_changes.new_value',
                                                {
                                                    name: t(
                                                        `admin.policy.${setting.key}`,
                                                    ),
                                                },
                                            )}
                                            className="flex w-full flex-wrap items-center gap-2"
                                        >
                                            <label
                                                htmlFor={`policy-${setting.key}`}
                                                className="text-[12px] text-rz-muted"
                                            >
                                                {t(
                                                    'admin.policy_changes.range',
                                                    {
                                                        min: value(
                                                            setting,
                                                            setting.min,
                                                        ),
                                                        max: value(
                                                            setting,
                                                            setting.max,
                                                        ),
                                                    },
                                                )}
                                                {setting.step > 1 &&
                                                    ` · ${t('admin.policy_changes.step', { step: formatCount(setting.step) })}`}
                                            </label>
                                            {setting.options ? (
                                                <select
                                                    id={`policy-${setting.key}`}
                                                    value={draft}
                                                    onChange={(event) =>
                                                        setDraft(
                                                            event.target.value,
                                                        )
                                                    }
                                                    className={cn(
                                                        FIELD,
                                                        'w-[200px]',
                                                    )}
                                                >
                                                    {setting.options.map(
                                                        (option, index) => (
                                                            <option
                                                                key={option}
                                                                value={String(
                                                                    index,
                                                                )}
                                                            >
                                                                {value(
                                                                    setting,
                                                                    index,
                                                                )}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            ) : (
                                                <input
                                                    id={`policy-${setting.key}`}
                                                    inputMode={
                                                        hundredths(setting)
                                                            ? 'decimal'
                                                            : 'numeric'
                                                    }
                                                    value={draft}
                                                    onChange={(event) =>
                                                        setDraft(
                                                            event.target.value,
                                                        )
                                                    }
                                                    className={FIELD}
                                                />
                                            )}
                                            <button
                                                type="submit"
                                                disabled={!valid(setting)}
                                                className={cn(
                                                    BUTTON,
                                                    'bg-rz-accent-fill text-white',
                                                )}
                                            >
                                                {t('admin.policy_changes.next')}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setEditing(null)}
                                                className={cn(
                                                    BUTTON,
                                                    'text-rz-muted',
                                                )}
                                            >
                                                {t(
                                                    'admin.policy_changes.cancel',
                                                )}
                                            </button>
                                        </form>
                                    )}
                                    {stage?.setting.key === setting.key && (
                                        <div className="w-full">
                                            <ReasonStage
                                                key={requestId}
                                                title={t(
                                                    `admin.policy_changes.stage.${stage.kind}.title`,
                                                    {
                                                        name: t(
                                                            `admin.policy.${setting.key}`,
                                                        ),
                                                        from: value(
                                                            setting,
                                                            stage.kind ===
                                                                'propose'
                                                                ? setting.value
                                                                : stage.change
                                                                      .from_value,
                                                        ),
                                                        to: value(
                                                            setting,
                                                            stage.kind ===
                                                                'propose'
                                                                ? stage.value
                                                                : stage.change
                                                                      .to_value,
                                                        ),
                                                    },
                                                )}
                                                body={`${t(
                                                    stage.kind === 'propose' &&
                                                        board.can_approve
                                                        ? 'admin.policy_changes.stage.propose.body_founder'
                                                        : `admin.policy_changes.stage.${stage.kind}.body`,
                                                )} ${affects(setting)}`}
                                                cta={t(
                                                    `admin.policy_changes.stage.${stage.kind}.cta`,
                                                )}
                                                placeholder={t(
                                                    `admin.policy_changes.stage.${stage.kind}.placeholder`,
                                                )}
                                                tone={
                                                    stage.kind === 'reject'
                                                        ? 'red'
                                                        : stage.kind ===
                                                            'approve'
                                                          ? 'green'
                                                          : 'blue'
                                                }
                                                action={
                                                    stage.kind === 'propose'
                                                        ? board.propose!
                                                        : stage.kind ===
                                                            'approve'
                                                          ? stage.change
                                                                .approve!
                                                          : stage.change.reject!
                                                }
                                                viewer={viewer}
                                                onCancel={() => setStage(null)}
                                                payload={
                                                    stage.kind === 'propose'
                                                        ? {
                                                              request_id:
                                                                  requestId,
                                                              key: setting.key,
                                                              value: String(
                                                                  stage.value,
                                                              ),
                                                          }
                                                        : {
                                                              request_id:
                                                                  requestId,
                                                          }
                                                }
                                            />
                                        </div>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ))}
            {board.history.length > 0 && (
                <section
                    aria-label={t('admin.policy_changes.history')}
                    className="mt-4"
                >
                    <h3 className="text-[12px] font-bold tracking-[.05em] text-rz-muted uppercase">
                        {t('admin.policy_changes.history')}
                    </h3>
                    <ul className="mt-2 flex flex-col gap-1.5">
                        {board.history.map((change) => (
                            <li
                                key={change.id}
                                className="flex flex-wrap items-center gap-2 text-[12.5px] text-rz-ink"
                            >
                                <Chip
                                    tone={
                                        change.status === 'applied'
                                            ? 'green'
                                            : 'red'
                                    }
                                >
                                    {t(
                                        `admin.policy_changes.status.${change.status}`,
                                    )}
                                </Chip>
                                <span>
                                    {t('admin.policy_changes.history_row', {
                                        name: t(`admin.policy.${change.key}`),
                                        from: value(
                                            unitOf(change.key),
                                            change.from_value,
                                        ),
                                        to: value(
                                            unitOf(change.key),
                                            change.to_value,
                                        ),
                                        by: change.decisions
                                            .map((decision) => decision.by)
                                            .join(', '),
                                    })}
                                </span>
                                {change.decided_at && (
                                    <span className="text-rz-muted">
                                        {formatTimestamp(change.decided_at)}
                                    </span>
                                )}
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </Panel>
    );
}
