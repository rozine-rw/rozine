import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AuditorAudit from '@/pages/auditor/audit';
import type { AuditProcedureProps, DifferencesStage } from '@/types/auditor';
import differences from '../../../resources/fixtures/ui/auditor-audit-differences.json';
import { renderWithUser } from '../helpers/render-with-user';
import { inertia, invalid } from './inertia';

vi.mock('@inertiajs/react', () => import('./inertia'));

vi.setConfig({ testTimeout: 30_000 });

const page = (
    change: (stage: DifferencesStage) => DifferencesStage = (stage) => stage,
): AuditProcedureProps => {
    const base = structuredClone(differences.props) as AuditProcedureProps;

    return {
        ...base,
        can_continue: true,
        stage: change(base.stage as DifferencesStage),
    };
};

const sheet = () =>
    screen.getByRole('dialog', { name: 'GreenLeaf Agro audit' });

const amount = (cause: string) =>
    within(sheet()).getByLabelText(`Amount for ${cause}`);

beforeEach(() => inertia.reset());

describe('Audit procedure — explain the monthly difference', () => {
    it('adds the costs and drawings differences from the declaration to the total (QA #674)', () => {
        render(
            <AuditorAudit
                {...page((stage) => ({
                    ...stage,
                    declared: [
                        {
                            key: 'costs',
                            declared: { currency: 'RWF', amount: '790000' },
                            verified: { currency: 'RWF', amount: '780000' },
                            difference: { currency: 'RWF', amount: '10000' },
                        },
                        {
                            key: 'drawings',
                            declared: { currency: 'RWF', amount: '120000' },
                            verified: null,
                            difference: null,
                        },
                    ],
                    difference: { currency: 'RWF', amount: '36000' },
                }))}
            />,
        );
        expect(
            within(sheet()).getByText(
                'Costs: declared RWF 790,000, verified RWF 780,000',
            ),
        ).toBeInTheDocument();
        expect(
            within(sheet()).getByText(
                'Owner drawings: declared RWF 120,000, verified not recorded',
            ),
        ).toBeInTheDocument();
        expect(
            within(sheet()).getByText('Total to explain'),
        ).toBeInTheDocument();
        expect(within(sheet()).getByText('RWF 36,000')).toBeInTheDocument();
        expect(within(sheet()).getByText('RWF 26,000')).toBeInTheDocument();
    });

    it('says all three match when every declared part equals what was verified', () => {
        render(
            <AuditorAudit
                {...page((stage) => ({
                    ...stage,
                    declared: [
                        {
                            key: 'costs',
                            declared: { currency: 'RWF', amount: '780000' },
                            verified: { currency: 'RWF', amount: '780000' },
                            difference: null,
                        },
                    ],
                    difference: null,
                    explanations: [],
                }))}
            />,
        );
        expect(
            within(sheet()).getByText(
                'Cash, costs and owner drawings all match, so there is nothing to explain.',
            ),
        ).toBeInTheDocument();
    });

    it('shows a part the business did not declare as missing, not as a match', () => {
        render(
            <AuditorAudit
                {...page((stage) => ({
                    ...stage,
                    declared: [
                        {
                            key: 'costs',
                            declared: null,
                            verified: { currency: 'RWF', amount: '780000' },
                            difference: { currency: 'RWF', amount: '780000' },
                        },
                    ],
                    difference: { currency: 'RWF', amount: '780000' },
                }))}
            />,
        );
        expect(
            within(sheet()).getByText(
                'Costs: declared not recorded, verified RWF 780,000',
            ),
        ).toBeInTheDocument();
        expect(
            within(sheet()).queryByText(
                'Cash, costs and owner drawings all match, so there is nothing to explain.',
            ),
        ).not.toBeInTheDocument();
    });

    it('shows the reported, counted and difference figures with the saved amounts', () => {
        render(<AuditorAudit {...page()} />);
        expect(within(sheet()).getByText('RWF 1,210,000')).toBeInTheDocument();
        expect(within(sheet()).getByText('RWF 1,184,000')).toBeInTheDocument();
        expect(within(sheet()).getByText('RWF 26,000')).toBeInTheDocument();
        expect(within(sheet()).getByText('Counted')).toBeInTheDocument();
        expect(amount('Personal spending from the business')).toHaveValue(
            '20,000',
        );
        expect(amount('Entry error')).toHaveValue('');
        expect(within(sheet()).getByRole('status')).toHaveTextContent(
            'RWF 6,000 still to explain.',
        );
    });

    it('keeps the running total as a guide and posts each cause with an amount', () => {
        render(<AuditorAudit {...page()} />);

        fireEvent.change(amount('Entry error'), {
            target: { value: '16,000' },
        });
        expect(amount('Entry error')).toHaveValue('16,000');
        expect(within(sheet()).getByRole('status')).toHaveTextContent(
            'RWF 10,000 more than the difference. Lower an amount.',
        );

        fireEvent.change(amount('Entry error'), {
            target: { value: '6000' },
        });
        expect(within(sheet()).getByRole('status')).toHaveTextContent(
            'The whole difference is explained.',
        );

        fireEvent.change(amount('Sales not recorded'), {
            target: { value: 'abc' },
        });
        fireEvent.click(
            within(sheet()).getByRole('button', {
                name: 'Continue',
            }),
        );

        expect(inertia.calls[0].body).toEqual({
            explanations: [
                { cause: 'personal_spending', amount: '20000' },
                { cause: 'entry_error', amount: '6000' },
            ],
            step: 'differences',
            audit_id: 'mr_greenleaf',
            expected_revision: 4,
            identity_context_revision: 3,
            request_id: expect.any(String),
        });
    });

    it('has nothing to explain when the count matches the statements', () => {
        render(
            <AuditorAudit
                {...page((stage) => ({
                    ...stage,
                    observed: stage.reported,
                    difference: { currency: 'RWF', amount: '0' },
                    explanations: [],
                }))}
            />,
        );

        expect(
            within(sheet()).getByText(
                'The cash counted matches the statements, so there is nothing to explain.',
            ),
        ).toBeInTheDocument();
        expect(within(sheet()).queryByRole('status')).not.toBeInTheDocument();

        fireEvent.click(
            within(sheet()).getByRole('button', {
                name: 'Continue',
            }),
        );
        expect(inertia.calls[0].body).toMatchObject({
            explanations: [],
            step: 'differences',
        });
    });

    it('reads figures the server could not give as unavailable', () => {
        render(
            <AuditorAudit
                {...page((stage) => ({
                    ...stage,
                    reported: null,
                    observed: null,
                    cash_difference: null,
                    difference: null,
                    explanations: [],
                }))}
            />,
        );

        expect(within(sheet()).getAllByText('Unavailable')).toHaveLength(3);
    });

    it('shows the server’s refusal beside the causes', async () => {
        inertia.queue.push(
            invalid({
                explanations:
                    'Explain the whole difference of RWF 26000, to the franc.',
            }),
        );
        const { user } = renderWithUser(<AuditorAudit {...page()} />);

        await user.click(
            within(sheet()).getByRole('button', {
                name: 'Continue',
            }),
        );

        expect(
            await within(sheet()).findByText(
                'Explain the whole difference of RWF 26000, to the franc.',
            ),
        ).toBeInTheDocument();
        expect(amount('Entry error')).toHaveAttribute('aria-invalid', 'true');
        expect(amount('Entry error')).toHaveAttribute(
            'aria-describedby',
            'auditor-differences-error',
        );
    });
});
