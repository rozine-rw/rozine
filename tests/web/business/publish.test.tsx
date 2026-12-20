import type * as InertiaCore from '@inertiajs/core';
import { render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import BusinessPublish from '@/pages/business/publish';
import type { C3BusinessPublishProps } from '@/types/business';
import liveMinimalFixture from '../../../resources/fixtures/ui/business-publish-live-minimal.json';
import noReservationFixture from '../../../resources/fixtures/ui/business-publish-no-reservation.json';
import notReleasedFixture from '../../../resources/fixtures/ui/business-publish-not-released.json';
import publishedFixture from '../../../resources/fixtures/ui/business-publish-published.json';
import refusedFixture from '../../../resources/fixtures/ui/business-publish-refused.json';
import releasedFixture from '../../../resources/fixtures/ui/business-publish-released.json';
import changedFixture from '../../../resources/fixtures/ui/business-publish-terms-changed.json';
import unconfirmedFixture from '../../../resources/fixtures/ui/business-publish-unconfirmed.json';
import awaitingFixture from '../../../resources/fixtures/ui/business-publish.json';
import { answers, fails, inertia, operation } from '../auditor/inertia';
import { renderWithUser } from '../helpers/render-with-user';

vi.mock('@inertiajs/react', () => import('../auditor/inertia'));

vi.mock('@inertiajs/core', async (importOriginal) => ({
    ...(await importOriginal<typeof InertiaCore>()),
    http: {
        onResponse: () => () => undefined,
        onError: () => () => undefined,
    },
}));

const props = (fixture: { props: unknown }) =>
    structuredClone(fixture.props) as C3BusinessPublishProps;

const sheet = () =>
    screen.getByRole('dialog', { name: 'Publish to the Investor feed' });

const UUID =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

beforeEach(() => inertia.reset());

describe('Publish before staff release', () => {
    it('states every prerequisite and the zero-fee waiver, with nothing to pay, accept or publish', () => {
        renderWithUser(
            <BusinessPublish {...props(awaitingFixture)} stage="staff" />,
        );
        expect(
            screen.getByRole('region', { name: 'Application progress' }),
        ).toHaveTextContent('Rozine staff must now approve');
        const view = within(sheet());

        expect(
            view.getByText(/Awaiting Rozine staff review/),
        ).toBeInTheDocument();

        const steps = view.getByRole('list', { name: 'Before you publish' });

        const items = within(steps).getAllByRole('listitem');

        expect(items).toHaveLength(4);
        expect(items[0]).toHaveTextContent(
            'Released by Rozine staff after reviewNot yet',
        );
        expect(items[1]).toHaveTextContent(
            'Your Review signatures are on recordDone',
        );
        expect(view.getByText('RWF 30,000,000')).toBeInTheDocument();
        expect(view.getByText('Listing fee')).toHaveTextContent(
            'Waived for the MVP',
        );
        expect(view.getByText('RWF 0')).toBeInTheDocument();
        expect(
            view.getByText(/Rozine waives the listing fee for the MVP/),
        ).toBeInTheDocument();
        expect(
            view.getByText('Disclosure synthetic-listing-fee-disclosure-0'),
        ).toBeInTheDocument();
        expect(view.queryByRole('checkbox')).not.toBeInTheDocument();
        expect(view.queryByRole('radiogroup')).not.toBeInTheDocument();
        expect(
            view.queryByRole('button', { name: 'Publish' }),
        ).not.toBeInTheDocument();
        expect(view.getByRole('status')).toHaveTextContent(
            'Publishing opens once every step above is met.',
        );
        expect(view.getByRole('link', { name: 'Not yet' })).toHaveAttribute(
            'href',
            '/preview/business-home',
        );
        expect(inertia.calls).toHaveLength(0);
    });

    it('names the causes when staff could not release the application', () => {
        const page = props(refusedFixture);

        page.release.causes.push('ENGINE_GATE_FAILED', 'SOMETHING_NEW');
        renderWithUser(<BusinessPublish {...page} />);
        const view = within(sheet());

        expect(view.getByText('Not released for listing')).toBeInTheDocument();
        expect(
            view.getByText('The audit report is no longer current.'),
        ).toBeInTheDocument();
        expect(
            view.getByText(
                "The company's signing authority changed since you signed.",
            ),
        ).toBeInTheDocument();
        expect(
            view.getByText("The rating engine's credit gates don't pass."),
        ).toBeInTheDocument();
        expect(
            view.getByText("A release check didn't pass."),
        ).toBeInTheDocument();
        expect(
            view.queryByRole('button', { name: 'Publish' }),
        ).not.toBeInTheDocument();
    });

    it.each([
        [
            'EXPOSURE_RESERVATION_REQUIRED',
            "No borrowing reservation is on record for this application, so it can't be listed.",
        ],
        [
            'SIGNATURES_REQUIRED',
            'Not every required signatory has signed at Review.',
        ],
        [
            'STAFF_RELEASE_REQUIRED',
            "Rozine staff haven't released this application yet.",
        ],
        ['TERMS_CHANGED', 'The terms changed since you signed.'],
        [
            'FEE_DISCLOSURE_CHANGED',
            'The listing fee disclosure changed. Read the current one before you publish.',
        ],
        ['QUOTE_STALE', 'Your quote is no longer current.'],
        ['RESTRICTION_ACTIVE', 'A restriction applies to this business.'],
        [
            'RELEASE_CHECK_NOT_COMPLETED',
            "A release check couldn't be completed, so the application can't be released yet.",
        ],
    ])('explains the S3-A cause %s', (cause, text) => {
        const page = props(refusedFixture);

        page.release.causes = [cause];
        renderWithUser(<BusinessPublish {...page} />);

        expect(within(sheet()).getByText(text)).toBeInTheDocument();
    });

    it('refuses a listing with no borrowing reservation on record, with nothing to publish', () => {
        renderWithUser(<BusinessPublish {...props(noReservationFixture)} />);
        const view = within(sheet());

        expect(view.getByText('Not released for listing')).toBeInTheDocument();
        expect(
            view.getByText(
                "No borrowing reservation is on record for this application, so it can't be listed.",
            ),
        ).toBeInTheDocument();
        expect(
            view.queryByRole('button', { name: 'Publish' }),
        ).not.toBeInTheDocument();
    });

    it('shows a recorded not-released refusal from the server', () => {
        renderWithUser(<BusinessPublish {...props(notReleasedFixture)} />);

        expect(
            within(sheet()).getByText(
                "This application hasn't been released for listing yet.",
            ),
        ).toBeInTheDocument();
    });
});

describe('Publishing a released application', () => {
    it('sends application.publish with the retained revision and disclosure version, then follows the server', async () => {
        inertia.queue.push(
            answers(
                operation({
                    code: 'LISTING_PUBLISHED',
                    data: {
                        next: {
                            url: '/preview/business-publish-published',
                            method: 'get',
                        },
                    },
                }),
            ),
        );
        const { user } = renderWithUser(
            <BusinessPublish {...props(releasedFixture)} />,
        );
        const view = within(sheet());

        expect(
            view.getByText('Released for listing by Rozine staff.'),
        ).toBeInTheDocument();
        expect(view.queryByRole('checkbox')).not.toBeInTheDocument();

        await user.click(view.getByRole('button', { name: 'Publish' }));

        await waitFor(() =>
            expect(inertia.visits).toEqual([
                { url: '/preview/business-publish-published' },
            ]),
        );
        expect(inertia.calls).toHaveLength(1);
        expect(inertia.calls[0]).toMatchObject({
            url: '/preview/business-publish-listing',
            method: 'post',
            body: {
                identity_context_revision: 4,
                application_id: 'APP-2026-0398',
                expected_application_revision: 7,
                fee_disclosure_version: 'synthetic-listing-fee-disclosure-0',
            },
        });
        expect(
            (inertia.calls[0].body as { request_id: string }).request_id,
        ).toMatch(UUID);
        expect(
            screen.queryByText('Listed for investors'),
        ).not.toBeInTheDocument();
    });

    it('still offers Publish when every prerequisite is met, even if a Review link is sent', () => {
        const page = props(releasedFixture);

        page.links.review = {
            url: '/preview/business-apply-review',
            method: 'get',
        };
        renderWithUser(<BusinessPublish {...page} />);
        const view = within(sheet());

        expect(view.getByRole('button', { name: 'Publish' })).toBeEnabled();
        expect(
            view.queryByRole('link', { name: 'Review and sign again' }),
        ).not.toBeInTheDocument();
    });

    it('refreshes in place when the server names no next page', async () => {
        inertia.queue.push(
            answers({
                ...operation({ code: 'LISTING_PUBLISHED' }),
                data: { next: null },
            }),
        );
        const { user } = renderWithUser(
            <BusinessPublish {...props(releasedFixture)} />,
        );

        await user.click(
            within(sheet()).getByRole('button', { name: 'Publish' }),
        );

        await waitFor(() => expect(inertia.reloads).toHaveLength(1));
        expect(inertia.visits).toEqual([]);
    });

    it.each([
        [
            'APPLICATION_ALREADY_RELEASED',
            'This application has already been released.',
        ],
        ['LISTING_ALREADY_PUBLISHED', 'This listing is already published.'],
    ])('explains a %s refusal', async (code, text) => {
        inertia.queue.push(fails(409, { code }));
        const { user } = renderWithUser(
            <BusinessPublish {...props(releasedFixture)} />,
        );

        await user.click(
            within(sheet()).getByRole('button', { name: 'Publish' }),
        );

        expect(await within(sheet()).findByText(text)).toBeInTheDocument();
    });

    it('shows the publish in flight', async () => {
        const { user } = renderWithUser(
            <BusinessPublish {...props(releasedFixture)} />,
        );

        await user.click(
            within(sheet()).getByRole('button', { name: 'Publish' }),
        );

        expect(
            within(sheet()).getByRole('button', { name: 'Publishing…' }),
        ).toBeDisabled();
    });

    it('never resends after a 503: it looks up, refreshes, and offers the same request only while allowed', async () => {
        inertia.queue.push(
            fails(503, { code: 'RETRYABLE_CONTENTION' }),
            fails(404, { code: 'OPERATION_NOT_FOUND' }),
        );
        const page = props(releasedFixture);
        const { user, rerender } = renderWithUser(
            <BusinessPublish {...page} />,
        );

        await user.click(
            within(sheet()).getByRole('button', { name: 'Publish' }),
        );

        await waitFor(() =>
            expect(
                within(sheet()).getByText('Nothing was recorded'),
            ).toBeInTheDocument(),
        );
        expect(inertia.calls).toHaveLength(2);

        const sent = inertia.calls[0].body as { request_id: string };

        expect(inertia.calls[1]).toEqual({
            url: `/preview/business-campaign-operation-${sent.request_id}`,
            method: 'get',
            body: {
                identity_context_revision: 4,
                command: 'application.publish',
            },
        });
        expect(inertia.reloads).toHaveLength(1);
        expect(
            within(sheet()).getByRole('button', { name: 'Publish' }),
        ).toBeDisabled();

        rerender(<BusinessPublish {...page} allowed_actions={[]} />);

        expect(
            within(sheet()).getByText(
                'Nothing was recorded, and this action is no longer available with the current details.',
            ),
        ).toBeInTheDocument();

        rerender(<BusinessPublish {...page} />);
        inertia.queue.push(
            answers(
                operation({
                    code: 'LISTING_PUBLISHED',
                    data: { next: { url: '/preview/next', method: 'get' } },
                }),
            ),
        );
        await user.click(
            within(sheet()).getByRole('button', {
                name: 'Send the same request again',
            }),
        );

        await waitFor(() => expect(inertia.calls).toHaveLength(3));
        expect(inertia.calls[2].body).toEqual(inertia.calls[0].body);
    });

    it('looks up a seeded unconfirmed publish instead of resending it', async () => {
        inertia.queue.push(fails(503));
        const { user } = renderWithUser(
            <BusinessPublish {...props(unconfirmedFixture)} />,
        );
        const view = within(sheet());

        expect(view.getByText('Not yet confirmed')).toBeInTheDocument();
        expect(view.getByRole('button', { name: 'Publish' })).toBeDisabled();

        await user.click(view.getByRole('button', { name: 'Check again' }));

        await waitFor(() => expect(inertia.calls).toHaveLength(1));
        expect(inertia.calls[0]).toEqual({
            url: '/preview/business-campaign-operation-3b8e2f4a-6c1d-4e7f-9a2b-5c8d1e0f3a6b',
            method: 'get',
            body: {
                identity_context_revision: 4,
                command: 'application.publish',
            },
        });
        expect(inertia.calls.some((call) => call.method === 'post')).toBe(
            false,
        );
    });
});

describe('Publish after the quote or terms changed', () => {
    it('routes back to Review to sign again instead of offering Publish', () => {
        const page = props(changedFixture);

        page.allowed_actions = ['application.publish'];
        renderWithUser(<BusinessPublish {...page} />);
        const view = within(sheet());

        expect(view.getByRole('status')).toHaveTextContent(
            'The quote or terms changed since you signed.',
        );
        expect(
            view.getByRole('link', { name: 'Review and sign again' }),
        ).toHaveAttribute('href', '/preview/business-apply-review');
        expect(
            view.queryByRole('button', { name: 'Publish' }),
        ).not.toBeInTheDocument();
        expect(
            within(
                view.getByRole('list', { name: 'Before you publish' }),
            ).getAllByRole('listitem')[2],
        ).toHaveTextContent('Quote unchanged since you signedNot yet');
    });
});

describe('A published listing', () => {
    it('shows the zero-fee LISTING_PUBLISHED receipt and leads to the campaign', () => {
        renderWithUser(<BusinessPublish {...props(publishedFixture)} />);
        const view = within(sheet());

        expect(
            view.getByRole('heading', { name: 'Listed for investors' }),
        ).toBeInTheDocument();

        const receipt = view.getByLabelText('Listing receipt');

        expect(receipt).toHaveTextContent('Listing feeRWF 0');
        expect(receipt).toHaveTextContent('ReferenceLST-2026-0398');
        expect(receipt).toHaveTextContent('Recorded25 Sept 2026 · 09:02');
        expect(receipt).toHaveTextContent(
            'Fee disclosuresynthetic-listing-fee-disclosure-0',
        );
        expect(
            view.getByRole('link', { name: 'View campaign' }),
        ).toHaveAttribute('href', '/preview/business-campaign-raising-live');
        expect(
            view.getByRole('link', { name: 'Back to Home' }),
        ).toHaveAttribute('href', '/preview/business-home');
        expect(
            view.queryByRole('button', { name: 'Publish' }),
        ).not.toBeInTheDocument();
    });

    it('keeps the receipt as recorded while the current facts move on', () => {
        const page = props(publishedFixture);
        const { rerender } = renderWithUser(<BusinessPublish {...page} />);

        rerender(
            <BusinessPublish
                {...page}
                listing_fee={{ currency: 'RWF', amount: '5000' }}
                application={{ ...page.application, revision: 9 }}
            />,
        );

        expect(within(sheet()).getByText('RWF 0')).toBeInTheDocument();
        expect(
            within(sheet()).queryByText('RWF 5,000'),
        ).not.toBeInTheDocument();
    });

    it('omits the disclosure row when the receipt carries none', () => {
        const page = props(publishedFixture);

        page.listing!.receipt.disclosure_version = null;
        renderWithUser(<BusinessPublish {...page} />);

        expect(
            within(sheet()).queryByText('Fee disclosure'),
        ).not.toBeInTheDocument();
    });
});

describe('Publish without Home', () => {
    it('opens over an empty backdrop with the live URL shapes', () => {
        renderWithUser(<BusinessPublish {...props(liveMinimalFixture)} />);

        expect(sheet()).toBeInTheDocument();
        expect(screen.queryByText('GreenLeaf Agro')).not.toBeInTheDocument();
        expect(
            within(sheet()).getByRole('link', { name: 'Not yet' }),
        ).toHaveAttribute('href', '/business');
    });
});

describe('Map choice before the first raise (BRS v4.1 MAP-R01)', () => {
    it('asks what investors see on the map and offers no Publish until it is saved', async () => {
        const page = {
            ...props(releasedFixture),
            allowed_actions: [],
            map: {
                required: true,
                visibility: null,
                save: {
                    url: '/business/b/profile/map',
                    method: 'put' as const,
                },
            },
        };
        const { user } = renderWithUser(<BusinessPublish {...page} />);

        expect(
            within(sheet()).getByText(
                'Choose what investors see on the map above before you publish your first raise.',
            ),
        ).toBeInTheDocument();
        expect(
            within(sheet()).queryByRole('button', { name: 'Publish' }),
        ).not.toBeInTheDocument();
        expect(
            within(sheet()).queryByText(/No site is pinned yet/u),
        ).not.toBeInTheDocument();
        await user.click(
            within(sheet()).getByRole('radio', { name: /^District only/u }),
        );
        await user.click(
            within(sheet()).getByRole('button', { name: 'Save map setting' }),
        );

        expect(inertia.posts.at(-1)).toMatchObject({
            url: 'put /business/b/profile/map',
            data: { map_visibility: 'district' },
        });
    });

    it('shows nothing about the map for a later raise', () => {
        render(
            <BusinessPublish
                {...props(releasedFixture)}
                map={{ required: false, visibility: null, save: null }}
            />,
        );

        expect(
            within(sheet()).queryByText('Your business on the investor map'),
        ).not.toBeInTheDocument();
    });
});

describe('A raise scheduled to open (BRS v4.1 NOTE-R03)', () => {
    const scheduled = {
        scheduled_at: '2026-12-05T08:00:00+00:00',
        position: 2,
        matched_pct: 45,
        open_pct: 80,
        expected_on: '2027-01-01',
        blocked_by: null,
        refresh_requested: false,
    };

    it('shows the money ready, its place in line and the expected date, with no Publish', () => {
        renderWithUser(
            <BusinessPublish
                {...props(releasedFixture)}
                allowed_actions={[]}
                scheduled={scheduled}
            />,
        );
        const view = within(sheet());

        expect(view.getByText('Scheduled to open')).toBeInTheDocument();
        expect(
            view.getByText(/as soon as automatic-investing money for 80%/),
        ).toBeInTheDocument();
        expect(view.getByRole('progressbar')).toHaveAccessibleName(
            'Investor money ready',
        );
        expect(
            view.getByRole('progressbar', { value: { now: 45 } }),
        ).toBeInTheDocument();
        expect(view.getByText('45% of 80% needed')).toBeInTheDocument();
        expect(
            view.getAllByRole('term').map((term) => term.textContent),
        ).toEqual(['Expected to open', 'Place in line', 'Scheduled']);
        expect(view.getAllByRole('definition')[0]).toHaveTextContent('2027');
        expect(view.getAllByRole('definition')[1]).toHaveTextContent('2');
        expect(view.queryByRole('status')).not.toBeInTheDocument();
        expect(
            view.queryByRole('button', { name: 'Publish' }),
        ).not.toBeInTheDocument();
        expect(
            view.getByRole('link', { name: 'Back to Home' }),
        ).toBeInTheDocument();
    });

    it('explains what blocks it, asks for fresh statements and shows an unknown date', () => {
        renderWithUser(
            <BusinessPublish
                {...props(releasedFixture)}
                allowed_actions={[]}
                scheduled={{
                    ...scheduled,
                    position: null,
                    expected_on: null,
                    blocked_by: 'REPORT_NOT_CURRENT',
                    refresh_requested: true,
                }}
            />,
        );
        const view = within(sheet());
        const notes = view.getAllByRole('status');

        expect(notes).toHaveLength(2);
        expect(notes[1]).toHaveTextContent(/waited 14 days/);
        expect(view.getByText('Not known yet')).toBeInTheDocument();
        expect(view.queryByText('Place in line')).not.toBeInTheDocument();
    });

    it('explains an unnamed block generically', () => {
        renderWithUser(
            <BusinessPublish
                {...props(releasedFixture)}
                allowed_actions={[]}
                scheduled={{ ...scheduled, blocked_by: 'SOMETHING_NEW' }}
            />,
        );

        expect(within(sheet()).getByRole('status')).toHaveTextContent(
            "A release check didn't pass.",
        );
    });
});
