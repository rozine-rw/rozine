import { Link } from '@inertiajs/react';
import { AuditorShell } from '@/components/auditor/auditor-shell';
import {
    TERMS_PROSE,
    shortHash,
} from '@/components/auditor/engagement/terms-document';
import { ColumnPad, TabColumns } from '@/components/auditor/tab-columns';
import { Eyebrow } from '@/components/auditor/ui';
import { Icon } from '@/components/rozine/icon';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { AuditorEngagementDocumentProps } from '@/types/auditor';

/**
 * One engagement document of the current release on a page of its own: the Master Services
 * Agreement or the Agreed Procedures in full, rendered from the server's retained Markdown with
 * raw HTML stripped, to read and print. Acceptance stays on the engagement page, one link back.
 */
export default function AuditorEngagementDocument(
    props: AuditorEngagementDocumentProps,
) {
    const { t } = useTranslation();
    const { document } = props;
    const back = (
        <Link
            href={props.links.engagement}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-rz-accent-app-text underline underline-offset-4"
        >
            {props.accepted
                ? t('auditor.engagement.back')
                : t('auditor.engagement.back_to_accept')}
        </Link>
    );

    return (
        <AuditorShell
            title={document.title}
            tab="profile"
            links={props.links}
            openJobs={props.open_jobs}
        >
            <TabColumns
                left={
                    <ColumnPad side="left" tab>
                        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
                            {back}
                            <button
                                type="button"
                                onClick={() => window.print()}
                                className="inline-flex items-center gap-1.5 rounded-full border border-rz-border px-3.5 py-1.5 text-[13px] font-semibold text-rz-ink"
                            >
                                <Icon name="document" />
                                {t('auditor.engagement.print')}
                            </button>
                        </div>
                        <div className="mt-4">
                            <Eyebrow>
                                {t(`auditor.engagement.document.${props.kind}`)}
                            </Eyebrow>
                        </div>
                        {props.synthetic && (
                            <p className="mt-2 text-[12.5px] font-semibold text-rz-ink">
                                {t('auditor.engagement.synthetic_title')}
                            </p>
                        )}
                        <article
                            translate="no"
                            aria-label={document.title}
                            data-testid={`document-${props.kind}`}
                            className={cn(TERMS_PROSE, 'mt-3 break-words')}
                            // The wording is the server's own retained Markdown, rendered with raw HTML stripped.
                            dangerouslySetInnerHTML={{ __html: document.html }}
                        />
                        <p className="mt-5 text-[11.5px] break-all text-rz-secondary">
                            {t('auditor.engagement.document_meta', {
                                version: props.version,
                                hash: shortHash(document.sha256),
                            })}
                        </p>
                        <div className="mt-4 pb-6 print:hidden">{back}</div>
                    </ColumnPad>
                }
                right={null}
            />
        </AuditorShell>
    );
}
