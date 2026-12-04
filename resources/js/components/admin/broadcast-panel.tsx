import { useState } from 'react';
import { ReasonStage } from '@/components/admin/reason-stage';
import { EXPLAIN } from '@/components/admin/ui';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { RouteAction } from '@/types';
import type {
    AdminMessagingProps,
    MessageBroadcast,
    StaffViewer,
} from '@/types/admin';

const AUDIENCES: MessageBroadcast['audience'][] = [
    'everyone',
    'investor',
    'business',
    'auditor',
    'account',
];

const FIELD =
    'mt-1.5 w-full rounded-[11px] border border-rz-hairline bg-[#f7f9fd] px-[13px] py-[10px] text-[13px] text-rz-ink outline-none focus:border-rz-focus-border focus:shadow-[0_0_0_3.5px_var(--rz-focus-ring)] dark:bg-rz-field';

/**
 * Send a broadcast (#823; BRS SEC-R08, SBX-R02): staff choose who receives it and write the
 * subject and message, then confirm through the reason stage, whose button stays disabled until a
 * reason is written. Each recipient gets it in the app and by email.
 */
export function BroadcastPanel({
    action,
    sizes,
    viewer,
}: {
    action: RouteAction;
    sizes: AdminMessagingProps['audience_sizes'];
    viewer: StaffViewer;
}) {
    const { t } = useTranslation();
    const [step, setStep] = useState<'closed' | 'compose' | 'reason'>('closed');
    const [audience, setAudience] =
        useState<MessageBroadcast['audience']>('everyone');
    const [subject, setSubject] = useState('');
    const [body, setBody] = useState('');
    const [recipient, setRecipient] = useState('');
    const [requestId, setRequestId] = useState(() => crypto.randomUUID());
    const toAccount = audience === 'account';
    const valid =
        (!toAccount || recipient.trim() !== '') &&
        subject.trim() !== '' &&
        subject.length <= 120 &&
        body.trim() !== '' &&
        body.length <= 2000;
    const cancel = () => {
        setStep('closed');
        setSubject('');
        setBody('');
        setRecipient('');
        setAudience('everyone');
        setRequestId(crypto.randomUUID());
    };

    if (step === 'closed') {
        return (
            <button
                type="button"
                onClick={() => setStep('compose')}
                className="mb-3 h-[40px] rounded-[11px] bg-rz-accent-fill px-4 text-[13px] font-bold text-white"
            >
                {t('admin.messaging.broadcast.open')}
            </button>
        );
    }

    if (step === 'reason') {
        return (
            <div className="mb-4">
                <section
                    aria-label={t('admin.messaging.broadcast.preview')}
                    className="mb-3 rounded-[13px] border border-rz-hairline bg-rz-surface px-4 py-3"
                >
                    <p className="text-[12.5px] font-semibold text-rz-ink">
                        {toAccount
                            ? t('admin.messaging.broadcast.reach_account', {
                                  email: recipient.trim(),
                              })
                            : t('admin.messaging.broadcast.reach', {
                                  count: sizes[audience as keyof typeof sizes],
                              })}
                    </p>
                    <p className="mt-2 text-[13px] font-bold text-rz-ink">
                        {subject.trim()}
                    </p>
                    <p
                        className={cn(
                            'mt-1 text-[12.5px] leading-[1.55] whitespace-pre-line',
                            EXPLAIN,
                        )}
                    >
                        {body.trim()}
                    </p>
                </section>
                <ReasonStage
                    key={requestId}
                    title={t('admin.messaging.broadcast.stage_title')}
                    body={t('admin.messaging.broadcast.stage_body', {
                        audience: toAccount
                            ? recipient.trim()
                            : t(`admin.messaging.audience.${audience}`),
                        subject: subject.trim(),
                    })}
                    cta={t('admin.messaging.broadcast.cta')}
                    placeholder={t('admin.messaging.broadcast.placeholder')}
                    tone="red"
                    action={action}
                    viewer={viewer}
                    payload={{
                        audience,
                        ...(toAccount ? { recipient: recipient.trim() } : {}),
                        subject: subject.trim(),
                        body: body.trim(),
                        request_id: requestId,
                    }}
                    onCancel={cancel}
                />
            </div>
        );
    }

    return (
        <form
            aria-label={t('admin.messaging.broadcast.title')}
            onSubmit={(event) => {
                event.preventDefault();

                if (valid) {
                    setStep('reason');
                }
            }}
            className="mb-4 rounded-[15px] border-[1.5px] border-rz-hairline bg-rz-surface p-[18px]"
        >
            <div className="text-[15px] font-bold text-rz-ink">
                {t('admin.messaging.broadcast.title')}
            </div>
            <p className={cn('mt-[5px] text-[12.5px] leading-[1.55]', EXPLAIN)}>
                {t('admin.messaging.broadcast.explain')}
            </p>
            <label className="mt-3 block text-[12px] font-semibold text-rz-ink">
                {t('admin.messaging.broadcast.audience')}
                <select
                    value={audience}
                    onChange={(event) =>
                        setAudience(
                            event.target.value as MessageBroadcast['audience'],
                        )
                    }
                    className={FIELD}
                >
                    {AUDIENCES.map((choice) => (
                        <option key={choice} value={choice}>
                            {t(`admin.messaging.audience.${choice}`)}
                        </option>
                    ))}
                </select>
            </label>
            {toAccount && (
                <label className="mt-3 block text-[12px] font-semibold text-rz-ink">
                    {t('admin.messaging.broadcast.recipient')}
                    <input
                        type="email"
                        value={recipient}
                        maxLength={255}
                        onChange={(event) => setRecipient(event.target.value)}
                        className={FIELD}
                    />
                </label>
            )}
            <label className="mt-3 block text-[12px] font-semibold text-rz-ink">
                {t('admin.messaging.broadcast.subject')}
                <input
                    value={subject}
                    maxLength={120}
                    onChange={(event) => setSubject(event.target.value)}
                    className={FIELD}
                />
            </label>
            <label className="mt-3 block text-[12px] font-semibold text-rz-ink">
                {t('admin.messaging.broadcast.body')}
                <textarea
                    value={body}
                    maxLength={2000}
                    onChange={(event) => setBody(event.target.value)}
                    className={cn(FIELD, 'min-h-[110px] resize-y')}
                />
            </label>
            <div className="mt-3.5 flex gap-2.5">
                <button
                    type="button"
                    onClick={cancel}
                    className="h-[42px] rounded-[11px] border border-rz-hairline bg-rz-surface px-[18px] text-[13px] font-semibold text-rz-slate"
                >
                    {t('admin.messaging.broadcast.cancel')}
                </button>
                <button
                    type="submit"
                    disabled={!valid}
                    className="h-[42px] flex-1 rounded-[11px] bg-rz-accent-fill text-[13.5px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {t('admin.messaging.broadcast.continue')}
                </button>
            </div>
        </form>
    );
}
