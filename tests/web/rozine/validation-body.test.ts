import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

const handlers = vi.hoisted(() => ({
    response: [] as ((response: {
        status: number;
        data: unknown;
    }) => unknown)[],
    error: [] as ((error: object) => void)[],
}));

vi.mock('@inertiajs/core', () => ({
    http: {
        onResponse: (handler: (typeof handlers.response)[number]) => {
            handlers.response.push(handler);

            return () => undefined;
        },
        onError: (handler: (typeof handlers.error)[number]) => {
            handlers.error.push(handler);

            return () => undefined;
        },
    },
}));

afterEach(() => {
    handlers.response = [];
    handlers.error = [];
});

describe('Reading 422 bodies', () => {
    it('reads a 422 from either handler and ignores every other answer', async () => {
        const { readValidationBodies } =
            await import('@/lib/rozine/validation-body');
        const read = vi.fn();
        const stop = readValidationBodies(read);

        handlers.response[0]({ status: 422, data: { code: 'A' } });
        handlers.response[0]({ status: 200, data: {} });
        handlers.error[0]({ response: { status: 422, data: { code: 'B' } } });
        handlers.error[0]({ response: { status: 500, data: {} } });
        handlers.error[0](new Error('offline'));
        stop();

        expect(read.mock.calls).toEqual([[{ code: 'A' }], [{ code: 'B' }]]);
    });
});
