import { Head, useHttp } from '@inertiajs/react';
import type { CSSProperties, FormEvent, ReactNode } from 'react';
import { useEffect, useState } from 'react';
import legal from '@/routes/legal';

import { AppEntry } from '@/components/site/app-entry';
import {
    BIZ_FAQS,
    BIZ_STEPS,
    HELP_TABS,
    JOURNEY,
    LANDING_PAGES,
    TERMS,
    BANDS,
    businessEstimate,
    contactProblem,
    investorExample,
    pageFromHash,
    PAGE_HASH,
} from '@/lib/landing';
import type { Band, HelpTab, LandingPage, WaitlistRole } from '@/lib/landing';
import { store as storeWaitlist } from '@/routes/site/waitlist';

import '../../css/site.css';

/**
 * The rozine.rw landing page, built from the "Rozine.rw v2" Claude Design page.
 * Four views share one header and one waitlist: Invest, Businesses, How it works and Help.
 * Every inline style below is the design's own, so the page renders as the design does.
 */

type SiteProps = {
    showAppEntry?: boolean;
    auth?: { user: unknown };
};

type WaitlistAnswer = {
    queue_number: string;
    position: number;
    referral_link: string;
};

const IMG = '/site/landing/';
const WRAP: CSSProperties = {
    maxWidth: '1240px',
    margin: '0 auto',
};
const PAD_X = 'clamp(18px,4vw,44px)';
const SECTION_TOP = 'clamp(72px,10vw,136px)';

const kicker = (color: string, extra: CSSProperties = {}): CSSProperties => ({
    fontSize: '13px',
    fontWeight: 800,
    letterSpacing: '.1em',
    color,
    ...extra,
});

const coverImg = (position: string): CSSProperties => ({
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    objectPosition: position,
});

const photoBox = (extra: CSSProperties = {}): CSSProperties => ({
    position: 'relative',
    borderRadius: '24px',
    overflow: 'hidden',
    background: '#e7ecf4',
    ...extra,
});

/** A numbered marker placed on an app mockup. */
function Pin({
    n,
    ring,
    style,
}: {
    n: number;
    ring: string;
    style: CSSProperties;
}) {
    return (
        <span
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                background: '#1e3aff',
                color: '#ffffff',
                fontSize: '12px',
                fontWeight: 900,
                boxShadow: `0 0 0 3px ${ring}`,
                zIndex: 2,
                ...style,
            }}
        >
            {n}
        </span>
    );
}

const PHONE_SCREEN: CSSProperties = {
    background: '#f6f8fc',
    borderRadius: '26px',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    padding: '14px 12px 12px',
    color: '#0c1830',
    fontFamily: 'Inter,system-ui,sans-serif',
};

const PHONE_MUTED = '#7c869a';
const PHONE_GOLD = '#b08f5e';
const PHONE_LINE = '1px solid #e3e8f1';

const tag: CSSProperties = {
    fontSize: '8.5px',
    fontWeight: 800,
    letterSpacing: '.06em',
    padding: '4px 7px',
    borderRadius: '999px',
    background: 'rgba(12,24,48,.78)',
    color: '#ffffff',
};

/** A switch drawn in its "on" position. */
function PhoneToggle() {
    return (
        <span
            style={{
                width: '34px',
                height: '20px',
                borderRadius: '99px',
                background: PHONE_GOLD,
                position: 'relative',
                flexShrink: 0,
            }}
        >
            <span
                style={{
                    position: 'absolute',
                    top: '2px',
                    right: '2px',
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    background: '#ffffff',
                    boxShadow: '0 1px 3px rgba(0,0,0,.25)',
                }}
            />
        </span>
    );
}

/** The Invest screen of the app: a live raise and what an investment gets back. */
function DealPhone() {
    return (
        <div style={PHONE_SCREEN}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div
                    style={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        background: '#ffffff',
                        border: PHONE_LINE,
                        borderRadius: '14px',
                        padding: '8px 10px',
                    }}
                >
                    <span
                        style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '7px',
                            background: '#eef1f7',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <svg
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#3a465e"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <rect x="3" y="6" width="18" height="13" rx="3" />
                            <path d="M16 12.5h2" />
                            <path d="M3 9h18" />
                        </svg>
                    </span>
                    <span
                        style={{
                            fontSize: '13px',
                            fontWeight: 800,
                            letterSpacing: '-.02em',
                        }}
                    >
                        RWF 1,250,000
                    </span>
                </div>
                <span
                    style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '12px',
                        background: '#ffffff',
                        border: PHONE_LINE,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#3a465e"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                    </svg>
                </span>
            </div>
            <div
                style={{
                    position: 'relative',
                    background: '#ffffff',
                    borderRadius: '18px',
                    boxShadow: '0 12px 24px -18px rgba(12,24,48,.5)',
                    overflow: 'hidden',
                }}
            >
                <Pin
                    n={1}
                    ring="#ffffff"
                    style={{ position: 'absolute', top: '8px', left: '8px' }}
                />
                <div
                    style={{
                        height: '74px',
                        background:
                            'linear-gradient(135deg,#7d93ad 0%,#c9d3df 55%,#a9b59a 100%)',
                        position: 'relative',
                    }}
                >
                    <div
                        style={{
                            position: 'absolute',
                            top: '8px',
                            right: '8px',
                            display: 'flex',
                            gap: '5px',
                        }}
                    >
                        <span style={tag}>AUDITED</span>
                        <span style={tag}>
                            STABLE{' '}
                            <span
                                style={{
                                    background: '#1e43a0',
                                    borderRadius: '999px',
                                    padding: '1px 5px',
                                    marginLeft: '2px',
                                }}
                            >
                                3.4
                            </span>
                        </span>
                    </div>
                    <span
                        style={{
                            position: 'absolute',
                            left: '10px',
                            bottom: '-14px',
                            width: '34px',
                            height: '34px',
                            borderRadius: '10px',
                            background: '#ffffff',
                            color: '#1e3aff',
                            fontWeight: 900,
                            fontSize: '15px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 4px 10px -4px rgba(0,0,0,.3)',
                        }}
                    >
                        S
                    </span>
                </div>
                <div
                    style={{
                        padding: '20px 12px 12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                    }}
                >
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span
                            style={{
                                fontSize: '14px',
                                fontWeight: 800,
                                letterSpacing: '-.02em',
                            }}
                        >
                            Sebeya Logistics
                        </span>
                        <span
                            style={{ fontSize: '10.5px', color: PHONE_MUTED }}
                        >
                            Logistics · Musanze
                        </span>
                    </div>
                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '5px',
                        }}
                    >
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                fontSize: '10px',
                                color: PHONE_MUTED,
                                fontWeight: 700,
                                letterSpacing: '.04em',
                            }}
                        >
                            <span>RAISED</span>
                            <span>AVG MO. REV.</span>
                        </div>
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                fontSize: '11.5px',
                                fontWeight: 800,
                            }}
                        >
                            <span>
                                RWF 50.4M{' '}
                                <span
                                    style={{
                                        color: PHONE_MUTED,
                                        fontWeight: 600,
                                    }}
                                >
                                    / 60M
                                </span>
                            </span>
                            <span>RWF 43M</span>
                        </div>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                            }}
                        >
                            <div
                                style={{
                                    flex: 1,
                                    height: '5px',
                                    borderRadius: '99px',
                                    background: '#eef1f7',
                                    overflow: 'hidden',
                                }}
                            >
                                <div
                                    style={{
                                        width: '84%',
                                        height: '100%',
                                        background: PHONE_GOLD,
                                    }}
                                />
                            </div>
                            <Pin
                                n={2}
                                ring="#ffffff"
                                style={{
                                    flexShrink: 0,
                                    width: '20px',
                                    height: '20px',
                                    fontSize: '11px',
                                    boxShadow: 'none',
                                }}
                            />
                        </div>
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                fontSize: '10.5px',
                                fontWeight: 700,
                            }}
                        >
                            <span style={{ color: '#c0392b' }}>
                                ◷ 6h 12m left for manual
                            </span>
                            <span style={{ color: '#17795a' }}>
                                ● 824 investors
                            </span>
                        </div>
                    </div>
                </div>
            </div>
            <div
                style={{
                    position: 'relative',
                    background: '#ffffff',
                    borderRadius: '18px',
                    border: PHONE_LINE,
                    padding: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '9px',
                }}
            >
                <Pin
                    n={3}
                    ring="#f6f8fc"
                    style={{ position: 'absolute', top: '-8px', left: '-8px' }}
                />
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '10px',
                        fontWeight: 700,
                        letterSpacing: '.05em',
                        color: PHONE_MUTED,
                    }}
                >
                    <span>INVEST</span>
                    <span>RETURN</span>
                    <span>GET BACK</span>
                </div>
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                        fontWeight: 800,
                        letterSpacing: '-.02em',
                    }}
                >
                    <span style={{ fontSize: '12.5px' }}>RWF 100,000</span>
                    <span style={{ fontSize: '12px', color: PHONE_GOLD }}>
                        + 13.0% =
                    </span>
                    <span style={{ fontSize: '12.5px', color: '#17795a' }}>
                        RWF 113,000
                    </span>
                </div>
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                    }}
                >
                    <div
                        style={{
                            flex: 1,
                            height: '4px',
                            borderRadius: '99px',
                            background: '#e3e8f1',
                            position: 'relative',
                        }}
                    >
                        <span
                            style={{
                                position: 'absolute',
                                left: '22%',
                                top: '50%',
                                width: '14px',
                                height: '14px',
                                margin: '-7px 0 0 -7px',
                                borderRadius: '50%',
                                background: PHONE_GOLD,
                                boxShadow:
                                    '0 0 0 3px #ffffff, 0 2px 6px rgba(0,0,0,.25)',
                            }}
                        />
                    </div>
                    <span
                        style={{
                            height: '34px',
                            padding: '0 18px',
                            borderRadius: '12px',
                            background: PHONE_GOLD,
                            color: '#ffffff',
                            fontSize: '12.5px',
                            fontWeight: 800,
                            display: 'flex',
                            alignItems: 'center',
                        }}
                    >
                        Invest
                    </span>
                </div>
                <span
                    style={{
                        position: 'relative',
                        fontSize: '10px',
                        color: PHONE_MUTED,
                        paddingLeft: '30px',
                    }}
                >
                    <Pin
                        n={4}
                        ring="#ffffff"
                        style={{
                            position: 'absolute',
                            left: 0,
                            top: '50%',
                            marginTop: '-12px',
                        }}
                    />
                    6 months · cancel within 12 hours
                </span>
            </div>
        </div>
    );
}

const PHONE_ROW: CSSProperties = {
    position: 'relative',
    background: '#ffffff',
    border: PHONE_LINE,
    borderRadius: '16px',
    padding: '11px 12px 11px 18px',
    display: 'flex',
    flexDirection: 'column',
    gap: '7px',
};

const ROW_PIN: CSSProperties = {
    position: 'absolute',
    top: '50%',
    marginTop: '-12px',
    left: '-12px',
};

const ROW_LABEL: CSSProperties = {
    fontSize: '9.5px',
    fontWeight: 800,
    letterSpacing: '.08em',
    color: PHONE_MUTED,
};

/** A setting with a title, a hint and a control on the right. */
function PhoneSetting({
    n,
    title,
    hint,
    children,
}: {
    n: number;
    title: string;
    hint: string;
    children: ReactNode;
}) {
    return (
        <div style={PHONE_ROW}>
            <Pin n={n} ring="#f6f8fc" style={ROW_PIN} />
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1px',
                    }}
                >
                    <span style={{ fontSize: '12.5px', fontWeight: 800 }}>
                        {title}
                    </span>
                    <span style={{ fontSize: '10px', color: PHONE_MUTED }}>
                        {hint}
                    </span>
                </div>
                {children}
            </div>
        </div>
    );
}

/** The automatic investing settings screen of the app. */
function AutomationPhone() {
    return (
        <div style={PHONE_SCREEN}>
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '2px 2px 0',
                }}
            >
                <span
                    style={{
                        fontSize: '16px',
                        fontWeight: 900,
                        letterSpacing: '-.03em',
                    }}
                >
                    Automatic investing
                </span>
                <PhoneToggle />
            </div>
            <div style={PHONE_ROW}>
                <Pin n={1} ring="#f6f8fc" style={ROW_PIN} />
                <span style={ROW_LABEL}>MONTHLY BUDGET</span>
                <span
                    style={{
                        fontSize: '19px',
                        fontWeight: 900,
                        letterSpacing: '-.03em',
                    }}
                >
                    <span
                        style={{
                            fontSize: '11px',
                            color: PHONE_MUTED,
                            fontWeight: 700,
                            marginRight: '4px',
                        }}
                    >
                        RWF
                    </span>
                    100,000
                </span>
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '10px',
                        color: PHONE_MUTED,
                    }}
                >
                    <span>This month so far</span>
                    <span style={{ fontWeight: 800, color: '#17795a' }}>
                        RWF 70,000
                    </span>
                </div>
                <div
                    style={{
                        height: '5px',
                        borderRadius: '99px',
                        background: '#eef1f7',
                        overflow: 'hidden',
                    }}
                >
                    <div
                        style={{
                            width: '70%',
                            height: '100%',
                            background: PHONE_GOLD,
                        }}
                    />
                </div>
            </div>
            <div style={PHONE_ROW}>
                <Pin n={2} ring="#f6f8fc" style={ROW_PIN} />
                <span style={ROW_LABEL}>INVESTING STYLE</span>
                <div
                    style={{
                        display: 'flex',
                        background: '#eef1f7',
                        borderRadius: '11px',
                        padding: '3px',
                        gap: '3px',
                    }}
                >
                    {['Steady', 'Balanced', 'Ambitious'].map((style) => {
                        const picked = style === 'Balanced';

                        return (
                            <span
                                key={style}
                                style={{
                                    flex: 1,
                                    textAlign: 'center',
                                    fontSize: '11px',
                                    fontWeight: 800,
                                    padding: '7px 0',
                                    borderRadius: '8px',
                                    background: picked ? '#ffffff' : undefined,
                                    color: picked ? '#0c1830' : PHONE_MUTED,
                                    boxShadow: picked
                                        ? '0 1px 3px rgba(12,24,48,.15)'
                                        : undefined,
                                }}
                            >
                                {style}
                            </span>
                        );
                    })}
                </div>
                <span style={{ fontSize: '10px', color: PHONE_MUTED }}>
                    Up to 25% in higher-return businesses
                </span>
            </div>
            <PhoneSetting
                n={3}
                title="Reinvest balance"
                hint="Payouts go back to work"
            >
                <PhoneToggle />
            </PhoneSetting>
            <PhoneSetting n={4} title="Sectors to skip" hint="Optional">
                <span
                    style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        color: PHONE_MUTED,
                    }}
                >
                    None ›
                </span>
            </PhoneSetting>
            <span
                style={{
                    height: '38px',
                    borderRadius: '12px',
                    background: PHONE_GOLD,
                    color: '#ffffff',
                    fontSize: '13px',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                Save
            </span>
        </div>
    );
}

