import { useEffect, useState } from 'react';
import { useModalDialog } from '@/hooks/use-modal-dialog';
import { useTranslation } from '@/hooks/use-translation';
import type { RouteLink } from '@/types/routing';

type ViewerProps = {
    title: string;
    open: RouteLink;
    format: 'pdf' | 'csv';
    onClose: () => void;
};

type Loaded =
    | { state: 'loading' }
    | { state: 'pdf'; url: string }
    | { state: 'text'; text: string }
    | { state: 'failed' };

/**
 * Splits CSV text into rows of cells: commas separate cells, double quotes wrap a cell that holds
 * commas or line breaks, and a doubled quote inside one is a literal quote.
 */
export function parseCsv(text: string): string[][] {
    const rows: string[][] = [];
    let row: string[] = [];
    let cell = '';
    let quoted = false;

    for (let index = 0; index < text.length; index++) {
        const char = text[index];

        if (quoted) {
            if (char === '"' && text[index + 1] === '"') {
                cell += '"';
                index++;
            } else if (char === '"') {
                quoted = false;
            } else {
                cell += char;
            }
        } else if (char === '"') {
            quoted = true;
        } else if (char === ',') {
            row.push(cell);
            cell = '';
        } else if (char === '\n' || char === '\r') {
            if (char === '\r' && text[index + 1] === '\n') {
                index++;
            }

            row.push(cell);
            rows.push(row);
            row = [];
            cell = '';
        } else {
            cell += char;
        }
    }

    if (cell !== '' || row.length > 0) {
        row.push(cell);
        rows.push(row);
    }

    return rows;
}

/** A CSV statement as a table, its first row the header, so it can be checked against paper ledgers. */
function CsvTable({ text }: { text: string }) {
    const [header = [], ...body] = parseCsv(text);

    return (
        <div className="h-[78svh] overflow-auto sm:h-full sm:min-h-[70svh]">
            <table className="w-full border-collapse text-[11.5px] leading-[1.4] text-rz-ink">
                <thead className="sticky top-0 bg-rz-surface">
                    <tr>
                        {header.map((cell, index) => (
                            <th
                                key={index}
                                scope="col"
                                className="border-b border-rz-border px-2.5 py-2 text-left font-bold whitespace-nowrap"
                            >
                                {cell}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {body.map((row, rowIndex) => (
                        <tr
                            key={rowIndex}
                            className="odd:bg-rz-surface even:bg-rz-page"
                        >
                            {row.map((cell, index) => (
                                <td
                                    key={index}
                                    className={
                                        /^-?[\d,.]+$/.test(cell.trim())
                                            ? 'px-2.5 py-1.5 text-right whitespace-nowrap tabular-nums'
                                            : 'px-2.5 py-1.5 whitespace-nowrap'
                                    }
                                >
                                    {cell}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

/**
 * Opens a statement the business submitted inside the app. The original is read from its own
 * route (private, never cached) and shown from memory: a PDF in the browser's viewer, a CSV as
 * a table. A download link stays available for a device that cannot show PDFs inline.
 */
export function DocumentViewer({ title, open, format, onClose }: ViewerProps) {
    const { t } = useTranslation();
    const dialog = useModalDialog<HTMLDivElement>(onClose);
    const [loaded, setLoaded] = useState<Loaded>({ state: 'loading' });

    useEffect(() => {
        let objectUrl: string | null = null;
        let cancelled = false;

        fetch(open.url, { credentials: 'same-origin' })
            .then(async (response) => {
                if (!response.ok) {
                    throw new Error(String(response.status));
                }

                const blob = await response.blob();

                if (cancelled) {
                    return;
                }

                if (format === 'pdf') {
                    objectUrl = URL.createObjectURL(
                        new Blob([blob], { type: 'application/pdf' }),
                    );
                    setLoaded({ state: 'pdf', url: objectUrl });
                } else {
                    setLoaded({ state: 'text', text: await blob.text() });
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setLoaded({ state: 'failed' });
                }
            });

        return () => {
            cancelled = true;

            if (objectUrl !== null) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [open.url, format]);

    return (
        <div className="fixed inset-0 z-[80] flex items-stretch justify-center bg-[rgba(8,14,28,.6)] sm:p-6">
            <div
                ref={dialog}
                role="dialog"
                aria-modal="true"
                aria-label={title}
                tabIndex={-1}
                className="flex w-full max-w-[920px] flex-col overflow-hidden bg-rz-surface sm:rounded-2xl"
            >
                <div className="flex items-center justify-between gap-3 border-b border-rz-border px-4 py-3">
                    <h2 className="min-w-0 truncate text-[14px] font-bold text-rz-ink">
                        {title}
                    </h2>
                    <div className="flex shrink-0 items-center gap-2">
                        <a
                            href={open.url}
                            className="rounded-[10px] px-2.5 py-1.5 text-[12px] font-bold text-rz-accent-app-text hover:underline"
                        >
                            {t('auditor.file.viewer.download')}
                        </a>
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-[10px] bg-rz-page px-3 py-1.5 text-[12px] font-bold text-rz-ink dark:bg-rz-surface-muted"
                        >
                            {t('auditor.file.viewer.close')}
                        </button>
                    </div>
                </div>
                <div className="min-h-0 flex-1 bg-rz-page">
                    {loaded.state === 'loading' && (
                        <p
                            role="status"
                            className="p-6 text-center text-[13px] text-rz-secondary"
                        >
                            {t('auditor.file.viewer.loading')}
                        </p>
                    )}
                    {loaded.state === 'failed' && (
                        <p
                            role="alert"
                            className="p-6 text-center text-[13px] text-rz-danger-text"
                        >
                            {t('auditor.file.viewer.failed')}
                        </p>
                    )}
                    {loaded.state === 'pdf' && (
                        <iframe
                            title={title}
                            src={loaded.url}
                            className="h-[78svh] w-full border-0 sm:h-full sm:min-h-[70svh]"
                        />
                    )}
                    {loaded.state === 'text' && <CsvTable text={loaded.text} />}
                </div>
            </div>
        </div>
    );
}
