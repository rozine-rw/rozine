import { Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useRiskStatementsCleared } from '@/components/investor/risk-gate';
import { POSITIVE_TEXT } from '@/components/investor/tokens';
import { C3Notice } from '@/components/rozine/c3-notice';
import { Icon } from '@/components/rozine/icon';
import { LogoMark } from '@/components/rozine/logo';
import { Spinner } from '@/components/ui/spinner';
import { useC3Command } from '@/hooks/use-c3-command';
import type { C3Resource } from '@/hooks/use-c3-command';
import { useTranslation } from '@/hooks/use-translation';
import { formatCompactBare } from '@/lib/investor/format';
import { formatDate, formatRwf } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type {
    C3InvestorWalletProps,
    DepositFunding,
    FundingMethod,
    PayoutAccountKind,
} from '@/types/investor';
import type { Money } from '@/types/money';
import type { RouteAction, RouteLink } from '@/types/routing';
import type {
    C3PreviewOutcome,
    ProviderOutcomeState,
} from '@/types/settlement';

/** Mobile-money and bank marks, drawn rather than loaded (the design's logo files are missing). */
const METHOD_TILE: Record<PayoutAccountKind, string> = {
    mtn: 'bg-[#ffcb05] text-[#0c1830]',
    airtel: 'bg-[#e4002b] text-white',
    bank: 'bg-[#0c1830] text-white dark:bg-rz-surface-muted',
};

export function MethodMark({
    kind,
    size = 'md',
}: {
    kind: PayoutAccountKind;
    size?: 'sm' | 'md';
}) {
    return (
        <span
            className={cn(
                'flex shrink-0 items-center justify-center rounded-[9px]',
                size === 'md' ? 'size-[30px] text-base' : 'size-[26px] text-sm',
                METHOD_TILE[kind],
            )}
        >
            <Icon
                name={kind === 'bank' ? 'bank' : 'phone'}
                tone={kind === 'mtn' ? 'blue' : 'white'}
            />
        </span>
    );
}

const BUCKETS = ['held', 'committed'] as const;

/**
 * The blue balance card (design L3006–3016), in C3's ledger terms (H5): it leads with the
 * available balance, the only spendable part, then held, committed and the total. Pending deposits are listed beneath and are not
 * part of the total: nothing is credited before a verified success. A restriction says whether
 * deposits still work from `depositOffered` (the page's `allowed_actions`), never on its own.
 */
export function BalanceCard({
    wallet,
    depositOffered,
}: {
    wallet: C3InvestorWalletProps['wallet'];
    depositOffered: boolean;
}) {
    const { t, locale } = useTranslation();

    return (
        <section
            aria-label={t('investor.wallet.c3.available_balance')}
            className="relative mt-3.5 shrink-0 overflow-hidden rounded-[20px] bg-[linear-gradient(135deg,#2440ff_0%,#1e3aff_58%,#10228a_100%)] p-5"
        >
            <span className="pointer-events-none absolute -top-[42px] -right-8 size-[150px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,.16),rgba(255,255,255,0)_70%)]" />
            {/* The status reads first so the label sits right beside the figure it names. */}
            <div className="relative flex flex-row-reverse items-center justify-between">
                <span className="inline-flex items-center gap-[5px] rounded-[10px] bg-white/[.14] px-[9px] py-1 text-[10px] font-semibold text-white">
                    <span
                        className={cn(
                            'size-1.5 rounded-full',
                            wallet.status === 'active'
                                ? 'bg-[#6ae8bf]'
                                : 'bg-[#ffc44f]',
                        )}
                    />
                    {t(`investor.wallet.status.${wallet.status}`)}
                </span>
                <span className="text-[10.5px] font-bold tracking-[.08em] text-white uppercase">
                    {t('investor.wallet.c3.available_balance')}
                </span>
            </div>
            <p className="relative mt-2.5 text-[30px] font-bold tracking-[-.6px] text-white">
                {formatRwf(wallet.breakdown.available)}
            </p>
            <dl className="relative mt-3 grid grid-cols-3 gap-2 border-t border-white/[.16] pt-3">
                {BUCKETS.map((bucket) => (
                    <div key={bucket} className="min-w-0">
                        <dt className="text-[10px] font-semibold text-white/80">
                            {t(`investor.wallet.c3.bucket.${bucket}`)}
                        </dt>
                        <dd className="mt-0.5 text-[13px] leading-tight font-bold text-white">
                            {formatRwf(wallet.breakdown[bucket])}
                        </dd>
                    </div>
                ))}
                <div className="min-w-0">
                    <dt className="text-[10px] font-semibold text-white/80">
                        {t('investor.wallet.c3.total')}
                    </dt>
                    <dd className="mt-0.5 text-[13px] leading-tight font-bold text-white">
                        {formatRwf(wallet.total)}
                    </dd>
                </div>
            </dl>
            <p className="relative mt-2 text-[11px] text-white/85">
                {t('investor.wallet.c3.spendable')}
            </p>
            {wallet.restriction !== null && (
                <p
                    role="status"
                    className="relative mt-2 rounded-[10px] bg-white/[.14] px-2.5 py-1.5 text-[11px] text-white"
                >
                    {t(
                        depositOffered
                            ? 'investor.wallet.c3.restricted'
                            : 'investor.wallet.c3.restricted_unavailable',
                        {
                            date: formatDate(wallet.restriction.since, locale),
                        },
                    )}
                </p>
            )}
            <div className="relative mt-3 flex items-center justify-between border-t border-white/[.16] pt-[11px]">
                <span className="flex flex-col text-[11.5px] text-white">
                    <span>
                        {wallet.pending_deposits.amount === '0'
                            ? t('investor.wallet.c3.no_pending')
                            : t('investor.wallet.c3.pending_deposits', {
                                  amount: formatRwf(wallet.pending_deposits),
                              })}
                    </span>
                    {wallet.pending_withdrawals.amount !== '0' && (
                        <span>
                            {t('investor.wallet.pending_withdrawal', {
                                amount: formatRwf(wallet.pending_withdrawals),
                            })}
                        </span>
                    )}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/90">
                    <LogoMark className="size-[15px] text-white/90" />
                    {t('investor.wallet.rozine_wallet')}
                </span>
            </div>
        </section>
    );
}

