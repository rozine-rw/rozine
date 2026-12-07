import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';
import { BusinessReadiness } from '@/components/admin/parties/business-readiness';

describe('Business readiness in the staff 360', () => {
    it('says so when no requirement has been triggered', () => {
        render(<BusinessReadiness requirements={[]} section="title" />);

        expect(
            screen.getByText(
                'No readiness requirement has been triggered yet.',
            ),
        ).toBeInTheDocument();
    });

    it('shows each requirement with its status and the date that matters', () => {
        render(
            <BusinessReadiness
                section="title"
                requirements={[
                    {
                        code: 'C1',
                        status: 'met',
                        triggered_on: '2026-10-01',
                        due_on: '2026-11-01',
                        met_on: '2026-10-20',
                    },
                    {
                        code: 'F2',
                        status: 'overdue',
                        triggered_on: '2026-09-01',
                        due_on: '2026-10-15',
                        met_on: null,
                    },
                    {
                        code: 'F3',
                        status: 'due',
                        triggered_on: '2026-11-01',
                        due_on: null,
                        met_on: null,
                    },
                ]}
            />,
        );

        const section = screen.getByRole('region', {
            name: 'Readiness requirements',
        });
        const rows = within(section).getAllByRole('listitem');
        expect(rows).toHaveLength(3);
        expect(rows[0]).toHaveTextContent('Tax and RSSB up to date');
        expect(rows[0]).toHaveTextContent('Met');
        expect(rows[0]).toHaveTextContent('2026');
        expect(rows[1]).toHaveTextContent('Qualified accountant');
        expect(rows[1]).toHaveTextContent('Overdue');
        expect(rows[1]).toHaveTextContent('2026');
        expect(rows[2]).toHaveTextContent('Finance manager');
        expect(rows[2]).toHaveTextContent('Due');
        expect(rows[2]).not.toHaveTextContent('2026');
    });
});
