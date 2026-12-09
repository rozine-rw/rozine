<?php

declare(strict_types=1);

namespace App\Domain\Identity;

/**
 * The in-app notices a Party receives (BRS v2.0 NTF-R01), each from one recorded event. A kind
 * names the facts it carries; the client words them from its catalogs, and the notice opens the
 * screen that already holds the record. A KYC received, a verification result, a role application received,
 * sent back with the items to change, approved or rejected (24 Nov 2026), a refunded raise, a sent withdrawal,
 * a confirmed purchase, an issued Holding, a Business's approved application, an application that closed because it can never be released (#820), its expired raise and its monthly reporting window, and an Audit
 * Partner's accreditation decision and job offers are also e-mailed, as is every staff or halt action on resale: a cancelled listing
 * and its reason, a reservation a halt released, and the reopening when the halt is lifted (SEC-R08, SEC-R09). Rozine's answer to a complaint and its
 * resolution are in-app only, as are a Business's visit-ready checklist notices (D−14, and D−11 for the
 * items still open). A broadcast from Rozine (#823) is in-app and e-mailed. A Business's notices belong to its entity Party.
 * Each automatic commitment (BRS v4.1 INV-R04) is an in-app notice beside the purchase confirmation the
 * checkout already mails, and a monthly budget top-up reminder is in-app and e-mailed.
 */
enum PartyNoticeKind: string
{
    case VerificationApproved = 'verification.approved';
    case VerificationRejected = 'verification.rejected';
    case VerificationSubmitted = 'verification.submitted';
    case RoleApplicationSubmitted = 'role.application_submitted';
    case RoleApplicationReturned = 'role.application_returned';
    case RoleApplicationApproved = 'role.application_approved';
    case RoleApplicationRejected = 'role.application_rejected';
    case DepositReceived = 'wallet.deposit_received';
    case DepositFailed = 'wallet.deposit_failed';
    case WithdrawalSent = 'wallet.withdrawal_sent';
    case PayoutReceived = 'wallet.payout_received';
    case UnitsBought = 'market.units_bought';
    case UnitsSold = 'market.units_sold';
    case ListingCancelled = 'market.listing_cancelled';
    case ReservationReleased = 'market.reservation_released';
    case ResaleReopened = 'market.resale_reopened';
    case WithdrawalReturned = 'wallet.withdrawal_returned';
    case RaiseRefunded = 'primary.refunded';
    case ReportPublished = 'primary.report_published';
    case FlashAuditRedFlag = 'primary.flash_audit_red_flag';
    case RaiseFunded = 'primary.raise_funded';
    case CommitmentConfirmed = 'primary.commitment_confirmed';
    case AutomaticCommitment = 'primary.automatic_commitment';
    case AutomaticStandby = 'primary.automatic_standby';
    case BudgetReminder = 'wallet.budget_reminder';
    case HoldingIssued = 'primary.holding_issued';
    case PasswordChanged = 'security.password_changed';
    case PayoutAccountLinked = 'security.payout_account_linked';
    case PayoutAccountUnlinked = 'security.payout_account_unlinked';
    case NewDevice = 'security.new_device';
    case BusinessDepositReceived = 'business.deposit_received';
    case BusinessApplicationApproved = 'business.application_approved';
    case BusinessApplicationClosed = 'business.application_closed';
    case BusinessRaiseExpired = 'business.raise_expired';
    case BusinessRaiseFunded = 'business.raise_funded';
    case BusinessRaiseCancelledMissedFinal = 'business.raise_cancelled_missed_final';
    case BusinessWaitlistJoined = 'business.waitlist_joined';
    case BusinessWaitlistRescheduled = 'business.waitlist_rescheduled';
    case BusinessWaitlistReleased = 'business.waitlist_released';
    case BusinessRaiseOpened = 'business.raise_opened';
    case BusinessRaiseRefreshDue = 'business.raise_refresh_due';
    case BusinessDisbursementSent = 'business.disbursement_sent';
    case BusinessRepaymentReceived = 'business.repayment_received';
    case BusinessWithdrawalSent = 'business.withdrawal_sent';
    case BusinessWithdrawalReturned = 'business.withdrawal_returned';
    case BusinessReportSealed = 'business.report_sealed';
    case BusinessReportReviewClosing = 'business.report_review_closing';
    case BusinessReportingWindowOpen = 'business.reporting_window_open';
    case BusinessReadinessStageChanged = 'business.readiness_stage_changed';
    case BusinessReadinessRequirementDue = 'business.readiness_requirement_due';
    case BusinessReadinessRequirementClosing = 'business.readiness_requirement_closing';
    case BusinessReadinessRequirementOverdue = 'business.readiness_requirement_overdue';
    case BusinessVisitReadyOpen = 'business.visit_ready_open';
    case BusinessVisitReadyReminder = 'business.visit_ready_reminder';
    case AuditorAccreditationApproved = 'auditor.accreditation_approved';
    case AuditorAccreditationRejected = 'auditor.accreditation_rejected';
    case AuditorJobOffered = 'auditor.job_offered';
    case AuditorAccreditationRenewalDue = 'auditor.accreditation_renewal_due';
    case AuditorReportReminder = 'auditor.report_reminder';
    case ComplaintAcknowledged = 'support.complaint_acknowledged';
    case ComplaintAnswered = 'support.complaint_answered';
    case ComplaintResolved = 'support.complaint_resolved';
    case Announcement = 'platform.announcement';

