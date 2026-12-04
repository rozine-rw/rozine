import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';
import { PayPanel } from '@/components/business/repayments/pay-panel';
import { ScheduleList } from '@/components/business/repayments/schedule-list';
import type { BusinessRepaymentsProps } from '@/types/business';
import overdueFixture from '../../../resources/fixtures/ui/business-repayments-overdue.json';

vi.mock('@inertiajs/react', () => import('../auditor/inertia'));

const overdue = () =>
    structuredClone(overdueFixture.props) as BusinessRepaymentsProps;

describe('Repayment parts', () => {
    it('shows Pay as processing while a payment is on its way', () => {
        const page = overdue();

        render(
            <PayPanel
                pay={page.pay}
                offered
                topUp={page.links.top_up}
                busy
                locked={false}
                onPay={vi.fn()}
            />,
        );

        expect(
            screen.getByRole('button', { name: 'Processing…' }),
        ).toBeDisabled();
    });

    it('links an instalment still owing to its receipt, with what is outstanding', () => {
        const page = overdue();
        const owing = page.schedule.find((row) => row.status === 'overdue')!;

        render(
            <ScheduleList
                schedule={[
                    {
                        ...owing,
                        paid_on: null,
                        receipt: { url: '/receipts/r1', method: 'get' },
                    },
                ]}
            />,
        );

        expect(screen.getByRole('link')).toHaveAttribute(
            'href',
            '/receipts/r1',
        );
    });
});