/** The verified accounts to pay from or to, as a radio group. */
function MethodChoices({
    methods,
    method,
    choose,
    sending = false,
}: {
    methods: FundingMethod[];
    method: string;
    choose: (id: string) => void;
    sending?: boolean;
}) {
    const { t } = useTranslation();
    const label = sending
        ? t('investor.wallet.method_to')
        : t('investor.wallet.method');

    return (
        <>
            <p className="mt-3.5 text-[10px] font-bold tracking-[.05em] text-rz-slate uppercase">
                {label}
            </p>
            <div
                role="radiogroup"
                aria-label={label}
                className="mt-1.5 flex flex-col gap-2"
            >
                {methods.map((option) => {
                    const on = option.id === method;

                    return (
                        <button
                            key={option.id}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            onClick={() => choose(option.id)}
                            className={cn(
                                'flex items-center gap-[11px] rounded-xl border-[1.5px] px-[11px] py-[9px] text-left',
                                on
                                    ? 'border-[#d6e4ff] bg-rz-page dark:border-rz-investor'
                                    : 'border-rz-border bg-rz-surface',
                            )}
                        >
                            <MethodMark kind={option.kind} />
                            <span className="min-w-0 flex-1">
                                <span className="block text-[13px] font-semibold text-rz-ink">
                                    {option.label}
                                </span>
                                <span className="block text-[11px] text-rz-secondary">
                                    {option.masked}
                                </span>
                            </span>
                            <span
                                className={cn(
                                    'size-[17px] shrink-0 rounded-full border-2 border-[#d6e4ff] dark:border-rz-border',
                                    on && 'bg-rz-accent-fill',
                                )}
                            />
                        </button>
                    );
                })}
            </div>
        </>
    );
}

/** How long an entered amount must settle before the server prices it. */
const FUNDING_DEBOUNCE_MS = 300;

type DepositPanelProps<Name extends string> = {
    funding: Omit<DepositFunding, 'kind'>;
    actions: { deposit: RouteAction };
    identity_context_revision: number;
    allowed_actions: readonly string[];
    preview_outcome?: C3PreviewOutcome<Name>;
    operation: RouteLink;
    close: RouteLink | null;
    wide: boolean;
    /** The deposit command: the Investor's `wallet.deposit` unless a Business wallet names its own. */
    command?: Name;
    /** What the command carries beyond the amount and method, such as a Business wallet's owner. */
    payload?: Record<string, unknown>;
};

/** A deposit outside the policy's bounds, named by those bounds where the policy sets them. */
function depositBounds(
    policy: { minimum: Money | null; maximum: Money | null },
    t: ReturnType<typeof useTranslation>['t'],
): string {
    if (policy.minimum !== null && policy.maximum !== null) {
        return t('investor.wallet.c3.deposit_between', {
            minimum: formatRwf(policy.minimum),
            maximum: formatRwf(policy.maximum),
        });
    }

    if (policy.minimum !== null) {
        return t('investor.wallet.c3.deposit_at_least', {
            amount: formatRwf(policy.minimum),
        });
    }

    if (policy.maximum !== null) {
        return t('investor.wallet.c3.deposit_at_most', {
            amount: formatRwf(policy.maximum),
        });
    }

    return t('settlement.refusal.VALIDATION_FAILED');
}

/**
 * What is wrong with an entered withdrawal amount, named against the limits and the available
 * balance (BRS LED-R04), or null while it sits within them (QA #573).
 */
function withdrawalProblem(
    amount: string,
    terms: { minimum: Money; maximum: Money },
    available: Money,
    t: ReturnType<typeof useTranslation>['t'],
): string | null {
    if (amount === '') {
        return null;
    }

    const value = BigInt(amount);

    if (value < BigInt(terms.minimum.amount)) {
        return t('investor.wallet.c3.withdraw_at_least', {
            amount: formatRwf(terms.minimum),
        });
    }

    if (value > BigInt(terms.maximum.amount)) {
        return t('investor.wallet.c3.withdraw_at_most', {
            amount: formatRwf(terms.maximum),
        });
    }

    if (value > BigInt(available.amount)) {
        return t('investor.wallet.c3.withdraw_over_available', {
            amount: formatRwf(available),
        });
    }

    return null;
}

