import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';
import { BusinessMonitors } from '@/components/admin/parties/business-monitors';
import type { BusinessMonitors as Monitors } from '@/types/admin';

const quiet: Monitors = {
    prospectus: null,
    raise: { open: [], business_paused: false, new_raise_refusal: null },
    repeat: null,
};

const region = () =>
    screen.getByRole('region', { name: "Why a raise is or isn't live" });

describe('Business monitors in the staff view (#821)', () => {
    it('says when there is no prospectus, no open raise and no wait', () => {
        render(<BusinessMonitors monitors={quiet} section="title" />);

        expect(region()).toHaveTextContent(
            'No submitted application has a prospectus yet.',
        );
        expect(region()).toHaveTextContent('No raise is open.');
        expect(region()).toHaveTextContent(
            'No wait: a new raise may start today.',
        );
    });

    it('lists each gate with the fix for a failing one, an open raise and its clock, and the repeat wait', () => {
        render(
            <BusinessMonitors
                section="title"
                monitors={{
                    prospectus: {
                        application_id: 'app1',
                        title: 'Cold room expansion',
                        version: 3,
                        signed: false,
                        unavailable: null,
                        gates: [
                            {
                                id: 'P-G01',
                                section: 'purpose',
                                passed: true,
                                fix: null,
                            },
                            {
                                id: 'P-G09',
                                section: 'risks',
                                passed: false,
                                fix: 'Add at least 3 business risks.',
                            },
                        ],
                    },
                    raise: {
                        open: [
                            {
                                campaign_id: 'c1',
                                title: 'Kivu Harvest · Note 2',
                                closes_at: '2026-12-30T10:00:00+02:00',
                            },
                        ],
                        business_paused: false,
                        new_raise_refusal: null,
                    },
                    repeat: {
                        reason: 'REPEAT_WAIT_FAILED_RAISE',
                        until: '2027-01-30',
                        late: false,
                    },
                }}
            />,
        );

        expect(region()).toHaveTextContent(
            'Cold room expansion, version 3: 1 of 2 gates pass.',
        );
        const items = within(region()).getAllByRole('listitem');
        expect(items[0]).toHaveTextContent('P-G01 Passes');
        expect(items[0]).toHaveTextContent('Pass');
        expect(items[1]).toHaveTextContent(
            'P-G09 Add at least 3 business risks.',
        );
        expect(items[1]).toHaveTextContent('Fix needed');
        expect(items[2]).toHaveTextContent('Kivu Harvest · Note 2');
        expect(items[2]).toHaveTextContent('Open');
        expect(items[2]).toHaveTextContent('Clock ends 30 Dec 2026');
        expect(region()).toHaveTextContent(
            "The last raise didn't fill. The next raise may start from 30 Jan 2027.",
        );
    });

    it('shows a signed prospectus, a paused raise, why a new raise cannot open, and an open-ended wait', () => {
        render(
            <BusinessMonitors
                section="title"
                monitors={{
                    prospectus: {
                        application_id: 'app1',
                        title: 'Cold room',
                        version: 4,
                        signed: true,
                        unavailable: null,
                        gates: [
                            {
                                id: 'P-G12',
                                section: 'declaration',
                                passed: true,
                                fix: null,
                            },
                        ],
                    },
                    raise: {
                        open: [
                            {
                                campaign_id: 'c1',
                                title: 'Note 2',
                                closes_at: '2026-12-30T10:00:00+02:00',
                            },
                        ],
                        business_paused: true,
                        new_raise_refusal: 'BUSINESS_PAUSED',
                    },
                    repeat: {
                        reason: 'REPEAT_NOTE_OUTSTANDING',
                        until: null,
                        late: true,
                    },
                }}
            />,
        );

        expect(region()).toHaveTextContent(
            'Cold room, version 4: signed and locked. 1 of 1 gates pass.',
        );
        expect(region()).toHaveTextContent('Paused: no new investments');
        expect(region()).toHaveTextContent(
            "This business is paused, so a new raise can't open.",
        );
        expect(region()).toHaveTextContent(
            'A commercial paper is still being repaid and an instalment was late',
        );
    });

    it('does not call a wait late when every instalment was on time (QA #1164)', () => {
        render(
            <BusinessMonitors
                section="title"
                monitors={{
                    ...quiet,
                    repeat: {
                        reason: 'REPEAT_NOTE_OUTSTANDING',
                        until: null,
                        late: false,
                    },
                }}
            />,
        );

        expect(region()).toHaveTextContent(
            'A commercial paper is still being repaid, on time so far. The next raise waits until it is repaid in full.',
        );
        expect(region()).not.toHaveTextContent('late');
    });

    it('explains an expired offer in words, not its code (QA #1160)', () => {
        render(
            <BusinessMonitors
                section="title"
                monitors={{
                    ...quiet,
                    prospectus: {
                        application_id: 'app1',
                        title: 'Second cold room',
                        version: 1,
                        signed: true,
                        unavailable: 'QUOTE_STALE',
                        gates: null,
                    },
                }}
            />,
        );

        expect(region()).toHaveTextContent(
            'Second cold room: its offer is no longer current, so its prospectus gates are not judged.',
        );
        expect(region()).not.toHaveTextContent('QUOTE_STALE');
    });

    it('says why the gates cannot be judged yet', () => {
        render(
            <BusinessMonitors
                section="title"
                monitors={{
                    ...quiet,
                    prospectus: {
                        application_id: 'app1',
                        title: 'Cold room',
                        version: 0,
                        signed: false,
                        unavailable: 'APPLICATION_CLOSED',
                        gates: null,
                    },
                    raise: {
                        open: [],
                        business_paused: false,
                        new_raise_refusal: 'RAISES_PAUSED',
                    },
                }}
            />,
        );

        expect(region()).toHaveTextContent(
            "Cold room: the gates can't be judged yet.",
        );
        expect(region()).toHaveTextContent(
            "New raises are paused across Rozine, so a new raise can't open.",
        );
    });
});
