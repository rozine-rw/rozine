import { fireEvent, render, screen, within } from '@testing-library/react';
import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import PersonalDataRequestsSection from '@/components/personal-data-requests';
import type {
    PersonalDataRequest,
    PersonalDataRequests,
} from '@/components/personal-data-requests';

type PostOptions = {
    onSuccess?: () => void;
    onFinish?: () => void;
};

const inertia = vi.hoisted(() => ({
    posts: [] as { url: string; data: Record<string, unknown> }[],
    errors: {} as Record<string, string>,
    succeed: false,
    clears: 0,
    resets: [] as string[][],
}));

vi.mock('@inertiajs/react', async () => {
    const { useRef, useState } = await import('react');

    return {
        useForm: <T extends Record<string, unknown>>(initial: T) => {
            const [data, setData] = useState(initial);
            const transform = useRef<(value: T) => Record<string, unknown>>(
                (value) => value,
            );

            return {
                data,
                setData: (key: keyof T, value: unknown) =>
                    setData((current) => ({ ...current, [key]: value })),
                errors: inertia.errors,
                processing: false,
                transform: (fn: (value: T) => Record<string, unknown>) => {
                    transform.current = fn;
                },
                post: (url: string, options: PostOptions = {}) => {
                    inertia.posts.push({ url, data: transform.current(data) });

                    if (inertia.succeed) {
                        options.onSuccess?.();
                    }

                    options.onFinish?.();
                },
                reset: (...fields: string[]) => {
                    inertia.resets.push(fields);
                },
                clearErrors: () => {
                    inertia.clears += 1;
                },
            };
        },
    };
});

vi.mock('@/components/heading', () => ({
    default: ({ title }: { title: string }) => <h2>{title}</h2>,
}));

vi.mock('@/components/input-error', () => ({
    default: ({ message }: { message?: string }) =>
        message ? <p>{message}</p> : null,
}));

vi.mock('@/components/password-input', () => ({
    default: (props: ComponentProps<'input'>) => <input {...props} />,
}));

vi.mock('@/components/ui/button', async () => {
    const { cloneElement, isValidElement } = await import('react');

    return {
        Button: ({
            asChild,
            children,
            ...props
        }: ComponentProps<'button'> & { asChild?: boolean }) => {
            if (asChild && isValidElement(children)) {
                return cloneElement(children as ReactElement, props);
            }

            return <button {...props}>{children}</button>;
        },
    };
});