/** What the panel says once a deposit or withdrawal is recorded (#461). */
type FundingDone = {
    kind: 'deposit' | 'withdraw';
    amount: Money;
    /** What the quote said lands: credited to the wallet, or received at the account, after fees. */
    net: Money;
    method: string;
    state: ProviderOutcomeState;
};

/** What was sent, as the server quoted it. */
type SentFunding = { amount: Money; net: Money; method: string };

/** The recorded command's outcome, read from the server's answer, never assumed. */
function fundingDone(
    kind: FundingDone['kind'],
    resource: C3Resource,
    { amount, net, method }: SentFunding,
): FundingDone {
    const current = resource.data?.current as { state?: unknown } | null;
    const state = current?.state;

    return {
        kind,
        amount,
        net,
        method,
        state:
            state === 'succeeded' || state === 'failed' || state === 'unknown'
                ? state
                : 'pending',
    };
}

/** Drops the quoted amount from the address once the form has been cleared for the next one. */
function dropQuotedAmount(): void {
    const url = new URL(window.location.href);

    if (!url.searchParams.has('amount')) {
        return;
    }

    url.searchParams.delete('amount');
    router.replace({
        url: `${url.pathname}${url.search}${url.hash}`,
        preserveState: true,
        preserveScroll: true,
    });
}

/** The confirmation under a funding form once its command is recorded. */
function FundingDoneNotice({ done }: { done: FundingDone }) {
    const { t } = useTranslation();
    const failed = done.state === 'failed';

    return (
        <p
            role="status"
            className={cn(
                'mt-2 flex items-start gap-2.5 rounded-[10px] border px-3 py-2.5 text-xs leading-[1.5] font-semibold',
                failed
                    ? 'border-[#fdeaea] bg-[rgba(229,72,77,.08)] text-rz-danger-text dark:border-[rgba(255,107,111,.25)]'
                    : 'border-[#cdeee0] bg-[rgba(21,115,87,.08)] text-[#157357] dark:border-[rgba(63,205,160,.25)] dark:text-[#3fcda0]',
            )}
        >
            <Icon
                name={failed ? 'warning' : 'check-badge'}
                tone={failed ? 'red' : 'green'}
            />
            <span>
                {t(
                    `investor.wallet.done.${done.kind}.${done.state === 'unknown' ? 'pending' : done.state}`,
                    {
                        /* Once it succeeds, the amount is what landed after fees, not what was asked. */
                        amount: formatRwf(
                            done.state === 'succeeded' ? done.net : done.amount,
                        ),
                        method: done.method,
                    },
                )}
            </span>
        </p>
    );
}

/**
 * The deposit panel (design L2880–2923).
 * The fee and what is credited come from the server's quote under a versioned deposit policy; a
 * synthetic policy says so. The form shows only under a policy, with a linked method, while
 * `allowed_actions` offers `wallet.deposit` (S3-B fact 1); otherwise the panel explains that
 * deposits aren't offered, keeping any held command's notice. Deposit records an intent only:
 * nothing is credited until the provider's success is verified.
 */
