/**
 * Content and arithmetic for the rozine.rw landing page (resources/js/pages/home.tsx),
 * taken from the "Rozine.rw v4" design. The figures are illustrations, worked on the client.
 */

export type LandingPage = 'home' | 'biz' | 'how' | 'about' | 'help';
export type Band = 'Strong' | 'Stable' | 'Distressed';
export type HelpTab = 'investing' | 'money' | 'business' | 'account';
export type WaitlistRole = 'investor' | 'business';
type Faq = readonly [string, string];

/** Each view, its label in the header, and the header colour it wears. */
export const LANDING_PAGES: ReadonlyArray<[LandingPage, string, string]> = [
    ['home', 'Invest', '#1428a4'],
    ['biz', 'Borrow', '#17795a'],
    ['how', 'Protection', '#0c1830'],
    ['about', 'About', '#0c1830'],
    ['help', 'Questions', '#1428a4'],
];

/** Each view has its own address, so back, reload and shared links land on it. */
export const PAGE_HASH: Record<LandingPage, string> = {
    home: '',
    biz: '#businesses',
    how: '#how-it-works',
    about: '#about',
    help: '#help',
};

/** Addresses the earlier site used, still honoured. */
const LEGACY_HASH: Record<string, LandingPage> = {
    '#investors': 'home',
};

/**
 * The view an address names. An empty fragment is the Invest view; a fragment that
 * names no view (such as #join) leaves the page where it is.
 */
export function pageFromHash(hash: string): LandingPage | null {
    if (hash === '' || hash === '#') {
        return 'home';
    }

    const found = (Object.keys(PAGE_HASH) as LandingPage[]).find(
        (page) => PAGE_HASH[page] === hash,
    );

    return found ?? LEGACY_HASH[hash] ?? null;
}

export const TERMS = [3, 4, 5, 6] as const;
export const BANDS: readonly Band[] = ['Strong', 'Stable', 'Distressed'];

/** What an investor earns over a 3-month term, by band (BRS v4.1: the business rate less 2 points). */
const BAND_RATE: Record<Band, number> = {
    Strong: 11,
    Stable: 11.5,
    Distressed: 12.5,
};

export const rwf = (amount: number): string =>
    'RWF ' + Math.round(amount).toLocaleString('en-US');

