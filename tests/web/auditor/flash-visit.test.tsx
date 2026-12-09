import {
    act,
    fireEvent,
    render,
    screen,
    waitFor,
    within,
} from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { parseCsv } from '@/components/auditor/file/document-viewer';
import AuditorFile from '@/pages/auditor/file';
import type {
    AuditorFileProps,
    FlashVisit,
    SiteContact,
} from '@/types/auditor';
import liveMinimalFixture from '../../../resources/fixtures/ui/auditor-file-live-minimal.json';
import { inertia } from './inertia';

vi.mock('@inertiajs/react', () => import('./inertia'));

vi.setConfig({ testTimeout: 30_000 });

const JOB = '01k6kz9w3e7r1t5y8u2i6o0p3a';
const STEP_URL = `/auditor/jobs/${JOB}/visit`;
const PHOTO_URL = `/auditor/jobs/${JOB}/visit/photos`;

const visit = (patch: Partial<FlashVisit> = {}): FlashVisit => ({
    id: null,
    revision: 0,
    step: 'accepted',
    outcome: null,
    check_in: null,
    fieldwork: {
        stock_counted: null,
        stock_declared: null,
        stock_note: '',
        ledgers: null,
        ledgers_note: '',
    },
    difference: null,
    photos: [],
    open_items: {},
    findings: null,
    no_access: null,
    timeline: [],
    sealed_at: null,
    seal_sha256: null,
    actions: {
        step: { url: STEP_URL, method: 'post' },
        photo: { url: PHOTO_URL, method: 'post' },
    },
    ...patch,
});

const checkedIn = (patch: Partial<FlashVisit> = {}) =>
    visit({
        id: 'v1',
        revision: 1,
        step: 'checked_in',
        check_in: {
            at: '2026-10-03T17:05:00Z',
            accuracy_m: 12,
            latitude: -1.9441,
            longitude: 30.0619,
        },
        ...patch,
    });

const site: SiteContact = {
    province: 'Kigali City',
    district: 'Gasabo',
    sector: 'Kimironko',
    cell: 'Bibare',
    street: 'KG 11 Ave',
    phone: '0788123456',
    email: 'shop@example.rw',
    address: 'KG 11 Ave, Bibare, Kimironko, Gasabo, Kigali City, Rwanda',
    map_url: 'https://www.google.com/maps/search/?api=1&query=KG%2011%20Ave',
    phone_url: 'tel:+250788123456',
    complete: true,
};

const page = (
    current: FlashVisit | null,
    contact: SiteContact | null = site,
) => {
    const props = structuredClone(liveMinimalFixture.props) as AuditorFileProps;
    props.visit = current;
    props.site = contact;

    return props;
};

const sheet = () =>
    screen.getByRole('dialog', { name: 'Gikondo Metal Works business file' });

type Sent = { url: string; init: RequestInit };

let sent: Sent[] = [];
let answers: ((init: RequestInit) => { status: number; body: unknown })[] = [];

const answer = (status: number, body: unknown) =>
    answers.push(() => ({ status, body }));

const sentBody = (index: number) =>
    JSON.parse(String(sent[index]?.init.body)) as Record<string, unknown>;

const position = (
    outcome:
        | { coords: { latitude: number; longitude: number; accuracy: number } }
        | { code: number },
) => {
    Object.defineProperty(navigator, 'geolocation', {
        configurable: true,
        value: {
            getCurrentPosition: (
                ok: (value: unknown) => void,
                fail: (error: unknown) => void,
            ) =>
                'coords' in outcome
                    ? ok(outcome)
                    : fail({ ...outcome, PERMISSION_DENIED: 1 }),
        },
    });
};

const AT_DOOR = {
    coords: { latitude: -1.9441, longitude: 30.0619, accuracy: 12 },
};

beforeEach(() => {
    inertia.reset();
    sent = [];
    answers = [];
    document.cookie = 'XSRF-TOKEN=token%3D1';
    vi.stubGlobal(
        'fetch',
        vi.fn((url: string, init: RequestInit) => {
            sent.push({ url, init });
            const next = answers.shift();

            if (next === undefined) {
                return Promise.reject(new TypeError('offline'));
            }

            const { status, body } = next(init);

            return Promise.resolve({
                ok: status >= 200 && status < 300,
                status,
                json: () =>
                    body === undefined
                        ? Promise.reject(new SyntaxError('empty'))
                        : Promise.resolve(body),
                blob: () =>
                    Promise.resolve(
                        new Blob([String(body)], { type: 'text/plain' }),
                    ),
            });
        }),
    );
    position(AT_DOOR);
});

afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
});

