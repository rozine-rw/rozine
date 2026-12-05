import {
    fireEvent,
    render,
    screen,
    waitFor,
    within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { PerkConfirmCard } from '@/components/auditor/perk-confirm';
import { PerkStep } from '@/components/business/perk-step';
import { DealPerkSection } from '@/components/investor/deals/deal-perk';
import { judgePerk, valueOfOneUse } from '@/lib/perks';
import type {
    AuditorPerk,
    InvestorPerk,
    ListingPerk,
    PerkTerms,
} from '@/types/perks';

const inertia = vi.hoisted(() => ({
    sent: [] as { method: string; url: string; data: unknown }[],
    errors: {} as Record<string, string>,
}));

vi.mock('@inertiajs/react', async () => {
    const { useState } = await import('react');

    return {
        Link: ({
            href,
            children,
            ...props
        }: Omit<ComponentProps<'a'>, 'href'> & { href: { url: string } }) => (
            <a href={href.url} {...props}>
                {children}
            </a>
        ),
        router: {
            delete: (url: string) =>
                inertia.sent.push({ method: 'delete', url, data: null }),
        },
        useForm: <T extends object>(initial: T) => {
            const [data, setState] = useState(initial);
            let transform = (current: T): unknown => current;

            return {
                data,
                setData: (key: keyof T, value: unknown) =>
                    setState((current) => ({ ...current, [key]: value })),
                errors: inertia.errors,
                processing: false,
                transform: (callback: (current: T) => unknown) => {
                    transform = callback;
                },
                put: (url: string) =>
                    inertia.sent.push({
                        method: 'put',
                        url,
                        data: transform(data),
                    }),
            };
        },
    };
});

const BASIS = {
    target: '12000000',
    median_commitment: '20000',
    monthly_cash: '8000000',
    instalment: '5000000',
};

const BAKERY: PerkTerms = {
    kind: 'percent',
    percent: 10,
    max_per_use: '2000',
    fixed_amount: null,
    uses_per_month: 1,
    items: [
        { name: 'Bread', price: '1500' },
        { name: 'Celebration cake', price: '30000' },
    ],
};

const perk = (overrides: Partial<InvestorPerk> = {}): InvestorPerk => ({
    ...BAKERY,
    id: '01kexample000000000000perk1',
    affordability: {
        value_of_one_use: '2000',
        expected_holders: 600,
        worst_case: '240000',
        cash_after_instalment: '3000000',
        limit: '300000',
        passes: true,
    },
    status: 'draft',
    drafted_at: '2026-12-05T08:00:00Z',
    confirmed_at: null,
    ended_at: null,
    end_reason: null,
    ...overrides,
});

const listing = (overrides: Partial<ListingPerk> = {}): ListingPerk => ({
    application_id: 'app',
    eligible: true,
    reason: null,
    perk: null,
    basis: BASIS,
    locked: false,
    can_edit: true,
    default_median: '20000',
    save: { url: '/business/b/applications/app/perk', method: 'put' },
    remove: { url: '/business/b/applications/app/perk', method: 'delete' },
    ...overrides,
});

beforeEach(() => {
    inertia.sent = [];
    inertia.errors = {};
});

describe('perk affordability (PRK-R02)', () => {
    it('matches the BRS bakery example and fails what costs too much', () => {
        expect(judgePerk(BAKERY, BASIS, '20000')).toEqual({
            value_of_one_use: '2000',
            expected_holders: 600,
            worst_case: '240000',
            cash_after_instalment: '3000000',
            limit: '300000',
            passes: true,
        });
        expect(
            judgePerk({ ...BAKERY, uses_per_month: 4 }, BASIS, '20000').passes,
        ).toBe(false);
        expect(
            valueOfOneUse({
                ...BAKERY,
                kind: 'fixed',
                percent: null,
                max_per_use: null,
                fixed_amount: '1000',
            }),
        ).toBe(1000);
        expect(
            judgePerk(
                BAKERY,
                { ...BASIS, median_commitment: '0', monthly_cash: '100' },
                '20000',
            ),
        ).toMatchObject({ expected_holders: 600, limit: '0', passes: false });
    });

    it('keeps a small raise exact, so a priced perk with no cash left never passes', () => {
        const small = { ...BASIS, target: '80000', median_commitment: '20000' };
        expect(
            judgePerk(
                BAKERY,
                { ...small, monthly_cash: '500000', instalment: '500000' },
                '20000',
            ),
        ).toMatchObject({
            expected_holders: 4,
            worst_case: '1600',
            limit: '0',
            passes: false,
        });
        expect(
            judgePerk(
                BAKERY,
                { ...small, monthly_cash: '516000', instalment: '500000' },
                '20000',
            ).passes,
        ).toBe(true);
    });
});

describe('Listing Builder perk step', () => {
    it('checks affordability as the business types and saves the perk', async () => {
        const user = userEvent.setup();

        render(<PerkStep perk={listing()} />);

        await user.type(
            screen.getByLabelText('Percentage off (1 to 100)'),
            '10',
        );
        await user.type(
            screen.getByLabelText('Most off per use (RWF)'),
            '2000',
        );
        await user.type(screen.getByLabelText('Item 1'), 'Bread');
        await user.type(screen.getByLabelText('Regular price (RWF)'), '1500');
        await user.click(screen.getByRole('button', { name: 'Add an item' }));
        await user.type(screen.getByLabelText('Item 2'), 'Celebration cake');
        await user.type(
            screen.getAllByLabelText('Regular price (RWF)')[1],
            '30000',
        );

        const check = screen.getByRole('status', {
            name: 'Affordability check',
        });
        expect(check).toHaveTextContent('Affordable: this perk passes.');
        expect(check).toHaveTextContent('RWF 240,000');
        expect(check).toHaveTextContent('RWF 300,000');

        fireEvent.change(
            screen.getByLabelText('Uses a month for each holder'),
            {
                target: { value: '4' },
            },
        );
        expect(check).toHaveTextContent('Too costly');
        expect(
            screen.getByRole('button', { name: 'Save the perk' }),
        ).toBeDisabled();

        fireEvent.change(
            screen.getByLabelText('Uses a month for each holder'),
            {
                target: { value: '1' },
            },
        );
        await user.click(screen.getByRole('button', { name: 'Save the perk' }));

        expect(inertia.sent).toHaveLength(1);
        expect(inertia.sent[0]).toMatchObject({
            method: 'put',
            url: '/business/b/applications/app/perk',
            data: {
                kind: 'percent',
                percent: 10,
                max_per_use: '2000',
                fixed_amount: null,
                uses_per_month: 1,
                items: [
                    { name: 'Bread', price: '1500' },
                    { name: 'Celebration cake', price: '30000' },
                ],
            },
        });

        await user.click(screen.getByRole('button', { name: 'Remove item 2' }));
        expect(screen.queryByLabelText('Item 2')).not.toBeInTheDocument();
    });

    it('offers a fixed amount, shows server errors, and removes a draft awaiting the CPA', async () => {
        const user = userEvent.setup();

        inertia.errors = { fixed_amount: 'Enter the amount off, in RWF.' };
        render(<PerkStep perk={listing({ perk: perk() })} />);

        expect(
            screen.getAllByText(/Waiting for your CPA to confirm it/),
        ).toHaveLength(1);
        await user.click(screen.getByLabelText('A fixed amount off'));
        expect(
            screen.getByText('Enter the amount off, in RWF.'),
        ).toBeInTheDocument();
        await user.click(
            screen.getByRole('button', { name: 'Remove the perk' }),
        );
        expect(inertia.sent).toEqual([
            {
                method: 'delete',
                url: '/business/b/applications/app/perk',
                data: null,
            },
        ]);
    });

    it('shows a confirmed perk read-only and explains when a business cannot offer one', () => {
        const { unmount } = render(
            <PerkStep
                perk={listing({
                    perk: perk({ status: 'confirmed' }),
                    locked: true,
                    can_edit: false,
                })}
            />,
        );

        expect(
            screen.getByText('10% off, up to RWF 2,000 a use'),
        ).toBeInTheDocument();
        expect(screen.getByText(/Confirmed by your CPA/)).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Save the perk' }),
        ).not.toBeInTheDocument();
        unmount();

        render(
            <PerkStep
                perk={listing({
                    eligible: false,
                    reason: 'no_direct_site',
                    can_edit: false,
                })}
            />,
        );
        expect(
            screen.getByText(
                /Only a business your CPA confirmed sells directly/,
            ),
        ).toBeInTheDocument();
    });
});

