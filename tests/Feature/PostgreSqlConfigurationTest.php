<?php

declare(strict_types=1);

use App\Models\Party;
use App\Models\RoleMembership;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

test('database tests use PostgreSQL with a dedicated nonprivileged owner', function (): void {
    $identity = DB::selectOne('SELECT current_database() AS database, current_user AS username, rolsuper, rolcreatedb, rolcreaterole FROM pg_roles WHERE rolname = current_user');

    expect(DB::connection()->getDriverName())->toBe('pgsql')
        ->and($identity->database)->toBe('rozine_test')
        ->and($identity->username)->toBe('rozine_test')
        ->and($identity->rolsuper)->toBeFalse()
        ->and($identity->rolcreatedb)->toBeFalse()
        ->and($identity->rolcreaterole)->toBeFalse()
        ->and(config('queue.batching.database'))->toBe('pgsql')
        ->and(config('queue.failed.database'))->toBe('pgsql');
    expect(config('database.connections.pgsql.timezone'))->toBe('UTC')
        ->and(DB::selectOne('SHOW TIME ZONE')->TimeZone)->toBe('UTC');
    expect(DB::selectOne('SHOW transaction_isolation')->transaction_isolation)->toBe('read committed')
        ->and(DB::selectOne('SHOW default_transaction_isolation')->default_transaction_isolation)->toBe('read committed');
});

test('the test owner cannot connect to the application or demo database', function (): void {
    $access = DB::selectOne("SELECT has_database_privilege(current_user, 'rozine', 'CONNECT') AS application, has_database_privilege(current_user, 'rozine_demo', 'CONNECT') AS demo");

    expect($access->application)->toBeFalse()
        ->and($access->demo)->toBeFalse();
});

