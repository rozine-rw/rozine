import { useState } from 'react';
import { ReasonStage } from '@/components/admin/reason-stage';
import { EXPLAIN } from '@/components/admin/ui';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { RouteAction } from '@/types';
import type { StaffViewer } from '@/types/admin';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const BUTTON =
    'h-[38px] rounded-[10px] border border-[#e5484d] bg-rz-surface px-3.5 text-[12.5px] font-bold text-[#b3352a] dark:text-[#ff6b6f]';

/**
 * Recover a locked-out account (#822; BRS ADM-R03): reset its two-factor sign-in, or change its
 * sign-in email to one the person can reach. Each confirms through the reason stage, whose button
 * stays disabled until a reason is written; the person is signed out everywhere and emailed.
 */
export function RecoveryPanel({
    name,
    email,
    resetTwoFactor,
    changeEmail,
    viewer,
}: {
    name: string;
    email: string;
    resetTwoFactor: RouteAction | null;
    changeEmail: RouteAction | null;
    viewer: StaffViewer;
}) {
    const { t } = useTranslation();
    const [step, setStep] = useState<
        'closed' | 'reset' | 'email' | 'email_reason'
    >('closed');
    const [address, setAddress] = useState('');
    const [requestId, setRequestId] = useState(() => crypto.randomUUID());
    const next = address.trim().toLowerCase();
    const valid =
        EMAIL.test(next) && next.length <= 255 && next !== email.toLowerCase();
    const cancel = () => {
        setStep('closed');
        setAddress('');
        setRequestId(crypto.randomUUID());
    };

    if (step === 'reset' && resetTwoFactor !== null) {
        return (
            <ReasonStage
                key={requestId}
                title={t('admin.users.recover.reset_title')}
                body={t('admin.users.recover.reset_body', { name })}
                cta={t('admin.users.recover.reset_cta')}
                placeholder={t('admin.users.recover.placeholder')}
                tone="red"
                action={resetTwoFactor}
                viewer={viewer}
                payload={{ request_id: requestId }}
                onCancel={cancel}
            />
        );
    }

    if (step === 'email_reason' && changeEmail !== null) {
        return (
            <ReasonStage
                key={requestId}
                title={t('admin.users.recover.email_title')}
                body={t('admin.users.recover.email_body', {
                    name,
                    email: next,
                })}
                cta={t('admin.users.recover.email_cta')}
                placeholder={t('admin.users.recover.placeholder')}
                tone="red"
                action={changeEmail}
                viewer={viewer}
                payload={{ email: next, request_id: requestId }}
                onCancel={cancel}
            />
        );
    }

    if (step === 'email') {
        return (
            <form
                aria-label={t('admin.users.recover.email_title')}
                onSubmit={(event) => {
                    event.preventDefault();

                    if (valid) {
                        setStep('email_reason');
                    }
                }}
                className="mt-2.5 rounded-[15px] border-[1.5px] border-[#e5484d] bg-rz-surface p-[18px]"
            >
                <div className="text-[15px] font-bold text-rz-ink">
                    {t('admin.users.recover.email_title')}
                </div>
                <p
                    className={cn(
                        'mt-[5px] text-[12.5px] leading-[1.55]',
                        EXPLAIN,
                    )}
                >
                    {t('admin.users.recover.email_explain', { email })}
                </p>
                <label
                    htmlFor="recover-email"
                    className="mt-3 block text-[12px] font-semibold text-rz-ink"
                >
                    {t('admin.users.recover.email_label')}
                </label>
                <input
                    id="recover-email"
                    type="email"
                    autoComplete="off"
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    className="mt-1.5 h-[40px] w-full rounded-[11px] border border-rz-hairline bg-[#f7f9fd] px-[13px] text-[13px] text-rz-ink outline-none focus:border-rz-focus-border focus:shadow-[0_0_0_3.5px_var(--rz-focus-ring)] dark:bg-rz-field"
                />
                <div className="mt-3.5 flex gap-2.5">
                    <button
                        type="button"
                        onClick={cancel}
                        className="h-[42px] rounded-[11px] border border-rz-hairline bg-rz-surface px-[18px] text-[13px] font-semibold text-rz-slate"
                    >
                        {t('admin.users.recover.cancel')}
                    </button>
                    <button
                        type="submit"
                        disabled={!valid}
                        className="h-[42px] flex-1 rounded-[11px] bg-[#e5484d] text-[13.5px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {t('admin.users.recover.continue')}
                    </button>
                </div>
            </form>
        );
    }

    return (
        <div className="mt-2.5">
            <p className={cn('text-[12px] leading-[1.55]', EXPLAIN)}>
                {t('admin.users.recover.explain')}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
                {resetTwoFactor !== null && (
                    <button
                        type="button"
                        onClick={() => setStep('reset')}
                        className={BUTTON}
                    >
                        {t('admin.users.recover.reset_open')}
                    </button>
                )}
                {changeEmail !== null && (
                    <button
                        type="button"
                        onClick={() => setStep('email')}
                        className={BUTTON}
                    >
                        {t('admin.users.recover.email_open')}
                    </button>
                )}
            </div>
        </div>
    );
}
