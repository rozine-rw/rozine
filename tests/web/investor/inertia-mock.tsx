import { useRef, useState } from 'react';
import type { ComponentProps, FormEvent, MouseEvent, ReactNode } from 'react';
import { vi } from 'vite-plus/test';

/**
 * A shared `@inertiajs/react` stand-in for the Investor page tests. Each test file mocks the module
 * with `vi.mock('@inertiajs/react', () => import('./inertia-mock'))` and reads what the page sent
 * from `inertia`.
 */
type Payload = Record<string, unknown>;
type Transform = (data: Payload) => Payload;

type HttpOptions = {
    onError?: (errors: Record<string, string>) => void;
    onHttpException?: (response: {
        status: number;
        data: string;
        headers: Record<string, string>;
    }) => void;
};

/** Answers one JSON command sent through `useHttp`, in the order a test queues them. */
export type Responder = (options: HttpOptions) => Promise<unknown>;

export const inertia = {
    posts: [] as { url: string; data: Payload }[],
    reload: vi.fn(),
    visit: vi.fn(),
    replace: vi.fn(),
    routerPost: vi.fn(),
    forms: [] as { action?: string; method?: string }[],
    errors: {} as Record<string, string>,
    processing: false,
    succeed: false,
    /** Keep `router.post` visits open (no `onFinish`) so a test can watch one in flight. */
    holdPosts: false,
    /** Every JSON request sent through `useHttp`, with the body it carried. */
    calls: [] as { url: string; method: string; body: unknown }[],
    queue: [] as Responder[],
    /** Field errors `useHttp` reports after a 422. */
    httpErrors: {} as Record<string, string>,
    /** The shared page props `usePage` returns, such as the Cart tab's count. */
    shared: {} as Record<string, unknown>,
    /** The current page URL `usePage` returns. */
    url: '/investor',
    /** The `onFinish` of each link visit a click started, so a test can end one when it chooses. */
    linkVisits: [] as (() => void)[],
};

export function resetInertia(): void {
    inertia.posts = [];
    inertia.forms = [];
    inertia.errors = {};
    inertia.processing = false;
    inertia.succeed = false;
    inertia.holdPosts = false;
    inertia.calls = [];
    inertia.queue = [];
    inertia.httpErrors = {};
    inertia.shared = {};
    inertia.url = '/investor';
    inertia.linkVisits = [];
    inertia.reload.mockReset();
    inertia.visit.mockReset();
    inertia.replace.mockReset();
    inertia.routerPost.mockReset();
}

/** A reload that finishes at once, so a refresh the page awaits resolves. */
export function finishReloads(): void {
    inertia.reload.mockImplementation((options?: { onFinish?: () => void }) =>
        options?.onFinish?.(),
    );
}

export const answers =
    (result: unknown): Responder =>
    () =>
        Promise.resolve(result);

/** A 422: the field errors land in `errors` and the request resolves without a body. */
export const invalid =
    (errors: Record<string, string>): Responder =>
    () => {
        inertia.httpErrors = errors;

        return Promise.resolve(undefined);
    };

export const fails =
    (status: number, body?: unknown): Responder =>
    (options) => {
        options.onHttpException?.({
            status,
            data: body === undefined ? '' : JSON.stringify(body),
            headers: {},
        });

        return Promise.reject(new Error(`HTTP ${status}`));
    };

export const offline = (): Responder => () =>
    Promise.reject(new Error('Network error'));

export function useHttp() {
    const body = useRef<() => unknown>(() => ({}));
    const [errors, setErrors] = useState<Record<string, string>>({});

    return {
        errors,
        clearErrors: () => setErrors({}),
        transform: (callback: () => unknown) => {
            body.current = callback;
        },
        submit: async (
            route: { url: string; method: string },
            options: HttpOptions,
        ) => {
            inertia.calls.push({
                url: route.url,
                method: route.method,
                body: body.current(),
            });
            const respond = inertia.queue.shift();
            const result = await (respond
                ? respond(options)
                : new Promise(() => undefined));

            if (result === undefined) {
                setErrors(inertia.httpErrors);
                options.onError?.(inertia.httpErrors);
            }

            return result;
        },
    };
}

