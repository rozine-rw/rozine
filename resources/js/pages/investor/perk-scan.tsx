import { Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { usePerkOffer } from '@/components/business/perk-step';
import { useTranslation } from '@/hooks/use-translation';
import type { MessageCode } from '@/lib/i18n/types';
import { counterToken, readPosition, sendScan } from '@/lib/perk-scan';
import type { ScanAnswer } from '@/lib/perk-scan';
import { formatDateTime } from '@/lib/rozine/format';
import type { HeldPerk, PerkScanProps, PerkUseView } from '@/types/perks';

/** Each refusal in the Investor's words (PRK-R05). */
const REASONS: Record<string, MessageCode> = {
    PERK_CODE_UNKNOWN: 'perk.scan.refused.code',
    PERK_TOO_FAR: 'perk.scan.refused.far',
    PERK_NOT_HELD: 'perk.scan.refused.not_held',
    PERK_NO_USES_LEFT: 'perk.scan.refused.no_uses',
    PERK_PAUSED: 'perk.scan.refused.paused',
    PERK_BARRED: 'perk.scan.refused.barred',
    denied: 'perk.scan.refused.location',
    unavailable: 'perk.scan.refused.location',
    unsupported: 'perk.scan.refused.location',
    camera: 'perk.scan.refused.camera',
    not_ours: 'perk.scan.refused.not_ours',
};

/** The Investor's own redemption log (BRS v4.1 PRK-R06): each use, its status, and a claim while one can still be made. */
function UseLog({ log }: { log: PerkUseView[] }) {
    const { t, locale } = useTranslation();

    if (log.length === 0) {
        return null;
    }

    return (
        <section aria-labelledby="perk-log-title" className="mt-2">
            <h2
                id="perk-log-title"
                className="text-[13px] font-semibold text-rz-label uppercase"
            >
                {t('perk.log.title')}
            </h2>
            <ul className="mt-2 flex flex-col gap-1.5">
                {log.map((use) => (
                    <li
                        key={use.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-rz-border bg-rz-surface px-3.5 py-2.5"
                    >
                        <span className="min-w-0">
                            <span className="block truncate text-[13.5px] font-semibold text-rz-ink">
                                {use.business_name} · {use.site_label}
                            </span>
                            <span className="block text-[12px] text-rz-secondary">
                                {formatDateTime(use.scanned_at, locale)}
                            </span>
                        </span>
                        {use.claim !== null || use.status === 'open' ? (
                            <Link
                                href={{ url: use.url, method: 'get' }}
                                className="shrink-0 text-[12.5px] font-semibold text-rz-accent-text underline"
                            >
                                {t('perk.log.open')}
                            </Link>
                        ) : (
                            <span className="shrink-0 text-[12px] font-semibold text-rz-secondary">
                                {t(`perk.log.status.${use.status}`)}
                            </span>
                        )}
                    </li>
                ))}
            </ul>
        </section>
    );
}

function HeldList({ held }: { held: HeldPerk[] }) {
    const { t } = useTranslation();
    const offer = usePerkOffer();

    return (
        <ul className="flex flex-col gap-2">
            {held.map((entry) => (
                <li
                    key={entry.perk.id}
                    className="rounded-xl border border-rz-border bg-rz-surface px-3.5 py-3"
                >
                    <p className="text-[14px] font-semibold text-rz-ink">
                        {entry.business_name}
                    </p>
                    <p className="text-[13px] text-rz-ink">
                        {offer(entry.perk)} · {entry.perk.items.join(' · ')}
                    </p>
                    <p className="mt-0.5 text-[12px] text-rz-secondary">
                        {entry.paused
                            ? t('perk.scan.paused')
                            : t('perk.scan.left', {
                                  left: entry.uses_left,
                                  count: entry.perk.uses_per_month,
                              })}
                    </p>
                </li>
            ))}
        </ul>
    );
}

/**
 * "Use perk" (BRS v4.1 PRK-R05): the camera reads the counter code at the till, the phone's
 * position is read at that moment, and the scan becomes the use; the green screen opens next. A
 * code opened with the phone's own camera arrives filled in, so only the position is read.
 */
export default function InvestorPerkScan({
    notice,
    code,
    held,
    log,
    links,
}: PerkScanProps) {
    const { t } = useTranslation();
    const offer = usePerkOffer();
    const video = useRef<HTMLVideoElement>(null);
    const [scanning, setScanning] = useState(false);
    const [busy, setBusy] = useState(false);
    const [refusal, setRefusal] = useState<string | null>(null);
    const [choices, setChoices] = useState<{
        token: string;
        perks: HeldPerk['perk'][];
    } | null>(null);
    const requestId = useRef(crypto.randomUUID());

    const check = async (token: string, perkId: string | null = null) => {
        setBusy(true);
        setRefusal(null);

        try {
            const position = await readPosition();
            const answer: ScanAnswer = await sendScan(links.scan.url, {
                request_id: requestId.current,
                code: token,
                perk_id: perkId,
                ...position,
            });

            if (answer.kind === 'use') {
                router.visit(answer.url);

                return;
            }

            requestId.current = crypto.randomUUID();

            if (answer.kind === 'choose') {
                setChoices({ token, perks: answer.perks });
            } else {
                setRefusal(answer.reason);
            }
        } catch (error) {
            setRefusal(error instanceof Error ? error.message : 'unavailable');
        } finally {
            setBusy(false);
        }
    };

    useEffect(() => {
        if (!scanning || video.current === null) {
            return;
        }

        let stop = () => undefined as void;
        let live = true;
        void import('qr-scanner')
            .then(({ default: QrScanner }) => {
                if (!live || video.current === null) {
                    return;
                }

                const scanner = new QrScanner(
                    video.current,
                    (result) => {
                        const token = counterToken(result.data);
                        scanner.stop();
                        setScanning(false);

                        if (token === null) {
                            setRefusal('not_ours');
                        } else {
                            void check(token);
                        }
                    },
                    {
                        returnDetailedScanResult: true,
                        preferredCamera: 'environment',
                    },
                );
                stop = () => {
                    scanner.stop();
                    scanner.destroy();
                };

                return scanner.start();
            })
            .catch(() => {
                setScanning(false);
                setRefusal('camera');
            });

        return () => {
            live = false;
            stop();
        };
        // `check` reads only refs and props that do not change while the camera runs.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [scanning]);

    return (
        <main className="bg-rz-canvas mx-auto flex min-h-dvh max-w-[480px] flex-col gap-4 px-5 pt-[calc(env(safe-area-inset-top)+16px)] pb-8">
            <Link
                href={links.back}
                className="text-[13px] font-semibold text-rz-accent"
            >
                {t('perk.scan.back')}
            </Link>
            <h1 className="text-2xl font-semibold text-rz-ink">
                {t('perk.scan.title')}
            </h1>

            {held.length === 0 ? (
                <p className="text-[14px] text-rz-secondary">
                    {t('perk.scan.none')}
                </p>
            ) : (
                <HeldList held={held} />
            )}

            {scanning && (
                <video
                    ref={video}
                    aria-label={t('perk.scan.camera')}
                    className="aspect-square w-full rounded-2xl bg-black object-cover"
                    muted
                    playsInline
                />
            )}

            {choices !== null ? (
                <section aria-label={t('perk.scan.choose')}>
                    <p className="text-[14px] font-semibold text-rz-ink">
                        {t('perk.scan.choose')}
                    </p>
                    <div className="mt-2 flex flex-col gap-2">
                        {choices.perks.map((perk) => (
                            <button
                                key={perk.id}
                                type="button"
                                disabled={busy}
                                onClick={() => {
                                    const { token } = choices;
                                    setChoices(null);
                                    void check(token, perk.id);
                                }}
                                className="rounded-xl border border-rz-border bg-rz-surface px-3.5 py-3 text-left text-[13.5px] font-semibold text-rz-ink"
                            >
                                {offer(perk)} · {perk.items.join(' · ')}
                            </button>
                        ))}
                    </div>
                </section>
            ) : (
                held.length > 0 &&
                (code !== null ? (
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => void check(code)}
                        className="rounded-2xl bg-rz-accent-fill py-4 text-[16px] font-semibold text-white disabled:opacity-60"
                    >
                        {busy
                            ? t('perk.scan.checking')
                            : t('perk.scan.check_in')}
                    </button>
                ) : (
                    !scanning && (
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => setScanning(true)}
                            className="rounded-2xl bg-rz-accent-fill py-4 text-[16px] font-semibold text-white disabled:opacity-60"
                        >
                            {busy
                                ? t('perk.scan.checking')
                                : t('perk.scan.start')}
                        </button>
                    )
                ))
            )}

            {refusal !== null && (
                <p
                    role="alert"
                    className="rounded-xl bg-rz-warning-tint px-3.5 py-3 text-[13.5px] text-rz-warning-text"
                >
                    {t(REASONS[refusal] ?? 'perk.scan.refused.other')}
                </p>
            )}

            <UseLog log={log} />

            <p className="text-[12px] leading-snug text-rz-secondary">
                {notice}
            </p>
        </main>
    );
}
