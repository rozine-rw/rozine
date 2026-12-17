import { Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { FieldError } from '@/components/rozine/form';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { BusinessMapSetting, MapVisibility } from '@/types/business';

const CHOICES: MapVisibility[] = ['exact', 'district', 'hidden'];

/**
 * "Your business on the investor map" (BRS v4.1 MAP-R01). The Audit Partner pins each site on a
 * visit; the business chooses how much investors see: Exact pin, District only or Hidden. Nothing
 * is pre-selected, and the choice can change at any time. A saved choice says so under the button
 * until the owner picks another. Read-only without `business.profile.update`.
 */
export function MapVisibilityCard({
    map,
    className,
    withSites = true,
}: {
    map: Pick<BusinessMapSetting, 'visibility' | 'save'> &
        Partial<Pick<BusinessMapSetting, 'sites' | 'counter'>>;
    className?: string;
    /** False in the Listing Builder, which asks only for the choice. */
    withSites?: boolean;
}) {
    const { t } = useTranslation();
    const [saved, setSaved] = useState(false);
    const form = useForm<{ map_visibility: MapVisibility | '' }>({
        map_visibility: map.visibility ?? '',
    });
    const save = map.save;

    return (
        <form
            aria-labelledby="map-visibility-title"
            className={cn(
                'rounded-2xl border border-rz-border bg-rz-surface p-4',
                className,
            )}
            onSubmit={(event) => {
                event.preventDefault();

                if (save === null) {
                    return;
                }

                form.put(save.url, {
                    preserveScroll: true,
                    onSuccess: () => setSaved(true),
                });
            }}
        >
            <h2
                id="map-visibility-title"
                className="text-[15px] font-semibold text-rz-ink"
            >
                {t('business.map.title')}
            </h2>
            <p className="mt-1 text-[12.5px] leading-normal text-rz-secondary">
                {t('business.map.intro')}
            </p>
            {!withSites ? null : (map.sites ?? []).length === 0 ? (
                <p className="mt-3 text-[12.5px] text-rz-secondary">
                    {t('business.map.no_sites')}
                </p>
            ) : (
                <ul className="mt-3 flex flex-col gap-1.5">
                    {(map.sites ?? []).map((site) => (
                        <li
                            key={site.id}
                            className="text-[13px] leading-normal text-rz-ink"
                        >
                            <span className="font-semibold">{site.label}</span>
                            <span className="text-rz-secondary">
                                {' · '}
                                {site.street}, {site.district}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
            {withSites && map.counter && (
                <Link
                    href={map.counter}
                    className="mt-3 inline-block text-[13px] font-semibold text-rz-accent-text underline"
                >
                    {t('perk.counter.open')}
                </Link>
            )}
            <fieldset className="mt-4" disabled={save === null}>
                <legend className="mb-2 text-xs font-semibold text-rz-label uppercase">
                    {t('business.map.question')}
                </legend>
                <div className="flex flex-col gap-2">
                    {CHOICES.map((choice) => (
                        <label
                            key={choice}
                            className={cn(
                                'flex cursor-pointer gap-3 rounded-xl border px-3.5 py-3',
                                form.data.map_visibility === choice
                                    ? 'border-rz-accent-fill'
                                    : 'border-rz-border',
                            )}
                        >
                            <input
                                type="radio"
                                name="map_visibility"
                                value={choice}
                                checked={form.data.map_visibility === choice}
                                aria-invalid={
                                    form.errors.map_visibility !== undefined
                                }
                                aria-describedby={
                                    form.errors.map_visibility
                                        ? 'map-visibility-error'
                                        : undefined
                                }
                                onChange={() => {
                                    setSaved(false);
                                    form.setData('map_visibility', choice);
                                }}
                                className="mt-0.5"
                            />
                            <span>
                                <span className="block text-[13.5px] font-semibold text-rz-ink">
                                    {t(`business.map.choice.${choice}`)}
                                </span>
                                <span className="block text-[12px] leading-normal text-rz-secondary">
                                    {t(`business.map.choice.${choice}.hint`)}
                                </span>
                            </span>
                        </label>
                    ))}
                </div>
            </fieldset>
            <FieldError id="map-visibility-error">
                {form.errors.map_visibility}
            </FieldError>
            {save !== null && (
                <button
                    type="submit"
                    disabled={
                        form.processing ||
                        form.data.map_visibility === '' ||
                        form.data.map_visibility === map.visibility
                    }
                    className="mt-4 h-[46px] w-full rounded-xl bg-rz-accent-fill text-[14px] font-semibold text-white disabled:opacity-60"
                >
                    {form.processing
                        ? t('business.map.saving')
                        : t('business.map.save')}
                </button>
            )}
            <p
                role="status"
                className="mt-2 text-[12.5px] font-semibold text-rz-positive empty:hidden"
            >
                {saved ? t('business.map.saved') : null}
            </p>
            <p className="mt-3 text-[11.5px] leading-normal text-rz-secondary">
                {t('business.map.privacy')}
            </p>
        </form>
    );
}