vi.mock('@/components/ui/dialog', () => ({
    Dialog: ({
        children,
        open,
        onOpenChange,
    }: {
        children: ReactNode;
        open: boolean;
        onOpenChange: (open: boolean) => void;
    }) => (
        <div data-open={open ? 'yes' : 'no'} data-testid="dialog">
            <button type="button" onClick={() => onOpenChange(!open)}>
                Toggle dialog
            </button>
            {children}
        </div>
    ),
    DialogClose: ({ children }: { children: ReactNode }) => <>{children}</>,
    DialogContent: ({ children }: { children: ReactNode }) => (
        <div>{children}</div>
    ),
    DialogDescription: ({ children }: { children: ReactNode }) => (
        <p>{children}</p>
    ),
    DialogFooter: ({ children }: { children: ReactNode }) => (
        <div>{children}</div>
    ),
    DialogTitle: ({ children }: { children: ReactNode }) => <h3>{children}</h3>,
    DialogTrigger: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

vi.mock('@/components/ui/label', () => ({
    Label: (props: ComponentProps<'label'>) => <label {...props} />,
}));

const request = (
    overrides: Partial<PersonalDataRequest> = {},
): PersonalDataRequest => ({
    id: 'a',
    reference: 'PDR-0000000A',
    kind: 'export',
    status: 'received',
    received_at: '2026-12-01T09:00:00Z',
    due_at: '2026-12-31T09:00:00Z',
    answered_at: null,
    reason: null,
    copy_until: null,
    kept_until: null,
    ...overrides,
});

const data = (
    overrides: Partial<PersonalDataRequests> = {},
): PersonalDataRequests => ({
    requests: [],
    may: { export: true, erasure: true },
    store: { url: '/settings/personal-data', method: 'post' },
    copy: null,
    ...overrides,
});

beforeEach(() => {
    inertia.posts = [];
    inertia.errors = {};
    inertia.succeed = false;
    inertia.clears = 0;
    inertia.resets = [];
});

describe('Personal data requests', () => {
    it('asks for a copy of the data', () => {
        render(<PersonalDataRequestsSection personalData={data()} />);

        expect(
            screen.getByRole('heading', { name: 'Your personal data' }),
        ).toBeInTheDocument();
        expect(screen.queryByRole('list')).not.toBeInTheDocument();
        fireEvent.click(
            screen.getByRole('button', { name: 'Request a copy of my data' }),
        );

        expect(inertia.posts).toEqual([
            {
                url: '/settings/personal-data',
                data: { kind: 'export', request_id: expect.any(String) },
            },
        ]);
    });

    it('asks for deletion with the password, and closes once sent', () => {
        inertia.errors = { kind: 'You already asked.' };
        render(<PersonalDataRequestsSection personalData={data()} />);

        expect(screen.getAllByText('You already asked.')).toHaveLength(2);
        fireEvent.click(screen.getByRole('button', { name: 'Toggle dialog' }));
        expect(screen.getByTestId('dialog')).toHaveAttribute(
            'data-open',
            'yes',
        );
        expect(inertia.clears).toBe(1);

        fireEvent.change(screen.getByLabelText('Password'), {
            target: { value: 'secret-password' },
        });
        inertia.succeed = true;
        fireEvent.click(
            screen.getByRole('button', { name: 'Send deletion request' }),
        );

        expect(inertia.posts).toEqual([
            {
                url: '/settings/personal-data',
                data: {
                    password: 'secret-password',
                    kind: 'erasure',
                    request_id: expect.any(String),
                },
            },
        ]);
        expect(inertia.resets).toEqual([['password']]);
        expect(screen.getByTestId('dialog')).toHaveAttribute('data-open', 'no');
    });

    it('shows a password error before a field one', () => {
        inertia.errors = { password: 'The password is incorrect.' };
        render(<PersonalDataRequestsSection personalData={data()} />);

        expect(
            screen.getByText('The password is incorrect.'),
        ).toBeInTheDocument();
    });

    it('lists each request with its answer and offers the copy', () => {
        render(
            <PersonalDataRequestsSection
                personalData={data({
                    may: { export: false, erasure: false },
                    copy: {
                        url: '/settings/personal-data/copy',
                        method: 'get',
                    },
                    requests: [
                        request(),
                        request({
                            id: 'b',
                            status: 'ready',
                            copy_until: '2026-12-12T09:00:00Z',
                        }),
                        request({ id: 'c', status: 'ready' }),
                        request({
                            id: 'd',
                            kind: 'erasure',
                            status: 'erased',
                            kept_until: '2036-12-05T09:00:00Z',
                        }),
                        request({ id: 'e', kind: 'erasure', status: 'erased' }),
                        request({
                            id: 'f',
                            status: 'refused',
                            reason: 'Not the account holder',
                        }),
                    ],
                })}
            />,
        );

        expect(
            screen.queryByRole('button', { name: 'Request a copy of my data' }),
        ).not.toBeInTheDocument();
        expect(screen.queryByTestId('dialog')).not.toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Download my data' }),
        ).toHaveAttribute('href', '/settings/personal-data/copy');

        const items = within(
            screen.getByRole('list', { name: 'Your requests' }),
        ).getAllByRole('listitem');
        expect(items).toHaveLength(6);
        expect(items[0]).toHaveTextContent('PDR-0000000A · Copy of your data');
        expect(items[1]).toHaveTextContent('Ready. Download it until');
        expect(items[3]).toHaveTextContent('Deletion of your data');
        expect(items[5]).toHaveTextContent('Not the account holder');
    });
});
