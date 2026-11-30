/**
 * Content and arithmetic for the rozine.rw landing page (resources/js/pages/home.tsx),
 * taken from the "Rozine.rw v3" design. The figures are illustrations, worked on the client.
 */

export type LandingPage = 'home' | 'biz' | 'how' | 'help';
export type Band = 'Strong' | 'Stable' | 'Distressed';
export type HelpTab = 'investing' | 'money' | 'business' | 'account';
export type WaitlistRole = 'investor' | 'business';
type Faq = readonly [string, string];

/** Each view, its label in the header, and the header colour it wears. */
export const LANDING_PAGES: ReadonlyArray<[LandingPage, string, string]> = [
    ['home', 'Invest', '#1428a4'],
    ['biz', 'Businesses', '#17795a'],
    ['how', 'How it works', '#0c1830'],
    ['help', 'Help', '#1428a4'],
];

/** Each view has its own address, so back, reload and shared links land on it. */
export const PAGE_HASH: Record<LandingPage, string> = {
    home: '',
    biz: '#businesses',
    how: '#how-it-works',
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

/** The "What you could earn" example, formatted for display. */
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

/** The "How much could you raise?" estimate: 35% of yearly revenue, up to RWF 100M. */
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
                : '35% of your yearly revenue',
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
        "Tell us about your business. We'll confirm whether you meet the basics.",
    ],
    [
        'An accountant visits',
        'A licensed CPA checks your books, statements, cash records and premises in person. The app tells you exactly what to have ready.',
    ],
    [
        'Get your offer',
        'Your rating, amount, rate and repayments, in writing. Accept only if it works for you.',
    ],
    [
        'Go live with a prospectus',
        'Your listing and a full prospectus are built from your verified numbers. The raise has up to 30 days to fill.',
    ],
    [
        'Get the money',
        'Investors can fill your raise within hours. Once it is 100% funded and their 12 hours to change their mind have passed, the money is sent to your account.',
    ],
    [
        'Repay monthly',
        'Top up your Rozine wallet before each repayment day and the instalment is collected automatically. Reminders start 14 days ahead.',
    ],
    [
        'Raise again, bigger',
        'Pay on time and open your next raise in your final month, up to 1.5 times your current loan. Every repaid note builds your track record.',
    ],
]);

export const JOURNEY = step([
    [
        'You add money',
        'It goes into a separate client account at a licensed Rwandan bank and shows in your wallet.',
    ],
    [
        'A business is checked',
        'A licensed accountant verifies its records in person. Only then can it raise.',
    ],
    [
        'You invest, or automatic investing does',
        'The amount leaves your available balance right away. Cancel within 12 hours, or any time before the raise fills, for a full refund.',
    ],
    [
        'The raise fills, or refunds',
        "At 100%, once every 12-hour window has passed, the money goes to the business. If it doesn't fill in 30 days, it all comes back to you.",
    ],
    [
        "You're paid monthly",
        'Each month the accountant checks the business again and seals a report for you. Then your payout lands.',
    ],
    [
        'Your money is back',
        'Within 3 to 6 months. Reinvest balance puts it back to work, or withdraw it, or sell a note early to another investor.',
    ],
]);

