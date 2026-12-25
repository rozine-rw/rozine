<?php

declare(strict_types=1);

use App\Application\Business\GetBusinessProfile;
use App\Http\Controllers\AuditDisputeController;
use App\Http\Controllers\AuditOperationsController;
use App\Http\Controllers\AuditorBusinessSiteController;
use App\Http\Controllers\AuditorEngagementController;
use App\Http\Controllers\AuditorFlashVisitController;
use App\Http\Controllers\AuditorHomeController;
use App\Http\Controllers\AuditorHomeVersionController;
use App\Http\Controllers\AuditorInvestorPerkController;
use App\Http\Controllers\AuditorJobsController;
use App\Http\Controllers\AuditorNoticesController;
use App\Http\Controllers\AuditorPerkClaimController;
use App\Http\Controllers\AuditorPortfolioController;
use App\Http\Controllers\AuditorProcedureController;
use App\Http\Controllers\AuditorProfileController;
use App\Http\Controllers\AuditorStatementVerificationController;
use App\Http\Controllers\AuditSealVerificationController;
use App\Http\Controllers\BusinessAcademyController;
use App\Http\Controllers\BusinessApplicationController;
use App\Http\Controllers\BusinessApplicationDraftController;
use App\Http\Controllers\BusinessAuditReportController;
use App\Http\Controllers\BusinessComplaintController;
use App\Http\Controllers\BusinessContactController;
use App\Http\Controllers\BusinessHomeController;
use App\Http\Controllers\BusinessInvestorPerkController;
use App\Http\Controllers\BusinessMapVisibilityController;
use App\Http\Controllers\BusinessMonthlyFiguresController;
use App\Http\Controllers\BusinessNoticesController;
use App\Http\Controllers\BusinessPayoutAccountController;
use App\Http\Controllers\BusinessPerkCounterController;
use App\Http\Controllers\BusinessProspectusController;
use App\Http\Controllers\BusinessPublicationController;
use App\Http\Controllers\BusinessRepaymentController;
use App\Http\Controllers\BusinessStatementController;
use App\Http\Controllers\BusinessStatementTranscriptionController;
use App\Http\Controllers\BusinessWaitlistController;
use App\Http\Controllers\BusinessWalletController;
use App\Http\Controllers\ChangeFeedController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DashboardVersionController;
use App\Http\Controllers\EmailVerificationCodeController;
use App\Http\Controllers\EnterAppController;
use App\Http\Controllers\IdentityManagementController;
use App\Http\Controllers\InvestorCartCheckoutController;
use App\Http\Controllers\InvestorComplaintController;
use App\Http\Controllers\InvestorDealPhotoController;
use App\Http\Controllers\InvestorDealsController;
use App\Http\Controllers\InvestorHoldingController;
use App\Http\Controllers\InvestorLotController;
use App\Http\Controllers\InvestorMapUsageController;
use App\Http\Controllers\InvestorMarketController;
use App\Http\Controllers\InvestorNearbyAlertController;
use App\Http\Controllers\InvestorNoticesController;
use App\Http\Controllers\InvestorPerkUseController;
use App\Http\Controllers\InvestorPortfolioController;
use App\Http\Controllers\InvestorPrimaryController;
use App\Http\Controllers\InvestorProfileController;
use App\Http\Controllers\InvestorProspectusController;
use App\Http\Controllers\InvestorProspectusPdfController;
use App\Http\Controllers\InvestorRiskAcknowledgementController;
use App\Http\Controllers\InvestorSecondaryController;
use App\Http\Controllers\InvestorVerificationController;
use App\Http\Controllers\InvestorWalletController;
use App\Http\Controllers\LegalDocumentController;
use App\Http\Controllers\PulseController;
use App\Http\Controllers\RoleAccessRequestController;
use App\Http\Controllers\RoleApplicationController;
use App\Http\Controllers\RoleBookmarkController;
use App\Http\Controllers\RoleHomeController;
use App\Http\Controllers\SiteController;
use App\Http\Controllers\StaffAccountFreezeController;
use App\Http\Controllers\StaffAccountRecoveryController;
use App\Http\Controllers\StaffActivityController;
use App\Http\Controllers\StaffApplicationReleaseController;
use App\Http\Controllers\StaffArrearsController;
use App\Http\Controllers\StaffAuditOperationsController;
use App\Http\Controllers\StaffAuditorDirectoryController;
use App\Http\Controllers\StaffAuditReportController;
use App\Http\Controllers\StaffBroadcastController;
use App\Http\Controllers\StaffBusinessDirectoryController;
use App\Http\Controllers\StaffCartReleaseController;
use App\Http\Controllers\StaffComplaintController;
use App\Http\Controllers\StaffCoverageController;
use App\Http\Controllers\StaffDashboardController;
use App\Http\Controllers\StaffDirectoryController;
use App\Http\Controllers\StaffDisbursementController;
use App\Http\Controllers\StaffExceptionActionController;
use App\Http\Controllers\StaffExceptionsController;
use App\Http\Controllers\StaffHomeController;
use App\Http\Controllers\StaffInstitutionDirectoryController;
use App\Http\Controllers\StaffInvestorDirectoryController;
use App\Http\Controllers\StaffInvestorVerificationController;
use App\Http\Controllers\StaffLedgerController;
use App\Http\Controllers\StaffLedgerCorrectionController;
use App\Http\Controllers\StaffLegalTextController;
use App\Http\Controllers\StaffMapPerksController;
use App\Http\Controllers\StaffMarketBalanceController;
use App\Http\Controllers\StaffMessagingController;
use App\Http\Controllers\StaffNotesController;
use App\Http\Controllers\StaffPartnerPayController;
use App\Http\Controllers\StaffPaymentsController;
use App\Http\Controllers\StaffPersonalDataController;
use App\Http\Controllers\StaffPlatformFeatureController;
use App\Http\Controllers\StaffPlatformPauseController;
use App\Http\Controllers\StaffPolicyChangeController;
use App\Http\Controllers\StaffPrimaryMarketController;
use App\Http\Controllers\StaffRaiseFlowController;
use App\Http\Controllers\StaffReconciliationController;
use App\Http\Controllers\StaffRepaymentsController;
use App\Http\Controllers\StaffRoleApplicationController;
use App\Http\Controllers\StaffSandboxMeasuresController;
use App\Http\Controllers\StaffScreeningMatchController;
use App\Http\Controllers\StaffSearchController;
use App\Http\Controllers\StaffSecondaryMarketController;
use App\Http\Controllers\StaffSectionController;
use App\Http\Controllers\StaffServicingController;
use App\Http\Controllers\StaffStagingMailTesterController;
use App\Http\Controllers\StaffSystemHealthController;
use App\Http\Controllers\StaffTaskController;
use App\Http\Controllers\StaffUserDirectoryController;
use App\Http\Middleware\EnsureStagingMailTesterAccess;
use App\Http\Middleware\RedirectBrowserVisit;
use App\Http\Middleware\RefuseRetiredCart;
use Illuminate\Support\Facades\Route;

Route::get('/', [SiteController::class, 'index'])->name('home');
Route::get('join', [SiteController::class, 'join'])->name('site.join');

Route::middleware('throttle:60,1')->group(function (): void {
    Route::get('terms', [LegalDocumentController::class, 'show'])->defaults('document', 'terms')->name('legal.terms');
    Route::get('privacy', [LegalDocumentController::class, 'show'])->defaults('document', 'privacy')->name('legal.privacy');
    Route::get('disclaimers', [LegalDocumentController::class, 'show'])->defaults('document', 'disclaimers')->name('legal.disclaimers');
});