test('the identity migration can be rolled back and reapplied on PostgreSQL', function (): void {
    $permissionSchema = require database_path('migrations/2026_10_29_053409_create_staff_permission_tables.php');
    $permissionData = require database_path('migrations/2026_10_29_053410_migrate_staff_roles_to_permissions.php');

    $migration = require database_path('migrations/2026_09_23_101346_create_identity_parties_and_role_memberships.php');
    $accessMigration = require database_path('migrations/2026_09_23_143859_add_controlled_identity_access.php');
    $navigationMigration = require database_path('migrations/2026_09_24_020204_create_staff_access_and_role_bookmarks.php');
    $staffRolesMigration = require database_path('migrations/2026_09_24_042532_add_roles_to_staff_accounts.php');
    $organizationMigration = require database_path('migrations/2026_09_24_050223_create_verified_organization_identities_table.php');
    $operationsMigration = require database_path('migrations/2026_09_24_052148_create_command_operations_table.php');
    $businessMigration = require database_path('migrations/2026_09_24_053517_create_business_profiles_and_mandates.php');
    $consentMigration = require database_path('migrations/2026_09_24_061212_create_consent_releases_table.php');
    $applicationMigration = require database_path('migrations/2026_09_24_063740_create_business_applications_table.php');
    $statementMigration = require database_path('migrations/2026_09_24_070804_create_statement_evidence_tables.php');
    $openDraftMigration = require database_path('migrations/2026_09_24_075833_add_one_open_draft_constraint_to_business_applications.php');
    $transcriptionMigration = require database_path('migrations/2026_09_24_081222_create_statement_transcriptions_table.php');
    $filenameMigration = require database_path('migrations/2026_09_24_085637_encrypt_statement_original_filenames.php');
    $auditorMigration = require database_path('migrations/2026_09_24_093501_create_auditor_profiles_and_accreditation_history.php');
    $locationMigration = require database_path('migrations/2026_09_24_103630_create_audit_locations_and_history.php');
    $independenceMigration = require database_path('migrations/2026_09_24_110246_create_auditor_independence_reviews_and_history.php');
    $assignmentMigration = require database_path('migrations/2026_09_24_113400_create_audit_assignments_and_conflicts.php');
    $verificationMigration = require database_path('migrations/2026_09_24_124527_create_statement_verifications_table.php');
    $creditMigration = require database_path('migrations/2026_09_25_012151_create_business_credit_snapshots_table.php');
    $quoteMigration = require database_path('migrations/2026_09_25_014242_create_business_application_quotes_table.php');
    $acceptanceMigration = require database_path('migrations/2026_09_25_022105_create_business_application_acceptances.php');
    $reportMigration = require database_path('migrations/2026_09_25_053838_create_audit_reports_and_versions.php');
    $engagementMigration = require database_path('migrations/2026_09_25_070105_create_audit_engagement_releases_and_acceptances.php');
    $sourcePinMigration = require database_path('migrations/2026_09_25_082804_enforce_audit_engagement_source_pins.php');
    $sourceFactsMigration = require database_path('migrations/2026_09_25_102249_create_audit_source_snapshots_table.php');
    $party = Party::factory()->verified()->create();
    $user = User::factory()->for($party)->create();
    RoleMembership::factory()->for($party)->active()->create();
    $accountAttributes = $user->refresh()->getAttributes();
    unset($accountAttributes['party_id'], $accountAttributes['active_membership_id'], $accountAttributes['active_membership_revision'], $accountAttributes['context_revision'], $accountAttributes['login_alerts'], $accountAttributes['closed_email']);

    expect(Schema::hasIndex('users', ['party_id']))->toBeTrue();

    $foreignKeyQuery = "SELECT source.relname, constraint_record.conname, pg_get_constraintdef(constraint_record.oid) AS definition
        FROM pg_constraint constraint_record JOIN pg_class source ON source.oid = constraint_record.conrelid
        WHERE constraint_record.contype = 'f' AND source.relnamespace = current_schema()::regnamespace ORDER BY source.relname, constraint_record.conname";
    $originalForeignKeys = DB::select($foreignKeyQuery);
    // Application closures reference applications by their business key, so they come off first and go back last.
    $applicationClosures = require database_path('migrations/2026_12_04_040000_create_business_application_closures.php');
    // Screening cases reference Business profiles, so they come off first and go back last; their confirmations reference them, so those come off before them.
    $screeningConfirmations = require database_path('migrations/2026_12_04_110000_create_screening_confirmations.php');
    $screeningCases = require database_path('migrations/2026_12_04_060000_create_screening_cases.php');
    // Staff freezes, broadcasts and Audit Partner pay holds reference parties, so they come off first, newest first, and go back last.
    $broadcastToOne = require database_path('migrations/2026_12_04_090000_allow_broadcast_to_one_account.php');
    $partnerPayHolds = require database_path('migrations/2026_12_04_080000_create_partner_pay_holds.php');
    $broadcasts = require database_path('migrations/2026_12_03_220000_create_broadcasts.php');
    $accountFreezes = require database_path('migrations/2026_12_03_160000_create_account_freezes.php');
    // Verified business sites reference audit assignments, Business profiles and users, so they come off first and go back last.
    // The CMA sandbox's feature switches reference users and widen the disbursement fee check, so they come off first and go back last.
    $featureSwitches = require database_path('migrations/2026_12_13_110000_create_platform_feature_switches.php');
    $featureSwitches->down();
    // Platform pauses (BRS v4.2 OD-30) reference Business profiles and users, so they come off first and go back last.
    $platformPauses = require database_path('migrations/2026_12_08_100000_create_platform_pauses.php');
    $platformPauses->down();
    // The Business waitlist references Business profiles.
    $businessWaitlist = require database_path('migrations/2026_12_06_090000_create_business_waitlist.php');
    $businessWaitlist->down();
    // Map usage references users.
    $mapUsage = require database_path('migrations/2026_12_05_190000_create_map_usage.php');
    $mapUsage->down();
    // Nearby alerts reference users and Business profiles.
    $nearbyAlerts = require database_path('migrations/2026_12_05_180000_create_nearby_alerts.php');
    $nearbyAlerts->down();
    $perkClaims = require database_path('migrations/2026_12_05_080000_create_perk_claims_and_pauses.php');
    $perkClaims->down();
    // Scheduled raises reference business application releases and users.
    $scheduledRaises = require database_path('migrations/2026_12_05_140000_create_scheduled_raises.php');
    $scheduledRaises->down();
    // The standby reserve references automatic investing settings.
    $automaticStandby = require database_path('migrations/2026_12_05_160000_create_automatic_standby.php');
    $automaticStandby->down();
    $perkUses = require database_path('migrations/2026_12_05_070000_create_perk_counter_codes_and_uses.php');
    $perkUses->down();
    $investorPerks = require database_path('migrations/2026_12_05_060000_create_investor_perks.php');
    $investorPerks->down();
    $businessSites = require database_path('migrations/2026_12_05_050000_create_business_sites.php');
    $businessSites->down();
    $broadcastToOne->down();
    $partnerPayHolds->down();
    $broadcasts->down();
    $accountFreezes->down();
    $screeningConfirmations->down();
    $screeningCases->down();
    $applicationClosures->down();
    $permissionData->down();
    $permissionSchema->down();
    $sourceFactsMigration->down();
    $sourcePinMigration->down();
    $engagementMigration->down();
    $ledgerMigration = require database_path('migrations/2026_09_25_120136_create_audit_ledger_evidence_tables.php');
    $ledgerAuthority = require database_path('migrations/2026_09_25_130201_enforce_audit_ledger_report_authority.php');
    $decisions = require database_path('migrations/2026_09_25_131948_enforce_audit_report_decisions_and_fresh_amendments.php');
    $signing = require database_path('migrations/2026_09_25_134827_create_audit_report_signing_tables.php');
    $publications = require database_path('migrations/2026_09_25_140638_create_audit_report_publication_tables.php');
    $proofLineage = require database_path('migrations/2026_09_25_154051_enforce_audit_seal_proof_and_publication_lineage.php');
    $monthlyReview = require database_path('migrations/2026_09_26_103442_add_monthly_audit_review_policy.php');
    $exposure = require database_path('migrations/2026_09_26_190340_create_business_exposure_reservations_table.php');
    $campaigns = require database_path('migrations/2026_09_27_054238_create_business_application_releases_and_campaigns.php');
    $closures = require database_path('migrations/2026_09_27_230946_create_business_campaign_closures_table.php');
    $primary = require database_path('migrations/2026_09_28_143756_create_primary_reservation_records.php');
    $primaryCapacity = require database_path('migrations/2026_09_28_151253_enforce_primary_campaign_capacity_and_closure.php');
    $primaryCommands = require database_path('migrations/2026_09_28_152823_bind_primary_evidence_to_command_actors.php');
    $primaryOrdinals = require database_path('migrations/2026_09_28_154941_enforce_primary_ordinal_exclusion.php');
    $primaryWalletBindings = require database_path('migrations/2026_09_28_161335_bind_primary_reservations_to_wallet_holds.php');
    $primaryOutcomes = require database_path('migrations/2026_09_28_163057_require_completed_primary_command_outcomes.php');
    $primarySourceGuard = require database_path('migrations/2026_09_28_165949_reject_unbound_primary_commitment_sources.php');
    $primaryTerminalCash = require database_path('migrations/2026_09_28_175455_bind_primary_terminal_versions_to_cash_movements.php');
    $primaryGuardQuery = "SELECT tgname, pg_get_triggerdef(t.oid) AS definition, pg_get_functiondef(t.tgfoid) AS body FROM pg_trigger t JOIN pg_class c ON c.oid = t.tgrelid WHERE NOT t.tgisinternal AND c.relname IN ('primary_reservations', 'primary_reservation_versions', 'primary_commitments', 'ledger_entries') ORDER BY tgname";
    $primaryGuards = DB::select($primaryGuardQuery);
    $functionQuery = "SELECT p.proname, pg_get_function_identity_arguments(p.oid) AS arguments, pg_get_functiondef(p.oid) AS definition FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = current_schema() AND p.prokind = 'f' AND (p.proname LIKE '%primary%' OR p.proname = 'ledger_entry_balance_check') ORDER BY p.proname, arguments";
    $functions = DB::select($functionQuery);
    $constraintQuery = "SELECT conname, pg_get_constraintdef(oid) AS definition FROM pg_constraint WHERE conrelid IN ('primary_reservations'::regclass, 'primary_reservation_versions'::regclass, 'primary_commitments'::regclass, 'ledger_entries'::regclass) ORDER BY conname";
    $constraints = DB::select($constraintQuery);
    expect(array_column($primaryGuards, 'tgname'))->toContain('primary_reservation_wallet_bound', 'primary_reservation_outcome_bound',
        'primary_version_outcome_bound', 'primary_version_cash_bound', 'ledger_primary_terminal_bound', 'primary_expiry_outcome_bound');
    // Each raise's own unit price binds campaigns to their exposure reservations and rewrites the ordinal guard, so it comes off
    // once the guards are recorded with it in place, before the money model, and goes back last.
    $payoutPrices = require database_path('migrations/2026_12_24_090100_keep_each_payout_unit_price.php');
    $payoutPrices->down();
    $unitPrices = require database_path('migrations/2026_12_24_090000_keep_each_raise_unit_price.php');
    $unitPrices->down();
    // The Sale proceeds wallet references investor wallets and rewrites ledger checks, so it comes off before them (once the
    // ledger guards are recorded with it in place) and goes back last.
    // The BRS v4.1 money model rebinds the fee and ledger checks after the Sale proceeds wallet, so it comes off just before it and goes back last.
    $v41MoneyModel = require database_path('migrations/2026_12_07_120000_add_brs_v41_money_model.php');
    $v41MoneyModel->down();
    $saleProceeds = require database_path('migrations/2026_12_05_040000_add_sale_proceeds_wallet.php');
    $saleProceeds->down();
    $confirmationReceipts = require database_path('migrations/2026_09_28_195022_bind_primary_confirmation_receipts_to_commitments.php');
    $confirmationOperations = require database_path('migrations/2026_09_28_212446_bind_primary_confirmation_operations_to_purchases.php');
    $expiryFailures = require database_path('migrations/2026_09_29_112938_create_primary_expiry_failures_table.php');
    $fundings = require database_path('migrations/2026_09_30_054318_create_primary_campaign_fundings.php');
    $walletLedger = require database_path('migrations/2026_09_28_104818_create_investor_wallet_ledger_tables.php');
    $walletInputs = require database_path('migrations/2026_09_28_104819_create_wallet_deposit_policy_method_and_restriction_tables.php');
    $walletDeposits = require database_path('migrations/2026_09_28_104821_create_wallet_deposit_intent_and_outcome_tables.php');
    $ledgerSeal = require database_path('migrations/2026_09_28_112500_seal_ledger_entries_once_validated.php');
    $primaryPostings = require database_path('migrations/2026_09_28_112902_add_primary_postings_to_wallet_ledger.php');
    $postingAnchors = require database_path('migrations/2026_09_28_140000_bind_primary_postings_to_their_source_anchor.php');
    $depositCreditBinding = require database_path('migrations/2026_09_28_175521_bind_deposit_credits_to_their_intent_amounts.php');
    $disbursements = require database_path('migrations/2026_09_29_100000_create_disbursement_tables.php');
    $holdings = require database_path('migrations/2026_09_29_100100_create_primary_holdings_table.php');
    $walletIssue = require database_path('migrations/2026_09_29_100200_add_primary_issue_to_wallet_ledger.php');
    $staffDisjoint = require database_path('migrations/2026_09_29_100300_keep_staff_accounts_and_parties_disjoint.php');
    $closingAuthority = require database_path('migrations/2026_09_29_100400_bind_disbursement_closing_command_authority.php');
    $closingAuthorityShape = fn (): array => [
        DB::select("SELECT column_name, data_type, udt_name, is_nullable, column_default FROM information_schema.columns
            WHERE table_schema = current_schema() AND table_name = 'disbursement_closings' ORDER BY ordinal_position"),
        DB::select("SELECT conname, pg_get_constraintdef(oid) AS definition FROM pg_constraint
            WHERE conrelid = 'disbursement_closings'::regclass ORDER BY conname"),
        DB::select("SELECT pg_get_triggerdef(oid) AS definition FROM pg_trigger WHERE tgname = 'disbursement_closings_authority'"),
        DB::select("SELECT pg_get_functiondef(oid) AS definition FROM pg_proc WHERE proname = 'authenticate_disbursement_closing_authority'")];
    $originalClosingAuthority = $closingAuthorityShape();
    $holdingBinding = require database_path('migrations/2026_09_30_084737_bind_primary_holdings_to_retained_commitments.php');
    $holdingIssue = require database_path('migrations/2026_09_30_114217_require_issue_evidence_for_primary_holdings.php');
    $issuedCompleteness = require database_path('migrations/2026_09_30_234802_require_complete_primary_holdings_for_issued_closings.php');
    $successfulIssuance = require database_path('migrations/2026_10_12_113137_retain_primary_successful_issuance.php');
    $terminalFailures = require database_path('migrations/2026_10_12_054843_retain_primary_terminal_failed_closings.php');
    $walletTesterChanges = require database_path('migrations/2026_10_11_081137_create_synthetic_wallet_tester_changes_table.php');
    $loginAlerts = require database_path('migrations/2026_10_14_161909_add_login_alerts_to_users_table.php');
    $accountDevices = require database_path('migrations/2026_10_14_160115_create_account_devices_table.php');
    $partyNotices = require database_path('migrations/2026_10_13_154243_create_party_notices_table.php');
    $riskAcknowledgements = require database_path('migrations/2026_10_13_141829_create_investor_risk_acknowledgements_table.php');
    $businessContacts = require database_path('migrations/2026_10_15_022904_create_business_contact_versions_table.php');
    $complaints = require database_path('migrations/2026_10_15_053241_create_complaints_tables.php');
    $cartLines = require database_path('migrations/2026_10_21_203043_create_investor_cart_lines_table.php');
    $sandboxNotices = require database_path('migrations/2026_10_25_120000_create_sandbox_notice_acknowledgements_table.php');
    $businessPhotos = require database_path('migrations/2026_10_26_120000_create_business_photos_table.php');
    $businessPhotoUrls = require database_path('migrations/2026_10_26_164740_add_url_to_business_photos_table.php');
    // The platform fee migration's Audit Partner credits reference disbursements and audit reports, so it comes off first and goes back last.
    $platformFee = require database_path('migrations/2026_10_16_161905_add_platform_fee_to_disbursements.php');
    $automaticDisbursement = require database_path('migrations/2026_10_16_180415_disburse_funded_campaigns_automatically.php');
    $dependentShape = fn (): array => [
        DB::select("SELECT table_name, column_name, data_type, udt_name, is_nullable, column_default,
            character_maximum_length, numeric_precision, numeric_scale, datetime_precision, is_identity, identity_generation,
            identity_start, identity_increment, identity_minimum, identity_maximum, identity_cycle, is_generated, generation_expression, collation_name
            FROM information_schema.columns
            WHERE table_schema = current_schema() AND table_name IN ('business_contact_versions', 'complaints', 'complaint_messages') ORDER BY table_name, ordinal_position"),
        DB::select("SELECT conname, pg_get_constraintdef(oid) AS definition FROM pg_constraint WHERE conrelid IN
            ('business_contact_versions'::regclass, 'complaints'::regclass, 'complaint_messages'::regclass) ORDER BY conname"),
        DB::select("SELECT tgname, tgenabled, pg_get_triggerdef(oid) AS definition FROM pg_trigger WHERE tgrelid IN
            ('business_contact_versions'::regclass, 'complaints'::regclass, 'complaint_messages'::regclass) AND NOT tgisinternal ORDER BY tgname"),
        DB::select("SELECT proname, pg_get_functiondef(oid) AS definition FROM pg_proc WHERE oid IN
            ('reject_business_contact_version_mutation'::regproc, 'reject_complaint_mutation'::regproc) ORDER BY proname"),
        DB::select("SELECT tablename, indexname, indexdef FROM pg_indexes WHERE schemaname = current_schema()
            AND tablename IN ('business_contact_versions', 'complaints', 'complaint_messages') ORDER BY tablename, indexname")];
    $originalDependentShape = $dependentShape();
    expect(array_column($originalDependentShape[1], 'conname'))->toContain('business_contact_versions_business_id_foreign', 'business_contact_versions_actor_party_id_foreign',
        'complaints_party_id_foreign', 'complaints_opened_by_user_id_foreign', 'complaint_messages_complaint_id_foreign', 'complaint_messages_author_user_id_foreign')
        ->and(array_column($originalDependentShape[2], 'tgname'))->toBe(['business_contact_versions_immutable', 'complaint_messages_immutable', 'complaints_immutable'])
        ->and(array_column($originalDependentShape[2], 'tgenabled'))->toBe(['O', 'O', 'O']);
    // The pending-slot key references application_business_key, which the report migration drops, so repeat applications come off first and go back last.
    $repeatApplications = require database_path('migrations/2026_10_22_130000_allow_repeat_business_applications.php');
    // The ledger-precision held release check rewrites check_primary_held_release, so it comes off first and goes back last.
    $heldReleasePrecision = require database_path('migrations/2026_10_30_190000_compare_held_release_cash_at_ledger_precision.php');
    // The secondary market rewrites the ledger's kind constraints and references command operations, so it comes off first and goes back last.
    // Servicing payouts reference Business repayments and rebind the ledger kinds after the secondary market, so they come off before it and go back after it.
    $servicingPayouts = require database_path('migrations/2026_11_14_120000_create_servicing_payouts.php');
    $disbursementPayouts = require database_path('migrations/2026_11_19_180000_add_disbursement_payout_entries.php');
    $concurrentReservations = require database_path('migrations/2026_11_19_200000_allow_concurrent_secondary_reservations.php');
    // Ledger corrections rebind the ledger kinds last, so they come off first and go back last.
    $ledgerCorrections = require database_path('migrations/2026_12_03_190000_add_ledger_corrections.php');
    $secondaryMarket = require database_path('migrations/2026_11_11_060000_create_secondary_market_tables.php');
    $automaticInvesting = require database_path('migrations/2026_12_05_030000_create_automatic_investing_tables.php');
    $automaticInvesting->down();
    $ledgerCorrections->down();
    $concurrentReservations->down();
    $disbursementPayouts->down();
    $servicingPayouts->down();
    $secondaryMarket->down();
    // Institutional investors reference role applications and parties, so they come off before them and go back after them.
    $institutionalInvestors = require database_path('migrations/2026_11_26_060000_add_institutional_investors.php');
    $institutionalInvestors->down();
    expect(Schema::hasTable('institutional_investors'))->toBeFalse();
    // Role applications reference parties and Business profiles, which are rebuilt below, so they come off first and go back last.
    $roleApplications = require database_path('migrations/2026_11_23_200000_create_role_applications.php');
    $roleApplications->down();
    expect(Schema::hasTable('role_applications'))->toBeFalse();
    // Legal consents and released identities reference parties, which are rebuilt below, so they come off first and go back last.
    $legalConsents = require database_path('migrations/2026_11_23_090000_create_legal_consents_table.php');
    $legalConsents->down();
    $releasedIdentities = require database_path('migrations/2026_11_23_060000_release_identifiers_of_closed_accounts.php');
    $releasedIdentities->down();
    expect(Schema::hasTable('legal_consents'))->toBeFalse()
        ->and(Schema::hasTable('released_person_identities'))->toBeFalse();
    // Role access requests reference parties, which are rebuilt below, so they come off first and go back last.
    // Their declines (#620) reference them and users, so they come off first and go back after them.
    $roleAccessRequestDeclines = require database_path('migrations/2026_12_12_150000_create_role_access_request_declines.php');
    $roleAccessRequestDeclines->down();
    $roleAccessRequests = require database_path('migrations/2026_11_14_140000_create_role_access_requests_table.php');
    $roleAccessRequests->down();
    // The visit-ready ticks reference business profiles, which are rebuilt below, so they come off first and go back last.
    $visitReadyTicks = require database_path('migrations/2026_11_12_100000_create_business_visit_ready_ticks_table.php');
    $visitReadyTicks->down();
    expect(Schema::hasTable('business_visit_ready_ticks'))->toBeFalse();
    // The readiness tables reference business profiles, which are rebuilt below, so they come off first and go back last.
    $academyAttempts = require database_path('migrations/2026_11_10_190000_create_business_academy_attempts.php');
    $academyAttempts->down();
    $monthlySubmissions = require database_path('migrations/2026_11_10_170000_create_business_monthly_submissions.php');
    $monthlySubmissions->down();
    $readinessRequirements = require database_path('migrations/2026_11_10_090000_create_business_readiness_requirements.php');
    $readinessRequirements->down();
    expect(Schema::hasTable('business_readiness_requirements'))->toBeFalse()
        ->and(Schema::hasTable('business_monthly_submissions'))->toBeFalse()
        ->and(Schema::hasTable('business_academy_attempts'))->toBeFalse();
    // Prospectus versions reference business applications, which are rebuilt below, so they come off first and go back last.
    $prospectusDocuments = require database_path('migrations/2026_11_11_060000_create_business_prospectus_documents_table.php');
    $prospectusDocuments->down();
    expect(Schema::hasTable('business_prospectus_documents'))->toBeFalse()
        ->and(DB::scalar("SELECT to_regprocedure('reject_business_prospectus_document_mutation()') IS NULL"))->toBeTrue();
    $prospectusVersions = require database_path('migrations/2026_11_10_090000_create_business_prospectus_versions_table.php');
    $prospectusVersions->down();
    expect(Schema::hasTable('business_prospectus_versions'))->toBeFalse()
        ->and(DB::scalar("SELECT to_regprocedure('reject_business_prospectus_version_mutation()') IS NULL"))->toBeTrue();
    $cartCheckouts = require database_path('migrations/2026_11_02_090000_create_investor_cart_checkouts.php');
    // Recycling withdrawn commitment claims rewrites check_primary_held_release again, so it comes off before the precision check.
    $withdrawnClaims = require database_path('migrations/2026_11_10_170000_recycle_withdrawn_commitment_claims.php');
    $withdrawnClaims->down();
    $cartCheckouts->down();
    $cartQuotes = require database_path('migrations/2026_11_01_050000_create_investor_cart_quotes_table.php');
    $cartQuotes->down();
    $cartRoots = require database_path('migrations/2026_11_01_040000_create_investor_carts_table.php');
    $cartRoots->down();
    $heldReleasePrecision->down();
    $repeatApplications->down();
    // Repeat applications replace this migration's one-pending index, and the application table is rebuilt below, so it comes off and goes back with them.
    $submittedProtection = require database_path('migrations/2026_09_25_042503_protect_submitted_business_applications.php');
    $submittedProtection->down();
    $businessPhotoUrls->down();
    expect(Schema::hasColumn('business_photos', 'url'))->toBeFalse();
    $businessPhotos->down();
    expect(Schema::hasTable('business_photos'))->toBeFalse();
    $sandboxNotices->down();
    expect(Schema::hasTable('sandbox_notice_acknowledgements'))->toBeFalse();
    $cartLines->down();
    expect(Schema::hasTable('investor_cart_lines'))->toBeFalse();
    $automaticDisbursement->down();
    $platformFee->down();
    expect(Schema::hasTable('audit_partner_credits'))->toBeFalse();
    // Complaint events reference complaints, so they come off just before them and go back last.
    $complaintEvents = require database_path('migrations/2026_12_03_170000_create_complaint_events.php');
    $complaintEvents->down();
    $complaints->down();
    $businessContacts->down();
    expect(Schema::hasTable('business_contact_versions'))->toBeFalse()
        ->and(Schema::hasTable('complaints'))->toBeFalse()->and(Schema::hasTable('complaint_messages'))->toBeFalse()
        ->and(DB::scalar("SELECT to_regprocedure('reject_business_contact_version_mutation()') IS NULL"))->toBeTrue()
        ->and(DB::scalar("SELECT to_regprocedure('reject_complaint_mutation()') IS NULL"))->toBeTrue();
    $loginAlerts->down();
    $accountDevices->down();
    $partyNotices->down();
    $riskAcknowledgements->down();
    $successfulIssuance->down();
    $terminalFailures->down();
    $walletTesterChanges->down();
    $investorVerifications = require database_path('migrations/2026_10_06_100000_create_investor_verifications.php');
    $investorVerifications->down();
    expect(Schema::hasTable('investor_verifications'))->toBeFalse()
        ->and(Schema::hasTable('investor_verification_versions'))->toBeFalse()
        ->and(Schema::hasTable('investor_verification_documents'))->toBeFalse();
    $businessRepayments = require database_path('migrations/2026_10_04_100000_create_business_repayment_records.php');
    $businessWithdrawals = require database_path('migrations/2026_10_14_104058_create_business_wallet_withdrawals.php');
    $businessWithdrawals->down();
    $walletWithdrawals = require database_path('migrations/2026_10_14_074539_create_wallet_withdrawals.php');
    $walletWithdrawals->down();
    $businessRepayments->down();
    expect(Schema::hasTable('business_repayments'))->toBeFalse();
    $businessDeposits = require database_path('migrations/2026_10_03_120000_create_business_deposit_records.php');
    $businessDeposits->down();
    expect(Schema::hasTable('business_deposit_intents'))->toBeFalse();
    $providerReferences = require database_path('migrations/2026_10_03_110000_create_provider_reference_registry.php');
    $providerReferences->down();
    expect(Schema::hasTable('provider_references'))->toBeFalse();
    $ownerGuard = require database_path('migrations/2026_10_03_100100_refuse_ownerless_ledger_entries.php');
    $ownerGuard->down();
    $businessWallets = require database_path('migrations/2026_10_03_100000_add_wallet_supertype_and_business_wallets.php');
    $businessWallets->down();
    expect(Schema::hasTable('wallets'))->toBeFalse()->and(Schema::hasColumn('ledger_entries', 'wallet_owner'))->toBeFalse();
    $heldGenerations = require database_path('migrations/2026_10_03_083345_create_primary_held_claim_generations.php');
    $heldGenerations->down();
    expect(Schema::hasTable('primary_held_claim_generations'))->toBeFalse()->and(Schema::hasTable('primary_held_claim_releases'))->toBeFalse();
    $staffIndependence = require database_path('migrations/2026_10_02_170000_create_staff_independence_evidence.php');
    $staffIndependence->down();
    expect(Schema::hasTable('staff_person_identities'))->toBeFalse();
    $purchaseTopic = require database_path('migrations/2026_10_02_090000_add_purchase_topic_to_change_feed.php');
    $changeFeedConstraintQuery = "SELECT conname, pg_get_constraintdef(oid) AS definition, convalidated FROM pg_constraint
        WHERE conrelid = 'change_feed'::regclass ORDER BY conname";
    $changeFeedConstraints = DB::select($changeFeedConstraintQuery);
    expect(collect($changeFeedConstraints)->firstWhere('conname', 'change_feed_topic_audience')?->definition)->toContain("'purchase'");
    $purchaseTopic->down();
    $issuedCompleteness->down();
    $holdingIssue->down();
    $holdingBinding->down();
    $closureReturns = require database_path('migrations/2026_09_30_094556_bind_campaign_closures_to_complete_primary_returns.php');
    $entryIndex = require database_path('migrations/2026_09_30_171842_index_wallet_ledger_lines_by_entry.php');
    $expirySettlements = require database_path('migrations/2026_09_30_204213_create_primary_campaign_expiry_settlements_table.php');
    $expirySettlements->down();
    $campaignExpiryFailures = require database_path('migrations/2026_09_30_184347_create_business_campaign_expiry_failures_table.php');
    $campaignExpiryFailures->down();
    $entryIndex->down();
    $refundReceipts = require database_path('migrations/2026_09_30_120729_bind_primary_refund_receipts_to_returned_cash.php');
    $refundReceipts->down();
    $closureReturns->down();
    $fundings->down();
    $expiryFailureReasons = require database_path('migrations/2026_09_30_111709_add_reason_code_to_primary_expiry_failures.php');
    $expiryFailureReasons->down();
    $expiryFailures->down();
    $closingAuthority->down();
    expect(Schema::hasColumn('disbursement_closings', 'actor_user_id'))->toBeFalse();
    $staffDisjoint->down();
    $walletIssue->down();
    expect(Schema::hasColumn('ledger_entries', 'cause_id'))->toBeFalse();
    $holdings->down();
    $disbursements->down();
    expect(Schema::hasTable('disbursements'))->toBeFalse()->and(Schema::hasTable('primary_holdings'))->toBeFalse();
    $confirmationOperations->down();
    $confirmationReceipts->down();
    $changeFeed = require database_path('migrations/2026_09_28_180000_create_change_feed_table.php');
    $changeFeed->down();
    expect(Schema::hasTable('change_feed'))->toBeFalse();
    $depositCreditBinding->down();
    expect(DB::scalar("SELECT to_regprocedure('deposit_credit_entry_check(varchar)') IS NULL"))->toBeTrue();
    $primaryTerminalCash->down();
    $primarySourceGuard->down();
    $primaryOutcomes->down();
    $primaryWalletBindings->down();
    $primaryOrdinals->down();
    $primaryCommands->down();
    $primaryCapacity->down();
    $primary->down();
    $postingAnchors->down();
    $primaryPostings->down();
    expect(Schema::hasColumn('ledger_entries', 'origin_operation_id'))->toBeFalse();
    $ledgerSeal->down();
    $walletDeposits->down();
    $walletInputs->down();
    $walletLedger->down();
    expect(Schema::hasTable('investor_wallets'))->toBeFalse()->and(Schema::hasTable('ledger_lines'))->toBeFalse()
        ->and(Schema::hasTable('deposit_policies'))->toBeFalse()->and(Schema::hasTable('wallet_deposit_intents'))->toBeFalse();
    $closures->down();
    $campaigns->down();
    $exposure->down();
    $monthlyReview->down();
    $proofLineage->down();
    $publications->down();
    $signing->down();
    $decisions->down();
    $ledgerAuthority->down();
    $ledgerMigration->down();
    $lineageMigration = require database_path('migrations/2026_09_25_114139_enforce_audit_report_amendment_lineage.php');
    $lineageMigration->down();
    $reportMigration->down();
    $acceptanceMigration->down();
    $quoteMigration->down();
    $creditMigration->down();
    $verificationMigration->down();
    // The once-only overdue alert marks reference assignments and read audit reports, so they come off just before assignments and go back last.
    $overdueAlerts = require database_path('migrations/2026_12_04_100000_create_flash_audit_overdue_alerts.php');
    $overdueAlerts->down();
    // Flash audit visits reference assignments, so they come off after the alerts and go back before them.
    // Independence rulings reuse the independence history guard, so they come off before it and go back last.
    $independenceRulings = require database_path('migrations/2026_12_04_093000_create_auditor_independence_rulings.php');
    $independenceRulings->down();
    $flashVisits = require database_path('migrations/2026_12_04_090000_create_flash_audit_visits.php');
    $flashVisits->down();
    $assignmentMigration->down();
    $independenceMigration->down();
    $locationMigration->down();
    $auditorMigration->down();
    $filenameMigration->down();
    $transcriptionMigration->down();
    $openDraftMigration->down();
    expect(Schema::hasIndex('business_applications', 'business_application_one_draft'))->toBeFalse();
    $statementMigration->down();
    $applicationMigration->down();
    $consentMigration->down();
    $businessMigration->down();
    $operationsMigration->down();
    $organizationMigration->down();
    $staffRolesMigration->down();
    $navigationMigration->down();
    $accessMigration->down();
    $migration->down();

    expect(Schema::hasTable('parties'))->toBeFalse()
        ->and(Schema::hasTable('role_memberships'))->toBeFalse()
        ->and(Schema::hasColumn('users', 'party_id'))->toBeFalse()
        ->and(Schema::hasIndex('users', ['party_id']))->toBeFalse()
        ->and($user->refresh()->getAttributes())->toBe($accountAttributes);

    $migration->up();
    $accessMigration->up();
    $navigationMigration->up();
    $staffRolesMigration->up();
    $organizationMigration->up();
    $operationsMigration->up();
    $businessMigration->up();
    $consentMigration->up();
    $applicationMigration->up();
    $statementMigration->up();
    $openDraftMigration->up();
    $transcriptionMigration->up();
    $filenameMigration->up();
    $auditorMigration->up();
    $locationMigration->up();
    $independenceMigration->up();
    $assignmentMigration->up();
    $verificationMigration->up();
    $creditMigration->up();
    $quoteMigration->up();
    $acceptanceMigration->up();
    $reportMigration->up();
    $lineageMigration->up();
    $decisions->up();
    $ledgerMigration->up();
    $ledgerAuthority->up();
    $engagementMigration->up();
    $sourcePinMigration->up();
    $sourceFactsMigration->up();
    $signing->up();
    $publications->up();
    $proofLineage->up();
    $monthlyReview->up();
    $exposure->up();
    $campaigns->up();
    $closures->up();
    $walletLedger->up();
    $walletInputs->up();
    $walletDeposits->up();
    $ledgerSeal->up();
    $primaryPostings->up();
    $postingAnchors->up();
    $primary->up();
    $primaryCapacity->up();
    $primaryCommands->up();
    $primaryOrdinals->up();
    $primaryWalletBindings->up();
    $primaryOutcomes->up();
    $primarySourceGuard->up();
    $primaryTerminalCash->up();
    $depositCreditBinding->up();
    $changeFeed->up();
    $confirmationReceipts->up();
    $confirmationOperations->up();
    $disbursements->up();
    $holdings->up();
    $walletIssue->up();
    $staffDisjoint->up();
    $closingAuthority->up();
    expect(Schema::hasColumn('disbursement_closings', 'actor_user_id'))->toBeTrue();
    $expiryFailures->up();
    $expiryFailureReasons->up();
    $fundings->up();
    $closureReturns->up();
    $refundReceipts->up();
    $entryIndex->up();
    $campaignExpiryFailures->up();
    $expirySettlements->up();
    $holdingBinding->up();
    $holdingIssue->up();
    $issuedCompleteness->up();
    $purchaseTopic->up();
    $staffIndependence->up();
    $heldGenerations->up();
    $walletShapeQuery = "SELECT c.relname, c.relkind, a.attname, format_type(a.atttypid, a.atttypmod) AS type, a.attnotnull,
        pg_get_expr(d.adbin, d.adrelid) AS default FROM pg_class c LEFT JOIN pg_attribute a ON a.attrelid = c.oid AND a.attnum > 0 AND NOT a.attisdropped
        LEFT JOIN pg_attrdef d ON d.adrelid = c.oid AND d.adnum = a.attnum WHERE c.relnamespace = current_schema()::regnamespace
        AND c.relname IN ('wallets', 'business_wallets', 'investor_wallets', 'ledger_accounts', 'ledger_entries') ORDER BY c.relname, a.attnum";
    $walletObjectQuery = "SELECT conname AS name, pg_get_constraintdef(oid) AS definition FROM pg_constraint WHERE conrelid IN ('investor_wallets'::regclass,
        'ledger_accounts'::regclass, 'ledger_entries'::regclass) UNION ALL SELECT tgname, pg_get_triggerdef(t.oid) FROM pg_trigger t
        WHERE NOT t.tgisinternal AND t.tgrelid IN ('investor_wallets'::regclass, 'ledger_accounts'::regclass, 'ledger_entries'::regclass)
        UNION ALL SELECT proname, pg_get_functiondef(oid) FROM pg_proc WHERE pronamespace = current_schema()::regnamespace AND proname IN
        ('protect_ledger_entry', 'create_wallet_supertype', 'require_one_wallet_subtype', 'ledger_account_wallet_owner', 'ledger_entry_wallet_owner') ORDER BY 1, 2";
    $walletsBefore = [DB::select($walletShapeQuery), DB::select($walletObjectQuery)];
    $primaryGuardsWithoutWalletLock = fn (): array => [DB::select($functionQuery), DB::select("SELECT tgname, pg_get_triggerdef(t.oid) AS definition,
        pg_get_functiondef(t.tgfoid) AS body FROM pg_trigger t JOIN pg_class c ON c.oid = t.tgrelid WHERE NOT t.tgisinternal AND c.relname IN ('primary_reservations',
        'primary_reservation_versions', 'primary_commitments', 'ledger_entries') AND t.tgfoid <> 'protect_ledger_entry'::regproc ORDER BY tgname")];
    $primaryBefore = $primaryGuardsWithoutWalletLock();
    $businessWallets->up();
    expect(Schema::hasTable('business_wallets'))->toBeTrue()->and($primaryGuardsWithoutWalletLock())->toEqual($primaryBefore);
    $businessWallets->down();
    expect([DB::select($walletShapeQuery), DB::select($walletObjectQuery)])->toEqual($walletsBefore);
    $businessWallets->up();
    $guardedEntry = DB::select("SELECT pg_get_functiondef('protect_ledger_entry'::regproc) AS definition");
    $ownerGuard->up();
    $ownerGuard->down();
    expect(DB::select("SELECT pg_get_functiondef('protect_ledger_entry'::regproc) AS definition"))->toEqual($guardedEntry);
    $ownerGuard->up();
    $providerReferences->up();
    expect(Schema::hasColumn('wallet_deposit_intents', 'owner'))->toBeTrue();
    $businessDeposits->up();
    $businessRepayments->up();
    $walletWithdrawals->up();
    $businessWithdrawals->up();
    $investorVerifications->up();
    $walletTesterChanges->up();
    $terminalFailures->up();
    $successfulIssuance->up();
    $riskAcknowledgements->up();
    $partyNotices->up();
    $accountDevices->up();
    $loginAlerts->up();
    $businessContacts->up();
    $complaints->up();
    $platformFee->up();
    $automaticDisbursement->up();
    $cartLines->up();
    $submittedProtection->up();
    $repeatApplications->up();
    $sandboxNotices->up();
    expect(Schema::hasTable('sandbox_notice_acknowledgements'))->toBeTrue();
    $businessPhotos->up();
    $businessPhotoUrls->up();
    $permissionSchema->up();
    $permissionData->up();
    $heldReleasePrecision->up();
    $cartRoots->up();
    $cartQuotes->up();
    $cartCheckouts->up();
    $withdrawnClaims->up();
    $prospectusVersions->up();
    expect(Schema::hasTable('business_prospectus_versions'))->toBeTrue();
    $prospectusDocuments->up();
    expect(Schema::hasTable('business_prospectus_documents'))->toBeTrue();
    $readinessRequirements->up();
    $monthlySubmissions->up();
    $academyAttempts->up();
    expect(Schema::hasTable('business_readiness_requirements'))->toBeTrue()
        ->and(Schema::hasTable('business_monthly_submissions'))->toBeTrue()
        ->and(Schema::hasTable('business_academy_attempts'))->toBeTrue();
    $visitReadyTicks->up();
    $roleAccessRequests->up();
    $roleAccessRequestDeclines->up();
    $releasedIdentities->up();
    $legalConsents->up();
    $roleApplications->up();
    $institutionalInvestors->up();
    expect(Schema::hasTable('role_applications'))->toBeTrue();
    expect(Schema::hasTable('business_visit_ready_ticks'))->toBeTrue();
    $secondaryMarket->up();
    $servicingPayouts->up();
    $disbursementPayouts->up();
    $concurrentReservations->up();
    $ledgerCorrections->up();
    $automaticInvesting->up();
    $flashVisits->up();
    $independenceRulings->up();
    $overdueAlerts->up();
    $complaintEvents->up();
    $applicationClosures->up();
    $screeningCases->up();
    $screeningConfirmations->up();
    $accountFreezes->up();
    $broadcasts->up();
    $partnerPayHolds->up();
    $broadcastToOne->up();
    $saleProceeds->up();
    $businessSites->up();
    $investorPerks->up();
    $perkUses->up();
    $perkClaims->up();
    $scheduledRaises->up();
    $automaticStandby->up();
    $nearbyAlerts->up();
    $mapUsage->up();
    $businessWaitlist->up();
    $v41MoneyModel->up();
    $platformPauses->up();
    $featureSwitches->up();
    $unitPrices->up();
    $payoutPrices->up();
    expect(Schema::hasColumn('business_photos', 'url'))->toBeTrue();
    expect(Schema::hasTable('investor_cart_lines'))->toBeTrue()
        ->and(DB::scalar("SELECT count(*) FROM pg_constraint WHERE conname = 'investor_cart_line_units'"))->toBe(1);
    expect(Schema::hasTable('business_contact_versions'))->toBeTrue()->and(Schema::hasTable('complaints'))->toBeTrue()
        ->and(Schema::hasTable('complaint_messages'))->toBeTrue()->and($dependentShape())->toEqual($originalDependentShape)
        ->and(DB::select($foreignKeyQuery))->toEqual($originalForeignKeys);
    expect(DB::select($changeFeedConstraintQuery))->toEqual($changeFeedConstraints);
    expect($closingAuthorityShape())->toEqual($originalClosingAuthority);
    expect(DB::scalar("SELECT count(*) FROM pg_trigger WHERE tgname IN ('primary_issued_closing_complete', 'primary_funded_closing_complete')"))->toBe(2);
    expect(DB::select($primaryGuardQuery))->toEqual($primaryGuards)
        ->and(DB::select($functionQuery))->toEqual($functions)->and(DB::select($constraintQuery))->toEqual($constraints);
    expect(DB::selectOne("SELECT count(*) AS total FROM pg_constraint WHERE conname = 'primary_commitment_source_unavailable'")->total)->toBe(1);

    expect(Schema::hasTable('parties'))->toBeTrue()
        ->and(Schema::hasTable('role_memberships'))->toBeTrue()
        ->and(Schema::hasColumn('users', 'party_id'))->toBeTrue()
        ->and(Schema::hasIndex('users', ['party_id']))->toBeTrue()
        ->and($user->refresh()->party_id)->toBeNull()
        ->and(Schema::hasColumn('staff_accounts', 'roles'))->toBeFalse()
        ->and(Schema::hasTable('model_has_roles'))->toBeTrue()
        ->and(Schema::hasTable('verified_organization_identities'))->toBeTrue()
        ->and(Schema::hasTable('command_operations'))->toBeTrue()
        ->and(Schema::hasTable('disbursement_closings'))->toBeTrue()
        ->and(Schema::hasTable('primary_holdings'))->toBeTrue()
        ->and(Schema::hasColumn('ledger_entries', 'cause_id'))->toBeTrue()
        ->and(Schema::hasColumn('business_mandates', 'profile'))->toBeTrue()
        ->and(Schema::hasTable('consent_releases'))->toBeTrue()
        ->and(Schema::hasTable('business_application_versions'))->toBeTrue()
        ->and(Schema::hasIndex('business_applications', 'business_application_one_draft'))->toBeTrue()
        ->and(Schema::hasTable('statement_originals'))->toBeTrue()
        ->and(Schema::hasTable('statement_extractions'))->toBeTrue()
        ->and(Schema::hasTable('statement_transcriptions'))->toBeTrue()
        ->and(Schema::hasTable('auditor_profiles'))->toBeTrue()
        ->and(Schema::hasTable('auditor_certificates'))->toBeTrue()
        ->and(Schema::hasTable('auditor_profile_versions'))->toBeTrue()
        ->and(Schema::hasTable('audit_locations'))->toBeTrue()
        ->and(Schema::hasTable('audit_location_versions'))->toBeTrue()
        ->and(Schema::hasTable('auditor_independence_versions'))->toBeTrue()
        ->and(Schema::hasTable('business_credit_snapshots'))->toBeTrue()
        ->and(Schema::hasTable('business_application_quotes'))->toBeTrue()
        ->and(Schema::hasTable('audit_reports'))->toBeTrue()
        ->and(Schema::hasTable('audit_report_versions'))->toBeTrue()
        ->and(Schema::hasTable('audit_engagement_releases'))->toBeTrue()
        ->and(Schema::hasTable('audit_engagement_acceptances'))->toBeTrue()
        ->and(Schema::hasColumn('audit_reports', 'engagement_acceptance_id'))->toBeTrue()
        ->and(Schema::hasColumn('statement_verifications', 'engagement_acceptance_id'))->toBeTrue()
        ->and(Schema::hasTable('audit_source_snapshots'))->toBeTrue()
        ->and(Schema::hasColumn('business_applications', 'current_quote_id'))->toBeTrue()
        ->and(Schema::hasTable('investor_wallets'))->toBeTrue()
        ->and(Schema::hasTable('ledger_lines'))->toBeTrue()
        ->and(Schema::hasTable('investor_funding_methods'))->toBeTrue()
        ->and(Schema::hasTable('wallet_deposit_credits'))->toBeTrue()
        ->and(Schema::hasColumn('ledger_entries', 'origin_operation_id'))->toBeTrue()
        ->and(DB::scalar("SELECT to_regprocedure('deposit_credit_entry_check(varchar)') IS NOT NULL"))->toBeTrue()
        ->and(Schema::hasTable('change_feed'))->toBeTrue();
});
