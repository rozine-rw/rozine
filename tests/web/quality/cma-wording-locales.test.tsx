import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';
import { monthlySummary } from '@/components/investor/monthly-updates';
import { LegalConsentFields } from '@/components/legal/legal-consent-fields';
import { useTranslation } from '@/hooks/use-translation';
import { catalogFor } from '@/lib/i18n';
import { I18nContext } from '@/lib/i18n/context';
import type { MonthlyUpdate } from '@/types/investor';
import type { LegalDocumentLink } from '@/types/legal';

const fr = { locale: 'fr' as const, catalog: catalogFor('fr') };
const rw = { locale: 'rw' as const, catalog: catalogFor('rw') };

function Summary({
    update,
}: {
    update: Pick<MonthlyUpdate, 'summary' | 'summary_code'>;
}) {
    const { t } = useTranslation();

    return <p>{monthlySummary(t, update)}</p>;
}

/** CMA wording reaches French and Kinyarwanda readers in their language (QA #1147). */
describe('CMA wording in French and Kinyarwanda', () => {
    it('names each legal document in the reader’s language on the consent gate', () => {
        const documents = (['terms', 'privacy', 'disclaimers'] as const).map(
            (key) =>
                ({
                    key,
                    title: 'Terms and Conditions',
                    url: `/${key}`,
                    sha256: 'a'.repeat(64),
                }) as unknown as LegalDocumentLink,
        );

        render(
            <I18nContext value={fr}>
                <LegalConsentFields documents={documents} errors={{}} />
            </I18nContext>,
        );

        expect(
            screen.getByRole('link', { name: 'Conditions générales' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Politique de confidentialité' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Avertissements' }),
        ).toBeInTheDocument();
        expect(
            screen.queryByText('Terms and Conditions'),
        ).not.toBeInTheDocument();
    });

    it('words a monthly report’s verdict from its code, keeping the English summary only without one', () => {
        const { rerender } = render(
            <I18nContext value={rw}>
                <Summary
                    update={{
                        summary: 'Verified · figures match the statements',
                        summary_code: 'verified',
                    }}
                />
            </I18nContext>,
        );

        expect(
            screen.getByText('Byagenzuwe · imibare ihuye n’inyandiko za banki'),
        ).toBeInTheDocument();

        rerender(
            <I18nContext value={fr}>
                <Summary
                    update={{ summary: 'Older summary', summary_code: null }}
                />
            </I18nContext>,
        );

        expect(screen.getByText('Older summary')).toBeInTheDocument();
    });
});