Route::middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('legal')->name('legal.')->group(function (): void {
    Route::get('review', [LegalDocumentController::class, 'review'])->name('review');
    Route::post('review', [LegalDocumentController::class, 'accept'])->name('accept');
});

Route::get('audit-seals/{report}', AuditSealVerificationController::class)->whereUlid('report')
    ->middleware(['throttle:60,1', 'cache.headers:no_store'])->name('audit.seals.verify');

Route::middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('business')->name('business.audit-reports.')->group(function (): void {
    Route::get('audit-report-operations/{request_id}', [BusinessAuditReportController::class, 'operation'])->whereUuid('request_id')->name('operations.show');
    Route::get('{business}/audit-reports/{report}', [BusinessAuditReportController::class, 'show'])->whereUlid(['business', 'report'])->name('show');
    Route::post('{business}/audit-reports/{report}/cosign', [BusinessAuditReportController::class, 'cosign'])->whereUlid(['business', 'report'])->name('cosign');
    Route::post('{business}/audit-reports/{report}/dispute', [AuditDisputeController::class, 'dispute'])->whereUlid(['business', 'report'])->name('dispute');
    Route::get('{business}/audit-reports/{report}/dispute/proofs/{proof}', [AuditDisputeController::class, 'proof'])->whereUlid(['business', 'report', 'proof'])->defaults('review_role', 'business')->name('disputes.proofs.show');
});

Route::post('email/verify-code', [EmailVerificationCodeController::class, 'store'])
    ->middleware(['auth', 'throttle:6,1'])->name('verification.code');

Route::get('pulse', [PulseController::class, 'index'])->name('pulse');

Route::middleware('throttle:60,1')->group(function () {
    Route::post('pulse/investor/preview', [PulseController::class, 'previewInvestor'])->name('pulse.investor.preview');
    Route::post('pulse/business/preview', [PulseController::class, 'previewBusiness'])->name('pulse.business.preview');
});

Route::middleware('throttle:10,1')->group(function () {
    Route::post('pulse/investor', [PulseController::class, 'storeInvestor'])->name('pulse.investor.store');
    Route::post('pulse/business', [PulseController::class, 'storeBusiness'])->name('pulse.business.store');
});

Route::middleware('throttle:10,1')->group(function () {
    Route::post('investor', [SiteController::class, 'storeInvestor'])->name('site.investor.store');
    Route::post('business', [SiteController::class, 'storeBusiness'])->name('site.business.store');
    Route::post('waitlist', [SiteController::class, 'storeWaitlist'])->name('site.waitlist.store');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::get('dashboard/version', DashboardVersionController::class)->middleware('throttle:40,1')->name('dashboard.version');
    Route::get('enter', EnterAppController::class)->name('enter');
    Route::get('investor', RoleHomeController::class)->name('investor.home');
    Route::get('business', RoleHomeController::class)->middleware(['throttle:60,1', 'cache.headers:private;no_store'])->name('business.home');
    Route::get('auditor', AuditorHomeController::class)->middleware(['throttle:60,1', 'cache.headers:private;no_store'])->name('auditor.home');
    Route::get('auditor/version', AuditorHomeVersionController::class)->middleware('throttle:40,1')->name('auditor.home.version');
    Route::get('admin', StaffHomeController::class)->name('admin.home');
    Route::get('auditor/profile', [AuditorProfileController::class, 'show'])->name('auditor.profile');
});

