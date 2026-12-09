import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { BusinessSitesCard } from '@/components/auditor/business-sites';
import { SiteCard } from '@/components/auditor/visit/flash-visit';
import type { BusinessPins, PinnedSite, SiteContact } from '@/types/auditor';

const SITE: PinnedSite = {
    id: '01kexample0000000000000site',
    label: 'Kimihurura café',
    street: 'KG 7 Ave 12',
    district: 'Gasabo',
    latitude: '-1.953600',
    longitude: '30.091100',
    accuracy_m: 15,
    sells_direct: true,
    pinned_at: '2026-12-05T08:00:00Z',
    close: {
        url: '/auditor/jobs/a/sites/01kexample0000000000000site/close',
        method: 'post',
    },
};

const pins = (sites: PinnedSite[] = []): BusinessPins => ({
    business_id: 'b',
    district: 'Gasabo',
    districts: ['Gasabo', 'Kicukiro', 'Musanze'],
    sites,
    pin: { url: '/auditor/jobs/a/sites', method: 'post' },
});

let sent: { url: string; init: RequestInit }[] = [];
let answers: { status: number; body: unknown }[] = [];

const position = (
    outcome:
        | { coords: { latitude: number; longitude: number; accuracy: number } }
        | { code: number }
        | null,
) => {
    Object.defineProperty(navigator, 'geolocation', {
        configurable: true,
        value:
            outcome === null
                ? undefined
                : {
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

const body = (index: number) =>
    JSON.parse(sent[index]?.init.body as string) as Record<string, unknown>;

beforeEach(() => {
    sent = [];
    answers = [];
    vi.stubGlobal(
        'fetch',
        vi.fn((url: string, init: RequestInit) => {
            sent.push({ url, init });
            const next = answers.shift() ?? { status: 500, body: undefined };

            return Promise.resolve({
                status: next.status,
                json: () =>
                    next.body === undefined
                        ? Promise.reject(new SyntaxError('empty'))
                        : Promise.resolve(next.body),
            });
        }),
    );
    position({
        coords: { latitude: -1.9536, longitude: 30.0911, accuracy: 14 },
    });
});

describe('Business sites card (BRS v4.1 MAP-R01)', () => {
    it('pins the first site at the live position with its details', async () => {
        const onChange = vi.fn();
        render(<BusinessSitesCard pins={pins()} onChange={onChange} />);

        expect(
            screen.getByText(
                'No site is pinned yet. Pin the site on this visit.',
            ),
        ).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Pin this site' }));
        fireEvent.change(screen.getByLabelText('Site name'), {
            target: { value: 'Kimihurura café' },
        });
        fireEvent.change(screen.getByLabelText('Street address'), {
            target: { value: 'KG 7 Ave 12' },
        });
        expect(screen.getByLabelText('District')).toHaveValue('Gasabo');
        fireEvent.change(screen.getByLabelText('District'), {
            target: { value: 'Kicukiro' },
        });
        fireEvent.click(screen.getByRole('radio', { name: 'Yes' }));
        answers.push({ status: 200, body: { sites: pins([SITE]) } });
        fireEvent.click(
            screen.getByRole('button', { name: 'Pin at my location' }),
        );

        expect(await screen.findByText('Kimihurura café')).toBeInTheDocument();
        expect(onChange).toHaveBeenCalledWith([SITE]);
        expect(sent[0]?.url).toBe('/auditor/jobs/a/sites');
        expect(body(0)).toMatchObject({
            replaces: null,
            label: 'Kimihurura café',
            street: 'KG 7 Ave 12',
            district: 'Kicukiro',
            sells_direct: true,
            latitude: -1.9536,
            longitude: 30.0911,
            accuracy: 14,
        });
        expect(typeof body(0).request_id).toBe('string');
        expect(
            screen.getByText('Sells directly to people here'),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Pin another site' }),
        ).toBeInTheDocument();
    });

    it('shows the server refusals beside each field', async () => {
        render(<BusinessSitesCard pins={pins()} />);
        fireEvent.click(screen.getByRole('button', { name: 'Pin this site' }));
        answers.push({
            status: 422,
            body: {
                code: 'SITE_PIN_INVALID',
                errors: {
                    label: ['Name the site.'],
                    position: ['The GPS fix is accurate to 250 m.'],
                },
            },
        });
        fireEvent.click(
            screen.getByRole('button', { name: 'Pin at my location' }),
        );

        expect(await screen.findByText('Name the site.')).toBeInTheDocument();
        expect(
            screen.getByText('The GPS fix is accurate to 250 m.'),
        ).toBeInTheDocument();

        answers.push({ status: 409, body: { code: 'VERSION_CONFLICT' } });
        fireEvent.click(
            screen.getByRole('button', { name: 'Pin at my location' }),
        );
        expect(
            await screen.findByText(
                'We could not record the pin. Refresh the page and try again.',
            ),
        ).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(
            screen.queryByRole('button', { name: 'Pin at my location' }),
        ).not.toBeInTheDocument();
    });

    it('words a blocked, missing or failed location and sends nothing', async () => {
        render(<BusinessSitesCard pins={pins()} />);
        fireEvent.click(screen.getByRole('button', { name: 'Pin this site' }));
        const submit = () =>
            fireEvent.click(
                screen.getByRole('button', { name: 'Pin at my location' }),
            );

        position({ code: 1 });
        submit();
        expect(
            await screen.findByText(/^Location is blocked\./u),
        ).toBeInTheDocument();

        position({ code: 2 });
        submit();
        expect(
            await screen.findByText(/^Your location could not be read\./u),
        ).toBeInTheDocument();

        position(null);
        submit();
        expect(
            await screen.findByText(
                /^This browser cannot read your location\./u,
            ),
        ).toBeInTheDocument();
        expect(sent).toHaveLength(0);
    });

    it('pins a moved site in place of the old one, and ends a closed site', async () => {
        const remera: PinnedSite = {
            ...SITE,
            id: '01kexample0000000000remera',
            label: 'Remera',
            sells_direct: false,
            close: { url: '/close/remera', method: 'post' },
        };
        render(<BusinessSitesCard pins={pins([SITE, remera])} />);

        expect(
            screen.getByText('Does not sell directly to people here'),
        ).toBeInTheDocument();
        fireEvent.click(
            screen.getAllByRole('button', {
                name: 'The site moved: pin the new place',
            })[0]!,
        );
        expect(
            screen.getByText(
                'Kimihurura café moved. Pin the new place where you are standing.',
            ),
        ).toBeInTheDocument();
        expect(screen.getByLabelText('Site name')).toHaveValue(
            'Kimihurura café',
        );
        fireEvent.change(screen.getByLabelText('Street address'), {
            target: { value: 'KG 9 Ave' },
        });
        answers.push({ status: 200, body: { sites: pins([remera]) } });
        fireEvent.click(
            screen.getByRole('button', { name: 'Pin at my location' }),
        );
        await waitFor(() =>
            expect(
                screen.queryByText('Kimihurura café'),
            ).not.toBeInTheDocument(),
        );
        expect(body(0)).toMatchObject({
            replaces: SITE.id,
            street: 'KG 9 Ave',
            sells_direct: true,
        });

        answers.push({ status: 200, body: { sites: pins([]) } });
        fireEvent.click(
            screen.getByRole('button', { name: 'The site has closed' }),
        );
        expect(
            await screen.findByText(
                'No site is pinned yet. Pin the site on this visit.',
            ),
        ).toBeInTheDocument();
        expect(sent[1]?.url).toBe('/close/remera');
    });
});

describe('Business sites on a desk review', () => {
    it('says pinning needs a visit on a statement review, and only there (QA #1001)', () => {
        const { rerender } = render(
            <BusinessSitesCard pins={pins([SITE])} deskReview />,
        );
        expect(
            screen.getByText(/^This is a desk review\./u),
        ).toBeInTheDocument();

        rerender(<BusinessSitesCard pins={pins([SITE])} />);
        expect(
            screen.queryByText(/This is a desk review/u),
        ).not.toBeInTheDocument();
    });
});

describe('Site card', () => {
    const contact: SiteContact = {
        province: 'Kigali',
        district: 'Gasabo',
        sector: 'Kimihurura',
        cell: 'Rugando',
        street: 'KG 7 Ave 12',
        phone: '+250788000000',
        email: '',
        address: 'KG 7 Ave 12, Rugando, Kimihurura, Gasabo, Kigali',
        map_url: 'https://maps.example/site',
        phone_url: null,
        complete: true,
    };

    it('calls only a Flash audit unannounced (QA #1001)', () => {
        const { rerender } = render(<SiteCard site={contact} />);
        expect(
            screen.getByText(/^Flash audits are unannounced/u),
        ).toBeInTheDocument();

        rerender(<SiteCard site={contact} unannounced={false} />);
        expect(
            screen.queryByText(/^Flash audits are unannounced/u),
        ).not.toBeInTheDocument();
    });
});