const millions = (amount: number): string =>
    'RWF ' + (amount / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';

/** The investor's whole-term rate for a band and term: half a point more for every extra month. */
export function rateFor(band: Band, term: number): number {
    return BAND_RATE[band] + (term - 3) * 0.5;
}

/** The "Work out your return" example, formatted for display. */
export function investorExample(amount: number, term: number, band: Band) {
    const rate = rateFor(band, term);
    const earn = (amount * rate) / 100;
    const back = amount + earn;

    return {
        amount: rwf(amount),
        rate: rate.toFixed(1) + '%',
        earn: '+' + rwf(earn),
        back: rwf(back),
        month: rwf(back / term),
    };
}

/** The "How much could you borrow?" estimate: 35% of a year's sales, up to RWF 100M. */
export function businessEstimate(revenue: number) {
    const cap = Math.min(
        100000000,
        Math.floor((revenue * 0.35) / 100000) * 100000,
    );

    return {
        revenue: millions(revenue),
        max: millions(cap),
        cap:
            cap >= 100000000
                ? 'The RWF 100M maximum per raise'
                : '35% of your sales in a year',
    };
}

/** A place in the queue, written the way the design shows it. */
export const formatPosition = (position: number): string =>
    position.toLocaleString('en-US');

/**
 * What is wrong with the waitlist form before it is sent, or '' when nothing is.
 * The server checks the same things again.
 */
export function contactProblem(
    role: WaitlistRole,
    name: string,
    contact: string,
): string {
    if (name.trim().length < 2) {
        return role === 'business'
            ? 'Add your business name.'
            : 'Add your name.';
    }

    const typed = contact.trim();
    const isPhone = /^\+?\d[\d\s\-()]{8,}$/.test(typed);
    const isEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(typed);

    return isPhone || isEmail ? '' : 'Add a valid phone number or email.';
}

const step = (pairs: ReadonlyArray<Faq>): ReadonlyArray<Faq> => pairs;

export const BIZ_STEPS = step([
    [
        'Join the waitlist',
        'Tell us about your business. We call to check you meet the basics.',
    ],
    [
        'An accountant visits',
        'A certified accountant checks your books, bank and mobile-money statements, cash records and premises in person. The app lists exactly what to have ready.',
    ],
    [
        'Get your offer in writing',
        'Your rating, amount, rate and monthly repayment. Accept only if it works for you.',
    ],
    [
        'Go live',
        "Your listing and prospectus are built from the accountant's figures. The raise has up to 30 days to fill.",
    ],
    [
        'Get the money',
        'Investors can fill a raise within hours. Once it is 100% funded and their 12 hours to cancel have passed, the money is sent to your account.',
    ],
    [
        'Repay monthly',
        'Top up your Rozine wallet before each repayment day and the instalment is taken automatically. Reminders start 14 days ahead.',
    ],
    [
        'Borrow again, more',
        'Pay on time and open your next raise in your final month, up to 1.5 times your current loan.',
    ],
]);

export const JOURNEY = step([
    [
        'You add money',
        'It goes into a separate client account at a licensed Rwandan bank, and shows in your Rozine wallet.',
    ],
    [
        'A business is checked',
        'A certified accountant checks its records in person. Only then can it ask to borrow.',
    ],
    [
        'You lend, or automatic investing does',
        'The amount is set aside from your balance at once. Cancel within 12 hours, or any time before the raise fills, for a full refund.',
    ],
    [
        'The raise fills, or refunds',
        "At 100%, once every 12-hour window has passed, the money goes to the business. If it doesn't fill in 30 days, it all comes back to you.",
    ],
    [
        'You are paid monthly',
        'Each month the accountant checks the business again and seals a report for you. Then your payout lands.',
    ],
    [
        'Your money is back',
        'Within 3 to 6 months. Lend it again, withdraw it, or sell early to another investor.',
    ],
]);

const INVESTING: ReadonlyArray<Faq> = [
    [
        'Is my money guaranteed?',
        'No. You are lending to real businesses, so returns are not guaranteed and you can lose money. To lower that risk, an accountant checks every business in person, each loan is sized to what the business can repay, you get a report every month, late penalties are paid to you, and legal recovery starts on day 31.',
    ],
    [
        'How much do I need to start?',
        'RWF 5,000. Every raise is split into RWF 5,000 parts, so RWF 100,000 can be spread across twenty businesses.',
    ],
    [
        'Is 14% a yearly rate?',
        'No. It is the rate for the whole term of 3 to 6 months. Lend RWF 100,000 at 12.0% for 5 months and you get RWF 112,000 back, in 5 monthly payments.',
    ],
    [
        'What does Rozine charge me?',
        'Nothing to invest and nothing on what you earn: the rate you see is the rate you get. If you sell early to another investor, you pay 2%. Rozine is paid by the businesses.',
    ],
    [
        'What is automatic investing?',
        'You set a monthly budget and an investing style when you sign up. Rozine then lends the money in your wallet across many businesses, by the same published rules for everyone, and tells you about each one. You can cancel any of them within 12 hours, and change or switch off automatic investing whenever you like.',
    ],
    [
        'What do Steady, Balanced and Ambitious mean?',
        'They set the most of your money that can go to businesses rated Distressed: 10%, 25% or 40%. Those pay more because they are more likely to pay late or fail. Every style can lend to Strong and Stable businesses, and no Distressed business is added until you have lent to 10 businesses.',
    ],
    [
        'What does Reinvest balance do?',
        'When it is on, your monthly payouts are lent again automatically. It starts on. If you switch off both Reinvest balance and automatic investing, all your money comes back as your loans end, within 6 months at most.',
    ],
    [
        'How do I get paid?',
        'Every month, part of your money and part of your return land in your Rozine wallet. Lend it again, or withdraw it to mobile money or your bank.',
    ],
];

const MONEY: ReadonlyArray<Faq> = [
    [
        'Where is my money held?',
        'In a separate client account at a licensed Rwandan bank. It shows in your Rozine wallet, but Rozine can never use it for itself.',
    ],
    [
        'Can I change my mind?',
        'Yes. Cancel any investment within 12 hours, or any time before the raise reaches 100%, for a full refund.',
    ],
    [
        'What if a raise never fills?',
        "Each raise has 30 days to reach 100%. If it doesn't, every investor gets their money back in full and no one pays a fee.",
    ],
    [
        'Can I get my money out early?',
        "Sell to another investor on Rozine while the business is paying on time. You set the price, up to what the loan still has to pay out. The seller pays 2% and the buyer pays nothing. A sale needs a buyer, so it isn't guaranteed.",
    ],
    [
        'Where does money from a sale go?',
        'To your Sale proceeds wallet. Withdraw it to your own account or move it to your main wallet. It is never reinvested automatically.',
    ],
    [
        'What happens if a business pays late?',
        'A 5% penalty on the missed instalment on the due date, again on day 7 and again on day 30, up to 15% in all. All of it is paid to investors. The business is reminded every day, and from day 31 legal recovery begins.',
    ],
];

export const BIZ_FAQS: ReadonlyArray<Faq> = [
    [
        'Do I need collateral?',
        'No land or building is needed. Your records are what investors rely on, so a certified accountant checks them in person.',
    ],
    [
        'How much can I raise?',
        'From RWF 3M to RWF 100M, and no more than 35% of your sales in a year. Your monthly cash, as the accountant verifies it, must cover each instalment at least 1.5 times.',
    ],
    [
        'How fast do I get the money?',
        "Your listing goes live with a full prospectus once your accountant's visit is done. Investors can fill it within hours, and the money is sent once it is 100% funded and investors' 12 hours to change their mind have passed. A raise has up to 30 days to fill. When many businesses are already raising, you join a short waitlist before your accountant's visit and see your expected start date.",
    ],
    [
        'What does it cost?',
        'A rate of 13% to 16% of the amount for the whole term, set by your rating and term, plus a one-time 2% fee when you are funded. Investors receive your rate less 2 percentage points, which Rozine keeps. You see every figure before you accept.',
    ],
    [
        'What if I pay late?',
        'A 5% penalty on the missed instalment on the due date, day 7 and day 30, up to 15% in all, paid to your investors. From day 31, legal recovery begins. Reminders start 14 days before each repayment, so it rarely comes to that.',
    ],
    [
        'Who cannot raise?',
        'Lenders, microfinance institutions and investment companies, and holding companies raising for their subsidiaries. The company that runs the business raises in its own name.',
    ],
    [
        'Can I borrow again?',
        'Yes. Pay on time and open your next raise in your final month, up to 1.5 times your current loan. The new money arrives once the current loan is repaid.',
    ],
];

const ACCOUNT: ReadonlyArray<Faq> = [
    [
        'Who can invest?',
        'Any adult with a valid Rwandan ID or a passport, and a mobile-money or bank account, after a short identity check. Companies can invest too, after a business check.',
    ],
    [
        'How do I join?',
        "Join the waitlist. We'll send you one message, by SMS or email, when you can open an account.",
    ],
    [
        'Is there a limit on how much I invest?',
        'In each raise, a person can lend up to 10% of the amount and a company up to 25%, so every business is backed by many investors.',
    ],
    ['How do I contact Rozine?', 'Email info@rozine.rw. A person answers.'],
];

/** The Help view's topics and their questions. */
export const HELP_TABS: ReadonlyArray<[HelpTab, string, ReadonlyArray<Faq>]> = [
    ['investing', 'Investing', INVESTING],
    ['money', 'Your money', MONEY],
    ['business', 'For businesses', BIZ_FAQS],
    ['account', 'Account', ACCOUNT],
];