// Switching from Investor to Business representative or Auditor, once the person's own KYC is sent.
Route::middleware(['auth', 'verified', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('role')->name('role-application.')->group(function (): void {
    Route::get('/', [RoleApplicationController::class, 'show'])->name('show');
    Route::post('steps', [RoleApplicationController::class, 'save'])->name('save');
    Route::post('documents', [RoleApplicationController::class, 'upload'])->name('upload');
    Route::get('documents/{slot}', [RoleApplicationController::class, 'document'])->where('slot', '[a-z_]+|id:[A-Z0-9]{6,16}')->name('document');
    Route::post('submit', [RoleApplicationController::class, 'submit'])->name('submit');
});

Route::middleware(['auth', 'verified', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('investor')->name('investor.')->group(function (): void {
    Route::get('deals', [InvestorDealsController::class, 'index'])->name('deals');
    Route::get('verification', [InvestorVerificationController::class, 'show'])->name('verification');
    Route::post('verification/steps', [InvestorVerificationController::class, 'save'])->name('verification.save');
    Route::post('verification/documents', [InvestorVerificationController::class, 'upload'])->name('verification.upload');
    Route::get('verification/documents/{side}', [InvestorVerificationController::class, 'document'])->whereIn('side', ['front', 'back', 'selfie', 'certificate'])
        ->name('verification.document');
    Route::post('verification/submit', [InvestorVerificationController::class, 'submit'])->name('verification.submit');
    Route::get('verified', [InvestorProfileController::class, 'verified'])->name('verified');
    Route::get('portfolio', [InvestorPortfolioController::class, 'show'])->name('portfolio');
    Route::get('holdings/{holding}', [InvestorHoldingController::class, 'show'])->whereUlid('holding')->name('holdings.show');
    Route::get('lots/{lot}', [InvestorLotController::class, 'show'])->whereUlid('lot')->name('lots.show');
    Route::get('profile', [InvestorProfileController::class, 'show'])->name('profile');
    Route::post('profile/linked-accounts', [InvestorProfileController::class, 'link'])->name('profile.link');
    Route::post('profile/linked-accounts/{method}/unlink', [InvestorProfileController::class, 'unlink'])->whereUlid('method')->name('profile.unlink');
    Route::post('profile/automatic-investing', [InvestorProfileController::class, 'saveAutomation'])->name('profile.automation');
    Route::post('profile/automatic-investing/standby/{standby}/cancel', [InvestorProfileController::class, 'cancelStandby'])->whereUlid('standby')->name('profile.standby_cancel');
    Route::post('complaints', [InvestorComplaintController::class, 'store'])->name('complaints.store');
    Route::post('complaints/{complaint}/messages', [InvestorComplaintController::class, 'reply'])->whereUlid('complaint')->name('complaints.reply');
    Route::get('market', [InvestorMarketController::class, 'market'])->name('market');
    Route::post('market/listings', [InvestorSecondaryController::class, 'list'])->name('market_list');
    Route::post('market/listings/{listing}/reserve', [InvestorSecondaryController::class, 'reserve'])->whereUlid('listing')->name('market_reserve');
    Route::post('market/listings/{listing}/settle', [InvestorSecondaryController::class, 'settle'])->whereUlid('listing')->name('market_settle');
    Route::post('market/listings/{listing}/withdraw', [InvestorSecondaryController::class, 'withdraw'])->whereUlid('listing')->name('market_withdraw');
    Route::get('cart', [InvestorMarketController::class, 'cart'])->name('cart');
    Route::post('deals/{campaign}/cart', [InvestorMarketController::class, 'addToCart'])->whereUlid('campaign')->name('cart_add')->middleware(RefuseRetiredCart::class);
    Route::post('cart/{campaign}/units', [InvestorMarketController::class, 'changeCartUnits'])->whereUlid('campaign')->name('cart_units')->middleware(RefuseRetiredCart::class);
    Route::post('cart/{campaign}/remove', [InvestorMarketController::class, 'removeFromCart'])->whereUlid('campaign')->name('cart_remove');
    Route::post('cart/quote', [InvestorCartCheckoutController::class, 'quote'])->name('cart_quote')->middleware(RefuseRetiredCart::class);
    Route::post('cart/reservations', [InvestorCartCheckoutController::class, 'reserve'])->name('cart_reserve')->middleware(RefuseRetiredCart::class);
    Route::get('cart/reservations/{checkout}', [InvestorCartCheckoutController::class, 'reservation'])->whereUlid('checkout')->name('cart_reservation');
    Route::post('cart/reservations/{checkout}/confirm', [InvestorCartCheckoutController::class, 'confirm'])->whereUlid('checkout')->name('cart_confirm')->middleware(RefuseRetiredCart::class);
    Route::post('cart/reservations/{checkout}/release', [InvestorCartCheckoutController::class, 'release'])->whereUlid('checkout')->name('cart_release');
    Route::get('cart/operations/{request_id}', [InvestorCartCheckoutController::class, 'operation'])->whereUuid('request_id')->name('cart_operation');
    Route::get('deals/{campaign}', [InvestorDealsController::class, 'show'])->whereUlid('campaign')->name('deals.show');
    Route::get('deals/{campaign}/checkout', [InvestorDealsController::class, 'checkout'])->whereUlid('campaign')->name('checkout');
    Route::get('deals/{campaign}/prospectus', InvestorProspectusController::class)->whereUlid('campaign')->name('deals.prospectus');
    Route::get('deals/{campaign}/prospectus.pdf', InvestorProspectusPdfController::class)->whereUlid('campaign')->name('deals.prospectus_pdf');
    Route::get('wallet', [InvestorWalletController::class, 'show'])->name('wallet');
    Route::get('wallet/statement.{format}', [InvestorWalletController::class, 'statement'])->whereIn('format', ['csv', 'pdf'])->name('wallet.statement');
    Route::post('wallet/deposits', [InvestorWalletController::class, 'deposit'])->name('wallet.deposit');
    Route::post('wallet/withdrawals', [InvestorWalletController::class, 'withdraw'])->name('wallet.withdraw');
    Route::post('wallet/sale-proceeds/transfers', [InvestorWalletController::class, 'moveSaleProceeds'])->name('wallet.sale_proceeds.move');
    Route::get('wallet-operations/{request_id}', [InvestorWalletController::class, 'operation'])->whereUuid('request_id')->name('wallet.operations.show');
    Route::get('risk-statements', [InvestorRiskAcknowledgementController::class, 'show'])->name('risks.show');
    Route::post('risk-statements/acknowledgements', [InvestorRiskAcknowledgementController::class, 'store'])->name('risks.acknowledge');
    Route::get('notices', [InvestorNoticesController::class, 'index'])->middleware(RedirectBrowserVisit::class.':investor.home')->name('notices');
    Route::post('notices/read-all', [InvestorNoticesController::class, 'readAll'])->name('notices.read_all');
    Route::post('notices/{notice}/read', [InvestorNoticesController::class, 'read'])->whereUlid('notice')->name('notices.read');
    Route::post('deals/{campaign}/reservations', [InvestorPrimaryController::class, 'reserve'])->whereUlid('campaign')->name('primary.reserve');
    Route::post('reservations/{reservation}/confirm', [InvestorPrimaryController::class, 'confirm'])->whereUlid('reservation')->name('primary.confirm');
    Route::post('reservations/{reservation}/release', [InvestorPrimaryController::class, 'release'])->whereUlid('reservation')->name('primary.release');
    Route::get('commitments/{commitment}', [InvestorPrimaryController::class, 'commitment'])->whereUlid('commitment')->name('commitments.show');
    Route::post('commitments/{commitment}/cancel', [InvestorPrimaryController::class, 'cancel'])->whereUlid('commitment')->name('primary.cancel');
    Route::get('deals/{campaign}/primary-operations/{request_id}', [InvestorPrimaryController::class, 'operation'])->whereUlid('campaign')->whereUuid('request_id')
        ->name('primary.operations.show');
});

// Published Business photos load many to a page and may be cached, so they sit outside the no-store Investor group.
Route::middleware(['auth', 'verified', 'throttle:600,1'])->prefix('investor')->name('investor.')->group(function (): void {
    Route::get('deals/{campaign}/photos/{photo}', InvestorDealPhotoController::class)->whereUlid(['campaign', 'photo'])->name('deals.photo');
});

Route::middleware(['auth', 'throttle:60,1'])->prefix('auditor')->name('auditor.')->group(function (): void {
    Route::get('notices', [AuditorNoticesController::class, 'index'])->middleware(['cache.headers:private;no_store', RedirectBrowserVisit::class.':auditor.home'])->name('notices');
    Route::post('notices/read-all', [AuditorNoticesController::class, 'readAll'])->middleware('cache.headers:private;no_store')->name('notices.read_all');
    Route::post('notices/{notice}/read', [AuditorNoticesController::class, 'read'])->whereUlid('notice')->middleware('cache.headers:private;no_store')->name('notices.read');
    Route::post('jobs/{assignment}/report', [AuditorProcedureController::class, 'start'])->where('assignment', '[0-9a-z]{26}')->middleware('cache.headers:private;no_store')->name('reports.start');
    Route::get('report-operations/{request_id}', [AuditorProcedureController::class, 'operation'])->whereUuid('request_id')->middleware('cache.headers:private;no_store')->name('reports.operations.show');
    Route::post('reports/{report}/dispute/uphold', [AuditDisputeController::class, 'uphold'])->whereUlid('report')->middleware('cache.headers:private;no_store')->name('reports.disputes.uphold');
    Route::get('reports/{report}/dispute/proofs/{proof}', [AuditDisputeController::class, 'proof'])->whereUlid(['report', 'proof'])->middleware('cache.headers:private;no_store')->defaults('review_role', 'auditor')->name('reports.disputes.proofs.show');
    Route::get('reports/{report}', [AuditorProcedureController::class, 'show'])->where('report', '[0-9a-z]{26}')->middleware('cache.headers:private;no_store')->name('reports.show');
    Route::get('reports/{report}/statements/{document}', [AuditorProcedureController::class, 'statement'])->where(['report' => '[0-9a-z]{26}', 'document' => '[0-9a-z]{26}'])->middleware('cache.headers:private;no_store')->name('reports.statements.show');
    Route::get('reports/{report}/ledgers/{document}', [AuditorProcedureController::class, 'ledger'])->where(['report' => '[0-9a-z]{26}', 'document' => '[0-9a-z]{26}'])->middleware('cache.headers:private;no_store')->name('reports.ledgers.show');
    Route::post('reports/{report}/steps', [AuditorProcedureController::class, 'save'])->where('report', '[0-9a-z]{26}')->middleware('cache.headers:private;no_store')->name('reports.save');
    Route::post('reports/{report}/step-up', [AuditorProcedureController::class, 'stepUp'])->where('report', '[0-9a-z]{26}')->middleware(['throttle:audit-step-up', 'cache.headers:private;no_store'])->name('reports.step-up');
    Route::post('reports/{report}/seal', [AuditorProcedureController::class, 'seal'])->where('report', '[0-9a-z]{26}')->middleware('cache.headers:private;no_store')->name('reports.seal');
    Route::post('reports/{report}/request-changes', [AuditorProcedureController::class, 'requestChanges'])->where('report', '[0-9a-z]{26}')->middleware('cache.headers:private;no_store')->name('reports.request-changes');
    Route::post('reports/{report}/reject', [AuditorProcedureController::class, 'reject'])->where('report', '[0-9a-z]{26}')->middleware('cache.headers:private;no_store')->name('reports.reject');
    Route::post('reports/{report}/amend', [AuditorProcedureController::class, 'amend'])->where('report', '[0-9a-z]{26}')->middleware('cache.headers:private;no_store')->name('reports.amend');
    Route::get('engagement', [AuditorEngagementController::class, 'show'])->middleware('cache.headers:private;no_store')->name('engagement.show');
    Route::post('engagement/accept', [AuditorEngagementController::class, 'accept'])->middleware('cache.headers:private;no_store')->name('engagement.accept');
    Route::get('engagement/operations/{request_id}', [AuditorEngagementController::class, 'operation'])->whereUuid('request_id')->middleware('cache.headers:private;no_store')->name('engagement.operations.show');
    Route::get('engagement/documents/{kind}', [AuditorEngagementController::class, 'document'])->whereIn('kind', ['master_services', 'agreed_procedures'])->middleware('cache.headers:private;no_store')->name('engagement.documents.show');
    Route::get('jobs', [AuditorJobsController::class, 'index'])->middleware('cache.headers:private;no_store')->name('jobs.index');
    Route::get('jobs/{assignment}', [AuditorJobsController::class, 'show'])->where('assignment', '[0-9a-z]{26}')->middleware('cache.headers:private;no_store')->name('jobs.show');
    Route::get('conflicts', [AuditorJobsController::class, 'conflicts'])->middleware('cache.headers:private;no_store')->name('conflicts.index');
    Route::get('portfolio', [AuditorPortfolioController::class, 'index'])->middleware('cache.headers:private;no_store')->name('portfolio.index');
    Route::get('jobs/{assignment}/conflict', [AuditorJobsController::class, 'conflict'])->where('assignment', '[0-9a-z]{26}')->middleware('cache.headers:private;no_store')->name('conflicts.show');
    foreach (['accept', 'decline', 'conflict'] as $decision) {
        Route::post('jobs/{assignment}/'.$decision, [AuditorJobsController::class, 'respond'])->where('assignment', '[0-9a-z]{26}')->defaults('decision', $decision)->name('jobs.'.$decision);
    }
    Route::get('assignment-operations/{request_id}', [AuditorJobsController::class, 'operation'])->whereUuid('request_id')->middleware('cache.headers:private;no_store')->name('jobs.operations.show');
    Route::post('jobs/{assignment}/visit', [AuditorFlashVisitController::class, 'step'])->where('assignment', '[0-9a-z]{26}')->middleware('cache.headers:private;no_store')->name('jobs.visit.step');
    Route::post('jobs/{assignment}/visit/photos', [AuditorFlashVisitController::class, 'photo'])->where('assignment', '[0-9a-z]{26}')->middleware('cache.headers:private;no_store')->name('jobs.visit.photos.store');
    Route::get('jobs/{assignment}/visit/photos/{photo}', [AuditorFlashVisitController::class, 'showPhoto'])->where(['assignment' => '[0-9a-z]{26}', 'photo' => '[0-9a-z]{26}'])->middleware('cache.headers:private;no_store')->name('jobs.visit.photos.show');
    Route::post('jobs/{assignment}/sites', [AuditorBusinessSiteController::class, 'store'])->where('assignment', '[0-9a-z]{26}')->middleware('cache.headers:private;no_store')->name('jobs.sites.store');
    Route::post('jobs/{assignment}/sites/{site}/close', [AuditorBusinessSiteController::class, 'close'])->where(['assignment' => '[0-9a-z]{26}', 'site' => '[0-9a-z]{26}'])->middleware('cache.headers:private;no_store')->name('jobs.sites.close');
    Route::post('jobs/{assignment}/perks/{perk}/confirm', [AuditorInvestorPerkController::class, 'confirm'])->where(['assignment' => '[0-9a-z]{26}', 'perk' => '[0-9a-z]{26}'])->middleware('cache.headers:private;no_store')->name('jobs.perks.confirm');
    Route::post('jobs/{assignment}/perk-claims/{claim}/decide', [AuditorPerkClaimController::class, 'decide'])->where(['assignment' => '[0-9a-z]{26}', 'claim' => '[0-9a-z]{26}'])->middleware('cache.headers:private;no_store')->name('jobs.perk-claims.decide');
    Route::post('jobs/{assignment}/perk-pauses/{pause}/resume', [AuditorPerkClaimController::class, 'resume'])->where(['assignment' => '[0-9a-z]{26}', 'pause' => '[0-9a-z]{26}'])->middleware('cache.headers:private;no_store')->name('jobs.perk-pauses.resume');
    Route::get('jobs/{assignment}/statements/{document}', [AuditorStatementVerificationController::class, 'original'])->where(['assignment' => '[0-9a-z]{26}', 'document' => '[0-9a-z]{26}'])->middleware('cache.headers:private;no_store')->name('jobs.statements.show');
    Route::post('jobs/{assignment}/statement-verification', [AuditorStatementVerificationController::class, 'store'])->where('assignment', '[0-9a-z]{26}')->middleware('cache.headers:private;no_store')->name('jobs.verification.store');
    Route::get('statement-operations/{request_id}', [AuditorStatementVerificationController::class, 'operation'])->whereUuid('request_id')->middleware('cache.headers:private;no_store')->name('jobs.verification.operations.show');
    Route::post('accreditation', [AuditorProfileController::class, 'submit'])->name('accreditation.submit');
    Route::post('accreditation/renewal', [AuditorProfileController::class, 'renew'])->name('accreditation.renew');
    Route::post('accreditation/withdrawal', [AuditorProfileController::class, 'withdraw'])->name('accreditation.withdraw');
    Route::get('accreditation/certificates/{certificate}', [AuditorProfileController::class, 'certificate'])
        ->where('certificate', '[0-9a-z]{26}')->name('accreditation.certificates.show');
    Route::post('availability', [AuditorProfileController::class, 'availability'])->name('availability.update');
    Route::post('address', [AuditorProfileController::class, 'address'])->name('address.update');
    Route::post('independence/{business}', [AuditorProfileController::class, 'independence'])->whereUlid('business')->name('independence.declare');
    Route::get('operations/{request_id}', [AuditorProfileController::class, 'operation'])->whereUuid('request_id')->name('operations.show');
});

Route::middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('business')->name('business.repayments.')->group(function (): void {
    Route::get('{business}/repayments', [BusinessRepaymentController::class, 'show'])->whereUlid('business')->name('show');
    Route::post('{business}/repayments', [BusinessRepaymentController::class, 'pay'])->whereUlid('business')->name('pay');
    Route::post('{business}/repayments/visit-ready', [BusinessRepaymentController::class, 'tick'])->whereUlid('business')->name('visit-ready.tick');
    Route::get('{business}/repayment-operations/{request_id}', [BusinessRepaymentController::class, 'operation'])->whereUlid('business')->whereUuid('request_id')->name('operations.show');
});

Route::post('business/{business}/waitlist/leave', [BusinessWaitlistController::class, 'leave'])->middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])
    ->whereUlid('business')->name('business.waitlist.leave');
Route::get('business/{business}', [BusinessHomeController::class, 'show'])->middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])
    ->whereUlid('business')->name('business.show');