export function DepositPanel<Name extends string = 'wallet.deposit'>({
    funding,
    actions,
    allowed_actions: allowed,
    identity_context_revision: identityRevision,
    preview_outcome: preview,
    operation,
    close,
    wide,
    command: name = 'wallet.deposit' as Name,
    payload = {},
}: DepositPanelProps<Name>) {
    const { t } = useTranslation();
    const quote = funding.quote;
    const [amount, setAmountState] = useState(quote?.amount.amount ?? '');
    const [method, setMethod] = useState(funding.methods[0]?.id ?? '');
    const [pricing, setPricing] = useState(false);
    const [done, setDone] = useState<FundingDone | null>(null);
    const sent = useRef<SentFunding | null>(null);
    const timer = useRef<number | undefined>(undefined);
    const command = useC3Command<Name>({
        actions: { [name]: actions.deposit } as Partial<
            Record<Name, typeof actions.deposit>
        >,
        lookup: operation,
        lookupQuery: { identity_context_revision: identityRevision },
        allowed,
        preview,
        only: ['wallet', 'funding', 'deposits', 'history', 'allowed_actions'],
        /* A recorded intent clears the amount and says what was recorded (#461). */
        onCompleted: (resource) => {
            setAmountState('');

            if (sent.current !== null) {
                setDone(fundingDone('deposit', resource, sent.current));
            }
        },
        onSettled: dropQuotedAmount,
    });
    const sending = command.busy || command.settling;
    const risksCleared = useRiskStatementsCleared();

    useEffect(() => () => window.clearTimeout(timer.current), []);

    const header = !wide && (
        <div className="flex items-center justify-between">
            <h2 className="text-[13.5px] font-semibold text-rz-ink">
                {t('investor.wallet.panel.deposit')}
            </h2>
            {close !== null && (
                <Link
                    href={close}
                    preserveScroll
                    aria-label={t('app.sheet.close')}
                    className="flex size-[26px] items-center justify-center rounded-[10px] border border-rz-border bg-[#f3f6fc] text-sm text-rz-secondary dark:bg-rz-surface-muted"
                >
                    <span aria-hidden>✕</span>
                </Link>
            )}
        </div>
    );
    const frame = cn(
        'origin-top animate-[rz-rolldown_.34s_cubic-bezier(.34,1.12,.5,1)_both] rounded-2xl border-[1.5px] border-[#d6e4ff] bg-rz-surface shadow-[0_16px_38px_-18px_rgba(20,45,95,.3)] dark:border-rz-investor',
        wide ? 'mt-[11px] p-3.5' : 'mt-2.5 p-[15px]',
    );

    const offered = allowed.includes(name);

    if (funding.policy === null || funding.methods.length === 0 || !offered) {
        return (
            <section
                aria-label={t('investor.wallet.panel.deposit')}
                className={frame}
            >
                {header}
                <C3Notice command={command} className="mt-2" />
                <p
                    role="status"
                    className="mt-2 flex items-start gap-2.5 text-xs leading-[1.55] text-rz-secondary"
                >
                    <Icon name="info" />
                    <span>
                        {t(
                            funding.policy === null
                                ? 'investor.wallet.c3.no_policy'
                                : 'investor.wallet.c3.deposit_unavailable',
                        )}
                    </span>
                </p>
            </section>
        );
    }

    const policy = funding.policy;

    const setAmount = (raw: string) => {
        const digits = raw.replace(/[^0-9]/gu, '');

        setAmountState(digits);
        setDone(null);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => {
            router.reload({
                only: ['funding'],
                data: { kind: 'deposit', amount: digits },
                onStart: () => setPricing(true),
                onFinish: () => setPricing(false),
            });
        }, FUNDING_DEBOUNCE_MS);
    };

    const refusal = quote?.refusal ?? null;
    /* An amount outside the policy prices nothing, so nothing reads as credited. */
    const priced = quote !== null && refusal === null && amount !== '';
    /** Only the limits: the policy's version id is for staff, not investors (#597). */
    const limits = [
        policy.minimum !== null &&
            t('investor.wallet.c3.policy_minimum', {
                amount: formatRwf(policy.minimum),
            }),
        policy.maximum !== null &&
            t('investor.wallet.c3.policy_maximum', {
                amount: formatRwf(policy.maximum),
            }),
    ]
        .filter(Boolean)
        .join(' · ');
    /* Only a quote for exactly the amount in the box can be sent, so a quick edit waits for its own. */
    const current =
        quote !== null &&
        quote.amount.currency === 'RWF' &&
        quote.amount.amount === amount;
    const ready =
        priced &&
        current &&
        method !== '' &&
        !pricing &&
        !sending &&
        !command.unresolved;

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (!ready || quote === null) {
            return;
        }

        /* Adding money waits for the risk statements, asked here rather than on every wallet visit (#663). */
        if (!risksCleared()) {
            return;
        }

        setDone(null);
        sent.current = {
            amount: { currency: 'RWF', amount },
            net: quote.credited,
            method:
                funding.methods.find((option) => option.id === method)?.label ??
                '',
        };
        command.send(name, {
            ...payload,
            identity_context_revision: identityRevision,
            amount: { currency: 'RWF', amount },
            method_id: method,
        });
    };

    const label =
        'text-[10px] font-bold tracking-[.05em] text-rz-slate uppercase';

    return (
        <form
            onSubmit={submit}
            aria-label={t('investor.wallet.panel.deposit')}
            className={frame}
        >
            {header}
            <C3Notice command={command} className="mt-2" />
            <label
                htmlFor="amount-deposit"
                className={cn(label, 'block', wide ? 'mt-0.5' : 'mt-3')}
            >
                {t('investor.wallet.amount')}
            </label>
            <div
                data-testid="deposit-amount-field"
                className="rz-prefixed-field mt-1.5 flex items-center gap-2 rounded-xl border border-rz-accent-fill bg-[#f8fafc] px-[13px] py-[11px] dark:bg-rz-surface-sunken"
            >
                <span className="text-[13px] font-semibold text-rz-secondary">
                    {t('investor.money.rwf')}
                </span>
                <input
                    id="amount-deposit"
                    value={
                        amount === ''
                            ? ''
                            : Number(amount).toLocaleString('en-US')
                    }
                    onChange={(event) => setAmount(event.target.value)}
                    inputMode="numeric"
                    placeholder="0"
                    className="min-w-0 flex-1 border-0 bg-transparent text-right text-xl font-semibold text-rz-ink outline-none placeholder:text-rz-ink"
                />
            </div>
            <div className="mt-2 flex gap-1.5">
                {funding.picks.map((pick) => (
                    <button
                        key={pick.amount}
                        type="button"
                        onClick={() => setAmount(pick.amount)}
                        className="flex-1 rounded-[10px] border border-rz-border bg-[#f3f6fc] py-2 text-[11px] font-semibold text-rz-slate dark:bg-rz-surface-muted"
                    >
                        {formatCompactBare(pick)}
                    </button>
                ))}
            </div>
            <MethodChoices
                methods={funding.methods}
                method={method}
                choose={setMethod}
            />
            <dl
                aria-busy={pricing || undefined}
                className={cn(
                    'mt-3 rounded-xl border border-[#eef2f9] bg-[#f8fafc] px-[13px] transition-opacity dark:border-rz-divider dark:bg-rz-surface-sunken',
                    pricing && 'opacity-60',
                )}
            >
                <div className="flex justify-between gap-2.5 border-b border-[#eef2f9] py-[9px] dark:border-rz-divider">
                    <dt className="text-xs text-rz-secondary">
                        {t('investor.wallet.fee')}
                    </dt>
                    <dd className="text-xs font-semibold text-rz-ink">
                        {priced ? formatRwf(quote.fee) : '—'}
                    </dd>
                </div>
                <div className="flex justify-between gap-2.5 py-[9px]">
                    <dt className="text-xs text-rz-secondary">
                        {t('investor.wallet.c3.credited_on_success')}
                    </dt>
                    <dd className="text-xs font-bold text-[#157357] dark:text-[#3fcda0]">
                        {priced ? formatRwf(quote.credited) : '—'}
                    </dd>
                </div>
            </dl>
            {limits !== '' && (
                <p className="mt-2 text-[10.5px] leading-[1.45] text-rz-secondary">
                    {limits}
                </p>
            )}
            {refusal !== null && (
                <div
                    role="alert"
                    className="mt-[11px] flex items-center gap-2 rounded-[10px] border border-[#fdeaea] bg-[rgba(229,72,77,.08)] px-3 py-2.5 text-xs font-semibold text-rz-danger-text dark:border-[rgba(255,107,111,.25)]"
                >
                    <Icon name="warning" tone="red" />
                    {refusal === 'VALIDATION_FAILED'
                        ? depositBounds(policy, t)
                        : t(`settlement.refusal.${refusal}`)}
                </div>
            )}
            {command.errors.amount !== undefined && (
                <p
                    role="alert"
                    className="mt-2 text-xs font-semibold text-rz-danger-text"
                >
                    {command.errors.amount}
                </p>
            )}
            {done !== null && <FundingDoneNotice done={done} />}
            <button
                type="submit"
                disabled={!ready}
                aria-busy={sending || undefined}
                className="mt-[13px] flex h-[50px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-rz-accent-fill text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
                {sending && (
                    <Spinner
                        role="presentation"
                        aria-hidden
                        aria-label={undefined}
                    />
                )}
                {sending
                    ? t('investor.wallet.sending.deposit')
                    : t('investor.wallet.confirm.deposit')}
            </button>
            <p className="mt-2 text-center text-[10.5px] leading-[1.4] text-rz-secondary">
                {t('investor.wallet.c3.intent_only')}
            </p>
        </form>
    );
}

