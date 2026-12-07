import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type {
    FlashVisit,
    FlashVisitFieldwork,
    FlashVisitPhotoLabel,
} from '@/types/auditor';

/** A live location fix from the partner's device. */
export type LivePosition = {
    latitude: number;
    longitude: number;
    accuracy: number;
};

export type VisitAction =
    | 'check_in'
    | 'save_fieldwork'
    | 'complete_fieldwork'
    | 'findings'
    | 'seal'
    | 'no_access';

/** Why a step was refused: the server's field errors, or a code with no field. */
export type VisitErrors = Record<string, string>;

const readCookie = (name: string): string | null => {
    const match = document.cookie
        .split('; ')
        .find((part) => part.startsWith(`${name}=`));

    return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
};

/** POSTs to a visit route with the session's CSRF token, answering the server's JSON. */
export async function post(
    url: string,
    body: FormData | Record<string, unknown>,
): Promise<{ status: number; data: Record<string, unknown> }> {
    const headers: Record<string, string> = {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
    };
    const token = readCookie('XSRF-TOKEN');

    if (token !== null) {
        headers['X-XSRF-TOKEN'] = token;
    }

    if (!(body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(url, {
        method: 'POST',
        credentials: 'same-origin',
        headers,
        body: body instanceof FormData ? body : JSON.stringify(body),
    });
    let data: Record<string, unknown> = {};

    try {
        data = (await response.json()) as Record<string, unknown>;
    } catch {
        data = {};
    }

    return { status: response.status, data };
}

/** The first message of each field the server refused. */
export const fieldErrors = (data: Record<string, unknown>): VisitErrors => {
    const errors = (data.errors ?? {}) as Record<string, string[] | string>;
    const result: VisitErrors = {};

    for (const [field, messages] of Object.entries(errors)) {
        result[field] = Array.isArray(messages)
            ? messages.join(' ')
            : String(messages);
    }

    /* A refusal with no field still gets a message: its code, or a general one. */
    if (Object.keys(result).length === 0) {
        result._ = typeof data.code === 'string' ? data.code : 'UNKNOWN';
    }

    return result;
};

/**
 * Asks the device for a fresh, precise location. Rejects with a short code the page words:
 * `unsupported`, `denied` or `unavailable`.
 */
export function livePosition(): Promise<LivePosition> {
    return new Promise((resolve, reject) => {
        if (typeof navigator === 'undefined' || !navigator.geolocation) {
            reject(new Error('unsupported'));

            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) =>
                resolve({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    accuracy: position.coords.accuracy,
                }),
            (error) =>
                reject(
                    new Error(
                        error.code === error.PERMISSION_DENIED
                            ? 'denied'
                            : 'unavailable',
                    ),
                ),
            { enableHighAccuracy: true, timeout: 20_000, maximumAge: 0 },
        );
    });
}

/**
 * The visit's client state: the server's visit, the step being sent, the server's refusals and
 * the fieldwork saved as the partner types (a pause of a second and a half sends it).
 */
export function useFlashVisit(initial: FlashVisit) {
    const [visit, setVisit] = useState(initial);
    const [busy, setBusy] = useState<VisitAction | 'photo' | null>(null);
    const [errors, setErrors] = useState<VisitErrors>({});
    const [saved, setSaved] = useState<'idle' | 'saving' | 'saved' | 'failed'>(
        'idle',
    );
    const revision = useRef(initial.revision);
    const pending = useRef<ReturnType<typeof setTimeout> | null>(null);

    /* A fresh page (another device moved the visit on) replaces what this one holds. */
    useEffect(() => {
        if (initial.revision > revision.current) {
            revision.current = initial.revision;
            setVisit(initial);
        }
    }, [initial]);

    /* A step the server accepted always answers the visit as it now stands. */
    const accept = (data: Record<string, unknown>) => {
        const next = data.visit as FlashVisit;

        revision.current = next.revision;
        setVisit(next);
    };

    const send = useCallback(
        async (
            action: VisitAction,
            fields: Record<string, unknown> = {},
        ): Promise<boolean> => {
            const route = visit.actions?.step;

            if (!route) {
                return false;
            }

            if (pending.current !== null) {
                clearTimeout(pending.current);
                pending.current = null;
            }

            setBusy(action);
            setErrors({});

            try {
                const { status, data } = await post(route.url, {
                    action,
                    expected_revision: revision.current,
                    ...fields,
                });

                if (status >= 200 && status < 300) {
                    accept(data);

                    /* A sealed visit ends the job: the page reloads so it leaves In progress at once. */
                    if (action === 'seal' || action === 'no_access') {
                        router.reload();
                    }

                    return true;
                }

                setErrors(fieldErrors(data));

                return false;
            } catch {
                setErrors({ _: 'NETWORK' });

                return false;
            } finally {
                setBusy(null);
            }
        },
        [visit.actions],
    );

    const saveDraft = useCallback(
        (fieldwork: FlashVisitFieldwork) => {
            const route = visit.actions?.step;

            if (!route) {
                return;
            }

            if (pending.current !== null) {
                clearTimeout(pending.current);
            }

            setSaved('saving');
            pending.current = setTimeout(async () => {
                pending.current = null;

                try {
                    const { status, data } = await post(route.url, {
                        action: 'save_fieldwork',
                        expected_revision: revision.current,
                        ...fieldwork,
                    });

                    if (status >= 200 && status < 300) {
                        accept(data);
                        setSaved('saved');
                    } else {
                        setErrors(fieldErrors(data));
                        setSaved('failed');
                    }
                } catch {
                    setSaved('failed');
                }
            }, 1500);
        },
        [visit.actions],
    );

    const uploadPhoto = useCallback(
        async (
            photo: Blob,
            label: FlashVisitPhotoLabel,
            position: LivePosition,
            capturedAt: string,
        ): Promise<boolean> => {
            const route = visit.actions?.photo;

            if (!route) {
                return false;
            }

            const body = new FormData();

            body.append('photo', photo, `${label}.jpg`);
            body.append('label', label);
            body.append('latitude', String(position.latitude));
            body.append('longitude', String(position.longitude));
            body.append('accuracy', String(position.accuracy));
            body.append('captured_at', capturedAt);
            setBusy('photo');
            setErrors({});

            try {
                const { status, data } = await post(route.url, body);

                if (status >= 200 && status < 300) {
                    accept(data);

                    return true;
                }

                setErrors(fieldErrors(data));

                return false;
            } catch {
                setErrors({ _: 'NETWORK' });

                return false;
            } finally {
                setBusy(null);
            }
        },
        [visit.actions],
    );

    useEffect(
        () => () => {
            if (pending.current !== null) {
                clearTimeout(pending.current);
            }
        },
        [],
    );

    return {
        visit,
        busy,
        errors,
        setErrors,
        saved,
        send,
        saveDraft,
        uploadPhoto,
    };
}

export type FlashVisitController = ReturnType<typeof useFlashVisit>;
