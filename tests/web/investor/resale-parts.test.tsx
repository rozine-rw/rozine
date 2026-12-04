import type * as InertiaCore from '@inertiajs/core';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import {
    BuySheet,
    ListingCard,
    OrderDetail,
    SellSheet,
    TradeRow,
} from '@/components/investor/market/resale';
import type {
    MarketClosedListing,
    MarketListing,
    MarketSellableLot,
    MarketTrade,
} from '@/types/investor';
import listingsFixture from '../../../resources/fixtures/ui/investor-market-listings.json';
import type { Responder } from './inertia-mock';
import { finishReloads, inertia, resetInertia } from './inertia-mock';

type ErrorReader = (error: {
    response: { status: number; data: unknown };
}) => unknown;

const responses = vi.hoisted(() => ({ readers: [] as ErrorReader[] }));

vi.mock('@inertiajs/core', async (importOriginal) => ({
    ...(await importOriginal<typeof InertiaCore>()),
    http: {
        onResponse: () => () => undefined,
        onError: (reader: ErrorReader) => {
            responses.readers.push(reader);

            return () => {
                responses.readers.splice(responses.readers.indexOf(reader), 1);
            };
        },
    },
}));

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

/** A 422 whose body names no code. */
const refusesWithoutCode: Responder = () => {
    responses.readers.forEach((read) =>
        read({ response: { status: 422, data: JSON.stringify({}) } }),
    );

    return Promise.resolve(undefined);
};

const market = () =>
    structuredClone(listingsFixture.props.market) as unknown as {
        listings: MarketListing[];
        sellable: MarketSellableLot[];
        trades: MarketTrade[];
        closed: MarketClosedListing[];
    };

const sell = { url: '/investor/market/listings', method: 'post' } as const;

beforeEach(() => {
    resetInertia();
    finishReloads();
});

describe('Market resale parts', () => {
    it('opens a listing from its name in Orders, and marks one another buyer holds as reserved', async () => {
        const user = userEvent.setup();
        const onSelect = vi.fn();
        const listing = market().listings[1];

        listing.reserved = true;
        render(
            <ul>
                <ListingCard
                    listing={listing}
                    identityRevision={1}
                    onBuy={() => undefined}
                    onSelect={onSelect}
                />
            </ul>,
        );

        expect(screen.getByText('Reserved')).toBeInTheDocument();
        await user.click(
            screen.getByRole('button', { name: 'Kivu Harvest Ltd' }),
        );
        expect(onSelect).toHaveBeenCalledTimes(1);
    });

    it('asks before withdrawing the Investor’s own listing, on a phone and in the detail pane', async () => {
        const user = userEvent.setup();
        const listing = market().listings[2];

        delete (listing as { reserved_units?: string }).reserved_units;
        render(
            <OrderDetail
                order={{ type: 'listing', listing }}
                identityRevision={1}
            />,
        );
        render(
            <ul>
                <ListingCard
                    listing={listing}
                    identityRevision={1}
                    onBuy={() => undefined}
                />
            </ul>,
        );

        for (const withdraw of screen.getAllByRole('button', {
            name: 'Withdraw',
        })) {
            await user.click(withdraw);
        }

        expect(
            screen.getAllByRole('button', { name: 'Keep listing' }),
        ).toHaveLength(2);
    });

    it('says a buy failed when the refusal names no code, and sends nothing once reserving is closed', async () => {
        const user = userEvent.setup();
        const listing = market().listings[0];

        delete (listing as { reserved_units?: string }).reserved_units;
        inertia.queue.push(refusesWithoutCode);
        const view = render(
            <BuySheet
                listing={listing}
                identityRevision={1}
                onClose={() => undefined}
            />,
        );

        expect(screen.getByLabelText('Units')).toHaveValue('40');
        await user.click(screen.getByRole('button', { name: 'Reserve units' }));
        expect(screen.getByRole('alert')).toHaveTextContent(
            'That didn’t go through (REQUEST_FAILED).',
        );

        view.rerender(
            <BuySheet
                listing={{
                    ...listing,
                    actions: { ...listing.actions, reserve: null },
                }}
                identityRevision={1}
                onClose={() => undefined}
            />,
        );
        fireEvent.submit(screen.getByRole('button', { name: 'Reserve units' }));
        expect(inertia.queue).toHaveLength(0);
    });

    it('lists nothing to sell when no holding is free, and sends nothing', () => {
        render(
            <SellSheet
                lots={[]}
                action={sell}
                identityRevision={1}
                onClose={() => undefined}
            />,
        );

        fireEvent.submit(screen.getByLabelText('Units'));
        expect(screen.getByLabelText('Price per unit (RWF)')).toHaveValue('');
    });

    it('takes the cap of the holding chosen as the starting price', () => {
        const [first] = market().sellable;
        const second: MarketSellableLot = {
            ...first,
            lot_id: '01kc00000000000000000000l2',
            deal_name: 'Lake Kivu Fisheries',
            cap: { currency: 'RWF', amount: '6100' },
        };

        render(
            <SellSheet
                lots={[first, second]}
                action={sell}
                identityRevision={1}
                onClose={() => undefined}
            />,
        );
        const holding = screen.getByRole('combobox');
        const price = screen.getByLabelText('Price per unit (RWF)');

        fireEvent.change(holding, { target: { value: second.lot_id } });
        expect(price).toHaveValue('6100');

        fireEvent.change(holding, { target: { value: 'gone' } });
        expect(price).toHaveValue('');
    });

    it('shows a sale in the trade list without opening it', () => {
        const trade: MarketTrade = { ...market().trades[0], side: 'sell' };

        render(
            <ul>
                <TradeRow trade={trade} />
            </ul>,
        );

        expect(screen.getByText('Sold · Kivu Harvest Ltd')).toBeInTheDocument();
        expect(screen.getByText('+RWF 50,000')).toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('details a listing as the buyer’s reservation, the seller’s reserved listing, or an open one', () => {
        const { listings } = market();
        const view = render(
            <OrderDetail
                order={{ type: 'listing', listing: listings[1] }}
                identityRevision={1}
            />,
        );

        expect(screen.getByText('Reserved for you')).toBeInTheDocument();
        expect(screen.getByText('RWF 51,000')).toBeInTheDocument();

        view.rerender(
            <OrderDetail
                order={{
                    type: 'listing',
                    listing: { ...listings[2], reserved: true },
                }}
                identityRevision={1}
            />,
        );
        expect(screen.getByText('Reserved by a buyer')).toBeInTheDocument();

        view.rerender(
            <OrderDetail
                order={{ type: 'listing', listing: listings[0] }}
                identityRevision={1}
            />,
        );
        expect(screen.getByText('Open')).toBeInTheDocument();
        expect(screen.getByText('RWF 208,000')).toBeInTheDocument();
    });

    it('details a listing that expired or that Rozine cancelled, with its reason', () => {
        const [closed] = market().closed;
        const view = render(
            <OrderDetail
                order={{
                    type: 'closed',
                    listing: {
                        ...closed,
                        state: 'expired',
                        cancelled_by: null,
                    },
                }}
                identityRevision={1}
            />,
        );

        expect(screen.getByText('Expired')).toBeInTheDocument();

        view.rerender(
            <OrderDetail
                order={{
                    type: 'closed',
                    listing: {
                        ...closed,
                        cancelled_by: 'halt',
                        reason: 'Note halted by Compliance',
                    },
                }}
                identityRevision={1}
            />,
        );
        expect(screen.getByText('Cancelled by Rozine')).toBeInTheDocument();
        expect(
            screen.getByText('Note halted by Compliance'),
        ).toBeInTheDocument();
    });
});