type WithdrawPanelProps<Name extends string> = {
    funding: Pick<
        C3InvestorWalletProps['funding'],
        'withdrawal' | 'methods' | 'picks'
    >;
    action: RouteAction;
    available: Money;
    allowed_actions: readonly string[];
    identity_context_revision: number;
    preview_outcome?: C3PreviewOutcome<Name>;
    operation: RouteLink;
    close: RouteLink | null;
    wide: boolean;
    /** The withdrawal command: the Investor's `wallet.withdraw` unless a Business wallet names its own. */
    command?: Name;
    /** What the command carries beyond the amount and method, such as a Business wallet's owner. */
    payload?: Record<string, unknown>;
    /** Where payout accounts are linked, offered while withdrawals are closed (QA #574). */
    linkedAccounts?: RouteLink | null;
    /** False where Rozine has not opened payout linking yet: the panel says so rather than pointing to Linked accounts (#592). */
    linkingOpen?: boolean;
    /** What each quote reload carries beyond the amount, such as the Sale proceeds source (LED-R07). */
    quoteData?: Record<string, string>;
};

/**
 * The withdrawal panel (design wallet panel, withdraw variant; BRS LED-R04): to one of the
 * Investor's own verified accounts, RWF 1,000 to 2,000,000, no Rozine fee, with the provider's
 * charge and what reaches the account quoted by the server before confirming. It shows only while
 * `allowed_actions` offers `wallet.withdraw`. The amount leaves the available balance at once and
 * is paid out only on the provider's verified success; a failure returns it.
 */