Route::middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('business')->name('business.')->group(function (): void {
    Route::get('{business}/reports', [BusinessHomeController::class, 'reports'])->whereUlid('business')->name('reports');
    Route::get('{business}/readiness', [BusinessHomeController::class, 'readiness'])->whereUlid('business')->name('readiness');
    Route::get('{business}/market', [BusinessHomeController::class, 'market'])->whereUlid('business')->name('market');
    Route::get('{business}/profile/{section?}', [BusinessHomeController::class, 'profile'])->whereUlid('business')
        ->whereIn('section', GetBusinessProfile::SECTIONS)->name('profile');
    Route::put('{business}/profile/company', [BusinessContactController::class, 'update'])->whereUlid('business')->name('profile.company');
    Route::put('{business}/profile/map', [BusinessMapVisibilityController::class, 'update'])->whereUlid('business')->name('profile.map');
    Route::post('{business}/profile/linked-accounts', [BusinessPayoutAccountController::class, 'link'])->whereUlid('business')->name('profile.link');
    Route::post('{business}/profile/linked-accounts/{method}/unlink', [BusinessPayoutAccountController::class, 'unlink'])->whereUlid(['business', 'method'])
        ->name('profile.unlink');
    Route::post('{business}/complaints', [BusinessComplaintController::class, 'store'])->whereUlid('business')->name('complaints.store');
    Route::post('{business}/complaints/{complaint}/messages', [BusinessComplaintController::class, 'reply'])->whereUlid(['business', 'complaint'])
        ->name('complaints.reply');
    Route::get('{business}/rating', [BusinessHomeController::class, 'rating'])->whereUlid('business')->name('rating');
    Route::get('{business}/audit-prep', [BusinessHomeController::class, 'auditPrep'])->whereUlid('business')->name('audit-prep');
    Route::get('{business}/monthly-figures', [BusinessMonthlyFiguresController::class, 'show'])->whereUlid('business')->name('monthly-figures.show');
    Route::post('{business}/monthly-figures', [BusinessMonthlyFiguresController::class, 'store'])->whereUlid('business')->name('monthly-figures.store');
    Route::get('{business}/academy', [BusinessAcademyController::class, 'index'])->whereUlid('business')->name('academy');
    Route::get('{business}/academy/{module}', [BusinessAcademyController::class, 'show'])->whereUlid('business')->where('module', '[a-z_]{1,40}')->name('academy.module');
    Route::post('{business}/academy/{module}', [BusinessAcademyController::class, 'store'])->whereUlid('business')->where('module', '[a-z_]{1,40}')->name('academy.submit');
    Route::post('{business}/statements', [BusinessStatementController::class, 'upload'])->whereUlid('business')->name('statements.upload');
    Route::get('{business}/statements/transcription', [BusinessStatementTranscriptionController::class, 'page'])->whereUlid('business')->name('statements.transcription.show');
    Route::post('{business}/statements/transcription', [BusinessStatementTranscriptionController::class, 'save'])->whereUlid('business')->name('statements.transcription.save');
    Route::get('{business}/statements/{document}', [BusinessStatementController::class, 'show'])->whereUlid(['business', 'document'])->name('statements.show');
});