describe('Flash audit visit on the job', () => {
    it('shows the steps, where to go and one primary action to check in', async () => {
        render(<AuditorFile {...page(visit())} />);

        const steps = within(sheet()).getByRole('list', {
            name: 'Visit progress',
        });

        expect(within(steps).getAllByRole('listitem')).toHaveLength(5);
        expect(within(steps).getAllByRole('listitem')[0]).toHaveAttribute(
            'aria-current',
            'step',
        );
        expect(
            within(sheet()).getByText('Next: go to the business and check in'),
        ).toBeInTheDocument();
        expect(within(sheet()).getByText(site.address)).toBeInTheDocument();
        expect(
            within(sheet()).getByRole('link', { name: 'Open in Maps' }),
        ).toHaveAttribute('href', site.map_url);
        expect(
            within(sheet()).getByRole('link', { name: 'Call 0788123456' }),
        ).toHaveAttribute('href', 'tel:+250788123456');
        expect(
            within(sheet()).getByRole('link', { name: 'shop@example.rw' }),
        ).toHaveAttribute('href', 'mailto:shop@example.rw');
        expect(within(sheet()).getByRole('timer')).toBeInTheDocument();

        answer(200, { visit: checkedIn() });
        fireEvent.click(
            within(sheet()).getByRole('button', {
                name: 'Check in at the business',
            }),
        );

        expect(
            await within(sheet()).findByText(
                /^Checked in at .* \(location within 12 m\)$/u,
            ),
        ).toBeInTheDocument();
        expect(sent[0]?.url).toBe(STEP_URL);
        expect(sentBody(0)).toEqual({
            action: 'check_in',
            expected_revision: 0,
            latitude: -1.9441,
            longitude: 30.0619,
            accuracy: 12,
        });
        expect(
            (sent[0]!.init.headers as Record<string, string>)['X-XSRF-TOKEN'],
        ).toBe('token=1');
        expect(
            within(sheet()).getByRole('button', { name: 'Finish fieldwork' }),
        ).toBeInTheDocument();
    });

    it('says how to allow location when the device refuses or cannot find it', async () => {
        position({ code: 1 });
        const { unmount } = render(<AuditorFile {...page(visit())} />);

        fireEvent.click(
            within(sheet()).getByRole('button', {
                name: 'Check in at the business',
            }),
        );

        expect(
            await within(sheet()).findByText(/^Location access is blocked\./u),
        ).toBeInTheDocument();
        expect(sent).toHaveLength(0);
        unmount();

        position({ code: 2 });
        render(<AuditorFile {...page(visit())} />);
        fireEvent.click(
            within(sheet()).getByRole('button', {
                name: 'Check in at the business',
            }),
        );

        expect(
            await within(sheet()).findByText(
                /^Your location couldn't be found\./u,
            ),
        ).toBeInTheDocument();
    });

    it('words a device with no location at all, and the server refusing the fix', async () => {
        Object.defineProperty(navigator, 'geolocation', {
            configurable: true,
            value: undefined,
        });
        const { unmount } = render(<AuditorFile {...page(visit())} />);

        fireEvent.click(
            within(sheet()).getByRole('button', {
                name: 'Check in at the business',
            }),
        );

        expect(
            await within(sheet()).findByText(
                /^This device can't share its location\./u,
            ),
        ).toBeInTheDocument();
        unmount();

        position(AT_DOOR);
        answer(422, {
            code: 'FLASH_VISIT_LOCATION_IMPRECISE',
            errors: { location: ['Your location is not precise enough.'] },
        });
        render(<AuditorFile {...page(visit())} />);
        fireEvent.click(
            within(sheet()).getByRole('button', {
                name: 'Check in at the business',
            }),
        );

        expect(
            await within(sheet()).findByText(
                'Your location is not precise enough.',
            ),
        ).toBeInTheDocument();
    });

    it('autosaves the fieldwork, shows the stock difference and lists what the server still needs', async () => {
        vi.useFakeTimers({ shouldAdvanceTime: true });
        render(<AuditorFile {...page(checkedIn())} />);

        fireEvent.change(
            within(sheet()).getByLabelText('Counted value (RWF)'),
            { target: { value: '1,200,000' } },
        );
        fireEvent.change(
            within(sheet()).getByLabelText('Declared value (RWF)'),
            { target: { value: '1500000' } },
        );

        expect(
            within(sheet()).getByText('Difference: RWF −300,000'),
        ).toBeInTheDocument();
        expect(within(sheet()).getByText('Saving…')).toBeInTheDocument();

        answer(200, {
            visit: checkedIn({
                revision: 2,
                fieldwork: {
                    stock_counted: '1200000',
                    stock_declared: '1500000',
                    stock_note: '',
                    ledgers: null,
                    ledgers_note: '',
                },
            }),
        });
        await act(async () => {
            await vi.advanceTimersByTimeAsync(1600);
        });

        expect(sent).toHaveLength(1);
        expect(sentBody(0)).toMatchObject({
            action: 'save_fieldwork',
            expected_revision: 1,
            stock_counted: '1200000',
            stock_declared: '1500000',
        });
        expect(await within(sheet()).findByText('Saved')).toBeInTheDocument();

        fireEvent.change(
            within(sheet()).getByLabelText('Explain the difference (required)'),
            { target: { value: 'Sold two sacks this morning.' } },
        );
        fireEvent.click(
            within(sheet()).getByRole('radio', { name: 'I found exceptions' }),
        );
        fireEvent.change(
            within(sheet()).getByLabelText(
                'Describe the exceptions (required)',
            ),
            { target: { value: 'A receipt book is missing.' } },
        );
        answer(422, { code: 'FLASH_VISIT_INPUT_INVALID', errors: {} });
        await act(async () => {
            await vi.advanceTimersByTimeAsync(1600);
        });
        expect(
            await within(sheet()).findByText(
                'Not saved. Check your connection.',
            ),
        ).toBeInTheDocument();

        /* An autosave that gets no answer at all says it is not saved. */
        fireEvent.change(
            within(sheet()).getByLabelText('Counted value (RWF)'),
            { target: { value: '7' } },
        );
        await act(async () => {
            await vi.advanceTimersByTimeAsync(1600);
        });
        expect(
            await within(sheet()).findByText(
                'Not saved. Check your connection.',
            ),
        ).toBeInTheDocument();

        /* Clearing both figures and finishing at once sends the step, not the pending autosave. */
        fireEvent.change(
            within(sheet()).getByLabelText('Counted value (RWF)'),
            { target: { value: '' } },
        );
        fireEvent.change(
            within(sheet()).getByLabelText('Declared value (RWF)'),
            { target: { value: '' } },
        );
        answer(422, {
            code: 'FLASH_VISIT_FIELDWORK_OPEN',
            errors: {
                photos: [
                    'Take the premises and stock photos with the in-app camera.',
                ],
                stock_counted: ['Enter the value of the stock you counted.'],
            },
        });
        fireEvent.click(
            within(sheet()).getByRole('button', { name: 'Finish fieldwork' }),
        );

        expect(
            await within(sheet()).findByText(
                'Take the premises and stock photos with the in-app camera.',
            ),
        ).toBeInTheDocument();
        expect(
            within(sheet()).getByText(
                'Enter the value of the stock you counted.',
            ),
        ).toBeInTheDocument();
        expect(sentBody(sent.length - 1)).toMatchObject({
            action: 'complete_fieldwork',
            stock_counted: null,
            stock_declared: null,
            ledgers: 'exceptions',
        });
        await act(async () => {
            await vi.advanceTimersByTimeAsync(1600);
        });
        expect(sentBody(sent.length - 1).action).toBe('complete_fieldwork');
    });

    it('reads a matching stock count as no difference and a reconciled ledger needs no note', () => {
        render(
            <AuditorFile
                {...page(
                    checkedIn({
                        fieldwork: {
                            stock_counted: '500000',
                            stock_declared: '500000',
                            stock_note: '',
                            ledgers: 'reconciled',
                            ledgers_note: '',
                        },
                    }),
                )}
            />,
        );

        expect(within(sheet()).getByText('No difference')).toBeInTheDocument();
        expect(
            within(sheet()).queryByLabelText(
                'Explain the difference (required)',
            ),
        ).not.toBeInTheDocument();
        expect(
            within(sheet()).queryByLabelText(
                'Describe the exceptions (required)',
            ),
        ).not.toBeInTheDocument();
    });

    it('takes photos only from the live camera, adding the live location', async () => {
        const stop = vi.fn();
        Object.defineProperty(navigator, 'mediaDevices', {
            configurable: true,
            value: {
                getUserMedia: vi.fn(() =>
                    Promise.resolve({ getTracks: () => [{ stop }] }),
                ),
            },
        });
        const play = vi
            .spyOn(HTMLMediaElement.prototype, 'play')
            .mockResolvedValue(undefined);
        Object.defineProperty(HTMLVideoElement.prototype, 'videoWidth', {
            configurable: true,
            get: () => 3200,
        });
        Object.defineProperty(HTMLVideoElement.prototype, 'videoHeight', {
            configurable: true,
            get: () => 2400,
        });
        vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
            null,
        );
        vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(
            (callback) => callback(new Blob(['jpeg'], { type: 'image/jpeg' })),
        );
        render(<AuditorFile {...page(checkedIn())} />);

        expect(
            within(sheet()).queryByRole('button', { name: /^Choose/u }),
        ).not.toBeInTheDocument();

        fireEvent.click(
            within(sheet()).getByRole('button', { name: /^Premises/u }),
        );
        const camera = await screen.findByRole('dialog', {
            name: 'Photo: Premises',
        });
        await waitFor(() =>
            expect(
                within(camera).getByRole('button', { name: 'Take photo' }),
            ).toBeEnabled(),
        );
        expect(play).toHaveBeenCalled();

        answer(200, {
            visit: checkedIn({
                revision: 2,
                photos: [
                    {
                        id: 'p1',
                        label: 'premises',
                        captured_at: '2026-10-03T17:06:00Z',
                        distance_m: 4,
                        url: `${PHOTO_URL}/p1`,
                    },
                ],
            }),
        });
        fireEvent.click(
            within(camera).getByRole('button', { name: 'Take photo' }),
        );

        await waitFor(() =>
            expect(
                screen.queryByRole('dialog', { name: 'Photo: Premises' }),
            ).not.toBeInTheDocument(),
        );
        expect(stop).toHaveBeenCalled();
        expect(sent[0]?.url).toBe(PHOTO_URL);
        const form = sent[0]?.init.body as FormData;
        expect(form.get('label')).toBe('premises');
        expect(form.get('latitude')).toBe('-1.9441');
        expect(form.get('accuracy')).toBe('12');
        expect(form.get('photo')).toBeInstanceOf(Blob);
        expect(
            (sent[0]!.init.headers as Record<string, string>)['Content-Type'],
        ).toBeUndefined();
        expect(
            within(sheet()).getByRole('img', {
                name: /^Premises photo taken at /u,
            }),
        ).toHaveAttribute('src', `${PHOTO_URL}/p1`);

        /* A refused photo keeps the camera open and shows why. */
        fireEvent.click(
            within(sheet()).getByRole('button', { name: /^Stock/u }),
        );
        const again = await screen.findByRole('dialog', {
            name: 'Photo: Stock',
        });
        await waitFor(() =>
            expect(
                within(again).getByRole('button', { name: 'Take photo' }),
            ).toBeEnabled(),
        );
        answer(422, {
            code: 'FLASH_VISIT_OUTSIDE_PREMISES',
            errors: {
                photo: [
                    'This photo was taken 900 m from where you checked in.',
                ],
            },
        });
        fireEvent.click(
            within(again).getByRole('button', { name: 'Take photo' }),
        );

        /* The refusal is worded inside the camera sheet, beside the shutter (#923). */
        expect(await within(again).findByRole('alert')).toHaveTextContent(
            'This photo was taken 900 m from where you checked in.',
        );
        expect(
            screen.getByRole('dialog', { name: 'Photo: Stock' }),
        ).toBeInTheDocument();

        /* No answer at all reads as the network. */
        fireEvent.click(
            within(again).getByRole('button', { name: 'Take photo' }),
        );
        expect(
            await within(again).findByText(/^That didn't go through\./u),
        ).toBeInTheDocument();

        fireEvent.click(within(again).getByRole('button', { name: 'Close' }));
        expect(
            screen.queryByRole('dialog', { name: 'Photo: Stock' }),
        ).not.toBeInTheDocument();
    });

    it('says when the camera is blocked or missing', async () => {
        Object.defineProperty(navigator, 'mediaDevices', {
            configurable: true,
            value: {
                getUserMedia: vi.fn(() => Promise.reject(new Error('no'))),
            },
        });
        const { unmount } = render(<AuditorFile {...page(checkedIn())} />);

        fireEvent.click(
            within(sheet()).getByRole('button', { name: /^Records/u }),
        );
        expect(
            await screen.findByText(/^Camera access was blocked\./u),
        ).toBeInTheDocument();
        unmount();

        Object.defineProperty(navigator, 'mediaDevices', {
            configurable: true,
            value: undefined,
        });
        render(<AuditorFile {...page(checkedIn())} />);
        fireEvent.click(
            within(sheet()).getByRole('button', { name: /^Other/u }),
        );

        expect(
            await screen.findByText(
                /^This device or browser can't open the camera\./u,
            ),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Take photo' }),
        ).toBeDisabled();
    });

    it('stops a camera that starts after the partner already closed it', async () => {
        let resolve: (stream: unknown) => void = () => undefined;
        const stop = vi.fn();
        Object.defineProperty(navigator, 'mediaDevices', {
            configurable: true,
            value: {
                getUserMedia: vi.fn(
                    () => new Promise((done) => (resolve = done)),
                ),
            },
        });
        render(<AuditorFile {...page(checkedIn())} />);

        fireEvent.click(
            within(sheet()).getByRole('button', { name: /^Other/u }),
        );
        const camera = await screen.findByRole('dialog', {
            name: 'Photo: Other',
        });
        expect(
            within(camera).getByText('Starting the camera…'),
        ).toBeInTheDocument();
        fireEvent.click(within(camera).getByRole('button', { name: 'Close' }));
        await act(async () => {
            resolve({ getTracks: () => [{ stop }] });
            await Promise.resolve();
        });

        expect(stop).toHaveBeenCalled();
    });

    it('records findings, then seals with a confirmation and offers the way back to jobs', async () => {
        const { rerender } = render(
            <AuditorFile
                {...page(checkedIn({ revision: 5, step: 'fieldwork' }))}
            />,
        );

        expect(within(sheet()).getByText('Pass')).toBeInTheDocument();
        fireEvent.click(within(sheet()).getByRole('radio', { name: /^Fail/u }));
        fireEvent.change(
            within(sheet()).getByLabelText(
                'Summary (required for a concern or fail)',
            ),
            { target: { value: 'Stock is a fraction of the records.' } },
        );
        answer(200, {
            visit: checkedIn({
                revision: 6,
                step: 'findings',
                outcome: 'fail',
                findings: {
                    outcome: 'fail',
                    summary: 'Stock is a fraction of the records.',
                },
            }),
        });
        fireEvent.click(
            within(sheet()).getByRole('button', { name: 'Record findings' }),
        );

        expect(
            await within(sheet()).findByText(/^A fail is a red flag/u),
        ).toBeInTheDocument();
        expect(sentBody(0)).toEqual({
            action: 'findings',
            expected_revision: 5,
            outcome: 'fail',
            summary: 'Stock is a fraction of the records.',
        });

        answer(422, {
            code: 'FLASH_VISIT_INPUT_INVALID',
            errors: { confirm: 'Confirm before you seal.' },
        });
        fireEvent.click(
            within(sheet()).getByRole('button', { name: 'Seal the visit' }),
        );
        expect(
            await within(sheet()).findByText('Confirm before you seal.'),
        ).toBeInTheDocument();

        fireEvent.click(within(sheet()).getByRole('checkbox'));
        answer(200, {
            visit: checkedIn({
                revision: 7,
                step: 'sealed',
                outcome: 'fail',
                sealed_at: '2026-10-03T18:00:00Z',
                seal_sha256: 'a'.repeat(64),
                findings: {
                    outcome: 'fail',
                    summary: 'Stock is a fraction of the records.',
                },
            }),
        });
        fireEvent.click(
            within(sheet()).getByRole('button', { name: 'Seal the visit' }),
        );

        expect(
            await within(sheet()).findByText('Visit sealed'),
        ).toBeInTheDocument();
        expect(sentBody(2)).toEqual({
            action: 'seal',
            expected_revision: 6,
            confirm: true,
        });
        /* Sealing ends the job, so the page reloads and it leaves In progress at once (#921). */
        expect(inertia.reloads).toHaveLength(1);
        expect(
            within(sheet()).getByText(/^Recorded as a red flag\./u),
        ).toBeInTheDocument();
        expect(
            within(sheet()).getByText('Seal aaaaaaaaaaaaaaaa'),
        ).toBeInTheDocument();
        expect(
            within(sheet()).getByRole('link', { name: 'Back to jobs' }),
        ).toBeInTheDocument();
        expect(within(sheet()).queryByRole('timer')).not.toBeInTheDocument();
        expect(
            within(sheet()).queryByText(site.address),
        ).not.toBeInTheDocument();
        /* A finished visit offers no conflict to declare and nothing left to clear on site (QA #929). */
        expect(
            within(sheet()).queryByRole('button', {
                name: 'Declare a conflict',
            }),
        ).not.toBeInTheDocument();
        expect(
            within(sheet()).queryByText('What you must clear on site'),
        ).not.toBeInTheDocument();

        /* A fresher page from another device replaces the one held; an older one does not. */
        rerender(
            <AuditorFile
                {...page(checkedIn({ revision: 3, step: 'fieldwork' }))}
            />,
        );
        expect(within(sheet()).getByText('Visit sealed')).toBeInTheDocument();
        rerender(
            <AuditorFile
                {...page(checkedIn({ revision: 9, step: 'checked_in' }))}
            />,
        );
        expect(
            within(sheet()).getByRole('button', { name: 'Finish fieldwork' }),
        ).toBeInTheDocument();
    });

    it('shows only the current step and folds the business file away once on site', () => {
        const { rerender } = render(
            <AuditorFile
                {...page(
                    checkedIn({
                        revision: 5,
                        step: 'fieldwork',
                        fieldwork: {
                            stock_counted: '1200000',
                            stock_declared: '1500000',
                            stock_note: '',
                            ledgers: 'reconciled',
                            ledgers_note: '',
                        },
                    }),
                )}
            />,
        );

        expect(
            within(sheet()).queryByRole('region', { name: 'Where to go' }),
        ).not.toBeInTheDocument();
        expect(
            within(sheet()).queryByRole('region', {
                name: 'Check everything before you seal',
            }),
        ).not.toBeInTheDocument();
        expect(
            within(sheet()).getByText('Business file and history'),
        ).toBeVisible();
        expect(
            within(sheet()).getByRole('heading', { name: 'The raise' }),
        ).not.toBeVisible();

        rerender(
            <AuditorFile
                {...page(
                    checkedIn({
                        revision: 6,
                        step: 'findings',
                        outcome: 'pass',
                        findings: { outcome: 'pass', summary: '' },
                    }),
                )}
            />,
        );
        expect(
            within(sheet()).getByRole('region', {
                name: 'Check everything before you seal',
            }),
        ).toBeInTheDocument();
    });

    it('offers pinning only while working on site and reads the pins back before the seal (#954)', () => {
        const pinned = {
            id: 'site1',
            label: 'Gikondo yard',
            street: 'KK 15 Rd',
            district: 'Kicukiro',
            latitude: '-1.9700',
            longitude: '30.0800',
            accuracy_m: 9,
            sells_direct: false,
            pinned_at: '2026-10-03T17:20:00Z',
            close: {
                url: '/auditor/jobs/a/sites/site1/close',
                method: 'post' as const,
            },
        };
        const withPins = (current: FlashVisit) => {
            const props = page(current);
            props.pins = {
                business_id: 'b',
                district: 'Kicukiro',
                districts: ['Kicukiro'],
                sites: [pinned],
                pin: { url: '/auditor/jobs/a/sites', method: 'post' },
            };

            return props;
        };
        const pinsCard = () =>
            within(sheet()).queryByRole('region', {
                name: 'Business sites on the map',
            });
        const { rerender } = render(
            <AuditorFile {...withPins(checkedIn({ revision: 2 }))} />,
        );
        expect(pinsCard()).toBeInTheDocument();

        rerender(
            <AuditorFile
                {...withPins(checkedIn({ revision: 3, step: 'fieldwork' }))}
            />,
        );
        expect(pinsCard()).not.toBeInTheDocument();

        rerender(
            <AuditorFile
                {...withPins(
                    checkedIn({
                        revision: 4,
                        step: 'findings',
                        photos: [
                            {
                                id: 'p1',
                                label: 'stock' as const,
                                captured_at: '2026-10-03T17:10:00Z',
                                distance_m: 4,
                                url: `${PHOTO_URL}/p1`,
                            },
                        ],
                        findings: { outcome: 'pass', summary: '' },
                    }),
                )}
            />,
        );
        expect(pinsCard()).not.toBeInTheDocument();
        const review = within(sheet()).getByRole('region', {
            name: 'Check everything before you seal',
        });
        expect(
            within(review).getByText('Gikondo yard: KK 15 Rd, Kicukiro'),
        ).toBeInTheDocument();
        expect(within(review).getByText(/^Stock ·/u)).toBeInTheDocument();
    });

    it('reads back a visit whose only record so far is a pinned site', () => {
        const props = page(checkedIn({ revision: 4, step: 'findings' }));
        props.pins = {
            business_id: 'b',
            district: 'Kicukiro',
            districts: ['Kicukiro'],
            sites: [
                {
                    id: 'site1',
                    label: 'Gikondo yard',
                    street: 'KK 15 Rd',
                    district: 'Kicukiro',
                    latitude: '-1.9700',
                    longitude: '30.0800',
                    accuracy_m: 9,
                    sells_direct: false,
                    pinned_at: '2026-10-03T17:20:00Z',
                    close: {
                        url: '/auditor/jobs/a/sites/site1/close',
                        method: 'post',
                    },
                },
            ],
            pin: { url: '/auditor/jobs/a/sites', method: 'post' },
        };
        render(<AuditorFile {...props} />);

        expect(
            within(sheet()).getByText('Gikondo yard: KK 15 Rd, Kicukiro'),
        ).toBeInTheDocument();
    });

    it('shows the full record for review on the seal step, and on the sealed visit (#925)', () => {
        const recorded = {
            fieldwork: {
                stock_counted: '1200000',
                stock_declared: '1500000',
                stock_note: 'Two sacks sold this morning.',
                ledgers: 'exceptions' as const,
                ledgers_note: 'One receipt book missing.',
            },
            difference: '-300000',
            photos: [
                {
                    id: 'p1',
                    label: 'premises' as const,
                    captured_at: '2026-10-03T17:10:00Z',
                    distance_m: 4,
                    url: `${PHOTO_URL}/p1`,
                },
            ],
        };
        const { rerender } = render(
            <AuditorFile
                {...page(
                    checkedIn({
                        revision: 5,
                        step: 'findings',
                        ...recorded,
                        findings: {
                            outcome: 'concern',
                            summary: 'Stock lower than declared.',
                        },
                    }),
                )}
            />,
        );
        const recap = () =>
            within(sheet()).getByRole('region', {
                name: 'Check everything before you seal',
            });
        expect(
            within(recap()).getByText('Stock lower than declared.'),
        ).toBeInTheDocument();

        expect(
            within(recap()).getByText(
                /^Counted RWF 1,200,000 · declared RWF 1,500,000/u,
            ),
        ).toHaveTextContent('Difference: RWF −300,000');
        expect(
            within(recap()).getByText('Two sacks sold this morning.'),
        ).toBeInTheDocument();
        expect(
            within(recap()).getByText('I found exceptions'),
        ).toBeInTheDocument();
        expect(
            within(recap()).getByText('One receipt book missing.'),
        ).toBeInTheDocument();
        expect(within(recap()).getByRole('link')).toHaveAttribute(
            'href',
            `${PHOTO_URL}/p1`,
        );

        rerender(
            <AuditorFile
                {...page(
                    checkedIn({
                        revision: 8,
                        step: 'sealed',
                        outcome: 'concern',
                        sealed_at: '2026-10-03T18:00:00Z',
                        seal_sha256: 'b'.repeat(64),
                        findings: {
                            outcome: 'concern',
                            summary: 'Records lag the till.',
                        },
                        actions: null,
                        ...recorded,
                        fieldwork: {
                            ...recorded.fieldwork,
                            stock_declared: null,
                            stock_note: '',
                            ledgers: 'reconciled',
                            ledgers_note: '',
                        },
                        difference: '0',
                    }),
                    null,
                )}
            />,
        );
        const sealedRecap = () =>
            within(sheet()).getByRole('region', { name: 'What you recorded' });
        expect(
            within(sealedRecap()).getByText(/declared RWF —/u),
        ).toHaveTextContent('No difference');
        expect(
            within(sealedRecap()).getByText('They agree with the statements'),
        ).toBeInTheDocument();
        expect(
            within(sealedRecap()).getByText('Records lag the till.'),
        ).toBeInTheDocument();
    });

    it('keeps a visit with nothing recorded free of a recap', () => {
        render(
            <AuditorFile
                {...page(
                    checkedIn({
                        revision: 4,
                        step: 'sealed',
                        outcome: 'no_access',
                        sealed_at: '2026-10-03T18:00:00Z',
                        actions: null,
                    }),
                    null,
                )}
            />,
        );

        expect(
            within(sheet()).queryByRole('heading', {
                name: 'What you recorded',
            }),
        ).not.toBeInTheDocument();
    });

    it('says when only the district is on file, and where to ask (#922)', () => {
        render(
            <AuditorFile
                {...page(visit(), {
                    ...site,
                    sector: '',
                    cell: '',
                    street: '',
                    phone: '',
                    phone_url: null,
                    address: 'Gasabo, Kigali City, Rwanda',
                    complete: false,
                })}
            />,
        );

        expect(within(sheet()).getByRole('note')).toHaveTextContent(
            /^Only the district is on file for this business\./u,
        );
        expect(
            within(sheet()).getByRole('link', { name: 'info@rozine.rw' }),
        ).toHaveAttribute('href', 'mailto:info@rozine.rw');
        expect(
            within(sheet()).queryByRole('link', { name: /^Call/u }),
        ).not.toBeInTheDocument();
    });

    it('shows a sealed pass as done, with nothing left to do', () => {
        render(
            <AuditorFile
                {...page(
                    checkedIn({
                        revision: 4,
                        step: 'sealed',
                        outcome: 'pass',
                        sealed_at: '2026-10-03T18:00:00Z',
                        seal_sha256: null,
                    }),
                    null,
                )}
            />,
        );

        expect(
            within(sheet()).getByText(/^Rozine's team has your record\./u),
        ).toBeInTheDocument();
        expect(
            within(sheet()).queryByRole('button', { name: /visit|findings/u }),
        ).not.toBeInTheDocument();
    });

    it('reports a business that could not be accessed as a red flag', async () => {
        render(<AuditorFile {...page(visit())} />);

        fireEvent.click(
            within(sheet()).getByRole('button', {
                name: "Couldn't access the business?",
            }),
        );
        expect(
            within(sheet()).getByRole('button', { name: 'Report no access' }),
        ).toBeInTheDocument();
        fireEvent.click(
            within(sheet()).getByRole('button', { name: 'Cancel, I got in' }),
        );
        expect(
            within(sheet()).getByRole('button', {
                name: 'Check in at the business',
            }),
        ).toBeInTheDocument();

        fireEvent.click(
            within(sheet()).getByRole('button', {
                name: "Couldn't access the business?",
            }),
        );
        fireEvent.click(
            within(sheet()).getByRole('radio', { name: 'I was refused entry' }),
        );
        fireEvent.change(
            within(sheet()).getByLabelText('What happened (required)'),
            {
                target: { value: 'The manager refused entry.' },
            },
        );
        answer(200, {
            visit: visit({
                id: 'v1',
                revision: 1,
                step: 'sealed',
                outcome: 'no_access',
                no_access: {
                    reason: 'refused',
                    note: 'The manager refused entry.',
                    at: '2026-10-03T18:00:00Z',
                },
                sealed_at: '2026-10-03T18:00:00Z',
            }),
        });
        fireEvent.click(
            within(sheet()).getByRole('button', { name: 'Report no access' }),
        );

        expect(
            await within(sheet()).findByText('Visit sealed'),
        ).toBeInTheDocument();
        expect(sentBody(0)).toEqual({
            action: 'no_access',
            expected_revision: 0,
            latitude: -1.9441,
            longitude: 30.0619,
            accuracy: 12,
            reason: 'refused',
            note: 'The manager refused entry.',
        });
        expect(
            within(sheet()).getByText("Couldn't access the business"),
        ).toBeInTheDocument();
    });

    it('keeps the no-access form open when the server refuses it and words other refusals', async () => {
        render(<AuditorFile {...page(visit())} />);

        fireEvent.click(
            within(sheet()).getByRole('button', {
                name: "Couldn't access the business?",
            }),
        );
        answer(422, {
            code: 'FLASH_VISIT_INPUT_INVALID',
            errors: {
                reason: ['Say why you could not get in.'],
                note: ['Say what you saw and who you spoke to.'],
            },
        });
        fireEvent.click(
            within(sheet()).getByRole('button', { name: 'Report no access' }),
        );

        expect(
            await within(sheet()).findByText('Say why you could not get in.'),
        ).toBeInTheDocument();
        expect(
            within(sheet()).getByText('Say what you saw and who you spoke to.'),
        ).toBeInTheDocument();

        answer(409, { code: 'VERSION_CONFLICT' });
        fireEvent.click(
            within(sheet()).getByRole('button', { name: 'Report no access' }),
        );
        expect(
            await within(sheet()).findByText(
                /^This visit changed on another device\./u,
            ),
        ).toBeInTheDocument();

        answer(500, undefined);
        fireEvent.click(
            within(sheet()).getByRole('button', { name: 'Report no access' }),
        );
        expect(
            await within(sheet()).findByText(/^That didn't go through\./u),
        ).toBeInTheDocument();

        /* No answer at all reads as the network. */
        fireEvent.click(
            within(sheet()).getByRole('button', { name: 'Report no access' }),
        );
        expect(
            await within(sheet()).findByText(/^That didn't go through\./u),
        ).toBeInTheDocument();
    });

    it('sends nothing when the visit offers no route, and shows the address on other work', () => {
        render(<AuditorFile {...page(null)} />);

        expect(within(sheet()).getByText(site.address)).toBeInTheDocument();
        expect(
            within(sheet()).queryByRole('list', { name: 'Visit progress' }),
        ).not.toBeInTheDocument();
    });

    it('does nothing when a step is pressed with no route to send it to', async () => {
        render(<AuditorFile {...page(checkedIn({ actions: null }))} />);

        fireEvent.change(
            within(sheet()).getByLabelText('Counted value (RWF)'),
            {
                target: { value: '10' },
            },
        );
        fireEvent.click(
            within(sheet()).getByRole('button', { name: 'Finish fieldwork' }),
        );
        await act(async () => {
            await Promise.resolve();
        });

        expect(sent).toHaveLength(0);
    });
});

describe('Submitted documents in the in-app viewer', () => {
    const withDocuments = () => {
        const props = page(null);
        props.file = {
            ...props.file,
            documents: [
                {
                    id: 'd1',
                    filename: 'statement-2026-08.pdf',
                    open: {
                        url: `/auditor/jobs/${JOB}/statements/d1`,
                        method: 'get',
                    },
                    kind: 'statement',
                    format: 'pdf',
                    status: 'parsed',
                    received_on: '2026-09-01',
                    records: null,
                },
                {
                    id: 'd2',
                    open: {
                        url: `/auditor/jobs/${JOB}/statements/d2`,
                        method: 'get',
                    },
                    kind: 'statement',
                    format: 'csv',
                    status: 'present',
                    received_on: '2026-09-02',
                    records: 3,
                },
                {
                    kind: 'statement',
                    format: 'csv',
                    status: 'present',
                    received_on: '2026-09-03',
                    records: null,
                },
            ],
        } as AuditorFileProps['file'];

        return props;
    };

    it('opens a PDF from memory and a CSV as text, each with a download link', async () => {
        const created = vi.fn(() => 'blob:statement');
        const revoked = vi.fn();
        vi.stubGlobal(
            'URL',
            Object.assign(URL, {
                createObjectURL: created,
                revokeObjectURL: revoked,
            }),
        );
        render(<AuditorFile {...withDocuments()} />);

        expect(
            within(sheet()).getAllByRole('button', { name: /^Open/u }),
        ).toHaveLength(2);

        answer(200, '%PDF-1.7');
        fireEvent.click(
            within(sheet()).getByRole('button', {
                name: 'Open Statement (PDF)',
            }),
        );
        /* The viewer names the document as the list does, never by its storage name (#925). */
        const pdf = screen.getByRole('dialog', {
            name: /^Statement \(PDF\) · Received /u,
        });
        expect(
            within(pdf).getByText('Opening the document…'),
        ).toBeInTheDocument();
        expect(
            await within(pdf).findByTitle(/^Statement \(PDF\) · Received /u),
        ).toHaveAttribute('src', 'blob:statement');
        expect(sent[0]?.url).toBe(`/auditor/jobs/${JOB}/statements/d1`);
        expect(
            within(pdf).getByRole('link', { name: 'Download' }),
        ).toHaveAttribute('href', `/auditor/jobs/${JOB}/statements/d1`);
        fireEvent.click(within(pdf).getByRole('button', { name: 'Close' }));
        expect(revoked).toHaveBeenCalledWith('blob:statement');

        answer(200, 'date,amount\n2026-08-01,5000');
        fireEvent.click(
            within(sheet()).getByRole('button', {
                name: 'Open Statement (CSV)',
            }),
        );
        const csv = screen.getByRole('dialog', {
            name: /^Statement \(CSV\) · Received /u,
        });
        /* A CSV reads as a table: its first row the header, numbers to the right. */
        expect(
            await within(csv).findByRole('columnheader', { name: 'amount' }),
        ).toBeInTheDocument();
        expect(within(csv).getByRole('cell', { name: '5000' })).toHaveClass(
            'text-right',
        );
        expect(
            within(csv).getByRole('cell', { name: '2026-08-01' }),
        ).not.toHaveClass('text-right');
    });

    it('says when a document cannot be opened, and drops a late answer once closed', async () => {
        render(<AuditorFile {...withDocuments()} />);

        answer(403, 'no');
        fireEvent.click(
            within(sheet()).getByRole('button', {
                name: 'Open Statement (PDF)',
            }),
        );
        expect(
            await screen.findByText(
                "This document couldn't be opened. Try Download instead.",
            ),
        ).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Close' }));

        let release: () => void = () => undefined;
        answers.push(() => ({ status: 200, body: 'late' }));
        const held = new Promise<void>((done) => (release = done));
        const original = globalThis.fetch;
        vi.stubGlobal(
            'fetch',
            vi.fn(async (url: string, init: RequestInit) => {
                await held;

                return original(url, init);
            }),
        );
        fireEvent.click(
            within(sheet()).getByRole('button', {
                name: 'Open Statement (CSV)',
            }),
        );
        fireEvent.click(screen.getByRole('button', { name: 'Close' }));
        await act(async () => {
            release();
            await Promise.resolve();
        });

        expect(
            screen.queryByRole('dialog', { name: 'Statement (CSV)' }),
        ).not.toBeInTheDocument();

        /* A failure that arrives after closing is dropped too. */
        let fail: () => void = () => undefined;
        vi.stubGlobal(
            'fetch',
            vi.fn(
                () =>
                    new Promise((_, reject) => {
                        fail = () => reject(new Error('late'));
                    }),
            ),
        );
        fireEvent.click(
            within(sheet()).getByRole('button', {
                name: 'Open Statement (CSV)',
            }),
        );
        fireEvent.click(screen.getByRole('button', { name: 'Close' }));
        await act(async () => {
            fail();
            await new Promise((done) => setTimeout(done, 0));
        });
        expect(
            screen.queryByText(
                "This document couldn't be opened. Try Download instead.",
            ),
        ).not.toBeInTheDocument();
    });
});

describe('Flash audit visit edges', () => {
    const liveCamera = (width: number, blob: Blob | null) => {
        Object.defineProperty(navigator, 'mediaDevices', {
            configurable: true,
            value: {
                getUserMedia: vi.fn(() =>
                    Promise.resolve({ getTracks: () => [{ stop: vi.fn() }] }),
                ),
            },
        });
        vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(
            undefined,
        );
        Object.defineProperty(HTMLVideoElement.prototype, 'videoWidth', {
            configurable: true,
            get: () => width,
        });
        Object.defineProperty(HTMLVideoElement.prototype, 'videoHeight', {
            configurable: true,
            get: () => width,
        });
        vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
            null,
        );
        vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(
            (callback) => callback(blob),
        );
    };

    const shoot = async () => {
        fireEvent.click(
            within(sheet()).getByRole('button', { name: /^Other/u }),
        );
        const camera = await screen.findByRole('dialog', {
            name: 'Photo: Other',
        });
        await waitFor(() =>
            expect(
                within(camera).getByRole('button', { name: 'Take photo' }),
            ).toBeEnabled(),
        );
        fireEvent.click(
            within(camera).getByRole('button', { name: 'Take photo' }),
        );
        await act(async () => {
            await Promise.resolve();
        });

        return camera;
    };

    it('takes nothing before the camera has a picture, or when the still fails', async () => {
        liveCamera(0, new Blob(['x']));
        const { unmount } = render(<AuditorFile {...page(checkedIn())} />);
        expect(await shoot()).toBeInTheDocument();
        expect(sent).toHaveLength(0);
        unmount();

        liveCamera(800, null);
        render(<AuditorFile {...page(checkedIn())} />);
        expect(await shoot()).toBeInTheDocument();
        expect(sent).toHaveLength(0);
    });

    it('says it is getting the location while the fix is still coming', async () => {
        Object.defineProperty(navigator, 'geolocation', {
            configurable: true,
            value: { getCurrentPosition: () => undefined },
        });
        const { unmount } = render(<AuditorFile {...page(visit())} />);
        fireEvent.click(
            within(sheet()).getByRole('button', {
                name: 'Check in at the business',
            }),
        );
        expect(
            await within(sheet()).findByRole('button', {
                name: 'Getting your location…',
            }),
        ).toBeDisabled();
        unmount();

        liveCamera(800, new Blob(['x']));
        render(<AuditorFile {...page(checkedIn())} />);
        const camera = await shoot();
        expect(
            within(camera).getByRole('button', {
                name: 'Getting your location…',
            }),
        ).toBeDisabled();
        expect(sent).toHaveLength(0);
    });

    it('says the photo is saving once the location is in and the upload is on its way', async () => {
        liveCamera(800, new Blob(['x']));
        position(AT_DOOR);
        vi.stubGlobal(
            'fetch',
            vi.fn(() => new Promise(() => undefined)),
        );
        render(<AuditorFile {...page(checkedIn())} />);

        const camera = await shoot();

        expect(
            await within(camera).findByRole('button', { name: 'Saving…' }),
        ).toBeDisabled();
    });

    it('words a refused location fix inside the open camera sheet', async () => {
        liveCamera(800, new Blob(['x']));
        position({ code: 1 });
        render(<AuditorFile {...page(checkedIn())} />);

        const camera = await shoot();

        expect(await within(camera).findByRole('alert')).toHaveTextContent(
            /^Location access is blocked\./u,
        );
        expect(sent).toHaveLength(0);
    });

    it('sends no photo when the visit offers no route for it', async () => {
        liveCamera(800, new Blob(['x']));
        render(<AuditorFile {...page(checkedIn({ actions: null }))} />);

        expect(await shoot()).toBeInTheDocument();
        expect(sent).toHaveLength(0);
    });

    it('drops a pending autosave when the page closes, and sends without a token cookie', async () => {
        vi.useFakeTimers({ shouldAdvanceTime: true });
        const { unmount } = render(<AuditorFile {...page(checkedIn())} />);
        fireEvent.change(
            within(sheet()).getByLabelText('Counted value (RWF)'),
            {
                target: { value: '5' },
            },
        );
        unmount();
        await act(async () => {
            await vi.advanceTimersByTimeAsync(1600);
        });
        expect(sent).toHaveLength(0);

        document.cookie = 'XSRF-TOKEN=; expires=Thu, 01 Jan 1970 00:00:00 GMT';
        answer(200, { visit: checkedIn() });
        render(<AuditorFile {...page(visit())} />);
        fireEvent.click(
            within(sheet()).getByRole('button', {
                name: 'Check in at the business',
            }),
        );
        await waitFor(() => expect(sent).toHaveLength(1));
        expect(
            (sent[0]!.init.headers as Record<string, string>)['X-XSRF-TOKEN'],
        ).toBeUndefined();
    });

    it('confirms a pass or concern before sealing without the red-flag warning', () => {
        render(
            <AuditorFile
                {...page(
                    checkedIn({
                        revision: 6,
                        step: 'findings',
                        outcome: 'pass',
                        findings: { outcome: 'pass', summary: '' },
                    }),
                )}
            />,
        );

        expect(within(sheet()).getByText('Pass')).toBeInTheDocument();
        expect(
            within(sheet()).queryByText(/^A fail is a red flag/u),
        ).not.toBeInTheDocument();
    });

    it('shows a sealed visit with no recorded outcome without inventing one', () => {
        render(
            <AuditorFile
                {...page(
                    checkedIn({ revision: 4, step: 'sealed', sealed_at: null }),
                )}
            />,
        );

        expect(within(sheet()).getByText('Visit sealed')).toBeInTheDocument();
        expect(within(sheet()).queryByText('Pass')).not.toBeInTheDocument();
    });
});

describe('CSV statements', () => {
    it('reads quoted cells, doubled quotes and either line ending', () => {
        expect(
            parseCsv(
                'date,memo,amount\r\n2026-08-01,"Rent, August",5000\n2026-08-02,"Said ""paid""",-20\n',
            ),
        ).toEqual([
            ['date', 'memo', 'amount'],
            ['2026-08-01', 'Rent, August', '5000'],
            ['2026-08-02', 'Said "paid"', '-20'],
        ]);
        expect(parseCsv('a,b\nc,')).toEqual([
            ['a', 'b'],
            ['c', ''],
        ]);
        expect(parseCsv('')).toEqual([]);
    });
});
