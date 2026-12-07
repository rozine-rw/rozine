import { Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { usePerkOffer } from '@/components/business/perk-step';
import { useTranslation } from '@/hooks/use-translation';
import {
    fetchNearbyBusinesses,
    nearbyCandidates,
    nearbyOnHere,
    recordOpened,
    rememberNearby,
    REPORT_EVERY_MS,
    reportNearby,
    spokenDistance,
} from '@/lib/investor/nearby-alerts';
import { readPosition } from '@/lib/perk-scan';
import { formatDateTime } from '@/lib/rozine/format';
import { locations, near } from '@/routes/investor/nearby';
import type {
    NearbyAlert,
    NearbyAlertSettings,
    NearbyBusiness,
} from '@/types/nearby';

type Shown = { alert: NearbyAlert; distance: number };

/*
 * What the phone holds while alerts are on lives only in memory for this visit: the locations and
 * the last report. Switching alerts off forgets all of it at once (BRS v4.1 MAP-R04).
 */
let held: NearbyBusiness[] | null = null;
let watching: number | null = null;
let lastReport = { key: '', at: 0 };
const listeners = new Set<(shown: Shown) => void>();

/** Deletes the locations from this phone and stops watching. */
export function forgetNearby(): void {
    held = null;
    lastReport = { key: '', at: 0 };

    if (watching !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watching);
    }

    watching = null;
    rememberNearby(false);
}

async function onPosition(position: {
    latitude: number;
    longitude: number;
}): Promise<void> {
    const candidates = nearbyCandidates(held ?? [], position);

    if (candidates.length === 0) {
        return;
    }

    const ids = candidates.map((candidate) => candidate.business.id);
    const key = ids.join();

    if (
        key === lastReport.key &&
        Date.now() - lastReport.at < REPORT_EVERY_MS
    ) {
        return;
    }

    lastReport = { key, at: Date.now() };
    const alert = await reportNearby(near.url(), ids);

    if (alert === null) {
        return;
    }

    const distance =
        candidates.find(
            (candidate) => candidate.business.id === alert.business.id,
        )?.distance ?? 0;
    listeners.forEach((listener) => listener({ alert, distance }));
}

async function startWatching(): Promise<void> {
    if (watching !== null || !('geolocation' in navigator)) {
        return;
    }

    if (held === null) {
        const answer = await fetchNearbyBusinesses(locations.url());

        if (!answer.enabled) {
            forgetNearby();

            return;
        }

        held = answer.businesses;
    }

    if (held.length === 0 || watching !== null) {
        return;
    }

    watching = navigator.geolocation.watchPosition(
        ({ coords }) =>
            void onPosition({
                latitude: coords.latitude,
                longitude: coords.longitude,
            }),
        () => undefined,
        { maximumAge: 60_000, timeout: 30_000 },
    );
}

/**
 * Nearby alerts while the web app is open (BRS v4.1 MAP-R04): with alerts on, the phone watches
 * its own position against the businesses it holds and, near one, asks Rozine whether an alert may
 * be shown. The alert says how far the business is and, with a perk, how many uses are left;
 * tapping it opens the held card.
 */