Route::middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('business')->name('business.notices.')->group(function (): void {
    Route::get('{business}/notices', [BusinessNoticesController::class, 'index'])->whereUlid('business')->middleware(RedirectBrowserVisit::class.':business.show')->name('index');
    Route::post('{business}/notices/read-all', [BusinessNoticesController::class, 'readAll'])->whereUlid('business')->name('read_all');
    Route::post('{business}/notices/{notice}/read', [BusinessNoticesController::class, 'read'])->whereUlid(['business', 'notice'])->name('read');
});

Route::middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('business')->name('business.wallet.')->group(function (): void {
    Route::get('{business}/wallet', [BusinessWalletController::class, 'show'])->whereUlid('business')->name('show');
    Route::get('{business}/wallet/statement.{format}', [BusinessWalletController::class, 'statement'])->whereUlid('business')->whereIn('format', ['csv', 'pdf'])->name('statement');
    Route::post('{business}/wallet/deposits', [BusinessWalletController::class, 'deposit'])->whereUlid('business')->name('deposit');
    Route::post('{business}/wallet/withdrawals', [BusinessWalletController::class, 'withdraw'])->whereUlid('business')->name('withdraw');
    Route::get('{business}/wallet-operations/{request_id}', [BusinessWalletController::class, 'operation'])->whereUlid('business')->whereUuid('request_id')->name('operations.show');
});

Route::middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('business')->name('business.applications.')->group(function (): void {
    Route::get('application-operations/{request_id}', [BusinessApplicationController::class, 'operation'])->whereUuid('request_id')->name('operations.show');
    Route::post('{business}/applications', [BusinessApplicationController::class, 'create'])->whereUlid('business')->name('create');
    Route::get('{business}/applications/{application}', [BusinessApplicationController::class, 'show'])->whereUlid(['business', 'application'])->name('show');
    foreach (['save', 'evaluate', 'submit'] as $command) {
        Route::post('{business}/applications/{application}/'.$command, [BusinessApplicationController::class, $command])->whereUlid(['business', 'application'])->name($command);
    }
    Route::get('{business}/applications/{application}/prospectus', [BusinessProspectusController::class, 'show'])->whereUlid(['business', 'application'])->name('prospectus.show');
    Route::put('{business}/applications/{application}/prospectus', [BusinessProspectusController::class, 'save'])->whereUlid(['business', 'application'])->name('prospectus.save');
    Route::post('{business}/applications/{application}/prospectus/documents', [BusinessProspectusController::class, 'upload'])->whereUlid(['business', 'application'])->name('prospectus.documents.store');
    Route::post('{business}/applications/{application}/prospectus/sign', [BusinessProspectusController::class, 'sign'])->whereUlid(['business', 'application'])->name('prospectus.sign');
    Route::put('{business}/applications/{application}/perk', [BusinessInvestorPerkController::class, 'update'])->whereUlid(['business', 'application'])->name('perk.update');
    Route::delete('{business}/applications/{application}/perk', [BusinessInvestorPerkController::class, 'destroy'])->whereUlid(['business', 'application'])->name('perk.destroy');
    Route::delete('{business}/applications/{application}', [BusinessApplicationDraftController::class, 'destroy'])->whereUlid(['business', 'application'])->name('destroy');
});

