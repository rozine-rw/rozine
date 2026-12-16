import { router } from '@inertiajs/react';
import { useState } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { destroy } from '@/routes/business/applications';

/**
 * Lets a Business discard an open draft it cannot or will not continue (QA #1152). A first tap asks
 * to confirm in place, naming that a new application can start any time; the server then keeps the
 * draft only as history and returns to the Business home.
 */
export function DiscardDraft({
    businessId,
    applicationId,
    identityContextRevision,
    revision,
}: {
    businessId: string;
    applicationId: string;
    identityContextRevision: number;
    /** The draft revision this page last saw; a newer save refuses the discard. */
    revision: number;
}) {
    const { t } = useTranslation();
    const [confirming, setConfirming] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const discard = () => {
        setBusy(true);
        setError(null);
        router.delete(
            destroy.url({ business: businessId, application: applicationId }),
            {
                data: {
                    identity_context_revision: identityContextRevision,
                    expected_revision: revision,
                    request_id: crypto.randomUUID(),
                },
                onError: (errors) =>
                    setError(
                        errors.application ??
                            Object.values(errors)[0] ??
                            t('business.apply.discard.failed'),
                    ),
                onFinish: () => setBusy(false),
            },
        );
    };

    return (
        <div className="mt-6 border-t border-rz-border pt-4 text-[12.5px] leading-[1.55]">
            {confirming ? (
                <div
                    role="group"
                    aria-label={t('business.apply.discard.confirm_title')}
                >
                    <p className="font-semibold text-rz-ink">
                        {t('business.apply.discard.confirm_title')}
                    </p>
                    <p className="mt-1 text-rz-body">
                        {t('business.apply.discard.confirm_body')}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={discard}
                            disabled={busy}
                            className="rounded-xl bg-rz-danger-text px-4 py-2 font-semibold text-white disabled:opacity-50"
                        >
                            {busy
                                ? t('business.apply.discard.discarding')
                                : t('business.apply.discard.confirm')}
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setConfirming(false);
                                setError(null);
                            }}
                            disabled={busy}
                            className="rounded-xl border border-rz-border px-4 py-2 font-semibold text-rz-ink disabled:opacity-50"
                        >
                            {t('business.apply.discard.keep')}
                        </button>
                    </div>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => setConfirming(true)}
                    className="font-semibold text-rz-secondary underline-offset-2 hover:underline"
                >
                    {t('business.apply.discard.open')}
                </button>
            )}
            {error !== null && (
                <p role="alert" className="mt-2 text-rz-danger-text">
                    {error}
                </p>
            )}
        </div>
    );
}