describe('Audit Partner perk confirmation', () => {
    let answers: { status: number; body: unknown }[] = [];

    beforeEach(() => {
        answers = [];
        vi.stubGlobal(
            'fetch',
            vi.fn(() => {
                const next = answers.shift() ?? { status: 500, body: {} };

                return Promise.resolve({
                    status: next.status,
                    json: () => Promise.resolve(next.body),
                });
            }),
        );
    });

    const auditorPerk = (
        overrides: Partial<AuditorPerk> = {},
    ): AuditorPerk => ({
        ...perk(),
        confirm: {
            url: '/auditor/jobs/a/perks/01kexample000000000000perk1/confirm',
            method: 'post',
        },
        ...overrides,
    });

    it('confirms with the authenticator code, and shows a refused code', async () => {
        const user = userEvent.setup();

        answers.push(
            {
                status: 422,
                body: {
                    errors: {
                        code: ['Enter a current six-digit authenticator code.'],
                    },
                },
            },
            {
                status: 200,
                body: {
                    perks: [
                        auditorPerk({ status: 'confirmed', confirm: null }),
                    ],
                },
            },
        );
        render(<PerkConfirmCard perks={[auditorPerk()]} />);

        const card = screen.getByRole('region', { name: 'Investor perk' });
        expect(card).toHaveTextContent(
            'Celebration cake: regular price RWF 30,000',
        );
        expect(within(card).getByText('Awaiting you')).toBeInTheDocument();

        await user.type(screen.getByLabelText('Authenticator code'), '123456');
        await user.click(screen.getByRole('button', { name: 'Confirm perk' }));
        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Enter a current six-digit authenticator code.',
        );

        await user.click(screen.getByRole('button', { name: 'Confirm perk' }));
        await waitFor(() =>
            expect(within(card).getByText('Confirmed')).toBeInTheDocument(),
        );
        expect(
            screen.queryByRole('button', { name: 'Confirm perk' }),
        ).not.toBeInTheDocument();
    });

    it('words a refusal without a field, and hides when there is no perk', async () => {
        const user = userEvent.setup();

        answers.push({ status: 409, body: { code: 'PERK_NOT_ELIGIBLE' } });
        const { unmount } = render(<PerkConfirmCard perks={[auditorPerk()]} />);

        await user.type(screen.getByLabelText('Authenticator code'), '123456');
        await user.click(screen.getByRole('button', { name: 'Confirm perk' }));
        expect(await screen.findByRole('alert')).toHaveTextContent(
            'No verified site sells directly to people',
        );
        unmount();

        const { container } = render(<PerkConfirmCard perks={[]} />);
        expect(container).toBeEmptyDOMElement();
    });
});

describe('Deal page perk section (PRK-R08)', () => {
    it('reads with the customer-discount line, or says there is no perk', () => {
        const { unmount } = render(
            <DealPerkSection
                variant="phone"
                perk={{
                    kind: 'fixed',
                    percent: null,
                    max_per_use: null,
                    fixed_amount: '1000',
                    uses_per_month: 2,
                    items: ['Haircut'],
                    ended: false,
                }}
            />,
        );

        const section = screen.getByRole('region', { name: 'Investor perk' });
        expect(section).toHaveTextContent('RWF 1,000 off');
        expect(section).toHaveTextContent('Haircut · 2 uses a month');
        expect(section).toHaveTextContent(
            'A perk is a customer discount from the business. It is not part of your return and does not make the investment safer.',
        );
        unmount();

        render(<DealPerkSection variant="desk" perk={null} />);
        expect(screen.getByText('No investor perk')).toBeInTheDocument();
    });
});