Route::middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('admin/audit-assignments')->name('staff.audit.')->group(function (): void {
    Route::get('operations/{request_id}', [AuditOperationsController::class, 'operation'])->whereUuid('request_id')->name('operations.show');
    Route::get('dispute-operations/{request_id}', [AuditDisputeController::class, 'operation'])->whereUuid('request_id')->name('disputes.operations.show');
    Route::get('{assignment}/reports/{report}/dispute', [AuditDisputeController::class, 'show'])->whereUlid(['assignment', 'report'])->name('disputes.show');
    Route::get('{assignment}/reports/{report}/dispute/proofs/{proof}', [AuditDisputeController::class, 'proof'])->whereUlid(['assignment', 'report', 'proof'])->defaults('review_role', 'staff')->name('disputes.proofs.show');
    foreach (['escalate', 'resolve'] as $decision) {
        Route::post('{assignment}/reports/{report}/dispute/'.$decision, [AuditDisputeController::class, 'resolve'])->whereUlid(['assignment', 'report'])->defaults('decision_kind', $decision)->name('disputes.'.$decision);
    }
    Route::get('{assignment}/visit/photos/{photo}', [AuditorFlashVisitController::class, 'staffPhoto'])->where(['assignment' => '[0-9a-z]{26}', 'photo' => '[0-9a-z]{26}'])->name('visit.photo');
    Route::get('{assignment}', [AuditOperationsController::class, 'show'])->where('assignment', '[0-9a-z]{26}')->middleware(RedirectBrowserVisit::class.':staff.dashboard')->name('show');
    foreach (['redispatch', 'close'] as $decision) {
        Route::post('{assignment}/'.$decision, [AuditOperationsController::class, 'resolve'])->where('assignment', '[0-9a-z]{26}')->defaults('decision', $decision)->name($decision);
    }
});

Route::middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('admin/disbursements')->name('staff.disbursements.')->group(function (): void {
    Route::get('/', [StaffDisbursementController::class, 'index'])->name('index');
    Route::get('operations/{request_id}', [StaffDisbursementController::class, 'operation'])->whereUuid('request_id')->name('operations.show');
    Route::get('{disbursement}', [StaffDisbursementController::class, 'show'])->whereUlid('disbursement')->name('show');
    foreach (['hold' => 'hold', 'release-hold' => 'release_hold', 'requery' => 'requery'] as $path => $command) {
        Route::post('{disbursement}/'.$path, [StaffDisbursementController::class, 'command'])->whereUlid('disbursement')->defaults('command', $command)->name($path);
    }
});

Route::middleware(['auth', 'throttle:60,1'])->prefix('identity')->name('identity.')->group(function (): void {
    Route::post('people/resolve', [IdentityManagementController::class, 'resolvePerson'])->name('people.resolve');
    Route::post('staff-people', [IdentityManagementController::class, 'staffPerson'])->name('staff-people.record');
    Route::post('memberships', [IdentityManagementController::class, 'membership'])->name('memberships.update');
    Route::post('active-role', [IdentityManagementController::class, 'selectRole'])->name('active-role.store');
    Route::post('investor-access', [IdentityManagementController::class, 'addInvestor'])->name('investor-access.store');
    Route::post('access-requests', [RoleAccessRequestController::class, 'store'])->name('access-requests.store');
    Route::get('roles/{role}', [IdentityManagementController::class, 'role'])->name('roles.show');
    Route::get('bookmarks/{role}', [RoleBookmarkController::class, 'show'])->name('bookmarks.show');
    Route::post('bookmarks', [RoleBookmarkController::class, 'store'])->name('bookmarks.store');
    Route::get('roles/{role}/resume', [RoleBookmarkController::class, 'resume'])->name('roles.resume');
});

require __DIR__.'/settings.php';

require __DIR__.'/preview.php';

Route::middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->group(function (): void {
    Route::get('admin/application-operations/{request_id}', [StaffApplicationReleaseController::class, 'operation'])
        ->whereUuid('request_id')->name('staff.applications.operations.show');
    Route::get('admin/applications', [StaffApplicationReleaseController::class, 'index'])->name('staff.applications.index');
    Route::get('admin/applications/{application}', [StaffApplicationReleaseController::class, 'show'])
        ->whereUlid('application')->middleware(RedirectBrowserVisit::class.':staff.applications.index,application')->name('staff.applications.show');
    Route::post('admin/applications/{application}/release', [StaffApplicationReleaseController::class, 'release'])
        ->whereUlid('application')->name('staff.applications.release');
    Route::get('business/{business}/applications/{application}/publish', [BusinessPublicationController::class, 'show'])
        ->whereUlid(['business', 'application'])->name('business.applications.publish.show');
    Route::post('business/{business}/applications/{application}/publish', [BusinessPublicationController::class, 'publish'])
        ->whereUlid(['business', 'application'])->name('business.applications.publish');
    Route::get('business/{business}/campaigns/{campaign}', [BusinessPublicationController::class, 'campaign'])
        ->whereUlid(['business', 'campaign'])->name('business.campaigns.show');
    Route::post('business/{business}/campaigns/{campaign}/cancel', [BusinessPublicationController::class, 'cancel'])
        ->whereUlid(['business', 'campaign'])->name('business.campaigns.cancel');
});

Route::get('admin/notes', StaffNotesController::class)
    ->middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->name('staff.notes.index');

Route::get('admin/tasks', StaffTaskController::class)
    ->middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->name('staff.tasks.index');

// The console's Command+K search asks as staff type, so it keeps its own allowance (25 Dec 2026).
Route::middleware(['auth', 'throttle:console-search', 'cache.headers:private;no_store'])->prefix('admin/search')->name('staff.search.')->group(function (): void {
    Route::get('/', [StaffSearchController::class, 'records'])->name('records');
    Route::get('settings', [StaffSearchController::class, 'settings'])->name('settings');
});

Route::get('admin/audits', StaffAuditOperationsController::class)
    ->middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->name('staff.audits.index');

Route::middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('admin/reports')->name('staff.reports.')->group(function (): void {
    Route::get('/', [StaffAuditReportController::class, 'index'])->name('index');
    Route::post('{assignment}/remind', [StaffAuditReportController::class, 'remind'])->whereUlid('assignment')->name('remind');
    Route::get('{report}/pdf', [StaffAuditReportController::class, 'pdf'])->whereUlid('report')->name('pdf');
});

Route::middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('admin/policies/changes')->name('staff.policies.')->group(function (): void {
    Route::post('/', [StaffPolicyChangeController::class, 'propose'])->name('propose');
    Route::post('{change}/approve', [StaffPolicyChangeController::class, 'approve'])->whereUlid('change')->name('approve');
    Route::post('{change}/reject', [StaffPolicyChangeController::class, 'reject'])->whereUlid('change')->name('reject');
});

Route::get('admin/{section}', [StaffSectionController::class, 'show'])->whereIn('section', array_keys(StaffSectionController::SECTIONS))
    ->middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->name('staff.sections.show');

Route::middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('admin/accounts')->name('staff.accounts.')->group(function (): void {
    Route::post('{party}/freeze', [StaffAccountFreezeController::class, 'freeze'])->whereUlid('party')->name('freeze');
    Route::post('{party}/release', [StaffAccountFreezeController::class, 'release'])->whereUlid('party')->name('release');
});

Route::middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('admin/finance/partner-pay')->name('staff.partner-pay.')->group(function (): void {
    Route::post('{party}/hold', [StaffPartnerPayController::class, 'hold'])->whereUlid('party')->name('hold');
    Route::post('{party}/release', [StaffPartnerPayController::class, 'release'])->whereUlid('party')->name('release');
});

Route::get('admin/investors', [StaffInvestorDirectoryController::class, 'index'])
    ->middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->name('staff.investors.index');
Route::get('admin/investors/{investor}', [StaffInvestorDirectoryController::class, 'show'])->whereUlid('investor')
    ->middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->name('staff.investors.show');

Route::get('admin/users', [StaffUserDirectoryController::class, 'index'])
    ->middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->name('staff.users.index');
Route::post('admin/users/{user}/two-factor-reset', [StaffAccountRecoveryController::class, 'resetTwoFactor'])->whereNumber('user')
    ->middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->name('staff.users.two-factor-reset');
