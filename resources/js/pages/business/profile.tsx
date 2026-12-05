import { Link } from '@inertiajs/react';
import { useState } from 'react';
import { BusinessShell } from '@/components/business/business-shell';
import {
    PendingSection,
    SecurityCenter,
    TeamPermissions,
} from '@/components/business/profile/account-sections';
import { CompanyForm } from '@/components/business/profile/company-form';
import {
    CompanyRecords,
    CompanyRegistrationRecord,
} from '@/components/business/profile/company-records';
import {
    HELP_GROUPS,
    HELP_UPDATED,
} from '@/components/business/profile/help-answers';
import { LinkedAccounts } from '@/components/business/profile/linked-accounts';
import { MapVisibilityCard } from '@/components/business/profile/map-visibility';
import { ProfileMenu } from '@/components/business/profile/profile-menu';
import { DeleteAccountRow } from '@/components/delete-user';
import { LegalDocumentBody } from '@/components/legal/legal-document-body';
import { HelpCenter } from '@/components/rozine/help-center';
import { SupportChat } from '@/components/rozine/support-chat';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { BusinessProfileProps } from '@/types/business';

const COLUMN =
    'lg:min-h-0 lg:min-w-0 lg:flex-[0_0_calc(50%-8px)] lg:overflow-y-auto lg:rounded-2xl lg:border lg:border-rz-border lg:bg-rz-surface';

/**
 * Profile (MVP-BUSINESS-SCR-09, design L1460–1479 and L1718–1891), with the design's seven
 * sections. A phone shows the menu, then each section as its own page; a wide screen keeps the
 * menu beside the open section. Company details are editable only with a save action; otherwise
 * the record on file shows read-only. A section with nothing to read yet shows its empty state.
 */
export default function BusinessProfile({
    business,
    section,
    landing,
    company,
    registration,
    provinces,
    team,
    security,
    linked,
    legal,
    support,
    links,
    actions,
    map,
}: BusinessProfileProps) {
    const { t } = useTranslation();
    const [supportRequest, setSupportRequest] = useState(0);

    return (
        <BusinessShell
            title={t(`business.profile.section.${section}`)}
            tab="profile"
            links={links}
        >
            <div className="px-5 pt-[calc(env(safe-area-inset-top)+4px)] pb-[92px] lg:flex lg:h-full lg:gap-4 lg:px-5 lg:pt-4 lg:pb-5">
                <div
                    data-rzcol
                    className={cn(
                        COLUMN,
                        'rz-scroll lg:px-[18px] lg:pt-4 lg:pb-5',
                        !landing && 'max-lg:hidden',
                    )}
                >
                    <ProfileMenu
                        business={business}
                        section={section}
                        links={links}
                    />
                </div>
                <section
                    data-rzcol
                    tabIndex={0}
                    aria-labelledby="profile-section-title"
                    className={cn(
                        COLUMN,
                        'rz-scroll lg:px-5 lg:pt-[18px] lg:pb-6',
                        landing && 'max-lg:hidden',
                    )}
                >
                    <div className="flex items-center gap-3">
                        <Link
                            href={links.back}
                            aria-label={t('business.profile.back')}
                            className="flex size-[38px] items-center justify-center rounded-[10px] border border-rz-border bg-rz-surface text-lg text-rz-ink lg:hidden"
                        >
                            <span aria-hidden>←</span>
                        </Link>
                        <h1
                            id="profile-section-title"
                            className="text-xl font-semibold text-rz-ink"
                        >
                            {t(`business.profile.section.${section}`)}
                        </h1>
                    </div>
                    {section === 'company' && (
                        <>
                            {company !== null &&
                                actions.save_company !== null && (
                                    <CompanyForm
                                        company={company}
                                        provinces={provinces}
                                        action={actions.save_company}
                                    />
                                )}
                            {company !== null &&
                                company.certificate !== null && (
                                    <CompanyRecords
                                        company={company}
                                        certificate={company.certificate}
                                    />
                                )}
                            {registration !== null && (
                                <CompanyRegistrationRecord
                                    registration={registration}
                                />
                            )}
                            {map !== undefined && (
                                <MapVisibilityCard map={map} className="mt-5" />
                            )}
                        </>
                    )}
                    {section === 'security' && (
                        <>
                            <SecurityCenter
                                security={security}
                                settings={links.security_settings}
                            />
                            <DeleteAccountRow />
                        </>
                    )}
                    {section === 'permissions' && (
                        <TeamPermissions team={team} />
                    )}
                    {section === 'linked' &&
                        (linked === null ? (
                            <PendingSection kind="linked" />
                        ) : (
                            <LinkedAccounts
                                linked={linked}
                                support={links.sections.support}
                            />
                        ))}
                    {section === 'support' && (
                        <>
                            <HelpCenter
                                intro="business.help.intro"
                                groups={HELP_GROUPS}
                                updated={HELP_UPDATED}
                                onMessage={() =>
                                    setSupportRequest((n) => n + 1)
                                }
                            />
                            <SupportChat
                                support={support}
                                openRequest={supportRequest}
                            />
                        </>
                    )}
                    {legal !== null && (
                        <LegalDocumentBody
                            document={legal}
                            className="mt-4 rounded-2xl border border-rz-border bg-rz-surface p-5 [&_h1]:sr-only"
                            targets={{
                                terms: links.sections.terms?.url,
                                privacy: links.sections.privacy?.url,
                                disclaimers: links.sections.disclaimers?.url,
                            }}
                        />
                    )}
                </section>
            </div>
        </BusinessShell>
    );
}