export function usePage() {
    return { props: inertia.shared, url: inertia.url };
}

export function Head({ title }: { title: string }) {
    return <span data-testid="head">{title}</span>;
}

/** A link whose click starts a visit that stays open until the test ends it from `inertia.linkVisits`. */
export function Link({
    href,
    children,
    preserveScroll: _preserveScroll,
    onStart,
    onFinish,
    ...props
}: Omit<ComponentProps<'a'>, 'href'> & {
    href: { url: string };
    preserveScroll?: boolean;
    onStart?: () => void;
    onFinish?: () => void;
}) {
    const start =
        onStart === undefined
            ? props.onClick
            : (event: MouseEvent<HTMLAnchorElement>) => {
                  event.preventDefault();
                  onStart();
                  inertia.linkVisits.push(() => onFinish?.());
              };

    return (
        <a href={href.url} {...props} onClick={start}>
            {children}
        </a>
    );
}

type FormState = { processing: boolean; errors: Record<string, string> };

export function Form({
    action,
    method,
    transform = (data) => data,
    children,
}: {
    action: string;
    method: string;
    resetOnSuccess?: string[];
    transform?: (data: Record<string, unknown>) => Record<string, unknown>;
    options?: Record<string, unknown>;
    children: ReactNode | ((state: FormState) => ReactNode);
}) {
    inertia.forms.push({ action, method });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        inertia.posts.push({
            url: action,
            data: transform(
                Object.fromEntries(new FormData(event.currentTarget)),
            ),
        });
    };

    return (
        <form onSubmit={submit}>
            {typeof children === 'function'
                ? children({
                      processing: inertia.processing,
                      errors: inertia.errors,
                  })
                : children}
        </form>
    );
}

export const router = {
    reload: (...args: unknown[]) => inertia.reload(...args),
    visit: (...args: unknown[]) => inertia.visit(...args),
    replace: (...args: unknown[]) => inertia.replace(...args),
    // A visit ends with `onFinish` whatever its answer, after `onSuccess` or `onError`.
    post: (...args: unknown[]) => {
        const result = inertia.routerPost(...args);

        if (!inertia.holdPosts) {
            (args[2] as { onFinish?: () => void } | undefined)?.onFinish?.();
        }

        return result;
    },
};

export function useForm<T extends Payload>(initial: T) {
    const [data, setState] = useState(initial);
    const [, redraw] = useState(0);
    const transform = useRef<Transform>((value) => value);

    return {
        data,
        setData: (key: keyof T, value: unknown) =>
            setState((current) => ({ ...current, [key]: value })),
        errors: inertia.errors,
        clearErrors: (...keys: string[]) => {
            inertia.errors = Object.fromEntries(
                Object.entries(inertia.errors).filter(
                    ([key]) => keys.length > 0 && !keys.includes(key),
                ),
            );
            redraw((count) => count + 1);
        },
        processing: inertia.processing,
        transform: (fn: Transform) => {
            transform.current = fn;
        },
        post: (url: string, options?: { onSuccess?: () => void }) => {
            inertia.posts.push({ url, data: transform.current(data) });

            if (inertia.succeed) {
                options?.onSuccess?.();
            }
        },
        reset: (...keys: (keyof T)[]) =>
            setState((current) => ({
                ...current,
                ...Object.fromEntries(keys.map((key) => [key, initial[key]])),
            })),
    };
}

/** Pretend the window is desktop-wide (Tailwind `lg`) or phone-narrow for `useWide`. */
export function setWide(wide: boolean): void {
    window.matchMedia = ((query: string) => ({
        matches: wide,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
}
