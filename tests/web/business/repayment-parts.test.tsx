import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';
import { ComponentRows } from '@/components/business/repayments/components';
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

    it("lists Rozine's repayment fee in what is paid now only when the server charges one", () => {
        const money = (amount: string) => ({
            currency: 'RWF' as const,
            amount,
        });
        const { rerender } = render(
            <ComponentRows
                amounts={{
                    principal: money('100000'),
                    return: money('12500'),
                    late_fees: money('0'),
                    rozine_fee: money('1125'),
                    total: money('113625'),
                }}
            />,
        );

        expect(screen.getByText('Rozine fee')).toBeInTheDocument();
        expect(screen.getByText('RWF 1,125')).toBeInTheDocument();
        expect(screen.queryByText('Late fees')).not.toBeInTheDocument();

        rerender(
            <ComponentRows
                amounts={{
                    principal: money('100000'),
                    return: money('12500'),
                    late_fees: money('0'),
                    rozine_fee: money('0'),
                    total: money('112500'),
                }}
            />,
        );
        expect(screen.queryByText('Rozine fee')).not.toBeInTheDocument();
        expect(screen.getByText('Principal')).toBeInTheDocument();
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