    public function mailed(): bool
    {
        return in_array($this, [self::VerificationApproved, self::VerificationRejected, self::VerificationSubmitted, self::RoleApplicationSubmitted,
            self::RoleApplicationReturned, self::RoleApplicationApproved, self::RoleApplicationRejected, self::RaiseRefunded, self::WithdrawalSent,
            self::BusinessApplicationApproved, self::BusinessApplicationClosed, self::BusinessRaiseExpired, self::AuditorAccreditationApproved, self::AuditorAccreditationRejected,
            self::AuditorJobOffered, self::NewDevice, self::ReportPublished, self::FlashAuditRedFlag, self::CommitmentConfirmed, self::HoldingIssued,
            self::BudgetReminder, self::BusinessReportingWindowOpen, self::ListingCancelled, self::ReservationReleased, self::ResaleReopened, self::Announcement], true);
    }

    /**
     * Who the automation reaches, by the participant the notice is written for: a Business's
     * entity, an Audit Partner, an Investor, or anyone with an account for security and support
     * notices.
     *
     * @return 'investor'|'business'|'auditor'|'everyone'
     */
    public function audience(): string
    {
        return match (strstr($this->value, '.', true)) {
            'business' => 'business',
            'auditor' => 'auditor',
            'security', 'support', 'platform' => 'everyone',
            default => 'investor',
        };
    }

    /**
     * The category Admin Messaging History files the notice under, after the design's message
     * categories.
     *
     * @return 'onboarding'|'wallet'|'fundraising'|'portfolio'|'reporting'|'security'|'underwriting'|'payments'|'audits'|'support'
     */
    public function category(): string
    {
        return match ($this) {
            self::VerificationApproved, self::VerificationRejected, self::VerificationSubmitted, self::RoleApplicationSubmitted,
            self::RoleApplicationReturned, self::RoleApplicationApproved, self::RoleApplicationRejected => 'onboarding',
            self::DepositReceived, self::DepositFailed, self::WithdrawalSent, self::WithdrawalReturned, self::PayoutReceived, self::BudgetReminder, self::BusinessDepositReceived, self::BusinessWithdrawalSent,
            self::BusinessWithdrawalReturned => 'wallet',
            self::RaiseRefunded, self::RaiseFunded, self::BusinessRaiseExpired, self::BusinessRaiseFunded, self::BusinessRaiseOpened, self::BusinessRaiseRefreshDue,
            self::BusinessRaiseCancelledMissedFinal, self::BusinessWaitlistJoined, self::BusinessWaitlistRescheduled, self::BusinessWaitlistReleased => 'fundraising',
            self::CommitmentConfirmed, self::AutomaticCommitment, self::AutomaticStandby, self::HoldingIssued, self::UnitsBought, self::UnitsSold, self::ListingCancelled, self::ReservationReleased,
            self::ResaleReopened => 'portfolio',
            self::ReportPublished, self::FlashAuditRedFlag, self::BusinessReportSealed, self::BusinessReportReviewClosing, self::BusinessReportingWindowOpen,
            self::BusinessReadinessStageChanged, self::BusinessReadinessRequirementDue, self::BusinessReadinessRequirementClosing, self::BusinessReadinessRequirementOverdue => 'reporting',
            self::BusinessVisitReadyOpen, self::BusinessVisitReadyReminder => 'reporting',
            self::PasswordChanged, self::PayoutAccountLinked, self::PayoutAccountUnlinked, self::NewDevice => 'security',
            self::BusinessApplicationApproved, self::BusinessApplicationClosed => 'underwriting',
            self::BusinessDisbursementSent, self::BusinessRepaymentReceived => 'payments',
            self::AuditorAccreditationApproved, self::AuditorAccreditationRejected, self::AuditorJobOffered,
            self::AuditorAccreditationRenewalDue, self::AuditorReportReminder => 'audits',
            self::ComplaintAcknowledged, self::ComplaintAnswered, self::ComplaintResolved, self::Announcement => 'support',
        };
    }
}
