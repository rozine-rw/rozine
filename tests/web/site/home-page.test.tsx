import { fireEvent, render, screen, within } from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import Home from '@/pages/home';

vi.mock('@inertiajs/react', () => import('./landing-inertia'));

const header = () => screen.getByRole('banner');
const tab = (name: string) => within(header()).getByRole('button', { name });
const heading = (name: string | RegExp) =>
    screen.getByRole('heading', { level: 1, name });

beforeEach(() => {
    window.history.replaceState(null, '', '/');
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe('the landing page views', () => {
    it('opens on Invest with its calculator', () => {
        render(<Home />);

        expect(
            heading(/Earn 11–14% in 3 to 6 months lending/),
        ).toBeInTheDocument();
        expect(tab('Invest')).toHaveAttribute('aria-current', 'page');
        expect(screen.getByTestId('earn-back')).toHaveTextContent(
            'RWF 112,500',
        );
        expect(
            screen.getByRole('heading', {
                name: 'Be told the day Rozine opens.',
            }),
        ).toBeInTheDocument();
    });

    it('lists what every business on Rozine has', () => {
        render(<Home />);

        expect(screen.getByText(/Every one of them has:/u)).toBeInTheDocument();
        const standards = screen
            .getAllByRole('listitem')
            .map((item) => item.textContent);

        expect(standards).toEqual(
            expect.arrayContaining([
                '3 years of bank records',
                'RWF 30M+ in sales a year',
                'A profit it can show in its records',
            ]),
        );
    });

    it('switches to every tab from the header and gives each its own address', () => {
        render(<Home />);

        fireEvent.click(tab('Borrow'));
        expect(
            heading('Borrow up to RWF 100M with no collateral.'),
        ).toBeInTheDocument();
        expect(window.location.hash).toBe('#businesses');
        expect(
            screen.getByRole('heading', {
                name: 'Be one of the first businesses to borrow on Rozine.',
            }),
        ).toBeInTheDocument();

        fireEvent.click(tab('Protection'));
        expect(
            heading(
                "Your money is held in a separate bank account, never in Rozine's.",
            ),
        ).toBeInTheDocument();
        expect(window.location.hash).toBe('#how-it-works');

        fireEvent.click(tab('About'));
        expect(
            heading(
                'Rozine is a Kigali company that lets people in Rwanda lend to Rwandan businesses.',
            ),
        ).toBeInTheDocument();
        expect(window.location.hash).toBe('#about');

        fireEvent.click(tab('Questions'));
        expect(
            heading('Questions investors and business owners ask.'),
        ).toBeInTheDocument();
        expect(window.location.hash).toBe('#help');

        fireEvent.click(tab('Invest'));
        expect(heading(/Earn 11–14%/)).toBeInTheDocument();
        expect(window.location.hash).toBe('');
        expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
    });

    it('takes the logo and the home page links to their views', () => {
        render(<Home />);

        fireEvent.click(
            screen.getByRole('button', { name: 'How your money is protected' }),
        );
        expect(
            heading(/Your money is held in a separate bank account/),
        ).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Rozine home' }));
        expect(heading(/Earn 11–14%/)).toBeInTheDocument();

        fireEvent.click(
            screen.getByRole('button', { name: 'See every protection →' }),
        );
        expect(
            heading(/Your money is held in a separate bank account/),
        ).toBeInTheDocument();

        fireEvent.click(tab('Invest'));
        fireEvent.click(
            screen.getByRole('button', {
                name: 'See how much you could borrow →',
            }),
        );
        expect(heading(/Borrow up to RWF 100M/)).toBeInTheDocument();

        fireEvent.click(tab('Invest'));
        fireEvent.click(
            screen.getByRole('button', { name: 'Who runs Rozine →' }),
        );
        expect(heading(/Rozine is a Kigali company/)).toBeInTheDocument();
    });

    it('points every waitlist call to action at the form', () => {
        render(<Home />);

        for (const link of screen.getAllByRole('link', {
            name: /Join the waitlist/,
        })) {
            expect(link).toHaveAttribute('href', '#join');
        }

        fireEvent.click(tab('Borrow'));
        expect(
            screen.getByRole('link', { name: 'Join the business waitlist →' }),
        ).toHaveAttribute('href', '#join');
    });

    it('keeps the address when the open tab is chosen again', () => {
        render(<Home />);

        fireEvent.click(tab('Questions'));
        const before = window.history.length;
        fireEvent.click(tab('Questions'));

        expect(window.location.hash).toBe('#help');
        expect(window.history.length).toBe(before);
    });
});

describe('the Invest calculator', () => {
    it('follows the amount, the term and the rating', () => {
        render(<Home />);

        fireEvent.change(
            screen.getByRole('slider', { name: 'Amount you put in' }),
            {
                target: { value: '1000000' },
            },
        );
        expect(screen.getByTestId('earn-back')).toHaveTextContent(
            'RWF 1,125,000',
        );

        const term = within(screen.getByRole('group', { name: 'Term' }));
        fireEvent.click(term.getByRole('button', { name: '3 mo' }));
        expect(term.getByRole('button', { name: '3 mo' })).toHaveAttribute(
            'aria-pressed',
            'true',
        );
        expect(screen.getByTestId('earn-back')).toHaveTextContent(
            'RWF 1,115,000',
        );

        const rating = within(screen.getByRole('group', { name: 'Rating' }));
        fireEvent.click(rating.getByRole('button', { name: 'Strong' }));
        expect(screen.getByTestId('earn-back')).toHaveTextContent(
            'RWF 1,110,000',
        );
        fireEvent.click(rating.getByRole('button', { name: 'Distressed' }));
        expect(screen.getByTestId('earn-back')).toHaveTextContent(
            'RWF 1,125,000',
        );
    });
});

describe('the app tour on Invest', () => {
    it('draws the invest screen and the automatic investing settings', () => {
        render(<Home />);

        const deal = screen.getByRole('img', {
            name: 'The Rozine app showing a business raising',
        });
        expect(deal).toHaveTextContent('Sebeya Logistics');
        expect(deal).toHaveTextContent('6h 12m left for manual');
        expect(deal).toHaveTextContent('RWF 113,000');
        expect(deal).toHaveTextContent('6 months · cancel within 12 hours');

        const automatic = screen.getByRole('img', {
            name: 'The Rozine app showing automatic investing settings',
        });
        expect(automatic).toHaveTextContent('MONTHLY BUDGET');
        expect(automatic).toHaveTextContent(
            'Up to 25% in higher-return businesses',
        );
        expect(automatic).toHaveTextContent('Reinvest balance');
        expect(automatic).toHaveTextContent('Sectors to skip');
        expect(
            screen.getByText(
                'Cancel within 12 hours and the money returns to your wallet.',
            ),
        ).toBeInTheDocument();
    });
});

describe('the Borrow view', () => {
    it.each(['tab', 'shared link'])(
        'explains offer pricing with one consistent range via the %s',
        (entry) => {
            if (entry === 'shared link') {
                window.history.replaceState(null, '', '/#businesses');
            }

            render(<Home />);

            if (entry === 'tab') {
                fireEvent.click(tab('Borrow'));
            }

            expect(
                screen.getByRole('heading', {
                    level: 2,
                    name: '13–16% of the amount for the whole term, plus 2% when you are funded. Nothing else.',
                }),
            ).toBeInTheDocument();
            const explanation = screen.getByText(
                /Your rate comes from one published table, set by your rating and how long you borrow/u,
            );
            expect(explanation).toHaveTextContent(
                'It is charged once for the whole term, never per year, and it never grows.',
            );
            expect(explanation).toHaveTextContent(
                'The 2% fee is taken only if your raise fills.',
            );
            expect(explanation).not.toHaveTextContent(/10\s*[–-]\s*15%/u);
            expect(
                screen.getByText('Platform fee (2%, once)'),
            ).toBeInTheDocument();
        },
    );

    it('promises the money only once the raise is funded and the 12 hours have passed', () => {
        render(<Home />);
        fireEvent.click(tab('Borrow'));

        const hero = screen.getByText(
            /Investors in Rwanda lend to you on your records/u,
        );
        expect(hero).toHaveTextContent(
            "Once your raise is fully funded and investors' 12 hours have passed, the money is sent to your account.",
        );
        expect(hero).not.toHaveTextContent(/about a day/u);
    });

    it('estimates the loan from a year of sales', () => {
        render(<Home />);
        fireEvent.click(tab('Borrow'));

        expect(screen.getByTestId('raise-max')).toHaveTextContent('RWF 42M');
        fireEvent.change(
            screen.getByRole('slider', { name: 'Your sales in a year' }),
            {
                target: { value: '400000000' },
            },
        );
        expect(screen.getByTestId('raise-max')).toHaveTextContent('RWF 100M');
        expect(
            screen.getByText('The RWF 100M maximum per raise'),
        ).toBeInTheDocument();
    });

    it('opens one business question at a time and can close it', () => {
        render(<Home />);
        fireEvent.click(tab('Borrow'));

        const first = screen.getByRole('button', {
            name: /Do I need collateral\?/,
        });
        expect(first).toHaveAttribute('aria-expanded', 'true');

        const last = screen.getByRole('button', {
            name: /Can I borrow again\?/,
        });
        fireEvent.click(last);
        expect(last).toHaveAttribute('aria-expanded', 'true');
        expect(first).toHaveAttribute('aria-expanded', 'false');
        expect(
            screen.getByText(
                'Yes. Pay on time and open your next raise in your final month, up to 1.5 times your current loan. The new money arrives once the current loan is repaid.',
            ),
        ).toBeInTheDocument();

        fireEvent.click(last);
        expect(last).toHaveAttribute('aria-expanded', 'false');
    });
});

describe('the Protection view', () => {
    it('shows the money strip once to readers and the journey of six steps', () => {
        render(<Home />);
        fireEvent.click(tab('Protection'));

        expect(screen.getAllByRole('img', { name: 'Livestock' })).toHaveLength(
            1,
        );
        expect(
            screen.getByRole('heading', { name: 'Your money is back' }),
        ).toBeInTheDocument();
        expect(screen.getByText('Day 31')).toBeInTheDocument();
        expect(screen.getByText('Due date')).toBeInTheDocument();
        expect(
            screen.getByRole('heading', {
                name: '20% of every raise is kept for 12 hours for people who choose by hand.',
            }),
        ).toBeInTheDocument();
        expect(screen.getByText('After 12 hours')).toBeInTheDocument();
        expect(
            screen.getByText(
                'Rozine is paid by the businesses: a 2% fee when a raise is funded, and 2 percentage points of the rate they pay.',
            ),
        ).toBeInTheDocument();
    });
});

describe('the Questions view', () => {
    it('switches topics and opens the first question of each', () => {
        render(<Home />);
        fireEvent.click(tab('Questions'));

        const topics = within(
            screen.getByRole('tablist', { name: 'Help topics' }),
        );
        expect(topics.getByRole('tab', { name: 'Investing' })).toHaveAttribute(
            'aria-selected',
            'true',
        );
        expect(
            screen.getByRole('button', { name: /Is my money guaranteed\?/ }),
        ).toHaveAttribute('aria-expanded', 'true');

        fireEvent.click(
            screen.getByRole('button', { name: /Is 14% a yearly rate\?/ }),
        );
        fireEvent.click(topics.getByRole('tab', { name: 'Account' }));
        expect(topics.getByRole('tab', { name: 'Account' })).toHaveAttribute(
            'aria-selected',
            'true',
        );
        expect(
            screen.getByRole('button', { name: /Who can invest\?/ }),
        ).toHaveAttribute('aria-expanded', 'true');
        expect(
            screen.getAllByRole('link', { name: 'info@rozine.rw' })[0],
        ).toHaveAttribute('href', 'mailto:info@rozine.rw');
        const legalLinks = within(
            screen.getByRole('navigation', { name: 'Legal' }),
        ).getAllByRole('link');

        for (const link of legalLinks) {
            expect(link).toHaveClass('rz-tap');
        }

        fireEvent.click(topics.getByRole('tab', { name: 'Your money' }));
        expect(
            screen.getByRole('button', { name: /Where is my money held\?/ }),
        ).toBeInTheDocument();
        fireEvent.click(topics.getByRole('tab', { name: 'For businesses' }));
        expect(
            screen.getByRole('button', { name: /Do I need collateral\?/ }),
        ).toBeInTheDocument();
    });
});

describe('the v4 sections', () => {
    it('shows the monthly visit, the neighbourhood and why Rozine exists on Invest', () => {
        render(<Home />);

        expect(
            screen.getByRole('heading', {
                level: 2,
                name: 'Every month, an accountant visits the business you lent to. You get the report.',
            }),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                "Each month's report comes to you, sealed by the accountant",
            ),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('heading', {
                level: 2,
                name: 'Walk past a business you lent to, and the app tells you.',
            }),
        ).toBeInTheDocument();
        expect(
            screen.getByText('You are 300 m from Kawa Café'),
        ).toBeInTheDocument();
        expect(
            screen.getByText(/It is never counted in your return\./u),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('heading', {
                level: 2,
                name: 'A good business should be able to borrow on its record, not on land it owns.',
            }),
        ).toBeInTheDocument();
    });

    it('introduces the team, the plan and how Rozine is paid on About', () => {
        window.history.replaceState(null, '', '/#about');
        render(<Home />);

        expect(
            screen
                .getAllByRole('heading', { level: 3 })
                .map((h) => h.textContent),
        ).toEqual(
            expect.arrayContaining([
                'Loans of 3 to 6 months',
                'Robert Tumaini Ingabire',
                'Erastus Cheruiyot Kirui',
                'Kamau Kimani, CPA',
                'Aminu Hussain',
                'By the businesses that borrow.',
                'In a separate account at a licensed Rwandan bank.',
            ]),
        );
        expect(tab('About')).toHaveAttribute('aria-current', 'page');
    });
});
