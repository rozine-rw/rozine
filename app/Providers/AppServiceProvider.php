<?php

declare(strict_types=1);

namespace App\Providers;

use App\Application\Auditor\Contracts\AuditAssignmentStore;
use App\Application\Auditor\Contracts\AuditCoverage;
use App\Application\Auditor\Contracts\AuditDispatchAlerts;
use App\Application\Auditor\Contracts\AuditEngagementStore;
use App\Application\Auditor\Contracts\AuditLedgerEvidence;
use App\Application\Auditor\Contracts\AuditLedgerExtractionQueue;
use App\Application\Auditor\Contracts\AuditLocationStore;
use App\Application\Auditor\Contracts\AuditorDirectoryStore;
use App\Application\Auditor\Contracts\AuditorEarningsStore;
use App\Application\Auditor\Contracts\AuditorFiledReportStore;
use App\Application\Auditor\Contracts\AuditorProfileStore;
use App\Application\Auditor\Contracts\AuditorPulse;
use App\Application\Auditor\Contracts\AuditReportCryptography;
use App\Application\Auditor\Contracts\AuditReportLifecycle;
use App\Application\Auditor\Contracts\AuditReportPublicationStore;
use App\Application\Auditor\Contracts\AuditReportRegisterStore;
use App\Application\Auditor\Contracts\AuditReportStore;
use App\Application\Auditor\Contracts\AuditSourceFactsStore;
use App\Application\Auditor\Contracts\AuditStepUp;
use App\Application\Auditor\Contracts\BusinessAuditActivity;
use App\Application\Auditor\Contracts\FlashAuditVisitStore;
use App\Application\Auditor\Contracts\MonthlyAuditBusinesses;
use App\Application\Auditor\Contracts\NoteAuditPartner;
use App\Application\Auditor\Contracts\PartnerPay;
use App\Application\Auditor\Contracts\PublishedApplicationReport;
use App\Application\Auditor\Contracts\PublishedMonthlyReports;
use App\Application\Business\Contracts\AcademyAttemptStore;
use App\Application\Business\Contracts\AcademyContent;
use App\Application\Business\Contracts\AcceptedApplicationStore;
use App\Application\Business\Contracts\ApplicationClosures;
use App\Application\Business\Contracts\AuditedRaises;
use App\Application\Business\Contracts\BusinessApplicationStore;
use App\Application\Business\Contracts\BusinessAuditWindows;
use App\Application\Business\Contracts\BusinessAuthorityStore;
use App\Application\Business\Contracts\BusinessCampaignStore;
use App\Application\Business\Contracts\BusinessConnections;
use App\Application\Business\Contracts\BusinessContacts;
use App\Application\Business\Contracts\BusinessCreditFactsStore;
use App\Application\Business\Contracts\BusinessDirectoryStore;
use App\Application\Business\Contracts\BusinessExposureStore;
use App\Application\Business\Contracts\BusinessMandatesInForce;
use App\Application\Business\Contracts\BusinessNoticeAudience;
use App\Application\Business\Contracts\BusinessPhotos;
use App\Application\Business\Contracts\BusinessProspectuses;
use App\Application\Business\Contracts\BusinessWaitlist;
use App\Application\Business\Contracts\CampaignClosureEvidence;
use App\Application\Business\Contracts\CampaignTitles;
use App\Application\Business\Contracts\EnteredBusinesses;
use App\Application\Business\Contracts\HeldVisitDocuments;
use App\Application\Business\Contracts\InvestorDealCatalogue;
use App\Application\Business\Contracts\MonthlySubmissionStore;
use App\Application\Business\Contracts\NoteInstalmentPayments;
use App\Application\Business\Contracts\NoteServicing;
use App\Application\Business\Contracts\PrimaryCampaignSource;
use App\Application\Business\Contracts\PublishedCampaignEvidence;
use App\Application\Business\Contracts\ReadinessRequirementStore;
use App\Application\Business\Contracts\RepeatRaiseHistory;
use App\Application\Business\Contracts\ScheduledRaises;
use App\Application\Business\Contracts\ServicingPayouts;
use App\Application\Business\Contracts\ServicingRecord;
use App\Application\Business\Contracts\ServicingStatements;
use App\Application\Business\Contracts\StaffApplicationQueue;
use App\Application\Business\Contracts\UpcomingInstalments;
use App\Application\Business\Contracts\VisitReadyTicks;
use App\Application\Disbursement\Contracts\DisbursedCampaigns;
use App\Application\Disbursement\Contracts\DisbursementClosingEvidence;
use App\Application\Disbursement\Contracts\DisbursementFeeFacts;
use App\Application\Disbursement\Contracts\DisbursementPayoutLedger;
use App\Application\Disbursement\Contracts\DisbursementStore;
use App\Application\Disbursement\Contracts\FundedCampaigns;
use App\Application\Disbursement\Contracts\PayoutDestinations;
use App\Application\Disbursement\Contracts\PayoutProvider;
use App\Application\Disbursement\Contracts\PlatformFeeLedger;
use App\Application\Disbursement\Contracts\SimulatedRaiseFunding;
use App\Application\Disbursement\Contracts\SyntheticDisbursementFixtures;
use App\Application\Disbursement\Contracts\SyntheticPayoutScripts;
use App\Application\Disbursement\SyntheticDisbursementGuard;
use App\Application\Environment\Contracts\DemoFixtureStore;
use App\Application\Environment\Contracts\StagingMailTesterStore;
use App\Application\Environment\EnvironmentIsolation;
use App\Application\Environment\UatMoneySimulation;
use App\Application\Evidence\Contracts\StatementExtractionQueue;
use App\Application\Evidence\Contracts\StatementReviews;
use App\Application\Evidence\Contracts\StatementStore;
use App\Application\Evidence\Contracts\StatementTextExtractor;
use App\Application\Identity\Contracts\AccountClosures;
use App\Application\Identity\Contracts\AccountDevices;
use App\Application\Identity\Contracts\AccountFreezes;
use App\Application\Identity\Contracts\AccountPulse;
use App\Application\Identity\Contracts\AccountRecoveries;
use App\Application\Identity\Contracts\Authenticator;
use App\Application\Identity\Contracts\ComplaintAlerts;
use App\Application\Identity\Contracts\Complaints;
use App\Application\Identity\Contracts\ConsentCatalog;
use App\Application\Identity\Contracts\IdentityAccessStore;
use App\Application\Identity\Contracts\IdentityRepository;
use App\Application\Identity\Contracts\InstitutionalInvestors;
use App\Application\Identity\Contracts\InstitutionDirectoryStore;
use App\Application\Identity\Contracts\InvestorDirectoryStore;
use App\Application\Identity\Contracts\InvestorVerificationReviewStore;
use App\Application\Identity\Contracts\InvestorVerificationStore;
use App\Application\Identity\Contracts\LegalConsents;
use App\Application\Identity\Contracts\LegalDocumentLibrary;
use App\Application\Identity\Contracts\LegalTextVersions;
use App\Application\Identity\Contracts\OnboardingFacts;
use App\Application\Identity\Contracts\PartyNotices;
use App\Application\Identity\Contracts\PersonalDataRequests;
use App\Application\Identity\Contracts\RoleAccessRequests;
use App\Application\Identity\Contracts\RoleApplicationStore;
use App\Application\Identity\Contracts\ScreeningCases;
use App\Application\Identity\Contracts\ScreeningLists;
use App\Application\Identity\Contracts\StaffDirectoryStore;
use App\Application\Identity\Contracts\UserDirectoryStore;
use App\Application\Identity\LegalTextLibrary;
use App\Application\Identity\RecognizeSignInDevice;
use App\Application\Map\Contracts\BusinessSites;
use App\Application\Map\Contracts\MapUsage;
use App\Application\Map\Contracts\NearbyAlertRecords;
use App\Application\Operations\Contracts\AccountHolds;
use App\Application\Operations\Contracts\ActivityTrailStore;
use App\Application\Operations\Contracts\AuthoritativeClearingStatements;
use App\Application\Operations\Contracts\Broadcasts;
use App\Application\Operations\Contracts\CanonicalJson;
use App\Application\Operations\Contracts\ChangeFeed;
use App\Application\Operations\Contracts\CmaAlerts;
use App\Application\Operations\Contracts\ConsoleRecords;
use App\Application\Operations\Contracts\ExceptionActions;
use App\Application\Operations\Contracts\HolderRegisterStore;
use App\Application\Operations\Contracts\LedgerCorrections;
use App\Application\Operations\Contracts\LedgerJournal;
use App\Application\Operations\Contracts\MarketBalanceAlerts;
use App\Application\Operations\Contracts\MarketBalanceStore;
use App\Application\Operations\Contracts\OperationJournal;
use App\Application\Operations\Contracts\OperationRecords;
use App\Application\Operations\Contracts\OperationsDashboardStore;
use App\Application\Operations\Contracts\OverdueAudits;
use App\Application\Operations\Contracts\Par30Alerts;
use App\Application\Operations\Contracts\PlatformFeatures;
use App\Application\Operations\Contracts\PlatformPauses;
use App\Application\Operations\Contracts\PolicyChangeAlerts;
use App\Application\Operations\Contracts\PolicyChangeStore;
use App\Application\Operations\Contracts\PolicySettings;
use App\Application\Operations\Contracts\RaiseFlowRecords;
use App\Application\Operations\Contracts\ReconciliationStore;
use App\Application\Operations\Contracts\ReconciliationVarianceAlerts;
use App\Application\Operations\Contracts\ReconciliationVariances;
use App\Application\Operations\Contracts\SandboxLimits;
use App\Application\Operations\Contracts\SandboxMeasureStore;
use App\Application\Operations\Contracts\StaffServicingStore;
use App\Application\Operations\Contracts\UnpaidFundedRaises;
use App\Application\Payments\ConfiguredPaymentProvider;
use App\Application\Payments\Contracts\PaymentProvider;
use App\Application\Payments\DeliberatePaymentFailures;
use App\Application\Perks\Contracts\InvestorPerks;
use App\Application\Perks\Contracts\PerkClaims;
use App\Application\Perks\Contracts\PerkRedemptions;
use App\Application\Primary\Contracts\AutomaticInvestingStore;
use App\Application\Primary\Contracts\BusinessHolders;
use App\Application\Primary\Contracts\CampaignCommitments;
use App\Application\Primary\Contracts\CampaignDisbursementProgress;
use App\Application\Primary\Contracts\CampaignFundingEvidence;
use App\Application\Primary\Contracts\CampaignReservationSummary;
use App\Application\Primary\Contracts\CartCheckouts;
use App\Application\Primary\Contracts\CartSettlementAlerts;
use App\Application\Primary\Contracts\FundedPurchaseChanges;
use App\Application\Primary\Contracts\HeldNoteCapital;
use App\Application\Primary\Contracts\HoldingPayouts;
use App\Application\Primary\Contracts\HoldingSource;
use App\Application\Primary\Contracts\InvestorCart;
use App\Application\Primary\Contracts\InvestorCartQuotes;
use App\Application\Primary\Contracts\InvestorCheckoutFacts;
use App\Application\Primary\Contracts\InvestorHoldings;
use App\Application\Primary\Contracts\IssuedHoldingEvidence;
use App\Application\Primary\Contracts\PrimaryAdmission;
use App\Application\Primary\Contracts\PrimaryCheckout;
use App\Application\Primary\Contracts\PrimaryCommitmentView;
use App\Application\Primary\Contracts\PrimaryFunding;
use App\Application\Primary\Contracts\PrimaryPurchaseIndex;
use App\Application\Primary\Contracts\PrimaryReservations;
use App\Application\Primary\Contracts\RetainedNoteSchedules;
use App\Application\Primary\Contracts\RiskAcknowledgements;
use App\Application\Pulse\Contracts\PulseSignupRepository;
use App\Application\Secondary\Contracts\NoteUnitHolders;
use App\Application\Secondary\Contracts\SecondaryBoard;
use App\Application\Secondary\Contracts\SecondaryLedger;
use App\Application\Secondary\Contracts\SecondaryMarket;
use App\Application\Secondary\Contracts\SecondaryMarketSweep;
use App\Application\Secondary\Contracts\SecondaryNotes;
use App\Application\Secondary\Contracts\SecondaryOversight;
use App\Application\Wallet\Contracts\BusinessPayoutAccounts;
use App\Application\Wallet\Contracts\BusinessWalletStore;
use App\Application\Wallet\Contracts\BusinessWithdrawals;
use App\Application\Wallet\Contracts\DepositProvider;
use App\Application\Wallet\Contracts\NoteRepayments;
use App\Application\Wallet\Contracts\PayoutAccounts;
use App\Application\Wallet\Contracts\PayoutAccountVerifier;
use App\Application\Wallet\Contracts\PrimaryCashReceipts;
use App\Application\Wallet\Contracts\PrimaryCommittedCash;
use App\Application\Wallet\Contracts\PrimaryReturnedCash;
use App\Application\Wallet\Contracts\SyntheticEventSigner;
use App\Application\Wallet\Contracts\SyntheticSettlement;
use App\Application\Wallet\Contracts\SyntheticWalletFixtures;
use App\Application\Wallet\Contracts\SyntheticWalletTesters;
use App\Application\Wallet\Contracts\SyntheticWithdrawalSigner;
use App\Application\Wallet\Contracts\WalletPostings;
use App\Application\Wallet\Contracts\WalletStore;
use App\Application\Wallet\Contracts\WithdrawalProvider;
use App\Application\Wallet\SyntheticWalletGuard;
use App\Domain\Auditor\AccreditationProfile;
use App\Domain\Auditor\AuditorStanding;
use App\Domain\Identity\InvestorVerificationCase;
use App\Domain\Identity\RoleApplicationCase;
use App\Domain\Operations\PlatformFeature;
use App\Domain\Underwriting\AcceptedExposure;
use App\Domain\Underwriting\ApplicationUnderwriting;
use App\Domain\Underwriting\CashFlowEvidence;
use App\Domain\Underwriting\EngineScorecard;
use App\Domain\Underwriting\FlatReturnPricing;
use App\Domain\Underwriting\LoanCapacity;
use App\Infrastructure\Auditor\EloquentAuditAssignmentStore;
use App\Infrastructure\Auditor\EloquentAuditCoverage;
use App\Infrastructure\Auditor\EloquentAuditEngagementStore;
use App\Infrastructure\Auditor\EloquentAuditLedgerEvidence;
use App\Infrastructure\Auditor\EloquentAuditLedgerExtractionQueue;
use App\Infrastructure\Auditor\EloquentAuditLocationStore;
use App\Infrastructure\Auditor\EloquentAuditorDirectoryStore;
use App\Infrastructure\Auditor\EloquentAuditorEarningsStore;
use App\Infrastructure\Auditor\EloquentAuditorFiledReportStore;
use App\Infrastructure\Auditor\EloquentAuditorProfileStore;
use App\Infrastructure\Auditor\EloquentAuditorPulse;
use App\Infrastructure\Auditor\EloquentAuditReportLifecycle;
use App\Infrastructure\Auditor\EloquentAuditReportPublicationStore;
use App\Infrastructure\Auditor\EloquentAuditReportRegisterStore;
use App\Infrastructure\Auditor\EloquentAuditReportStore;
use App\Infrastructure\Auditor\EloquentAuditSourceFactsStore;
use App\Infrastructure\Auditor\EloquentAuditStepUp;
use App\Infrastructure\Auditor\EloquentBusinessAuditActivity;
use App\Infrastructure\Auditor\EloquentBusinessAuditWindows;
use App\Infrastructure\Auditor\EloquentEnteredBusinesses;
use App\Infrastructure\Auditor\EloquentFlashAuditVisitStore;
use App\Infrastructure\Auditor\EloquentMonthlyAuditBusinesses;
use App\Infrastructure\Auditor\EloquentNoteAuditPartner;
use App\Infrastructure\Auditor\EloquentOverdueAudits;
use App\Infrastructure\Auditor\EloquentPartnerPay;
use App\Infrastructure\Auditor\JoseAuditReportCryptography;
use App\Infrastructure\Auditor\SealedAuditCertificates;
use App\Infrastructure\Business\EloquentAcademyAttemptStore;
use App\Infrastructure\Business\EloquentApplicationClosures;
use App\Infrastructure\Business\EloquentBusinessApplicationStore;
use App\Infrastructure\Business\EloquentBusinessAuthorityStore;
use App\Infrastructure\Business\EloquentBusinessCampaignStore;
use App\Infrastructure\Business\EloquentBusinessConnections;
use App\Infrastructure\Business\EloquentBusinessContacts;
use App\Infrastructure\Business\EloquentBusinessCreditFactsStore;
use App\Infrastructure\Business\EloquentBusinessDirectoryStore;
use App\Infrastructure\Business\EloquentBusinessExposureReservations;
use App\Infrastructure\Business\EloquentBusinessMandatesInForce;
use App\Infrastructure\Business\EloquentBusinessNoticeAudience;
use App\Infrastructure\Business\EloquentBusinessPhotos;
use App\Infrastructure\Business\EloquentBusinessProspectuses;
use App\Infrastructure\Business\EloquentBusinessWaitlist;
use App\Infrastructure\Business\EloquentMonthlySubmissionStore;
use App\Infrastructure\Business\EloquentPrimaryCampaignSource;
use App\Infrastructure\Business\EloquentReadinessRequirementStore;
use App\Infrastructure\Business\EloquentRepeatRaiseHistory;
use App\Infrastructure\Business\EloquentStaffApplicationQueue;
use App\Infrastructure\Business\EloquentVisitReadyTicks;
use App\Infrastructure\Business\FileAcademyContent;
use App\Infrastructure\Business\IssuedNoteInstalments;
use App\Infrastructure\Business\Map\EloquentBusinessSites;
use App\Infrastructure\Business\Map\EloquentMapUsage;
use App\Infrastructure\Business\Map\EloquentNearbyAlertRecords;
use App\Infrastructure\Business\Operations\EloquentMarketBalanceStore;
use App\Infrastructure\Business\Operations\EloquentRaiseFlowRecords;
use App\Infrastructure\Business\Operations\EloquentSandboxMeasureStore;
use App\Infrastructure\Business\Perks\EloquentInvestorPerks;
use App\Infrastructure\Business\Perks\EloquentPerkClaims;
use App\Infrastructure\Business\Perks\EloquentPerkRedemptions;
use App\Infrastructure\Business\PublishedCampaignTitles;
use App\Infrastructure\Business\RetainedAuditedRaises;
use App\Infrastructure\Business\RetainedCampaignClosures;
use App\Infrastructure\Business\RetainedCampaignPublication;
use App\Infrastructure\Business\RetainedInvestorDeals;
use App\Infrastructure\Business\SimulatedCommittedRaiseFunding;
use App\Infrastructure\Business\UnavailableNoteServicing;
use App\Infrastructure\Business\UnavailableServicingRecord;
use App\Infrastructure\Disbursement\EloquentCampaignDisbursementProgress;
use App\Infrastructure\Disbursement\EloquentDisbursedCampaigns;
use App\Infrastructure\Disbursement\EloquentDisbursementClosingEvidence;
use App\Infrastructure\Disbursement\EloquentDisbursementFeeFacts;
use App\Infrastructure\Disbursement\EloquentDisbursementStore;
use App\Infrastructure\Disbursement\EloquentUnpaidFundedRaises;
use App\Infrastructure\Disbursement\SimulatedFundedCampaigns;
use App\Infrastructure\Disbursement\SyntheticDisbursementSources;
use App\Infrastructure\Disbursement\SyntheticPayoutProvider;
use App\Infrastructure\Disbursement\UnavailableFundedCampaigns;
use App\Infrastructure\Disbursement\UnavailablePayoutDestinations;
use App\Infrastructure\Disbursement\UnavailablePayoutProvider;
use App\Infrastructure\Environment\EloquentDemoFixtureStore;
use App\Infrastructure\Environment\EloquentStagingMailTesterStore;
use App\Infrastructure\Evidence\EloquentStatementExtractionQueue;
use App\Infrastructure\Evidence\EloquentStatementReviews;
use App\Infrastructure\Evidence\EloquentStatementStore;
use App\Infrastructure\Evidence\IsolatedStatementTextExtractor;
use App\Infrastructure\Identity\ConfiguredScreeningLists;
use App\Infrastructure\Identity\EloquentAccountClosures;
use App\Infrastructure\Identity\EloquentAccountDevices;
use App\Infrastructure\Identity\EloquentAccountFreezes;
use App\Infrastructure\Identity\EloquentAccountPulse;
use App\Infrastructure\Identity\EloquentAccountRecoveries;
use App\Infrastructure\Identity\EloquentComplaints;
use App\Infrastructure\Identity\EloquentConsentCatalog;
use App\Infrastructure\Identity\EloquentIdentityAccessStore;
use App\Infrastructure\Identity\EloquentIdentityRepository;
use App\Infrastructure\Identity\EloquentInstitutionalInvestors;
use App\Infrastructure\Identity\EloquentInstitutionDirectoryStore;
use App\Infrastructure\Identity\EloquentInvestorDirectoryStore;
use App\Infrastructure\Identity\EloquentInvestorVerificationReviewStore;
use App\Infrastructure\Identity\EloquentInvestorVerificationStore;
use App\Infrastructure\Identity\EloquentLegalConsents;
use App\Infrastructure\Identity\EloquentLegalTextVersions;
use App\Infrastructure\Identity\EloquentOnboardingFacts;
use App\Infrastructure\Identity\EloquentPartyNotices;
use App\Infrastructure\Identity\EloquentPersonalDataRequests;
use App\Infrastructure\Identity\EloquentRoleAccessRequests;
use App\Infrastructure\Identity\EloquentRoleApplicationStore;
use App\Infrastructure\Identity\EloquentScreeningCases;
use App\Infrastructure\Identity\EloquentStaffDirectoryStore;
use App\Infrastructure\Identity\EloquentUserDirectoryStore;
use App\Infrastructure\Identity\FortifyAuthenticator;
use App\Infrastructure\Identity\MailAuditDispatchAlerts;
use App\Infrastructure\Identity\MailCartSettlementAlerts;
use App\Infrastructure\Identity\MailComplaintAlerts;
use App\Infrastructure\Identity\MailReconciliationVarianceAlerts;
use App\Infrastructure\Identity\OpenAccountUserProvider;
use App\Infrastructure\Identity\VersionedLegalDocumentLibrary;
use App\Infrastructure\Operations\EloquentAccountHolds;
use App\Infrastructure\Operations\EloquentActivityTrailStore;
use App\Infrastructure\Operations\EloquentBroadcasts;
use App\Infrastructure\Operations\EloquentCmaAlerts;
use App\Infrastructure\Operations\EloquentConsoleRecords;
use App\Infrastructure\Operations\EloquentExceptionActions;
use App\Infrastructure\Operations\EloquentHolderRegisterStore;
use App\Infrastructure\Operations\EloquentLedgerJournal;
use App\Infrastructure\Operations\EloquentOperationJournal;
use App\Infrastructure\Operations\EloquentOperationRecords;
use App\Infrastructure\Operations\EloquentOperationsDashboardStore;
use App\Infrastructure\Operations\EloquentPlatformFeatures;
use App\Infrastructure\Operations\EloquentPlatformPauses;
use App\Infrastructure\Operations\EloquentPolicyChangeStore;
use App\Infrastructure\Operations\EloquentPolicySettings;
use App\Infrastructure\Operations\EloquentReconciliationStore;
use App\Infrastructure\Operations\EloquentReconciliationVariances;
use App\Infrastructure\Operations\EloquentSandboxLimits;
use App\Infrastructure\Operations\EloquentStaffServicingStore;
use App\Infrastructure\Operations\JcsCanonicalJson;
use App\Infrastructure\Operations\MailMarketBalanceAlerts;
use App\Infrastructure\Operations\MailPar30Alerts;
use App\Infrastructure\Operations\MailPolicyChangeAlerts;
use App\Infrastructure\Operations\PostgresChangeFeed;
use App\Infrastructure\Operations\UnavailableClearingStatements;
use App\Infrastructure\Primary\CurrentPrimaryAdmission;
use App\Infrastructure\Primary\EloquentAutomaticInvestingStore;
use App\Infrastructure\Primary\EloquentCampaignCommitments;
use App\Infrastructure\Primary\EloquentCampaignReservationSummary;
use App\Infrastructure\Primary\EloquentCartCheckouts;
use App\Infrastructure\Primary\EloquentFundedCampaigns;
use App\Infrastructure\Primary\EloquentInvestorCart;
use App\Infrastructure\Primary\EloquentInvestorCartQuotes;
use App\Infrastructure\Primary\EloquentInvestorHoldings;
use App\Infrastructure\Primary\EloquentPrimaryCheckout;
use App\Infrastructure\Primary\EloquentPrimaryCommitmentView;
use App\Infrastructure\Primary\EloquentPrimaryFunding;
use App\Infrastructure\Primary\EloquentPrimaryPurchaseIndex;
use App\Infrastructure\Primary\EloquentPrimaryReservations;
use App\Infrastructure\Primary\EloquentRiskAcknowledgements;
use App\Infrastructure\Primary\RetainedBusinessHolders;
use App\Infrastructure\Primary\RetainedFundedPurchaseChanges;
use App\Infrastructure\Primary\RetainedHeldNoteCapital;
use App\Infrastructure\Primary\RetainedHoldingSource;
use App\Infrastructure\Primary\RetainedInvestorCheckoutFacts;
use App\Infrastructure\Primary\RetainedIssuedHoldings;
use App\Infrastructure\Primary\RetainedPrimaryFunding;
use App\Infrastructure\Primary\ServicingHoldingPayouts;
use App\Infrastructure\Primary\TransactionalRetainedNoteSchedules;
use App\Infrastructure\Pulse\EloquentPulseSignupRepository;
use App\Infrastructure\Secondary\EloquentNoteUnitHolders;
use App\Infrastructure\Secondary\EloquentSecondaryMarket;
use App\Infrastructure\Secondary\EloquentSecondaryOversight;
use App\Infrastructure\Secondary\RetainedSecondaryNotes;
use App\Infrastructure\Secondary\SimulatedSecondaryBoard;
use App\Infrastructure\Secondary\SimulatedSecondaryMarket;
use App\Infrastructure\Secondary\UnavailableSecondaryMarket;
use App\Infrastructure\Wallet\EloquentBusinessPayoutAccounts;
use App\Infrastructure\Wallet\EloquentBusinessPayoutDestinations;
use App\Infrastructure\Wallet\EloquentBusinessWalletStore;
use App\Infrastructure\Wallet\EloquentBusinessWithdrawals;
use App\Infrastructure\Wallet\EloquentDisbursementPayoutLedger;
use App\Infrastructure\Wallet\EloquentLedgerCorrections;
use App\Infrastructure\Wallet\EloquentNoteInstalmentPayments;
use App\Infrastructure\Wallet\EloquentNoteRepayments;
use App\Infrastructure\Wallet\EloquentPayoutAccounts;
use App\Infrastructure\Wallet\EloquentPlatformFeeLedger;
use App\Infrastructure\Wallet\EloquentPrimaryCashReceipts;
use App\Infrastructure\Wallet\EloquentPrimaryCommittedCash;
use App\Infrastructure\Wallet\EloquentPrimaryReturnedCash;
use App\Infrastructure\Wallet\EloquentSyntheticWalletFixtures;
use App\Infrastructure\Wallet\EloquentSyntheticWalletTesters;
use App\Infrastructure\Wallet\EloquentWalletPostings;
use App\Infrastructure\Wallet\EloquentWalletStore;
use App\Infrastructure\Wallet\SimulatedNoteServicing;
use App\Infrastructure\Wallet\SimulatedServicingPayouts;
use App\Infrastructure\Wallet\SimulatedServicingRecord;
use App\Infrastructure\Wallet\SyntheticDepositProvider;
use App\Infrastructure\Wallet\SyntheticDepositSettlement;
use App\Infrastructure\Wallet\SyntheticPayoutAccountVerifier;
use App\Infrastructure\Wallet\SyntheticWithdrawalProvider;
use App\Infrastructure\Wallet\UnavailableDepositProvider;
use App\Infrastructure\Wallet\UnavailablePayoutAccountVerifier;
use App\Infrastructure\Wallet\UnavailableServicingPayouts;
use App\Infrastructure\Wallet\UnavailableWithdrawalProvider;
use App\Infrastructure\Wallet\WalletSecondaryLedger;
use Carbon\CarbonImmutable;
use Illuminate\Auth\Events\Login;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Contracts\Hashing\Hasher;
use Illuminate\Database\Console\Seeds\SeedCommand;
use Illuminate\Http\Request;
use Illuminate\Mail\Markdown;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Laravel\Head\Enums\ImageType;
use Laravel\Head\Enums\Media;
use Laravel\Head\Enums\OgType;
use Laravel\Head\Enums\RobotsRule;
use Laravel\Head\Enums\TwitterCard;
use Laravel\Head\Facades\Head;
use Laravel\Head\HeadBuilder;
use LogicException;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(AuditReportPublicationStore::class, EloquentAuditReportPublicationStore::class);
        $this->app->bind(Authenticator::class, FortifyAuthenticator::class);
        $this->app->bind(AuditStepUp::class, EloquentAuditStepUp::class);
        $this->app->bind(AuditReportCryptography::class, JoseAuditReportCryptography::class);
        $this->app->bind(PulseSignupRepository::class, EloquentPulseSignupRepository::class);
        $this->app->bind(DemoFixtureStore::class, EloquentDemoFixtureStore::class);
        $this->app->bind(IdentityRepository::class, EloquentIdentityRepository::class);
        $this->app->bind(LegalConsents::class, EloquentLegalConsents::class);
        // Scoped: the published wording is read once per request or job and never outlives it.
        $this->app->scoped(LegalTextLibrary::class);
        $this->app->scoped(LegalDocumentLibrary::class, VersionedLegalDocumentLibrary::class);
        $this->app->bind(LegalTextVersions::class, EloquentLegalTextVersions::class);
        $this->app->bind(AccountClosures::class, EloquentAccountClosures::class);
        $this->app->bind(AccountRecoveries::class, EloquentAccountRecoveries::class);
        $this->app->bind(Broadcasts::class, EloquentBroadcasts::class);
        $this->app->bind(NoteRepayments::class, EloquentNoteRepayments::class);
        $this->app->bind(IdentityAccessStore::class, EloquentIdentityAccessStore::class);
        $this->app->bind(RoleAccessRequests::class, EloquentRoleAccessRequests::class);
        $this->app->bind(CanonicalJson::class, JcsCanonicalJson::class);
        $this->app->bind(OperationJournal::class, EloquentOperationJournal::class);
        $this->app->bind(OperationRecords::class, EloquentOperationRecords::class);
        $this->app->bind(ChangeFeed::class, PostgresChangeFeed::class);
        $this->app->bind(BusinessAuthorityStore::class, EloquentBusinessAuthorityStore::class);
        $this->app->bind(BusinessNoticeAudience::class, EloquentBusinessNoticeAudience::class);
        $this->app->bind(BusinessMandatesInForce::class, EloquentBusinessMandatesInForce::class);
        $this->app->bind(ReadinessRequirementStore::class, EloquentReadinessRequirementStore::class);
        $this->app->bind(MonthlySubmissionStore::class, EloquentMonthlySubmissionStore::class);
        $this->app->bind(AcademyAttemptStore::class, EloquentAcademyAttemptStore::class);
        $this->app->bind(AcademyContent::class, FileAcademyContent::class);
        $this->app->bind(EnteredBusinesses::class, EloquentEnteredBusinesses::class);
        $this->app->bind(BusinessCreditFactsStore::class, EloquentBusinessCreditFactsStore::class);
        $this->app->bind(BusinessApplicationStore::class, EloquentBusinessApplicationStore::class);
        $this->app->bind(RepeatRaiseHistory::class, EloquentRepeatRaiseHistory::class);
        $this->app->bind(NoteInstalmentPayments::class, EloquentNoteInstalmentPayments::class);
        $this->app->bind(BusinessCampaignStore::class, EloquentBusinessCampaignStore::class);
        $this->app->bind(ScheduledRaises::class, EloquentBusinessCampaignStore::class);
        $this->app->bind(BusinessWaitlist::class, EloquentBusinessWaitlist::class);
        $this->app->bind(PrimaryCampaignSource::class, EloquentPrimaryCampaignSource::class);
        $this->app->bind(BusinessConnections::class, EloquentBusinessConnections::class);
        $this->app->bind(BusinessContacts::class, EloquentBusinessContacts::class);
        $this->app->bind(VisitReadyTicks::class, EloquentVisitReadyTicks::class);
        $this->app->bind(HeldVisitDocuments::class, SealedAuditCertificates::class);
        $this->app->bind(BusinessProspectuses::class, EloquentBusinessProspectuses::class);
        $this->app->bind(UpcomingInstalments::class, IssuedNoteInstalments::class);
        $this->app->bind(BusinessAuditWindows::class, EloquentBusinessAuditWindows::class);
        $this->app->bind(PublishedCampaignEvidence::class, RetainedCampaignPublication::class);
        $this->app->bind(InvestorDealCatalogue::class, RetainedInvestorDeals::class);
        $this->app->bind(BusinessPhotos::class, EloquentBusinessPhotos::class);
        $this->app->bind(CampaignClosureEvidence::class, RetainedCampaignClosures::class);
        $this->app->bind(AuditedRaises::class, RetainedAuditedRaises::class);
        $this->app->bind(StaffApplicationQueue::class, EloquentStaffApplicationQueue::class);
        $this->app->bind(AcceptedApplicationStore::class, EloquentBusinessApplicationStore::class);
        $this->app->bind(ApplicationClosures::class, EloquentApplicationClosures::class);
        $this->app->bind(PublishedApplicationReport::class, EloquentAuditReportPublicationStore::class);
        $this->app->bind(PublishedMonthlyReports::class, EloquentAuditReportPublicationStore::class);
        $this->app->bind(BusinessExposureStore::class, EloquentBusinessExposureReservations::class);
        $this->app->bind(ConsentCatalog::class, EloquentConsentCatalog::class);
        $this->app->bind(StatementStore::class, EloquentStatementStore::class);
        $this->app->bind(StatementReviews::class, EloquentStatementReviews::class);
        $this->app->bind(AuditorProfileStore::class, EloquentAuditorProfileStore::class);
        $this->app->bind(InvestorVerificationStore::class, EloquentInvestorVerificationStore::class);
        $this->app->bind(RoleApplicationStore::class, EloquentRoleApplicationStore::class);
        $this->app->bind(InstitutionalInvestors::class, EloquentInstitutionalInvestors::class);
        $this->app->bind(PolicySettings::class, EloquentPolicySettings::class);
        $this->app->bind(PolicyChangeStore::class, EloquentPolicyChangeStore::class);
        $this->app->bind(PolicyChangeAlerts::class, MailPolicyChangeAlerts::class);
        $this->app->bind(RoleApplicationCase::class, fn ($app): RoleApplicationCase => new RoleApplicationCase(
            $app->make(PolicySettings::class)->value('institution_min_commitment')));
        // The engine rules the founders may change on the Policies page (14 Dec 2026), built with the values in force.
        $this->app->bind(LoanCapacity::class, fn ($app): LoanCapacity => new LoanCapacity(
            LoanCapacity::coverage($app->make(PolicySettings::class)->value('target_dscr')),
            $app->make(PolicySettings::class)->value('min_principal'), $app->make(PolicySettings::class)->value('max_principal'),
            $app->make(PolicySettings::class)->value('unit_price')));
        $this->app->bind(CashFlowEvidence::class, fn ($app): CashFlowEvidence => new CashFlowEvidence(new AcceptedExposure,
            $app->make(PolicySettings::class)->value('revenue_cap'), $app->make(PolicySettings::class)->value('max_principal'),
            $app->make(PolicySettings::class)->value('first_issue_months'), $app->make(PolicySettings::class)->value('repeat_issue_months')));
        $this->app->bind(FlatReturnPricing::class, fn ($app): FlatReturnPricing => new FlatReturnPricing(
            $app->make(PolicySettings::class)->value('rate_strong'), $app->make(PolicySettings::class)->value('rate_stable'),
            $app->make(PolicySettings::class)->value('rate_distressed'), $app->make(PolicySettings::class)->value('rate_month_step'),
            $app->make(PolicySettings::class)->value('min_term'), $app->make(PolicySettings::class)->value('max_term')));
        $this->app->bind(ApplicationUnderwriting::class, fn ($app): ApplicationUnderwriting => new ApplicationUnderwriting(
            $app->make(CashFlowEvidence::class), $app->make(EngineScorecard::class), $app->make(FlatReturnPricing::class), $app->make(LoanCapacity::class),
            $app->make(PolicySettings::class)->value('min_revenue'), $app->make(PolicySettings::class)->value('min_rating')));
        $this->app->bind(InvestorVerificationCase::class, fn ($app): InvestorVerificationCase => new InvestorVerificationCase(
            $app->make(PolicySettings::class)->value('minimum_age')));
        $this->app->bind(AccreditationProfile::class, fn ($app): AccreditationProfile => new AccreditationProfile($app->make(AuditorStanding::class),
            $app->make(PolicySettings::class)->value('cpa_weekly_limit')));
        $this->app->bind(InvestorVerificationReviewStore::class, EloquentInvestorVerificationReviewStore::class);
        $this->app->bind(InvestorDirectoryStore::class, EloquentInvestorDirectoryStore::class);
        $this->app->bind(AccountFreezes::class, EloquentAccountFreezes::class);
        $this->app->bind(PersonalDataRequests::class, EloquentPersonalDataRequests::class);
        $this->app->bind(PlatformPauses::class, EloquentPlatformPauses::class);
        $this->app->bind(PlatformFeatures::class, EloquentPlatformFeatures::class);
        $this->app->bind(PartnerPay::class, EloquentPartnerPay::class);
        $this->app->bind(InstitutionDirectoryStore::class, EloquentInstitutionDirectoryStore::class);
        $this->app->bind(UserDirectoryStore::class, EloquentUserDirectoryStore::class);
        $this->app->bind(BusinessDirectoryStore::class, EloquentBusinessDirectoryStore::class);
        $this->app->bind(AuditorDirectoryStore::class, EloquentAuditorDirectoryStore::class);
        $this->app->bind(AuditReportRegisterStore::class, EloquentAuditReportRegisterStore::class);
        $this->app->bind(StaffDirectoryStore::class, EloquentStaffDirectoryStore::class);
        $this->app->bind(OperationsDashboardStore::class, EloquentOperationsDashboardStore::class);
        $this->app->bind(HolderRegisterStore::class, EloquentHolderRegisterStore::class);
        $this->app->bind(StaffServicingStore::class, EloquentStaffServicingStore::class);
        $this->app->bind(ActivityTrailStore::class, EloquentActivityTrailStore::class);
        $this->app->bind(StagingMailTesterStore::class, EloquentStagingMailTesterStore::class);
        $this->app->bind(AuditAssignmentStore::class, EloquentAuditAssignmentStore::class);
        $this->app->bind(MonthlyAuditBusinesses::class, EloquentMonthlyAuditBusinesses::class);
        $this->app->bind(AuditReportStore::class, EloquentAuditReportStore::class);
        $this->app->bind(AuditSourceFactsStore::class, EloquentAuditSourceFactsStore::class);
        $this->app->bind(AuditEngagementStore::class, EloquentAuditEngagementStore::class);
        $this->app->bind(AuditReportLifecycle::class, EloquentAuditReportLifecycle::class);
        $this->app->bind(AuditLocationStore::class, EloquentAuditLocationStore::class);
        $this->app->bind(AuditorFiledReportStore::class, EloquentAuditorFiledReportStore::class);
        $this->app->bind(AuditorEarningsStore::class, EloquentAuditorEarningsStore::class);
        $this->app->bind(DisbursementFeeFacts::class, EloquentDisbursementFeeFacts::class);
        $this->app->bind(StatementTextExtractor::class, IsolatedStatementTextExtractor::class);
        $this->app->bind(StatementExtractionQueue::class, EloquentStatementExtractionQueue::class);
        $this->app->bind(AuditLedgerExtractionQueue::class, EloquentAuditLedgerExtractionQueue::class);
        $this->app->bind(AuditLedgerEvidence::class, EloquentAuditLedgerEvidence::class);
        $this->app->bind(WalletStore::class, EloquentWalletStore::class);
        $this->app->bind(BusinessWalletStore::class, EloquentBusinessWalletStore::class);
        $this->app->bind(BusinessWithdrawals::class, EloquentBusinessWithdrawals::class);
        // Servicing and Investor payouts are simulated on UAT while its money simulation is on (Erastus, 14 Nov 2026);
        // everywhere else nothing services until the servicing domain (S4-B/C) is bound.
        $servicing = fn (): NoteServicing&ServicingStatements => $this->app->make(UatMoneySimulation::class)->active()
            ? $this->app->make(SimulatedNoteServicing::class) : new UnavailableNoteServicing;
        $this->app->bind(NoteServicing::class, $servicing);
        $this->app->bind(ServicingStatements::class, $servicing);
        $this->app->bind(ServicingRecord::class, fn (): ServicingRecord => $this->app->make(UatMoneySimulation::class)->active()
            ? $this->app->make(SimulatedServicingRecord::class) : new UnavailableServicingRecord);
        $this->app->bind(CampaignTitles::class, PublishedCampaignTitles::class);
        $this->app->bind(ServicingPayouts::class, fn (): ServicingPayouts => $this->app->make(UatMoneySimulation::class)->active()
            ? $this->app->make(SimulatedServicingPayouts::class) : new UnavailableServicingPayouts);
        $this->app->bind(WalletPostings::class, EloquentWalletPostings::class);
        $this->app->bind(PrimaryCommittedCash::class, EloquentPrimaryCommittedCash::class);
        $this->app->bind(PrimaryCashReceipts::class, EloquentPrimaryCashReceipts::class);
        $this->app->bind(PrimaryReturnedCash::class, EloquentPrimaryReturnedCash::class);
        $this->app->bind(CampaignCommitments::class, EloquentCampaignCommitments::class);
        $this->app->bind(CampaignReservationSummary::class, EloquentCampaignReservationSummary::class);
        $this->app->bind(PrimaryCheckout::class, EloquentPrimaryCheckout::class);
        // No current-authority admission source exists yet: reserve and confirm fail closed (#96 5968131139).
        $this->app->bind(PrimaryAdmission::class, CurrentPrimaryAdmission::class);
        $this->app->bind(RiskAcknowledgements::class, EloquentRiskAcknowledgements::class);
        $this->app->bind(InvestorCart::class, EloquentInvestorCart::class);
        $this->app->bind(InvestorCartQuotes::class, EloquentInvestorCartQuotes::class);
        $this->app->bind(CartCheckouts::class, EloquentCartCheckouts::class);
        $this->app->bind(CartSettlementAlerts::class, MailCartSettlementAlerts::class);
        $this->app->bind(AuditDispatchAlerts::class, MailAuditDispatchAlerts::class);
        $this->app->bind(FlashAuditVisitStore::class, EloquentFlashAuditVisitStore::class);
        $this->app->bind(BusinessSites::class, EloquentBusinessSites::class);
        $this->app->bind(NearbyAlertRecords::class, EloquentNearbyAlertRecords::class);
        $this->app->bind(MapUsage::class, EloquentMapUsage::class);
        $this->app->bind(RaiseFlowRecords::class, EloquentRaiseFlowRecords::class);
        $this->app->bind(SandboxMeasureStore::class, EloquentSandboxMeasureStore::class);
        $this->app->bind(InvestorPerks::class, EloquentInvestorPerks::class);
        $this->app->bind(PerkRedemptions::class, EloquentPerkRedemptions::class);
        $this->app->bind(PerkClaims::class, EloquentPerkClaims::class);
        $this->app->bind(BusinessAuditActivity::class, EloquentBusinessAuditActivity::class);
        $this->app->bind(ComplaintAlerts::class, MailComplaintAlerts::class);
        $this->app->bind(PartyNotices::class, EloquentPartyNotices::class);
        $this->app->bind(AccountDevices::class, EloquentAccountDevices::class);
        $this->app->bind(AccountPulse::class, EloquentAccountPulse::class);
        $this->app->bind(AuditorPulse::class, EloquentAuditorPulse::class);
        $this->app->bind(OnboardingFacts::class, EloquentOnboardingFacts::class);
        $this->app->bind(ReconciliationStore::class, EloquentReconciliationStore::class);
        $this->app->bind(CmaAlerts::class, EloquentCmaAlerts::class);
        $this->app->bind(SandboxLimits::class, EloquentSandboxLimits::class);
        $this->app->bind(AuthoritativeClearingStatements::class, UnavailableClearingStatements::class);
        $this->app->bind(ReconciliationVariances::class, EloquentReconciliationVariances::class);
        $this->app->bind(ReconciliationVarianceAlerts::class, MailReconciliationVarianceAlerts::class);
        $this->app->bind(ConsoleRecords::class, EloquentConsoleRecords::class);
        $this->app->bind(LedgerJournal::class, EloquentLedgerJournal::class);
        $this->app->bind(LedgerCorrections::class, EloquentLedgerCorrections::class);
        $this->app->bind(AccountHolds::class, EloquentAccountHolds::class);
        $this->app->bind(ExceptionActions::class, EloquentExceptionActions::class);
        $this->app->bind(Complaints::class, EloquentComplaints::class);
        $this->app->bind(OverdueAudits::class, EloquentOverdueAudits::class);
        $this->app->bind(Par30Alerts::class, MailPar30Alerts::class);
        $this->app->bind(MarketBalanceAlerts::class, MailMarketBalanceAlerts::class);
        $this->app->bind(MarketBalanceStore::class, EloquentMarketBalanceStore::class);
        $this->app->bind(UnpaidFundedRaises::class, EloquentUnpaidFundedRaises::class);
        $this->app->bind(ScreeningLists::class, ConfiguredScreeningLists::class);
        $this->app->bind(ScreeningCases::class, EloquentScreeningCases::class);
        $this->app->bind(AuditCoverage::class, EloquentAuditCoverage::class);
        $this->app->bind(InvestorCheckoutFacts::class, RetainedInvestorCheckoutFacts::class);
        $this->app->bind(AutomaticInvestingStore::class, EloquentAutomaticInvestingStore::class);
        $this->app->bind(HeldNoteCapital::class, RetainedHeldNoteCapital::class);
        $this->app->bind(InvestorHoldings::class, EloquentInvestorHoldings::class);
        $this->app->bind(HoldingPayouts::class, ServicingHoldingPayouts::class);
        $this->app->bind(PrimaryPurchaseIndex::class, EloquentPrimaryPurchaseIndex::class);
        $this->app->bind(PrimaryCommitmentView::class, EloquentPrimaryCommitmentView::class);
        $this->app->bind(PrimaryReservations::class, EloquentPrimaryReservations::class);
        $this->app->bind(PrimaryFunding::class, EloquentPrimaryFunding::class);
        $this->app->bind(CampaignFundingEvidence::class, RetainedPrimaryFunding::class);
        $this->app->bind(HoldingSource::class, RetainedHoldingSource::class);
        $this->app->bind(IssuedHoldingEvidence::class, RetainedIssuedHoldings::class);
        $this->app->bind(RetainedNoteSchedules::class, TransactionalRetainedNoteSchedules::class);
        $this->registerPayments();
        $this->app->bind(PayoutAccounts::class, EloquentPayoutAccounts::class);
        $this->app->bind(BusinessPayoutAccounts::class, EloquentBusinessPayoutAccounts::class);
        $this->app->bind(SyntheticWalletFixtures::class, EloquentSyntheticWalletFixtures::class);
        $this->app->bind(SyntheticWalletTesters::class, EloquentSyntheticWalletTesters::class);
        $this->app->singleton(SyntheticSettlement::class, SyntheticDepositSettlement::class);
        $this->registerDisbursements();
        // Secondary trading stays off until Erastus switches it on (BRS v3.0 §12, `app.secondary_trading`); he opened it
        // on UAT with the money simulation (14 Nov 2026).
        $this->app->bind(SecondaryNotes::class, RetainedSecondaryNotes::class);
        $this->app->bind(NoteUnitHolders::class, EloquentNoteUnitHolders::class);
        $this->app->bind(SecondaryLedger::class, WalletSecondaryLedger::class);
        $this->app->bind(SecondaryMarketSweep::class, EloquentSecondaryMarket::class);
        $this->app->bind(SecondaryOversight::class, EloquentSecondaryOversight::class);
        // The CMA held resale out of the first sandbox test (13 Dec 2026): while staff keep it switched off, nothing trades anywhere.
        $resale = fn (): bool => $this->app->make(PlatformFeatures::class)->enabled(PlatformFeature::ResaleMarket);
        $this->app->bind(SecondaryMarket::class, fn (): SecondaryMarket => match (true) {
            ! $resale() => $this->app->make(UnavailableSecondaryMarket::class),
            config('app.secondary_trading') === true => $this->app->make(EloquentSecondaryMarket::class),
            $this->app->make(UatMoneySimulation::class)->active() => new SimulatedSecondaryMarket($this->app->make(EloquentSecondaryMarket::class),
                $this->app->make(UatMoneySimulation::class)),
            default => $this->app->make(UnavailableSecondaryMarket::class),
        });
        $this->app->bind(SecondaryBoard::class, fn (): SecondaryBoard => match (true) {
            ! $resale() => $this->app->make(UnavailableSecondaryMarket::class),
            config('app.secondary_trading') === true => $this->app->make(EloquentSecondaryMarket::class),
            $this->app->make(UatMoneySimulation::class)->active() => new SimulatedSecondaryBoard($this->app->make(EloquentSecondaryMarket::class),
                $this->app->make(UatMoneySimulation::class)),
            default => $this->app->make(UnavailableSecondaryMarket::class),
        });
    }

    /**
     * Every deposit, withdrawal, disbursement and payout-account check reaches its provider through
     * the one payment-provider interface, and `app.payment_provider` alone picks the provider behind
     * it (BRS v4.2 OD-34). The synthetic ports keep their own guards: they exist only on local,
     * testing and UAT with live money off (disbursements: local, testing or the UAT money
     * simulation), so `synthetic` or `test` anywhere else still leaves every port unavailable and
     * nothing can be sent, verified or signed. An unknown provider is refused rather than guessed.
     */
    private function registerPayments(): void
    {
        $this->app->bind(DeliberatePaymentFailures::class, fn (): DeliberatePaymentFailures => config()->string('app.payment_provider') === 'test'
            ? DeliberatePaymentFailures::fromConfig(config()->array('app.payment_test_failures')) : DeliberatePaymentFailures::none());
        $this->app->bind(PaymentProvider::class, function (): PaymentProvider {
            $provider = config()->string('app.payment_provider');
            $wallet = fn (): bool => $this->app->make(SyntheticWalletGuard::class)->allowed();

            return match ($provider) {
                'synthetic', 'test' => new ConfiguredPaymentProvider($provider,
                    fn (): DepositProvider => $wallet() ? $this->app->make(SyntheticDepositProvider::class) : $this->app->make(UnavailableDepositProvider::class),
                    fn (): WithdrawalProvider => $wallet() ? $this->app->make(SyntheticWithdrawalProvider::class) : $this->app->make(UnavailableWithdrawalProvider::class),
                    fn (): PayoutProvider => $this->app->make(SyntheticDisbursementGuard::class)->providerAllowed()
                        ? $this->app->make(SyntheticPayoutProvider::class) : new UnavailablePayoutProvider,
                    fn (): PayoutAccountVerifier => $wallet() ? $this->app->make(SyntheticPayoutAccountVerifier::class) : $this->app->make(UnavailablePayoutAccountVerifier::class),
                    $this->app->make(DeliberatePaymentFailures::class)),
                'unavailable' => new ConfiguredPaymentProvider('unavailable', fn (): DepositProvider => $this->app->make(UnavailableDepositProvider::class),
                    fn (): WithdrawalProvider => $this->app->make(UnavailableWithdrawalProvider::class), fn (): PayoutProvider => new UnavailablePayoutProvider,
                    fn (): PayoutAccountVerifier => $this->app->make(UnavailablePayoutAccountVerifier::class), DeliberatePaymentFailures::none()),
                default => throw new LogicException('PAYMENT_PROVIDER_UNKNOWN: app.payment_provider must be synthetic, test or unavailable.'),
            };
        });
        $this->app->bind(DepositProvider::class, fn (): DepositProvider => $this->app->make(PaymentProvider::class)->deposits());
        $this->app->bind(WithdrawalProvider::class, fn (): WithdrawalProvider => $this->app->make(PaymentProvider::class)->withdrawals());
        $this->app->bind(PayoutAccountVerifier::class, fn (): PayoutAccountVerifier => $this->app->make(PaymentProvider::class)->accountVerifier());
        // Only the synthetic rails sign their own events; every other provider leaves nothing to sign.
        $this->app->bind(SyntheticEventSigner::class, fn (): SyntheticEventSigner => ($deposits = $this->app->make(PaymentProvider::class)->deposits()) instanceof SyntheticEventSigner
            ? $deposits : $this->app->make(UnavailableDepositProvider::class));
        $this->app->bind(SyntheticWithdrawalSigner::class, fn (): SyntheticWithdrawalSigner => ($withdrawals = $this->app->make(PaymentProvider::class)->withdrawals()) instanceof SyntheticWithdrawalSigner
            ? $withdrawals : $this->app->make(UnavailableWithdrawalProvider::class));
    }

    /**
     * Disbursement ports. Local and testing use the synthetic fixtures. UAT with its money simulation on
     * uses the retained funding source, the Business's own linked account and the synthetic provider.
     * Everywhere else every funding, destination and provider port is its unavailable adapter, so
     * disbursement fails closed; staff connections are
     * answered by the real source, which itself answers `unavailable` without full evidence.
     */
    private function registerDisbursements(): void
    {
        $this->app->bind(DisbursementStore::class, EloquentDisbursementStore::class);
        $this->app->bind(PlatformFeeLedger::class, EloquentPlatformFeeLedger::class);
        $this->app->bind(DisbursementPayoutLedger::class, EloquentDisbursementPayoutLedger::class);
        $this->app->bind(NoteAuditPartner::class, EloquentNoteAuditPartner::class);
        $this->app->bind(DisbursementClosingEvidence::class, EloquentDisbursementClosingEvidence::class);
        $this->app->bind(CampaignDisbursementProgress::class, EloquentCampaignDisbursementProgress::class);
        $this->app->bind(DisbursedCampaigns::class, EloquentDisbursedCampaigns::class);
        $this->app->bind(FundedPurchaseChanges::class, RetainedFundedPurchaseChanges::class);
        $this->app->bind(BusinessHolders::class, RetainedBusinessHolders::class);
        $this->app->singleton(SyntheticDisbursementSources::class);
        $synthetic = fn (): bool => $this->app->make(SyntheticDisbursementGuard::class)->allowed();
        $simulated = fn (): bool => $this->app->make(UatMoneySimulation::class)->active();
        $this->app->bind(FundedCampaigns::class, fn (): FundedCampaigns => match (true) {
            $synthetic() => $this->app->make(SyntheticDisbursementSources::class),
            $simulated() => new SimulatedFundedCampaigns($this->app->make(EloquentFundedCampaigns::class), $this->app->make(UatMoneySimulation::class)),
            default => new UnavailableFundedCampaigns,
        });
        $this->app->bind(SimulatedRaiseFunding::class, SimulatedCommittedRaiseFunding::class);
        $this->app->bind(PayoutDestinations::class, fn (): PayoutDestinations => match (true) {
            $synthetic() => $this->app->make(SyntheticDisbursementSources::class),
            $simulated() => $this->app->make(EloquentBusinessPayoutDestinations::class),
            default => new UnavailablePayoutDestinations,
        });
        $this->app->bind(SyntheticDisbursementFixtures::class, fn (): SyntheticDisbursementFixtures => $this->app->make(SyntheticDisbursementSources::class));
        $this->app->bind(PayoutProvider::class, fn (): PayoutProvider => $this->app->make(PaymentProvider::class)->payouts());
        $this->app->bind(SyntheticPayoutScripts::class, SyntheticPayoutProvider::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureHead();
        $this->recognizeSignInDevices();
        Auth::provider('open-accounts', fn (Application $app, array $config): OpenAccountUserProvider => new OpenAccountUserProvider($app->make(Hasher::class), $config['model']));
        RateLimiter::for('changes', fn (Request $request): Limit => Limit::perMinute(30)->by('changes:'.$request->user()?->getAuthIdentifier()));
        RateLimiter::for('console-search', fn (Request $request): Limit => Limit::perMinute(180)->by('console-search:'.$request->user()?->getAuthIdentifier()));
        RateLimiter::for('audit-step-up', fn (Request $request): array => [
            Limit::perMinute(5)->by('account:'.$request->user()?->getAuthIdentifier()),
            Limit::perMinute(20)->by('ip:'.$request->ip()),
        ]);
    }

    /**
     * Each web sign-in is matched to a device token kept in a long-lived, HTTP-only cookie; a new
     * device gets a fresh token and, after the account's first device, a notice (BRS NTF-R01).
     */
    protected function recognizeSignInDevices(): void
    {
        Event::listen(Login::class, function (Login $event): void {
            $request = request();
            $known = $request->cookie(RecognizeSignInDevice::COOKIE);
            $token = $this->app->make(RecognizeSignInDevice::class)->handle((int) $event->user->getAuthIdentifier(),
                is_string($known) ? $known : null, $request->userAgent());
            if ($token !== null) {
                Cookie::queue(Cookie::forever(RecognizeSignInDevice::COOKIE, $token, httpOnly: true));
            }
        });
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        // Values echoed into markdown mail cannot become links or HTML.
        Markdown::withSecuredEncoding();

        DB::prohibitDestructiveCommands(
            ! $this->app->make(EnvironmentIsolation::class)->canReset(),
        );

        SeedCommand::prohibit(
            ! $this->app->make(EnvironmentIsolation::class)->canSeed(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }

    /**
     * Configure the document <head>: favicons, the PWA manifest, and SEO/social meta.
     */
    protected function configureHead(): void
    {
        // Mirrors the headline and standfirst the marketing site actually shows.
        $description = 'Earn 11 to 14% in 3 to 6 months lending to Rwandan businesses. Start with RWF 5,000. An accountant visits every business before it can borrow, and again every month until you are repaid.';

        // Stable browser hints, rendered into the first HTML response and then left untouched.
        Head::inertiaGlobals(fn (HeadBuilder $head) => $head
            ->icon('/favicon.ico', sizes: 'any')
            ->favicon('/favicon.svg', type: ImageType::Svg)
            ->icon('/favicon-96.png', type: ImageType::Png, sizes: '96x96')
            ->appleTouchIcon('/apple-touch-icon.png', sizes: '180x180')
            ->manifest('/site.webmanifest')
            ->themeColor('#ffffff', media: Media::Light)
            ->themeColor('#0a0a0a', media: Media::Dark));

        // SEO + social defaults. The <title> stays with Inertia; og/twitter titles are set explicitly.
        Head::defaults(fn (HeadBuilder $head) => $head
            ->description($description)
            ->meta('author', 'Rozine')
            ->canonical()
            ->og(type: OgType::Website, title: 'Rozine', siteName: 'Rozine', locale: 'en_RW')
            ->ogImage(url('/og-image-v3.png'), alt: 'Rozine: earn up to 14% lending to profitable Rwandan businesses', width: 1200, height: 630, type: ImageType::Png)
            ->twitter(card: TwitterCard::SummaryWithLargeImage, title: 'Rozine')
            ->robots(app()->isProduction()
                ? [RobotsRule::Index, RobotsRule::Follow]
                : [RobotsRule::NoIndex, RobotsRule::NoFollow]));
    }
}