/** A numbered line explaining one pin. */
function PinNote({
    n,
    title,
    body,
    dark = false,
}: {
    n: number;
    title: string;
    body: string;
    dark?: boolean;
}) {
    return (
        <div
            style={{
                display: 'grid',
                gridTemplateColumns: '24px minmax(0,1fr)',
                gap: '12px',
            }}
        >
            <span
                style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: '#1e3aff',
                    color: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 900,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                {n}
            </span>
            <p
                style={{
                    margin: 0,
                    fontSize: '15px',
                    lineHeight: 1.55,
                    color: dark ? '#b9c2d6' : '#3a465e',
                }}
            >
                <strong style={{ color: dark ? '#ffffff' : '#0c1830' }}>
                    {title}
                </strong>{' '}
                {body}
            </p>
        </div>
    );
}

/** A numbered step row, used by the business steps and the journey of your money. */
function StepList({
    steps,
    color,
}: {
    steps: ReadonlyArray<readonly [string, string]>;
    color: string;
}) {
    return (
        <div
            style={{
                flex: '1.4 1 480px',
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            {steps.map(([title, body], index) => (
                <div
                    key={title}
                    style={{
                        display: 'grid',
                        gridTemplateColumns: '52px minmax(0,1fr)',
                        gap: '14px',
                        padding: '22px 0',
                        borderTop: '1px solid #e7ecf4',
                    }}
                >
                    <span
                        style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '12px',
                            background: color,
                            color: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '15px',
                            fontWeight: 900,
                        }}
                    >
                        {index + 1}
                    </span>
                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px',
                        }}
                    >
                        <h3
                            style={{
                                margin: 0,
                                fontSize: '20px',
                                fontWeight: 800,
                                letterSpacing: '-.025em',
                            }}
                        >
                            {title}
                        </h3>
                        <p
                            style={{
                                margin: 0,
                                fontSize: '15px',
                                lineHeight: 1.6,
                                color: '#69748a',
                                textWrap: 'pretty',
                            }}
                        >
                            {body}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    );
}

/** An accordion of questions; one answer is open at a time. */
function FaqList({
    faqs,
    open,
    onToggle,
    openBg,
    signColor,
    answerWidth,
}: {
    faqs: ReadonlyArray<readonly [string, string]>;
    open: number;
    onToggle: (index: number) => void;
    openBg: string;
    signColor: string;
    answerWidth: string;
}) {
    return (
        <>
            {faqs.map(([question, answer], index) => {
                const isOpen = open === index;

                return (
                    <div
                        key={question}
                        style={{
                            background: isOpen ? openBg : '#f8fafd',
                            borderRadius: '20px',
                            padding: '4px 22px',
                        }}
                    >
                        <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => onToggle(isOpen ? -1 : index)}
                            style={{
                                width: '100%',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '16px',
                                padding: '18px 0',
                                background: 'none',
                                border: 'none',
                                textAlign: 'left',
                                cursor: 'pointer',
                            }}
                        >
                            <span
                                style={{
                                    fontSize: '18px',
                                    fontWeight: 700,
                                    letterSpacing: '-.015em',
                                }}
                            >
                                {question}
                            </span>
                            <span
                                aria-hidden="true"
                                style={{ fontSize: '22px', color: signColor }}
                            >
                                {isOpen ? '−' : '+'}
                            </span>
                        </button>
                        {isOpen && (
                            <p
                                style={{
                                    margin: '0 0 20px',
                                    maxWidth: answerWidth,
                                    fontSize: '15.5px',
                                    lineHeight: 1.65,
                                    color: '#3a465e',
                                    textWrap: 'pretty',
                                }}
                            >
                                {answer}
                            </p>
                        )}
                    </div>
                );
            })}
        </>
    );
}

/** A two-column heading block: photo on one side, steps on the other. */
function StepsSection({
    label,
    labelColor,
    title,
    photo,
    photoAlt,
    photoPosition,
    steps,
    stepColor,
}: {
    label: string;
    labelColor: string;
    title: string;
    photo: string;
    photoAlt: string;
    photoPosition: string;
    steps: ReadonlyArray<readonly [string, string]>;
    stepColor: string;
}) {
    return (
        <section
            style={{
                ...WRAP,
                padding: `${SECTION_TOP} ${PAD_X} 0`,
                display: 'flex',
                flexWrap: 'wrap',
                gap: 'clamp(32px,5vw,72px)',
            }}
        >
            <div
                style={{
                    flex: '1 1 320px',
                    minWidth: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                }}
            >
                <span style={kicker(labelColor)}>{label}</span>
                <h2
                    style={{
                        margin: 0,
                        fontSize: 'clamp(34px,4.6vw,60px)',
                        lineHeight: 0.96,
                        fontWeight: 900,
                        letterSpacing: '-.05em',
                        textWrap: 'balance',
                    }}
                >
                    {title}
                </h2>
                <div
                    style={photoBox({
                        marginTop: '14px',
                        aspectRatio: '4/5',
                        maxHeight: '520px',
                    })}
                >
                    <img
                        src={IMG + photo}
                        alt={photoAlt}
                        loading="lazy"
                        style={coverImg(photoPosition)}
                    />
                </div>
            </div>
            <StepList steps={steps} color={stepColor} />
        </section>
    );
}

const HERO_BADGE = (bg: string, border: string): CSSProperties => ({
    alignSelf: 'flex-start',
    fontSize: '13px',
    fontWeight: 600,
    padding: '7px 14px',
    borderRadius: '999px',
    background: bg,
    border: `1px solid ${border}`,
});

const H1: CSSProperties = {
    margin: 0,
    fontSize: 'clamp(44px,7vw,98px)',
    lineHeight: 0.93,
    fontWeight: 900,
    letterSpacing: '-.055em',
    textWrap: 'balance',
};

const BUSINESS_STANDARDS = [
    ['3 years', 'of bank records'],
    ['RWF 30M+', 'in sales a year'],
    ['A profit', 'it can show in its records'],
] as const;

const H2_BIG: CSSProperties = {
    margin: 0,
    fontSize: 'clamp(34px,5vw,66px)',
    lineHeight: 0.95,
    fontWeight: 900,
    letterSpacing: '-.05em',
    textWrap: 'balance',
};

const CHOICE = (on: boolean, color: string, tint: string): CSSProperties => ({
    height: '40px',
    borderRadius: '12px',
    border: `1.5px solid ${on ? color : '#e2e8f2'}`,
    background: on ? tint : '#ffffff',
    color: on ? color : '#3a465e',
    fontSize: '13.5px',
    fontWeight: 700,
    cursor: 'pointer',
});

const BAND_COLORS: Record<Band, [string, string]> = {
    Strong: ['#17795a', '#e7f4ee'],
    Stable: ['#1e3aff', '#eef1ff'],
    Distressed: ['#c0392b', '#fdecec'],
};

/** The investor hero's "Work out your return" calculator. */
function EarnCard() {
    const [amount, setAmount] = useState(100000);
    const [term, setTerm] = useState(5);
    const [band, setBand] = useState<Band>('Stable');
    const example = investorExample(amount, term, band);

    const label = (text: string) => (
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#69748a' }}>
            {text}
        </span>
    );

    return (
        <div
            style={{
                background: '#ffffff',
                color: '#0c1830',
                borderRadius: '28px',
                padding: '22px',
                boxShadow: '0 50px 90px -40px rgba(5,10,40,.75)',
                display: 'flex',
                flexDirection: 'column',
                gap: '18px',
            }}
        >
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}
            >
                <span
                    style={{
                        fontSize: '16px',
                        fontWeight: 800,
                        letterSpacing: '-.02em',
                    }}
                >
                    Work out your return
                </span>
                <span
                    style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        letterSpacing: '.06em',
                        color: '#7c869a',
                    }}
                >
                    EXAMPLE
                </span>
            </div>
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                    }}
                >
                    {label('You put in')}
                    <span
                        style={{
                            fontSize: '22px',
                            fontWeight: 800,
                            letterSpacing: '-.03em',
                        }}
                    >
                        {example.amount}
                    </span>
                </div>
                <input
                    type="range"
                    aria-label="Amount you put in"
                    min={5000}
                    max={2000000}
                    step={5000}
                    value={amount}
                    onChange={(event) => setAmount(Number(event.target.value))}
                    style={{ width: '100%', accentColor: '#1e3aff' }}
                />
            </div>
            <div
                role="group"
                aria-label="Term"
                style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
            >
                {label('For')}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(4,minmax(0,1fr))',
                        gap: '6px',
                    }}
                >
                    {TERMS.map((months) => (
                        <button
                            key={months}
                            type="button"
                            aria-pressed={months === term}
                            onClick={() => setTerm(months)}
                            style={CHOICE(
                                months === term,
                                '#1e3aff',
                                '#eef1ff',
                            )}
                        >
                            {months} mo
                        </button>
                    ))}
                </div>
            </div>
            <div
                role="group"
                aria-label="Rating"
                style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
            >
                {label('In a business rated')}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3,minmax(0,1fr))',
                        gap: '6px',
                    }}
                >
                    {BANDS.map((name) => (
                        <button
                            key={name}
                            type="button"
                            aria-pressed={name === band}
                            onClick={() => setBand(name)}
                            style={CHOICE(
                                name === band,
                                BAND_COLORS[name][0],
                                BAND_COLORS[name][1],
                            )}
                        >
                            {name}
                        </button>
                    ))}
                </div>
            </div>
            <div
                style={{
                    background: '#f3f5ff',
                    borderRadius: '20px',
                    padding: '16px 16px 14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                        gap: '10px',
                    }}
                >
                    <span style={{ fontSize: '14px', fontWeight: 700 }}>
                        You get back
                    </span>
                    <span
                        data-testid="earn-back"
                        style={{
                            fontSize: 'clamp(28px,3vw,34px)',
                            fontWeight: 900,
                            letterSpacing: '-.045em',
                            color: '#1e3aff',
                        }}
                    >
                        {example.back}
                    </span>
                </div>
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3,minmax(0,1fr))',
                        gap: '8px',
                        borderTop: '1px solid #dfe4f5',
                        paddingTop: '12px',
                    }}
                >
                    {(
                        [
                            ['RATE', example.rate, undefined],
                            ['YOU EARN', example.earn, '#17795a'],
                            ['EACH MONTH', example.month, undefined],
                        ] as const
                    ).map(([name, value, color]) => (
                        <div
                            key={name}
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '3px',
                            }}
                        >
                            <span
                                style={{
                                    fontSize: '10px',
                                    fontWeight: 700,
                                    letterSpacing: '.06em',
                                    color: '#69748a',
                                }}
                            >
                                {name}
                            </span>
                            <span
                                style={{
                                    fontSize: '15px',
                                    fontWeight: 800,
                                    color,
                                }}
                            >
                                {value}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
            <span
                style={{
                    fontSize: '11.5px',
                    lineHeight: 1.5,
                    color: '#8894a8',
                    textWrap: 'pretty',
                }}
            >
                The rate is for the whole term, not per year. Rozine takes no
                fee from you. Returns are not guaranteed.
            </span>
        </div>
    );
}

/** The business hero's "How much could you borrow?" estimate. */
function RaiseCard() {
    const [revenue, setRevenue] = useState(120000000);
    const estimate = businessEstimate(revenue);

    return (
        <div
            style={{
                background: '#ffffff',
                color: '#0c1830',
                borderRadius: '28px',
                padding: '22px',
                boxShadow: '0 50px 90px -40px rgba(5,40,30,.6)',
                display: 'flex',
                flexDirection: 'column',
                gap: '18px',
            }}
        >
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}
            >
                <span
                    style={{
                        fontSize: '16px',
                        fontWeight: 800,
                        letterSpacing: '-.02em',
                    }}
                >
                    How much could you borrow?
                </span>
                <span
                    style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        letterSpacing: '.06em',
                        color: '#7c869a',
                    }}
                >
                    ESTIMATE
                </span>
            </div>
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                    }}
                >
                    <span
                        style={{
                            fontSize: '13px',
                            fontWeight: 600,
                            color: '#69748a',
                        }}
                    >
                        Your sales in a year
                    </span>
                    <span
                        style={{
                            fontSize: '20px',
                            fontWeight: 800,
                            letterSpacing: '-.02em',
                        }}
                    >
                        {estimate.revenue}
                    </span>
                </div>
                <input
                    type="range"
                    aria-label="Your sales in a year"
                    min={30000000}
                    max={500000000}
                    step={5000000}
                    value={revenue}
                    onChange={(event) => setRevenue(Number(event.target.value))}
                    style={{ width: '100%' }}
                />
            </div>
            <div
                style={{
                    background: '#e7f4ee',
                    borderRadius: '18px',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                }}
            >
                <span
                    style={{
                        fontSize: '10.5px',
                        fontWeight: 700,
                        letterSpacing: '.06em',
                        color: '#17795a',
                    }}
                >
                    YOU COULD BORROW UP TO
                </span>
                <span
                    data-testid="raise-max"
                    style={{
                        fontSize: 'clamp(32px,4vw,42px)',
                        fontWeight: 900,
                        letterSpacing: '-.045em',
                        color: '#0c1830',
                    }}
                >
                    {estimate.max}
                </span>
                <span style={{ fontSize: '12.5px', color: '#3a465e' }}>
                    {estimate.cap}
                </span>
            </div>
            <span
                style={{
                    fontSize: '11.5px',
                    lineHeight: 1.5,
                    color: '#8894a8',
                    textWrap: 'pretty',
                }}
            >
                The final amount depends on the cash the accountant verifies:
                each month it must cover your instalment at least 1.5 times.
            </span>
        </div>
    );
}

const WAITLIST_ROLES: ReadonlyArray<[WaitlistRole, string, string]> = [
    ['investor', 'I want to lend', '#1e3aff'],
    ['business', 'I want to borrow', '#1d9e75'],
];

const FIELD: CSSProperties = {
    height: '52px',
    borderRadius: '14px',
    border: '1.5px solid #dbe2ee',
    padding: '0 16px',
    fontSize: '15px',
    outline: 'none',
};