export function NearbyAlertWatch() {
    const { t } = useTranslation();
    const offer = usePerkOffer();
    const [shown, setShown] = useState<Shown | null>(null);

    useEffect(() => {
        if (!nearbyOnHere()) {
            return;
        }

        listeners.add(setShown);
        void startWatching();

        return () => {
            listeners.delete(setShown);
        };
    }, []);

    if (shown === null) {
        return null;
    }

    const { alert, distance } = shown;
    const perk = alert.business.perk;

    return (
        <div
            role="status"
            className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+84px)] z-[70] flex justify-center px-4 lg:bottom-6"
        >
            <div className="w-full max-w-[420px] rounded-2xl border border-l-[3px] border-rz-border border-l-rz-accent-fill bg-rz-surface p-4 shadow-[0_14px_32px_-12px_rgba(20,45,95,.45)]">
                <p className="text-[13.5px] font-semibold text-rz-ink">
                    {t('investor.nearby.alert', {
                        distance: spokenDistance(distance),
                        name: alert.business.name,
                    })}
                </p>
                {perk !== null && (
                    <p className="mt-1 text-[12.5px] text-rz-secondary">
                        {t('investor.nearby.perk', {
                            offer: offer(perk),
                            count: perk.uses_left,
                        })}
                    </p>
                )}
                <div className="mt-3 flex gap-2">
                    <Link
                        href={alert.business.link.url}
                        onClick={() => {
                            recordOpened(alert.opened.url);
                            setShown(null);
                        }}
                        className="rounded-xl bg-rz-accent-fill px-4 py-2 text-[13px] font-semibold text-white"
                    >
                        {t('investor.nearby.open')}
                    </Link>
                    <button
                        type="button"
                        onClick={() => setShown(null)}
                        className="rounded-xl border border-rz-border px-4 py-2 text-[13px] font-semibold text-rz-ink"
                    >
                        {t('investor.nearby.dismiss')}
                    </button>
                </div>
            </div>
        </div>
    );
}

/**
 * Profile › Notifications (BRS v4.1 MAP-R04): "Tell me when I’m near a business I’ve invested in",
 * off by default. Switching it on asks this phone for location first; the consent is recorded with
 * its wording version. Switching it off withdraws consent and deletes the locations from the phone.
 */
export function NearbyAlertSettingsCard({
    nearby,
}: {
    nearby: NearbyAlertSettings;
}) {
    const { t, locale } = useTranslation();
    const [busy, setBusy] = useState(false);
    const [problem, setProblem] = useState<
        'denied' | 'unsupported' | 'failed' | null
    >(null);

    const save = (enabled: boolean) => {
        setBusy(true);
        router.put(
            nearby.save.url,
            { enabled },
            {
                preserveScroll: true,
                onSuccess: () => {
                    if (enabled) {
                        rememberNearby(true);
                        void startWatching();
                    } else {
                        forgetNearby();
                    }
                },
                onError: () => setProblem('failed'),
                onFinish: () => setBusy(false),
            },
        );
    };

    const change = async (enabled: boolean) => {
        setProblem(null);

        if (!enabled) {
            save(false);

            return;
        }

        setBusy(true);

        try {
            await readPosition();
        } catch (error) {
            setBusy(false);
            setProblem(
                error instanceof Error && error.message === 'unsupported'
                    ? 'unsupported'
                    : 'denied',
            );

            return;
        }

        save(true);
    };

    return (
        <section
            aria-labelledby="nearby-title"
            className="mt-4 space-y-3 rounded-2xl border border-rz-border bg-rz-surface p-4"
        >
            <label className="flex items-center justify-between gap-3">
                <span
                    id="nearby-title"
                    className="text-sm font-semibold text-rz-ink"
                >
                    {t('investor.nearby.settings.switch')}
                </span>
                <input
                    type="checkbox"
                    role="switch"
                    checked={nearby.enabled}
                    disabled={busy}
                    onChange={(event) => void change(event.target.checked)}
                    className="size-5 accent-rz-accent-fill"
                />
            </label>
            <p className="text-[12.5px] leading-[1.55] text-rz-secondary">
                {t('investor.nearby.settings.consent')}
            </p>
            <p className="text-[12.5px] leading-[1.55] text-rz-secondary">
                {t('investor.nearby.settings.limits')}
            </p>
            <p className="text-[12.5px] leading-[1.55] text-rz-secondary">
                {t('investor.nearby.settings.open_only')}
            </p>
            <p role="status" className="text-xs font-semibold text-rz-ink">
                {busy
                    ? t('investor.nearby.settings.saving')
                    : nearby.enabled && nearby.given_at !== null
                      ? t('investor.nearby.settings.on_since', {
                            date: formatDateTime(nearby.given_at, locale),
                        })
                      : t('investor.nearby.settings.off')}
            </p>
            {problem !== null && (
                <p role="alert" className="text-xs text-rz-danger-text">
                    {t(`investor.nearby.settings.${problem}`)}
                </p>
            )}
        </section>
    );
}