export function WithdrawPanel<Name extends string = 'wallet.withdraw'>({
    funding,
    action,
    available,
    allowed_actions: allowed,
    identity_context_revision: identityRevision,
    preview_outcome: preview,
    operation,
    close,
    wide,
    command: name = 'wallet.withdraw' as Name,
    payload = {},
    linkedAccounts = null,
    linkingOpen = true,
    quoteData = {},
}: WithdrawPanelProps<Name>) {
    const { t } = useTranslation();
    const terms = funding.withdrawal;
    const [acceptedQuote, setAcceptedQuote] = useState(terms?.quote ?? null);
    const [amount, setAmountState] = useState(
        terms?.quote?.amount.amount ?? '',
    );
    const quote = acceptedQuote === terms?.quote ? acceptedQuote : null;
    const [method, setMethod] = useState(funding.methods[0]?.id ?? '');
    const [pricing, setPricing] = useState(false);
    const [done, setDone] = useState<FundingDone | null>(null);
    const sent = useRef<SentFunding | null>(null);
    const timer = useRef<number | undefined>(undefined);
    const quoteGeneration = useRef(0);
    const cancelQuote = useRef<(() => void) | null>(null);
    const command = useC3Command<Name>({
        actions: { [name]: action } as Partial<Record<Name, RouteAction>>,
        lookup: operation,
        lookupQuery: { identity_context_revision: identityRevision },
        allowed,
        preview,
        only: [
            'wallet',
            'funding',
            'withdrawals',
            'history',
            'allowed_actions',
        ],
        /* A recorded withdrawal clears the amount and says what was recorded (#461). */
        onCompleted: (resource) => {
            quoteGeneration.current += 1;
            setAmountState('');
            setAcceptedQuote(null);

            if (sent.current !== null) {
                setDone(fundingDone('withdraw', resource, sent.current));
            }
        },
        onSettled: dropQuotedAmount,
    });
    const sending = command.busy || command.settling;

    useEffect(
        () => () => {
            quoteGeneration.current += 1;
            window.clearTimeout(timer.current);
            cancelQuote.current?.();
        },
        [],
    );

    const header = !wide && (
        <div className="flex items-center justify-between">
            <h2 className="text-[13.5px] font-semibold text-rz-ink">
                {t('investor.wallet.panel.withdraw')}
            </h2>
            {close !== null && (
                <Link
                    href={close}
                    preserveScroll
                    aria-label={t('app.sheet.close')}
                    className="flex size-[26px] items-center justify-center rounded-[10px] border border-rz-border bg-[#f3f6fc] text-sm text-rz-secondary dark:bg-rz-surface-muted"
                >
                    <span aria-hidden>✕</span>
                </Link>
            )}
        </div>
    );
    const frame = cn(
        'origin-top animate-[rz-rolldown_.34s_cubic-bezier(.34,1.12,.5,1)_both] rounded-2xl border-[1.5px] border-[#0c1830] bg-rz-surface shadow-[0_16px_38px_-18px_rgba(20,45,95,.3)] dark:border-rz-border',
        wide ? 'mt-[11px] p-3.5' : 'mt-2.5 p-[15px]',
    );

    if (
        terms === null ||
        funding.methods.length === 0 ||
        !allowed.includes(name)
    ) {
        return (
            <section
                aria-label={t('investor.wallet.panel.withdraw')}
                className={frame}
            >
                {header}
                <C3Notice command={command} className="mt-2" />
                <p
                    role="status"
                    className="mt-2 flex items-start gap-2.5 text-xs leading-[1.55] text-rz-secondary"
                >
                    <Icon name="info" />
                    <span>
                        {funding.methods.length === 0
                            ? linkingOpen
                                ? t('investor.wallet.c3.withdraw_needs_account')
                                : t(
                                      'investor.wallet.c3.withdraw_linking_closed',
                                  )
                            : terms === null
                              ? t('investor.wallet.c3.withdraw_not_cleared')
                              : t('investor.wallet.c3.withdraw_not_allowed')}
                        {funding.methods.length === 0 &&
                            linkingOpen &&
                            linkedAccounts !== null && (
                                <>
                                    {' '}
                                    <Link
                                        href={linkedAccounts}
                                        className="font-semibold text-rz-accent-app-text underline underline-offset-2"
                                    >
                                        {t(
                                            'investor.wallet.c3.withdraw_link_account',
                                        )}
                                    </Link>
                                </>
                            )}
                    </span>
                </p>
            </section>
        );
    }

    const setAmount = (raw: string) => {
        const digits = raw.replace(/[^0-9]/gu, '').replace(/^0+(?=\d)/u, '');
        const generation = ++quoteGeneration.current;

        setAmountState(digits);
        setAcceptedQuote(null);
        setDone(null);
        setPricing(digits !== '');
        window.clearTimeout(timer.current);
        cancelQuote.current?.();
        cancelQuote.current = null;

        if (digits === '') {
            return;
        }

        timer.current = window.setTimeout(() => {
            let active = true;
            const reject = () => {
                active = false;

                if (generation === quoteGeneration.current) {
                    setAcceptedQuote(null);
                }
            };

            router.reload({
                only: ['funding'],
                data: { ...quoteData, kind: 'withdraw', amount: digits },
                onCancelToken: (token) => {
                    if (!active || generation !== quoteGeneration.current) {
                        token.cancel();

                        return;
                    }

                    cancelQuote.current = () => token.cancel();
                },
                onSuccess: (page) => {
                    if (!active || generation !== quoteGeneration.current) {
                        return;
                    }

                    const nextFunding = page.props.funding as
                        | C3InvestorWalletProps['funding']
                        | undefined;
                    const nextQuote = nextFunding?.withdrawal?.quote;

                    if (
                        nextFunding?.kind === 'withdraw' &&
                        nextQuote?.amount?.currency === 'RWF' &&
                        nextQuote.amount.amount === digits &&
                        nextQuote.charge?.currency === 'RWF' &&
                        nextQuote.received?.currency === 'RWF'
                    ) {
                        setAcceptedQuote(nextQuote);
                    }
                },
                onError: reject,
                onCancel: reject,
                onHttpException: reject,
                onNetworkError: reject,
                onFinish: () => {
                    active = false;

                    if (generation === quoteGeneration.current) {
                        cancelQuote.current = null;
                        setPricing(false);
                    }
                },
            });
        }, FUNDING_DEBOUNCE_MS);
    };

    const problem = withdrawalProblem(amount, terms, available, t);
    const quotedRefusal = quote?.refusal ?? null;
    /* An amount outside the limits is named under the field instead of in a generic banner. */
    const refusal =
        problem !== null &&
        (quotedRefusal === 'VALIDATION_FAILED' ||
            quotedRefusal === 'INSUFFICIENT_AVAILABLE_FUNDS')
            ? null
            : quotedRefusal;
    const receivable =
        quote !== null && quotedRefusal === null && problem === null;
    const ready =
        problem === null &&
        quote !== null &&
        quote.amount.currency === 'RWF' &&
        quote.amount.amount === amount &&
        refusal === null &&
        amount !== '' &&
        method !== '' &&
        !pricing &&
        !sending &&
        !command.unresolved;

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (!ready || quote === null) {
            return;
        }

        setDone(null);
        sent.current = {
            amount: quote.amount,
            net: quote.received,
            method:
                funding.methods.find((option) => option.id === method)?.label ??
                '',
        };
        command.send(name, {
            ...payload,
            identity_context_revision: identityRevision,
            amount: quote.amount,
            method_id: method,
            // The fee the quote showed: the server refuses it if the fee in force has since changed.
            ...(quote.fee === undefined ? {} : { fee: quote.fee }),
        });
    };

    return (
        <form
            onSubmit={submit}
            aria-label={t('investor.wallet.panel.withdraw')}
            className={frame}
        >
            {header}
            <C3Notice command={command} className="mt-2" />
            <label
                htmlFor="amount-withdraw"
                className={cn(
                    'block text-[10px] font-bold tracking-[.05em] text-rz-slate uppercase',
                    wide ? 'mt-0.5' : 'mt-3',
                )}
            >
                {t('investor.wallet.amount')}
            </label>
            <div
                data-testid="withdraw-amount-field"
                className="rz-prefixed-field mt-1.5 flex items-center gap-2 rounded-xl border border-[#0c1830] bg-[#f8fafc] px-[13px] py-[11px] dark:border-rz-border dark:bg-rz-surface-sunken"
            >
                <span className="text-[13px] font-semibold text-rz-secondary">
                    {t('investor.money.rwf')}
                </span>
                <input
                    id="amount-withdraw"
                    value={
                        amount === ''
                            ? ''
                            : Number(amount).toLocaleString('en-US')
                    }
                    onChange={(event) => setAmount(event.target.value)}
                    inputMode="numeric"
                    placeholder="0"
                    aria-invalid={problem !== null || undefined}
                    aria-describedby={
                        problem !== null ? 'amount-withdraw-problem' : undefined
                    }
                    className="min-w-0 flex-1 border-0 bg-transparent text-right text-xl font-semibold text-rz-ink outline-none placeholder:text-rz-ink"
                />
            </div>
            {problem !== null && (
                <p
                    id="amount-withdraw-problem"
                    role="alert"
                    className="mt-1.5 text-[11px] font-semibold text-rz-danger-text"
                >
                    {problem}
                </p>
            )}
            <div className="mt-2 flex gap-1.5">
                {funding.picks.map((pick) => (
                    <button
                        key={pick.amount}
                        type="button"
                        onClick={() => setAmount(pick.amount)}
                        className="flex-1 rounded-[10px] border border-rz-border bg-[#f3f6fc] py-2 text-[11px] font-semibold text-rz-slate dark:bg-rz-surface-muted"
                    >
                        {formatCompactBare(pick)}
                    </button>
                ))}
            </div>
            <p className="mt-1.5 text-[11px] text-rz-secondary">
                {t('investor.wallet.c3.withdraw_available', {
                    amount: formatRwf(available),
                })}
            </p>
            <MethodChoices
                methods={funding.methods}
                method={method}
                choose={setMethod}
                sending
            />
            <dl
                aria-busy={pricing || undefined}
                className={cn(
                    'mt-3 rounded-xl border border-[#eef2f9] bg-[#f8fafc] px-[13px] transition-opacity dark:border-rz-divider dark:bg-rz-surface-sunken',
                    pricing && 'opacity-60',
                )}
            >
                <div className="flex justify-between gap-2.5 border-b border-[#eef2f9] py-[9px] dark:border-rz-divider">
                    <dt className="text-xs text-rz-secondary">
                        {t('investor.wallet.fee')}
                    </dt>
                    <dd className="text-xs font-semibold text-rz-ink">
                        {quote === null ? '—' : formatRwf(quote.charge)}
                    </dd>
                </div>
                {quote !== null &&
                quote.fee !== undefined &&
                quote.fee.amount !== '0' ? (
                    <div className="flex justify-between gap-2.5 border-b border-[#eef2f9] py-[9px] dark:border-rz-divider">
                        <dt className="text-xs text-rz-secondary">
                            {t('investor.wallet.rozine_fee')}
                        </dt>
                        <dd className="text-xs font-semibold text-rz-ink">
                            {formatRwf(quote.fee)}
                        </dd>
                    </div>
                ) : null}
                <div className="flex justify-between gap-2.5 py-[9px]">
                    <dt className="text-xs text-rz-secondary">
                        {t('investor.wallet.result.withdraw')}
                    </dt>
                    <dd
                        className={cn(
                            'text-xs font-bold',
                            receivable ? POSITIVE_TEXT : 'text-rz-ink',
                        )}
                    >
                        {receivable && quote !== null
                            ? formatRwf(quote.received)
                            : '—'}
                    </dd>
                </div>
            </dl>
            <p className="mt-2 text-[10.5px] leading-[1.45] text-rz-secondary">
                {t('investor.wallet.c3.withdraw_terms', {
                    minimum: formatRwf(terms.minimum),
                    maximum: formatRwf(terms.maximum),
                    version: terms.version,
                })}
            </p>
            {refusal !== null && (
                <div
                    role="alert"
                    className="mt-[11px] flex items-center gap-2 rounded-[10px] border border-[#fdeaea] bg-[rgba(229,72,77,.08)] px-3 py-2.5 text-xs font-semibold text-rz-danger-text dark:border-[rgba(255,107,111,.25)]"
                >
                    <Icon name="warning" tone="red" />
                    {t(`settlement.refusal.${refusal}`)}
                </div>
            )}
            {command.errors.amount !== undefined && (
                <p
                    role="alert"
                    className="mt-2 text-xs font-semibold text-rz-danger-text"
                >
                    {command.errors.amount}
                </p>
            )}
            {done !== null && <FundingDoneNotice done={done} />}
            <button
                type="submit"
                disabled={!ready}
                aria-busy={sending || undefined}
                className="mt-[13px] flex h-[50px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0c1830] text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-rz-surface-muted"
            >
                {sending && (
                    <Spinner
                        role="presentation"
                        aria-hidden
                        aria-label={undefined}
                    />
                )}
                {sending
                    ? t('investor.wallet.sending.withdraw')
                    : t('investor.wallet.confirm.withdraw')}
            </button>
            <p className="mt-2 text-center text-[10.5px] leading-[1.4] text-rz-secondary">
                {t('investor.wallet.c3.withdraw_only_on_success')}
            </p>
        </form>
    );
}