Route::post('admin/users/{user}/email', [StaffAccountRecoveryController::class, 'changeEmail'])->whereNumber('user')
    ->middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->name('staff.users.email');

Route::get('admin/institutions', [StaffInstitutionDirectoryController::class, 'index'])
    ->middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->name('staff.institutions.index');

Route::get('admin/businesses', [StaffBusinessDirectoryController::class, 'index'])
    ->middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->name('staff.businesses.index');
Route::get('admin/businesses/{business}', [StaffBusinessDirectoryController::class, 'show'])->whereUlid('business')
    ->middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->name('staff.businesses.show');
Route::post('admin/businesses/{business}/flash-audit', [StaffBusinessDirectoryController::class, 'flashAudit'])->whereUlid('business')
    ->middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->name('staff.businesses.audit.flash');
Route::post('admin/businesses/{business}/audits/{assignment}/redispatch', [StaffBusinessDirectoryController::class, 'redispatchAudit'])->whereUlid('business')
    ->where('assignment', '[0-9a-z]{26}')->middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->name('staff.businesses.audit.redispatch');
Route::post('admin/businesses/{business}/audits/{assignment}/close', [StaffBusinessDirectoryController::class, 'closeAudit'])->whereUlid('business')
    ->where('assignment', '[0-9a-z]{26}')->middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->name('staff.businesses.audit.close');
Route::post('admin/businesses/{business}/audits/{assignment}/withdraw', [StaffBusinessDirectoryController::class, 'withdrawAudit'])->whereUlid('business')
    ->where('assignment', '[0-9a-z]{26}')->middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->name('staff.businesses.audit.withdraw');
Route::post('admin/businesses/{business}/statement-review', [StaffBusinessDirectoryController::class, 'statementReview'])->whereUlid('business')
    ->middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->name('staff.businesses.audit.statement-review');
Route::post('admin/businesses/onboard', [StaffBusinessDirectoryController::class, 'onboard'])
    ->middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->name('staff.businesses.onboard');

Route::middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('admin/auditors')->name('staff.auditors.')->group(function (): void {
    Route::get('/', [StaffAuditorDirectoryController::class, 'index'])->name('index');
    Route::get('{auditor}', [StaffAuditorDirectoryController::class, 'show'])->whereUlid('auditor')->name('show');
    foreach (['approve', 'reject'] as $decision) {
        Route::post('{party}/licence/'.$decision, [StaffAuditorDirectoryController::class, 'decide'])->whereUlid('party')->defaults('decision', $decision)->name('licence.'.$decision);
    }
    Route::post('{auditor}/independence/{business}', [StaffAuditorDirectoryController::class, 'rule'])->whereUlid(['auditor', 'business'])->name('independence.rule');
});

Route::middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->group(function (): void {
    Route::get('admin/dashboard', StaffDashboardController::class)->name('staff.dashboard');
    Route::get('admin/staff', [StaffDirectoryController::class, 'index'])->name('staff.staff.index');
    Route::post('admin/staff', [StaffDirectoryController::class, 'grant'])->name('staff.staff.grant');
    Route::post('admin/staff/approvals/{proposal}', [StaffDirectoryController::class, 'approve'])->whereUlid('proposal')->name('staff.staff.approve');
    Route::post('admin/staff/{operator}/suspend', [StaffDirectoryController::class, 'access'])->whereNumber('operator')->defaults('enabled', false)->name('staff.staff.suspend');
    Route::post('admin/staff/{operator}/reactivate', [StaffDirectoryController::class, 'access'])->whereNumber('operator')->defaults('enabled', true)->name('staff.staff.reactivate');
    Route::get('admin/activity', [StaffActivityController::class, 'index'])->name('staff.events.index');
    Route::post('admin/activity/exports', [StaffActivityController::class, 'requestExport'])->name('staff.events.exports.request');
    Route::get('admin/activity/exports/{export}', [StaffActivityController::class, 'export'])->whereUuid('export')->name('staff.events.exports.download');
    Route::get('admin/reconciliation', StaffReconciliationController::class)->name('staff.reconciliation.index');
    Route::get('admin/messaging/history', StaffMessagingController::class)->name('staff.messaging.index');
    Route::post('admin/messaging/broadcasts', StaffBroadcastController::class)->name('staff.messaging.broadcast');
    Route::get('admin/ledger', StaffLedgerController::class)->name('staff.ledger.index');
    Route::post('admin/ledger/{entry}/corrections', StaffLedgerCorrectionController::class)->whereUlid('entry')->name('staff.ledger.correct');
    Route::get('admin/exceptions', StaffExceptionsController::class)->name('staff.exceptions.index');
    Route::post('admin/exceptions/cart-releases/{checkout}/retry', StaffCartReleaseController::class)->whereUlid('checkout')->name('staff.exceptions.cart-releases.retry');
    Route::post('admin/exceptions/screening/{match}/confirm', StaffScreeningMatchController::class)->whereUlid('match')->name('staff.exceptions.screening.confirm');
    Route::post('admin/exceptions/{kind}/{subject}/assign', [StaffExceptionActionController::class, 'assign'])
        ->where(['kind' => '[a-z_]{1,16}', 'subject' => '[0-9a-z]{1,64}'])->name('staff.exceptions.assign');
    Route::post('admin/exceptions/{kind}/{subject}/escalate', [StaffExceptionActionController::class, 'escalate'])
        ->where(['kind' => '[a-z_]{1,16}', 'subject' => '[0-9a-z]{1,64}'])->name('staff.exceptions.escalate');
    Route::post('admin/exceptions/{kind}/{subject}/resolve', [StaffExceptionActionController::class, 'resolve'])
        ->where(['kind' => '[a-z_]{1,16}', 'subject' => '[0-9a-z]{1,64}'])->name('staff.exceptions.resolve');
    Route::post('admin/secondary-market/halt', [StaffSecondaryMarketController::class, 'halt'])->name('staff.secondary.halt');
    Route::post('admin/secondary-market/lift', [StaffSecondaryMarketController::class, 'lift'])->name('staff.secondary.lift');
    Route::post('admin/secondary-market/listings/{listing}/cancel', [StaffSecondaryMarketController::class, 'cancel'])->where('listing', '[0-9A-Za-z]{26}')
        ->name('staff.secondary.listings.cancel');
    Route::post('admin/app-control/pauses', [StaffPlatformPauseController::class, 'pause'])->name('staff.platform.pause');
    Route::post('admin/app-control/pauses/{pause}/resume', [StaffPlatformPauseController::class, 'resume'])->whereUlid('pause')
        ->name('staff.platform.resume');
    Route::post('admin/app-control/features', [StaffPlatformFeatureController::class, 'update'])->name('staff.platform.feature');
    Route::post('admin/app-control/legal-texts', [StaffLegalTextController::class, 'publish'])->name('staff.legal-texts.publish');
    Route::post('admin/app-control/legal-texts/{text}', [StaffLegalTextController::class, 'edit'])
        ->whereIn('text', ['terms', 'privacy', 'disclaimers', 'master_services', 'agreed_procedures'])->name('staff.legal-texts.edit');
    Route::get('admin/primary-market', StaffPrimaryMarketController::class)->name('staff.primary-market.index');
    Route::get('admin/market-balance', StaffMarketBalanceController::class)->name('staff.market-balance.index');
    Route::get('admin/payments', StaffPaymentsController::class)->name('staff.payments.index');
    Route::get('admin/repayments', StaffRepaymentsController::class)->name('staff.repayments.index');
    Route::get('admin/arrears', StaffArrearsController::class)->name('staff.arrears.index');
    Route::get('admin/repayments/data', StaffServicingController::class)->name('staff.repayments.data');
    Route::get('admin/coverage', StaffCoverageController::class)->name('staff.coverage.index');
    Route::get('admin/access-requests', [RoleAccessRequestController::class, 'index'])->name('staff.access-requests.index');
    Route::post('admin/access-requests/{accessRequest}/grant', [RoleAccessRequestController::class, 'grant'])->whereUlid('accessRequest')->name('staff.access-requests.grant');
    Route::post('admin/access-requests/{accessRequest}/decline', [RoleAccessRequestController::class, 'decline'])->whereUlid('accessRequest')->name('staff.access-requests.decline');
    Route::get('admin/complaints', [StaffComplaintController::class, 'index'])->name('staff.complaints.index');
    Route::get('admin/system-health', StaffSystemHealthController::class)->name('staff.system-health.index');
    Route::get('admin/map-perks', StaffMapPerksController::class)->name('staff.map-perks.index');
    Route::get('admin/raise-flow', StaffRaiseFlowController::class)->name('staff.raise-flow.index');
    Route::get('admin/sandbox-measures', StaffSandboxMeasuresController::class)->name('staff.sandbox-measures.index');
    Route::get('admin/personal-data', [StaffPersonalDataController::class, 'index'])->name('staff.personal-data.index');
    Route::post('admin/personal-data', [StaffPersonalDataController::class, 'log'])->name('staff.personal-data.log');
    Route::get('admin/personal-data/{dataRequest}/copy', [StaffPersonalDataController::class, 'copy'])->whereUlid('dataRequest')->name('staff.personal-data.copy');
    Route::post('admin/personal-data/{dataRequest}/complete', [StaffPersonalDataController::class, 'complete'])->whereUlid('dataRequest')->name('staff.personal-data.complete');
    Route::post('admin/personal-data/{dataRequest}/refuse', [StaffPersonalDataController::class, 'refuse'])->whereUlid('dataRequest')->name('staff.personal-data.refuse');
    Route::post('admin/complaints/{complaint}/answers', [StaffComplaintController::class, 'answer'])->whereUlid('complaint')->name('staff.complaints.answer');
    Route::post('admin/complaints/{complaint}/acknowledge', [StaffComplaintController::class, 'acknowledge'])->whereUlid('complaint')->name('staff.complaints.acknowledge');
    Route::post('admin/complaints/{complaint}/escalations', [StaffComplaintController::class, 'escalate'])->whereUlid('complaint')->name('staff.complaints.escalate');
});

