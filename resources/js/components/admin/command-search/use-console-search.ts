import { useHttp } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { records, settings } from '@/routes/staff/search';
import type { ConsoleSearchResult, ConsoleSearchSettings } from '@/types/admin';

/** How long typing pauses before the records are searched. */
export const RECORDS_PAUSE_MS = 150;

type Answer = { term: string; result: ConsoleSearchResult | null };

/**
 * The two reads behind the console search: what the settings are set to, once each time it opens,
 * and the records a term finds, once typing pauses. An answer to an earlier term never replaces a
 * later one. `failed` offers `retry`, which asks again for whichever did not arrive.
 */
export function useConsoleSearch(term: string): {
    settings: ConsoleSearchSettings | null;
    /** The latest answer, which is to an earlier term unless `current`. */
    result: ConsoleSearchResult | null;
    current: boolean;
    loading: boolean;
    failed: boolean;
    retry: () => void;
} {
    const http = useHttp<Record<string, never>, unknown>();
    const submit = useRef(http.submit);
    const [values, setValues] = useState<
        ConsoleSearchSettings | 'loading' | 'failed'
    >('loading');
    const [answer, setAnswer] = useState<Answer>({ term: '', result: null });
    const [attempt, setAttempt] = useState(0);
    const wanted = useRef(term);

    useEffect(() => {
        submit.current = http.submit;
        wanted.current = term;
    });

    useEffect(() => {
        let open = true;

        submit
            .current(settings())
            .then((read) => {
                if (open) {
                    setValues(
                        read === undefined
                            ? 'failed'
                            : (read as ConsoleSearchSettings),
                    );
                }
            })
            .catch(() => open && setValues('failed'));

        return () => {
            open = false;
        };
    }, [attempt]);

    useEffect(() => {
        if (term === '') {
            return;
        }

        const settle = (result: ConsoleSearchResult | null) => {
            if (wanted.current === term) {
                setAnswer({ term, result });
            }
        };
        const timer = setTimeout(() => {
            submit
                .current(records({ query: { q: term } }))
                .then((found) =>
                    settle(
                        found === undefined
                            ? null
                            : (found as ConsoleSearchResult),
                    ),
                )
                .catch(() => settle(null));
        }, RECORDS_PAUSE_MS);

        return () => clearTimeout(timer);
    }, [term, attempt]);

    const waiting = term !== '' && answer.term !== term;

    return {
        settings: typeof values === 'string' ? null : values,
        result: term === '' ? null : answer.result,
        current: !waiting,
        loading: waiting || values === 'loading',
        failed:
            values === 'failed' ||
            (term !== '' && !waiting && answer.result === null),
        retry: () => {
            setValues((read) => (read === 'failed' ? 'loading' : read));
            setAnswer({ term: '', result: null });
            setAttempt((count) => count + 1);
        },
    };
}