/** The waitlist form, its loading and error states, and the "You're in" card. */
function Waitlist({
    role,
    onRole,
}: {
    role: WaitlistRole;
    onRole: (role: WaitlistRole) => void;
}) {
    const http = useHttp<
        { role: WaitlistRole; name: string; contact: string; ref: string },
        WaitlistAnswer
    >({ role, name: '', contact: '', ref: '' });
    const [problem, setProblem] = useState('');
    const [joined, setJoined] = useState<WaitlistAnswer | null>(null);
    const [copied, setCopied] = useState(false);
    const isBusiness = role === 'business';
    const roleColor = isBusiness ? '#1d9e75' : '#1e3aff';
    const serverError =
        http.errors.name ?? http.errors.contact ?? http.errors.role;
    const shown = problem || serverError || '';

    useEffect(() => {
        const ref = new URLSearchParams(window.location.search).get('ref');

        if (ref) {
            http.setData('ref', ref.replace(/[^A-Za-z0-9]/g, '').slice(0, 64));
        }
        // Read the shared link once, on arrival.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        http.setData('role', role);
        // Follow the audience the visitor switched to.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [role]);

    const edit = (field: 'name' | 'contact', value: string) => {
        http.setData(field, value);
        http.clearErrors();
        setProblem('');
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (http.processing) {
            return;
        }

        const local = contactProblem(role, http.data.name, http.data.contact);

        if (local) {
            setProblem(local);

            return;
        }

        setProblem('');
        http.post(storeWaitlist.url(), {
            onNetworkError: () =>
                setProblem(
                    'We could not reach Rozine. Check your connection and try again.',
                ),
            onHttpException: (response) => {
                if (response.status !== 422) {
                    setProblem(
                        response.status === 429
                            ? 'Too many tries. Wait a minute and try again.'
                            : 'Something went wrong on our side. Please try again.',
                    );
                }
            },
        }).then(
            (answer) => {
                if (
                    answer &&
                    typeof answer === 'object' &&
                    'position' in answer
                ) {
                    setJoined(answer);
                }
            },
            () => undefined,
        );
    };

    const copy = (link: string) => {
        try {
            void navigator.clipboard?.writeText(link);
        } catch {
            // The link stays on screen to copy by hand.
        }

        setCopied(true);
    };

    if (joined) {
        const sharedLink = joined.referral_link.replace(/^https?:\/\//, '');

        return (
            <div
                role="status"
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                }}
            >
                <span
                    style={{
                        fontSize: '13px',
                        fontWeight: 800,
                        letterSpacing: '.08em',
                        color: '#17795a',
                    }}
                >
                    YOU'RE ON THE LIST
                </span>
                <span
                    style={{
                        fontSize: 'clamp(28px,3.4vw,38px)',
                        fontWeight: 900,
                        letterSpacing: '-.04em',
                        lineHeight: 1.05,
                    }}
                >
                    {isBusiness
                        ? "Thanks. We'll call you soon."
                        : `Thanks, ${http.data.name.trim().split(' ')[0]}. That's all we need.`}
                </span>
                <p
                    style={{
                        margin: 0,
                        fontSize: '15px',
                        lineHeight: 1.6,
                        color: '#69748a',
                    }}
                >
                    {isBusiness
                        ? "We'll check your business qualifies and tell you what the accountant will need. Know another business owner who could use a loan without collateral? Send them this link."
                        : "You'll get one message from us, on the day you can open an account. Know someone who would want this? Send them this link."}
                </p>
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        background: '#f3f5ff',
                        borderRadius: '14px',
                        padding: '10px 10px 10px 14px',
                    }}
                >
                    <span
                        style={{
                            flex: 1,
                            minWidth: 0,
                            fontSize: '13.5px',
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                        }}
                    >
                        {sharedLink}
                    </span>
                    <button
                        type="button"
                        onClick={() => copy(joined.referral_link)}
                        style={{
                            height: '36px',
                            padding: '0 16px',
                            borderRadius: '10px',
                            border: 'none',
                            background: '#1e3aff',
                            color: '#ffffff',
                            fontSize: '13px',
                            fontWeight: 700,
                            cursor: 'pointer',
                        }}
                    >
                        {copied ? 'Copied' : 'Copy'}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <form
            noValidate
            aria-label="Join the waitlist"
            onSubmit={submit}
            aria-busy={http.processing}
            style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
        >
            <div
                role="group"
                aria-label="I am joining as"
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2,minmax(0,1fr))',
                    gap: '6px',
                    background: '#f3f5f9',
                    borderRadius: '14px',
                    padding: '4px',
                }}
            >
                {WAITLIST_ROLES.map(([key, label, color]) => {
                    const on = key === role;

                    return (
                        <button
                            key={key}
                            type="button"
                            aria-pressed={on}
                            onClick={() => {
                                onRole(key);
                                setProblem('');
                                http.clearErrors();
                            }}
                            style={{
                                height: '42px',
                                borderRadius: '11px',
                                border: 'none',
                                background: on ? '#ffffff' : 'transparent',
                                color: on ? color : '#69748a',
                                fontSize: '13.5px',
                                fontWeight: 700,
                                cursor: 'pointer',
                            }}
                        >
                            {label}
                        </button>
                    );
                })}
            </div>
            <input
                className="rz-field"
                name="name"
                autoComplete={isBusiness ? 'organization' : 'name'}
                aria-label={isBusiness ? 'Business name' : 'Your name'}
                aria-invalid={Boolean(http.errors.name)}
                value={http.data.name}
                onChange={(event) => edit('name', event.target.value)}
                placeholder={isBusiness ? 'Business name' : 'Your name'}
                style={FIELD}
            />
            <input
                className="rz-field"
                name="contact"
                autoComplete="email"
                inputMode="email"
                aria-label="Phone number or email"
                aria-invalid={Boolean(http.errors.contact)}
                value={http.data.contact}
                onChange={(event) => edit('contact', event.target.value)}
                placeholder="Phone number or email"
                style={FIELD}
            />
            {shown !== '' && (
                <span
                    role="alert"
                    style={{ fontSize: '13px', color: '#c0392b' }}
                >
                    {shown}
                </span>
            )}
            <button
                type="submit"
                disabled={http.processing}
                style={{
                    height: '56px',
                    borderRadius: '16px',
                    border: 'none',
                    background: roleColor,
                    color: '#ffffff',
                    fontSize: '16px',
                    fontWeight: 800,
                    cursor: http.processing ? 'progress' : 'pointer',
                    opacity: http.processing ? 0.85 : 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                }}
            >
                {http.processing && (
                    <span className="rz-spinner" aria-hidden="true" />
                )}
                {http.processing
                    ? 'Joining…'
                    : isBusiness
                      ? 'Join the business waitlist'
                      : 'Join the investor waitlist'}
            </button>
            <span style={{ fontSize: '12px', color: '#8894a8' }}>
                We use this only to tell you about Rozine.
            </span>
        </form>
    );
}

const SECTOR_TILES: ReadonlyArray<[string, string, string, string]> = [
    ['restaurant-w.jpg', 'Restaurants', 'Restaurants', '50% 40%'],
    ['minimart-w.jpg', 'Shops', 'Shops', '45% 50%'],
    ['tea-w.jpg', 'Farms', 'Farms', '60% 40%'],
    ['fleet-w.jpg', 'Transport', 'Transport', '60% 60%'],
    ['lodge-w.jpg', 'Lodges', 'Lodges', '50% 60%'],
    ['salon-owner-w.jpg', 'Salons', 'Salons', '50% 30%'],
];

const FOUR_TAPS: ReadonlyArray<[string, string]> = [
    [
        'Choose businesses, or let Rozine choose',
        'Pick each business yourself, or set a monthly budget and Rozine spreads it across many businesses for you.',
    ],
    [
        'Cancel within 12 hours',
        "Changed your mind? Cancel within 12 hours and get every franc back. If a business doesn't raise its full amount in 30 days, everyone is refunded.",
    ],
    [
        'Paid back monthly',
        "Each month, part of your money and part of your return land in your wallet, after the accountant's report.",
    ],
    [
        'Reinvest, withdraw or sell',
        'Payouts are reinvested unless you switch that off. Withdraw to mobile money or your bank, or sell to another investor before the term ends.',
    ],
];

const WHY_ROWS: ReadonlyArray<[string, string]> = [
    ['Checked in person before it borrows, and every month after', 'MONTHLY'],
    ['It may borrow only what its cash covers 1.5 times over', '1.5×'],
    ["Each month's report comes to you, sealed by the accountant", 'REPORT'],
    ['If it pays late, the penalties are paid to you', 'YOURS'],
];

const NEIGHBOURHOOD_NOTES: readonly string[] = [
    'The app puts every business you have lent to on a map. Come within about 500 metres of one and you get a short note: who they are, how they are doing and when your next payout is due. You get at most one of these a day.',
    'Some businesses also give their investors a discount, set up with their accountant. Every investor gets the same discount, whether they lent RWF 5,000 or RWF 500,000, and it lasts as long as they hold the loan. It is never counted in your return.',
];

const WHY_EXISTS_NOTES: readonly string[] = [
    'A bank usually asks for land or a building as security. Many profitable shops, farms and transport companies have neither to pledge, so they grow more slowly than their sales allow. Rozine lets them borrow from people in Rwanda on what an accountant can verify instead.',
    'Every loan they repay on time goes on a public record and lets them borrow more the next time. Rozine Academy works with the strongest on the next step, up to preparing for the Rwanda Stock Exchange.',
];

const BIZ_STATS: ReadonlyArray<[string, string]> = [
    ['RWF 30M+', 'in sales a year to qualify'],
    ['None', 'land or building needed'],
    ['13–16%', 'of the amount, for the whole term'],
    ['1.5×', 'your next loan, if you repay on time'],
];

const QUALIFY_PHOTOS: ReadonlyArray<[string, string, string]> = [
    [
        'q-salon.jpg',
        'A stylist with a smiling client at a hair salon',
        '50% 30%',
    ],
    ['q-tea.jpg', 'A tea picker holding fresh leaves', '50% 40%'],
    ['q-dairy.jpg', 'Dairy cows at a feeding rail', '55% 50%'],
    ['q-shoes.jpg', 'A shopper choosing sneakers in a shoe store', '55% 40%'],
];

const QUALIFY_CARDS: ReadonlyArray<[string, string, string]> = [
    [
        'RW',
        'Registered in Rwanda',
        'The company that runs the business, registered with RDB, with its taxes up to date.',
    ],
    [
        '30M+',
        'RWF 30M+ in sales a year',
        'Shown in bank and mobile-money records an accountant can verify.',
    ],
    [
        '+',
        'Profitable',
        'A record of real profit, so each repayment fits inside what you earn.',
    ],
    [
        '✓',
        'Records that agree',
        'Bank, mobile-money and cash records that match your books.',
    ],
];

const MONEY_TILES: ReadonlyArray<[string, string, string]> = [
    ['m-stock.jpg', 'Fresh produce', '50% 70%'],
    ['m-inventory.jpg', 'Inventory', '55% 50%'],
    ['m-store.jpg', 'Store expansion', '70% 45%'],
    ['m-equipment.jpg', 'Equipment', '70% 50%'],
    ['m-machinery.jpg', 'Machinery', '45% 50%'],
    ['m-vehicle.jpg', 'Vehicles', '62% 60%'],
    ['m-delivery.jpg', 'Deliveries', '45% 35%'],
    ['m-orders.jpg', 'Big orders', '55% 45%'],
    ['m-livestock.jpg', 'Livestock', '62% 55%'],
    ['m-staff.jpg', 'Staff', '72% 35%'],
];

const LATE_DAYS: ReadonlyArray<[string, string, string]> = [
    [
        'Due date',
        'Payment missed. A 5% penalty is added and the business gets a reminder every day.',
        '#8ea0ff',
    ],
    ['Day 7', 'Still unpaid. Another 5%.', '#8ea0ff'],
    [
        'Day 30',
        'A final 5%. Penalties stop at 15% of the instalment.',
        '#8ea0ff',
    ],
    ['Day 31', 'Legal recovery begins for everything owed.', '#ff8a8e'],
];

const RAISE_FILLS: ReadonlyArray<[string, string, string]> = [
    [
        'Hour 0',
        'The raise opens to everyone at once. Automatic investing can take up to 80% straight away.',
        '#1e3aff',
    ],
    [
        'Hours 0–12',
        'The other 20% is held for investors who pick businesses themselves.',
        '#1e3aff',
    ],
    [
        'After 12 hours',
        'Automatic investing fills whatever is left. Any amount cancelled is refilled at once.',
        '#1e3aff',
    ],
    [
        'Funded',
        "At 100%, once every investor's 12 hours to cancel have passed, the money goes to the business.",
        '#17795a',
    ],
];

const FEES: ReadonlyArray<[string, string]> = [
    ['To invest', 'Nothing'],
    ['On the return you earn', 'Nothing'],
    ['Selling early to another investor', '2%, seller only'],
    ['Buying from another investor', 'Nothing'],
];

const RATING_CARDS: ReadonlyArray<[string, string, string, string]> = [
    [
        'STRONG',
        'rgba(29,158,117,.1)',
        '#1d9e75',
        'Long, steady, profitable records. You earn 11.0% to 12.5% for the whole term.',
    ],
    [
        'STABLE',
        'rgba(30,58,255,.08)',
        '#1e3aff',
        'Healthy businesses with a solid record. You earn 11.5% to 13.0% for the whole term.',
    ],
    [
        'DISTRESSED',
        'rgba(229,72,77,.09)',
        '#c0392b',
        'Checked and still covering repayments 1.5 times, but with a weaker record. You earn 12.5% to 14.0%. These are the most likely to pay late or fail, so automatic investing caps how much of your money goes to them.',
    ],
];

/** The About view's three stages, in order. */
const ROADMAP: ReadonlyArray<[string, string, string]> = [
    [
        'FIRST',
        'Loans of 3 to 6 months',
        'RWF 3M to RWF 100M for businesses an accountant has checked, lent by investors from RWF 5,000 each.',
    ],
    [
        'THEN',
        'Bigger loans, earned',
        'Businesses that repay on time borrow up to 1.5 times more each round, with every repayment on a public record.',
    ],
    [
        'IN TIME',
        'Ready for the Rwanda Stock Exchange',
        "Rozine Academy prepares the strongest businesses for the next step, up to the Rwanda Stock Exchange's Investment Clinic.",
    ],
];

/** Who runs Rozine: initials, name, role and a short bio. */
const TEAM: ReadonlyArray<[string, string, string, string]> = [
    [
        'RI',
        'Robert Tumaini Ingabire',
        'Co-Founder & CEO · Kigali',
        "Runs Rozine and is its Compliance Officer. Previously Country Director for Africa's Talking in Rwanda, and ran deal flow and investor syndication for East Africa at GetEquity.",
    ],
    [
        'EK',
        'Erastus Cheruiyot Kirui',
        'Co-Founder & CTO',
        'Owns the ledger, security and systems. Previously built transaction and billing systems at Safaricom, cloud infrastructure at Amazon Web Services and credit-scoring engines at Superfluid Labs.',
    ],
    [
        'KK',
        'Kamau Kimani, CPA',
        'Head of Finance & Auditor Network',
        "Certified Public Accountant. Sets the standards for the accountants who visit every business, and signs off Rozine's daily reconciliation. Previously VP of Finance at Africa's Talking.",
    ],
    [
        'AH',
        'Aminu Hussain',
        'Senior Software Engineer',
        "Builds Rozine's apps for investors, businesses and accountants, and shares responsibility for information security.",
    ],
];

const ABOUT_FACTS: ReadonlyArray<[string, string, string]> = [
    [
        'HOW ROZINE IS PAID',
        'By the businesses that borrow.',
        'A business pays a 2% fee when its raise is funded, plus 2 percentage points of its rate. Investors pay nothing to invest and nothing on what they earn. The only charge to an investor is 2% when selling early to another investor.',
    ],
    [
        'WHERE THE MONEY IS',
        'In a separate account at a licensed Rwandan bank.',
        "Investors' money sits in a client account apart from Rozine's own. Each business owes its investors directly, under terms they can read before they lend.",
    ],
];

/** The footer's links to the three legal documents everyone agrees to at sign-up. */
const LEGAL_LINKS: ReadonlyArray<[string, string]> = [
    ['Terms', legal.terms().url],
    ['Privacy', legal.privacy().url],
    ['Disclaimers', legal.disclaimers().url],
];