Route::middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('admin/role-applications')->name('staff.role-applications.')->group(function (): void {
    Route::get('{application}/documents/{document}', [StaffRoleApplicationController::class, 'document'])
        ->whereUlid(['application', 'document'])->name('document');
    Route::post('{application}/decide', [StaffRoleApplicationController::class, 'decide'])->whereUlid('application')->name('decide');
});

Route::middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('admin/investor-verifications')->name('staff.investor-verifications.')->group(function (): void {
    Route::get('/', [StaffInvestorVerificationController::class, 'index'])->name('index');
    Route::get('{verification}/documents/{document}', [StaffInvestorVerificationController::class, 'document'])
        ->whereUlid(['verification', 'document'])->name('document');
    Route::post('{verification}/approve', [StaffInvestorVerificationController::class, 'approve'])->whereUlid('verification')->name('approve');
    Route::post('{verification}/reject', [StaffInvestorVerificationController::class, 'reject'])->whereUlid('verification')->name('reject');
});

// Staging only (404 elsewhere) and superadmin only, both before any form request validates.
Route::middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store', EnsureStagingMailTesterAccess::class])->prefix('admin/staging-mail-testers')->name('staff.staging-mail-testers.')->group(function (): void {
    Route::get('/', [StaffStagingMailTesterController::class, 'index'])->name('index');
    Route::post('/', [StaffStagingMailTesterController::class, 'store'])->name('store');
    Route::post('{tester}/remove', [StaffStagingMailTesterController::class, 'remove'])->whereUlid('tester')->name('remove');
});

/*
 * The online propagation beacon (S4-E): which of the caller's topics changed, authorized at every
 * read. Polled by open pages, so it has its own per-account limit.
 */
Route::middleware(['auth', 'throttle:changes', 'cache.headers:private;no_store'])->group(function (): void {
    Route::get('changes', [ChangeFeedController::class, 'index'])->name('changes.index');
    Route::get('admin/changes', [ChangeFeedController::class, 'index'])->name('staff.changes.index');
});

Route::middleware(['auth', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('business')->name('business.')->group(function (): void {
    Route::get('{business}/perks', [BusinessPerkCounterController::class, 'show'])->whereUlid('business')->name('perks');
    Route::get('{business}/perks/guide', [BusinessPerkCounterController::class, 'guide'])->whereUlid('business')->name('perks.guide');
    Route::post('{business}/perks/locations/{site}/code', [BusinessPerkCounterController::class, 'replace'])->whereUlid(['business', 'site'])->name('perks.code');
    Route::post('{business}/perks/claims/{claim}/answer', [BusinessPerkCounterController::class, 'answer'])->whereUlid(['business', 'claim'])->name('perks.claims.answer');
});

// BRS v4.1 MAP-R04: nearby alerts. No request carries the Investor's position.
Route::middleware(['auth', 'verified', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('investor/nearby-alerts')->name('investor.nearby.')->group(function (): void {
    Route::put('settings', [InvestorNearbyAlertController::class, 'choose'])->name('choose');
    Route::get('locations', [InvestorNearbyAlertController::class, 'locations'])->name('locations');
    Route::post('/', [InvestorNearbyAlertController::class, 'near'])->middleware('throttle:20,1')->name('near');
    Route::post('{alert}/opened', [InvestorNearbyAlertController::class, 'opened'])->where('alert', '[0-9a-z]{26}')->name('opened');
});
Route::post('investor/portfolio/map-usage', InvestorMapUsageController::class)->middleware(['auth', 'verified', 'throttle:60,1'])->name('investor.map-usage');

Route::get('perk/{token}', [InvestorPerkUseController::class, 'code'])->where('token', '[A-Za-z0-9]{32}')->middleware(['auth', 'throttle:60,1'])->name('perks.code');
Route::middleware(['auth', 'verified', 'throttle:60,1', 'cache.headers:private;no_store'])->prefix('investor/perks')->name('investor.perks.')->group(function (): void {
    Route::get('scan', [InvestorPerkUseController::class, 'scanner'])->name('scan');
    Route::post('uses', [InvestorPerkUseController::class, 'store'])->middleware('throttle:20,1')->name('uses.store');
    Route::get('uses/{use}', [InvestorPerkUseController::class, 'show'])->where('use', '[0-9a-z]{26}')->name('uses.show');
    Route::post('uses/{use}/applied', [InvestorPerkUseController::class, 'apply'])->where('use', '[0-9a-z]{26}')->name('uses.apply');
    Route::post('uses/{use}/claim', [InvestorPerkUseController::class, 'claim'])->where('use', '[0-9a-z]{26}')->middleware('throttle:10,1')->name('uses.claim');
});
