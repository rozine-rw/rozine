import { useState } from 'react';
import { DeleteAccountRow } from '@/components/delete-user';
import {
    InvestorShell,
    SwitchedOffArea,
    SwitchedOffNotice,
    useSwitchedOff,
} from '@/components/investor/investor-shell';
import { NearbyAlertSettingsCard } from '@/components/investor/nearby-alerts';
import {
    Academy,
    AcademyCard,
    useAcademyProgress,
} from '@/components/investor/profile/academy';
import {
    HELP_GROUPS,
    HELP_UPDATED,
} from '@/components/investor/profile/help-answers';
import {
    AutomaticInvestingSettings,
    IdentityCard,
    LinkedAccounts,
    PendingContent,
    PersonalInformation,
    ProfileMenu,
    SecurityCenter,
    SignOut,
    Statements,
    SubHeading,
    SupportCard,
} from '@/components/investor/profile/profile-parts';
import { LegalDocumentBody } from '@/components/legal/legal-document-body';
import { HelpCenter } from '@/components/rozine/help-center';
import { SupportChat } from '@/components/rozine/support-chat';
import { useTranslation } from '@/hooks/use-translation';
import { useWide } from '@/lib/investor/use-wide';
import type { InvestorProfileProps } from '@/types/investor';

/**
 * Profile (MVP-INVESTOR-SCR-11, design L2726–2834) with the design's sub-pages (L3884–4140):
 * personal information, Rozine Plus, security center, linked accounts (wallet readiness),
 * statements (MVP-INVESTOR-SCR-10), help center (answers and the support chat), and the Terms, Privacy Notice and Disclaimers, read in place. A phone shows the menu and
 * opens each sub-page full screen; a wide screen keeps the menu beside the open sub-page, with
 * personal information as the resting one, as the design does. Automatic investing (BRS v4.1
 * INV-R04; Auto-Deploy, MVP-INVESTOR-SCR-09) is its own menu row and sub-page, for retail and
 * institutional investors alike. While staff keep it switched off in App Control (CMA sandbox) its
 * row is flagged "Off" and its sub-page shows greyed out, with nothing to change. The
 * Learning card under the menu opens the Investor Academy in place of the sub-page (L2219–2262).
 */
export default function InvestorProfile(props: InvestorProfileProps) {
    const { t } = useTranslation();
    const wide = useWide();
    const [supportRequest, setSupportRequest] = useState(0);
    /* The deck's Academy nudge links here with #academy, which opens the Academy. */
    const [academy, setAcademy] = useState(
        () => window.location.hash === '#academy',
    );
    const [progress, setProgress] = useAcademyProgress();
    const automationOff = useSwitchedOff('automatic_investing');
    const sub =
        props.section === 'overview'
            ? wide
                ? 'personal'
                : null
            : props.section;

    const menu = (
        <>
            <h1 className="text-2xl font-semibold text-rz-ink">
                {t('investor.profile.title')}
            </h1>
            <IdentityCard identity={props.identity} />
            <SupportCard help={props.links.help} />
            <ProfileMenu
                section={sub ?? props.section}
                kyc={props.identity.kyc}
                links={props.links}
            />
            <AcademyCard progress={progress} onOpen={() => setAcademy(true)} />
            <SignOut action={props.actions.logout} />
        </>
    );

    const learning = academy ? (
        <Academy
            progress={progress}
            onProgress={setProgress}
            onBack={wide ? null : () => setAcademy(false)}
        />
    ) : null;

    const page =
        sub === null ? null : (
            <>
                <SubHeading
                    title={t(
                        sub === 'plan'
                            ? 'investor.profile.plan_title'
                            : `investor.profile.item.${sub}`,
                    )}
                    back={wide ? null : props.links.overview}
                />
                {sub === 'personal' && (
                    <PersonalInformation
                        personal={props.personal}
                        kyc={props.identity.kyc}
                    />
                )}
                {sub === 'security' && (
                    <>
                        <SecurityCenter
                            security={props.security}
                            settings={props.links.security_settings}
                        />
                        <DeleteAccountRow />
                    </>
                )}
                {sub === 'plan' && <PendingContent kind={sub} />}
                {sub === 'alerts' && props.nearby !== null && (
                    <NearbyAlertSettingsCard nearby={props.nearby} />
                )}
                {props.legal_document !== null && (
                    <LegalDocumentBody
                        document={props.legal_document}
                        className="mt-2 rounded-2xl border border-rz-border bg-rz-surface p-5 [&_h1]:sr-only"
                        targets={{
                            terms: props.links.terms.url,
                            privacy: props.links.privacy.url,
                            disclaimers: props.links.disclaimers.url,
                        }}
                    />
                )}
                {sub === 'help' && (
                    <>
                        <HelpCenter
                            intro="investor.help.intro"
                            groups={HELP_GROUPS}
                            updated={HELP_UPDATED}
                            onMessage={() => setSupportRequest((n) => n + 1)}
                        />
                        <SupportChat
                            support={props.support}
                            openRequest={supportRequest}
                        />
                    </>
                )}
                {sub === 'linked' && props.linked !== null && (
                    <LinkedAccounts
                        linked={props.linked}
                        action={props.actions.link_account}
                    />
                )}
                {sub === 'statements' && props.statements !== null && (
                    <Statements statements={props.statements} />
                )}
                {sub === 'automation' && props.automation !== null && (
                    <>
                        {automationOff && (
                            <SwitchedOffNotice
                                feature="automatic_investing"
                                className="mt-4"
                            />
                        )}
                        <SwitchedOffArea off={automationOff}>
                            <AutomaticInvestingSettings
                                automation={props.automation}
                                action={props.actions.save_automation}
                                deals={props.links.deals}
                            />
                        </SwitchedOffArea>
                    </>
                )}
            </>
        );

    return (
        <InvestorShell
            title={t('investor.profile.title')}
            tab="profile"
            links={props.links}
            showTabBar={wide || (sub === null && !academy)}
        >
            {wide ? (
                <div className="flex h-full px-[30px] pt-3 pb-3.5">
                    <div className="flex min-h-0 flex-1 gap-4 px-5 py-4">
                        <div className="rz-scroll min-h-0 min-w-0 flex-1 overflow-y-auto rounded-2xl border border-rz-border bg-rz-surface px-[18px] pt-[18px] pb-6">
                            {menu}
                        </div>
                        <div className="rz-scroll min-h-0 min-w-0 flex-1 overflow-y-auto rounded-2xl border border-rz-border bg-rz-surface px-[22px] pt-5 pb-7">
                            {learning ?? page}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="px-5 pt-[calc(env(safe-area-inset-top)+14px)] pb-[calc(63px+env(safe-area-inset-bottom)+24px)]">
                    {learning ?? page ?? menu}
                </div>
            )}
        </InvestorShell>
    );
}