export default function Home({ showAppEntry = false, auth }: SiteProps) {
    const [page, setPage] = useState<LandingPage>('home');
    const [role, setRole] = useState<WaitlistRole>('investor');
    const [bizFaq, setBizFaq] = useState(0);
    const [helpTab, setHelpTab] = useState<HelpTab>('investing');
    const [helpFaq, setHelpFaq] = useState(0);
    const current = LANDING_PAGES.find(([key]) => key === page)!;
    const headerBg = current[2];

    const show = (next: LandingPage) => {
        setPage(next);

        if (next === 'biz') {
            setRole('business');
        } else if (next === 'home') {
            setRole('investor');
        }

        window.scrollTo(0, 0);
    };

    const go = (next: LandingPage) => {
        show(next);

        const hash = PAGE_HASH[next];

        if (window.location.hash !== hash) {
            if (hash === '') {
                window.history.pushState(
                    null,
                    '',
                    window.location.pathname + window.location.search,
                );
            } else {
                window.location.hash = hash;
            }
        }
    };

    useEffect(() => {
        const follow = () => {
            const next = pageFromHash(window.location.hash);

            if (next !== null) {
                show(next);
            }
        };

        follow();
        window.addEventListener('hashchange', follow);
        window.addEventListener('popstate', follow);

        return () => {
            window.removeEventListener('hashchange', follow);
            window.removeEventListener('popstate', follow);
        };
        // The listeners only ever call setters.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const navButton = (key: LandingPage, label: string) => (
        <button
            key={key}
            type="button"
            aria-current={key === page ? 'page' : undefined}
            onClick={() => go(key)}
            style={{
                height: '38px',
                padding: '0 14px',
                borderRadius: '999px',
                border: 'none',
                background:
                    key === page ? 'rgba(255,255,255,.16)' : 'transparent',
                color: '#ffffff',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
            }}
        >
            {label}
        </button>
    );

    const joinTitle =
        page === 'biz'
            ? 'Be one of the first businesses to borrow on Rozine.'
            : 'Be told the day Rozine opens.';
    const joinSub =
        page === 'biz'
            ? "Leave your business name and a phone number or email. We'll call to check you qualify and tell you what the accountant will need."
            : "Leave your name and a phone number or email. We'll send you one message when you can open an account, and the first businesses go live.";

    return (
        <>
            <Head title="Rozine — invest in Rwandan businesses" />
            <div
                className="rz-site"
                style={{ minHeight: '100vh', background: '#ffffff' }}
            >
                <header
                    style={{
                        position: 'sticky',
                        top: 0,
                        zIndex: 50,
                        background: headerBg,
                        transition: 'background .3s ease',
                    }}
                >
                    <div
                        className="rz-hdr"
                        style={{
                            ...WRAP,
                            padding: `0 ${PAD_X}`,
                            height: '72px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '24px',
                        }}
                    >
                        <button
                            type="button"
                            aria-label="Rozine home"
                            onClick={() => go('home')}
                            style={{
                                display: 'flex',
                                flexShrink: 0,
                                background: 'none',
                                border: 'none',
                                padding: 0,
                                cursor: 'pointer',
                            }}
                        >
                            <img
                                src={IMG + 'logo-lockup-white.png'}
                                alt="Rozine"
                                style={{
                                    height: '22px',
                                    width: 'auto',
                                    display: 'block',
                                }}
                            />
                        </button>
                        <nav
                            className="rz-hdr-nav"
                            aria-label="Main"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 'clamp(6px,1.4vw,14px)',
                                marginLeft: 'auto',
                                flexWrap: 'wrap',
                                justifyContent: 'flex-end',
                            }}
                        >
                            <span className="rz-hdr-tabs">
                                {LANDING_PAGES.map(([key, label]) =>
                                    navButton(key, label),
                                )}
                            </span>
                            <a
                                className="rz-hdr-join"
                                href="#join"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    height: '40px',
                                    padding: '0 18px',
                                    borderRadius: '999px',
                                    background: '#ffffff',
                                    color: headerBg,
                                    fontSize: '14px',
                                    fontWeight: 700,
                                }}
                            >
                                Join the waitlist
                            </a>
                            <AppEntry
                                enabled={showAppEntry}
                                signedIn={Boolean(auth?.user)}
                                tone="dark"
                            />
                        </nav>
                    </div>
                </header>

                {page === 'home' && (
                    <>
                        <section
                            style={{
                                position: 'relative',
                                overflow: 'hidden',
                                background: '#1428a4',
                                color: '#ffffff',
                            }}
                        >
                            <div
                                aria-hidden="true"
                                style={{
                                    position: 'absolute',
                                    top: '-30%',
                                    right: '-10%',
                                    width: 'min(900px,90vw)',
                                    aspectRatio: '1',
                                    borderRadius: '50%',
                                    background:
                                        'radial-gradient(circle, rgba(30,58,255,.85) 0%, rgba(30,58,255,0) 62%)',
                                }}
                            />
                            <div
                                style={{
                                    position: 'relative',
                                    ...WRAP,
                                    padding: `clamp(36px,6vw,84px) ${PAD_X} clamp(56px,8vw,112px)`,
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 'clamp(36px,5vw,72px)',
                                    alignItems: 'center',
                                }}
                            >
                                <div
                                    style={{
                                        flex: '1.15 1 460px',
                                        minWidth: 0,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '26px',
                                        animation: 'rzb-up .7s ease both',
                                    }}
                                >
                                    <span
                                        style={HERO_BADGE(
                                            'rgba(255,255,255,.12)',
                                            'rgba(255,255,255,.22)',
                                        )}
                                    >
                                        For investors in Rwanda
                                    </span>
                                    <h1 style={H1}>
                                        Earn{' '}
                                        <span
                                            style={{
                                                color: '#6fd7b1',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            11–14%
                                        </span>{' '}
                                        in 3 to 6 months lending to Rwandan
                                        businesses.
                                    </h1>
                                    <p
                                        style={{
                                            margin: 0,
                                            maxWidth: '560px',
                                            fontSize: 'clamp(17px,1.5vw,20px)',
                                            lineHeight: 1.55,
                                            color: '#dfe4ff',
                                            textWrap: 'pretty',
                                        }}
                                    >
                                        Start with{' '}
                                        <strong
                                            style={{
                                                color: '#6fd7b1',
                                                fontWeight: 800,
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            RWF 5,000.
                                        </strong>{' '}
                                        An accountant visits every business
                                        before it can borrow, and again every
                                        month until you are repaid. You are paid
                                        back every month.
                                    </p>
                                    <div
                                        style={{
                                            display: 'flex',
                                            flexWrap: 'wrap',
                                            gap: '12px',
                                        }}
                                    >
                                        <a
                                            href="#join"
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '10px',
                                                height: '56px',
                                                padding: '0 28px',
                                                borderRadius: '999px',
                                                background: '#ffffff',
                                                color: '#1428a4',
                                                fontSize: '16px',
                                                fontWeight: 800,
                                            }}
                                        >
                                            Join the investor waitlist{' '}
                                            <span>→</span>
                                        </a>
                                        <button
                                            type="button"
                                            onClick={() => go('how')}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                height: '56px',
                                                padding: '0 24px',
                                                borderRadius: '999px',
                                                border: '1px solid rgba(255,255,255,.4)',
                                                background: 'none',
                                                color: '#ffffff',
                                                fontSize: '15px',
                                                fontWeight: 600,
                                                cursor: 'pointer',
                                            }}
                                        >
                                            How your money is protected
                                        </button>
                                    </div>
                                </div>
                                <div
                                    style={{
                                        flex: '1 1 380px',
                                        minWidth: 0,
                                        maxWidth: '460px',
                                        margin: '0 auto',
                                        animation: 'rzb-up .7s ease .15s both',
                                    }}
                                >
                                    <EarnCard />
                                </div>
                            </div>
                        </section>

                        <section
                            style={{
                                ...WRAP,
                                padding: `clamp(56px,8vw,104px) ${PAD_X} 0`,
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: 'clamp(32px,5vw,72px)',
                                alignItems: 'center',
                            }}
                        >
                            <div
                                style={{
                                    flex: '1 1 400px',
                                    minWidth: 0,
                                    position: 'relative',
                                    borderRadius: '28px',
                                    overflow: 'hidden',
                                    aspectRatio: '4/5',
                                    maxHeight: '640px',
                                    background: '#e7ecf4',
                                }}
                            >
                                <img
                                    src={IMG + 'photos/owner-w.jpg'}
                                    alt="A shop owner standing in his clothing shop"
                                    loading="lazy"
                                    style={coverImg('48% center')}
                                />
                                <div
                                    style={{
                                        position: 'absolute',
                                        left: '16px',
                                        bottom: '16px',
                                        right: '16px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        background: 'rgba(255,255,255,.94)',
                                        borderRadius: '18px',
                                        padding: '12px 14px',
                                    }}
                                >
                                    <span
                                        style={{
                                            width: '38px',
                                            height: '38px',
                                            flexShrink: 0,
                                            borderRadius: '12px',
                                            background: 'rgba(29,158,117,.14)',
                                            color: '#17795a',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '18px',
                                            fontWeight: 900,
                                        }}
                                    >
                                        ✓
                                    </span>
                                    <div
                                        style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '1px',
                                            minWidth: 0,
                                        }}
                                    >
                                        <span
                                            style={{
                                                fontSize: '14px',
                                                fontWeight: 800,
                                                color: '#0c1830',
                                            }}
                                        >
                                            November report sealed by the
                                            accountant
                                        </span>
                                        <span
                                            style={{
                                                fontSize: '12.5px',
                                                color: '#69748a',
                                            }}
                                        >
                                            Sales up 8% · instalment paid on
                                            time
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div
                                style={{
                                    flex: '1.1 1 440px',
                                    minWidth: 0,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '18px',
                                }}
                            >
                                <span style={kicker('#1e3aff')}>
                                    WHAT ONLY ROZINE DOES
                                </span>
                                <h2
                                    style={{
                                        margin: 0,
                                        fontSize: 'clamp(34px,4.6vw,60px)',
                                        lineHeight: 0.96,
                                        fontWeight: 900,
                                        letterSpacing: '-.05em',
                                        textWrap: 'balance',
                                    }}
                                >
                                    Every month, an accountant visits the
                                    business you lent to. You get the report.
                                </h2>
                                <p
                                    style={{
                                        margin: 0,
                                        maxWidth: '520px',
                                        fontSize: '16px',
                                        lineHeight: 1.65,
                                        color: '#69748a',
                                        textWrap: 'pretty',
                                    }}
                                >
                                    Before a business can borrow on Rozine, a
                                    certified accountant registered with ICPAR
                                    goes to its premises and checks its books
                                    against its bank and mobile-money records.
                                    The visits do not stop once you invest. The
                                    accountant goes back every month, and the
                                    sealed report reaches you before your payout
                                    does.
                                </p>
                                <div
                                    style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        marginTop: '6px',
                                    }}
                                >
                                    {WHY_ROWS.map(([text, tag], index) => (
                                        <div
                                            key={tag}
                                            style={{
                                                display: 'grid',
                                                gridTemplateColumns:
                                                    'minmax(0,1fr) auto',
                                                gap: '16px',
                                                alignItems: 'baseline',
                                                padding: '20px 0',
                                                borderTop:
                                                    index === 0
                                                        ? '2px solid #0c1830'
                                                        : '1px solid #e7ecf4',
                                                borderBottom:
                                                    index ===
                                                    WHY_ROWS.length - 1
                                                        ? '1px solid #e7ecf4'
                                                        : undefined,
                                            }}
                                        >
                                            <span
                                                style={{
                                                    fontSize:
                                                        'clamp(18px,1.7vw,22px)',
                                                    fontWeight: 700,
                                                    letterSpacing: '-.02em',
                                                }}
                                            >
                                                {text}
                                            </span>
                                            <span
                                                style={{
                                                    fontSize: '13px',
                                                    fontWeight: 800,
                                                    color: '#1e3aff',
                                                }}
                                            >
                                                {tag}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => go('how')}
                                    style={{
                                        alignSelf: 'flex-start',
                                        background: 'none',
                                        border: 'none',
                                        padding: 0,
                                        color: '#1e3aff',
                                        fontSize: '15px',
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                    }}
                                >
                                    See every protection →
                                </button>
                            </div>
                        </section>

                        <section
                            style={{
                                ...WRAP,
                                padding: `${SECTION_TOP} ${PAD_X} 0`,
                            }}
                        >
                            <div
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '18px',
                                }}
                            >
                                <h2 style={{ ...H2_BIG, maxWidth: '760px' }}>
                                    You lend to businesses{' '}
                                    <span style={{ color: '#1e3aff' }}>
                                        you can walk into.
                                    </span>
                                </h2>
                                <div
                                    style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '10px',
                                    }}
                                >
                                    <p
                                        style={{
                                            margin: 0,
                                            fontSize: '15.5px',
                                            lineHeight: 1.6,
                                            color: '#69748a',
                                        }}
                                    >
                                        Restaurants, shops, farms, transport
                                        companies, lodges and salons. Every one
                                        of them has:
                                    </p>
                                    <ul
                                        style={{
                                            listStyle: 'none',
                                            margin: 0,
                                            padding: 0,
                                            display: 'flex',
                                            flexWrap: 'wrap',
                                            gap: '8px 10px',
                                        }}
                                    >
                                        {BUSINESS_STANDARDS.map(
                                            ([highlight, detail]) => (
                                                <li
                                                    key={highlight}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '8px',
                                                        padding:
                                                            '8px 14px 8px 10px',
                                                        borderRadius: '999px',
                                                        border: '1px solid #dde3ee',
                                                        background: '#fff',
                                                        fontSize: '15px',
                                                        lineHeight: 1.3,
                                                        color: '#4a5468',
                                                    }}
                                                >
                                                    <svg
                                                        aria-hidden="true"
                                                        width="16"
                                                        height="16"
                                                        viewBox="0 0 18 18"
                                                    >
                                                        <circle
                                                            cx="9"
                                                            cy="9"
                                                            r="9"
                                                            fill="#e3f6ee"
                                                        />
                                                        <path
                                                            d="M5.2 9.3l2.4 2.4 5.2-5.2"
                                                            fill="none"
                                                            stroke="#1d9e75"
                                                            strokeWidth="2"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                        />
                                                    </svg>
                                                    <span>
                                                        <strong
                                                            style={{
                                                                color: '#0c1830',
                                                                fontWeight: 700,
                                                            }}
                                                        >
                                                            {highlight}
                                                        </strong>{' '}
                                                        {detail}
                                                    </span>
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                </div>
                            </div>
                            <div
                                style={{
                                    marginTop: 'clamp(28px,4vw,48px)',
                                    display: 'grid',
                                    gridTemplateColumns:
                                        'repeat(auto-fit,minmax(max(130px, calc((100% - 60px) / 6)),1fr))',
                                    gap: '12px',
                                }}
                            >
                                {SECTOR_TILES.map(
                                    ([file, alt, caption, position]) => (
                                        <figure
                                            key={file}
                                            style={{
                                                position: 'relative',
                                                margin: 0,
                                                aspectRatio: '3/4',
                                                borderRadius: '22px',
                                                overflow: 'hidden',
                                                background: '#e7ecf4',
                                            }}
                                        >
                                            <img
                                                src={IMG + 'photos/' + file}
                                                alt={alt}
                                                loading="lazy"
                                                style={coverImg(position)}
                                            />
                                            <figcaption
                                                style={{
                                                    position: 'absolute',
                                                    left: 0,
                                                    right: 0,
                                                    bottom: 0,
                                                    padding: '48px 16px 14px',
                                                    background:
                                                        'linear-gradient(to top, rgba(12,24,48,.85), rgba(12,24,48,0))',
                                                    color: '#ffffff',
                                                    fontSize: '15px',
                                                    fontWeight: 700,
                                                    letterSpacing: '-.01em',
                                                }}
                                            >
                                                {caption}
                                            </figcaption>
                                        </figure>
                                    ),
                                )}
                            </div>
                        </section>

                        <section
                            style={{
                                ...WRAP,
                                padding: `${SECTION_TOP} ${PAD_X} 0`,
                            }}
                        >
                            <h2
                                style={{
                                    margin: 0,
                                    maxWidth: '900px',
                                    fontSize: 'clamp(36px,5.6vw,76px)',
                                    lineHeight: 0.95,
                                    fontWeight: 900,
                                    letterSpacing: '-.055em',
                                    textWrap: 'balance',
                                }}
                            >
                                You are paid every month,{' '}
                                <span style={{ color: '#1e3aff' }}>
                                    not at the end.
                                </span>
                            </h2>
                            <div
                                style={{
                                    marginTop: 'clamp(36px,5vw,64px)',
                                    display: 'grid',
                                    gridTemplateColumns:
                                        'repeat(auto-fit,minmax(240px,1fr))',
                                    gap: '16px',
                                }}
                            >
                                {FOUR_TAPS.map(([title, body], index) => {
                                    const lit = index === 2;

                                    return (
                                        <div
                                            key={title}
                                            style={{
                                                background: lit
                                                    ? '#1e3aff'
                                                    : '#f3f5ff',
                                                color: lit
                                                    ? '#ffffff'
                                                    : undefined,
                                                borderRadius: '24px',
                                                padding: '26px',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '12px',
                                                minHeight: '240px',
                                            }}
                                        >
                                            <span
                                                style={{
                                                    width: '44px',
                                                    height: '44px',
                                                    borderRadius: '14px',
                                                    background: lit
                                                        ? '#ffffff'
                                                        : '#1e3aff',
                                                    color: lit
                                                        ? '#1e3aff'
                                                        : '#ffffff',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontSize: '18px',
                                                    fontWeight: 900,
                                                }}
                                            >
                                                {index + 1}
                                            </span>
                                            <h3
                                                style={{
                                                    margin: 'auto 0 0',
                                                    fontSize: '22px',
                                                    fontWeight: 800,
                                                    letterSpacing: '-.03em',
                                                }}
                                            >
                                                {title}
                                            </h3>
                                            <p
                                                style={{
                                                    margin: 0,
                                                    fontSize: '15px',
                                                    lineHeight: 1.6,
                                                    color: lit
                                                        ? '#dfe4ff'
                                                        : '#3a465e',
                                                    textWrap: 'pretty',
                                                }}
                                            >
                                                {body}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        <section
                            style={{
                                ...WRAP,
                                padding: `${SECTION_TOP} ${PAD_X} 0`,
                            }}
                        >
                            <span style={kicker('#1e3aff')}>
                                INSIDE THE APP
                            </span>
                            <h2
                                style={{
                                    ...H2_BIG,
                                    margin: '14px 0 0',
                                    maxWidth: '820px',
                                }}
                            >
                                See each business before you lend,{' '}
                                <span style={{ color: '#1e3aff' }}>
                                    or let Rozine invest for you.
                                </span>
                            </h2>
                            <div
                                style={{
                                    marginTop: 'clamp(32px,4.5vw,56px)',
                                    display: 'grid',
                                    gridTemplateColumns:
                                        'repeat(auto-fit,minmax(320px,1fr))',
                                    gap: '16px',
                                }}
                            >
                                <AppCard
                                    dark={false}
                                    label="YOU CHOOSE"
                                    title="Each listing shows the accountant's figures, the rating and the exact amount you get back."
                                    alt="The Rozine app showing a business raising"
                                    notes={[
                                        [
                                            'Checked and rated.',
                                            'An accountant visited this business before it could list. The rating comes from a published formula.',
                                        ],
                                        [
                                            'How much is raised.',
                                            'The amount filled so far, and the hours left on the 20% kept for people who choose by hand.',
                                        ],
                                        [
                                            'What you get back.',
                                            'Move the slider and see the exact amount, in francs, before you commit.',
                                        ],
                                        [
                                            '12 hours to change your mind.',
                                            'Cancel within 12 hours and the money returns to your wallet.',
                                        ],
                                    ]}
                                >
                                    <DealPhone />
                                </AppCard>
                                <AppCard
                                    dark
                                    label="AUTOMATIC INVESTING"
                                    title="Set a monthly budget once. Rozine invests it and tells you where each franc went."
                                    alt="The Rozine app showing automatic investing settings"
                                    notes={[
                                        [
                                            'Monthly budget.',
                                            'The least you plan to add each month. Everything in your wallet gets invested, and the app reminds you if you fall short.',
                                        ],
                                        [
                                            'Investing style.',
                                            'Steady, Balanced or Ambitious sets the most that can go to higher-return businesses: 10%, 25% or 40%.',
                                        ],
                                        [
                                            'Reinvest balance.',
                                            'On from the start, so payouts are lent again. Switch it off and your money comes back as each loan ends.',
                                        ],
                                        [
                                            'Sectors to skip.',
                                            'Optional. You get a message for every investment made, and can cancel any one within 12 hours.',
                                        ],
                                    ]}
                                >
                                    <AutomationPhone />
                                </AppCard>
                            </div>
                        </section>

                        <section
                            style={{
                                ...WRAP,
                                padding: `${SECTION_TOP} ${PAD_X} 0`,
                                display: 'flex',
                                flexWrap: 'wrap-reverse',
                                gap: 'clamp(32px,5vw,72px)',
                                alignItems: 'center',
                            }}
                        >
                            <div
                                style={{
                                    flex: '1 1 400px',
                                    minWidth: 0,
                                    position: 'relative',
                                    borderRadius: '28px',
                                    overflow: 'hidden',
                                    aspectRatio: '4/5',
                                    maxHeight: '640px',
                                    background: '#e7ecf4',
                                }}
                            >
                                <img
                                    src={IMG + 'photos/grow-cafe.jpg'}
                                    alt="A café owner handing a customer a coffee"
                                    loading="lazy"
                                    style={coverImg('30% 50%')}
                                />
                                <div
                                    style={{
                                        position: 'absolute',
                                        left: '16px',
                                        right: '16px',
                                        top: '16px',
                                        display: 'flex',
                                        gap: '12px',
                                        alignItems: 'flex-start',
                                        background: 'rgba(255,255,255,.96)',
                                        borderRadius: '18px',
                                        padding: '12px 14px',
                                        boxShadow:
                                            '0 18px 40px -20px rgba(12,24,48,.6)',
                                    }}
                                >
                                    <span
                                        aria-hidden="true"
                                        style={{
                                            width: '38px',
                                            height: '38px',
                                            flexShrink: 0,
                                            borderRadius: '12px',
                                            background: '#1428a4',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <svg
                                            width="18"
                                            height="18"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="#ffffff"
                                            strokeWidth="2.2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
                                            <circle cx="12" cy="9.5" r="2.5" />
                                        </svg>
                                    </span>
                                    <div
                                        style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '2px',
                                            minWidth: 0,
                                        }}
                                    >
                                        <span
                                            style={{
                                                fontSize: '11px',
                                                fontWeight: 700,
                                                letterSpacing: '.06em',
                                                color: '#69748a',
                                            }}
                                        >
                                            ROZINE · NOW
                                        </span>
                                        <span
                                            style={{
                                                fontSize: '14px',
                                                fontWeight: 800,
                                                color: '#0c1830',
                                            }}
                                        >
                                            You are 300 m from Kawa Café
                                        </span>
                                        <span
                                            style={{
                                                fontSize: '12.5px',
                                                lineHeight: 1.4,
                                                color: '#69748a',
                                            }}
                                        >
                                            You lent to it in October. Next
                                            payout: 10 January.
                                        </span>
                                    </div>
                                </div>
                                <div
                                    style={{
                                        position: 'absolute',
                                        left: '16px',
                                        right: '16px',
                                        bottom: '16px',
                                        display: 'flex',
                                        gap: '12px',
                                        alignItems: 'center',
                                        background: '#0c1830',
                                        color: '#ffffff',
                                        borderRadius: '18px',
                                        padding: '12px 14px',
                                    }}
                                >
                                    <span
                                        style={{
                                            width: '38px',
                                            height: '38px',
                                            flexShrink: 0,
                                            borderRadius: '12px',
                                            background: '#6fd7b1',
                                            color: '#0c1830',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '14px',
                                            fontWeight: 900,
                                        }}
                                    >
                                        10%
                                    </span>
                                    <div
                                        style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '2px',
                                            minWidth: 0,
                                        }}
                                    >
                                        <span
                                            style={{
                                                fontSize: '14px',
                                                fontWeight: 800,
                                            }}
                                        >
                                            Investor perk: 10% off any coffee
                                        </span>
                                        <span
                                            style={{
                                                fontSize: '12.5px',
                                                color: '#b9c2d6',
                                            }}
                                        >
                                            For as long as you hold the loan.
                                            Show your code at the counter.
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div
                                style={{
                                    flex: '1.1 1 440px',
                                    minWidth: 0,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '18px',
                                }}
                            >
                                <span style={kicker('#1e3aff')}>
                                    IN YOUR NEIGHBOURHOOD
                                </span>
                                <h2
                                    style={{
                                        margin: 0,
                                        fontSize: 'clamp(34px,4.6vw,60px)',
                                        lineHeight: 0.96,
                                        fontWeight: 900,
                                        letterSpacing: '-.05em',
                                        textWrap: 'balance',
                                    }}
                                >
                                    Walk past a business you lent to, and the
                                    app tells you.
                                </h2>
                                {NEIGHBOURHOOD_NOTES.map((text) => (
                                    <p
                                        key={text}
                                        style={{
                                            margin: 0,
                                            maxWidth: '520px',
                                            fontSize: '16px',
                                            lineHeight: 1.65,
                                            color: '#69748a',
                                            textWrap: 'pretty',
                                        }}
                                    >
                                        {text}
                                    </p>
                                ))}
                            </div>
                        </section>

                        <section
                            style={{
                                marginTop: SECTION_TOP,
                                background: '#0c1830',
                                color: '#ffffff',
                            }}
                        >
                            <div
                                style={{
                                    ...WRAP,
                                    padding: `clamp(56px,8vw,112px) ${PAD_X}`,
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 'clamp(32px,5vw,72px)',
                                    alignItems: 'center',
                                }}
                            >
                                <div
                                    style={{
                                        flex: '1.2 1 460px',
                                        minWidth: 0,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '20px',
                                    }}
                                >
                                    <span style={kicker('#8ea0ff')}>
                                        WHY ROZINE EXISTS
                                    </span>
                                    <h2
                                        style={{
                                            margin: 0,
                                            fontSize: 'clamp(34px,4.8vw,64px)',
                                            lineHeight: 0.96,
                                            fontWeight: 900,
                                            letterSpacing: '-.05em',
                                            textWrap: 'balance',
                                        }}
                                    >
                                        A good business should be able to borrow
                                        on its record, not on land it owns.
                                    </h2>
                                    {WHY_EXISTS_NOTES.map((text) => (
                                        <p
                                            key={text}
                                            style={{
                                                margin: 0,
                                                maxWidth: '560px',
                                                fontSize: '16.5px',
                                                lineHeight: 1.65,
                                                color: '#b9c2d6',
                                                textWrap: 'pretty',
                                            }}
                                        >
                                            {text}
                                        </p>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={() => go('about')}
                                        style={{
                                            alignSelf: 'flex-start',
                                            background: 'none',
                                            border: 'none',
                                            padding: 0,
                                            color: '#ffffff',
                                            fontSize: '15px',
                                            fontWeight: 700,
                                            cursor: 'pointer',
                                            textDecoration: 'underline',
                                            textUnderlineOffset: '4px',
                                        }}
                                    >
                                        Who runs Rozine →
                                    </button>
                                </div>
                                <div
                                    style={{
                                        flex: '1 1 360px',
                                        minWidth: 0,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '10px',
                                    }}
                                >
                                    <figure
                                        style={{
                                            position: 'relative',
                                            margin: 0,
                                            borderRadius: '24px',
                                            overflow: 'hidden',
                                            aspectRatio: '4/3',
                                            background: '#17213b',
                                        }}
                                    >
                                        <img
                                            src={IMG + 'photos/m-orders.jpg'}
                                            alt="Two men loading sacks of grain onto a truck"
                                            loading="lazy"
                                            style={coverImg('50% 45%')}
                                        />
                                    </figure>
                                    <span
                                        style={{
                                            fontSize: '13px',
                                            lineHeight: 1.55,
                                            color: '#8894a8',
                                        }}
                                    >
                                        A grain trader with a big order and no
                                        land to pledge can still borrow on
                                        Rozine, if its records show the sales.
                                    </span>
                                </div>
                            </div>
                        </section>

                        <section
                            style={{
                                background: '#1d9e75',
                                color: '#ffffff',
                            }}
                        >
                            <div
                                style={{
                                    ...WRAP,
                                    padding: `clamp(48px,7vw,88px) ${PAD_X}`,
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 'clamp(28px,5vw,64px)',
                                    alignItems: 'center',
                                }}
                            >
                                <div
                                    style={{
                                        flex: '1.2 1 420px',
                                        minWidth: 0,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '16px',
                                    }}
                                >
                                    <span style={kicker('#d4f2e6')}>
                                        FOR BUSINESSES
                                    </span>
                                    <h2 style={H2_BIG}>
                                        Run a business? Borrow RWF 3M to RWF
                                        100M with no collateral.
                                    </h2>
                                    <p
                                        style={{
                                            margin: 0,
                                            maxWidth: '520px',
                                            fontSize: '16.5px',
                                            lineHeight: 1.6,
                                            color: '#e7f8f1',
                                            textWrap: 'pretty',
                                        }}
                                    >
                                        If you sell RWF 30M+ a year and make a
                                        profit, investors can lend to you once
                                        an accountant has checked your books.
                                        Repay in equal monthly instalments over
                                        3 to 6 months.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => go('biz')}
                                        style={{
                                            alignSelf: 'flex-start',
                                            marginTop: '6px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            height: '52px',
                                            padding: '0 24px',
                                            borderRadius: '999px',
                                            border: 'none',
                                            background: '#ffffff',
                                            color: '#17795a',
                                            fontSize: '15px',
                                            fontWeight: 800,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        See how much you could borrow →
                                    </button>
                                </div>
                                <div
                                    style={{
                                        flex: '1 1 360px',
                                        minWidth: 0,
                                        position: 'relative',
                                        borderRadius: '28px',
                                        overflow: 'hidden',
                                        aspectRatio: '4/5',
                                        maxHeight: '560px',
                                        background: '#17795a',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'flex-end',
                                        padding: '14px',
                                    }}
                                >
                                    <img
                                        src={IMG + 'photos/studio-bright-w.jpg'}
                                        alt="A fashion designer at work in her studio"
                                        loading="lazy"
                                        style={coverImg('35% 50%')}
                                    />
                                    <div
                                        style={{
                                            position: 'relative',
                                            display: 'grid',
                                            gridTemplateColumns:
                                                'repeat(2,minmax(0,1fr))',
                                            gap: '8px',
                                        }}
                                    >
                                        {BIZ_STATS.map(([figure, text]) => (
                                            <div
                                                key={text}
                                                style={{
                                                    background:
                                                        'rgba(12,40,30,.62)',
                                                    backdropFilter: 'blur(8px)',
                                                    WebkitBackdropFilter:
                                                        'blur(8px)',
                                                    borderRadius: '18px',
                                                    padding: '14px 16px',
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    gap: '4px',
                                                }}
                                            >
                                                <span
                                                    style={{
                                                        fontSize: '24px',
                                                        fontWeight: 900,
                                                        letterSpacing: '-.04em',
                                                    }}
                                                >
                                                    {figure}
                                                </span>
                                                <span
                                                    style={{
                                                        fontSize: '13.5px',
                                                        color: '#e7f8f1',
                                                    }}
                                                >
                                                    {text}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </section>
                    </>
                )}

                {page === 'biz' && (
                    <>
                        <section
                            style={{
                                position: 'relative',
                                overflow: 'hidden',
                                background: '#1d9e75',
                                color: '#ffffff',
                            }}
                        >
                            <div
                                aria-hidden="true"
                                style={{
                                    position: 'absolute',
                                    top: '-35%',
                                    right: '-12%',
                                    width: 'min(860px,90vw)',
                                    aspectRatio: '1',
                                    borderRadius: '50%',
                                    background:
                                        'radial-gradient(circle, rgba(48,196,145,.8) 0%, rgba(48,196,145,0) 62%)',
                                }}
                            />
                            <div
                                style={{
                                    position: 'relative',
                                    ...WRAP,
                                    padding: `clamp(36px,6vw,84px) ${PAD_X} clamp(56px,8vw,112px)`,
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 'clamp(36px,5vw,72px)',
                                    alignItems: 'center',
                                }}
                            >
                                <div
                                    style={{
                                        flex: '1.15 1 460px',
                                        minWidth: 0,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '26px',
                                        animation: 'rzb-up .7s ease both',
                                    }}
                                >
                                    <span
                                        style={HERO_BADGE(
                                            'rgba(255,255,255,.14)',
                                            'rgba(255,255,255,.26)',
                                        )}
                                    >
                                        For Rwandan businesses
                                    </span>
                                    <h1 style={H1}>
                                        Borrow up to RWF 100M with no
                                        collateral.
                                    </h1>
                                    <p
                                        style={{
                                            margin: 0,
                                            maxWidth: '560px',
                                            fontSize: 'clamp(17px,1.5vw,20px)',
                                            lineHeight: 1.55,
                                            color: '#e7f8f1',
                                            textWrap: 'pretty',
                                        }}
                                    >
                                        Investors in Rwanda lend to you on your
                                        records, checked in person by an
                                        accountant. Once your raise is fully
                                        funded and investors' 12 hours have
                                        passed, the money is sent to your
                                        account. You repay in equal monthly
                                        instalments over 3 to 6 months.
                                    </p>
                                    <a
                                        href="#join"
                                        style={{
                                            alignSelf: 'flex-start',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '10px',
                                            height: '56px',
                                            padding: '0 28px',
                                            borderRadius: '999px',
                                            background: '#ffffff',
                                            color: '#17795a',
                                            fontSize: '16px',
                                            fontWeight: 800,
                                        }}
                                    >
                                        Join the business waitlist{' '}
                                        <span>→</span>
                                    </a>
                                </div>
                                <div
                                    style={{
                                        flex: '1 1 380px',
                                        minWidth: 0,
                                        maxWidth: '460px',
                                        margin: '0 auto',
                                        animation: 'rzb-up .7s ease .15s both',
                                    }}
                                >
                                    <RaiseCard />
                                </div>
                            </div>
                        </section>

                        <section
                            style={{
                                ...WRAP,
                                padding: `${SECTION_TOP} ${PAD_X} 0`,
                            }}
                        >
                            <span style={kicker('#17795a')}>WHO QUALIFIES</span>
                            <h2
                                style={{
                                    ...H2_BIG,
                                    margin: '14px 0 0',
                                    maxWidth: '820px',
                                }}
                            >
                                You can borrow if you sell RWF 30M+ a year, make
                                a profit and keep records we can check.
                            </h2>
                            <div
                                style={{
                                    marginTop: 'clamp(28px,4vw,48px)',
                                    display: 'grid',
                                    gridTemplateColumns: '1.6fr 1fr 1fr 1fr',
                                    gap: '12px',
                                    height: 'clamp(220px,30vw,380px)',
                                }}
                            >
                                {QUALIFY_PHOTOS.map(([file, alt, position]) => (
                                    <div key={file} style={photoBox()}>
                                        <img
                                            src={IMG + 'photos/' + file}
                                            alt={alt}
                                            loading="lazy"
                                            style={coverImg(position)}
                                        />
                                    </div>
                                ))}
                            </div>
                            <div
                                style={{
                                    marginTop: 'clamp(32px,4.5vw,56px)',
                                    display: 'grid',
                                    gridTemplateColumns:
                                        'repeat(auto-fit,minmax(240px,1fr))',
                                    gap: '16px',
                                }}
                            >
                                {QUALIFY_CARDS.map(([mark, title, body]) => (
                                    <div
                                        key={title}
                                        style={{
                                            background: '#f2faf6',
                                            borderRadius: '24px',
                                            padding: '26px',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '10px',
                                        }}
                                    >
                                        <span
                                            style={{
                                                fontSize: '30px',
                                                fontWeight: 900,
                                                letterSpacing: '-.04em',
                                                color: '#17795a',
                                            }}
                                        >
                                            {mark}
                                        </span>
                                        <h3
                                            style={{
                                                margin: 0,
                                                fontSize: '20px',
                                                fontWeight: 800,
                                                letterSpacing: '-.025em',
                                            }}
                                        >
                                            {title}
                                        </h3>
                                        <p
                                            style={{
                                                margin: 0,
                                                fontSize: '15px',
                                                lineHeight: 1.6,
                                                color: '#3a465e',
                                            }}
                                        >
                                            {body}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <StepsSection
                            label="HOW IT WORKS"
                            labelColor="#17795a"
                            title="From your first form to money in your account."
                            photo="photos/tailor-w.jpg"
                            photoAlt="A designer fitting a client in her studio"
                            photoPosition="40% 40%"
                            steps={BIZ_STEPS}
                            stepColor="#1d9e75"
                        />

                        <section
                            style={{
                                ...WRAP,
                                margin: `${SECTION_TOP} auto 0`,
                                padding: `0 ${PAD_X}`,
                            }}
                        >
                            <div
                                style={{
                                    background: '#0c1830',
                                    color: '#ffffff',
                                    borderRadius: '28px',
                                    padding: 'clamp(28px,5vw,60px)',
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 'clamp(28px,5vw,64px)',
                                }}
                            >
                                <div
                                    style={{
                                        flex: '1 1 340px',
                                        minWidth: 0,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '16px',
                                    }}
                                >
                                    <span style={kicker('#6fd7b1')}>
                                        WHAT IT COSTS
                                    </span>
                                    <h2
                                        style={{
                                            margin: 0,
                                            fontSize: 'clamp(30px,4vw,52px)',
                                            lineHeight: 0.98,
                                            fontWeight: 900,
                                            letterSpacing: '-.05em',
                                            textWrap: 'balance',
                                        }}
                                    >
                                        13–16% of the amount for the whole term,
                                        plus 2% when you are funded. Nothing
                                        else.
                                    </h2>
                                    <p
                                        style={{
                                            margin: 0,
                                            fontSize: '15.5px',
                                            lineHeight: 1.65,
                                            color: '#b9c2d6',
                                            textWrap: 'pretty',
                                        }}
                                    >
                                        Your rate comes from one published
                                        table, set by your rating and how long
                                        you borrow. It is charged once for the
                                        whole term, never per year, and it never
                                        grows. The 2% fee is taken only if your
                                        raise fills. Stronger records pay less.
                                    </p>
                                </div>
                                <div
                                    style={{
                                        flex: '1 1 380px',
                                        minWidth: 0,
                                        background: 'rgba(255,255,255,.06)',
                                        border: '1px solid rgba(255,255,255,.12)',
                                        borderRadius: '22px',
                                        padding: '22px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '10px',
                                    }}
                                >
                                    <span
                                        style={{
                                            fontSize: '11px',
                                            fontWeight: 700,
                                            letterSpacing: '.08em',
                                            color: '#8894a8',
                                        }}
                                    >
                                        EXAMPLE · RWF 24M OVER 6 MONTHS, RATED
                                        STRONG
                                    </span>
                                    {(
                                        [
                                            ['You raise', 'RWF 24,000,000'],
                                            [
                                                'Platform fee (2%, once)',
                                                '− RWF 480,000',
                                            ],
                                            ['You receive', 'RWF 23,520,000'],
                                            [
                                                'Rate for the whole term (14.5%)',
                                                'RWF 3,480,000',
                                            ],
                                        ] as const
                                    ).map(([name, value]) => (
                                        <div
                                            key={name}
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                fontSize: '15px',
                                                gap: '12px',
                                                color: '#dfe4ef',
                                            }}
                                        >
                                            <span>{name}</span>
                                            <span
                                                style={{
                                                    fontWeight: 700,
                                                    whiteSpace: 'nowrap',
                                                }}
                                            >
                                                {value}
                                            </span>
                                        </div>
                                    ))}
                                    <div
                                        style={{
                                            height: '1px',
                                            background: 'rgba(255,255,255,.14)',
                                            margin: '6px 0',
                                        }}
                                    />
                                    <div
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'baseline',
                                            flexWrap: 'wrap',
                                            gap: '4px 12px',
                                        }}
                                    >
                                        <span
                                            style={{
                                                fontSize: '15px',
                                                fontWeight: 700,
                                            }}
                                        >
                                            Monthly repayment
                                        </span>
                                        <span
                                            style={{
                                                fontSize: '28px',
                                                fontWeight: 900,
                                                letterSpacing: '-.04em',
                                                color: '#6fd7b1',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            RWF 4,580,000
                                        </span>
                                    </div>
                                    <span
                                        style={{
                                            fontSize: '12.5px',
                                            color: '#8894a8',
                                        }}
                                    >
                                        Six equal instalments. The total is
                                        fixed the day you accept.
                                    </span>
                                </div>
                            </div>
                        </section>

                        <section
                            style={{
                                ...WRAP,
                                padding: `${SECTION_TOP} ${PAD_X} 0`,
                                display: 'grid',
                                gridTemplateColumns:
                                    'repeat(auto-fit,minmax(320px,1fr))',
                                gap: '16px',
                            }}
                        >
                            {(
                                [
                                    [
                                        'grow-cafe.jpg',
                                        'A café owner serving a customer',
                                        '35% 40%',
                                        'BORROW AGAIN',
                                        'Repay on time and your next loan can be 1.5 times bigger.',
                                        'Pay every instalment on time and you can open your next raise in your final month. The new money arrives as soon as the current loan is repaid. Every loan you repay goes on a record investors can see.',
                                    ],
                                    [
                                        'laptop-w.jpg',
                                        'Two business owners reviewing their numbers on a laptop',
                                        '50% 35%',
                                        'ROZINE ACADEMY',
                                        'Each month the app shows what to fix next, from your own checked numbers.',
                                        "Rozine Academy turns the accountant's findings into a short list of fixes, with lessons for each. Stronger books mean bigger loans, and businesses that keep growing can move on to the Rwanda Stock Exchange's Investment Clinic.",
                                    ],
                                ] as const
                            ).map(
                                ([file, alt, position, label, title, body]) => (
                                    <div
                                        key={label}
                                        style={{
                                            background: '#f2faf6',
                                            borderRadius: '24px',
                                            padding: 'clamp(24px,3vw,34px)',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '12px',
                                        }}
                                    >
                                        <div
                                            style={{
                                                position: 'relative',
                                                margin: 'calc(-1 * clamp(24px,3vw,34px)) calc(-1 * clamp(24px,3vw,34px)) 8px',
                                                height: 'clamp(180px,18vw,240px)',
                                                overflow: 'hidden',
                                                borderRadius: '24px 24px 0 0',
                                                background: '#e7ecf4',
                                            }}
                                        >
                                            <img
                                                src={IMG + 'photos/' + file}
                                                alt={alt}
                                                loading="lazy"
                                                style={coverImg(position)}
                                            />
                                        </div>
                                        <span style={kicker('#17795a')}>
                                            {label}
                                        </span>
                                        <h3
                                            style={{
                                                margin: 0,
                                                fontSize:
                                                    'clamp(24px,2.6vw,32px)',
                                                lineHeight: 1.05,
                                                fontWeight: 900,
                                                letterSpacing: '-.04em',
                                            }}
                                        >
                                            {title}
                                        </h3>
                                        <p
                                            style={{
                                                margin: 0,
                                                fontSize: '15px',
                                                lineHeight: 1.65,
                                                color: '#3a465e',
                                                textWrap: 'pretty',
                                            }}
                                        >
                                            {body}
                                        </p>
                                    </div>
                                ),
                            )}
                        </section>

                        <section
                            style={{
                                ...WRAP,
                                padding: `${SECTION_TOP} ${PAD_X} 0`,
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: 'clamp(28px,5vw,72px)',
                            }}
                        >
                            <div style={{ flex: '1 1 300px', minWidth: 0 }}>
                                <h2
                                    style={{
                                        margin: 0,
                                        fontSize: 'clamp(34px,4.6vw,60px)',
                                        lineHeight: 0.96,
                                        fontWeight: 900,
                                        letterSpacing: '-.05em',
                                    }}
                                >
                                    Questions business owners ask.
                                </h2>
                                <div
                                    style={photoBox({
                                        marginTop: '28px',
                                        aspectRatio: '4/5',
                                        maxHeight: '520px',
                                    })}
                                >
                                    <img
                                        src={IMG + 'photos/faq-baker.jpg'}
                                        alt="A smiling baker at his counter"
                                        loading="lazy"
                                        style={coverImg('62% 40%')}
                                    />
                                    <div
                                        style={{
                                            position: 'absolute',
                                            left: '14px',
                                            right: '14px',
                                            bottom: '14px',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '8px',
                                        }}
                                    >
                                        <span
                                            style={{
                                                alignSelf: 'flex-start',
                                                maxWidth: '80%',
                                                background: '#ffffff',
                                                color: '#0c1830',
                                                fontSize: '14px',
                                                fontWeight: 700,
                                                padding: '10px 14px',
                                                borderRadius:
                                                    '16px 16px 16px 4px',
                                                boxShadow:
                                                    '0 12px 28px -14px rgba(12,24,48,.55)',
                                            }}
                                        >
                                            Can I borrow again?
                                        </span>
                                        <span
                                            style={{
                                                alignSelf: 'flex-end',
                                                maxWidth: '85%',
                                                background: '#1d9e75',
                                                color: '#ffffff',
                                                fontSize: '14px',
                                                fontWeight: 700,
                                                padding: '10px 14px',
                                                borderRadius:
                                                    '16px 16px 4px 16px',
                                                boxShadow:
                                                    '0 12px 28px -14px rgba(12,24,48,.55)',
                                            }}
                                        >
                                            Yes. Up to 1.5× your current loan.
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div
                                style={{
                                    flex: '1.4 1 480px',
                                    minWidth: 0,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '10px',
                                }}
                            >
                                <FaqList
                                    faqs={BIZ_FAQS}
                                    open={bizFaq}
                                    onToggle={setBizFaq}
                                    openBg="#e7f4ee"
                                    signColor="#17795a"
                                    answerWidth="640px"
                                />
                            </div>
                        </section>
                    </>
                )}

                {page === 'how' && (
                    <>
                        <section
                            style={{
                                position: 'relative',
                                overflow: 'hidden',
                                background: '#0c1830',
                                color: '#ffffff',
                            }}
                        >
                            <div
                                aria-hidden="true"
                                style={{
                                    position: 'absolute',
                                    top: '-40%',
                                    left: '40%',
                                    width: 'min(900px,90vw)',
                                    aspectRatio: '1',
                                    borderRadius: '50%',
                                    background:
                                        'radial-gradient(circle, rgba(30,58,255,.55) 0%, rgba(30,58,255,0) 62%)',
                                }}
                            />
                            <div
                                style={{
                                    position: 'relative',
                                    ...WRAP,
                                    padding: `clamp(40px,7vw,96px) ${PAD_X} clamp(56px,8vw,104px)`,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '24px',
                                    animation: 'rzb-up .7s ease both',
                                }}
                            >
                                <span
                                    style={HERO_BADGE(
                                        'rgba(255,255,255,.1)',
                                        'rgba(255,255,255,.2)',
                                    )}
                                >
                                    How Rozine protects your money
                                </span>
                                <h1
                                    style={{
                                        ...H1,
                                        maxWidth: '980px',
                                        fontSize: 'clamp(44px,7vw,96px)',
                                    }}
                                >
                                    Your money is held in a separate bank
                                    account, never in Rozine's.
                                </h1>
                                <p
                                    style={{
                                        margin: 0,
                                        maxWidth: '620px',
                                        fontSize: 'clamp(17px,1.5vw,20px)',
                                        lineHeight: 1.55,
                                        color: '#b9c2d6',
                                        textWrap: 'pretty',
                                    }}
                                >
                                    Below: where your money goes, who checks
                                    each business, how a raise fills, what you
                                    pay and what happens if a business pays
                                    late.
                                </p>
                            </div>
                        </section>

                        <section
                            style={{
                                ...WRAP,
                                padding: `clamp(40px,6vw,72px) ${PAD_X} 0`,
                            }}
                        >
                            <div
                                style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    justifyContent: 'space-between',
                                    alignItems: 'flex-end',
                                    gap: '12px 32px',
                                }}
                            >
                                <div
                                    style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '10px',
                                        maxWidth: '640px',
                                    }}
                                >
                                    <span style={kicker('#1e3aff')}>
                                        WHERE YOUR MONEY GOES
                                    </span>
                                    <h2
                                        style={{
                                            margin: 0,
                                            fontSize: 'clamp(28px,3.6vw,46px)',
                                            lineHeight: 1,
                                            fontWeight: 900,
                                            letterSpacing: '-.045em',
                                            textWrap: 'balance',
                                        }}
                                    >
                                        Businesses use it to buy things that
                                        earn them more.
                                    </h2>
                                </div>
                                <p
                                    style={{
                                        margin: 0,
                                        maxWidth: '380px',
                                        fontSize: '15.5px',
                                        lineHeight: 1.6,
                                        color: '#69748a',
                                        textWrap: 'pretty',
                                    }}
                                >
                                    Stock, equipment, vehicles, big orders. Each
                                    business repays you from what those earn, in
                                    equal monthly instalments.
                                </p>
                            </div>
                            <div
                                style={{
                                    marginTop: 'clamp(22px,3vw,34px)',
                                    overflow: 'hidden',
                                    borderRadius: '22px',
                                    maskImage:
                                        'linear-gradient(to right, transparent, #000 4%, #000 96%, transparent)',
                                    WebkitMaskImage:
                                        'linear-gradient(to right, transparent, #000 4%, #000 96%, transparent)',
                                }}
                            >
                                <div
                                    className="rz-roll"
                                    style={{
                                        display: 'flex',
                                        gap: '12px',
                                        width: 'max-content',
                                        animation:
                                            'rzb-roll 80s linear infinite',
                                    }}
                                >
                                    {[...MONEY_TILES, ...MONEY_TILES].map(
                                        ([file, caption, position], index) => {
                                            const copy =
                                                index >= MONEY_TILES.length;

                                            return (
                                                <figure
                                                    key={index}
                                                    aria-hidden={
                                                        copy || undefined
                                                    }
                                                    style={{
                                                        position: 'relative',
                                                        flex: '0 0 auto',
                                                        width: 'clamp(210px,22vw,270px)',
                                                        margin: 0,
                                                        aspectRatio: '3/4',
                                                        borderRadius: '22px',
                                                        overflow: 'hidden',
                                                        background: '#e7ecf4',
                                                    }}
                                                >
                                                    <img
                                                        src={
                                                            IMG +
                                                            'photos/' +
                                                            file
                                                        }
                                                        alt={
                                                            copy ? '' : caption
                                                        }
                                                        loading="lazy"
                                                        style={coverImg(
                                                            position,
                                                        )}
                                                    />
                                                    <figcaption
                                                        style={{
                                                            position:
                                                                'absolute',
                                                            left: '12px',
                                                            bottom: '12px',
                                                            maxWidth:
                                                                'calc(100% - 24px)',
                                                            background:
                                                                'rgba(255,255,255,.94)',
                                                            color: '#0c1830',
                                                            fontSize: '13px',
                                                            fontWeight: 800,
                                                            padding: '7px 12px',
                                                            borderRadius:
                                                                '999px',
                                                            whiteSpace:
                                                                'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow:
                                                                'ellipsis',
                                                        }}
                                                    >
                                                        {caption}
                                                    </figcaption>
                                                </figure>
                                            );
                                        },
                                    )}
                                </div>
                            </div>
                        </section>

                        <StepsSection
                            label="YOUR MONEY, STEP BY STEP"
                            labelColor="#1e3aff"
                            title="Six steps, each one shown in the app."
                            photo="photos/m-bar.jpg"
                            photoAlt="A bar owner leaning on her counter"
                            photoPosition="30% 50%"
                            steps={JOURNEY}
                            stepColor="#1e3aff"
                        />

                        <section
                            style={{
                                ...WRAP,
                                padding: `${SECTION_TOP} ${PAD_X} 0`,
                            }}
                        >
                            <span style={kicker('#1e3aff')}>
                                HOW A RAISE FILLS
                            </span>
                            <h2
                                style={{
                                    ...H2_BIG,
                                    margin: '14px 0 0',
                                    maxWidth: '820px',
                                    fontSize: 'clamp(34px,5vw,62px)',
                                }}
                            >
                                20% of every raise is kept for 12 hours for
                                people who choose by hand.
                            </h2>
                            <div
                                style={{
                                    marginTop: 'clamp(28px,4vw,44px)',
                                    display: 'grid',
                                    gridTemplateColumns:
                                        'repeat(auto-fit,minmax(220px,1fr))',
                                    gap: '1px',
                                    background: '#dbe2ee',
                                    border: '1px solid #dbe2ee',
                                    borderRadius: '22px',
                                    overflow: 'hidden',
                                }}
                            >
                                {RAISE_FILLS.map(([when, text, color]) => (
                                    <div
                                        key={when}
                                        style={{
                                            background: '#ffffff',
                                            padding: '22px',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '8px',
                                        }}
                                    >
                                        <span
                                            style={{
                                                fontSize: '22px',
                                                fontWeight: 900,
                                                letterSpacing: '-.03em',
                                                color,
                                            }}
                                        >
                                            {when}
                                        </span>
                                        <span
                                            style={{
                                                fontSize: '14.5px',
                                                lineHeight: 1.55,
                                                color: '#3a465e',
                                            }}
                                        >
                                            {text}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section
                            style={{
                                ...WRAP,
                                padding: `${SECTION_TOP} ${PAD_X} 0`,
                            }}
                        >
                            <span style={kicker('#1e3aff')}>RATINGS</span>
                            <h2
                                style={{
                                    ...H2_BIG,
                                    margin: '14px 0 0',
                                    maxWidth: '820px',
                                    fontSize: 'clamp(34px,5vw,62px)',
                                }}
                            >
                                Every business is rated Strong, Stable or
                                Distressed, by a published formula.
                            </h2>
                            <p
                                style={{
                                    margin: '18px 0 0',
                                    maxWidth: '640px',
                                    fontSize: '16px',
                                    lineHeight: 1.65,
                                    color: '#69748a',
                                    textWrap: 'pretty',
                                }}
                            >
                                The rating comes from facts the accountant has
                                checked: how long the business has traded, how
                                profitable and how steady it has been, and how
                                big it is. The rating and the term set the rate,
                                and longer terms pay more.
                            </p>
                            <div
                                style={{
                                    marginTop: 'clamp(28px,4vw,44px)',
                                    display: 'grid',
                                    gridTemplateColumns:
                                        'repeat(auto-fit,minmax(240px,1fr))',
                                    gap: '14px',
                                }}
                            >
                                {RATING_CARDS.map(
                                    ([name, tint, color, body]) => (
                                        <div
                                            key={name}
                                            style={{
                                                borderRadius: '22px',
                                                padding: '24px',
                                                background: tint,
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '8px',
                                            }}
                                        >
                                            <span
                                                style={{
                                                    alignSelf: 'flex-start',
                                                    fontSize: '12px',
                                                    fontWeight: 800,
                                                    letterSpacing: '.06em',
                                                    padding: '5px 11px',
                                                    borderRadius: '999px',
                                                    background: color,
                                                    color: '#ffffff',
                                                }}
                                            >
                                                {name}
                                            </span>
                                            <p
                                                style={{
                                                    margin: 0,
                                                    fontSize: '15px',
                                                    lineHeight: 1.6,
                                                    color: '#0c1830',
                                                }}
                                            >
                                                {body}
                                            </p>
                                        </div>
                                    ),
                                )}
                            </div>
                        </section>

                        <section
                            style={{
                                ...WRAP,
                                margin: `${SECTION_TOP} auto 0`,
                                padding: `0 ${PAD_X}`,
                            }}
                        >
                            <div
                                style={{
                                    background: '#0c1830',
                                    color: '#ffffff',
                                    borderRadius: '28px',
                                    padding: 'clamp(28px,5vw,60px)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 'clamp(24px,3vw,36px)',
                                }}
                            >
                                <div
                                    style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '14px',
                                        maxWidth: '720px',
                                    }}
                                >
                                    <span style={kicker('#8ea0ff')}>
                                        IF A BUSINESS PAYS LATE
                                    </span>
                                    <h2
                                        style={{
                                            margin: 0,
                                            fontSize: 'clamp(30px,4vw,52px)',
                                            lineHeight: 0.98,
                                            fontWeight: 900,
                                            letterSpacing: '-.05em',
                                            textWrap: 'balance',
                                        }}
                                    >
                                        If a business pays late, the penalties
                                        are paid to you.
                                    </h2>
                                </div>
                                <div
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns:
                                            'repeat(auto-fit,minmax(200px,1fr))',
                                        gap: '1px',
                                        background: 'rgba(255,255,255,.12)',
                                        borderRadius: '18px',
                                        overflow: 'hidden',
                                    }}
                                >
                                    {LATE_DAYS.map(([day, text, color]) => (
                                        <div
                                            key={day}
                                            style={{
                                                background: '#0c1830',
                                                padding: '22px',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '8px',
                                            }}
                                        >
                                            <span
                                                style={{
                                                    fontSize: '24px',
                                                    fontWeight: 900,
                                                    letterSpacing: '-.03em',
                                                    color,
                                                }}
                                            >
                                                {day}
                                            </span>
                                            <span
                                                style={{
                                                    fontSize: '14.5px',
                                                    lineHeight: 1.55,
                                                    color: '#b9c2d6',
                                                }}
                                            >
                                                {text}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                                <p
                                    style={{
                                        margin: 0,
                                        maxWidth: '720px',
                                        fontSize: '14.5px',
                                        lineHeight: 1.6,
                                        color: '#8894a8',
                                        textWrap: 'pretty',
                                    }}
                                >
                                    Every penalty is paid to the investors in
                                    that note. There is no guarantee fund: if a
                                    business cannot pay and recovery falls
                                    short, you can lose money.
                                </p>
                            </div>
                        </section>

                        <section
                            style={{
                                ...WRAP,
                                padding: `${SECTION_TOP} ${PAD_X} 0`,
                                display: 'grid',
                                gridTemplateColumns:
                                    'repeat(auto-fit,minmax(320px,1fr))',
                                gap: '16px',
                            }}
                        >
                            <div
                                style={{
                                    border: '1px solid #dbe2ee',
                                    borderRadius: '24px',
                                    padding: 'clamp(24px,3vw,34px)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '14px',
                                }}
                            >
                                <span style={kicker('#1e3aff')}>
                                    WHAT YOU PAY
                                </span>
                                {FEES.map(([name, value], index) => (
                                    <div
                                        key={name}
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            gap: '12px',
                                            padding: '12px 0',
                                            borderBottom:
                                                index < FEES.length - 1
                                                    ? '1px solid #e7ecf4'
                                                    : undefined,
                                            fontSize: '15.5px',
                                        }}
                                    >
                                        <span>{name}</span>
                                        <span style={{ fontWeight: 800 }}>
                                            {value}
                                        </span>
                                    </div>
                                ))}
                                <p
                                    style={{
                                        margin: 0,
                                        fontSize: '14px',
                                        lineHeight: 1.6,
                                        color: '#69748a',
                                        textWrap: 'pretty',
                                    }}
                                >
                                    Rozine is paid by the businesses: a 2% fee
                                    when a raise is funded, and 2 percentage
                                    points of the rate they pay.
                                </p>
                            </div>
                            <div
                                style={{
                                    border: '1px solid #dbe2ee',
                                    borderRadius: '24px',
                                    padding: 'clamp(24px,3vw,34px)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '12px',
                                }}
                            >
                                <span style={kicker('#1e3aff')}>
                                    GETTING OUT EARLY
                                </span>
                                <h3
                                    style={{
                                        margin: 0,
                                        fontSize: 'clamp(22px,2.4vw,30px)',
                                        lineHeight: 1.08,
                                        fontWeight: 900,
                                        letterSpacing: '-.035em',
                                    }}
                                >
                                    You can sell to another investor before the
                                    term ends.
                                </h3>
                                <p
                                    style={{
                                        margin: 0,
                                        fontSize: '15px',
                                        lineHeight: 1.65,
                                        color: '#3a465e',
                                        textWrap: 'pretty',
                                    }}
                                >
                                    While the business is paying on time, list
                                    what you hold at your own price, up to what
                                    it still has to pay out. The money from a
                                    sale goes to your Sale proceeds wallet, to
                                    withdraw or move to your main wallet. A sale
                                    needs a buyer, so it isn't guaranteed.
                                </p>
                            </div>
                        </section>
                    </>
                )}

                {page === 'about' && (
                    <>
                        <section
                            style={{
                                position: 'relative',
                                overflow: 'hidden',
                                background: '#0c1830',
                                color: '#ffffff',
                            }}
                        >
                            <div
                                aria-hidden="true"
                                style={{
                                    position: 'absolute',
                                    top: '-40%',
                                    left: '40%',
                                    width: 'min(900px,90vw)',
                                    aspectRatio: '1',
                                    borderRadius: '50%',
                                    background:
                                        'radial-gradient(circle, rgba(30,58,255,.55) 0%, rgba(30,58,255,0) 62%)',
                                }}
                            />
                            <div
                                style={{
                                    ...WRAP,
                                    position: 'relative',
                                    padding: `clamp(40px,7vw,96px) ${PAD_X} clamp(56px,8vw,104px)`,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '24px',
                                    animation: 'rzb-up .7s ease both',
                                }}
                            >
                                <span
                                    style={HERO_BADGE(
                                        'rgba(255,255,255,.1)',
                                        'rgba(255,255,255,.2)',
                                    )}
                                >
                                    About Rozine
                                </span>
                                <h1
                                    style={{
                                        ...H1,
                                        maxWidth: '1000px',
                                        fontSize: 'clamp(40px,6.4vw,88px)',
                                        lineHeight: 0.94,
                                    }}
                                >
                                    Rozine is a Kigali company that lets people
                                    in Rwanda lend to Rwandan businesses.
                                </h1>
                                <p
                                    style={{
                                        margin: 0,
                                        maxWidth: '640px',
                                        fontSize: 'clamp(17px,1.5vw,20px)',
                                        lineHeight: 1.55,
                                        color: '#b9c2d6',
                                        textWrap: 'pretty',
                                    }}
                                >
                                    Rozine Technologies Ltd was founded in 2026
                                    by Robert Tumaini Ingabire and Erastus
                                    Cheruiyot Kirui. We make money from the
                                    businesses that borrow, not from the people
                                    who lend.
                                </p>
                            </div>
                        </section>

                        <section
                            style={{
                                ...WRAP,
                                padding: `clamp(56px,8vw,104px) ${PAD_X} 0`,
                            }}
                        >
                            <span style={kicker('#1e3aff')}>
                                WHAT WE ARE BUILDING
                            </span>
                            <h2
                                style={{
                                    ...H2_BIG,
                                    margin: '14px 0 0',
                                    maxWidth: '860px',
                                    fontSize: 'clamp(34px,5vw,62px)',
                                }}
                            >
                                Short loans first. A path to the stock exchange
                                for the businesses that earn it.
                            </h2>
                            <div
                                style={{
                                    marginTop: 'clamp(28px,4vw,48px)',
                                    display: 'grid',
                                    gridTemplateColumns:
                                        'repeat(auto-fit,minmax(260px,1fr))',
                                    gap: '16px',
                                }}
                            >
                                {ROADMAP.map(([label, title, body], index) => (
                                    <div
                                        key={label}
                                        style={{
                                            background:
                                                index === 0
                                                    ? '#1e3aff'
                                                    : '#f3f5ff',
                                            color:
                                                index === 0
                                                    ? '#ffffff'
                                                    : undefined,
                                            borderRadius: '24px',
                                            padding: '26px',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '10px',
                                            minHeight: '220px',
                                        }}
                                    >
                                        <span
                                            style={kicker(
                                                index === 0
                                                    ? '#c9d1ff'
                                                    : '#1e3aff',
                                            )}
                                        >
                                            {label}
                                        </span>
                                        <h3
                                            style={{
                                                margin: 'auto 0 0',
                                                fontSize: '22px',
                                                fontWeight: 800,
                                                letterSpacing: '-.03em',
                                            }}
                                        >
                                            {title}
                                        </h3>
                                        <p
                                            style={{
                                                margin: 0,
                                                fontSize: '15px',
                                                lineHeight: 1.6,
                                                color:
                                                    index === 0
                                                        ? '#dfe4ff'
                                                        : '#3a465e',
                                            }}
                                        >
                                            {body}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section
                            style={{
                                ...WRAP,
                                padding: `${SECTION_TOP} ${PAD_X} 0`,
                            }}
                        >
                            <span style={kicker('#1e3aff')}>
                                WHO RUNS ROZINE
                            </span>
                            <h2
                                style={{
                                    ...H2_BIG,
                                    margin: '14px 0 0',
                                    maxWidth: '860px',
                                    fontSize: 'clamp(34px,5vw,62px)',
                                }}
                            >
                                Four people from payments, banking systems and
                                accounting.
                            </h2>
                            <div
                                style={{
                                    marginTop: 'clamp(28px,4vw,48px)',
                                    display: 'grid',
                                    gridTemplateColumns:
                                        'repeat(auto-fit,minmax(260px,1fr))',
                                    gap: '16px',
                                }}
                            >
                                {TEAM.map(([initials, name, role, bio]) => (
                                    <div
                                        key={initials}
                                        style={{
                                            background: '#f3f5ff',
                                            borderRadius: '24px',
                                            padding: '26px',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '12px',
                                        }}
                                    >
                                        <span
                                            aria-hidden="true"
                                            style={{
                                                width: '52px',
                                                height: '52px',
                                                borderRadius: '16px',
                                                background: '#1428a4',
                                                color: '#ffffff',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '17px',
                                                fontWeight: 900,
                                                letterSpacing: '-.02em',
                                            }}
                                        >
                                            {initials}
                                        </span>
                                        <div
                                            style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '3px',
                                            }}
                                        >
                                            <h3
                                                style={{
                                                    margin: 0,
                                                    fontSize: '20px',
                                                    fontWeight: 800,
                                                    letterSpacing: '-.025em',
                                                }}
                                            >
                                                {name}
                                            </h3>
                                            <span
                                                style={{
                                                    fontSize: '13.5px',
                                                    fontWeight: 700,
                                                    color: '#1e3aff',
                                                }}
                                            >
                                                {role}
                                            </span>
                                        </div>
                                        <p
                                            style={{
                                                margin: 0,
                                                fontSize: '15px',
                                                lineHeight: 1.6,
                                                color: '#3a465e',
                                                textWrap: 'pretty',
                                            }}
                                        >
                                            {bio}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section
                            style={{
                                ...WRAP,
                                padding: `${SECTION_TOP} ${PAD_X} 0`,
                                display: 'grid',
                                gridTemplateColumns:
                                    'repeat(auto-fit,minmax(min(320px,100%),1fr))',
                                gap: '16px',
                            }}
                        >
                            {ABOUT_FACTS.map(([label, title, body]) => (
                                <div
                                    key={label}
                                    style={{
                                        border: '1px solid #dbe2ee',
                                        borderRadius: '24px',
                                        padding: 'clamp(24px,3vw,34px)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '12px',
                                    }}
                                >
                                    <span style={kicker('#1e3aff')}>
                                        {label}
                                    </span>
                                    <h3
                                        style={{
                                            margin: 0,
                                            fontSize: 'clamp(22px,2.4vw,30px)',
                                            lineHeight: 1.08,
                                            fontWeight: 900,
                                            letterSpacing: '-.035em',
                                        }}
                                    >
                                        {title}
                                    </h3>
                                    <p
                                        style={{
                                            margin: 0,
                                            fontSize: '15px',
                                            lineHeight: 1.65,
                                            color: '#3a465e',
                                            textWrap: 'pretty',
                                        }}
                                    >
                                        {body}
                                    </p>
                                </div>
                            ))}
                        </section>
                    </>
                )}

                {page === 'help' && (
                    <>
                        <section
                            style={{
                                position: 'relative',
                                overflow: 'hidden',
                                background: '#1428a4',
                                color: '#ffffff',
                            }}
                        >
                            <div
                                style={{
                                    position: 'relative',
                                    ...WRAP,
                                    padding: `clamp(40px,7vw,96px) ${PAD_X} clamp(48px,7vw,88px)`,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '22px',
                                    animation: 'rzb-up .7s ease both',
                                }}
                            >
                                <h1
                                    style={{
                                        ...H1,
                                        maxWidth: '900px',
                                        fontSize: 'clamp(44px,7vw,96px)',
                                    }}
                                >
                                    Questions investors and business owners ask.
                                </h1>
                                <p
                                    style={{
                                        margin: 0,
                                        maxWidth: '560px',
                                        fontSize: 'clamp(17px,1.5vw,20px)',
                                        lineHeight: 1.55,
                                        color: '#dfe4ff',
                                    }}
                                >
                                    Not answered here? Email&nbsp;
                                    <a
                                        href="mailto:info@rozine.rw"
                                        style={{
                                            color: '#ffffff',
                                            fontWeight: 700,
                                            textDecoration: 'underline',
                                        }}
                                    >
                                        info@rozine.rw
                                    </a>{' '}
                                    and a person replies.
                                </p>
                                <div
                                    role="tablist"
                                    aria-label="Help topics"
                                    style={{
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        gap: '8px',
                                    }}
                                >
                                    {HELP_TABS.map(([key, label]) => {
                                        const on = key === helpTab;

                                        return (
                                            <button
                                                key={key}
                                                type="button"
                                                role="tab"
                                                aria-selected={on}
                                                onClick={() => {
                                                    setHelpTab(key);
                                                    setHelpFaq(0);
                                                }}
                                                style={{
                                                    height: '42px',
                                                    padding: '0 18px',
                                                    borderRadius: '999px',
                                                    border: `1px solid ${on ? '#ffffff' : 'rgba(255,255,255,.35)'}`,
                                                    background: on
                                                        ? '#ffffff'
                                                        : 'transparent',
                                                    color: on
                                                        ? '#1428a4'
                                                        : '#ffffff',
                                                    fontSize: '14px',
                                                    fontWeight: 700,
                                                    cursor: 'pointer',
                                                }}
                                            >
                                                {label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </section>
                        <section
                            role="tabpanel"
                            style={{
                                maxWidth: '900px',
                                margin: '0 auto',
                                padding: `clamp(48px,7vw,88px) ${PAD_X} 0`,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '10px',
                            }}
                        >
                            <FaqList
                                faqs={
                                    HELP_TABS.find(
                                        ([key]) => key === helpTab,
                                    )![2]
                                }
                                open={helpFaq}
                                onToggle={setHelpFaq}
                                openBg="#f3f5ff"
                                signColor="#1e3aff"
                                answerWidth="680px"
                            />
                        </section>
                    </>
                )}

                <section
                    id="join"
                    style={{
                        marginTop: page === 'home' ? 0 : SECTION_TOP,
                        background: '#0c1830',
                        color: '#ffffff',
                        scrollMarginTop: '72px',
                    }}
                >
                    <div
                        style={{
                            ...WRAP,
                            padding: `clamp(56px,8vw,112px) ${PAD_X}`,
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: 'clamp(28px,5vw,72px)',
                            alignItems: 'center',
                        }}
                    >
                        <div
                            style={{
                                flex: '1.1 1 420px',
                                minWidth: 0,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '18px',
                            }}
                        >
                            <h2
                                style={{
                                    margin: 0,
                                    fontSize: 'clamp(40px,6.4vw,92px)',
                                    lineHeight: 0.92,
                                    fontWeight: 900,
                                    letterSpacing: '-.055em',
                                    textWrap: 'balance',
                                }}
                            >
                                {joinTitle}
                            </h2>
                            <p
                                style={{
                                    margin: 0,
                                    maxWidth: '480px',
                                    fontSize: '17px',
                                    lineHeight: 1.6,
                                    color: '#b9c2d6',
                                    textWrap: 'pretty',
                                }}
                            >
                                {joinSub}
                            </p>
                        </div>
                        <div
                            style={{
                                flex: '1 1 380px',
                                minWidth: 0,
                                background: '#ffffff',
                                color: '#0c1830',
                                borderRadius: '26px',
                                padding: 'clamp(20px,3vw,28px)',
                            }}
                        >
                            <Waitlist role={role} onRole={setRole} />
                        </div>
                    </div>
                    <div
                        style={{ borderTop: '1px solid rgba(255,255,255,.1)' }}
                    >
                        <div
                            style={{
                                ...WRAP,
                                padding: `26px ${PAD_X}`,
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '14px 28px',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                fontSize: '13px',
                                color: '#8894a8',
                            }}
                        >
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                }}
                            >
                                <img
                                    src={IMG + 'logo-lockup-white.png'}
                                    alt="Rozine"
                                    style={{ height: '16px', width: 'auto' }}
                                />
                                <span
                                    style={{
                                        width: '1px',
                                        height: '14px',
                                        background: 'rgba(255,255,255,.25)',
                                    }}
                                />
                                <span
                                    style={{
                                        fontSize: '12px',
                                        fontWeight: 600,
                                        letterSpacing: '.02em',
                                        color: 'rgba(255,255,255,.72)',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    Rozine Technologies Ltd · Kigali, Rwanda
                                </span>
                            </div>
                            <span style={{ fontSize: '12px', lineHeight: 1.5 }}>
                                Lending to businesses carries risk: you can lose
                                money, and returns are not guaranteed. Rozine is
                                testing this service in the Capital Market
                                Authority's Fintech Regulatory Sandbox, under
                                limits set by the CMA. Admission to the sandbox
                                is not a licence or an endorsement.
                            </span>
                            <nav
                                aria-label="Legal"
                                style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: '8px 18px',
                                }}
                            >
                                {LEGAL_LINKS.map(([label, href]) => (
                                    <a
                                        key={href}
                                        href={href}
                                        className="rz-tap"
                                        style={{
                                            color: '#ffffff',
                                            fontWeight: 600,
                                        }}
                                    >
                                        {label}
                                    </a>
                                ))}
                            </nav>
                            <a
                                href="mailto:info@rozine.rw"
                                className="rz-tap"
                                style={{ color: '#ffffff', fontWeight: 600 }}
                            >
                                info@rozine.rw
                            </a>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}

/** One of the two "Inside the app" cards: a screenshot with numbered pins and their notes. */
function AppCard({
    dark,
    label,
    title,
    alt,
    notes,
    children,
}: {
    dark: boolean;
    label: string;
    title: string;
    alt: string;
    notes: ReadonlyArray<[string, string]>;
    children: ReactNode;
}) {
    return (
        <div
            style={{
                background: dark ? '#0c1830' : '#f3f5ff',
                color: dark ? '#ffffff' : undefined,
                borderRadius: '28px',
                padding: 'clamp(22px,3vw,36px)',
                display: 'flex',
                flexDirection: 'column',
                gap: '22px',
            }}
        >
            <div
                style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
            >
                <span
                    style={{
                        fontSize: '12px',
                        fontWeight: 800,
                        letterSpacing: '.1em',
                        color: dark ? '#8ea0ff' : '#1e3aff',
                    }}
                >
                    {label}
                </span>
                <h3
                    style={{
                        margin: 0,
                        fontSize: 'clamp(24px,2.6vw,32px)',
                        lineHeight: 1.05,
                        fontWeight: 900,
                        letterSpacing: '-.04em',
                    }}
                >
                    {title}
                </h3>
            </div>
            <div
                role="img"
                aria-label={alt}
                style={{
                    position: 'relative',
                    width: '100%',
                    maxWidth: '320px',
                    margin: '0 auto',
                    background: '#ffffff',
                    borderRadius: '34px',
                    padding: '10px',
                    boxShadow: dark
                        ? '0 40px 70px -40px rgba(0,0,0,.7)'
                        : '0 40px 70px -40px rgba(12,24,48,.45), 0 0 0 1px #e3e8f1',
                }}
            >
                {children}
            </div>
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                }}
            >
                {notes.map(([noteTitle, body], index) => (
                    <PinNote
                        key={noteTitle}
                        n={index + 1}
                        title={noteTitle}
                        body={body}
                        dark={dark}
                    />
                ))}
            </div>
        </div>
    );
}
