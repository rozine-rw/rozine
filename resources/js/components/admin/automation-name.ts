import type { MessageCode } from '@/lib/i18n/types';
import type { MessageAutomation } from '@/types/admin';

/** Rules the design names differently from the notice the party reads (Admin.dc.html L4020–4050). */
const DESIGN_RULE_NAMES: Partial<
    Record<
        string,
        | 'admin.messaging.rule.funds_disbursed'
        | 'admin.messaging.rule.verification_approved'
        | 'admin.messaging.rule.raise_fully_funded'
    >
> = {
    'business.disbursement_sent': 'admin.messaging.rule.funds_disbursed',
    'verification.approved': 'admin.messaging.rule.verification_approved',
    'business.raise_funded': 'admin.messaging.rule.raise_fully_funded',
};

/** The name an automation reads under on Messaging and in the console search. */
export function automationName(kind: MessageAutomation['kind']): MessageCode {
    return DESIGN_RULE_NAMES[kind] ?? `investor.notices.${kind}.title`;
}