/**
 * The Sale proceeds wallet (BRS v4.1 LED-R07): money from selling units on resale, kept apart so it
 * is never reinvested without the Investor choosing to. It moves one way only, to the main wallet,
 * or is withdrawn straight to the Investor's own account. Shown while it holds money.
 */
export function SaleProceedsCard({
    amount,
    action,
    operation,
    withdraw,
    allowed_actions: allowed,
    identity_context_revision: identityRevision,
}: {
    amount: Money;
    action: RouteAction;
    operation: RouteLink;
    withdraw: RouteLink | null;
    allowed_actions: readonly string[];
    identity_context_revision: number;
}) {
    const { t } = useTranslation();
    const command = useC3Command<'wallet.move_sale_proceeds'>({
        actions: { 'wallet.move_sale_proceeds': action },
        lookup: operation,
        lookupQuery: { identity_context_revision: identityRevision },
        allowed,
        only: ['wallet', 'history', 'allowed_actions'],
    });
    const sending = command.busy || command.settling;
    const movable = allowed.includes('wallet.move_sale_proceeds');

    return (
        <section
            aria-label={t('investor.wallet.sale_proceeds.title')}
            className="mt-3.5 rounded-2xl border border-[#e8c48a] bg-[#fff8ec] p-4 dark:border-rz-border dark:bg-rz-surface-muted"
        >
            <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-[13.5px] font-semibold text-rz-ink">
                    {t('investor.wallet.sale_proceeds.title')}
                </h2>
                <span className="text-[17px] font-bold text-rz-ink tabular-nums">
                    {formatRwf(amount)}
                </span>
            </div>
            <p className="mt-1.5 text-xs leading-[1.55] text-rz-secondary">
                {t('investor.wallet.sale_proceeds.body')}
            </p>
            <C3Notice command={command} className="mt-2" />
            <div className="mt-3 flex flex-wrap gap-2">
                <button
                    type="button"
                    disabled={!movable || sending}
                    onClick={() =>
                        command.send('wallet.move_sale_proceeds', {
                            identity_context_revision: identityRevision,
                            amount,
                        })
                    }
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rz-accent-fill px-3 py-2.5 text-[12.5px] font-semibold text-white disabled:opacity-50"
                >
                    {sending && <Spinner className="size-3.5" />}
                    {t('investor.wallet.sale_proceeds.move')}
                </button>
                {withdraw !== null && (
                    <Link
                        href={withdraw}
                        preserveScroll
                        className="flex flex-1 items-center justify-center rounded-xl border border-rz-border bg-rz-surface px-3 py-2.5 text-[12.5px] font-semibold text-rz-ink"
                    >
                        {t('investor.wallet.sale_proceeds.withdraw')}
                    </Link>
                )}
            </div>
        </section>
    );
}
