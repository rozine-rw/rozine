import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/rozine/format';
import type { RouteAction, RouteLink } from '@/types';

export type PersonalDataRequestKind = 'export' | 'erasure';

export type PersonalDataRequest = {
    id: string;
    reference: string;
    kind: PersonalDataRequestKind;
    status: 'received' | 'ready' | 'erased' | 'refused';
    received_at: string;
    due_at: string;
    answered_at: string | null;
    reason: string | null;
    copy_until: string | null;
    kept_until: string | null;
};

export type PersonalDataRequests = {
    requests: PersonalDataRequest[];
    /** Whether a new request of each kind may be sent: one open request of each kind at a time. */
    may: Record<PersonalDataRequestKind, boolean>;
    store: RouteAction;
    /** The download of the person's copy, while it is open. */
    copy: RouteLink | null;
};

/** Asking for deletion takes the account's password, in a dialog that says what is deleted and what the law keeps. */
function ErasureDialog({ store }: { store: RouteAction }) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const form = useForm({ password: '' });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.transform((data) => ({
            ...data,
            kind: 'erasure',
            request_id: crypto.randomUUID(),
        }));
        form.post(store.url, {
            preserveScroll: true,
            onSuccess: () => setOpen(false),
            onFinish: () => form.reset('password'),
        });
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                setOpen(next);
                form.clearErrors();
            }}
        >
            <DialogTrigger asChild>
                <Button variant="outline" data-test="personal-data-erasure">
                    {t('settings.personal_data.erasure')}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogTitle>
                    {t('settings.personal_data.erasure_title')}
                </DialogTitle>
                <DialogDescription>
                    {t('settings.personal_data.erasure_description')}
                </DialogDescription>
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid gap-2">
                        <Label htmlFor="personal-data-password">
                            {t('settings.close.password')}
                        </Label>
                        <PasswordInput
                            id="personal-data-password"
                            name="password"
                            value={form.data.password}
                            onChange={(event) =>
                                form.setData('password', event.target.value)
                            }
                            autoComplete="current-password"
                        />
                        <InputError
                            message={
                                form.errors.password ??
                                (
                                    form.errors as Record<
                                        string,
                                        string | undefined
                                    >
                                ).kind
                            }
                        />
                    </div>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button type="button" variant="secondary">
                                {t('settings.close.keep')}
                            </Button>
                        </DialogClose>
                        <Button
                            type="submit"
                            variant="destructive"
                            disabled={form.processing}
                        >
                            {t('settings.personal_data.erasure_submit')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

/**
 * Your personal data (BRS v4.2 OD-33; Law N° 058/2021): ask for a copy of everything Rozine holds
 * about you, or for it to be deleted, and see each request's answer. Compliance answers within 30
 * days; a released copy downloads here for 7 days.
 */
export default function PersonalDataRequestsSection({
    personalData,
}: {
    personalData: PersonalDataRequests;
}) {
    const { t, locale } = useTranslation();
    const exportForm = useForm({});

    const requestCopy = () => {
        exportForm.transform(() => ({
            kind: 'export',
            request_id: crypto.randomUUID(),
        }));
        exportForm.post(personalData.store.url, { preserveScroll: true });
    };

    return (
        <div className="space-y-6">
            <Heading
                variant="small"
                title={t('settings.personal_data.title')}
                description={t('settings.personal_data.description')}
            />
            <div className="flex flex-wrap gap-3">
                {personalData.may.export && (
                    <Button
                        type="button"
                        variant="outline"
                        disabled={exportForm.processing}
                        onClick={requestCopy}
                        data-test="personal-data-export"
                    >
                        {t('settings.personal_data.export')}
                    </Button>
                )}
                {personalData.copy !== null && (
                    <Button asChild>
                        <a href={personalData.copy.url} download>
                            {t('settings.personal_data.download')}
                        </a>
                    </Button>
                )}
                {personalData.may.erasure && (
                    <ErasureDialog store={personalData.store} />
                )}
            </div>
            <InputError
                message={
                    (exportForm.errors as Record<string, string | undefined>)
                        .kind
                }
            />
            {personalData.requests.length > 0 && (
                <ul
                    className="space-y-2"
                    aria-label={t('settings.personal_data.list')}
                >
                    {personalData.requests.map((request) => (
                        <li
                            key={request.id}
                            className="rounded-lg border p-3 text-sm"
                        >
                            <span className="font-semibold">
                                {request.reference} ·{' '}
                                {t(
                                    `settings.personal_data.kind.${request.kind}`,
                                )}
                            </span>
                            <span className="mt-0.5 block text-muted-foreground">
                                {request.status === 'received'
                                    ? t(
                                          'settings.personal_data.status.received',
                                          {
                                              date: formatDate(
                                                  request.due_at,
                                                  locale,
                                              ),
                                          },
                                      )
                                    : request.status === 'ready'
                                      ? t(
                                            'settings.personal_data.status.ready',
                                            {
                                                date: formatDate(
                                                    request.copy_until ??
                                                        request.due_at,
                                                    locale,
                                                ),
                                            },
                                        )
                                      : request.status === 'erased'
                                        ? t(
                                              'settings.personal_data.status.erased',
                                              {
                                                  date: formatDate(
                                                      request.kept_until ??
                                                          request.due_at,
                                                      locale,
                                                  ),
                                              },
                                          )
                                        : t(
                                              'settings.personal_data.status.refused',
                                          )}
                            </span>
                            {request.reason !== null && (
                                <span className="mt-1 block whitespace-pre-line">
                                    {request.reason}
                                </span>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
