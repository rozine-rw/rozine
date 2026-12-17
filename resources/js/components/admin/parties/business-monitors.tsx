import { useTranslation } from '@/hooks/use-translation';
import { formatDate, formatDateTime } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type { BusinessMonitors as Monitors } from '@/types/admin';

const GOOD = 'text-[#157357] dark:text-[#4fd1a5]';
const WAIT = 'text-[#9e5a1c] dark:text-[#f0a060]';
const ROW = 'flex items-start justify-between gap-3 text-[12.5px]';

/**
 * The read-only APP-D01 monitors in a Business's staff view (#821), so staff can answer "why isn't
 * my raise live?": the prospectus gates (PRO-R03) with the fix for each that fails, each open raise
 * with the end of its 30-day clock and any pause (OD-30), and the automatic wait before the next
 * raise (REP-R03, REP-R06). Nothing here changes anything.
 */
export function BusinessMonitors({
    monitors,
    section,
}: {
    monitors: Monitors;
    section: string;
}) {
    const { t, locale } = useTranslation();
    const { prospectus, raise, repeat } = monitors;
    const gates = prospectus?.gates ?? [];
    const passed = gates.filter((gate) => gate.passed).length;

    return (
        <section
            aria-label={t('admin.parties.monitors.title')}
            className="mb-5 border-t border-[#e3e9f3] pt-[18px] dark:border-rz-border"
        >
            <h3 className={cn(section, 'mb-2.5')}>
                {t('admin.parties.monitors.title')}
            </h3>

            <h4 className="mb-1.5 text-[12px] font-bold text-rz-ink">
                {t('admin.parties.monitors.prospectus')}
            </h4>
            {prospectus === null ? (
                <p className="mb-3 text-[12.5px] text-rz-muted">
                    {t('admin.parties.monitors.prospectus_none')}
                </p>
            ) : prospectus.unavailable !== null ? (
                <p className="mb-3 text-[12.5px] text-rz-muted">
                    {t(
                        prospectus.unavailable === 'QUOTE_STALE'
                            ? 'admin.parties.monitors.prospectus_quote_stale'
                            : 'admin.parties.monitors.prospectus_unavailable',
                        { title: prospectus.title },
                    )}
                </p>
            ) : (
                <div className="mb-3">
                    <p className="mb-1.5 text-[12.5px] text-rz-body">
                        {t(
                            prospectus.signed
                                ? 'admin.parties.monitors.prospectus_signed'
                                : 'admin.parties.monitors.prospectus_gates',
                            {
                                title: prospectus.title,
                                version: prospectus.version,
                                passed,
                                total: gates.length,
                            },
                        )}
                    </p>
                    <ul className="flex flex-col gap-1">
                        {gates.map((gate) => (
                            <li key={gate.id} className={ROW}>
                                <span className="min-w-0 text-rz-ink">
                                    <span className="font-semibold">
                                        {gate.id}
                                    </span>{' '}
                                    {gate.passed
                                        ? t(
                                              'admin.parties.monitors.gate_passed',
                                          )
                                        : gate.fix}
                                </span>
                                <span
                                    className={cn(
                                        'shrink-0 font-semibold',
                                        gate.passed ? GOOD : WAIT,
                                    )}
                                >
                                    {t(
                                        gate.passed
                                            ? 'admin.parties.monitors.pass'
                                            : 'admin.parties.monitors.fail',
                                    )}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <h4 className="mb-1.5 text-[12px] font-bold text-rz-ink">
                {t('admin.parties.monitors.raise')}
            </h4>
            <ul className="mb-3 flex flex-col gap-1">
                {raise.open.map((note) => (
                    <li key={note.campaign_id} className={ROW}>
                        <span className="min-w-0 text-rz-ink">
                            {note.title}
                        </span>
                        <span
                            className={cn(
                                'shrink-0 text-right font-semibold',
                                raise.business_paused ? WAIT : GOOD,
                            )}
                        >
                            {t(
                                raise.business_paused
                                    ? 'admin.parties.monitors.raise_paused'
                                    : 'admin.parties.monitors.raise_open',
                            )}
                            <span className="block text-[11.5px] font-normal text-rz-muted">
                                {t('admin.parties.monitors.closes', {
                                    time: formatDateTime(
                                        note.closes_at,
                                        locale,
                                    ),
                                })}
                            </span>
                        </span>
                    </li>
                ))}
                {raise.open.length === 0 && (
                    <li className="text-[12.5px] text-rz-muted">
                        {t('admin.parties.monitors.raise_none')}
                    </li>
                )}
                {raise.new_raise_refusal !== null && (
                    <li className={cn('text-[12.5px] font-semibold', WAIT)}>
                        {t(
                            `admin.parties.monitors.refusal.${raise.new_raise_refusal}`,
                        )}
                    </li>
                )}
            </ul>

            <h4 className="mb-1.5 text-[12px] font-bold text-rz-ink">
                {t('admin.parties.monitors.repeat')}
            </h4>
            <p
                className={cn(
                    'text-[12.5px] font-semibold',
                    repeat === null ? GOOD : WAIT,
                )}
            >
                {repeat === null
                    ? t('admin.parties.monitors.repeat_none')
                    : repeat.until === null
                      ? t(
                            repeat.late
                                ? 'admin.parties.monitors.wait_open_ended'
                                : 'admin.parties.monitors.wait_until_repaid',
                        )
                      : t(`admin.parties.monitors.wait.${repeat.reason}`, {
                            date: formatDate(repeat.until, locale),
                        })}
            </p>
        </section>
    );
}