const INVESTING: ReadonlyArray<Faq> = [
    [
        'Is my money guaranteed?',
        "No. You're lending to real businesses, so returns are not guaranteed and you could lose money. We check every business in person, size every loan to what it can repay, report to you monthly, pass late penalties to you and start legal recovery from day 31.",
    ],
    [
        'How much do I need to start?',
        'RWF 5,000. Every raise is split into RWF 5,000 units, so you can spread RWF 100,000 across twenty businesses.',
    ],
    [
        'Is 14% per year?',
        'No. Each note pays its rate once, over its whole term of 3 to 6 months. A 12.0% note over 5 months pays 12.0% of what you put in.',
    ],
    [
        'What does Rozine charge me?',
        'Nothing to invest and nothing on what you earn: the rate you see is the rate you get. If you sell a note early, the seller pays 2%. Rozine is paid by businesses.',
    ],
    [
        'What is automatic investing?',
        'You set it up when you sign up: a monthly budget and an investing style. Rozine invests the money in your wallet across many businesses, by the same published rules for everyone, and tells you about each investment. You can cancel any one within 12 hours. Change it, switch it off or opt out whenever you like.',
    ],
    [
        'What do Steady, Balanced and Ambitious mean?',
        'They set the most of your money that can go to businesses rated Distressed, which pay more because they are more likely to pay late or fail: 10%, 25% or 40%. Strong and Stable businesses are open to every style. No Distressed business is added until you hold 10 businesses.',
    ],
    [
        'What does Reinvest balance do?',
        'When it is on, your monthly payouts go back to work automatically. It starts on. If you turn off both Reinvest balance and automatic investing, all your money comes back as your notes end, within 6 months at most.',
    ],
    [
        'How do I get paid?',
        'Every month, part of your money and part of your return land in your Rozine wallet. Reinvest it or withdraw it to mobile money or your bank.',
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
        "Sell your note to another investor on Rozine while the business is paying on time. You set the price, up to what the note still has to pay out. The seller pays 2%; the buyer pays nothing. A sale needs a buyer, so it isn't guaranteed.",
    ],
    [
        'Where does money from a sale go?',
        'To your Sale proceeds wallet. Withdraw it to your own account or move it to your main wallet. It is never reinvested automatically.',
    ],
    [
        'What happens if a business pays late?',
        'A 5% penalty on the missed instalment on the due date, day 7 and day 30, capped at 15%, all paid to investors. Reminders run daily. From day 31, legal recovery begins.',
    ],
];

export const BIZ_FAQS: ReadonlyArray<Faq> = [
    [
        'Do I need collateral?',
        'No. Your verified records are the security. A licensed accountant checks them in person.',
    ],
    [
        'How much can I raise?',
        'From RWF 3M to RWF 100M, up to 35% of your yearly revenue. Your verified monthly cash must cover each instalment at least 1.5 times.',
    ],
    [
        'How fast do I get the money?',
        "Your listing goes live with a full prospectus once your accountant's visit is done. Investors can fill it within hours, and the money is sent once it is 100% funded and investors' 12 hours to change their mind have passed. A raise has up to 30 days to fill. When many businesses are already raising, you join a short waitlist before your accountant's visit and see your expected start date.",
    ],
    [
        'What does it cost?',
        'A rate of 13% to 16% of the amount for the whole term, from your rating and term, plus a one-time 2% platform fee. Investors receive your rate less 2 points, which Rozine keeps. Everything is shown before you accept.',
    ],
    [
        'What if I pay late?',
        'Penalties of 5% of the missed instalment on the due date, day 7 and day 30, capped at 15%, go to your investors. From day 31, legal recovery begins. You get reminders from 14 days before each repayment.',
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
        'Any adult with a valid Rwandan ID or passport and a mobile-money or bank account, after a quick identity check. Companies can invest too, after a business check.',
    ],
    [
        'How do I join?',
        "Join the waitlist. We'll message you by SMS or email the moment you can open your account.",
    ],
    [
        'Is there a limit on how much I invest?',
        'In each raise, a person can invest up to 10% and a company up to 25%, so every business is backed by many investors.',
    ],
    ['How do I contact Rozine?', 'Email admin@rozine.rw. A person answers.'],
];

/** The Help view's topics and their questions. */
export const HELP_TABS: ReadonlyArray<[HelpTab, string, ReadonlyArray<Faq>]> = [
    ['investing', 'Investing', INVESTING],
    ['money', 'Your money', MONEY],
    ['business', 'For businesses', BIZ_FAQS],
    ['account', 'Account', ACCOUNT],
];
