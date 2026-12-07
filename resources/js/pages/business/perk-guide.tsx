import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { usePerkOffer } from '@/components/business/perk-step';
import { useTranslation } from '@/hooks/use-translation';
import { catalogFor, loadCatalog, translate } from '@/lib/i18n';
import type { Catalog, MessageCode } from '@/lib/i18n/types';
import type { PerkCounterProps } from '@/types/perks';

/** The guide is printed in English and Kinyarwanda together, whatever the owner's language (PRK-R04). */
const LANGUAGES = ['en', 'rw'] as const;

/**
 * The counter guide (BRS v4.1 PRK-R04): one printable page for staff, in English and
 * Kinyarwanda: the perk and its items, what the green screen looks like, "tap Discount applied
 * after giving the discount", and the owner's phone number for questions.
 */
export default function BusinessPerkGuide(props: PerkCounterProps) {
    const { t } = useTranslation();
    const offer = usePerkOffer();
    // The fetched catalog is held in state so the page re-renders with it: the React Compiler
    // memoises this render on props and state, so a module-level catalog swap alone is not seen.
    const [catalogs, setCatalogs] = useState<Record<string, Catalog>>(() => ({
        en: catalogFor('en'),
        rw: catalogFor('rw'),
    }));

    useEffect(() => {
        void loadCatalog('rw').then(() =>
            setCatalogs((current) => ({ ...current, rw: catalogFor('rw') })),
        );
    }, []);

    return (
        <main className="mx-auto max-w-[720px] bg-white px-6 py-6 text-[#111] print:p-0">
            <div className="mb-4 flex items-center justify-between print:hidden">
                <Link
                    href={props.links.counter}
                    className="text-[13px] font-semibold text-rz-accent"
                >
                    {t('perk.counter.back_counter')}
                </Link>
                <button
                    type="button"
                    onClick={() => window.print()}
                    className="rounded-xl bg-rz-accent-fill px-4 py-2 text-[13px] font-semibold text-white"
                >
                    {t('perk.counter.print')}
                </button>
            </div>
            <h1 className="text-2xl font-bold">{props.business_name}</h1>
            <ul className="mt-2 text-[15px]">
                {props.perks.map((perk) => (
                    <li key={`${perk.kind}-${perk.items.join()}`}>
                        <strong>{offer(perk)}</strong> ·{' '}
                        {perk.items.join(' · ')}
                    </li>
                ))}
            </ul>
            {LANGUAGES.map((language) => {
                const say = (
                    code: MessageCode,
                    values?: Record<string, string>,
                ) => translate(catalogs[language], language, code, values);

                return (
                    <section
                        key={language}
                        lang={language}
                        aria-label={say('perk.guide.heading')}
                        className="mt-5 border-t border-[#ccc] pt-4"
                    >
                        <h2 className="text-lg font-bold">
                            {say('perk.guide.heading')}
                        </h2>
                        <ol className="mt-2 list-decimal pl-5 text-[14px] leading-relaxed">
                            <li>{say('perk.guide.step1')}</li>
                            <li>{say('perk.guide.step2')}</li>
                            <li>{say('perk.guide.step3')}</li>
                            <li>{say('perk.guide.step4')}</li>
                        </ol>
                        <p className="mt-2 text-[14px]">
                            {props.phone === null
                                ? say('perk.guide.questions_none')
                                : say('perk.guide.questions', {
                                      phone: props.phone,
                                  })}
                        </p>
                    </section>
                );
            })}
        </main>
    );
}
