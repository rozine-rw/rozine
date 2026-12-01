import { Link } from '@inertiajs/react';
import { useId } from 'react';
import { CARD, Eyebrow } from '@/components/auditor/ui';
import { PROSE } from '@/components/legal/legal-document-body';
import { Icon } from '@/components/rozine/icon';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { RouteLink } from '@/types';
import type {
    EngagementDocument,
    EngagementDocumentKind,
} from '@/types/auditor';

export type TermsDocumentKind = EngagementDocumentKind;

/** The first 12 hex digits of a SHA-256, enough to tell two versions apart at a glance. */
export const shortHash = (sha256: string): string => sha256.slice(0, 12);

/** Reading styles for an engagement document's rendered Markdown, a step smaller than a page's. */
export const TERMS_PROSE = cn(
    PROSE,
    'text-[13px] leading-[1.6] [&_h1]:text-[18px] sm:[&_h1]:text-[20px] [&_h2]:mt-6 [&_h2]:text-[15px]',
);

/**
 * One retained engagement document, exactly as published: its title and complete original text,
 * rendered from the server's Markdown with raw HTML stripped, in a scrolling reader, with a link
 * that opens it in full on a page of its own. The legal text stays in its original language under
 * a translated page, so the browser is asked not to translate it.
 */
export function TermsDocument({
    kind,
    document,
    html,
    version,
    open,
}: {
    kind: TermsDocumentKind;
    document: EngagementDocument;
    html: string;
    version: string;
    open: RouteLink | null;
}) {
    const { t } = useTranslation();
    const titleId = useId();

    return (
        <section
            aria-labelledby={titleId}
            className={cn(CARD, 'mt-3.5 p-[15px] lg:p-[17px]')}
        >
            <Eyebrow>{t(`auditor.engagement.document.${kind}`)}</Eyebrow>
            <h2
                id={titleId}
                translate="no"
                className="mt-1 text-[16px] leading-[1.3] font-bold text-rz-ink"
            >
                {document.title}
            </h2>
            <p className="mt-1 text-[11.5px] text-rz-secondary">
                {t('auditor.engagement.document_meta', {
                    version,
                    hash: shortHash(document.sha256),
                })}
            </p>
            {open !== null && (
                <Link
                    href={open}
                    className="mt-2.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-rz-accent-app-text underline underline-offset-4"
                >
                    <Icon name="document" />
                    {t('auditor.engagement.open_document', {
                        title: t(`auditor.engagement.document.${kind}`),
                    })}
                </Link>
            )}
            <div
                translate="no"
                tabIndex={0}
                aria-label={document.title}
                data-testid={`terms-${kind}`}
                className={cn(
                    TERMS_PROSE,
                    'mt-3 max-h-[420px] overflow-y-auto border-t border-[#eef2f9] pt-3 break-words dark:border-rz-divider',
                )}
                // The wording is the server's own retained Markdown, rendered with raw HTML stripped.
                dangerouslySetInnerHTML={{ __html: html }}
            />
        </section>
    );
}
