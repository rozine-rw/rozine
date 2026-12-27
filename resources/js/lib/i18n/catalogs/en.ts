/**
 * The canonical catalog.
 *
 * English defines the message-code key set; every other locale is checked against it by
 * `scripts/quality/verify-i18n.mjs`. Codes are stable identifiers and must not be renamed when copy
 * changes — a reworded English string keeps its code so translations, tests, and server message
 * codes stay aligned.
 */
const en = {
    'legal.back_home': 'Back to Rozine',
    'legal.nav_label': 'Legal documents',
    'legal.fingerprint': 'Version {version} · Fingerprint (SHA-256) {hash}',
    'legal.review_banner':
        'These documents are new or have changed. Agree to the current versions to keep using Rozine.',
    'legal.review_banner_cta': 'Review and agree',
    'legal.review.head_title': 'Agree to continue',
    'legal.review.title': 'Please read and agree before you continue',
    'legal.review.lead':
        'Our Terms, Privacy Notice and Disclaimers are new or have changed. Open each one, then tick the box to agree. We record the version you agree to and the time.',
    'legal.review.submit': 'Agree and continue',
    'legal.review.processing': 'Saving…',
    'legal.consent.legend': 'Terms, privacy and disclaimers',
    'legal.consent.terms_before': 'I have read and agree to the',
    'legal.consent.privacy_before': 'I have read and accept the',
    'legal.consent.disclaimers_before': 'I have read and understand the',
    'legal.consent.terms_title': 'Terms and Conditions',
    'legal.consent.privacy_title': 'Privacy Notice',
    'legal.consent.disclaimers_title': 'Disclaimers',
    'legal.risk_warning':
        'Investing carries risk, including loss of capital. Returns are not guaranteed, and Rozine does not guarantee repayment.',
    'legal.risk_warning_link': 'Read the disclaimers',
    'suite.sign_out': 'Sign out',
    'site.app_entry.label': 'Rozine apps',
    'site.app_entry.sign_in': 'Sign in',
    'site.app_entry.create_account': 'Create account',
    'site.app_entry.open_app': 'Open the app',
    'suite.preview': 'Preview with sample data',
    'suite.mfa_required':
        'Set up two-factor authentication to open the Auditor app.',
    'suite.mfa_setup': 'Set up two-factor authentication',
    'suite.network_error':
        'We could not confirm the switch. Check your connection and retry.',
    'suite.command_conflict':
        'This request could not be reused. Refresh your access before choosing an app again.',
    'suite.access_changed':
        'Your access or active app has changed. Refresh your access, then choose an app again.',
    'suite.retry': 'Retry switch',
    'suite.refresh_access': 'Refresh access',
    'suite.admin': 'Open staff workspace',
    'suite.opening': 'Opening your app…',
    'identity.home.back': 'Choose an app',
    'identity.denied.title': 'Access needs to be checked',
    'identity.denied.body':
        'Your account can no longer open this page in the selected role. Choose an app to refresh your access.',
    'identity.denied.role_not_available.title':
        "This app isn't on your account",
    'identity.denied.role_not_available.body':
        "This app belongs to a role your account doesn't hold. An account holds one role at a time, so choose one of your own apps.",
    'identity.denied.staff_only.title': 'This page is for Rozine staff',
    'identity.denied.staff_only.body':
        'Only Rozine staff can open this page. Choose an app to go back to your own work.',
    'identity.denied.verification_pending.title':
        'Your identity check is under review',
    'identity.denied.verification_pending.body':
        'Our Compliance team is checking the details you sent. This page opens once your identity is confirmed.',
    'identity.denied.verification_required.title':
        'Identity verification required',
    'identity.denied.verification_required.body':
        'Your identity needs to be verified before you can open this page. Choose an app to continue.',
    'identity.denied.verification_required.action': 'Verify your identity',
    'identity.denied.expired_offer.title': 'This offer has closed',
    'identity.denied.expired_offer.body':
        'The time to accept this job ran out, so it is no longer open to you. Choose an app to see your current work.',
    'identity.denied.withdrawn_audit.title':
        'This audit was withdrawn by Rozine',
    'identity.denied.withdrawn_audit.body':
        'Audit Operations withdrew this audit, so it is no longer yours to work on and nothing more is needed from you. Your other jobs are in Jobs.',
    'identity.denied.withdrawn_audit.action': 'Go to Jobs',
    'identity.denied.completed_review.title':
        'You have verified these statements',
    'identity.denied.completed_review.body':
        'This statement review is complete. Your verification is on record and nothing more is needed from you. Your other jobs are in Jobs.',
    'errors.not_found.head_title': 'Not found',
    'errors.not_found.title': "We couldn't find that page",
    'errors.not_found.body':
        'The link may be mistyped, or what it pointed to is no longer available. Check the link, or start again from Rozine.',
    'errors.not_found.home': 'Go to the Rozine home page',
    'errors.unavailable.head_title': 'Temporarily unavailable',
    'errors.unavailable.title': "Rozine couldn't load this page",
    'errors.unavailable.body':
        'Something went wrong on our side. Anything you already sent is unaffected. Wait a moment, then try again.',
    'errors.unavailable.retry': 'Try again',
    'environment.demo': 'Demo — not live',
    'environment.uat': 'UAT — not live',
    'environment.synthetic_only':
        'Use synthetic data only. No real-money transactions.',
    'common.brand.name': 'Rozine',
    'common.action.log_in': 'Log in',
    'common.action.sign_up': 'Sign up',

    'auth.login.head_title': 'Log in',
    'auth.login.layout_title': 'Welcome back',
    'auth.login.layout_description': 'Log in to your Rozine account.',
    'auth.login.email_label': 'Email address',
    'auth.login.email_placeholder': 'email@example.com',
    'auth.login.password_label': 'Password',
    'auth.login.password_placeholder': 'Password',
    'auth.login.forgot_password': 'Forgot your password?',
    'auth.login.remember_me': 'Remember me',
    'auth.login.no_account': 'New to Rozine?',

    'auth.forgot_password.head_title': 'Forgot password',
    'auth.forgot_password.layout_title': 'Forgot password',
    'auth.forgot_password.layout_description':
        'Enter your email to receive a password reset link',
    'auth.forgot_password.email_label': 'Email address',
    'auth.forgot_password.email_placeholder': 'email@example.com',
    'auth.forgot_password.submit': 'Email password reset link',
    'auth.forgot_password.return_prefix': 'Or, return to',
    'auth.forgot_password.return_link': 'log in',
    'auth.login.create_account': 'Create account',
    'auth.register.head_title': 'Register',
    'auth.register.layout_title': 'Create your account',
    'auth.register.layout_description':
        'Enter your details below to create your account.',
    'auth.register.name_label': 'Name',
    'auth.register.name_placeholder': 'Full name',
    'auth.register.email_label': 'Email address',
    'auth.register.email_placeholder': 'you@example.rw',
    'auth.register.password_label': 'Password',
    'auth.register.password_placeholder': 'Password',
    'auth.register.confirm_label': 'Confirm password',
    'auth.register.confirm_placeholder': 'Confirm password',
    'auth.register.submit': 'Create account',
    'auth.register.paused.title': 'Sign-ups are paused',
    'auth.register.paused.body':
        'Rozine has paused new sign-ups for now. Please try again later. If you already have an account, you can log in as usual.',
    'auth.register.paused.login': 'Log in',
    'auth.register.sandbox.title': 'Before you sign up',
    'auth.register.sandbox.acknowledge': 'I understand, continue',
    'auth.register.have_account': 'Already have an account?',
    'auth.register.log_in': 'Log in',
    'auth.brand.wordmark': 'rozine',
    'auth.brand.secure': 'Secure',
    'auth.brand.business.have_account': 'Already registered?',
    'auth.brand.business.eyebrow': 'For business',
    'auth.brand.business.login_description': 'Log in to your issuer dashboard.',
    'auth.brand.business.email_label': 'Work email',
    'auth.brand.business.email_placeholder': 'you@company.rw',
    'auth.brand.business.register_cta': 'Register a business',
    'auth.brand.business.register_title': 'Register your business',
    'auth.brand.business.register_description':
        'Create the account your business will apply and raise with.',
    'auth.brand.investor.login_description': 'Log in to manage your portfolio.',
    'auth.brand.investor.register_description':
        'Start investing in verified businesses across Rwanda.',
    'auth.brand.auditor.eyebrow': 'For audit partners',
    'auth.brand.auditor.login_description': 'Log in to your audit desk.',
    'auth.brand.auditor.register_description':
        'Create the account you will take audit jobs with.',
    'auth.reset_password.head_title': 'Reset password',
    'auth.reset_password.layout_title': 'Reset password',
    'auth.reset_password.layout_description':
        'Choose a new password for your account.',
    'auth.reset_password.email_label': 'Email',
    'auth.reset_password.password_label': 'Password',
    'auth.reset_password.password_placeholder': 'Password',
    'auth.reset_password.confirm_label': 'Confirm password',
    'auth.reset_password.confirm_placeholder': 'Confirm password',
    'auth.reset_password.submit': 'Reset password',
    'auth.verify_email.head_title': 'Email verification',
    'auth.verify_email.layout_title': 'Verify your email',
    'auth.verify_email.layout_description':
        'Enter the 6-digit code we emailed you. It expires in 10 minutes.',
    'auth.verify_email.resent':
        'A new code has been sent to the email address you signed up with. Earlier codes no longer work.',
    'auth.verify_email.submit': 'Verify email',
    'auth.verify_email.resend': 'Send a new code',
    'auth.verify_email.log_out': 'Log out',
    'auth.confirm_password.cancel': 'Cancel and go back to settings',
    'auth.confirm_password.head_title': 'Confirm password',
    'auth.confirm_password.layout_title': 'Confirm password',
    'auth.confirm_password.layout_description':
        'This is a secure area. Please confirm your password before continuing.',
    'auth.confirm_password.passkey': 'Confirm with passkey',
    'auth.confirm_password.passkey_loading': 'Confirming…',
    'auth.confirm_password.separator': 'Or confirm with password',
    'auth.confirm_password.password_label': 'Password',
    'auth.confirm_password.password_placeholder': 'Password',
    'auth.confirm_password.submit': 'Confirm password',
    'auth.two_factor_challenge.head_title': 'Two-factor authentication',
    'auth.two_factor_challenge.code_title': 'Authentication code',
    'auth.two_factor_challenge.code_description':
        'Enter the authentication code provided by your authenticator application.',
    'auth.two_factor_challenge.recovery_title': 'Recovery code',
    'auth.two_factor_challenge.recovery_description':
        'Please confirm access to your account by entering one of your emergency recovery codes.',
    'auth.two_factor_challenge.recovery_placeholder': 'Enter recovery code',
    'auth.two_factor_challenge.submit': 'Continue',
    'auth.two_factor_challenge.toggle_prefix': 'or you can',
    'auth.two_factor_challenge.use_recovery': 'login using a recovery code',
    'auth.two_factor_challenge.use_code': 'login using an authentication code',

    'suite.head_title': 'Your apps',
    'suite.tagline': 'The Retail Capital Markets Layer for Emerging Economies',
    'suite.motto': 'One live core · every surface',
    'suite.section.apps': 'Your apps',
    'suite.header.updates': 'Updates, {count} unread',
    'suite.header.profile': 'Your profile',
    'suite.hub.live': 'Live',
    'suite.hub.greeting': 'Hello, {name}',
    'suite.hub.greeting_plain': 'Welcome',
    'suite.hub.summary':
        'You are {done} of {total} steps into setting up your account.',
    'suite.hub.summary_complete': 'Your account is set up.',
    'suite.hub.needs_one': '1 thing needs you now.',
    'suite.hub.needs_many': '{count} things need you now.',
    'suite.hub.setup.title': 'Your setup',
    'suite.hub.setup.percent': '{percent}% done',
    'suite.hub.step.account': 'Account created',
    'suite.hub.step.email': 'Email verified',
    'suite.hub.step.kyc': 'Identity check',
    'suite.hub.step.role_business': 'Business check',
    'suite.hub.step.role_auditor': 'Auditor licence check',
    'suite.hub.step.open_investor': 'Start investing',
    'suite.hub.step.open_business': 'Open Business',
    'suite.hub.step.open_auditor': 'Open Auditor',
    'suite.hub.state.done': 'Done',
    'suite.hub.state.attention': 'Changes requested',
    'suite.hub.state.rejected': 'Not approved',
    'suite.hub.state.review': 'With Compliance',
    'suite.hub.state.current': 'To do',
    'suite.hub.state.upcoming': 'After approval',
    'suite.hub.needs.title': 'Needs you now',
    'suite.hub.needs.empty':
        'Nothing needs you right now. We will tell you here and by email when something does.',
    'suite.hub.tag.urgent': 'Urgent · from Compliance',
    'suite.hub.tag.todo': 'To do',
    'suite.hub.tag.recommended': 'Recommended',
    'suite.hub.items_label': 'Items to change',
    'suite.hub.action.kyc_changes.title':
        'Compliance needs changes to your identity check',
    'suite.hub.action.kyc_changes.body':
        'Change the items below, then send it again.',
    'suite.hub.action.role_changes_business.title':
        'Compliance needs changes to your business application',
    'suite.hub.action.role_changes_auditor.title':
        'Compliance needs changes to your Auditor application',
    'suite.hub.action.role_changes.body':
        'Change the items below, then send it again. You can still change any other answer.',
    'suite.hub.action.role_rejected_business.title':
        'Your business application was not approved',
    'suite.hub.action.role_rejected_auditor.title':
        'Your Auditor application was not approved',
    'suite.hub.action.role_rejected.body':
        'Your Investor account is unchanged. You can correct your details and apply again.',
    'suite.hub.action.kyc_start.title': 'Verify your identity',
    'suite.hub.action.kyc_start.body':
        'Every account starts here. It takes about 5 minutes with your ID and a selfie.',
    'suite.hub.action.kyc_continue.title': 'Finish your identity check',
    'suite.hub.action.kyc_continue.body':
        'You started it. Pick up where you left off.',
    'suite.hub.action.role_continue_business.title':
        'Finish your business application',
    'suite.hub.action.role_continue_auditor.title':
        'Finish your Auditor application',
    'suite.hub.action.role_continue.body':
        'Send it to Compliance once your answers and documents are in.',
    'suite.hub.action.two_factor.title': 'Turn on two-factor sign-in',
    'suite.hub.action.two_factor.body':
        'Protects your account and wallet. Takes 2 minutes with an authenticator app.',
    'suite.hub.action.two_factor.body_auditor':
        'Auditors need it before they can open the Auditor app. Takes 2 minutes.',
    'suite.hub.button.fix': 'Fix now',
    'suite.hub.button.reapply': 'Review and apply again',
    'suite.hub.button.start': 'Start',
    'suite.hub.button.continue': 'Continue',
    'suite.hub.button.setup': 'Set up',
    'suite.hub.next.title': 'What happens next',
    'suite.hub.your_business': 'Your business',
    'suite.hub.next.kyc_send.title': 'Send your identity check',
    'suite.hub.next.kyc_send.body':
        'Compliance reviews it, usually within 1 working day.',
    'suite.hub.next.kyc_resend.title': 'Compliance re-checks your identity',
    'suite.hub.next.kyc_resend.body':
        'Usually within 1 working day of you sending the fixes. We email you either way.',
    'suite.hub.next.kyc_review.title': 'Compliance reviews your identity',
    'suite.hub.next.kyc_review.body':
        'Usually within 1 working day. We email you as soon as it is decided.',
    'suite.hub.next.role_send_business.title': 'Send your business application',
    'suite.hub.next.role_send_auditor.title': 'Send your Auditor application',
    'suite.hub.next.role_send_business.body':
        'Compliance reviews it once your identity check is approved.',
    'suite.hub.next.role_send_auditor.body':
        'Compliance reviews your ICPAR licence once your identity check is approved.',
    'suite.hub.next.role_resend.title': 'Send your application again',
    'suite.hub.next.role_resend.body':
        'Change the items Compliance named, then send it. You can still change any other answer.',
    'suite.hub.next.role_review_business.title': '{company} is reviewed',
    'suite.hub.next.role_review_auditor.title':
        'Your ICPAR licence is reviewed',
    'suite.hub.next.role_review_business.body':
        'Compliance reviews it once your identity check is approved. We email you as soon as it is decided.',
    'suite.hub.next.role_review_auditor.body':
        'Compliance reviews it once your identity check is approved. We email you as soon as it is decided.',
    'suite.hub.next.role_send_business.body_approved':
        'Your identity is approved, so Compliance reviews it as soon as you send it.',
    'suite.hub.next.role_send_auditor.body_approved':
        'Your identity is approved, so Compliance reviews your ICPAR licence as soon as you send it.',
    'suite.hub.next.role_review_business.body_approved':
        'Compliance is reviewing your business now. We email you as soon as it is decided.',
    'suite.hub.next.role_review_auditor.body_approved':
        'Compliance is reviewing your ICPAR licence now. We email you as soon as it is decided.',
    'suite.hub.next.role_reapply.title': 'Apply again when ready',
    'suite.hub.next.role_reapply.body':
        'Correct your details and send a new application.',
    'suite.hub.next.role_switch_business.title':
        'Your account switches to Business',
    'suite.hub.next.role_switch_business.body':
        'Then you can apply for funding. Prepare 12 months of bank statements to save time.',
    'suite.hub.next.role_switch_auditor.title':
        'Your account switches to Auditor',
    'suite.hub.next.role_switch_auditor.body':
        'Then you can receive audit jobs in the districts you choose.',
    'suite.hub.next.investor_ready.title': 'Browse open deals',
    'suite.hub.next.investor_ready.body':
        'Your account is ready. Open Investor to see the businesses raising now.',
    'suite.hub.next.business_ready.title': 'Open Business',
    'suite.hub.next.business_ready.body':
        'Your business is approved. Open Business to apply for funding.',
    'suite.hub.next.auditor_ready.title': 'Open Auditor',
    'suite.hub.next.auditor_ready.body':
        'You are an active Audit Partner. Open Auditor to see your jobs.',
    'suite.hub.done.title': 'Done',
    'suite.hub.done.account': 'Account created',
    'suite.hub.done.email': 'Email verified',
    'suite.hub.done.two_factor': 'Two-factor sign-in on',
    'suite.hub.done.kyc_sent': 'Identity check sent',
    'suite.hub.done.kyc_approved': 'Identity verified',
    'suite.hub.done.role_sent_business': 'Business application sent',
    'suite.hub.done.role_sent_auditor': 'Auditor application sent',
    'suite.hub.done.role_approved_business': 'Business approved',
    'suite.hub.done.role_approved_auditor': 'ICPAR licence verified',
    'suite.hub.step.role_institution': 'Institution check',
    'suite.hub.step.open_institution': 'Invest for the institution',
    'suite.hub.action.role_changes_institution.title':
        'Compliance needs changes to your institution application',
    'suite.hub.action.role_rejected_institution.title':
        'Your institution application was not approved',
    'suite.hub.action.role_continue_institution.title':
        'Finish your institution application',
    'suite.hub.next.role_send_institution.title':
        'Send your institution application',
    'suite.hub.next.role_send_institution.body':
        'Compliance reviews it once your identity check is approved.',
    'suite.hub.next.role_send_institution.body_approved':
        'Your identity is approved, so Compliance reviews it as soon as you send it.',
    'suite.hub.next.role_review_institution.title': '{company} is reviewed',
    'suite.hub.next.role_review_institution.body':
        'Compliance reviews it once your identity check is approved. We email you as soon as it is decided.',
    'suite.hub.next.role_review_institution.body_approved':
        'Compliance is reviewing the institution now. We email you as soon as it is decided.',
    'suite.hub.next.role_switch_institution.title':
        'You invest for the institution',
    'suite.hub.next.role_switch_institution.body':
        'Then you open Investor to fund the institution’s wallet and invest for it.',
    'suite.hub.next.institution_ready.title': 'Invest for the institution',
    'suite.hub.next.institution_ready.body':
        'The institution is approved. Open Investor to fund its wallet and invest.',
    'suite.hub.done.role_sent_institution': 'Institution application sent',
    'suite.hub.done.role_approved_institution': 'Institution approved',
    'suite.hub.flash.role_title_institution':
        'Your institution application needs changes',
    'suite.hub.recent.title': 'Recent updates',
    'suite.hub.recent.empty': 'Updates from Compliance show here.',
    'suite.hub.recent.emailed': 'Emailed',
    'suite.hub.help.title': 'Need a hand?',
    'suite.hub.help.body': 'Our team answers within 1 working day.',
    'suite.hub.help.contact': 'Contact support',
    'suite.hub.flash.label': 'Urgent',
    'suite.hub.flash.source': 'Compliance · {time}',
    'suite.hub.flash.position': '{index} of {total}',
    'suite.hub.flash.previous': 'Previous',
    'suite.hub.flash.next': 'Next',
    'suite.hub.flash.later': 'Later',
    'suite.hub.flash.details': 'View details',
    'suite.hub.flash.kyc_title': 'Your identity check needs changes',
    'suite.hub.flash.role_title_business':
        'Your business application needs changes',
    'suite.hub.flash.role_title_auditor':
        'Your Auditor application needs changes',
    'suite.hub.flash.body_items':
        'Compliance flagged: {items}. Fix them so your review can finish.',
    'suite.hub.flash.body':
        'Compliance sent it back. Fix it so your review can finish.',
    'suite.app.open': 'Open app →',
    'suite.app.browse': 'Browse deals →',
    'suite.app.request_access': 'Request access →',
    'suite.app.add_access': 'Start investing →',
    'suite.app.request_sent': 'Request sent ✓',
    'suite.app.request_sent_summary':
        'Rozine staff have your request and will contact you.',
    'suite.app.verify_first': 'Verify your identity first →',
    'suite.app.unavailable_reason.business_on_record':
        'Your Business access is already on record with Rozine. Contact Rozine support to change it.',
    'suite.app.unavailable_reason.auditor_account':
        'Audit Partners can’t hold another Rozine role, so this Auditor account can’t ask for Business access.',
    'suite.app.unavailable_reason.auditor_on_record':
        'Your Auditor access is already on record with Rozine. Contact Rozine support to change it.',
    'suite.app.unavailable_reason.auditor_only_role':
        'Audit Partners can’t hold another Rozine role, so this account can’t ask for Auditor access.',
    'suite.app.unavailable': 'Not available with your current access',
    'admin.kyc.checks.blocked.IDENTITY_VERIFIED_FOR_ANOTHER_PERSON':
        'ID number already verified for another person',
    'admin.kyc.blocked.IDENTITY_VERIFIED_FOR_ANOTHER_PERSON':
        'This ID number is already verified for another person, so it can’t be approved. Send the check back so the person can check the ID they gave.',
    'admin.kyc.blocked.IDENTITY_VERIFIED_FOR_ANOTHER_PERSON_reason':
        'The ID number you gave is already verified on another account. Please check it and send again.',
    'admin.kyc.checks.blocked.SCREENING_MATCH':
        'Possible sanctions or PEP list match',
    'admin.kyc.blocked.SCREENING_MATCH':
        'A possible sanctions or PEP list match holds this check. Compliance clears it on Exceptions before it can be approved; if the match is real, send the check back.',
    'admin.kyc.screening.title': 'Sanctions and PEP screening',
    'admin.kyc.screening.match': '{list}: {entry}',
    'admin.kyc.screening.list.UN': 'UN sanctions list',
    'admin.kyc.screening.list.OFAC': 'OFAC sanctions list',
    'admin.kyc.screening.list.EU': 'EU sanctions list',
    'admin.kyc.screening.list.PEP': 'Politically exposed persons list',
    'admin.kyc.screening.status.open': 'Open on Exceptions',
    'admin.kyc.screening.status.confirmed': 'Confirmed match',
    'role.apply.people.share_number':
        'Enter the share as a number, like 25 or 25.5.',
    'suite.app.switch.kyc_fix_summary':
        'Your application is with Compliance. They can approve it once you fix what they asked on your identity check.',
    'suite.app.switch.kyc_fix': 'Fix your identity check →',
    'admin.role_applications.status.resubmitted': 'Sent again for review',
    'role.apply.people.pick_director':
        'Is a director also an owner? Pick them:',
    'role.apply.people.add_other_owner': '+ Add an owner who isn’t a director',
    'role.apply.people.director_badge': 'Director',
    'role.apply.people.total': 'Shares listed: {total}% of 100%',
    'role.apply.people.total_over':
        'The shares add up to more than 100%. Lower a share.',
    'role.apply.people.full':
        'The shares add up to 100%, so no more owners can be added.',
    'role.apply.people.share_range': 'Enter a share between 25 and 100.',
    'admin.role_applications.kyc_first':
        "Approve the applicant's own KYC first (Users page). Then approve this application.",
    'admin.role_applications.declared_yes': 'confirmed',
    'admin.role_applications.declared_no': 'not confirmed',
    'kyc.rail.steps': 'Steps',
    'kyc.rail.step_of': 'Step {current} of {total}',
    'kyc.rail.privacy_title': 'Your documents stay private',
    'kyc.rail.privacy_body':
        'Files you upload are stored encrypted, and only Rozine Compliance can open them.',
    'kyc.rail.next_title': 'What happens next',
    'kyc.rail.next_body':
        'Rozine’s Compliance team reviews what you send. If anything needs changing, they mark exactly what, and you only fix that.',
    'admin.role_applications.resent_title':
        'Sent again after you asked for changes',
    'admin.role_applications.resent_body': 'You asked for these on {date}:',
    'admin.role_applications.item_changed': 'Changed',
    'admin.role_applications.item_unchanged': 'Not changed',
    'admin.role_applications.business.confirm_title':
        'Approve and onboard {name}?',
    'admin.role_applications.business.confirm_body':
        'This creates the business with {name} as its representative as their only role, replacing Investor if they hold it. Record why in the note.',
    'admin.role_applications.auditor.confirm_title':
        'Approve {name} as an Auditor?',
    'admin.role_applications.auditor.confirm_body':
        'This accredits {name} as an Auditor, their only role, replacing Investor if they hold it. Record why in the note.',
    'admin.role_applications.confirm_unchanged':
        '{count} items you asked to change were not changed.',
    'admin.role_applications.confirm_unchanged_one':
        '1 item you asked to change was not changed.',
    'admin.role_applications.confirm_note': 'Write a note above to approve.',
    'admin.role_applications.company': 'Company',
    'admin.role_applications.rep_name': 'Representative',
    'admin.role_applications.rep_title': 'Role at the company',
    'admin.role_applications.rep_phone': 'Representative phone',
    'admin.role_applications.pep_title':
        'A politically exposed person is named',
    'admin.role_applications.pep_body':
        'Do enhanced due diligence before approving: check the source of funds and wealth, and record what you checked in the note.',
    'admin.role_applications.pep_confirm':
        'I have done enhanced due diligence on this person.',
    'admin.role_applications.saves_one': ', then 1 save by the applicant',
    'admin.role_applications.saves': ', then {count} saves by the applicant',
    'role.apply.review.unchanged_title': "You haven't changed these yet",
    'role.apply.review.unchanged_body':
        'Compliance asked you to change them. Send it again only if they are already correct.',
    'role.apply.document.resolution_needed':
        'Needed: you are not listed as a director.',
    'admin.kyc.checks.title': 'Automated checks',
    'admin.kyc.check.id_birth_year':
        'Birth year in the ID number matches the date of birth',
    'admin.kyc.check.passport_format':
        'Passport number has 6 to 12 letters or digits',
    'admin.kyc.check.passed': 'Passed',
    'admin.kyc.check.flagged': 'Check this',
    'admin.kyc.fact.age': 'Age',
    'admin.kyc.fact.age_value': '{age} years',
    'admin.kyc.decide_in_users':
        'KYC is approved or rejected in the Users page.',
    'admin.kyc.open_in_users': 'Open in Users',
    'admin.role_applications.business.title': 'Business applications (KYB)',
    'admin.role_applications.business.caption':
        'Investors asking to switch to Business representative or to invest for an institution. Review the company, its people and documents, then decide here.',
    'admin.role_applications.business.kicker': 'Business application',
    'admin.role_applications.business.approve': 'Approve and onboard',
    'admin.role_applications.auditor.title': 'Auditor applications',
    'admin.role_applications.auditor.caption':
        'Investors asking to switch to Auditor. Check the ICPAR certificate against the register, then decide here.',
    'admin.role_applications.auditor.kicker': 'Auditor application',
    'admin.role_applications.auditor.approve': 'Approve and accredit',
    'admin.role_applications.institution.confirm_title':
        'Approve {person} to invest for {name}?',
    'admin.role_applications.institution.confirm_body':
        '{name} stays an Investor and invests for the institution from now on, under its monthly commitment. Record what you checked in the note.',
    'admin.role_applications.institution.title':
        'Institutional investor applications',
    'admin.role_applications.institution.caption':
        'Investors asking to invest for an institution.',
    'admin.role_applications.institution.kicker':
        'Institutional investor application',
    'admin.role_applications.institution.approve': 'Approve institution',
    'admin.role_applications.institution.badge': 'Institutional investor',
    'admin.role_applications.institution.name_differs':
        'Written differently from the registered name, {name}.',
    'admin.role_applications.institution.declared':
        'Automates its distribution under its own rules',
    'admin.role_applications.institution.not_declared': 'Not confirmed',
    'admin.role_applications.tabs': 'Application status',
    'admin.role_applications.tab.submitted': 'Waiting',
    'admin.role_applications.tab.changes_requested': 'Sent back',
    'admin.role_applications.tab.approved': 'Approved',
    'admin.role_applications.tab.rejected': 'Rejected',
    'admin.role_applications.empty.submitted': 'Nothing waiting for review.',
    'admin.role_applications.empty.changes_requested':
        'No applications sent back.',
    'admin.role_applications.empty.approved': 'No approved applications yet.',
    'admin.role_applications.empty.rejected': 'No rejected applications.',
    'admin.role_applications.kyc_approved': 'KYC approved',
    'admin.role_applications.kyc_pending': 'KYC pending',
    'admin.role_applications.review': 'Review',
    'admin.role_applications.sent_on': 'Sent {date}',
    'admin.role_applications.drawer_label': 'Application from {name}',
    'admin.role_applications.status.draft': 'Draft',
    'admin.role_applications.status.submitted': 'Waiting for review',
    'admin.role_applications.status.changes_requested': 'Sent back for changes',
    'admin.role_applications.status.approved': 'Approved',
    'admin.role_applications.status.rejected': 'Rejected',
    'admin.role_applications.identity': 'Applicant’s own KYC',
    'admin.role_applications.kyc.none': 'Not started',
    'admin.role_applications.kyc.draft': 'Started, not sent',
    'admin.role_applications.kyc.submitted': 'Sent, waiting for approval',
    'admin.role_applications.kyc.approved': 'Approved',
    'admin.role_applications.kyc.rejected': 'Sent back',
    'admin.role_applications.open_kyc': 'Open in Users →',
    'admin.role_applications.two_factor_on': 'Two-factor authentication is on.',
    'admin.role_applications.two_factor_off':
        'Two-factor authentication is off.',
    'admin.role_applications.representative':
        '{name} applies as {title} ({phone}).',
    'admin.role_applications.before_approval': 'Before you can approve',
    'admin.role_applications.incomplete': 'Missing or invalid: {fields}',
    'admin.role_applications.decision': 'Decision',
    'admin.role_applications.note': 'Note to the applicant',
    'admin.role_applications.note_hint':
        'A note is required to reject. To send back, tick the items to change; a note is optional. Approving makes this the applicant’s only role, replacing Investor if they hold it.',
    'admin.role_applications.note_hint_institution':
        'A note is required to reject. To send back, tick the items to change; a note is optional. Approving keeps the applicant an Investor, investing for the institution.',
    'admin.role_applications.reject': 'Reject',
    'admin.role_applications.more': 'Ask for more',
    'admin.revision.legend': 'What must the applicant change?',
    'admin.revision.group.details': 'Personal details and photos',
    'admin.revision.group.company': 'Company',
    'admin.revision.group.people': 'People',
    'admin.revision.group.licence': 'ICPAR licence',
    'admin.revision.group.coverage': 'Coverage',
    'admin.revision.group.institution': 'Commitment and account',
    'admin.revision.group.documents': 'Documents',
    'admin.revision.note_label': 'What to fix in {item}',
    'admin.revision.note_placeholder': 'What to fix (optional)',
    'admin.revision.ask_title': 'Ask for changes',
    'admin.revision.ask_body':
        'Tick each item the applicant must change. They see them flagged on their form, and get an email and an in-app notice.',
    'admin.revision.send_one': 'Send back with 1 item',
    'admin.revision.send_many': 'Send back with {count} items',
    'admin.role_applications.approving': 'Approving…',
    'admin.role_applications.history': 'History',
    'suite.app.business.switch':
        'Raise capital for your company. Add your company’s details and documents (KYB) to switch to Business.',
    'suite.app.auditor.switch':
        'Audit listed businesses. Add your ICPAR licence and coverage to switch to Auditor.',
    'suite.app.switch.one_role':
        'An account holds one role at a time. Your other application is with Compliance.',
    'suite.app.switch.held_business':
        'An account holds one role at a time, and yours is Business.',
    'suite.app.switch.held_institution':
        'An account holds one role at a time, and yours invests for an institution.',
    'suite.institution.prompt':
        'Investing for a pension fund, VC firm, insurer or other institution?',
    'suite.institution.apply': 'Apply as an institutional investor →',
    'suite.institution.under_review':
        'Your institutional investor application is with Compliance for review.',
    'suite.app.switch.held_auditor':
        'An account holds one role at a time, and yours is Auditor.',
    'suite.app.switch.under_review_summary':
        'Your application is with our Compliance team. We will tell you when it has been reviewed.',
    'suite.app.switch.asked_summary':
        'Compliance asked for a few changes. Open your application to see what to fix.',
    'suite.app.switch.start': 'Switch to this role →',
    'suite.app.switch.continue': 'Continue your application →',
    'suite.app.switch.fix': 'Fix and send again →',
    'suite.app.switch.under_review': 'Under review',
    'role.choice.title': 'Choose your role',
    'role.choice.kicker': 'Your role',
    'role.choice.subtitle':
        'Everyone starts as an Investor. You can switch to one other role. An account holds one role at a time.',
    'role.choice.current': 'Current',
    'role.choice.investor_approved': 'Your identity check is approved.',
    'role.choice.investor_pending':
        'Your identity check is sent and under review.',
    'role.choice.business.title': 'Business representative',
    'role.choice.business.body':
        'Raise capital for a company you represent. You add the company’s registration, people and documents (KYB).',
    'role.choice.business.start': 'Apply as a business',
    'role.choice.auditor.title': 'Auditor',
    'role.choice.auditor.body':
        'Audit listed businesses each month. You add your ICPAR practising certificate and the districts you cover.',
    'role.choice.auditor.start': 'Apply as an auditor',
    'role.choice.kyc_note':
        'You can send your application now. Compliance approves it once your identity check is approved.',
    'role.choice.kyc_link': 'See your identity check',
    'role.apply.kicker_business': 'Business application',
    'role.apply.kicker_auditor': 'Auditor application',
    'role.apply.progress': 'Application progress',
    'role.apply.step.company.title': 'Your company',
    'role.apply.step.company.subtitle':
        'As registered with RDB. We check these details against the RDB register.',
    'role.apply.step.people.title': 'People',
    'role.apply.step.people.subtitle':
        'You, the directors and everyone who owns 25% or more.',
    'role.apply.step.documents.title': 'Documents',
    'role.apply.step.documents.subtitle':
        'Clear copies of the company’s documents and each person’s ID.',
    'role.apply.step.licence.title': 'ICPAR licence',
    'role.apply.step.licence.subtitle':
        'Your ICPAR membership and current practising certificate.',
    'role.apply.step.coverage.title': 'Coverage and conflicts',
    'role.apply.step.coverage.subtitle':
        'Where you can audit, and your independence.',
    'role.apply.step.review.title': 'Check and send',
    'role.apply.step.review.subtitle':
        'Check your answers, then send them to our Compliance team.',
    'role.apply.company.rdb_code': 'RDB company code',
    'role.apply.company.rdb_code_hint': '9 digits, on your RDB certificate',
    'role.apply.company.legal_name': 'Registered name',
    'role.apply.company.tin': 'TIN',
    'role.apply.company.tin_hint': '9 digits, from RRA',
    'role.apply.company.company_type': 'Company type',
    'role.apply.company_type.private_limited': 'Private limited',
    'role.apply.company_type.public_limited': 'Public limited',
    'role.apply.company_type.cooperative': 'Cooperative',
    'role.apply.company_type.partnership': 'Partnership',
    'role.apply.company_type.other': 'Other',
    'role.apply.company.incorporated': 'Date of incorporation',
    'role.apply.company.district': 'District',
    'role.apply.company.sector': 'Sector',
    'role.apply.company.address': 'Registered address',
    'role.apply.company.phone': 'Company phone',
    'role.apply.people.your_title': 'Your title in the company',
    'role.apply.people.your_phone': 'Your phone',
    'role.apply.people.authorised':
        'I am authorised to act for this company on Rozine.',
    'role.apply.people.directors': 'Directors',
    'role.apply.people.no_major_owner':
        'No one owns or controls 25% or more of this institution (for example a pension fund, insurer or listed bank). Its directors are the people who control it.',
    'role.apply.people.owners': 'Owners with 25% or more',
    'role.apply.people.full_name': 'Full name',
    'role.apply.people.national_id': 'National ID',
    'role.apply.people.passport': 'Passport',
    'role.apply.people.id_number': 'ID number',
    'role.apply.people.nationality': 'Nationality',
    'role.apply.people.share': 'Share (%)',
    'role.apply.people.pep': 'Holds or held a prominent public position (PEP)',
    'role.apply.people.remove': 'Remove',
    'role.apply.people.add_director': '+ Add a director',
    'role.apply.people.add_owner': '+ Add an owner',
    'role.apply.document.rdb_certificate': 'RDB certificate of incorporation',
    'role.apply.document.tin_certificate': 'TIN certificate (RRA)',
    'role.apply.document.articles': 'Articles of association',
    'role.apply.document.shareholder_register': 'Shareholder register',
    'role.apply.document.board_resolution': 'Board resolution naming you',
    'role.apply.document.practising_certificate':
        'ICPAR practising certificate',
    'role.apply.document.person_id': 'ID of {name}',
    'role.apply.document.optional':
        'Optional. Needed if you are not a director.',
    'role.apply.document.staff_only': 'Only our Compliance team sees these.',
    'role.apply.document.formats': 'PDF, JPG or PNG, up to 10 MB each.',
    'role.apply.document.replace': 'Replace',
    'role.apply.document.tap': 'Tap to upload',
    'role.apply.document.view': 'View',
    'role.apply.licence.membership': 'ICPAR membership number',
    'role.apply.licence.certificate': 'Practising certificate number',
    'role.apply.licence.valid_until': 'Valid until',
    'role.apply.licence.firm': 'Audit firm (optional)',
    'role.apply.coverage.districts': 'Districts you can cover',
    'role.apply.coverage.conflicts': 'Independence',
    'role.apply.coverage.no_conflicts':
        'I have no financial or family interest in any business listed on Rozine.',
    'role.apply.coverage.will_declare':
        'I will declare any conflict before accepting an audit.',
    'role.apply.coverage.ethics': 'I follow the ICPAR code of ethics.',
    'role.apply.review.kyc_pending_title':
        'Your identity check is still under review',
    'role.apply.review.kyc_pending_body':
        'You can send this now. Compliance approves it once your identity check is approved.',
    'role.apply.review.uploaded': 'Uploaded',
    'role.apply.review.declare_business':
        'I confirm these details are true and complete, and that I may act for this company.',
    'role.apply.review.declare_auditor':
        'I confirm these details are true and that my licence is current.',
    'role.apply.blockers.title': 'Before Compliance can switch your role',
    'role.apply.blocker.INVESTOR_WALLET_BALANCE':
        'Withdraw the money in your Investor wallet.',
    'role.apply.blocker.INVESTOR_MONEY_MOVING':
        'Wait for your deposits and withdrawals to finish.',
    'role.apply.blocker.INVESTOR_COMMITMENTS':
        'Your open investments must close first.',
    'role.apply.blocker.INVESTOR_HOLDINGS':
        'You still hold investments. They must be repaid or sold first.',
    'role.apply.blocker.INVESTOR_MARKET_ORDERS':
        'Cancel your open market orders.',
    'role.apply.two_factor.title': 'Turn on two-factor authentication',
    'role.apply.two_factor.body':
        'Auditors must protect their account with two-factor authentication before sending their application.',
    'role.apply.two_factor.action': 'Open security settings',
    'role.apply.asked_for_more': 'Compliance asked for changes',
    'role.apply.flag.change': 'Compliance asked you to change this.',
    'role.apply.flag.note': 'Compliance: {note}',
    'role.apply.flag.list_title': 'Change these, then send it again:',
    'role.apply.flag.still_editable':
        'You can still change any other answer before you send it again.',
    'role.apply.rejected': 'Your last application was not approved',
    'role.apply.send': 'Send to Compliance',
    'role.apply.sending': 'Sending…',
    'role.apply.continue': 'Save and continue',
    'role.apply.saving': 'Saving…',
    'role.apply.waiting_uploads': 'Waiting for uploads to finish…',
    'role.apply.choose': 'Choose…',
    'role.apply.edit': 'Edit',
    'role.apply.back_home': 'Back to home',
    'role.apply.review_state.title': 'Application sent',
    'role.apply.review_state.business':
        'Our Compliance team is checking your company. You stay an Investor until it is approved.',
    'role.apply.review_state.auditor':
        'Our Compliance team is checking your licence. You stay an Investor until it is approved.',
    'role.choice.institution.title': 'Institutional investor',
    'role.choice.institution.body':
        'Invest for a pension fund, VC, bank or other institution. You add its registration, people, bank account and a monthly distribution of RWF 30M or more.',
    'role.choice.institution.start': 'Apply for an institution',
    'role.apply.kicker_institution': 'Institutional investor application',
    'role.apply.step.institution.title': 'Commitment and account',
    'role.apply.step.institution.subtitle':
        'What the institution distributes each month, and the bank account in its own name.',
    'role.apply.institution.type': 'Type of institution',
    'role.apply.institution.type.pension_fund': 'Pension fund',
    'role.apply.institution.type.venture_capital': 'Venture capital',
    'role.apply.institution.type.asset_manager': 'Asset manager',
    'role.apply.institution.type.insurer': 'Insurer',
    'role.apply.institution.type.bank': 'Bank',
    'role.apply.institution.type.corporate_treasury': 'Corporate treasury',
    'role.apply.institution.type.other': 'Other',
    'role.apply.institution.monthly_commitment': 'Monthly distribution (RWF)',
    'role.apply.institution.monthly_commitment_hint':
        'At least RWF {amount} a month',
    'role.apply.institution.month': 'month',
    'role.apply.institution.account': 'Institution’s bank account',
    'role.apply.institution.bank_name': 'Bank',
    'role.apply.institution.account_number': 'Account number',
    'role.apply.institution.account_name': 'Account name',
    'role.apply.institution.account_name_hint':
        'Must be the registered name: {name}',
    'role.apply.institution.declarations': 'How the institution invests',
    'role.apply.institution.automates':
        'The institution will distribute RWF {amount} every month through Auto-Deploy, and will keep its account topped up for each month.',
    'role.apply.institution.own_rules':
        'The institution sets its own investing rules and caps. Rozine does not recommend businesses.',
    'role.apply.document.authorisation_letter':
        'Letter or board resolution authorising you to act for the institution',
    'role.apply.document.bank_letter':
        'Bank letter confirming the account is in the institution’s name',
    'role.apply.review.declare_institution':
        'I confirm these details are true and complete, and that I may act for this institution.',
    'role.apply.review_state.institution':
        'Our Compliance team is checking the institution. You stay an Investor, and invest for it once it is approved.',
    'role.apply.review_state.sent': 'Application sent',
    'role.apply.review_state.kyc': 'Your identity check approved',
    'role.apply.review_state.compliance': 'Compliance decision',
    'suite.request_access.business.title': 'Request Business access',
    'suite.request_access.business.body':
        'Tell us which business you want to raise capital for. Rozine staff verify the business and you as its representative before Business access opens.',
    'suite.request_access.business.organization': 'Business name',
    'suite.request_access.business.reference': 'RDB company code (optional)',
    'suite.request_access.auditor.title': 'Request Auditor access',
    'suite.request_access.auditor.body':
        'Audit Partners are licensed accountants. Rozine staff check your ICPAR licence before Auditor access opens. An Auditor account cannot also invest or raise capital.',
    'suite.request_access.auditor.organization': 'Audit firm (optional)',
    'suite.request_access.auditor.reference': 'ICPAR licence number',
    'suite.request_access.phone': 'Phone number (optional)',
    'suite.request_access.note': 'Anything staff should know (optional)',
    'suite.request_access.submit': 'Send request',
    'suite.request_access.sending': 'Sending…',
    'suite.request_access.cancel': 'Cancel',
    'suite.app.investor.add':
        'Add Investor access to your verified identity. No second identity check.',
    'suite.add_investor.title': 'Add Investor access',
    'suite.add_investor.body':
        'Your identity is already verified for your Business account, so you will not be asked to verify it again. Read and accept the Investor terms to start investing.',
    'suite.add_investor.accept':
        'Continuing means you agree to these Investor terms.',
    'suite.add_investor.confirm': 'Add Investor access',
    'suite.add_investor.cancel': 'Cancel',
    'suite.add_investor.network_error':
        'We could not add Investor access. Check your connection and try again.',
    'suite.add_investor.terms_changed':
        'The Investor terms have changed. Refresh your access and read them again.',
    'suite.add_investor.unavailable':
        "Investor access can't be added to this account here. Refresh your access, or contact Rozine.",
    'suite.app.investor.preview':
        'Browse open deals now. Investing opens once your identity is verified.',
    'suite.app.investor.title': 'Investor',
    'suite.app.investor.description':
        'Discover verified businesses, invest, track returns.',
    'suite.app.business.title': 'Business',
    'suite.app.business.description':
        'Raise capital, report to investors monthly.',
    'suite.app.auditor.title': 'Auditor',
    'suite.app.auditor.description':
        'Field-verify on site, audit reports, earn yield.',
    'suite.blocker.action.verify_email': 'Verify your email →',
    'suite.blocker.action.verify_identity': 'Verify your identity →',
    'suite.blocker.action.contact': 'Contact Rozine support →',
    'suite.blocker.EMAIL_VERIFICATION_REQUIRED.title':
        'Verify your email first',
    'suite.blocker.EMAIL_VERIFICATION_REQUIRED.body':
        'Confirm the link we emailed you, then your apps appear here.',
    'suite.blocker.IDENTITY_NOT_LINKED.title':
        'Your identity is not set up yet',
    'suite.blocker.IDENTITY_NOT_LINKED.body':
        'Your sign-in is not linked to a verified identity, so no app can open yet.',
    'suite.blocker.IDENTITY_VERIFICATION_PENDING.body':
        "Your identity check is with our Compliance team. You can invest once it's confirmed.",
    'suite.blocker.IDENTITY_VERIFICATION_REQUIRED.title': 'Ready to invest?',
    'suite.blocker.PARTY_AUTHORITY_REQUIRED.title':
        'Signing authority is needed',
    'suite.blocker.PARTY_AUTHORITY_REQUIRED.body':
        'This organisation account needs a verified signatory before any app can open.',
    'suite.blocker.ROLE_MEMBERSHIP_INVALID.title':
        'Your account needs attention',
    'suite.blocker.ROLE_MEMBERSHIP_INVALID.body':
        'One of your app memberships could not be read. Support can fix it for you.',
    'suite.blocker.ROLE_MEMBERSHIP_CONFLICT.title':
        'These apps cannot be combined',
    'suite.blocker.ROLE_MEMBERSHIP_CONFLICT.body':
        'An Audit Partner cannot also invest or raise on Rozine. Support will help you choose.',

    'business.auth.wordmark': 'rozine',
    'business.auth.for_business': 'For business',
    'business.auth.rdb_verified': 'RDB verified',
    'business.auth.secure': 'Secure',
    'business.auth.please_wait': 'Please wait…',
    'business.auth.login.head_title': 'Business log in',
    'business.auth.login.title': 'Welcome back',
    'business.auth.login.subtitle': 'Log in to your issuer dashboard.',
    'business.auth.login.email_label': 'Work email',
    'business.auth.login.email_placeholder': 'you@company.rw',
    'business.auth.login.password_label': 'Password',
    'business.auth.login.password_placeholder': '••••••••',
    'business.auth.login.submit': 'Log in',
    'business.auth.login.switch_prompt': 'New to Rozine?',
    'business.auth.login.switch_action': 'Register a business',
    'business.auth.register.head_title': 'Register your business',
    'business.auth.register.title': 'Register your business',
    'business.auth.register.subtitle':
        'Verify your company with the Rwanda Development Board.',
    'business.auth.register.code_label': 'RDB company code',
    'business.auth.register.code_placeholder': '102938475',
    'business.auth.register.rdb_note':
        'We verify your company directly with the Rwanda Development Board — no personal login required.',
    'business.auth.register.matched': '✓ Company matched at RDB',
    'business.auth.register.name_label': 'Registered business name',
    'business.auth.register.name_placeholder': 'e.g. Karongi Freight Ltd',
    'business.auth.register.code_sent':
        'Enter a 6-digit code sent to the phone and email registered for this business at RDB.',
    'business.auth.register.otp_label': 'One-time code',
    'business.auth.register.otp_placeholder': '6-digit code',
    'business.auth.register.resend': 'Resend code',
    'business.auth.register.verify_company': 'Verify company code',
    'business.auth.register.verifying_company': 'Verifying with RDB…',
    'business.auth.register.verify_code': 'Verify & continue',
    'business.auth.register.verifying_code': 'Verifying code…',
    'business.auth.register.switch_prompt': 'Already registered?',
    'business.auth.register.switch_action': 'Log in',
    'common.currency.rwf': 'RWF',
    'app.nav.label': 'App navigation',
    'app.nav.launcher': 'Launcher',
    'app.nav.off': 'Off',
    'app.read_failure.server':
        "Rozine couldn't load this just now. Anything you already sent is unaffected.",
    'app.read_failure.network':
        "Couldn't reach Rozine. Check your connection, then try again.",
    'app.read_failure.retry': 'Try again',
    'app.connectivity.offline':
        "You're offline. What you see may be out of date, and nothing can be sent until you're back online.",
    'business.nav.home': 'Home',
    'business.nav.reports': 'Reports',
    'business.nav.readiness': 'Readiness',
    'business.nav.market': 'Market',
    'business.nav.profile': 'Profile',
    'business.readiness.title': 'Readiness',
    'business.readiness.subtitle':
        'How your business grows toward the capital market, in step with its size. Only you see this page.',
    'business.readiness.stage.0': 'Below Foundation',
    'business.readiness.stage.1': 'Stage 1 · Foundation',
    'business.readiness.stage.2': 'Stage 2 · Growth',
    'business.readiness.stage.3': 'Stage 3 · Scale',
    'business.readiness.stage.4': 'Stage 4 · Market',
    'business.readiness.stage_pending': 'Stage not set yet',
    'business.readiness.status.building': 'Building',
    'business.readiness.status.ready': 'Ready',
    'business.readiness.vmr': 'Verified monthly revenue',
    'business.readiness.vmr_basis':
        'The average of your last 3 published monthly reports.',
    'business.readiness.reports_needed': {
        one: 'Your stage is set once 3 monthly reports are published. {count} more to go.',
        other: 'Your stage is set once 3 monthly reports are published. {count} more to go.',
    },
    'business.readiness.pending.up': {
        one: '{count} reading so far points to {stage}. The stage moves up after {needed} readings in a row, with 2 of the last 3 months there too.',
        other: '{count} readings in a row point to {stage}. The stage moves up after {needed} readings in a row, with 2 of the last 3 months there too.',
    },
    'business.readiness.pending.down': {
        one: '{count} reading so far points to {stage}. The stage moves down only after {needed} readings in a row, with 2 of the last 3 months there too.',
        other: '{count} readings in a row point to {stage}. The stage moves down only after {needed} readings in a row, with 2 of the last 3 months there too.',
    },
    'business.readiness.next':
        '{stage} starts at {threshold} a month: {gap} to go.',
    'business.readiness.next_reached':
        '{stage} starts at {threshold} a month. Your average is there: hold it for {needed} readings in a row.',
    'business.readiness.top': 'You are in the top stage.',
    'business.readiness.ready_rule':
        'Ready comes when every requirement due is met, your three signals stay on target for 3 reports in a row, and you pass your stage’s core Academy modules.',
    'business.readiness.guidance.title': 'Monthly guidance',
    'business.readiness.guidance.rule':
        'After each published report, each signal is measured against the target for your stage, with one action.',
    'business.readiness.guidance.empty':
        'Your guidance starts once a month you sent figures for is verified in a published report.',
    'business.readiness.guidance.record_gap': 'Record Gap',
    'business.readiness.guidance.forecast_error': 'Forecast Error',
    'business.readiness.guidance.on_target': 'On target',
    'business.readiness.guidance.off_target': 'Off target',
    'business.readiness.guidance.value': {
        one: '{value}% over the last {count} month. Target: {target}% or less.',
        other: '{value}% over the last {count} months. Target: {target}% or less.',
    },
    'business.readiness.guidance.bias.over':
        'Your forecasts were above the money that came in.',
    'business.readiness.guidance.bias.under':
        'Your forecasts were below the money that came in.',
    'business.readiness.guidance.record_gap.keep':
        'Keep recording every sale and every payment in your books on the day it happens.',
    'business.readiness.guidance.record_gap.fix':
        'Record every cash sale and every payment in your books on the same day, and keep each receipt.',
    'business.readiness.guidance.forecast_error.keep':
        'Keep starting each forecast from your verified average and the orders you hold in writing.',
    'business.readiness.guidance.forecast_error.fix':
        "Start next month's forecast from your verified average, and add only orders you hold in writing.",
    'business.academy.title': 'Academy',
    'business.academy.intro':
        'Short lessons for your stage. Each module is a set of flashcards, then a test of {questions} questions. {pass} correct answers pass.',
    'business.academy.core_title': 'Core modules for {stage}',
    'business.academy.preview_title': 'Preview of {stage}',
    'business.academy.preview_body':
        'Cards only. The test opens when you reach this stage.',
    'business.academy.cards': {
        one: '{count} card',
        other: '{count} cards',
    },
    'business.academy.state.open': 'Test open',
    'business.academy.state.passed': 'Passed',
    'business.academy.state.waiting': 'Retake from {date}',
    'business.academy.state.preview': 'Preview',
    'business.academy.best': 'Best score: {score} of {total}',
    'business.academy.syllabus':
        'Academy: {passed} of {total} core modules passed for your stage.',
    'business.academy.open': 'Open the Academy',
    'business.academy.back': 'Back',
    'business.academy.flashcards': 'Flashcards',
    'business.academy.card_progress': 'Card {current} of {total}',
    'business.academy.show_back': 'Show answer',
    'business.academy.previous': 'Previous',
    'business.academy.start_test': 'Start the test',
    'business.academy.stars': { one: '{count} star', other: '{count} stars' },
    'business.academy.progress': 'Progress',
    'business.academy.term': 'Flashcard',
    'business.academy.flip_hint': 'Tap the card to turn it over.',
    'business.academy.still_learning': 'Still learning',
    'business.academy.got_it': 'Got it',
    'business.academy.feedback.known': 'Nice one! +1 star',
    'business.academy.feedback.learning':
        'No problem. This card comes back at the end.',
    'business.academy.practice_round': {
        one: 'Practice again: {count} card to go',
        other: 'Practice again: {count} cards to go',
    },
    'business.academy.skip_to_test': 'Skip to the test',
    'business.academy.deck_done_title': 'Deck complete!',
    'business.academy.deck_done_body':
        'You knew {known} of {total} cards on the first try.',
    'business.academy.deck_done_ready':
        'You are ready for the test: {count} questions, {pass} correct answers pass.',
    'business.academy.deck_done_revise':
        'Come back to these cards whenever you want a refresher.',
    'business.academy.restart_cards': 'Go through the cards again',
    'business.academy.back_to_academy': 'Back to the Academy',
    'business.academy.back_to_cards': 'Back to the cards',
    'business.academy.go_to_question': 'Go to question {current}',
    'business.academy.next_question': 'Next question',
    'business.academy.review_answers': 'Review answers',
    'business.academy.review_title': 'Check your answers',
    'business.academy.unanswered': 'Not answered yet',
    'business.academy.change': 'Change',
    'business.academy.change_answer': 'Change answer {current}',
    'business.academy.ready_to_send': 'All answered. Send when you are ready.',
    'business.academy.test_title': 'Test',
    'business.academy.test_intro':
        'Answer all {count} questions. {pass} correct answers pass.',
    'business.academy.question': 'Question {current} of {total}',
    'business.academy.left': {
        one: '{count} question left to answer.',
        other: '{count} questions left to answer.',
    },
    'business.academy.send': 'Send answers',
    'business.academy.sending': 'Sending…',
    'business.academy.result.passed': 'Passed with {score} of {total}.',
    'business.academy.result.waiting':
        'Not passed: {score} of {total}. The test reopens on {date} CAT with new questions.',
    'business.academy.missed.title': {
        one: 'You missed {count} question. Revise it before your next try:',
        other: 'You missed {count} questions. Revise them before your next try:',
    },
    'business.academy.missed.help':
        'The answers are in the cards below. The next test draws its questions again.',
    'business.academy.result.open':
        'Not passed: {score} of {total}. Your next test is ready below.',
    'business.academy.note.passed':
        'You have passed this module. Its cards stay here to revise.',
    'business.academy.note.preview':
        'This module belongs to the next stage. Its test opens when you reach it.',
    'business.readiness.milestones.title':
        'Milestones toward the capital market',
    'business.readiness.milestones.rule':
        'Each milestone is reached automatically once every condition is met. Conditions Rozine cannot measure yet are shown as pending.',
    'business.readiness.milestones.bond.title': 'Bond track',
    'business.readiness.milestones.bond.summary':
        'Meet every condition and Rozine prepares your bond-readiness file.',
    'business.readiness.milestones.bond.reached':
        'Every condition is met. Rozine prepares your bond-readiness file.',
    'business.readiness.milestones.clinic.title':
        'RSE Investment Clinic referral',
    'business.readiness.milestones.clinic.summary':
        'Meet every condition and Rozine can refer you to the Rwanda Stock Exchange Investment Clinic, with your consent. Referrals start once Rozine’s agreement with the RSE is signed.',
    'business.readiness.milestones.clinic.reached':
        'Every condition is met. Rozine refers you, with your consent, once its agreement with the RSE is signed.',
    'business.readiness.milestones.condition.stage': 'Stage 3 or 4',
    'business.readiness.milestones.condition.ready_6_months':
        'Ready for 6 months in a row',
    'business.readiness.milestones.condition.ready_12_months':
        'Ready for 12 months in a row',
    'business.readiness.milestones.condition.notes_on_time':
        '3 or more Rozine commercial papers, every instalment collected on its due day',
    'business.readiness.milestones.condition.audited_statements':
        'Audited annual statements uploaded',
    'business.readiness.milestones.condition.limited_company':
        'A limited company',
    'business.readiness.milestones.condition.trading_3_years':
        '3 or more years trading',
    'business.readiness.milestones.condition.no_proceedings':
        'No major legal proceedings',
    'business.readiness.milestones.state.met': 'Met',
    'business.readiness.milestones.state.not_met': 'Not met',
    'business.readiness.milestones.state.pending': 'Pending',
    'business.readiness.stages': 'The four stages',
    'business.readiness.stage_from': 'From {amount} a month',
    'business.readiness.current': 'Current',
    'business.readiness.months': 'Months counted',
    'business.readiness.months_empty': 'No monthly report is published yet.',
    'business.readiness.requirements': 'Requirements',
    'business.readiness.requirements_rule':
        'Your size sets these requirements. Your CPA confirms each one at the monthly visit.',
    'business.readiness.requirement.status.not_triggered': 'Not yet',
    'business.readiness.requirement.status.due': 'Due',
    'business.readiness.requirement.status.overdue': 'Overdue',
    'business.readiness.requirement.status.met': 'Met',
    'business.readiness.requirement.status.lapsed': 'Lapsed',
    'business.readiness.requirement.due_by': {
        one: 'Due by {date} · {count} day left',
        other: 'Due by {date} · {count} days left',
    },
    'business.readiness.requirement.lapsed_by': {
        one: 'Meet it again by {date} · {count} day left',
        other: 'Meet it again by {date} · {count} days left',
    },
    'business.readiness.requirement.overdue_line':
        'Overdue since {date}. Your next raise waits until it is met.',
    'business.readiness.requirement.met_on': 'Confirmed on {date}',
    'business.readiness.requirement.met_entry':
        'Checked when you joined Rozine',
    'business.readiness.requirement.applies_entry':
        'Applies once your entry audit is published',
    'business.readiness.requirement.applies_stage': 'Applies from {stage}',
    'business.readiness.requirement.applies_headcount':
        'Applies from {count} employees',
    'business.readiness.requirement.C1.title': 'Tax and RSSB up to date',
    'business.readiness.requirement.C1.detail':
        'Tax clearance and RSSB contributions current.',
    'business.readiness.requirement.F1.title':
        'Business money in business accounts',
    'business.readiness.requirement.F1.detail':
        'All business money goes through business-named accounts, with at least 90% of verified revenue traceable to them.',
    'business.readiness.requirement.F2.title': 'Qualified accountant',
    'business.readiness.requirement.F2.detail':
        'A qualified accountant, employed or contracted, and accounting software in use.',
    'business.readiness.requirement.F3.title': 'Finance manager',
    'business.readiness.requirement.F3.detail':
        'A full-time qualified finance manager (CPA, ACCA or equivalent, at least 3 years) and monthly management accounts.',
    'business.readiness.requirement.F4.title': 'External audit',
    'business.readiness.requirement.F4.detail':
        'An annual audit under IFRS for SMEs by an ICPAR auditor other than your Rozine CPA, and payments prepared and approved by different people.',
    'business.readiness.requirement.P1.title': 'Contracts for every employee',
    'business.readiness.requirement.P1.detail':
        'Written contracts and RSSB registration for every employee.',
    'business.readiness.requirement.P2.title': 'HR lead and policy',
    'business.readiness.requirement.P2.detail':
        'A named HR lead or contracted HR provider, and a written HR policy.',
    'business.readiness.requirement.G1.title': 'Board of directors',
    'business.readiness.requirement.G1.detail':
        'A board of at least 2 directors meeting quarterly with minutes, and a written payment delegation.',
    'business.readiness.requirement.G2.title': 'Independent director',
    'business.readiness.requirement.G2.detail':
        'At least one independent director, a governance code and a related-party register.',
    'business.market.title': 'Market Overview',
    'business.market.subtitle':
        'How your commercial papers are performing on the secondary market.',
    'business.market.tile.demand': 'DEMAND',
    'business.market.tile.price': 'AVG SECONDARY PRICE',
    'business.market.tile.volume': 'VOLUME (7D)',
    'business.market.tile.liquidity': 'LIQUIDITY SCORE',
    'business.market.chart': 'Secondary price',
    'business.market.range': 'Price range',
    'business.market.range_7d': '7D',
    'business.market.range_14d': '14D',
    'business.market.range_30d': '30D',
    'business.market.chart_empty': 'No secondary trades yet.',
    'business.market.high': 'PERIOD HIGH',
    'business.market.low': 'PERIOD LOW',
    'business.market.notes': 'Your commercial papers on the market',
    'business.market.notes_empty_title':
        'None of your commercial papers trade yet',
    'business.market.notes_empty_body':
        'Commercial papers investors resell before maturity will show here with their price.',
    'business.home.head_title': 'Home',
    'business.home.wallet_balance': 'Wallet balance',
    'business.home.deposit': 'Deposit',
    'business.home.withdraw': 'Withdraw',
    'business.home.notifications': 'Notifications',
    'business.home.notifications_unread': 'Notifications, {count} unread',
    'business.home.company_code': 'RDB {code}',
    'business.home.rozine_rating': 'Rozine internal score',
    'business.rating.pending': 'Pending audit',
    'business.rating.pending_hint': 'Rated after your first audited month',
    'business.rating.pending_next':
        "Your internal score appears once your first monthly report is audited. We'll tell you when your audit opens, so you can get the month's records ready.",
    'business.rating.band.strong': 'Strong',
    'business.rating.band.stable': 'Stable',
    'business.rating.band.weak': 'Weak',
    'business.rating.band.distressed': 'Distressed',
    'business.home.raising_now': 'Raising now',
    'business.waitlist.kicker': 'On the waitlist',
    'business.waitlist.title': 'Number {position} · expected to start {date}',
    'business.waitlist.body':
        'Investor money is funding the raises already approved, so new businesses are joining in turn. Your Audit Partner visit is booked when your turn comes. You pay nothing while you wait.',
    'business.waitlist.leave': 'Leave the waitlist',
    'business.home.funded_progress': '{title} funding progress',
    'business.home.raised_of': '{raised} of {target}',
    'business.home.investors_link': '{count} investors ›',
    'business.today.title': 'Today',
    'business.today.subtitle': 'What needs you right now.',
    'business.today.approved.kicker': 'Application approved',
    'business.today.approved.sub':
        'Pay the {fee} application fee to publish it to investors.',
    'business.today.approved.cta': 'Pay fee & publish',
    'business.today.approved.sub_free':
        "Publish it to investors. There's no listing fee.",
    'business.today.approved.cta_free': 'Publish',
    'business.today.scheduled.kicker': 'Raise scheduled',
    'business.today.scheduled.sub': 'Expected to open {date}',
    'business.today.scheduled.sub_unknown':
        'Waiting for investor money · {pct}% ready',
    'business.today.scheduled.cta': 'View',
    'business.today.cosign.kicker': 'Audit report ready',
    'business.today.cosign.sub':
        'Your CPA sealed it. Read the findings. There is nothing to sign.',
    'business.today.cosign.cta': 'Review report',
    'business.today.cosign.due': 'Dispute by {date} · {hours} h left',
    'business.today.cosign.sign_sub':
        'Your CPA sealed it. Read the findings before you co-sign.',
    'business.today.cosign.sign_cta': 'Review & co-sign',
    'business.today.signature.kicker': 'Signature needed',
    'business.today.signature.sub':
        'Your signature is needed before this application can be submitted.',
    'business.today.signature.cta': 'Review & sign',
    'business.today.awaiting.kicker': 'Awaiting signatures',
    'business.today.awaiting.sub': 'Waiting for {names} to sign.',
    'business.today.awaiting.cta': 'Open application',
    'business.today.declined.kicker': 'Application declined',
    'business.today.declined.sub':
        'Outside your approved capacity — talk to us before resubmitting.',
    'business.today.declined.cta': 'See why',
    'business.today.disbursement.kicker': 'Raise complete',
    'business.today.disbursement.cta': 'Confirm disbursement',
    'business.today.audit.kicker': 'Audit window',
    'business.today.audit.title': '{month} audit',
    'business.today.audit.sub_open':
        'Your CPA visits after month end · sealed by {sealed}',
    'business.today.audit.sub_closing':
        'Month closes in {days} days · sealed by {sealed}',
    'business.today.audit.cta': 'Get ready',
    'business.today.repayment.kicker': 'Upcoming repayment',
    'business.today.repayment.sub': '{note} · Due {date}',
    'business.today.repayment.cta': 'Open Repayments',
    'business.today.visit_ready.kicker': 'Get ready for this month’s visit',
    'business.today.visit_ready.sub':
        'Your CPA visits between {from} and {by}.',
    'business.today.visit_ready.cta': 'Open the checklist',
    'business.today.blocked.kicker': 'Application on hold',
    'business.today.blocked.untitled': 'Your application',
    'business.today.blocked.sub.UNDERWRITING_EVIDENCE_REQUIRED':
        'Your statements must be verified by an Audit Partner before you can continue.',
    'business.today.blocked.sub.VERIFIED_HISTORY_INSUFFICIENT':
        'More verified months of statements are needed before you can continue.',
    'business.today.blocked.sub.STATEMENTS_OUT_OF_DATE':
        'Your newest verified statements are more than 45 days old. Upload last month’s statements to continue.',
    'business.today.blocked.sub.OBLIGATION_EVIDENCE_REQUIRED':
        'Rozine is checking your existing loans’ repayment schedule. Nothing is needed from you yet.',
    'business.today.blocked.sub.STATEMENT_REVIEW_PENDING':
        'An Audit Partner is reviewing your newest statements. Nothing is needed from you yet.',
    'business.today.blocked.sub.POLICY_INPUT_REQUIRED':
        'Rozine needs to check your credit history and existing loans first. Nothing is needed from you.',
    'business.today.blocked.sub.RESTRICTION_ACTIVE':
        'A restriction on your account stops this application for now.',
    'business.today.blocked.sub.other':
        'Something needs attention before you can continue.',
    'business.today.blocked.cta': "See what's needed",
    'business.today.caught_up.title': "You're all caught up",
    'business.today.caught_up.body':
        "No repayments or actions due. We'll let you know the moment something needs you.",
    'business.capital.title': 'Your capital',
    'business.capital.subtitle':
        'Your all-time track record, across every commercial paper.',
    'business.capital.active_notes': '{count} active',
    'business.capital.active_and_repaying':
        '{active} active · {repaying} repaying',
    'business.capital.repaying_notes': '{count} repaying',
    'business.capital.about': 'About {label}',
    'business.capital.close': 'Close',
    'business.capital.raised.label': 'Raised',
    'business.capital.raised.about':
        'Total capital you’ve raised from investors across every commercial paper you’ve ever issued on Rozine.',
    'business.capital.investors.label': 'Investors',
    'business.capital.investors.about':
        'Unique investors backing your commercial papers. Anyone who invested in more than one of your commercial papers is counted once.',
    'business.capital.repaid.label': 'Repaid',
    'business.capital.repaid.about':
        'Principal and returns you’ve repaid to investors across all your commercial papers to date.',
    'business.capital.on_time.label': 'On-time',
    'business.capital.on_time.about':
        'Share of your scheduled repayments made on or before their due date, all-time.',
    'business.note.title': 'Your commercial papers',
    'business.note.filter_label': 'Filter commercial papers by status',
    'business.note.filter.draft': 'Draft',
    'business.note.filter.active': 'Active',
    'business.note.filter.repaying': 'Repaying',
    'business.note.filter.failed': 'Failed',
    'business.note.filter.archived': 'Archived',
    'business.note.status.draft': 'Draft',
    'business.note.status.active': 'Active',
    'business.note.status.funded': 'Funded',
    'business.note.status.repaying': 'Repaying',
    'business.note.status.completed': 'Repaid',
    'business.note.status.failed': 'Failed',
    'business.note.funded': 'funded',
    'business.note.investors': '{count} investors',
    'business.note.continue_application': 'Continue application',
    'business.note.empty.title': 'No commercial papers with this status',
    'business.note.empty.body': 'Start a raise to fund your business.',
    'business.grow.title': 'Grow',
    'business.grow.subtitle': "Raise more when you're ready.",
    'business.grow.headroom': 'Headroom available',
    'business.grow.headroom_body': 'You can raise this much more now.',
    'business.grow.headroom_body_none':
        'No new raise is possible yet: what is left is below the minimum raise.',
    'business.grow.headroom_body_waiting':
        'The most your next raise could be, once it opens.',
    'business.grow.apply': 'Apply for a raise',
    'business.apply.head_title': 'Apply for a raise',
    'business.apply.label': 'Raise application',
    'business.apply.close': 'Close',
    'business.apply.back': 'Back',
    'business.apply.progress': 'Application progress',
    'business.apply.step_of': 'Step {step} of {total}',
    'business.apply.continue': 'Continue',
    'business.apply.saving': 'Saving…',
    'business.apply.submit': 'Sign application',
    'business.apply.submitting': 'Signing…',
    'business.apply.incomplete': 'Complete this step to continue',
    'business.apply.business.title': 'Business & finances',
    'business.apply.business.subtitle':
        'From your RDB certificate and your verified bank & mobile-money statements. Review it — if it looks right, continue.',
    'business.apply.business.rdb_verified': '✓ RDB verified',
    'business.apply.business.statements_verified': '✓ Statements verified',
    'business.apply.business.policy_check_next':
        'Next, Rozine needs to check your current credit history and existing loans. You don’t need to do anything, and this page updates once it is done.',
    'business.apply.business.active': '● Active',
    'business.apply.business.established': 'Est. {year}',
    'business.apply.business.standing': 'Financial standing',
    'business.apply.business.statements_badge': 'Statements verified',
    'business.apply.business.period': {
        one: '{from} – {through} · {count} month',
        other: '{from} – {through} · {count} months',
    },
    'business.apply.business.partial_year': {
        one: '{year} · {count} month',
        other: '{year} · {count} months',
    },
    'business.apply.business.revenue': 'Revenue',
    'business.apply.business.costs': 'Costs',
    'business.apply.business.net_profit': 'Net operating cash',
    'business.apply.business.existing_debt': 'Existing debt',
    'business.apply.business.crb_verified': '✓ CRB verified',
    'business.apply.business.year_by_year': 'Year by year',
    'business.apply.business.capacity': 'Approved capacity',
    'business.apply.business.capacity_basis': '· cash × stock cover',
    'business.apply.business.capacity_pending': 'Pending audit',
    'business.apply.business.capacity_body':
        'The largest raise the cash your business generates can carry at your verified stock cover. Every offer is sized within it.',
    'business.apply.raise.title': 'Your raise',
    'business.apply.raise.subtitle': 'Set your terms and pitch to investors.',
    'business.apply.raise.fundraise': '1 · Fundraise',
    'business.apply.raise.note_title':
        'Commercial paper title · what this raise is for',
    'business.apply.raise.note_title_placeholder':
        'e.g. Cold-Chain Hub, Fleet Expansion…',
    'business.apply.raise.note_title_help':
        'Name the specific project investors are funding.',
    'business.apply.raise.target': 'Fundraising target (RWF)',
    'business.apply.raise.term': 'Term',
    'business.apply.raise.term_months': '{months} Months',
    'business.apply.raise.rate': 'Rate',
    'business.apply.raise.rate_info': 'How this yield is calculated',
    'business.apply.raise.rate_how': 'How your rate is set',
    'business.apply.raise.rate_one_charge':
        'Interest is fixed for the full term. Your quote shows any platform fee and the amount you receive at payout.',
    'business.apply.raise.rate_yours': 'Your internal score',
    'business.apply.raise.rate_rated': 'Rated {band}',
    'business.apply.raise.rate_best': 'Strongest score, 3 months',
    'business.apply.raise.rate_best_detail': 'Best rate on Rozine',
    'business.apply.raise.rate_term_detail':
        'Investors earn {rate}%, your rate less the 2-point spread',
    'business.apply.raise.rate_term_detail_same':
        'Investors earn the same {rate}%',
    'business.apply.raise.rate_cap': 'Never above {cap}%',
    'business.apply.raise.quote_pending':
        'Enter a target and a term to see your quote.',
    'business.apply.raise.notes': 'Commercial papers',
    'business.apply.raise.notes_info': 'About Rozine commercial papers',
    'business.apply.raise.note_unit':
        'The minimum investment amount is {price}.',
    'business.apply.raise.term_label': 'Term · months to repay',
    'business.apply.raise.term_any': '· any {min}–{max}',
    'business.apply.raise.amount_raised': 'Amount raised',
    'business.apply.raise.fee_at_payout':
        'A platform fee is deducted when this is paid out to you. You repay the full amount raised.',
    'business.apply.raise.interest': '+ Interest',
    'business.apply.raise.interest_basis': '({rate}% flat · {months} months)',
    'business.apply.raise.fee_at_payout_amount':
        'A platform fee of {fee} is deducted when this is paid out, so you receive {payout}. You repay the full amount raised.',
    'business.apply.raise.fee_waived':
        'There is no platform fee on this raise: you receive the full {payout} when it is paid out. You repay the full amount raised.',
    'business.apply.raise.interest_split':
        'Investors earn {investors}. Rozine’s {points}-point spread of {spread} is inside each instalment.',
    'business.apply.raise.you_repay': 'You repay',
    'business.apply.raise.per_month': '{amount} / month',
    'business.apply.raise.first_payment': 'Starting 1 month after funding',
    'business.apply.raise.reserve': 'Investor protection reserve',
    'business.apply.raise.reserve_detail':
        'Taken out of the charge · nothing extra to pay',
    'business.apply.raise.use_of_funds': 'Use of funds',
    'business.apply.raise.use.inventory': 'Inventory',
    'business.apply.raise.use.expansion': 'Expansion',
    'business.apply.raise.use.equipment': 'Equipment',
    'business.apply.raise.use.hiring': 'Hiring',
    'business.apply.raise.use.working_capital': 'Working Capital',
    'business.apply.raise.use.other': 'Other',
    'business.apply.raise.show_investors': '2 · Show investors who you are',
    'business.apply.raise.logo': 'Logo',
    'business.apply.raise.photos_help':
        'Add your logo and up to 7 photos — products, facilities, team and operations.',
    'business.apply.raise.slot.products': 'Products',
    'business.apply.raise.slot.facilities': 'Facilities',
    'business.apply.raise.slot.team': 'Team',
    'business.apply.raise.slot.operations': 'Operations',
    'business.apply.raise.slot.customers': 'Customers',
    'business.apply.raise.slot.impact': 'Impact',
    'business.apply.raise.slot.brand': 'Brand',
    'business.apply.raise.story': '3 · Your story',
    'business.apply.raise.story_prompt':
        'Why should investors trust your business?',
    'business.apply.raise.story_placeholder':
        'Sebeya Logistics has moved goods across East Africa for 8 years...',
    'business.apply.raise.story_count': '{count} / 100 words',
    'business.apply.review.title': 'Review & sign',
    'business.apply.review.subtitle':
        'Acknowledge the risks, agree to the terms, and sign to submit.',
    'business.apply.review.risk_disclosures': 'Risk disclosures',
    'business.apply.review.agreements': 'Agreements',
    'business.apply.review.agree_terms_prefix': 'I agree to the',
    'business.apply.review.agree_privacy_prefix': 'I have read the',
    'business.apply.review.document.terms': 'Terms & Conditions',
    'business.apply.review.document.privacy': 'Privacy Note',
    'business.apply.review.read': 'Read',
    'business.apply.review.document_intro':
        'Rozine · Republic of Rwanda · version {version}. A summary of the key clauses, then the full text you accept.',
    'business.apply.review.got_it': 'Got it',
    'business.apply.review.sign_submit': 'Sign & submit',
    'business.apply.review.full_name': 'Your full name',
    'business.apply.review.full_name_placeholder': 'Robert Mugisha',
    'business.apply.review.signature': 'Digital signature',
    'business.apply.review.sign_here': 'Sign here',
    'business.apply.review.due_on_approval': 'Due on approval',
    'business.apply.review.application_fee': 'Application fee',
    'business.apply.review.application_fee_when':
        'One-time, charged when approved.',
    'business.apply.review.application_fee_free': 'No application fee.',
    'business.apply.review.binding':
        'Your signature legally binds the business to the disclosed obligations. Your application ID is issued on submission.',
    'business.apply.approved.title': 'Your application is approved',
    'business.apply.approved.body':
        'Publish it to the investor feed to start raising. The listing fee is waived.',
    'business.apply.approved.publish': 'Publish to the investor feed',
    'business.apply.published.title': 'Your raise is published',
    'business.apply.published.body':
        'Investors can see it in the feed and commit now.',
    'business.apply.submitted.title': 'Your application has been submitted',
    'business.apply.submitted.body':
        "Your application is being reviewed. You'll be notified at each stage.",
    'business.apply.submitted.note_id': 'Commercial paper ID · {id}',
    'business.apply.submitted.funded_title': 'Once fully funded',
    'business.apply.submitted.funded_body':
        'Funds reach your linked business bank account within 24 hours of closing. That day becomes your monthly repayment due date, repeating every month until the total is fully repaid.',
    'business.apply.offer.title': 'Your offer',
    'business.apply.offer.principal': 'Principal',
    'business.apply.offer.instalment': 'Monthly instalment',
    'business.apply.offer.instalment_value': '{amount} × {count} months',
    'business.apply.offer.return': 'Investor return',
    'business.apply.offer.return_value': '{amount} ({rate}% flat)',
    'business.apply.offer.interest': 'Interest you pay',
    'business.apply.offer.spread': 'Rozine’s spread',
    'business.apply.offer.spread_value': '{amount} ({points} points)',
    'business.apply.offer.waived': 'Platform fee (waived)',
    'admin.disbursements.waived':
        'Platform fee waived. The business receives {payout}.',
    'business.apply.offer.fee': 'Platform fee',
    'business.apply.offer.payout': 'You receive',
    'business.apply.offer.total': 'Total to repay',
    'business.apply.offer.sized.requested':
        'You are raising the full {requested} you asked for: it fits your cash flow, 35% of your yearly revenue less what you already owe, and the RWF 100M maximum.',
    'business.apply.offer.sized.requested_repeat':
        'You are raising the full {requested} you asked for: it fits your cash flow, 35% of your yearly revenue less what you already owe, {limit} (1.5 times the last commercial paper you repaid in full), and the RWF 100M maximum.',
    'business.apply.offer.sized.capacity':
        'Sized to what your business can carry (you asked for {requested}).',
    'business.apply.offer.sized.chosen':
        'You chose to raise less than the amount offered.',
    'business.apply.offer.sized.EXPOSURE_CAPPED':
        'Capped at 35% of your yearly revenue less the Rozine principal you still owe (you asked for {requested}).',
    'business.apply.offer.sized.DSCR_SCALED':
        'Sized so your cash flow covers each repayment 1.5 times (you asked for {requested}).',
    'business.apply.offer.sized.REPEAT_MONTHLY_DSCR_SCALED':
        'Sized so every month’s cash flow covers that month’s repayments (you asked for {requested}).',
    'business.apply.offer.sized.REPEAT_GROWTH_CAPPED':
        'Capped at 1.5 times the last commercial paper you repaid in full (you asked for {requested}).',
    'business.apply.offer.sized.PRINCIPAL_MAX_CAPPED':
        'Capped at the RWF 100M maximum per commercial paper (you asked for {requested}).',
    'auditor.sealed.cosign.published': 'Published',
    'business.audit_cosign.simulated_title':
        'Audit report published automatically',
    'business.audit_cosign.simulated':
        'This test report was published immediately. The recorded time marks the end of the simulated review window. No signature is required.',
    'business.tracker.details': 'View publication requirements',
    'business.tracker.step.review': 'Review',
    'business.tracker.step.listing': 'Publication',
    'business.tracker.step.funding': 'Raising',
    'business.tracker.step.settlement': 'Settlement',
    'business.tracker.step.disbursement': 'Disbursement',
    'business.tracker.step.repayment': 'Repayment',
    'business.tracker.next.audit':
        'Rozine needs a current audit report before staff can approve this application.',
    'business.tracker.next.checks':
        'A review check needs attention. Open the publication requirements to see what needs to change.',
    'business.tracker.next.staff':
        'The release checks passed. Rozine staff must now approve the application.',
    'business.tracker.next.map':
        'Your business must choose its map visibility before publishing.',
    'business.tracker.next.signatory':
        'An authorised signatory for your business must publish the raise.',
    'business.tracker.next.publish':
        'Staff approved the application. You can now publish the raise for investors.',
    'business.tracker.next.scheduled':
        'Rozine has queued the raise. Check the opening schedule before taking further action.',
    'business.tracker.next.paused':
        'New commitments are paused. Check the restriction on this raise.',
    'business.tracker.next.live':
        'Investors can commit funds. Check the raise to follow the amount still needed.',
    'business.tracker.next.reserved':
        'Investors have reserved all available units. They still need to confirm their orders.',
    'business.tracker.next.waiting':
        'No units are available. Rozine is checking the outstanding orders.',
    'business.tracker.next.closing':
        'The funding period ended. Rozine is checking the final commitments.',
    'business.tracker.next.committed':
        'Investors committed the full amount. Rozine must wait for all cooling-off periods to end and verify settlement before disbursement.',
    'business.tracker.next.funded':
        'Funding is locked. Rozine must complete the disbursement checks.',
    'business.tracker.next.sending':
        'Rozine is waiting for confirmation of the transfer to your business.',
    'business.tracker.next.issued':
        'Your business received the funds. Follow the repayment schedule for this paper.',
    'business.tracker.next.repaid':
        'Your business has repaid this paper in full. Investor payments are recorded separately.',
    'business.tracker.next.closed':
        'This raise closed without disbursement. Open the raise for the closing details.',
    'business.apply.submitted.timeline': 'Application progress',
    'business.apply.submitted.stage.submitted': 'Submitted',
    'business.apply.submitted.stage.under_review': 'Under review',
    'business.apply.submitted.stage.approved': 'Approved',
    'business.apply.submitted.stage.published': 'Published',
    'business.apply.submitted.back_home': 'Back to Home',
    'app.skip_to_content': 'Skip to content',
    'app.sheet.close': 'Close',
    'business.publish.title': 'Publish to the Investor feed',
    'business.publish.body_fee':
        '{title} passed vetting. Pay the one-time application fee to make it live for investors.',
    'business.publish.body_free':
        '{title} passed vetting. There is no application fee to pay — publish it to make it live for investors.',
    'business.publish.target': 'Raise target',
    'business.publish.fee': 'Application fee',
    'business.publish.pay_with': 'Pay with',
    'business.publish.source.wallet': 'Wallet',
    'business.publish.source.mtn': 'MTN MoMo',
    'business.publish.source.airtel': 'Airtel',
    'business.publish.source.card': 'Card',
    'business.publish.pay_and_publish': 'Pay & publish',
    'business.publish.publish': 'Publish',
    'business.publish.publishing': 'Publishing…',
    'business.publish.not_yet': 'Not yet',
    'business.onboarding.back': 'Back',
    'business.onboarding.progress': 'Setup progress',
    'business.onboarding.step_label.confirm': 'STEP 1 OF 4 · RDB',
    'business.onboarding.step_label.documents': 'STEP 2 OF 4',
    'business.onboarding.step_label.bank': 'STEP 3 OF 4',
    'business.onboarding.step_label.finish': 'STEP 4 OF 4',
    'business.onboarding.cta.confirm': 'Confirm & continue',
    'business.onboarding.cta.documents': 'Continue',
    'business.onboarding.cta.bank': 'Continue',
    'business.onboarding.cta.finish': 'Finish setup',
    'business.onboarding.error.certificate':
        'Upload and verify your RDB certificate to continue — no business lists without it',
    'business.onboarding.error.bank':
        'Link a verified business bank account to continue',
    'business.onboarding.confirm.title': 'Confirm your business',
    'business.onboarding.confirm.subtitle':
        "Pulled from the Rwanda Development Board. Review and confirm it's correct.",
    'business.onboarding.confirm.name': 'Registered name',
    'business.onboarding.confirm.company_code': 'Company code',
    'business.onboarding.confirm.legal_form': 'Legal form',
    'business.onboarding.confirm.registered': 'Registered',
    'business.onboarding.confirm.status': 'Status',
    'business.onboarding.confirm.status_active': 'Active',
    'business.onboarding.confirm.status_dormant': 'Dormant',
    'business.onboarding.confirm.status_deregistered': 'Deregistered',
    'business.onboarding.confirm.staff': 'Staff',
    'business.onboarding.confirm.staff_count': '{count} employees',
    'business.onboarding.confirm.address': 'Registered address',
    'business.onboarding.confirm.industry': 'Industry',
    'business.onboarding.confirm.auto_detected': '✓ Auto-detected from RDB',
    'business.onboarding.confirm.industry_help':
        "We detected this from your RDB registration ({category}). Change it if it doesn't fit.",
    'business.onboarding.confirm.management': 'Management',
    'business.onboarding.confirm.shareholders': 'Shareholders',
    'business.onboarding.documents.title': 'RDB certificate, logo & photos',
    'business.onboarding.documents.subtitle':
        'Your certificate of incorporation is mandatory — nothing lists without it. Then show investors who you are.',
    'business.onboarding.documents.certificate':
        'RDB certificate of incorporation',
    'business.onboarding.documents.certificate_required': 'Required',
    'business.onboarding.documents.certificate_uploaded': 'Uploaded',
    'business.onboarding.documents.certificate_verified': 'Verified',
    'business.onboarding.documents.certificate_drop':
        'Drop your RDB certificate (PDF scan or photo)',
    'business.onboarding.documents.certificate_number': 'Certificate number',
    'business.onboarding.documents.certificate_placeholder': 'RDB/2019/123456',
    'business.onboarding.documents.verify_certificate': 'Verify certificate',
    'business.onboarding.documents.verifying': 'Verifying…',
    'business.onboarding.documents.certificate_on_file': 'Certificate on file',
    'business.onboarding.documents.logo': 'Logo',
    'business.onboarding.documents.logo_set': 'Logo set',
    'business.onboarding.documents.logo_label': 'Upload your logo',
    'business.onboarding.documents.logo_help':
        'A clean logo builds instant credibility with investors.',
    'business.onboarding.documents.photos': 'Proof photos',
    'business.onboarding.documents.uploaded': 'Uploaded',
    'business.onboarding.bank.title': 'Business bank account',
    'business.onboarding.bank.subtitle':
        "Where you'll receive funds you raise. It must be a Rwandan business account in your company's name with at least {count} signatories.",
    'business.onboarding.bank.bank': 'Bank',
    'business.onboarding.bank.select': 'Select your bank…',
    'business.onboarding.bank.business_account_prefix': 'This is a registered',
    'business.onboarding.bank.business_account': 'business account',
    'business.onboarding.bank.business_account_suffix':
        ', not a personal account.',
    'business.onboarding.bank.account_name': 'Account name',
    'business.onboarding.bank.use_company_name': 'Use company name',
    'business.onboarding.bank.account_number': 'Account number',
    'business.onboarding.bank.account_number_placeholder': '00012345678',
    'business.onboarding.bank.signatories': 'Signatories',
    'business.onboarding.bank.signatories_count':
        '{selected} selected · need {required}+',
    'business.onboarding.bank.link': 'Link business account',
    'business.onboarding.bank.linking': 'Linking…',
    'business.onboarding.bank.linked': '✓ Business bank account linked',
    'business.onboarding.bank.locked':
        'You can link only one payout account. To change it later, contact Rozine support — this protects your funds from unauthorised redirection.',
    'business.onboarding.finish.title': "You're all set",
    'business.onboarding.finish.subtitle':
        'Your workspace is ready. Review before we finish.',
    'business.onboarding.finish.company': 'Company',
    'business.onboarding.finish.rdb': '✓ RDB',
    'business.onboarding.finish.contact': 'Contact',
    'business.onboarding.finish.payout': 'Payout account',
    'business.onboarding.finish.setting_up': 'Setting up your workspace…',
    'business.note.close': 'Back to Home',
    'business.note.back': 'Back',
    'business.note.tile.outstanding': 'Outstanding',
    'business.note.tile.payments_made': 'Payments made',
    'business.note.tile.investors': 'Investors',
    'business.note.tile.health': 'Repayment health',
    'business.note.tile.raised': 'Raised',
    'business.note.tile.funded': 'Funded',
    'business.note.tile.closes_in': 'Closes in',
    'business.note.payments_made': '{made} / {total}',
    'business.note.health.on_time': 'On time',
    'business.note.health.late': 'Late',
    'business.note.pct': '{pct}%',
    'business.note.day': '{count} day',
    'business.note.days': '{count} days',
    'business.note.tracker.repayment': 'Repayment tracker',
    'business.note.tracker.funding': 'Funding tracker',
    'business.note.tracker.repaid_pct': '{pct}% repaid',
    'business.note.tracker.funded_pct': '{pct}% funded',
    'business.note.tracker.repaid': 'Repaid',
    'business.note.tracker.left_to_pay': 'Left to pay',
    'business.note.tracker.over_month': 'over {count} month',
    'business.note.tracker.over_months': 'over {count} months',
    'business.note.tracker.fully_repaid': 'Fully repaid',
    'business.note.tracker.raised': 'Raised',
    'business.note.tracker.left_to_raise': 'Left to raise',
    'business.note.tracker.closes': 'closes {date}',
    'business.note.upcoming': 'Upcoming payment',
    'business.note.due_in_day': 'Due {date} · in {count} day',
    'business.note.due_in_days': 'Due {date} · in {count} days',
    'business.note.pay': 'Pay',
    'business.note.funded_notice':
        'Fully funded on {date}. Rozine is preparing your disbursement — monthly repayments begin 30 days after the funds reach your bank.',
    'business.note.expired_notice':
        'This raise closed on {date} before reaching {target}. Every investor was refunded in full, without fee.',
    'business.note.photos': 'Photos',
    'business.note.reported_by_business': 'Reported by business',
    'business.note.close_photo': 'Close photo',
    'business.note.previous_photo': 'Previous photo',
    'business.note.next_photo': 'Next photo',
    'business.note.trend.title': 'Performance trend',
    'business.note.trend.caption': 'Monthly revenue · repayment status',
    'business.note.trend.range': 'Period',
    'business.note.trend.six_months': '6M',
    'business.note.trend.twelve_months': '12M',
    'business.note.trend.hint': 'Tap a bar to inspect that month',
    'business.note.trend.month_on_time':
        '{month} · {revenue} revenue · payment on time',
    'business.note.trend.month_late':
        '{month} · {revenue} revenue · payment late',
    'business.note.trend.high': 'Period high',
    'business.note.trend.low': 'Period low',
    'business.note.investors.title': 'Recent investors',
    'business.note.investors.view_all': 'View all {count} ›',
    'business.note.investors.kind.individual': 'Individual',
    'business.note.investors.kind.institution': 'Institution',
    'business.note.investors.kind.sacco': 'SACCO',
    'common.ordinal.zero': '{n}th',
    'common.ordinal.one': '{n}st',
    'common.ordinal.two': '{n}nd',
    'common.ordinal.few': '{n}rd',
    'common.ordinal.many': '{n}th',
    'common.ordinal.other': '{n}th',
    'business.reports.title': 'Reports',
    'business.reports.subtitle':
        'Every Flash and monthly audit your Audit Partner seals, verified on site.',
    'business.reports.guide.title': 'How audits work',
    'business.reports.guide.flash.title': 'A Flash audit, when Rozine asks',
    'business.reports.guide.flash.body':
        'Before you raise, or whenever Rozine needs a fresh check, an Audit Partner visits unannounced and seals a Flash report within 24 hours. You review it just like a monthly report.',
    'business.reports.guide.opens.title': 'Every month, gather your records',
    'business.reports.guide.opens.body':
        'Between the 20th and month-end, gather all physical and digital financial records for your scheduled CPA in-person audit.',
    'business.reports.guide.visit.title': 'Be ready for the site visit',
    'business.reports.guide.visit.body_before':
        'Your assigned CPA visits your premises to review records and reconcile cash flows, then seals the report before the',
    'business.reports.guide.visit.body_after': '.',
    'business.reports.guide.cosign.title': 'Review, or dispute',
    'business.reports.guide.cosign.body':
        'When the audit is sealed you have 24 hours to review it and, if something is wrong, raise a dispute with counter-proof. You do not sign it: with no dispute, the report stands. Because you never touch the figures, the report is independent — which is exactly what investors pay for.',
    'business.reports.guide.visit.body_undated':
        'Your assigned CPA visits your premises to review records and reconcile cash flows, then seals the report.',
    'business.reports.tabs': 'Report status',
    'business.reports.tab.verified': 'Published',
    'business.reports.tab.in_audit': 'In audit',
    'business.reports.tab.in_audit_cosign': {
        one: 'In audit · {count} to review',
        other: 'In audit · {count} to review',
    },
    'business.reports.tab.archived': 'Archived',
    'business.reports.status.verified': 'Verified',
    'business.reports.status.in_audit': 'In audit',
    'business.reports.status.awaiting': 'Review now',
    'business.reports.status.archived': 'Archived',
    'business.reports.health.healthy': 'Healthy',
    'business.reports.health.watch': 'Watch',
    'business.reports.health.at_risk': 'At risk',
    'business.reports.row.filed':
        'Inflow {inflow} · {health} · audited by {auditor}',
    'business.reports.row.in_audit': 'With {auditor} · sealed by {date}',
    'business.reports.row.awaiting': 'Ready for your review',
    'business.reports.row.hours_left': {
        one: '{date} · {count} hour left',
        other: '{date} · {count} hours left',
    },
    'business.reports.row.awaiting_by': 'Dispute by {date}',
    'business.reports.row.annual': 'Full year summary',
    'business.reports.annual': '{year} Annual',
    'business.reports.empty': 'No reports here yet.',
    'business.reports.empty_body':
        'Each Flash or monthly report appears here once your Audit Partner seals it.',
    'business.reports.percent': '{value}%',
    'business.reports.count_of': '{count} of {of}',
    'business.reports.sheet.live': 'Live to your investors',
    'business.reports.sheet.archived': 'Archived filing',
    'business.reports.sheet.published':
        'Published {date} · seen by {count} investors',
    'business.reports.sheet.filed': 'Filed {date} · archived',
    'business.reports.sheet.inflow': 'Inflow',
    'business.reports.sheet.outflow': 'Outflow',
    'business.reports.sheet.health': 'Health',
    'business.reports.sheet.recap': 'What investors read',
    'business.reports.sheet.figures': 'Figures filed',
    'business.reports.sheet.audited_by': 'Audited by {name}',
    'business.reports.sheet.disclosure_live':
        'This is the whole of what your investors can see for this month. Nothing else about your business is published.',
    'business.reports.sheet.disclosure_archived':
        'Archived filings stay on your record but are no longer shown on your investor page.',
    'business.reports.figure.cash_inflow': 'Cash inflow',
    'business.reports.figure.cash_outflow': 'Cash outflow',
    'business.reports.figure.net_position': 'Net position',
    'business.reports.figure.net_margin': 'Net margin',
    'business.reports.figure.days_cash_on_hand': 'Days cash on hand',
    'business.reports.figure.quarters_above_floor':
        'Quarters above the {floor}% floor',
    'business.profile.title': 'Profile',
    'business.profile.verified': '✓ Verified',
    'business.profile.score': 'Score {score}',
    'business.profile.menu': 'Profile menu',
    'business.profile.section.company': 'Company information',
    'business.profile.section.linked': 'Linked accounts',
    'business.profile.section.terms': 'Terms & Conditions',
    'business.profile.section.privacy': 'Privacy Note',
    'business.profile.section.disclaimers': 'Disclaimers',
    'business.profile.section.security': 'Security center',
    'business.profile.section.permissions': 'Permissions & roles',
    'business.profile.section.support': 'Support center',
    'business.profile.security.two_factor': 'Two-factor authentication',
    'business.profile.security.two_factor_on':
        'On · authenticator app code at sign-in',
    'business.profile.security.login_alerts': 'Sign-in alerts',
    'business.profile.security.login_alerts_hint': 'Email on new device',
    'business.profile.security.two_factor_off':
        'Off · add an authenticator app code at sign-in',
    'business.profile.security.password': 'Change password',
    'business.profile.permissions.none': 'No permissions on this business',
    'business.profile.permissions.business.view': 'View the business',
    'business.profile.permissions.application.create': 'Start raises',
    'business.profile.permissions.application.save': 'Edit applications',
    'business.profile.permissions.application.evaluate': 'Check eligibility',
    'business.profile.permissions.application.sign': 'Sign applications',
    'business.profile.permissions.report.cosign': 'Co-sign reports',
    'business.profile.permissions.business.wallet.deposit': 'Top up the wallet',
    'business.profile.permissions.business.wallet.withdraw':
        'Withdraw from the wallet',
    'business.profile.permissions.repayment.pay': 'Pay repayments',
    'business.profile.permissions.business.profile.update':
        'Edit company information',
    'business.profile.pending.linked_title': 'No payout account yet',
    'business.profile.pending.linked_body':
        'Payout accounts linked to this business will show here.',
    'business.help.intro':
        'Answers to the questions businesses ask most. Tap any card to read the full answer.',
    'business.help.group.start': 'Getting started',
    'business.help.group.capacity': 'Capacity & pricing',
    'business.help.group.raise': 'Raising a commercial paper',
    'business.help.group.repay': 'Repayments',
    'business.help.group.reports': 'Reporting & your internal score',
    'business.help.group.fees': 'Fees & funds',
    'business.help.group.investors': 'Investors & secondary market',
    'business.help.group.account': 'Account & support',
    'business.help.group.problems': 'If something goes wrong',
    'business.help.start.what.q':
        'What is Rozine and how does it help my business?',
    'business.help.start.what.a':
        'Rozine lets verified Rwandan businesses borrow from many investors through a commercial paper. You raise RWF 3,000,000 to 100,000,000 for 3 to 6 months and repay it in equal monthly instalments of principal and a fixed return.\n\nYou give up no ownership in your company. Each investor is owed in proportion to what they hold.',
    'business.help.start.eligible.q': 'Which businesses can raise?',
    'business.help.start.eligible.a':
        'A Rwandan-registered business with verified annual revenue of at least RWF 30,000,000 and 36 months of bank and mobile money statements. A repeat issuer that repaid its last Rozine commercial paper on time needs 12 months.\n\nEvery rating label may raise. An Audit Partner must visit your premises and seal a baseline report before your raise can list.',
    'business.help.start.documents.q': 'What do I need to apply?',
    'business.help.start.documents.a':
        'Your registration details and your bank and mobile money statements, uploaded in the app. The app tells you if anything else is needed.\n\nThere is no application fee during the sandbox.',
    'business.help.capacity.how.q':
        'How is the size of my commercial paper decided?',
    'business.help.capacity.how.a':
        'Rozine works out the cash your business has left each month after operating costs, owner drawings and other debt payments, and sizes the commercial paper so that this cash covers the monthly instalment at least 1.5 times. If the amount you ask for would be covered less than that, you are offered the amount that keeps it at 1.5 times, and you choose whether to accept.\n\nA commercial paper is never more than 35% of your verified annual revenue, and is between RWF 3,000,000 and 100,000,000.',
    'business.help.capacity.rate.q': 'What return will I pay?',
    'business.help.capacity.rate.a':
        'A total return of 11% to 14% of principal for the whole term, set from your internal score and term in a published table. It is fixed when the raise opens.\n\nInvestors receive this same rate: there is no spread. A later change in your rating never changes the terms of a commercial paper already issued.',
    'business.help.capacity.more.q': 'Can I raise more than I am offered?',
    'business.help.capacity.more.a':
        'No. A raise cannot be larger than the size Rozine calculates from your verified figures, and a repeat raise is at most 1.5 times your current commercial paper.\n\nIf you paid every instalment on its due date, your next raise may open in the final month of your current commercial paper. If any instalment was late, it can open 30 days after full repayment.',
    'business.help.raise.time.q': 'How long does a raise stay open?',
    'business.help.raise.time.a':
        'A raise is open to investors for 30 days, or until it is fully funded. Investors invest from a minimum investment amount of RWF 5,000, and no single investor can hold more than a set share of your raise, so it is filled by several investors.\n\nEach investor has 12 hours to withdraw a commitment. You can follow how much is committed in the app at any time.',
    'business.help.raise.unfunded.q':
        'What happens step by step if my raise does not fill?',
    'business.help.raise.unfunded.a':
        "1. Your raise is open to investors for 30 days, and you can follow how much is committed in the app.\n2. If it has not reached 100% by day 30, it closes. Nothing is paid out to you, and you owe nothing.\n3. Investors' money was only held in their own wallets, never sent to you. Every commitment is released in full, and no fee is charged to you or to them.\n4. You are told that the raise has closed.\n5. You can apply again after 60 days.",
    'business.help.raise.schedule.q': 'When do I know my repayment schedule?',
    'business.help.raise.schedule.a':
        'Before anyone commits. The instalment is the principal plus the total return, divided by the number of months. The first instalment is due one month after the money is paid out, and each later one on the same day of the following month.\n\nFor example, RWF 12,000,000 for a Strong business over 6 months is priced at 14.5%, so 13,740,000 in total, or 2,290,000 a month.',
    'business.help.repay.how.q': 'How do I make a repayment?',
    'business.help.repay.how.a':
        "Keep the instalment in your Rozine business wallet. At 23:59 on the due date it is collected and shared among the commercial paper's holders automatically.\n\nAdd money to the wallet from a bank or mobile money account in your business's name.",
    'business.help.repay.early.q': 'Can I repay early?',
    'business.help.repay.early.a':
        'Yes. You can repay the whole remaining balance at any time, and the commercial paper then ends.\n\nThe return you agreed is not reduced: investors receive exactly the scheduled amounts still owed.',
    'business.help.repay.late.q':
        "What happens step by step if I can't pay an instalment?",
    'business.help.repay.late.a':
        '1. Tell us as soon as you expect a problem, from this support center.\n2. Due date: at 23:59 whatever is in your wallet is collected. Anything unpaid is in arrears, a late charge of 5% of the unpaid amount is added, and your investors are told.\n3. From day 1: you get daily reminders, and any money you add is collected straight away.\n4. Day 7: Rozine contacts you directly and your Audit Partner visits. A second 5% late charge is added.\n5. Day 30: a formal legal demand is sent to you, and a third 5% late charge is added. Late charges are capped at 15% of the instalment, and all of them go to your investors.\n6. If you pay everything you owe before day 31, your commercial paper is back to normal at once.\n7. Day 31: if arrears remain, your commercial paper is in default, your investors are told, and legal recovery begins under Rwandan commercial law. Collection from your wallet continues.\n\nDue dates and amounts are never changed: there is no rescheduling.',
    'business.help.reports.monthly.q':
        'How does the monthly verification work?',
    'business.help.reports.monthly.a':
        "Every month while your commercial paper is outstanding, you provide the month's statements and records, your Audit Partner checks them in person at your premises, and seals a report that is published to your investors before payment day.\n\nYou are told when a sealed report is waiting for you.",
    'business.help.reports.rating.q': 'How is my Rozine internal score set?',
    'business.help.reports.rating.a':
        "It is Rozine's own internal score, not a credit rating from a licensed credit rating agency. Your business carries one of three labels: Strong, Stable or Distressed. It comes from a published formula using verified facts: time trading, profitability, consistency of profit and size. It is recomputed with every sealed monthly report and published to your holders.\n\nEvery label may raise, and your rate follows your label. A new label never changes the terms of a commercial paper already issued.",
    'business.help.reports.dispute.q': 'What if I disagree with a report?',
    'business.help.reports.dispute.a':
        'You have 24 hours from delivery to dispute a sealed report, with supporting text or up to five proof files. While a dispute is open, your commercial paper pauses on the market.\n\nIf you do not dispute it in time, the report is published.',
    'business.help.fees.fees.q': 'What fees does Rozine charge?',
    'business.help.fees.fees.a':
        "A platform fee on the principal raised, taken from the money paid out to you (2% today, and waived during the CMA sandbox test). Nothing else is added to your instalments: every franc of interest goes to your investors. If a raise does not fill, you pay nothing.\n\nEvery amount is shown in RWF before you confirm. Withdrawals carry no Rozine fee; the provider's own charge is shown first.",
    'business.help.fees.funds.q': 'When do I receive the money raised?',
    'business.help.fees.funds.a':
        "Once your raise reaches 100% and every investor's 12-hour cooling-off has passed, the money, less the 2% platform fee, is paid out to your business and your repayment schedule starts.\n\nYou are notified when the money is sent, and can withdraw it to a verified account in your business's name.",
    'business.help.investors.who.q': 'Who funds my raise?',
    'business.help.investors.who.a':
        'Verified investors on Rozine, each holding part of your commercial paper, from a minimum investment amount of RWF 5,000.\n\nYou do not deal with them one by one: Rozine shares each payment among them and publishes your sealed reports to them.',
    'business.help.investors.secondary.q':
        'Does the secondary market affect me?',
    'business.help.investors.secondary.a':
        'Investors may sell their holdings in your commercial paper to each other on resale. That never changes what you owe or when.\n\nWhile your commercial paper is late, in default or disputed, it cannot be traded.',
    'business.help.account.team.q': 'Who can act for my business?',
    'business.help.account.team.a':
        'Profile > Permissions & roles shows each person on your account and what they may do.\n\nAdd an authenticator app under Security center so every sign-in needs a code.',
    'business.help.account.complain.q':
        'How does a complaint work, step by step?',
    'business.help.account.complain.a':
        "1. Message us from this support center. Say what happened and, if it helps, which commercial paper, report or payment it is about.\n2. Your complaint gets a reference number straight away, and you can follow it here.\n3. We acknowledge it within 4 hours.\n4. We aim to resolve it within 48 hours. If we can't, we tell you why and when you will hear from us.\n5. If you are not satisfied with our answer, ask for the complaint to go to our Compliance Officer, and then to Rozine's board.\n6. You can take a complaint to the Capital Market Authority at any stage.",
    'business.profile.pending.terms_title': 'Coming to the app soon',
    'business.profile.pending.terms_body':
        'The Terms & Conditions will be readable here once they are published.',
    'business.profile.pending.privacy_title': 'Coming to the app soon',
    'business.profile.pending.privacy_body':
        'The Privacy Note will be readable here once it is published.',
    'business.profile.sign_out': 'Sign out',
    'business.profile.back': 'Back to Profile',
    'business.profile.company.name': 'Company name',
    'business.profile.company.email': 'Business email',
    'business.profile.company.phone': 'Business phone',
    'business.profile.company.phone_placeholder': '07XX XXX XXX',
    'business.profile.company.email_hint':
        "Where Rozine sends the business's receipts, notices and statements.",
    'business.profile.company.address': 'Registered address',
    'business.profile.company.province': 'Province',
    'business.profile.company.district': 'District',
    'business.profile.company.sector': 'Sector',
    'business.profile.company.cell': 'Cell',
    'business.profile.company.street': 'Street',
    'business.profile.company.choose': 'Choose…',
    'business.profile.company.sector_placeholder': 'Sector name',
    'business.profile.company.cell_placeholder': 'Cell name',
    'business.profile.company.save': 'Save changes',
    'business.profile.company.saving': 'Saving…',
    'business.profile.company.saved': 'Company information saved',
    'business.profile.records.certificate': 'RDB certificate',
    'business.profile.records.expired_notice':
        'Your RDB certificate has expired. Upload a current one to keep raising.',
    'business.profile.records.number': 'Certificate number',
    'business.profile.records.status': 'Status',
    'business.profile.records.status_verified': 'Verified',
    'business.profile.records.status_expired': 'Expired',
    'business.profile.records.expires': 'Expires',
    'business.profile.records.no_expiry': 'No expiry',
    'business.profile.records.signatories': 'Signatories',
    'business.profile.records.mandate':
        '{count} on the mandate · need {required}+',
    'business.profile.registration.title': 'On record',
    'business.profile.registration.established': 'Established',
    'business.profile.registration.note':
        'From your verified registration and mandate. They change only when Rozine verifies new records.',
    'business.profile.registration.people': 'People on the mandate',
    'business.profile.registration.required': 'Required signatory',
    'business.profile.registration.role.owner': 'Owner',
    'business.profile.registration.role.beneficial_owner': 'Beneficial owner',
    'business.profile.registration.role.controller': 'Controller',
    'business.profile.registration.role.director': 'Director',
    'business.profile.registration.role.signatory': 'Signatory',
    'business.profile.registration.role.representative': 'Representative',
    'business.profile.linked.unlink': 'Unlink',
    'business.profile.linked.unlink_named': 'Unlink {name}',
    'business.profile.linked.add': '+ Link a payout account',
    'business.profile.linked.none':
        'No account linked yet. Link one to deposit and withdraw.',
    'business.profile.linked.closed':
        "No account linked yet. Rozine hasn't opened payout accounts for businesses yet, so there is nothing for you to do now. Your balance stays safe in your wallet, and you'll be able to link an account in the business's name here once payouts open.",
    'business.profile.linked.not_permitted':
        'No account linked yet. Only a signatory who can withdraw for this business can link a payout account. Ask one of them to link it here.',
    'business.profile.linked.ask_support': 'Questions? Ask Rozine support.',
    'business.profile.linked.footnote':
        "Only an account held in the business's registered name can be linked. Withdrawals go only to a linked account.",
    'admin.auth.head_title': 'Sign in',
    'admin.auth.title': 'Sign in',
    'admin.auth.subtitle':
        'Internal access only. Every action is logged to the audit trail.',
    'admin.auth.email_label': 'Work email',
    'admin.auth.email_placeholder': 'you@rozine.com',
    'admin.auth.password_label': 'Password',
    'admin.auth.password_placeholder': '••••••••',
    'admin.auth.submit': 'Sign in to console',
    'admin.auth.submitting': 'Signing in…',
    'admin.auth.back': '← Back to all apps',
    'admin.nav.label': 'Console navigation',
    'admin.nav.related': 'Pages under {title}',
    'admin.market.title': 'Resale controls',
    'admin.market.state.open':
        'Resale trading is open. A halt cancels every open listing it covers and releases reservations. The reason is recorded and shown to the people affected.',
    'admin.market.state.halted':
        'The whole market is halted. Nothing trades until the halt is lifted.',
    'admin.market.state.off':
        'Resale trading is switched off. Halts and cancels are refused until it is switched on.',
    'admin.market.halt_market': 'Halt whole market',
    'admin.market.halt_note': 'Halt commercial paper',
    'admin.market.halt_note_label': 'Halt resale of {note}',
    'admin.market.lift': 'Lift halt',
    'admin.market.lift_label': 'Lift the halt on {scope}',
    'admin.market.cancel': 'Cancel listing',
    'admin.market.cancel_label': 'Cancel the listing on {note}',
    'admin.market.whole_market': 'Whole market',
    'admin.market.halts.title': 'Halts in force',
    'admin.market.halts.table': 'Halts in force',
    'admin.market.halts.empty': 'No halt is in force.',
    'admin.market.listings.title': 'Open listings',
    'admin.market.listings.table': 'Open resale listings',
    'admin.market.listings.empty': 'No listing is open.',
    'admin.market.state.simulated':
        'Resale is running in the staging money simulation. A halt cancels every open listing it covers and releases reservations. The people affected are told the reason in the app and by email.',
    'admin.market.notes.title': 'Issued commercial papers',
    'admin.market.notes.table': 'Issued commercial papers',
    'admin.market.notes.explain':
        'Halt resale of one commercial paper, whether or not it has a listing open.',
    'admin.market.notes.empty': 'No commercial paper has been issued yet.',
    'admin.market.notes.halted': 'Halted',
    'admin.market.activity.label': 'Trade activity by day',
    'admin.market.activity.day': {
        one: '{day}: {count} trade worth {value}',
        other: '{day}: {count} trades worth {value}',
    },
    'admin.market.trades.title': 'Recent trades',
    'admin.market.trades.table': 'Recent trades',
    'admin.market.trades.summary': {
        one: '{count} trade so far. Its seller paid {fees} in resale fees, the figure Finance shows.',
        other: '{count} trades so far. Sellers paid {fees} in resale fees, the figure Finance shows.',
    },
    'admin.market.trades.empty': 'No resale trade has settled yet.',
    'admin.market.col.units_traded': 'Units',
    'admin.market.col.gross': 'Value',
    'admin.market.col.seller_fee': 'Seller fee',
    'admin.market.col.settled_at': 'Settled',
    'admin.market.col.scope': 'Covers',
    'admin.market.col.reason': 'Reason',
    'admin.market.col.halted_at': 'Halted',
    'admin.market.col.note': 'Commercial paper',
    'admin.market.col.units': 'Units left',
    'admin.market.col.price': 'Price per unit',
    'admin.market.col.expires_at': 'Expires',
    'admin.market.col.actions': 'Actions',
    'admin.market.stage.placeholder':
        'Why? This is recorded and shown to the people affected.',
    'admin.market.stage.halt_market.title': 'Halt the whole resale market',
    'admin.market.stage.halt_market.body':
        'Every open listing is cancelled for good and every reservation is released. Nothing comes back when the halt is lifted.',
    'admin.market.stage.halt_market.cta': 'Halt market',
    'admin.market.stage.halt_note.title': 'Halt resale of {note}',
    'admin.market.stage.halt_note.body':
        'Every open listing on this commercial paper is cancelled for good and its reservations are released. The rest of the market keeps trading.',
    'admin.market.stage.halt_note.cta': 'Halt commercial paper',
    'admin.market.stage.lift.title': 'Lift the halt on {scope}',
    'admin.market.stage.lift.body':
        'Trading can start again. Listings the halt cancelled stay cancelled.',
    'admin.market.stage.lift.cta': 'Lift halt',
    'admin.market.stage.cancel.title': 'Cancel the listing on {note}',
    'admin.market.stage.cancel.body':
        "The seller sees your reason. A listing with a buyer's reservation open cannot be cancelled until it ends.",
    'admin.market.stage.cancel.cta': 'Cancel listing',
    'admin.nav.open_menu': 'Open menu',
    'admin.nav.close_menu': 'Close menu',
    'admin.nav.all_apps': '← All apps',
    'admin.nav.group.operations': 'Operations',
    'admin.nav.group.people': 'People',
    'admin.nav.group.money': 'Money & markets',
    'admin.nav.group.platform': 'Platform',
    'admin.nav.notes': 'Commercial papers',
    'admin.section.notes.title': 'Commercial papers',
    'admin.section.notes.subtitle': 'Every commercial paper issued on Rozine',
    'admin.section.notes.search':
        'Search commercial papers by business or commercial paper ID…',
    'admin.nav.market_balance': 'Market balance',
    'admin.section.market_balance.title': 'Market balance',
    'admin.section.market_balance.subtitle':
        'Whether investor money and business raises are in balance, and what to do about it. Calculated every day at 06:00 Kigali.',
    'admin.section.market_balance.search': 'Search',
    'admin.market_balance.empty':
        'The first market balance is calculated at 06:00 Kigali.',
    'admin.market_balance.calculated': 'Calculated {when}',
    'admin.market_balance.balance': 'Market balance',
    'admin.market_balance.no_raises': 'No raises due',
    'admin.market_balance.usable':
        '{usable} usable against {approved} of approved raises not yet open (offers awaiting publish and scheduled raises, due in the next 30 days)',
    'admin.market_balance.means.not_enough':
        'Not enough investor money. Grow investor deposits; raises are scheduled; onboarding follows the queue wait.',
    'admin.market_balance.means.tight':
        'Money tight. Slow onboarding and push investor deposits.',
    'admin.market_balance.means.healthy':
        'Healthy: slightly more money than raises. Normal operation, the target zone.',
    'admin.market_balance.means.waiting':
        'Money waiting. Speed up business onboarding and slow investor marketing.',
    'admin.market_balance.means.too_much':
        'Too much money waiting. As amber, plus a management review within 48 hours. Credit rules never loosen.',
    'admin.market_balance.means.nothing':
        'No investor money is ready and no raise is due.',
    'admin.market_balance.queue_wait': 'Queue wait',
    'admin.market_balance.queue_days': {
        one: '{count} day',
        other: '{count} days',
    },
    'admin.market_balance.queue_unknown': 'Not known yet',
    'admin.market_balance.queue.green':
        'Onboarding runs: the newest approved raise opens within 2 days.',
    'admin.market_balance.queue.amber':
        'Between 2 and 5 days: onboarding carries on, paused businesses stay paused.',
    'admin.market_balance.queue.red':
        'Above 5 days: onboarding pauses and new businesses join the waitlist.',
    'admin.market_balance.queue.none':
        'No opening date is known yet for the newest approved raise.',
    'admin.market_balance.idle': 'Idle money',
    'admin.market_balance.idle_days':
        '{average} days on average · {p90} at the 90th percentile',
    'admin.market_balance.idle_none': 'No money waiting',
    'admin.market_balance.idle.green':
        'Money is invested within the 7-day target on average.',
    'admin.market_balance.idle.amber':
        'Money waits longer than the 7-day target.',
    'admin.market_balance.idle.red':
        'Money waits more than twice the 7-day target.',
    'admin.market_balance.idle.none':
        'No automatic-investing money is waiting.',
    'admin.market_balance.distressed': 'Distressed room',
    'admin.market_balance.distressed_value':
        '{room} room · {scheduled} scheduled',
    'admin.market_balance.distressed.green':
        'Distressed raises fit well inside what investors may take.',
    'admin.market_balance.distressed.amber':
        'Distressed raises use most of the room.',
    'admin.market_balance.distressed.red':
        'Distressed raises exceed what investors may take: schedule no more.',
    'admin.market_balance.distressed.none':
        'No Distressed room and none scheduled.',
    'admin.market_balance.status.red': 'Red',
    'admin.market_balance.status.amber': 'Amber',
    'admin.market_balance.status.green': 'Green',
    'admin.market_balance.status.none': 'No reading',
    'admin.market_balance.fact.counted': {
        one: '{count} investor whose automatic money counts',
        other: '{count} investors whose automatic money counts',
    },
    'admin.market_balance.fact.switched_on': {
        one: '{count} with automatic investing on',
        other: '{count} with automatic investing on',
    },
    'admin.market_balance.fact.ready': '{ready} ready',
    'admin.market_balance.fact.released': {
        one: '{count} offer awaiting publish',
        other: '{count} offers awaiting publish',
    },
    'admin.market_balance.fact.scheduled': {
        one: '{count} raise scheduled',
        other: '{count} raises scheduled',
    },
    'admin.market_balance.left_out': 'Left out: {reasons}',
    'admin.market_balance.left_out.frozen': {
        one: '{count} frozen',
        other: '{count} frozen',
    },
    'admin.market_balance.left_out.unacknowledged': {
        one: '{count} without a current risk acknowledgement',
        other: '{count} without a current risk acknowledgement',
    },
    'admin.market_balance.left_out.wallet_inactive': {
        one: '{count} whose wallet is not active',
        other: '{count} whose wallet is not active',
    },
    'admin.market_balance.breakdown': 'By label and term',
    'admin.market_balance.col.group': 'Raises',
    'admin.market_balance.col.usable': 'Usable money',
    'admin.market_balance.col.approved': 'Approved raises',
    'admin.market_balance.col.balance': 'Balance',
    'admin.market_balance.label.strong': 'Strong',
    'admin.market_balance.label.stable': 'Stable',
    'admin.market_balance.label.distressed': 'Distressed',
    'admin.market_balance.term': '{months} months',
    'admin.market_balance.trend': 'Last 12 weeks',
    'admin.market_balance.col.week': 'Week of',
    'admin.market_balance.col.queue_wait': 'Queue wait (days)',
    'admin.market_balance.col.idle': 'Idle money (days)',
    'admin.market_balance.col.distressed_room': 'Distressed room',
    'admin.market_balance.not_measured': '—',
    'admin.nav.primary_market': 'Primary Market',
    'admin.section.primary_market.title': 'Primary Market Monitor',
    'admin.section.primary_market.subtitle': 'Live fundraising oversight',
    'admin.section.primary_market.search':
        'Search raises by business or commercial paper…',
    'admin.nav.secondary_market': 'Secondary Market',
    'admin.section.secondary_market.title': 'Secondary Market Monitor',
    'admin.section.secondary_market.subtitle': 'Trading surveillance',
    'admin.section.secondary_market.search':
        'Search orders by commercial paper or investor…',
    'admin.nav.risk': 'Risk Center',
    'admin.section.risk.title': 'Risk Center',
    'admin.section.risk.subtitle': 'Platform-wide risk management',
    'admin.section.risk.search':
        'Search distressed commercial papers by business…',
    'admin.nav.compliance': 'Compliance',
    'admin.section.compliance.title': 'Compliance Dashboard',
    'admin.section.compliance.subtitle': 'KYC, AML and regulatory oversight',
    'admin.section.compliance.search': 'Search cases by name or reference…',
    'admin.nav.payments': 'Payments',
    'admin.section.payments.title': 'Payment Center',
    'admin.section.payments.subtitle': 'Money movement across the platform',
    'admin.section.payments.search': 'Search payments…',
    'admin.nav.ratings': 'Ratings',
    'admin.section.ratings.title': 'Ratings',
    'admin.section.ratings.subtitle':
        'Live bands, what moved them, and the weights behind them',
    'admin.section.ratings.search': 'Search businesses…',
    'admin.nav.deferrals': 'Deferrals',
    'admin.section.deferrals.title': 'Deferrals',
    'admin.section.deferrals.subtitle': 'Requests to move a repayment date',
    'admin.section.deferrals.search':
        'Search deferrals by business or commercial paper…',
    'admin.nav.plus': 'Rozine Plus',
    'admin.section.plus.title': 'Rozine Plus',
    'admin.section.plus.subtitle':
        'Subscriptions and the standing orders they run',
    'admin.section.plus.search': 'Search members by name…',
    'admin.nav.finance': 'Finance',
    'admin.section.finance.title': 'Finance Dashboard',
    'admin.section.finance.subtitle': 'Every revenue stream and the ledger',
    'admin.section.finance.search':
        'Search the ledger by type, party, reference…',
    'admin.nav.messaging': 'Messaging',
    'admin.section.messaging.title': 'Messaging & Automations',
    'admin.section.messaging.subtitle':
        'Rules that decide when, why and how every notification goes out',
    'admin.section.messaging.search': 'Search messages…',
    'admin.nav.academies': 'Academies',
    'admin.section.academies.title': 'Academies',
    'admin.section.academies.subtitle':
        'Investor, Business & Auditor Academy lessons and points',
    'admin.section.academies.search': 'Search lessons…',
    'admin.nav.app_control': 'App Control',
    'admin.section.app_control.title': 'App Control Center',
    'admin.section.app_control.subtitle':
        'Everything across the Investor, Business & Auditor apps',
    'admin.section.app_control.search': 'Search entities by name or type…',
    'admin.nav.policies': 'Policies',
    'admin.section.policies.title': 'Policies & Rules',
    'admin.section.policies.subtitle': 'Every rule that governs the ecosystem',
    'admin.section.policies.search': 'Search rules by name or description…',
    'admin.nav.map_perks': 'Map, alerts & perks',
    'admin.section.map_perks.title': 'Map, alerts & perks',
    'admin.section.map_perks.subtitle':
        'Whether the map, nearby alerts and perks bring investors back. Totals only; no investor location is kept.',
    'admin.section.map_perks.search': 'Search',
    'admin.map_perks.weeks': 'Last 8 weeks',
    'admin.map_perks.col.week': 'Week of',
    'admin.map_perks.col.map_users': 'Map users',
    'admin.map_perks.col.raising': 'Used Raising',
    'admin.map_perks.col.map_investments': 'Investments from the map',
    'admin.map_perks.col.alerts_sent': 'Alerts sent',
    'admin.map_perks.col.alerts_opened': 'Alerts opened',
    'admin.map_perks.col.perk_after_alert': 'Perk uses within 2 h of an alert',
    'admin.map_perks.alerts_on': 'Investors with alerts on',
    'admin.map_perks.alerts_on_sub':
        '{on} of {investors} investors holding a commercial paper',
    'admin.map_perks.offering': 'Businesses offering a perk',
    'admin.map_perks.paused': 'Perks paused this month',
    'admin.map_perks.ended': 'Perks ended',
    'admin.map_perks.months': 'Perk uses and claims',
    'admin.map_perks.col.month': 'Month',
    'admin.map_perks.col.uses': 'Uses',
    'admin.map_perks.col.claims': 'Claims',
    'admin.map_perks.col.upheld': 'Upheld',
    'admin.map_perks.upheld_share': '{upheld} of {decided} decided',
    'admin.map_perks.costs': 'Perk cost this month against the limit',
    'admin.map_perks.col.business': 'Business',
    'admin.map_perks.col.cost': 'Cost, at most',
    'admin.map_perks.col.limit': 'Affordability limit',
    'admin.map_perks.over': 'Over the limit',
    'admin.map_perks.within': 'Within the limit',
    'admin.map_perks.costs_empty': 'No business has a live perk yet.',
    'admin.map_perks.privacy':
        'No admin view shows an investor’s location. Alerts record only which business and when.',
    'admin.nav.raise_flow': 'Raise flow',
    'admin.section.raise_flow.title': 'Raise flow',
    'admin.section.raise_flow.subtitle':
        'How fast raises fill and pay out, and where they slow down',
    'admin.section.raise_flow.search': 'Search',
    'admin.raise_flow.window':
        'Raises listed in the last {weeks} weeks. Every figure comes from the raises listed below.',
    'admin.raise_flow.none': '—',
    'admin.raise_flow.hours': '{hours} h',
    'admin.raise_flow.days': '{days} days',
    'admin.raise_flow.to_disbursement': 'Listing to disbursement, median',
    'admin.raise_flow.to_disbursement_sub':
        '90th percentile {p90} · target {target} h',
    'admin.raise_flow.at_once': 'Opened at once',
    'admin.raise_flow.at_once_sub':
        'Scheduled {scheduled} · average delay {delay}',
    'admin.raise_flow.at_once_sub_none_scheduled':
        'Scheduled {scheduled} · no raise had to wait',
    'admin.raise_flow.automatic': 'Filled by automatic investing',
    'admin.raise_flow.automatic_sub':
        'Manual {manual} · manual investors took {taken} of the part left to them',
    'admin.raise_flow.automatic_sub_manual_only':
        'Manual {manual} · no automatic investing in these raises yet',
    'admin.raise_flow.oldest': 'Oldest money in the queue',
    'admin.raise_flow.oldest_sub': 'How long it has waited to be invested',
    'admin.raise_flow.standby': 'Raises that used standby',
    'admin.raise_flow.standby_sub':
        '{raises} raises with standby · {rounds} refill rounds · held {held} on average',
    'admin.raise_flow.cancelled':
        'Automatic commitments cancelled in cooling-off',
    'admin.raise_flow.cancelled_sub':
        '{automatic} automatic · manual {manual} ({manual_count})',
    'admin.raise_flow.unfilled': 'Raises past day 30 without filling',
    'admin.raise_flow.unfilled_sub': 'Target: none',
    'admin.raise_flow.waitlist': 'Business waitlist',
    'admin.raise_flow.waitlist_empty': 'No business is waiting',
    'admin.raise_flow.waitlist_sub':
        'Longest wait {days} days · next releases {dates}',
    'admin.raise_flow.raises': 'Raises behind the figures',
    'admin.raise_flow.empty': 'No raise was listed in this period.',
    'admin.raise_flow.col.business': 'Business',
    'admin.raise_flow.col.listed': 'Listed',
    'admin.raise_flow.col.opening': 'Opening check',
    'admin.raise_flow.col.to_disbursement': 'To disbursement',
    'admin.raise_flow.col.automatic': 'Automatic',
    'admin.raise_flow.col.manual': 'Manual',
    'admin.raise_flow.col.taken': 'Manual share taken',
    'admin.raise_flow.col.standby': 'Standby refills',
    'admin.raise_flow.col.cancelled': 'Cancelled in cooling-off',
    'admin.raise_flow.cancelled_of': '{cancelled} of {commitments}',
    'admin.raise_flow.opened_at_once': 'Opened at once',
    'admin.raise_flow.scheduled_after': 'Scheduled, opened after {delay}',
    'admin.raise_flow.past_day_limit': 'Past day 30',
    'admin.raise_flow.not_disbursed': 'Not disbursed yet',
    'admin.nav.sandbox_measures': 'Sandbox measures',
    'admin.section.sandbox_measures.title': 'Sandbox measures',
    'admin.section.sandbox_measures.subtitle':
        'Every measure promised to the CMA, with its target and trend',
    'admin.section.sandbox_measures.search': 'Search',
    'admin.cma_alerts.title': 'Alerts to the CMA',
    'admin.cma_alerts.caption':
        'Raised automatically when a CPA deadline is missed, reconciliation breaks or the market is halted. Arrears go to the CMA in the monthly and quarterly reports instead.',
    'admin.cma_alerts.empty': 'No alerts raised',
    'admin.cma_alerts.col.trigger': 'Trigger',
    'admin.cma_alerts.col.summary': 'What happened',
    'admin.cma_alerts.col.raised': 'Raised',
    'admin.cma_alerts.col.delivery': 'Delivery',
    'admin.cma_alerts.trigger.cpa_deadline_missed': 'CPA deadline missed',
    'admin.cma_alerts.trigger.reconciliation_break': 'Reconciliation break',
    'admin.cma_alerts.trigger.market_halted': 'Market halted',
    'admin.cma_alerts.outbox': 'In the outbox',
    'admin.cma_alerts.delivered': 'Delivered {time}',
    'admin.sandbox_measures.week':
        'Week of {week}, worked out every day at 06:00 Kigali. Each measure says the span it covers. The monthly CMA export uses these figures.',
    'admin.sandbox_measures.not_yet':
        'Not measured yet. The first run is at 06:00 Kigali.',
    'admin.sandbox_measures.table': 'Measures promised to the CMA',
    'admin.sandbox_measures.col.measure': 'Measure',
    'admin.sandbox_measures.col.target': 'Target',
    'admin.sandbox_measures.col.value': 'Now',
    'admin.sandbox_measures.col.trend': '12 weeks',
    'admin.sandbox_measures.none': '—',
    'admin.sandbox_measures.unit.hours': '{value} h',
    'admin.sandbox_measures.unit.percent': '{value}%',
    'admin.sandbox_measures.unit.points': {
        one: '{value} pt',
        other: '{value} pts',
    },
    'admin.sandbox_measures.unit.count': '{value}',
    'admin.sandbox_measures.compare.at_most': '{target} or less',
    'admin.sandbox_measures.compare.at_least': 'At least {target}',
    'admin.sandbox_measures.compare.below': 'Below {target}',
    'admin.sandbox_measures.compare.above': 'Above {target}',
    'admin.sandbox_measures.compare.exactly': '{target}',
    'admin.sandbox_measures.status.green': 'On target',
    'admin.sandbox_measures.status.red': 'Off target',
    'admin.sandbox_measures.trend_label': '{measure}, last 12 weeks',
    'admin.sandbox_measures.measure.listing_to_disbursement':
        'Median time from listing to disbursement',
    'admin.sandbox_measures.measure.repeat_after_on_time':
        'Businesses repaying on time that raise again',
    'admin.sandbox_measures.measure.small_first_investment':
        'Investors whose first investment was RWF 50,000 or less',
    'admin.sandbox_measures.measure.automatic_money_share':
        'Money raised through automatic investing',
    'admin.sandbox_measures.measure.automatic_kept_on':
        'Investors with automatic investing still on after 3 months',
    'admin.sandbox_measures.measure.par30': 'PAR30',
    'admin.sandbox_measures.measure.return_vs_table':
        'Return received against the table rate',
    'admin.sandbox_measures.measure.withdrawal_complaints_upheld':
        'Upheld complaints: commitment could not be withdrawn in time',
    'admin.sandbox_measures.measure.resale_fill':
        'Median resale fill time, Strong and Stable commercial papers',
    'admin.sandbox_measures.measure.prospectus_corrections':
        'Prospectuses needing a correction to original figures',
    'admin.sandbox_measures.measure.retail_concentration':
        'Retail investors with at most 25% in one business after 6 months',
    'admin.sandbox_measures.measure.label_kept':
        'Businesses keeping or improving their label',
    'admin.sandbox_measures.measure.above_capacity':
        'Commercial papers issued above verified capacity',
    'admin.sandbox_measures.measure.cpa_on_time':
        'Monthly CPA verifications on time',
    'admin.sandbox_measures.measure.reconciliation_variance':
        'Daily reconciliation material variances, last 30 days',
    'admin.sandbox_measures.measure.complaints_48h':
        'Complaints resolved within 48 hours',
    'admin.sandbox_measures.reason.no_completed_payouts':
        'Measured once investor payouts are recorded against completed commercial papers.',
    'admin.sandbox_measures.reason.complaints_have_no_topic':
        'Complaints do not record a topic yet, so these cannot be counted.',
    'admin.sandbox_measures.reason.no_label_history':
        'Measured once businesses have a second rating to compare.',
    'admin.sandbox_measures.reason.checked_at_signing':
        'Signing refuses a commercial paper above verified capacity; not counted separately yet.',
    'admin.sandbox_measures.reason.no_monthly_due_dates':
        'Monthly verification due dates are not recorded yet.',
    'admin.sandbox_measures.trend_first': 'First week',
    'admin.sandbox_measures.window.weeks_12': 'Last 12 weeks',
    'admin.sandbox_measures.window.all_time': 'All time',
    'admin.sandbox_measures.window.now': 'As of today',
    'admin.sandbox_measures.window.days_30': 'Last 30 days',
    'admin.sandbox_measures.reason.no_disbursement':
        'No raise was disbursed in the last 12 weeks.',
    'admin.sandbox_measures.reason.no_on_time_note':
        'No business has repaid a commercial paper on time yet.',
    'admin.sandbox_measures.reason.no_investment':
        'No investor has made a first investment yet.',
    'admin.sandbox_measures.reason.no_commitment':
        'No commitment was confirmed in the last 12 weeks.',
    'admin.sandbox_measures.reason.no_investor_3_months':
        'No investor has had automatic investing for 3 months yet.',
    'admin.sandbox_measures.reason.no_loan_book':
        'No commercial paper is being repaid yet.',
    'admin.sandbox_measures.reason.no_resale':
        'No Strong or Stable resale listing sold in the last 12 weeks.',
    'admin.sandbox_measures.reason.no_signed_prospectus':
        'No prospectus has been signed yet.',
    'admin.sandbox_measures.reason.no_investor_6_months':
        'No retail investor has held commercial papers for 6 months yet.',
    'admin.sandbox_measures.reason.no_reconciled_day':
        'No day has been reconciled yet: the accounts are not reported.',
    'admin.sandbox_measures.reason.no_complaint_due':
        'No complaint in the last 12 weeks has reached 48 hours or been resolved.',
    'admin.nav.system_health': 'System Health',
    'admin.section.system_health.title': 'System Health',
    'admin.section.system_health.subtitle':
        'Signal monitoring across the ecosystem, with recommendations',
    'admin.section.system_health.search': 'Search signals by name or status…',
    'admin.nav.engines': 'Engines',
    'admin.section.engines.title': 'Engines',
    'admin.section.engines.subtitle':
        'How the platform decides — sizing, refinancing, the queue, partner floors, the CPA split and the loss curves behind them',
    'admin.section.engines.search': 'Search inputs…',
    'admin.design.tabs': '{section} views',
    'admin.design.col.note': 'Commercial paper',
    'admin.design.col.issuer': 'Issuer',
    'admin.design.col.state': 'State',
    'admin.design.col.yield': 'Yield',
    'admin.design.col.term': 'Term',
    'admin.design.col.funded': 'Funded',
    'admin.design.col.raised': 'Raised',
    'admin.design.col.raise': 'Raise',
    'admin.design.col.progress': 'Progress',
    'admin.design.col.closes': 'Closes',
    'admin.design.col.orders': 'Orders',
    'admin.design.col.avg_ask': 'Avg ask',
    'admin.design.col.spread': 'Spread',
    'admin.design.col.volume_30d': '30d vol',
    'admin.design.col.trades': 'Trades',
    'admin.design.col.business': 'Business',
    'admin.design.col.outstanding': 'Outstanding',
    'admin.design.col.days_late': 'Days late',
    'admin.design.col.risk': 'Risk',
    'admin.design.col.default_probability': 'Prob. default',
    'admin.design.col.applicant': 'Applicant',
    'admin.design.col.document': 'Document',
    'admin.design.col.checks': 'Automated checks',
    'admin.design.col.decision': 'Decision',
    'admin.design.col.reference': 'Ref',
    'admin.design.col.user': 'User',
    'admin.design.col.type': 'Type',
    'admin.design.col.amount': 'Amount',
    'admin.design.col.compliance': 'Compliance',
    'admin.design.col.sector': 'Sector',
    'admin.design.col.band': 'Band',
    'admin.design.col.change': 'Change',
    'admin.design.col.reason': 'Reason',
    'admin.design.col.why': 'Why',
    'admin.design.col.ask': 'They ask',
    'admin.design.col.deferred': 'Deferred',
    'admin.design.col.opened': 'Opened',
    'admin.design.col.plan': 'Plan',
    'admin.design.col.due': 'Due',
    'admin.design.col.decided': 'Decided',
    'admin.design.col.investor': 'Investor',
    'admin.design.col.tier': 'Tier',
    'admin.design.col.monthly': 'Monthly',
    'admin.design.col.min_interest': 'Min interest',
    'admin.design.col.bands': 'Bands',
    'admin.design.col.filled_mtd': 'Filled MTD',
    'admin.design.col.stream': 'Stream',
    'admin.design.col.limit': 'Limit',
    'admin.design.col.used': 'Used',
    'admin.design.col.cap': 'Cap',
    'admin.design.col.share': 'Share used',
    'admin.design.col.rate': 'Rate',
    'admin.design.col.paid_by': 'Paid by',
    'admin.design.col.collected': 'Collected',
    'admin.design.col.earned': 'Earned',
    'admin.design.col.swept': 'Swept',
    'admin.design.col.awaiting': 'Awaiting sweep',
    'admin.design.col.partner': 'Audit Partner',
    'admin.design.col.credits': 'Credits',
    'admin.design.col.owed': 'Owed',
    'admin.design.col.paid_out': 'Paid out',
    'admin.design.col.position': 'Position',
    'admin.design.col.updated': 'Updated',
    'admin.design.col.entry': 'Entry',
    'admin.design.col.account': 'Account',
    'admin.design.col.debit': 'Debit',
    'admin.design.col.credit': 'Credit',
    'admin.design.col.posted': 'Posted',
    'admin.design.col.rule': 'Rule',
    'admin.design.col.fires_when': 'Fires when',
    'admin.design.col.timing': 'Timing & channels',
    'admin.design.col.template': 'Template',
    'admin.design.col.channel': 'Channel',
    'admin.design.col.campaign': 'Campaign',
    'admin.design.col.audience': 'Audience',
    'admin.design.col.sent': 'Sent',
    'admin.design.col.message': 'Message',
    'admin.design.col.recipient': 'Recipient',
    'admin.design.col.lesson': 'Lesson',
    'admin.design.col.app': 'App',
    'admin.design.col.status': 'Status',
    'admin.design.col.assigned_cpa': 'Assigned CPA',
    'admin.design.col.variance': 'V_total / D',
    'admin.design.col.signed': 'Auditature',
    'admin.design.col.period': 'Period',
    'admin.design.col.audit_partner': 'Audit partner',
    'admin.design.col.features': 'Features',
    'admin.design.col.entity': 'Item',
    'admin.design.col.input': 'Input',
    'admin.design.col.value': 'Value',
    'admin.design.col.source': 'Source',
    'admin.design.col.signal': 'Signal',
    'admin.design.col.reading': 'Reading',
    'admin.design.col.recommendation': 'Recommendation',
    'admin.design.notes.kpi.total': 'Total Commercial Papers',
    'admin.design.notes.kpi.live': 'Live Raises',
    'admin.design.notes.kpi.repaying': 'Repaying',
    'admin.design.notes.kpi.raised': 'Capital Issued',
    'admin.design.notes.tab.all': 'All',
    'admin.design.notes.tab.live': 'Live',
    'admin.design.notes.tab.repaying': 'Repaying',
    'admin.design.notes.tab.matured': 'Matured',
    'admin.design.notes.tab.failed': 'Failed',
    'admin.design.notes.notes.title': 'Commercial papers',
    'admin.design.notes.notes.empty': 'No commercial papers to show yet.',
    'admin.design.primary_market.kpi.active': 'Active Raises',
    'admin.design.primary_market.kpi.active.sub': 'Live now',
    'admin.design.primary_market.kpi.in_flight': 'Raised in Live Raises',
    'admin.design.primary_market.kpi.in_flight.sub':
        'Committed to raises still filling',
    'admin.design.primary_market.kpi.fill': 'Avg Fill',
    'admin.design.primary_market.kpi.fill.sub': 'Of target',
    'admin.design.primary_market.kpi.completion': 'Completion Rate',
    'admin.design.primary_market.kpi.completion.sub': 'Reach target',
    'admin.design.primary_market.trend.title': 'Funding trend',
    'admin.design.primary_market.trend.empty': 'No funding to chart yet.',
    'admin.design.primary_market.raises.title': 'Live raises',
    'admin.design.primary_market.raises.empty': 'No live raises to show yet.',
    'admin.design.secondary_market.kpi.volume': 'Volume Today',
    'admin.design.secondary_market.kpi.orders': 'Open Orders',
    'admin.design.secondary_market.kpi.orders.sub': 'On the book',
    'admin.design.secondary_market.kpi.trades': 'Total Trades',
    'admin.design.secondary_market.kpi.trades.sub': 'All time',
    'admin.design.secondary_market.kpi.tradable': 'Issued Commercial Papers',
    'admin.design.secondary_market.kpi.tradable.sub':
        'Issued to investors, any state',
    'admin.design.secondary_market.activity.title': 'Trade activity',
    'admin.design.secondary_market.activity.empty': 'No trades to chart yet.',
    'admin.design.secondary_market.market.title': 'Market by commercial paper',
    'admin.design.secondary_market.market.sub':
        'Open sell orders, average ask against par, and 30-day volume.',
    'admin.design.secondary_market.market.empty': 'No open orders to show yet.',
    'admin.design.risk.kpi.exposure': 'Risk Exposure',
    'admin.design.risk.kpi.late': 'Late Payments',
    'admin.design.risk.kpi.distressed': 'Distressed Commercial Papers',
    'admin.design.risk.kpi.default_probability': 'Avg Default Prob.',
    'admin.design.risk.distressed.title':
        'Distressed commercial papers · early warning engine',
    'admin.design.risk.distressed.empty':
        'No distressed commercial papers to show yet.',
    'admin.design.reports.kpi.published': 'Audited & published',
    'admin.design.reports.kpi.awaiting': 'Awaiting audit',
    'admin.design.reports.kpi.breached': 'SLA breached',
    'admin.design.reports.kpi.on_time': 'On-time audit rate',
    'admin.design.reports.field.title': 'Field Flash Audit operations',
    'admin.design.reports.field.sub':
        'Every field visit with its CPA, variance, sign-off time and signed findings.',
    'admin.design.reports.field.empty':
        'No ISRS 4400 engagements recorded yet.',
    'admin.design.reports.monthly.title': 'Monthly audit compliance tracker',
    'admin.design.reports.monthly.sub':
        'Statements monthly, verified on site by the 7th.',
    'admin.design.reports.monthly.empty': 'Nothing in this view.',
    'admin.design.compliance.kpi.kyc_completion': 'KYC Completion',
    'admin.design.compliance.kpi.aml_alerts': 'AML Alerts',
    'admin.design.compliance.kpi.sanctions': 'Sanctions Hits',
    'admin.design.compliance.kpi.pending': 'Pending Reviews',
    'admin.design.compliance.queue.title': 'KYC review queue',
    'admin.design.compliance.queue.empty': 'No KYC reviews to show yet.',
    'admin.design.payments.kpi.deposits': 'Deposits',
    'admin.design.payments.kpi.withdrawals': 'Withdrawals',
    'admin.design.payments.kpi.disbursed': 'Disbursed',
    'admin.design.payments.kpi.disbursed.sub': 'To businesses',
    'admin.design.payments.kpi.awaiting': 'Awaiting approval',
    'admin.design.payments.kpi.awaiting.sub': 'In the queue',
    'admin.design.payments.movement.title': 'Money movement',
    'admin.design.payments.movement.empty': 'No money movement to chart yet.',
    'admin.design.payments.approvals.title': 'Approval queue',
    'admin.design.payments.approvals.empty':
        'Nothing awaiting approval to show yet.',
    'admin.design.ratings.kpi.rated': 'Published ratings',
    'admin.design.ratings.kpi.changed': 'Band changed',
    'admin.design.ratings.kpi.trending_down': 'Trending down',
    'admin.design.ratings.kpi.pinned': 'Pinned by staff',
    'admin.design.ratings.tab.changed': 'Band changed',
    'admin.design.ratings.tab.trending_down': 'Trending down',
    'admin.design.ratings.tab.all': 'All businesses',
    'admin.design.ratings.book.title': 'The rating book',
    'admin.design.ratings.book.sub':
        'Businesses whose rating was published with a raise. Ratings on applications still under review are provisional and show in the Applications queue.',
    'admin.design.ratings.book.empty': 'No ratings to show yet.',
    'admin.design.deferrals.kpi.this_month': 'Deferrals this month',
    'admin.design.deferrals.kpi.live': 'Live',
    'admin.design.deferrals.kpi.deferred': 'Deferred',
    'admin.design.deferrals.kpi.extra_paid': 'Extra paid to investors',
    'admin.design.deferrals.awaiting.title': 'Awaiting your decision',
    'admin.design.deferrals.awaiting.empty':
        'No plans awaiting a decision to show yet.',
    'admin.design.deferrals.live_plans.title': 'Live plans',
    'admin.design.deferrals.live_plans.sub': 'Approved and running.',
    'admin.design.deferrals.live_plans.empty': 'No live plans to show yet.',
    'admin.design.deferrals.decided.title': 'Decided',
    'admin.design.deferrals.decided.empty': 'No decisions to show yet.',
    'admin.design.plus.tab.tiers': 'Plus tiers',
    'admin.design.plus.tab.institutions': 'Institutions',
    'admin.design.plus.tab.all': 'All investors',
    'admin.design.plus.subscribers.title': 'Rozine Plus subscribers',
    'admin.design.plus.subscribers.empty': 'No subscribers to show yet.',
    'admin.design.plus.orders.title': 'Standing orders',
    'admin.design.plus.orders.sub': 'Unattended buying by Plus accounts.',
    'admin.design.plus.orders.empty': 'No standing orders to show yet.',
    'admin.design.finance.kpi.revenue': 'All revenue',
    'admin.design.finance.kpi.primary': 'Primary market',
    'admin.design.finance.kpi.investor_fees': 'Investor fees',
    'admin.design.finance.kpi.secondary': 'Secondary market',
    'admin.design.finance.kpi.revenue.sub': 'Every stream, all time',
    'admin.design.finance.kpi.revenue.sub_period': 'Every stream, this period',
    'admin.finance.period.showing': 'Showing',
    'admin.finance.period.hint': 'Filters every figure on this page',
    'admin.finance.period.days': { one: '{count} day', other: '{count} days' },
    'admin.finance.period.year': '1 year',
    'admin.finance.period.to': 'to',
    'admin.finance.period.since': 'Since {from}',
    'admin.finance.period.until': 'Until {to}',
    'admin.design.finance.kpi.primary.sub':
        'Platform fee and spread, Rozine share',
    'admin.design.finance.kpi.investor_fees.sub': 'Fee on investors’ earnings',
    'admin.design.finance.kpi.secondary.sub': 'Resale fee',
    'admin.design.finance.tab.streams': 'Revenue streams',
    'admin.design.finance.raise.title': 'Primary market',
    'admin.design.finance.raise.sub': 'What businesses pay to raise money',
    'admin.design.finance.raise.empty': 'No raise fees to show yet.',
    'admin.design.finance.earnings.title': 'Investor fees',
    'admin.design.finance.earnings.sub': 'What investors pay on what they make',
    'admin.design.finance.earnings.empty': 'No earnings fees to show yet.',
    'admin.design.finance.trades.title': 'Secondary market',
    'admin.design.finance.trades.sub': 'What early exits and trades pay',
    'admin.design.finance.trades.empty': 'No trade fees to show yet.',
    'admin.design.finance.residual.title': 'Cost recovery and residuals',
    'admin.design.finance.residual.sub':
        'Small lines. Forecast nothing from them.',
    'admin.design.finance.residual.empty': 'No residual lines to show yet.',
    'admin.design.finance.tab.sweep': 'Fee sweep',
    'admin.design.finance.tab.partner_pay': 'Audit Partner pay',
    'admin.design.finance.sweep.title': 'Fee sweep',
    'admin.design.finance.sweep.sub':
        'Rozine’s earned fees move to its operating account by system instruction only, matched to fee entries. No operating account is connected yet, so nothing has been swept. All time.',
    'admin.design.finance.sweep.empty': 'No fees earned yet.',
    'admin.design.finance.partner_pay.title': 'Audit Partner pay',
    'admin.design.finance.partner_pay.sub':
        'Each partner earns a share of the platform fee on the commercial papers they verify, at the rate in force when the paper was funded, and 25% of the spread on older papers. Payouts are not running yet, so everything credited is still owed. A hold keeps a partner’s pay back until Treasury releases it.',
    'admin.design.finance.partner_pay.empty':
        'No Audit Partner has been credited yet.',
    'admin.design.messaging.tab.automations': 'Automations',
    'admin.design.messaging.tab.templates': 'Templates',
    'admin.design.messaging.tab.campaigns': 'Campaigns',
    'admin.design.messaging.tab.history': 'History',
    'admin.design.messaging.automations.title': 'Automations',
    'admin.design.messaging.automations.empty': 'No automations to show yet.',
    'admin.design.messaging.templates.title': 'Templates',
    'admin.design.messaging.templates.empty': 'No templates to show yet.',
    'admin.design.messaging.campaigns.title': 'Campaigns',
    'admin.design.messaging.campaigns.empty': 'No campaigns to show yet.',
    'admin.messaging.broadcast.open': 'New broadcast',
    'admin.messaging.broadcast.title': 'Send a broadcast',
    'admin.messaging.broadcast.explain':
        'For a market halt, a wind-down or anything every account must know. Each person gets it in the app and by email.',
    'admin.messaging.broadcast.audience': 'Who receives it',
    'admin.messaging.broadcast.subject': 'Subject',
    'admin.messaging.broadcast.body': 'Message',
    'admin.messaging.broadcast.cancel': 'Cancel',
    'admin.messaging.broadcast.continue': 'Continue',
    'admin.messaging.broadcast.stage_title': 'Send this broadcast',
    'admin.messaging.broadcast.stage_body':
        '“{subject}” goes to {audience} in the app and by email. It cannot be recalled once sent.',
    'admin.messaging.broadcast.cta': 'Send broadcast',
    'admin.messaging.broadcast.placeholder':
        'Why are you sending this? For example: market halted under SEC-R08 while we reconcile.',
    'admin.messaging.broadcast.sent': '{delivered} of {recipients} · {date}',
    'admin.messaging.broadcast.recipient': 'Email of the account',
    'admin.messaging.broadcast.preview': 'What will be sent',
    'admin.messaging.broadcast.reach': {
        one: 'Goes to {count} account',
        other: 'Goes to {count} accounts',
    },
    'admin.messaging.broadcast.reach_account': 'Goes to {email} only',
    'admin.messaging.broadcast.to_account': 'One account · {name}',
    'admin.messaging.trigger.platform.announcement':
        'When Compliance or a Super-admin sends a broadcast',
    'admin.messaging.template.account.platform_announcement':
        'Message from Rozine',
    'investor.notices.platform.announcement.title': 'Message from Rozine',
    'admin.design.messaging.history.title': 'History',
    'admin.design.messaging.history.empty': 'No messages to show yet.',
    'admin.messaging.col.recipient': 'Recipient',
    'admin.messaging.col.message': 'Message',
    'admin.messaging.col.category': 'Category',
    'admin.messaging.col.why': 'Why it went out',
    'admin.messaging.col.via': 'Via',
    'admin.messaging.col.when': 'When',
    'admin.messaging.source.automation': 'Automation',
    'admin.messaging.status.delivered': 'In the app inbox',
    'admin.messaging.status.sent': 'Email sent',
    'admin.messaging.status.failed': 'Email failed',
    'admin.messaging.channel.in_app': 'In-app',
    'admin.messaging.channel.mail': 'Email',
    'admin.messaging.category.onboarding': 'Onboarding',
    'admin.messaging.category.wallet': 'Wallet',
    'admin.messaging.category.fundraising': 'Fundraising',
    'admin.messaging.category.portfolio': 'Portfolio',
    'admin.messaging.category.reporting': 'Reporting',
    'admin.messaging.category.security': 'Security',
    'admin.messaging.category.underwriting': 'Underwriting',
    'admin.messaging.category.payments': 'Payments',
    'admin.messaging.category.audits': 'Audits',
    'admin.messaging.category.support': 'Support',
    'admin.messaging.category.general': 'General',
    'admin.messaging.audience.investor': 'Investors',
    'admin.messaging.audience.business': 'Businesses',
    'admin.messaging.audience.auditor': 'Audit Partners',
    'admin.messaging.audience.everyone': 'Everyone with an account',
    'admin.messaging.audience.account': 'One account (to test a message)',
    'admin.messaging.audience.staff': 'Rozine staff',
    'admin.messaging.trigger.verification.approved':
        'Compliance approves an identity check',
    'admin.messaging.trigger.verification.rejected':
        'Compliance sends an identity check back',
    'admin.messaging.trigger.verification.submitted':
        'A person sends their identity check',
    'admin.messaging.trigger.role.application_submitted':
        'A person sends a Business or Auditor application',
    'admin.messaging.trigger.role.application_returned':
        'Compliance sends a Business or Auditor application back',
    'admin.messaging.trigger.role.application_approved':
        'Compliance approves a Business or Auditor application',
    'admin.messaging.trigger.role.application_rejected':
        'Compliance rejects a Business or Auditor application',
    'admin.messaging.trigger.market.units_bought': 'A resale purchase settles',
    'admin.messaging.trigger.market.units_sold': "A holder's listed units sell",
    'admin.messaging.trigger.market.listing_cancelled':
        "Compliance or a halt cancels a holder's listing",
    'admin.messaging.trigger.market.reservation_released':
        "A halt releases a buyer's reservation",
    'admin.messaging.trigger.market.resale_reopened':
        "A halt that stopped someone's order is lifted",
    'admin.messaging.trigger.wallet.payout_received':
        'Servicing pays a holder its share of a repayment',
    'admin.messaging.trigger.wallet.deposit_received':
        'The provider confirms a deposit',
    'admin.messaging.trigger.wallet.deposit_failed':
        'A deposit does not go through',
    'admin.messaging.trigger.wallet.withdrawal_sent':
        'A withdrawal is paid out',
    'admin.messaging.trigger.wallet.withdrawal_returned':
        'A withdrawal comes back to the wallet',
    'admin.messaging.trigger.primary.refunded':
        'A raise closes without reaching its target',
    'admin.messaging.trigger.primary.flash_audit_red_flag':
        "A flash audit fails or the partner can't get in",
    'admin.messaging.trigger.primary.report_published':
        "A held business's monthly report is sealed",
    'admin.messaging.trigger.primary.raise_funded':
        'A raise the investor committed to is fully funded',
    'admin.messaging.trigger.primary.automatic_commitment':
        'Automatic investing commits money for the investor',
    'admin.messaging.trigger.primary.automatic_standby':
        'Automatic investing puts the investor on standby for a full raise',
    'admin.messaging.trigger.wallet.budget_reminder':
        'The investor is short of their monthly investing budget',
    'admin.messaging.trigger.primary.commitment_confirmed':
        'The investor confirms a purchase',
    'admin.messaging.trigger.primary.holding_issued':
        'Commercial papers are issued to the investor',
    'admin.messaging.trigger.security.password_changed':
        'The password is changed',
    'admin.messaging.trigger.security.payout_account_linked':
        'A payout account is linked',
    'admin.messaging.trigger.security.payout_account_unlinked':
        'A payout account is removed',
    'admin.messaging.trigger.security.new_device': 'A new device signs in',
    'admin.messaging.trigger.business.deposit_received':
        'The provider confirms a business deposit',
    'admin.messaging.trigger.business.application_approved':
        'A commercial paper application is approved',
    'admin.messaging.trigger.business.application_closed':
        'A submitted application can no longer be approved and closes',
    'admin.messaging.trigger.business.raise_expired':
        'The raise closes without reaching its target',
    'admin.messaging.trigger.business.raise_funded':
        'A raise reaches its target',
    'admin.messaging.trigger.business.raise_opened': 'A scheduled raise opens',
    'admin.messaging.trigger.business.waitlist_joined':
        'A new business joins the waitlist',
    'admin.messaging.trigger.business.waitlist_rescheduled':
        'A waiting business’s expected start date changes',
    'admin.messaging.trigger.business.waitlist_released':
        'A waiting business is released and its visit booked',
    'admin.messaging.trigger.business.raise_cancelled_missed_final':
        'A repeat raise is cancelled after a missed final instalment',
    'admin.messaging.trigger.business.raise_refresh_due':
        'A scheduled raise has waited 14 days',
    'admin.messaging.trigger.business.disbursement_sent':
        'Funds are released to the business wallet',
    'admin.messaging.trigger.business.repayment_received':
        'A business pays a repayment from its wallet',
    'admin.messaging.trigger.business.withdrawal_sent':
        'A business withdrawal is paid out',
    'admin.messaging.trigger.business.withdrawal_returned':
        'A business withdrawal comes back',
    'admin.messaging.trigger.business.report_sealed':
        'The Audit Partner seals the monthly report',
    'admin.messaging.trigger.business.report_review_closing':
        'The window to dispute a report is closing',
    'admin.messaging.trigger.business.reporting_window_open':
        'A monthly audit opens for a business with a live commercial paper',
    'admin.messaging.trigger.business.readiness_stage_changed':
        'A business moves to another readiness stage',
    'admin.messaging.trigger.business.readiness_requirement_due':
        'A readiness requirement becomes due',
    'admin.messaging.trigger.business.readiness_requirement_closing':
        'A readiness requirement has 14 days left',
    'admin.messaging.trigger.business.readiness_requirement_overdue':
        'A readiness requirement turns overdue',
    'admin.messaging.trigger.business.visit_ready_open':
        'The visit-ready checklist opens 14 days before an instalment',
    'admin.messaging.trigger.business.visit_ready_reminder':
        'Checklist items are still not ticked 11 days before an instalment',
    'admin.messaging.trigger.auditor.accreditation_approved':
        'Accreditation is approved',
    'admin.messaging.trigger.auditor.accreditation_rejected':
        'Accreditation is declined',
    'admin.messaging.trigger.auditor.job_offered': 'An audit job is offered',
    'admin.messaging.trigger.auditor.report_reminder':
        'Staff reminds the Audit Partner about a report',
    'admin.messaging.trigger.auditor.accreditation_renewal_due':
        'The licence renewal falls due',
    'admin.messaging.trigger.support.complaint_acknowledged':
        'Support acknowledges a complaint',
    'admin.messaging.trigger.support.complaint_answered':
        'Support answers a complaint',
    'admin.messaging.trigger.support.complaint_resolved':
        'A complaint is resolved',
    'admin.messaging.automations.live': '{count} automations live',
    'admin.messaging.automations.fire':
        'Each fires on its own when its trigger happens',
    'admin.messaging.automations.group': '{audience} automations',
    'admin.design.col.on': 'On',
    'admin.messaging.timing': 'As it happens · {channels}',
    'admin.messaging.state.live': 'Live',
    'admin.messaging.automations.sub':
        'Each notice goes out by itself when its event is recorded. They cannot be edited from the console yet.',
    'admin.messaging.templates.sub':
        'The transactional emails Rozine sends. They cannot be edited from the console yet.',
    'admin.messaging.rule.funds_disbursed': 'Funds disbursed',
    'admin.messaging.rule.verification_approved': 'Verification approved',
    'admin.messaging.rule.raise_fully_funded': 'Raise fully funded',
    'admin.messaging.template.account.new_device_sign_in': 'New device sign-in',
    'admin.messaging.template.account.onboarding_update': 'Onboarding update',
    'admin.messaging.template.account.one_time_code': 'One-time code',
    'admin.messaging.template.account.reset_password': 'Reset password',
    'admin.messaging.template.account.verify_email': 'Verify email address',
    'admin.messaging.template.account.account_recovered':
        'Account recovered by staff',
    'admin.messaging.template.auditor.accreditation_decided':
        'Accreditation decision',
    'admin.messaging.template.auditor.job_offered': 'Audit job offered',
    'admin.messaging.template.business.application_decided':
        'Application decision',
    'admin.messaging.template.business.disbursement_sent': 'Funds disbursed',
    'admin.messaging.template.business.raise_expired': 'Raise expired',
    'admin.messaging.template.business.repayment_reminder':
        'Repayment reminder',
    'admin.messaging.template.business.reporting_window_open':
        'Monthly report reminder',
    'admin.messaging.template.investor.investment_confirmed':
        'Investment confirmed',
    'admin.messaging.template.investor.payment_delayed': 'Payment delayed',
    'admin.messaging.template.investor.payout_received': 'Payout received',
    'admin.messaging.template.investor.purchase_confirmed':
        'Purchase confirmed',
    'admin.messaging.template.investor.raise_expired': 'Raise expired',
    'admin.messaging.template.investor.report_published': 'Report published',
    'admin.messaging.template.investor.verification_decided':
        'Verification decision',
    'admin.messaging.template.investor.wallet_transfer_completed':
        'Wallet transfer completed',
    'admin.messaging.no_match': 'No messages match your search.',
    'admin.messaging.older': 'Older messages',
    'admin.messaging.newest': 'Newest messages',
    'admin.design.academies.kpi.completed': 'Lessons completed',
    'admin.design.academies.kpi.live': 'Lessons live',
    'admin.design.col.track': 'Track',
    'admin.design.col.topics': 'Topics',
    'admin.design.academies.kpi.tracks': 'Tracks',
    'admin.design.academies.kpi.checks': 'Quick checks',
    'admin.design.academies.kpi.completed.sub': 'Kept on each learner’s device',
    'admin.design.academies.lessons.sub':
        'Each topic ends in one quick check. Progress stays on the learner’s device, so completions and scores are not reported here.',
    'admin.design.academies.tab.investor': 'Investor Academy',
    'admin.design.academies.tab.business': 'Business Academy',
    'admin.design.academies.tab.auditor': 'Auditor Academy',
    'admin.design.academies.tab.all': 'All',
    'admin.design.academies.lessons.live': '{count} live',
    'admin.design.academies.lessons.live_in': '{count} live in {app}',
    'admin.design.academies.app.investor': 'Investor app',
    'admin.design.academies.app.business': 'Business app',
    'admin.design.academies.app.auditor': 'Auditor app',
    'admin.design.academies.state.live': 'Live',
    'admin.design.academies.lessons.title': 'Lessons',
    'admin.design.academies.lessons.empty': 'No lessons to show yet.',
    'admin.design.app_control.tab.pauses': 'Pauses',
    'admin.design.app_control.tab.sandbox': 'Sandbox',
    'admin.design.app_control.tab.apps': 'Apps & content',
    'admin.design.app_control.tab.legal': 'Legal texts',
    'admin.design.app_control.apps.title': 'Apps',
    'admin.design.app_control.apps.sub':
        'The Investor, Business and Auditor apps and their features.',
    'admin.design.app_control.apps.empty': 'No app settings to show yet.',
    'admin.design.app_control.app.investor': 'Investor App',
    'admin.design.app_control.app.business': 'Business App',
    'admin.design.app_control.app.auditor': 'Auditor App',
    'admin.design.app_control.online': 'Online',
    'admin.design.app_control.feature.sign_ups': 'New sign-ups',
    'admin.design.app_control.feature.secondary_market': 'Secondary Market',
    'admin.design.app_control.feature.academy': 'Investor Academy',
    'admin.design.app_control.feature.note_creation': 'RNP creation',
    'admin.design.app_control.feature.monthly_reports': 'Monthly reports',
    'admin.design.app_control.feature.auditor_sign_ups': 'Auditor sign-ups',
    'admin.design.app_control.feature.auto_dispatch': 'District auto-dispatch',
    'admin.design.app_control.feature.flash_audits': 'Flash Audits (24h)',
    'admin.design.app_control.state.live': 'Live',
    'admin.design.app_control.state.not_built': 'Not built yet',
    'admin.design.app_control.sandbox.title': 'Sandbox limits',
    'admin.design.app_control.sandbox.sub':
        'How much of each CMA sandbox hard limit is used now. Nothing beyond a limit is accepted.',
    'admin.design.app_control.sandbox.empty': 'No sandbox usage to show yet.',
    'admin.design.app_control.sandbox.businesses':
        'Businesses with an active mandate',
    'admin.design.app_control.sandbox.investors': 'Verified investors',
    'admin.design.app_control.sandbox.principal': 'Principal outstanding',
    'admin.design.app_control.content.title': 'Content',
    'admin.design.app_control.content.sub':
        'Items across the Investor, Business and Auditor apps.',
    'admin.design.app_control.content.empty': 'No content to show yet.',
    'admin.design.app_control.type.business': 'Business',
    'admin.design.app_control.unrated': 'Not rated yet',
    'admin.design.app_control.content_state.active': 'Active',
    'admin.design.app_control.content_state.pending': 'Pending verification',
    'admin.design.engines.tab.sizing': 'Sizing',
    'admin.design.engines.tab.refinance': 'Refinance',
    'admin.design.engines.tab.queue': 'The queue',
    'admin.design.engines.tab.floors': 'Partner floors',
    'admin.design.engines.tab.cpa': 'CPA split',
    'admin.design.engines.tab.loss': 'Loss curves',
    'admin.design.engines.sizing.title': 'Sizing',
    'admin.design.engines.sizing.empty': 'No sizing inputs to show yet.',
    'admin.design.engines.refinance.title': 'Refinance',
    'admin.design.engines.refinance.empty': 'No refinance inputs to show yet.',
    'admin.design.engines.queue.title': 'The queue',
    'admin.design.engines.queue.empty': 'No queue inputs to show yet.',
    'admin.design.engines.floors.title': 'Partner floors',
    'admin.design.engines.floors.empty': 'No partner floors to show yet.',
    'admin.design.engines.cpa.title': 'CPA split',
    'admin.design.engines.cpa.empty': 'No CPA split inputs to show yet.',
    'admin.design.engines.loss.title': 'Loss curves',
    'admin.design.engines.loss.empty': 'No loss curves to show yet.',
    'admin.design.policies.tab.fees': 'Fees',
    'admin.design.policies.tab.underwriting': 'Underwriting',
    'admin.design.policies.tab.business': 'Business eligibility',
    'admin.design.policies.tab.investor': 'Investor eligibility',
    'admin.design.policies.tab.kyc': 'KYC requirements',
    'admin.design.policies.tab.penalties': 'Compliance & penalties',
    'admin.design.policies.tab.limits': 'Limits',
    'admin.design.policies.fees.sub':
        'What each side pays Rozine, and the share that goes to the auditor of record.',
    'admin.design.policies.underwriting.sub':
        'The rules that decide whether a raise is approved and on what terms.',
    'admin.design.policies.business.sub':
        'Who is allowed to raise capital on Rozine.',
    'admin.design.policies.investor.sub': 'Who is allowed to invest on Rozine.',
    'admin.design.policies.kyc.sub':
        'What each side must provide. Required blocks transacting until met; not collected is never asked for.',
    'admin.design.policies.penalties.sub':
        'How Rozine handles distress, defaults and violations.',
    'admin.design.policies.limits.sub':
        'Guardrails on activity across both apps.',
    'admin.design.policies.rules.empty': 'No rules to show yet.',
    'admin.design.system_health.signals.title': 'Signals',
    'admin.design.system_health.signals.empty': 'No signals to show yet.',
    'admin.pending.title': 'Nothing here yet',
    'admin.pending.body':
        "This part of the console isn't connected yet. It will show live records as soon as the platform records them.",
    'admin.nav.today': 'Dashboard',
    'admin.nav.businesses': 'Businesses',
    'admin.nav.investors': 'Investors',
    'admin.nav.auditors': 'Auditors',
    'admin.nav.applications': 'Applications',
    'admin.nav.disbursements': 'Disbursements',
    'admin.nav.ledger': 'Ledger',
    'admin.nav.staff': 'Staff & Roles',
    'admin.nav.events': 'Activity & Audit',
    'admin.section.about': 'About {title}',
    'admin.section.today.title': 'Rozine Operations Center',
    'admin.section.today.subtitle': 'Platform health at a glance',
    'admin.section.today.search':
        'Search businesses, commercial papers, investors…',
    'admin.section.applications.title': 'Applications Queue',
    'admin.section.applications.subtitle':
        'Review and underwrite new RNP submissions',
    'admin.section.applications.search': 'Search business or ID…',
    'admin.section.disbursements.title': 'Disbursements',
    'admin.section.disbursements.subtitle':
        'Approved raises awaiting release. Above the threshold, two different people must approve every release.',
    'admin.section.disbursements.search':
        'Search payouts by business, commercial paper or reference…',
    'admin.section.businesses.title': 'Business Directory',
    'admin.section.businesses.subtitle':
        'All verified businesses on the platform',
    'admin.section.businesses.search': 'Search businesses…',
    'admin.section.investors.title': 'Investor Directory',
    'admin.section.investors.subtitle': 'Manage investor accounts and KYC',
    'admin.section.investors.search': 'Search investors by name or KYC…',
    'admin.section.auditors.title': 'Auditor Network',
    'admin.section.auditors.subtitle':
        'ICPAR partners, their licences and standing',
    'admin.section.auditors.search':
        'Search partners by name, firm or district…',
    'admin.section.staff.title': 'Staff & Roles',
    'admin.section.staff.subtitle':
        'Operator accounts, their roles and account state',
    'admin.section.staff.search': 'Search operators by name or email…',
    'admin.section.ledger.title': 'Ledger',
    'admin.section.ledger.subtitle':
        'Every money movement, newest first. Open one to see its postings.',
    'admin.section.ledger.search':
        'Search the ledger by type, party, reference…',
    'admin.section.events.title': 'Activity & Audit',
    'admin.section.events.subtitle':
        'Immutable record of every action — filter by actor, action or object',
    'admin.section.events.search': 'Search the trail…',
    'admin.command.open': 'Search',
    'admin.command.title': 'Search the console',
    'admin.command.placeholder': 'Search pages, settings, people, references…',
    'admin.command.clear': 'Clear',
    'admin.command.close': 'Close search',
    'admin.command.cancel': 'Cancel',
    'admin.command.scopes': 'Show',
    'admin.command.results': 'Results',
    'admin.command.scope.all': 'All',
    'admin.command.scope.pages': 'Pages',
    'admin.command.scope.settings': 'Settings',
    'admin.command.scope.people': 'People',
    'admin.command.scope.businesses': 'Businesses',
    'admin.command.scope.raises': 'Raises',
    'admin.command.scope.money': 'Money',
    'admin.command.scope.cases': 'Audits & cases',
    'admin.command.recent': 'Recent',
    'admin.command.go_to': 'Go to',
    'admin.command.best': 'Best match',
    'admin.command.show_all': 'Show all {count}',
    'admin.command.corrected': 'Showing results for {words}',
    'admin.command.searching': 'Searching records…',
    'admin.command.failed': 'Some results couldn’t be loaded just now.',
    'admin.command.retry': 'Try again',
    'admin.command.none': 'Nothing found for “{term}”',
    'admin.command.none_hint':
        'Check the spelling, or try a name, a reference or a setting. Search covers only what your role can open.',
    'admin.command.elsewhere': {
        one: 'There is {count} result outside {scope}.',
        other: 'There are {count} results outside {scope}.',
    },
    'admin.command.everything': 'Search everything',
    'admin.command.main_menu': 'Main menu',
    'admin.command.browse': 'Type to search {scope}.',
    'admin.command.key.move': 'move',
    'admin.command.key.open': 'open',
    'admin.command.key.new_tab': 'new tab',
    'admin.command.role': 'Shows only what you can open',
    'admin.command.state.active': 'Active',
    'admin.command.state.frozen': 'Frozen',
    'admin.command.state.deleted': 'Deleted',
    'admin.command.state.offered': 'Offered',
    'admin.command.state.accepted': 'Accepted',
    'admin.command.state.with_rozine': 'With Rozine',
    'admin.command.state.completed': 'Completed',
    'admin.command.state.withdrawn': 'Withdrawn',
    'admin.search.label': 'Search this section',
    'admin.search.empty_title': 'No matches',
    'admin.search.clear': 'Clear search',
    'admin.search.empty_body':
        'Nothing in {section} matches “{term}”. Try a shorter or different term.',
    'admin.account.open': 'Account, {name}',
    'settings.back_to_console': 'Back to the Admin console',
    'settings.close.title': 'Delete account',
    'settings.close.description': 'Permanently close your Rozine account',
    'settings.close.danger_zone': 'Danger zone',
    'settings.close.ready_hint':
        'Closing your account cannot be undone from the app.',
    'settings.close.blocked_hint':
        'Some items are still open. Settle them before you close your account.',
    'settings.close.blocked_title': 'Before you can delete your account',
    'settings.close.blocked_description':
        'Your account stays open until each of these is settled.',
    'settings.close.settle': 'Go there',
    'settings.close.keep': 'Keep my account',
    'settings.close.confirm_title': 'Delete your account?',
    'settings.close.confirm_description':
        'This closes your Rozine account for every role it holds.',
    'settings.close.consequence.sign_in':
        'You can no longer sign in, and your linked payout accounts can no longer be used.',
    'settings.close.consequence.records':
        'Rozine keeps your records for the period Rwandan financial and tax law requires, then deletes them.',
    'settings.close.consequence.reopen':
        'To reopen it later, write to info@rozine.rw.',
    'settings.close.warning':
        'Deletion does not waive any amount owed to you or by you. Rozine may retain records required for legal, tax and anti-money-laundering purposes under our Terms.',
    'settings.close.reason': 'Why are you leaving? (optional)',
    'settings.close.password': 'Password',
    'settings.close.type_delete': 'Type DELETE to confirm',
    'settings.close.submit': 'Permanently delete account',
    'settings.close.processing': 'Deleting…',
    'settings.close.role.investor': 'Investor',
    'settings.close.role.business': 'Business',
    'settings.close.role.auditor': 'Audit Partner',
    'settings.close.role.staff': 'Staff',
    'settings.close.blocker.STAFF_ACCOUNT':
        'Staff accounts are closed by an administrator, not from settings.',
    'settings.close.blocker.INVESTOR_WALLET_BALANCE':
        'Your wallet still holds money. Withdraw it to your own account first.',
    'settings.close.blocker.INVESTOR_MONEY_MOVING':
        'A deposit is still on its way. Wait until it arrives, then withdraw it.',
    'settings.close.blocker.INVESTOR_COMMITMENTS':
        'You have money committed to a raise that has not closed yet.',
    'settings.close.blocker.INVESTOR_HOLDINGS':
        'You still hold commercial papers that are being repaid. Sell them on the market or wait until they are repaid.',
    'settings.close.blocker.INVESTOR_MARKET_ORDERS':
        'You have an open listing or purchase on the market. Cancel or finish it first.',
    'settings.close.blocker.BUSINESS_LIVE_RAISE':
        'Your business has a raise that is live or not yet disbursed.',
    'settings.close.blocker.BUSINESS_APPLICATION_IN_REVIEW':
        'Your business has an application under review.',
    'settings.close.blocker.BUSINESS_REPAYMENTS_OWED':
        'Your business still owes repayments to investors.',
    'settings.close.blocker.BUSINESS_WALLET_BALANCE':
        'Your business wallet still holds money. Withdraw it first.',
    'settings.close.blocker.BUSINESS_MONEY_MOVING':
        'A deposit to your business wallet is still on its way.',
    'settings.close.blocker.AUDITOR_OPEN_AUDITS':
        'You have an audit offered to you or in progress. Finish or decline it first.',
    'settings.close.blocker.AUDITOR_REPORTS_PENDING':
        'You have a report that is not final yet. Finish it first.',
    'admin.account.close': 'Close account menu',
    'admin.account.sign_out': 'Sign out',
    'admin.role.analyst': 'Analyst',
    'admin.role.approver': 'Approver',
    'admin.role.superadmin': 'Super-admin',
    'admin.role.access.analyst': 'Triage access',
    'admin.role.access.approver': 'Approver access',
    'admin.role.access.superadmin': 'Full access',
    'admin.role.compliance': 'Compliance',
    'admin.role.access.compliance': 'Compliance access',
    'admin.role.treasury': 'Treasury',
    'admin.policy.investor_cap_percent':
        'Most one individual may hold of a raise',
    'admin.policy.institution_cap_percent':
        'Most one institution may hold of a raise',
    'admin.policy.institution_min_commitment':
        'Institution minimum · per month',
    'admin.policy.institution_reminder_day':
        'Top-up reminders start · day of month',
    'admin.policy.raise_open_percent': 'Raise opens at · automatic money ready',
    'admin.policy.hint.investor_cap_percent':
        'Cap one individual investor can hold of any one raise. Founders approve changes.',
    'admin.policy.hint.institution_cap_percent':
        'Cap one institutional investor can hold of any one raise. Founders approve changes.',
    'admin.policy.hint.institution_min_commitment':
        'Least an institution commits to distribute each month through Auto-Deploy.',
    'admin.policy.hint.institution_reminder_day':
        'Day institutions start getting reminders to top up for next month.',
    'admin.policy.hint.raise_open_percent':
        'Share of a raise automatic investing must be ready to buy before it opens. 0% opens every raise at once. Founders approve changes.',
    'admin.role.founder': 'Founder',
    'admin.role.access.founder': 'Approves policy changes',
    'admin.role.supervisor': 'CMA supervisor',
    'admin.role.access.supervisor': 'Reads everything, changes nothing',
    'admin.policy_changes.title': 'Policies the founders approve',
    'admin.policy_changes.intro': {
        one: 'A change to these takes effect only after {count} founder approves it.',
        other: 'A change to these takes effect only after both founders approve it ({count} approvals), each separately. One refusal closes it.',
    },
    'admin.policy_changes.waiting': 'Waiting · {done} of {count} approvals',
    'admin.policy_changes.proposed': '{from} → {to}, proposed by {name}',
    'admin.policy_changes.approved_by': 'Approved by {name}',
    'admin.policy_changes.you_decided':
        'You decided this. The other founder decides next.',
    'admin.policy_changes.approve': 'Approve',
    'admin.policy_changes.reject': 'Refuse',
    'admin.policy_changes.change': 'Propose change',
    'admin.policy_changes.new_value': 'New value for {name}',
    'admin.policy_changes.range': 'From {min} to {max}',
    'admin.policy_changes.next': 'Next',
    'admin.policy_changes.cancel': 'Cancel',
    'admin.policy_changes.day': 'Day {day}',
    'admin.policy_changes.unit.years': {
        one: '{count} year',
        other: '{count} years',
    },
    'admin.policy_changes.unit.hours': {
        one: '{count} hour',
        other: '{count} hours',
    },
    'admin.policy_changes.unit.days': {
        one: '{count} day',
        other: '{count} days',
    },
    'admin.policy_changes.unit.months': {
        one: '{count} month',
        other: '{count} months',
    },
    'admin.policy_changes.unit.minutes': {
        one: '{count} minute',
        other: '{count} minutes',
    },
    'admin.policy_changes.step': 'In steps of {step}',
    'admin.policy.affects.investor_cap_percent':
        'Applies to purchases and automatic investing from now on. Units investors already hold are kept.',
    'admin.policy.affects.institution_cap_percent':
        'Applies to institutions’ purchases from now on. Units already held are kept.',
    'admin.policy.affects.institution_min_commitment':
        'Applies to institutions applying or changing their commitment from now on. Commitments already set keep their amount.',
    'admin.policy.affects.institution_reminder_day':
        'Applies to the next round of top-up reminders. Reminders already sent are unchanged.',
    'admin.policy.affects.raise_open_percent':
        'Applies to raises that have not opened yet. Raises already open stay open.',
    'admin.policy.affects.sandbox_businesses':
        'Applies to approvals from now on. No business already active is removed.',
    'admin.policy.affects.sandbox_investors':
        'Applies to identity approvals from now on. No investor already verified is removed.',
    'admin.policy.affects.sandbox_principal':
        'Applies to raises that open from now on. Notes already raised keep their principal.',
    'admin.policy.affects.target_dscr':
        'Sizes new quotes from now on. Quotes already made, signed offers and live notes keep the coverage they were sized under.',
    'admin.policy.affects.unit_price':
        'Applies to quotes made from now on. Raises so far: {count}. Each keeps its unit price, and so do its investments, holdings and payouts. The smallest and largest note must be whole units.',
    'admin.policy.affects.min_principal':
        'Applies to new quotes. Quotes already made and live notes keep the bounds they were sized under.',
    'admin.policy.affects.max_principal':
        'Applies to new quotes and to the most exposure one business may carry. Quotes already made and live notes keep theirs.',
    'admin.policy.affects.revenue_cap':
        'Applies to new quotes. Quotes already made and live notes keep the cap they were sized under.',
    'admin.policy.affects.minimum_age':
        'Applies to identity checks submitted from now on. Investors already verified stay verified.',
    'admin.policy.affects.complaint_acknowledge':
        'Applies to complaints opened from now on. Open complaints now: {count}. They keep their deadlines.',
    'admin.policy.affects.complaint_resolve':
        'Applies to complaints opened from now on. Open complaints now: {count}. They keep their deadlines.',
    'admin.policy.affects.withdrawal_min':
        'Applies to withdrawals requested from now on. Each past withdrawal keeps the bounds it was made under.',
    'admin.policy.affects.withdrawal_max':
        'Applies to withdrawals requested from now on. Each past withdrawal keeps the bounds it was made under.',
    'admin.policy.affects.resale_listing_days':
        'Applies to resale listings made from now on. Open listings now: {count}. They keep their end time.',
    'admin.policy.affects.resale_reservation_minutes':
        'Applies to reservations made from now on. Reservations already held keep their end time.',
    'admin.policy.affects.cpa_weekly_limit':
        'Applies to Audit Partners who join from now on. Partners set up now: {count}. They keep their own limit.',
    'admin.policy.affects.platform_fee':
        'Applies to raises paid out from now on. Raises paid out so far: {count}. Each keeps the fee it was paid out under.',
    'admin.policy.affects.cpa_share':
        'Applies to raises paid out from now on. Raises paid out so far: {count}. Each keeps the Audit Partner share it was paid out under.',
    'admin.policy.affects.resale_fee':
        'Applies to resale listings made from now on. Open listings now: {count}. Every sale from them keeps their fee.',
    'admin.policy.affects.cooling_off_hours':
        'Applies to commitments made from now on. Raises open now: {count}. Each commitment keeps the review window it was made under.',
    'admin.policy.affects.withdrawal_fee':
        'Applies to withdrawals asked for from now on. Withdrawals so far: {count}. Each keeps the fee it was charged; a withdrawal that fails returns the whole amount, fee included.',
    'admin.policy.affects.repayment_fee':
        'Applies to repayments made from now on. Repayments so far: {count}. Each keeps the fee it was charged; the fee is added to the instalments and never reaches investors.',
    'investor.wallet.rozine_fee': 'Rozine fee',
    'admin.policy_changes.stage.propose.body_founder':
        'Nothing changes yet. Your proposal counts as your approval; the other founder must approve it too before it takes effect.',
    'admin.today.attention.policy_decisions': 'Policy changes waiting for you',
    'admin.policy.affects.listing_fee':
        'Applies to raises paid out from now on, and the payout each new quote shows. Raises paid out so far: {count}. Each keeps the fees it was paid out under.',
    'admin.policy.affects.application_fee':
        'Applies to raises paid out from now on, and the payout each new quote shows. Raises paid out so far: {count}. Each keeps the fees it was paid out under.',
    'admin.policy.option.min_rating.none': 'None · every rating may raise',
    'admin.policy.option.min_rating.distressed': 'Distressed or better',
    'admin.policy.option.min_rating.stable': 'Stable or better',
    'admin.policy.option.min_rating.strong': 'Strong only',
    'admin.policy.term.distressed': 'Distressed or better',
    'admin.policy.term.stable': 'Stable or better',
    'admin.policy.term.strong': 'Strong only',
    'admin.policy.affects.min_revenue':
        'Applies to quotes made from now on. Quotes so far: {count}. Each quote keeps the floor it was sized under.',
    'admin.policy.affects.min_rating':
        'Applies to quotes made from now on. Quotes so far: {count}. Each quote keeps the lowest rating it was sized under.',
    'admin.policy.affects.max_notes':
        'Applies to raises that open from now on. Raises not yet closed: {count}. Each raise keeps the number allowed when it opened.',
    'admin.policy.affects.withdrawal_daily_cap':
        'Applies to withdrawals asked for from now on. Withdrawals so far: {count}. Each keeps the cap it was checked against.',
    'admin.policy.affects.raise_days':
        'Applies to raises that open from now on. Raises open now: {count}. Each keeps its own deadline.',
    'admin.policy.affects.first_issue_months':
        'Applies to quotes made from now on for a first raise. A quote already made, and every note issued, keeps the window it was sized under.',
    'admin.policy.affects.rate_strong':
        'Applies to quotes made from now on. A quote already made, and every note issued, keeps the rate it was priced at.',
    'admin.policy.affects.rate_stable':
        'Applies to quotes made from now on. A quote already made, and every note issued, keeps the rate it was priced at.',
    'admin.policy.affects.rate_distressed':
        'Applies to quotes made from now on. A quote already made, and every note issued, keeps the rate it was priced at.',
    'admin.policy.affects.rate_month_step':
        'Applies to quotes made from now on. A quote already made, and every note issued, keeps the rate it was priced at.',
    'admin.policy.affects.min_term':
        'Applies to quotes made from now on, and to the terms a business may choose. A quote already made, and every note issued, keeps its term and rate.',
    'admin.policy.affects.max_term':
        'Applies to quotes made from now on, and to the terms a business may choose. A quote already made, and every note issued, keeps its term and rate.',
    'admin.policy.affects.repeat_issue_months':
        'Applies to quotes made from now on for a repeat raise. A quote already made, and every note issued, keeps the window it was sized under.',
    'admin.policy_changes.history': 'Recent decisions',
    'admin.policy_changes.history_row': '{name}: {from} → {to} · {by}',
    'admin.policy_changes.status.applied': 'In force',
    'admin.policy_changes.status.rejected': 'Refused',
    'admin.policy_changes.status.pending': 'Waiting',
    'admin.policy_changes.stage.propose.title':
        'Change {name} from {from} to {to}?',
    'admin.policy_changes.stage.propose.body':
        'Nothing changes yet. Both founders must approve this, each separately, before it takes effect.',
    'admin.policy_changes.stage.propose.cta': 'Propose change',
    'admin.policy_changes.stage.propose.placeholder':
        'Why this change? The founders read this before deciding.',
    'admin.policy_changes.stage.approve.title':
        'Approve {name}: {from} → {to}?',
    'admin.policy_changes.stage.approve.body':
        'Your approval is recorded under your name. The change takes effect once every founder has approved it.',
    'admin.policy_changes.stage.approve.cta': 'Approve change',
    'admin.policy_changes.stage.approve.placeholder':
        'Your reason for approving.',
    'admin.policy_changes.stage.reject.title': 'Refuse {name}: {from} → {to}?',
    'admin.policy_changes.stage.reject.body':
        'Refusing closes this change. The value in force stays as it is.',
    'admin.policy_changes.stage.reject.cta': 'Refuse change',
    'admin.policy_changes.stage.reject.placeholder':
        'Your reason for refusing.',
    'admin.role.access.treasury': 'Treasury access',
    'admin.kyc.intro':
        'Identity checks from people who want to invest. Open one to read its documents and automated checks. Decide it in the Users page, where each person’s KYC is approved, sent back or rejected.',
    'admin.kyc.tabs': 'Verification states',
    'admin.kyc.tab.submitted': 'Waiting for review',
    'admin.kyc.tab.decided': 'Decided',
    'admin.kyc.table': 'Identity submissions',
    'admin.kyc.queue': 'KYC review queue',
    'admin.kyc.col.document': 'Document',
    'admin.kyc.col.applicant': 'Applicant',
    'admin.kyc.col.checks': 'Automated checks',
    'admin.kyc.submitted_ago': 'Submitted {ago}',
    'admin.kyc.checks.passed': 'All automated KYC checks passed',
    'admin.kyc.checks.screening':
        'Age, ID number, documents, selfie · sanctions and PEP screened hourly and before approval',
    'admin.kyc.check.age': 'Age 18 or over',
    'admin.kyc.check.id_number': 'ID number format',
    'admin.kyc.check.documents': 'Document photos uploaded',
    'admin.kyc.check.selfie': 'Selfie taken',
    'admin.kyc.stats.aml': 'AML alerts',
    'admin.kyc.stats.sanctions': 'Sanctions hits',
    'admin.kyc.stats.not_connected': 'Not connected',
    'admin.kyc.stats.aml_sub': 'Transaction monitoring is not connected yet',
    'admin.kyc.stats.sanctions_sub':
        'Open sanctions or PEP matches, cleared on Exceptions',
    'admin.kyc.col.status': 'Status',
    'admin.kyc.col.decision': 'Decision',
    'admin.kyc.review': 'Review',
    'admin.kyc.review_named': 'Review {name}',
    'admin.kyc.stats.completion': 'KYC cases approved',
    'admin.kyc.stats.completion_sub':
        '{verified} of {total} in-app submissions',
    'admin.kyc.stats.percent': '{value}%',
    'admin.kyc.stats.pending': 'Pending reviews',
    'admin.kyc.stats.turnaround': 'Avg {hours}h turnaround',
    'admin.kyc.stats.turnaround_none': 'No decisions in 30 days',
    'admin.kyc.id_type.national_id': 'National ID',
    'admin.kyc.id_type.passport': 'Passport',
    'admin.kyc.id_type.drivers_license': 'Driving licence',
    'admin.kyc.status.draft': 'Reopened',
    'admin.kyc.status.submitted': 'Waiting',
    'admin.kyc.status.approved': 'Approved',
    'admin.kyc.licence.title': 'ICPAR licence',
    'admin.kyc.licence.number': 'Licence {number}',
    'admin.kyc.licence.expires': 'Expires {date}',
    'admin.kyc.slot.certificate': 'ICPAR certificate',
    'admin.kyc.purpose.business':
        'For Business access · no Investor access on approval',
    'admin.kyc.purpose.auditor':
        'For Auditor access · approval also verifies the ICPAR licence and makes them an Auditor',
    'admin.kyc.status.rejected': 'Sent back',
    'admin.kyc.empty.submitted': 'No submissions are waiting for review.',
    'admin.kyc.empty.decided': 'No decisions yet.',
    'admin.kyc.more': 'Show more',
    'admin.kyc.drawer': 'Identity submission',
    'admin.kyc.facts': 'Submitted details',
    'admin.kyc.fact.date_of_birth': 'Date of birth',
    'admin.kyc.fact.id_type': 'Document',
    'admin.kyc.fact.id_number': 'Document number',
    'admin.kyc.fact.submitted_at': 'Submitted',
    'admin.kyc.documents': 'Documents',
    'admin.kyc.slot.front': 'ID front',
    'admin.kyc.slot.back': 'ID back',
    'admin.kyc.slot.selfie': 'Selfie',
    'admin.kyc.slot.passport': 'Passport photo page',
    'admin.kyc.document.replaced': 'Replaced upload',
    'admin.kyc.document.meta': '{name} · {size} KB',
    'admin.kyc.document.open': 'Download {name}',
    'admin.kyc.document.download': 'Download',
    'admin.kyc.document.current': 'Current documents',
    'admin.kyc.document.earlier': 'Earlier uploads',
    'admin.kyc.document.earlier_hint':
        'Files the person replaced with a newer upload. They are kept for the record and are not named for a document type, because what each one shows is not checked.',
    'admin.kyc.document.view': 'View {slot}',
    'admin.kyc.document.show': 'View',
    'admin.kyc.document.view_file': 'View {name}',
    'admin.kyc.document.pdf': 'PDF',
    'admin.kyc.viewer.position': '{index} of {total}',
    'admin.kyc.viewer.new_tab': 'Open in new tab',
    'admin.kyc.viewer.close': 'Close viewer',
    'admin.kyc.viewer.previous': 'Previous document',
    'admin.kyc.viewer.next': 'Next document',
    'admin.kyc.decision': 'Decision',
    'admin.kyc.history': 'History',
    'admin.kyc.command.verification.save': 'Saved a step',
    'admin.kyc.command.verification.upload': 'Uploaded a document',
    'admin.kyc.command.verification.submit': 'Submitted for review',
    'admin.kyc.command.verification.approve': 'Approved by Compliance',
    'admin.kyc.command.verification.reject': 'Sent back by Compliance',
    'admin.kyc.approve': 'Approve',
    'admin.kyc.reject': 'Send back',
    'admin.kyc.stage.approve.title': 'Approve this identity',
    'admin.kyc.stage.approve.body':
        'This verifies the person and opens their Investor access. Say what you checked.',
    'admin.kyc.stage.approve.cta': 'Approve identity',
    'admin.kyc.stage.approve.placeholder':
        'e.g. The ID photo, number and selfie match the account holder',
    'admin.kyc.stage.reject.title': 'Send this check back for changes',
    'admin.kyc.stage.reject.body':
        'Tick what the person must change and say why. They are emailed and see each item flagged on their form.',
    'admin.kyc.stage.reject.cta': 'Send back for changes',
    'admin.kyc.stage.reject.placeholder':
        'e.g. The ID photo is blurred. Upload a sharper photo.',
    'admin.nav.mail_testers': 'Staging mail testers',
    'admin.section.mail_testers.title': 'Staging mail testers',
    'admin.section.mail_testers.subtitle':
        'Who staging may send real email to. Staging only.',
    'admin.section.mail_testers.search': 'Search testers by email…',
    'admin.mail_testers.intro':
        "Staging sends real email only to approved testers; mail to anyone else is dropped. Add a tester's exact address here, with a reason. Every change is recorded with your name.",
    'admin.mail_testers.server.title': 'Always approved on this server',
    'admin.mail_testers.server.body':
        'Set on the staging server. Change them there, not here.',
    'admin.mail_testers.add.label': 'Add a tester',
    'admin.mail_testers.add.email': 'Tester email address',
    'admin.mail_testers.add.placeholder': 'name@example.com',
    'admin.mail_testers.add.cta': 'Add tester',
    'admin.mail_testers.table': 'Named testers',
    'admin.mail_testers.col.email': 'Email',
    'admin.mail_testers.col.added_by': 'Added by',
    'admin.mail_testers.col.added_at': 'Added',
    'admin.mail_testers.col.actions': 'Actions',
    'admin.mail_testers.remove': 'Remove',
    'admin.mail_testers.remove_label': 'Remove {email}',
    'admin.mail_testers.empty': 'No named testers yet.',
    'admin.mail_testers.stage.add.title': 'Add {email} as a tester',
    'admin.mail_testers.stage.add.body':
        'Staging will be able to send this address real email, including sign-up and password-reset messages.',
    'admin.mail_testers.stage.add.cta': 'Add tester',
    'admin.mail_testers.stage.add.placeholder':
        'Why does this person need staging email?',
    'admin.mail_testers.stage.remove.title': 'Remove {email}',
    'admin.mail_testers.stage.remove.body':
        'Staging will stop sending this address email straight away.',
    'admin.mail_testers.stage.remove.cta': 'Remove tester',
    'admin.mail_testers.stage.remove.placeholder':
        'Why is this tester being removed?',
    'admin.drawer.close': 'Close',
    'admin.stage.reason_label': 'Reason for the record',
    'admin.stage.logged_as': 'Logged to the audit trail as {name} · {role}',
    'admin.stage.cancel': 'Cancel',
    'admin.rating.pending': 'Not rated yet',
    'admin.rating.of_five': '{band} {score} / 5',
    'admin.rating.band.strong': 'Strong',
    'admin.rating.band.stable': 'Stable',
    'admin.rating.band.weak': 'Weak',
    'admin.rating.band.distressed': 'Distressed',
    'admin.design.ratings.weights.title': 'How a rating is computed',
    'admin.design.ratings.weights.sub':
        'Each input is scaled from 0 to 100 across its range, weighted, and summed; the score divided by 20 is the rating out of 5. Conduct caps apply after.',
    'admin.design.ratings.weights.empty':
        'Only underwriters can see the scorecard.',
    'admin.design.ratings.bands.title': 'Bands',
    'admin.design.ratings.bands.empty': 'Only underwriters can see the bands.',
    'admin.engine.target_dscr': 'Target DSCR',
    'admin.engine.minimum_dscr': 'Minimum DSCR',
    'admin.engine.repeat_monthly_dscr': 'Monthly DSCR · repeat issue',
    'admin.engine.min_principal': 'Smallest raise',
    'admin.engine.max_principal': 'Largest raise',
    'admin.engine.issuance_unit': 'Raise rounded down to',
    'admin.engine.first_issue_months': 'Audited months · first issue',
    'admin.engine.repeat_issue_months': 'Audited months · repeat issue',
    'admin.engine.tenors': 'Term · months',
    'admin.engine.rate_band': 'Rate band · flat, all-in',
    'admin.engine.platform_fee': 'Platform fee · at disbursement',
    'admin.engine.cpa_share': 'Audit Partner share of the fee',
    'admin.engine.coverage': 'Debt coverage',
    'admin.engine.cfads_margin': 'Cash available for debt / revenue',
    'admin.engine.nocf_stability': 'Operating cash stability',
    'admin.engine.positive_months': 'Months with positive cash',
    'admin.engine.history_depth': 'Months of history',
    'admin.engine.conduct': 'Repayment and reporting conduct',
    'admin.engine.adverse_conduct_cap': 'Rating cap · late or missed reports',
    'admin.engine.default_cap': 'Rating cap · default',
    'admin.engine.strong': 'Strong',
    'admin.engine.stable': 'Stable',
    'admin.engine.weak': 'Weak',
    'admin.engine.distressed': 'Distressed',
    'admin.design.engines.sizing.sub':
        'All four limits apply and the lowest binds: capacity at the target DSCR, the amount asked, the largest raise and the exposure room left. A raise below the smallest is refused. The result is then stepped down until DSCR holds at the target, and rounded down to the issuance unit.',
    'admin.design.ratings.movers.title': 'What moves a rating',
    'admin.design.ratings.movers.sub':
        'Each verified statement recomputes the financial inputs, so revenue and cash moving up or down move the rating. Repayments and monthly reports move conduct, and the caps hold a rating down while arrears, a reporting breach or a default stand. No staff override exists.',
    'admin.design.ratings.movers.empty':
        'Only underwriters can see what moves a rating.',
    'admin.engine.new_issuer_conduct':
        'Conduct before any repayment · out of 100',
    'admin.engine.instalment_conduct':
        'Instalments paid on time · share of conduct',
    'admin.engine.report_conduct': 'Monthly reports on time · share of conduct',
    'admin.policy.eyebrow': 'Set in Policies',
    'admin.policy.open': 'Policies',
    'admin.policy.strip.audit_routing': 'Audit routing band',
    'admin.policy.strip.min_statement_years': 'Min statement years',
    'admin.policy.strip.kyc_reverify': 'KYC re-verify',
    'admin.policy.target_dscr': 'Target DSCR',
    'admin.policy.listing_audit': 'Listing audit',
    'admin.policy.audit_routing': 'Audit routing floor',
    'admin.policy.rate_band': 'Rate band · flat, all-in',
    'admin.policy.min_revenue': 'Min annual revenue',
    'admin.policy.min_statement_years': 'Min years of statements',
    'admin.policy.rdb_certificate': 'RDB certificate',
    'admin.policy.max_notes': 'Max active commercial papers / business',
    'admin.policy.platform_fee': 'Platform fee · at disbursement',
    'admin.policy.cpa_share': 'CPA share — Kigali',
    'admin.policy.listing_fee': 'Listing fee',
    'admin.policy.repayment_fee': 'Repayment fee',
    'admin.payments.policy_title': 'Fee schedule in effect',
    'admin.policy.minimum_age': 'Minimum age',
    'admin.policy.identity_evidence': 'Identity files per case',
    'admin.policy.complaint_acknowledge': 'Complaint acknowledged within',
    'admin.policy.complaint_resolve': 'Complaint resolved within',
    'admin.kyc.policy_title': 'Compliance rules in effect',
    'admin.policy.min_principal': 'Minimum raise target',
    'admin.policy.max_principal': 'Maximum raise target',
    'admin.policy.first_issue_months': 'Audited months · first issue',
    'admin.policy.repeat_issue_months': 'Audited months · repeat issue',
    'admin.policy.withdrawal_min': 'Smallest withdrawal',
    'admin.policy.withdrawal_max': 'Largest withdrawal',
    'admin.policy.cpa_share_upcountry': 'CPA share — upcountry',
    'admin.policy.resale_fee': 'Resale fee · seller',
    'admin.policy.earnings_fee': 'Investor earnings fee · removed',
    'admin.policy.cpa_earnings_share': 'CPA share of the spread · legacy',
    'admin.policy.application_fee': 'Application fee',
    'admin.policy.withdrawal_fee': 'Withdrawal fee',
    'admin.policy.min_rating': 'Minimum rating to raise',
    'admin.policy.revenue_cap': 'Largest raise · share of revenue',
    'admin.policy.kyc_reverify': 'KYC re-verification',
    'admin.policy.late_charge': 'Late charges',
    'admin.policy.miss_grace': 'Miss grace period',
    'admin.policy.default_at': 'Default',
    'admin.policy.auto_freeze': 'Auto-freeze on default',
    'admin.policy.min_investment': 'Minimum investment amount',
    'admin.policy.cooling_off_hours': 'Review window · hours',
    'admin.policy.raise_days': 'Raise window · days',
    'admin.policy.resale_listing_days': 'Resale listing life · days',
    'admin.policy.resale_reservation_minutes': 'Resale reservation · minutes',
    'admin.policy.cpa_dispatch': 'CPA dispatch',
    'admin.policy.cpa_weekly_limit': 'CPA weekly job limit (default)',
    'admin.policy.sandbox_businesses': 'Sandbox limit · businesses',
    'admin.policy.sandbox_investors': 'Sandbox limit · investors',
    'admin.policy.sandbox_principal': 'Sandbox limit · principal outstanding',
    'admin.policy.residency': 'Allowed countries of residence',
    'admin.policy.risk_statements': 'Risk statements before a first investment',
    'admin.policy.bank_signatories': 'Min bank signatories',
    'admin.policy.recovery_rate': 'Default recovery rate',
    'admin.policy.withdrawal_daily_cap': 'Daily withdrawal cap',
    'admin.policy.hint.bank_signatories':
        'One official representative signs for the business. Requiring more needs a co-signing step the business app does not have yet; until it does, a higher number would stop every business from applying.',
    'admin.policy.hint.recovery_rate':
        'Share of outstanding paid to holders on default.',
    'admin.policy.hint.withdrawal_daily_cap':
        'Most one account can withdraw in a day, across all its withdrawals. 0 means no cap.',
    'admin.policy.term.pro_rata': 'All of it, pro rata to holders',
    'admin.policy.term.district_match': 'Business district match',
    'admin.policy.hint.platform_fee':
        'Taken from the raise when it is disbursed to the business.',
    'admin.policy.hint.cpa_share':
        'Share of the platform fee paid to the auditor of record on Kigali deals.',
    'admin.policy.hint.cpa_share_upcountry':
        'Follows “CPA share — Kigali” above: FEE-R02 sets one share everywhere.',
    'admin.policy.hint.earnings_fee':
        'Removed in BRS v4.1. Investors pay no fee. Since 14 Dec 2026 new commercial papers carry no spread either: Rozine earns only the platform fee.',
    'admin.policy.hint.cpa_earnings_share':
        'Legacy: applies only to commercial papers priced before 14 Dec 2026, which still carry the 2-point spread. New papers carry no spread, so there is nothing to change.',
    'admin.policy.hint.resale_fee':
        'Charged to the seller when a commercial paper is resold before maturity.',
    'admin.policy.hint.listing_fee':
        'Share of the raise Rozine takes when it is paid out, on top of the platform fee. All of it is Rozine’s. 0 under the BRS (FEE-R01).',
    'admin.policy.hint.repayment_fee':
        "Rozine's rate on the instalments of each repayment, paid by the business on top of them. 0% means none (FEE-R01 today). Charged only while the platform fee is switched on in App Control.",
    'admin.policy.hint.application_fee':
        'Flat amount Rozine takes from a raise when it is paid out, so a business that is refused or never funded pays nothing. 0 means none.',
    'admin.policy.hint.withdrawal_fee':
        "Flat amount Rozine takes from each withdrawal that is paid out, on top of the provider's charge. 0 means none (LED-R04 today). Charged only while the platform fee is switched on in App Control.",
    'admin.policy.hint.target_dscr':
        'Max raise is capped so cash flow covers repayments at this ratio.',
    'admin.policy.hint.listing_audit':
        'A CPA audits every raise before it lists. Fixed: every quote, rating and prospectus is built from the sealed audit (AUD-R03), so a raise cannot list without one.',
    'admin.policy.hint.audit_routing':
        'Lowest DSCR a deal may have. Below it, the application is refused.',
    'admin.policy.hint.min_rate':
        'Lowest flat rate a commercial paper can carry, all-in. Set by the rate table above.',
    'admin.policy.hint.max_rate':
        'Highest flat rate a commercial paper can carry, all-in. Set by the rate table above.',
    'admin.policy.hint.unit_price':
        'The price of one unit of a note, and so the smallest investment. Each raise keeps the unit price it was quoted at.',
    'admin.policy.hint.min_term': 'Shortest allowed commercial paper term.',
    'admin.policy.hint.max_term': 'Longest allowed commercial paper term.',
    'admin.policy.hint.min_principal': 'Smallest raise a business may request.',
    'admin.policy.hint.max_principal': 'Largest raise a business may request.',
    'admin.policy.hint.min_rating': 'Lowest rating label that may raise.',
    'admin.policy.hint.revenue_cap':
        'Largest raise as a share of verified annual revenue.',
    'admin.policy.hint.registration_countries':
        'Fixed to Rwanda: KYC-R03 needs RDB registration, and the sandbox only serves Rwandan businesses. It opens up when the CMA widens the sandbox.',
    'admin.policy.hint.min_statement_years':
        'Set by “Audited months · first issue” above.',
    'admin.policy.hint.min_revenue':
        'Verified revenue over the last 12 months a business needs for an offer. 0 means no floor.',
    'admin.policy.hint.rate_strong':
        'Flat rate a Strong business pays, and its investors earn, on the shortest note.',
    'admin.policy.hint.rate_stable':
        'Flat rate a Stable business pays, and its investors earn, on the shortest note.',
    'admin.policy.hint.rate_distressed':
        'Flat rate a Weak or Distressed business pays, and its investors earn, on the shortest note.',
    'admin.policy.hint.rate_month_step':
        'Added to every label’s rate for each month a note runs past the shortest term.',
    'admin.policy.hint.first_issue_months':
        'Months of statements audited before a first raise.',
    'admin.policy.hint.repeat_issue_months':
        'Months audited before each later raise.',
    'admin.policy.hint.rdb_certificate':
        'Fixed: KYC-R03 requires RDB registration, so every business uploads its certificate.',
    'admin.policy.hint.max_notes':
        'Live and repaying commercial papers a business may hold at once.',
    'admin.policy.hint.residency':
        'Fixed to Rwanda: KYC-R02 limits retail investors to Rwandan residents during the sandbox. It opens up when the CMA widens the sandbox.',
    'admin.policy.hint.minimum_age': 'Youngest an investor may be.',
    'admin.policy.hint.min_investment': 'One unit: follows the unit price.',
    'admin.policy.hint.risk_statements':
        'Statements an investor accepts before a first investment. Follows the statements’ wording, which changes in a release.',
    'admin.policy.hint.kyc_investor_id':
        'Front and back of the document. Fixed: KYC-R02 requires a verified NID or passport.',
    'admin.policy.hint.kyc_investor_selfie':
        'A live photo matched to the document. Fixed: it is how the NID or passport is verified as the investor’s own (KYC-R02).',
    'admin.policy.hint.kyc_investor_dob':
        'Shows the investor is old enough to invest. Fixed: the minimum age above is checked against it.',
    'admin.policy.hint.kyc_investor_address': 'Onboarding does not ask for it.',
    'admin.policy.hint.kyc_business_rdb':
        'Checked before a business may apply. Fixed: KYC-R03 requires it.',
    'admin.policy.hint.identity_evidence':
        'Photos in each identity case: ID front, ID back and selfie. Follows the documents investor KYC asks for.',
    'admin.policy.hint.kyc_reverify':
        'Months before a user must re-verify their KYC.',
    'admin.policy.hint.late_charge': 'Added to an overdue instalment.',
    'admin.policy.hint.miss_grace': 'Days before a missed payment is flagged.',
    'admin.policy.hint.default_at':
        'When an unpaid instalment becomes a default.',
    'admin.policy.hint.auto_freeze':
        'Freeze a business automatically when it defaults.',
    'admin.policy.hint.complaint_acknowledge':
        'Time to acknowledge a new complaint.',
    'admin.policy.hint.complaint_resolve': 'Time to resolve a complaint.',
    'admin.policy.hint.cooling_off_hours':
        'How long an investor can withdraw a commitment for a full refund.',
    'admin.policy.hint.raise_days': 'How long a raise stays open.',
    'admin.policy.hint.withdrawal_min': 'Smallest wallet withdrawal.',
    'admin.policy.hint.withdrawal_max': 'Largest wallet withdrawal allowed.',
    'admin.policy.hint.resale_listing_days':
        'How long a resale listing stays open.',
    'admin.policy.hint.resale_reservation_minutes':
        'How long a buyer holds a resale unit before paying.',
    'admin.policy.hint.cpa_dispatch':
        'Fixed: the 30 km rule was retired on 24 Nov 2026, so the business district is the only way a CPA is matched.',
    'admin.policy.hint.cpa_weekly_limit':
        'Most audits a CPA is offered each week, unless they change it.',
    'admin.policy.hint.sandbox_businesses':
        'Most active businesses in the CMA sandbox. Approvals past it wait in the queue. Lower only with the CMA’s agreement; founders approve changes.',
    'admin.policy.hint.sandbox_investors':
        'Most verified investors in the sandbox. KYC approvals past it wait in the queue. Lower only with the CMA’s agreement; founders approve changes.',
    'admin.policy.hint.sandbox_principal':
        'Most principal outstanding in the sandbox. A raise that would pass it cannot open. Lower only with the CMA’s agreement; founders approve changes.',
    'admin.policy.hint.rate_band':
        'Flat rate range a commercial paper can carry, all-in.',
    'admin.policy.hint.dual_control_threshold':
        'From this amount, a second approver is needed.',
    'admin.policy.rate_strong': 'Rate · Strong, 3 months',
    'admin.policy.rate_stable': 'Rate · Stable, 3 months',
    'admin.policy.rate_distressed': 'Rate · Distressed, 3 months',
    'admin.policy.rate_month_step': 'Rate added per extra month',
    'admin.policy.min_rate': 'Minimum rate · flat',
    'admin.policy.max_rate': 'Maximum rate · flat',
    'admin.policy.unit_price': 'Unit price',
    'admin.policy.min_term': 'Minimum term · months',
    'admin.policy.max_term': 'Maximum term · months',
    'admin.policy.registration_countries': 'Allowed countries of registration',
    'admin.policy.kyc_investor_id': 'Investor · National ID / passport',
    'admin.policy.kyc_investor_selfie': 'Investor · Liveness selfie',
    'admin.policy.kyc_investor_dob': 'Investor · Date of birth',
    'admin.policy.kyc_investor_address': 'Investor · Proof of address',
    'admin.policy.kyc_business_rdb': 'Business · RDB certificate',
    'admin.policy.term.rwanda': 'Rwanda',
    'admin.policy.term.not_collected': 'Not collected',
    'admin.policy.term.resident_rwanda': 'Resident in Rwanda',
    'admin.policy.term.every_deal': 'Required on every deal',
    'admin.policy.term.required': 'Required',
    'admin.policy.term.not_set': 'Not set',
    'admin.policy.term.none': 'None',
    'admin.policy.term.late_from_due': 'None · late from the due date',
    'admin.policy.term.day_31': 'Day 31 unpaid',
    'admin.policy.term.late_schedule': '5% at D, day 7 and day 30 · cap 15%',
    'admin.design.col.rate_charged': 'Rate charged',
    'admin.design.col.rate_now': 'Rate now',
    'admin.design.col.charged_on': 'Charged on',
    'admin.design.col.fee': 'Fee',
    'admin.design.col.rozine_keeps': 'Rozine keeps',
    'admin.design.col.month': 'Month',
    'admin.design.col.platform_fee': 'Platform fee',
    'admin.design.col.earnings_fee': 'Earnings fee',
    'admin.design.col.resale_fee': 'Resale fee',
    'admin.design.col.other_fees': 'Other fees',
    'admin.design.col.total': 'Total',
    'admin.design.finance.tab.charges': 'Every charge',
    'admin.design.finance.tab.months': 'By month',
    'admin.design.finance.tab.businesses': 'By business',
    'admin.design.finance.charges.title': 'Every charge',
    'admin.design.finance.charges.sub':
        'Each fee as it was charged, newest first. The rate is the one in force when the transaction happened; changing a policy later never changes it. Open a date to see the ledger entry.',
    'admin.design.finance.charges.empty':
        'No fees were charged in this period.',
    'admin.design.finance.trend.title': 'Earned each month',
    'admin.design.finance.trend.empty': 'Nothing earned in this period.',
    'admin.design.finance.months.title': 'Month by month',
    'admin.design.finance.months.sub':
        'What Rozine kept, after the Audit Partners’ share. Shows the latest 12 months of the period. Other fees are deposit, withdrawal and repayment fees.',
    'admin.design.finance.months.empty': 'Nothing earned in this period.',
    'admin.design.finance.businesses.title': 'Business by business',
    'admin.design.finance.businesses.sub':
        'What Rozine kept from each business’s commercial papers, after the Audit Partners’ share, highest first. Shows up to 50 businesses.',
    'admin.design.finance.businesses.empty': 'Nothing earned in this period.',
    'admin.design.col.raises': 'Raises',
    'admin.design.finance.money_raised.title': 'Money raised',
    'admin.design.finance.money_raised.sub':
        'Every raise paid out to a business, by the platform fee in force at the time. Raises that paid no fee are listed too. Each counts on the day its payout was booked, as every fee here does.',
    'admin.design.finance.money_raised.empty':
        'No raises paid out in this period.',
    'admin.finance.raised.no_fee': 'No fee',
    'admin.finance.raised.switched_off':
        'Paid out while Rozine’s fee was switched off',
    'admin.finance.raised.before_fees':
        'Paid out before the platform fee began',
    'admin.finance.raised.partner_share': '{rate} of the platform fee',
    'admin.finance.raised.free': '{amount} of it paid no fee',
    'admin.finance.charged_on.platform_fee': 'The whole platform fee',
    'admin.finance.charged_on.spread': 'The whole spread',
    'admin.finance.charged_on.unrecorded': 'No amount recorded',
    'admin.finance.charged_on.at': '{amount} at {rate}',
    'admin.finance.charged_on.unrated': '{amount} with no rate recorded',
    'admin.finance.charged_on.rest': 'No amount recorded for {amount} of fees',
    'admin.finance.stream.spread': 'Spread · Rozine share',
    'admin.finance.stream.spread.hint':
        'Older papers only. Papers priced since 14 Dec 2026 have no spread.',
    'admin.finance.stream.audit_partner_spread_share':
        'Spread · Audit Partner share (payable)',
    'admin.finance.charge.platform_fee': 'Platform fee',
    'admin.finance.charge.spread': 'Spread',
    'admin.finance.charge.deposit_fees': 'Deposit fee',
    'admin.finance.charge.earnings_fee': 'Earnings fee',
    'admin.finance.charge.resale_fee': 'Resale fee',
    'admin.finance.charge.withdrawal_fee': 'Withdrawal fee',
    'admin.finance.charge.repayment_fee': 'Repayment fee',
    'admin.finance.charges.shown': 'Showing {shown} of {total} charges',
    'admin.finance.charges.newest': 'Back to newest',
    'admin.finance.charges.older': 'Older charges',
    'admin.finance.charges.on': 'On {business}',
    'admin.finance.charges.partner_share': '{rate} of the fee',
    'admin.finance.rate.points': {
        one: '{count} point',
        other: '{count} points',
    },
    'admin.finance.rate.flat': '{amount} each',
    'admin.finance.rate.listing': '{rate} listing fee',
    'admin.finance.rate.application': '{amount} application fee',
    'admin.finance.rate.unrecorded': 'No rate recorded',
    'admin.finance.rate.off': 'Switched off',
    'admin.finance.rate.once_on': '{rate} once switched on',
    'admin.finance.trend.month': '{month}: {value}',
    'admin.finance.businesses.investors':
        'Investors’ own deposits and withdrawals',
    'admin.finance.stream.platform_fee': 'Platform fee · Rozine share',
    'admin.finance.stream.audit_partner_share':
        'Platform fee · Audit Partner share (payable)',
    'admin.finance.stream.deposit_fees': 'Deposit fees',
    'admin.finance.collected_untracked': 'Not tracked yet',
    'admin.finance.paid_by.business': 'Businesses',
    'admin.finance.paid_by.investor': 'Investors',
    'admin.finance.paid_by.seller': 'Seller',
    'admin.finance.stream.earnings_fee': 'Earnings fee',
    'admin.finance.stream.resale_fee': 'Resale fee',
    'admin.finance.stream.withdrawal_fee': 'Withdrawal fee',
    'admin.finance.stream.repayment_fee': 'Repayment fee',
    'admin.finance.sweep.total': 'Total',
    'admin.finance.sweep.next':
        'Swept daily after reconciliation once the operating account is connected',
    'admin.finance.partner_pay.actions': 'Actions',
    'admin.finance.partner_pay.owed': 'Owed',
    'admin.finance.partner_pay.held': 'On hold',
    'admin.finance.partner_pay.held_by': 'Held by {actor} on {at}',
    'admin.finance.partner_pay.hold': 'Hold pay',
    'admin.finance.partner_pay.release': 'Release hold',
    'admin.finance.partner_pay.hold_label': 'Hold {name}’s pay',
    'admin.finance.partner_pay.release_label':
        'Release the hold on {name}’s pay',
    'admin.finance.partner_pay.stage.hold.title': 'Hold {name}’s pay',
    'admin.finance.partner_pay.stage.hold.body':
        'Their pay stays with Rozine until Treasury releases it. They keep earning credits. Your reason is recorded with your name.',
    'admin.finance.partner_pay.stage.hold.cta': 'Hold pay',
    'admin.finance.partner_pay.stage.release.title':
        'Release the hold on {name}’s pay',
    'admin.finance.partner_pay.stage.release.body':
        'Their pay goes out with the next payout run. Your reason is recorded with your name.',
    'admin.finance.partner_pay.stage.release.cta': 'Release hold',
    'admin.finance.partner_pay.stage.placeholder':
        'Why? For example: licence under review, or the payout account is being checked.',
    'admin.policy.dual_control_threshold': 'Two approvers from',
    'admin.time.now': 'just now',
    'admin.time.minutes': '{count}m ago',
    'admin.time.hours': '{count}h ago',
    'admin.time.days': '{count}d ago',
    'admin.ledger.kind.investment': 'Investment',
    'admin.ledger.kind.disbursement': 'Disbursement',
    'admin.ledger.kind.repayment': 'Repayment',
    'admin.ledger.kind.platform_fee': 'Platform fee',
    'admin.ledger.kind.repayment_fee': 'Repayment fee',
    'admin.ledger.kind.auditor_share': 'Audit Partner share',
    'admin.ledger.kind.distribution': 'Investor payout',
    'admin.ledger.kind.recovery': 'Recovery payout',
    'admin.ledger.kind.deposit': 'Wallet deposit',
    'admin.ledger.kind.withdrawal': 'Withdrawal',
    'admin.ledger.kind.secondary': 'Secondary trade',
    'admin.ledger.kind.secondary_fee': 'Secondary fee',
    'admin.ledger.kind.contra': 'Correction',
    'admin.today.commands': 'Quick commands',
    'admin.today.command.review_queue': 'Review queue',
    'admin.today.command.audit_desk': 'Audit desk',
    'admin.today.command.policies': 'Policies',
    'admin.today.kpi.capital_raised': 'Capital Issued',
    'admin.today.kpi.capital_raised_trend':
        'Paid-out commercial papers only, not funded raises awaiting payout',
    'admin.today.kpi.active_businesses': 'Active Businesses',
    'admin.today.kpi.active_businesses_trend': 'On the platform',
    'admin.today.kpi.verified_investors': 'Verified Investors',
    'admin.today.kpi.verified_investors_trend': 'KYC cleared',
    'admin.today.kpi.outstanding_notes': 'Open Commercial Papers',
    'admin.today.kpi.outstanding_notes_trend': 'Live · funding · repaying',
    'admin.today.kpi.treasury_position': 'Treasury Position',
    'admin.today.kpi.treasury_positive': 'Fees in, minus payouts',
    'admin.today.kpi.treasury_negative': 'Paid out more than collected',
    'admin.today.kpi.default_rate': 'Default Rate',
    'admin.today.kpi.default_rate_trend':
        '{failed} of {total} commercial papers',
    'admin.today.kpi.secondary_volume': 'Secondary Volume Today',
    'admin.today.kpi.secondary_volume_trend': 'Investor-to-investor',
    'admin.today.kpi.not_tracked': 'Not tracked yet',
    'admin.today.attention.applications_pending': 'Applications pending',
    'admin.today.attention.kyc_awaiting': 'KYC awaiting review',
    'admin.today.attention.notes_late': 'Commercial papers late on payment',
    'admin.today.attention.notes_default_risk':
        'Commercial papers at default risk',
    'admin.today.attention.frozen_accounts': 'Frozen accounts',
    'admin.today.par30_alert':
        'PAR30 is {percent}%, at or above the {threshold}% internal alert. Every console user is e-mailed once a day until it falls below. The sandbox target is below {target}%.',
    'admin.today.par30_open': 'Open arrears and defaults',
    'admin.today.attention.complaints_late': 'Complaints past a clock',
    'admin.today.breaks.title': 'Reconciliation breaks',
    'admin.today.breaks.caption':
        'Every break stays here, aged, until it is explained. Give it an owner or escalate it.',
    'admin.today.breaks.ledger': 'Open the ledger',
    'admin.today.breaks.empty_title': 'Ledger fully reconciled',
    'admin.today.breaks.empty_body': 'No open breaks.',
    'admin.today.breaks.untracked_title': 'Reconciliation not tracked yet',
    'admin.today.breaks.untracked_body':
        'Breaks appear here once statement reconciliation is connected.',
    'admin.today.breaks.age': 'Open {days} days',
    'admin.today.breaks.unassigned': 'Unassigned',
    'admin.today.breaks.owner': 'Owner: {name}',
    'admin.today.breaks.assign': 'Assign to me',
    'admin.today.breaks.escalate': 'Escalate',
    'admin.today.breaks.assign_title': 'Take ownership of {reference}',
    'admin.today.breaks.assign_body':
        "You become this break's owner until it is explained. Say how you will work it.",
    'admin.today.breaks.assign_cta': 'Take ownership',
    'admin.today.breaks.assign_placeholder':
        'e.g. Matching against the MoMo settlement file for 22 Sep.',
    'admin.today.breaks.escalate_title': 'Escalate {reference}',
    'admin.today.breaks.escalate_body':
        'The break moves to Finance leadership. Say what you found and why it needs them.',
    'admin.today.breaks.escalate_cta': 'Escalate',
    'admin.today.breaks.escalate_placeholder':
        'e.g. Provider statement disagrees with our dispatch record; needs the bank.',
    'admin.today.capital.title': 'Capital raised',
    'admin.today.capital.from': 'From',
    'admin.today.capital.to': 'To',
    'admin.today.capital.from_date': 'From date',
    'admin.today.capital.from_time': 'From time',
    'admin.today.capital.to_date': 'To date',
    'admin.today.capital.to_time': 'To time',
    'admin.today.capital.clear': 'Clear',
    'admin.trend.refused': 'Choose a To date on or after the From date.',
    'admin.today.capital.all_time': 'All time',
    'admin.today.capital.range': '{from} → {to}',
    'admin.today.capital.caption': '{range} · grouped by {grain}',
    'admin.today.capital.grain.year': 'year',
    'admin.today.capital.grain.month': 'month',
    'admin.today.capital.grain.day': 'day',
    'admin.today.capital.grain.hour': 'hour',
    'admin.today.health.title': 'Portfolio health',
    'admin.today.health.caption':
        '{count} issued commercial papers, by their newest monthly report',
    'admin.today.health.donut': '{pct}% of commercial papers healthy',
    'admin.today.health.healthy_caption': 'healthy',
    'admin.today.health.healthy': 'Healthy',
    'admin.today.health.watch': 'Watch',
    'admin.today.health.distressed': 'Distressed',
    'admin.today.health.untracked': 'Not tracked yet',
    'admin.today.activity.title': 'Live activity',
    'admin.today.activity.caption': 'Across the ecosystem',
    'admin.today.activity.empty': 'No money has moved yet.',
    'admin.today.activity.loading': 'Loading activity',
    'admin.today.activity.failed': 'Activity could not be loaded.',
    'admin.today.activity.retry': 'Try again',
    'admin.today.untracked': 'Not tracked in the console yet.',
    'admin.today.capital.empty': 'No capital raised in this window.',
    'admin.today.activity.see_all': 'See all activity in the ledger',
    'admin.today.lifecycle.title': 'Commercial paper lifecycle',
    'admin.today.lifecycle.caption':
        'Where every commercial paper sits right now',
    'admin.today.lifecycle.submitted': 'Submitted',
    'admin.today.lifecycle.live': 'Live',
    'admin.today.lifecycle.funded': 'Funded',
    'admin.today.lifecycle.repaying': 'Repaying',
    'admin.today.lifecycle.matured': 'Matured',
    'admin.today.lifecycle.failed': 'Failed',
    'admin.today.pending.title': 'Pending applications',
    'admin.today.pending.empty': 'No applications waiting.',
    'admin.today.pending.restricted':
        'You do not have access to pending applications.',
    'admin.today.pending.review': 'Review',
    'admin.today.pending.review_named': 'Review {name}',
    'admin.today.sectors.title': 'Sector exposure',
    'admin.today.sectors.about': 'About sector exposure',
    'admin.today.sectors.tip':
        'Capital in the open commercial papers by industry: live raises (committed so far), funded raises and commercial papers being repaid. Red means at least one commercial paper on watch or in distress.',
    'admin.today.sectors.notes': {
        one: '{count} commercial paper',
        other: '{count} commercial papers',
    },
    'admin.today.sectors.empty': 'No open commercial papers right now.',
    'admin.today.health.empty':
        'No commercial papers are being repaid right now.',
    'admin.today.treasury.title': 'Treasury snapshot',
    'admin.today.treasury.invested': 'Capital invested (primary)',
    'admin.today.treasury.disbursed': 'Disbursed to businesses',
    'admin.today.treasury.platform_net': 'Platform net position',
    'admin.today.treasury.paid_to_investors': 'Paid out to investors',
    'admin.today.collections.title': 'Collections',
    'admin.today.collections.caption': '{count} commercial papers in repayment',
    'admin.today.collections.outstanding': 'Outstanding',
    'admin.today.collections.next_due': 'Next installments due',
    'admin.today.collections.on_track': 'On track',
    'admin.today.collections.late': 'Late',
    'admin.today.collections.default_risk': 'At default risk',
    'admin.trail.by': 'by {actor}',
    'admin.trail.reason': 'Reason: {reason}',
    'admin.applications.policy_title': 'Underwriting rules in effect',
    'admin.applications.tabs': 'Application states',
    'admin.applications.tab.pending': 'Pending',
    'admin.applications.tab.under_review': 'Under Review',
    'admin.applications.tab.escalated': 'Escalated',
    'admin.applications.tab.approved': 'Approved',
    'admin.applications.tab.rejected': 'Rejected',
    'admin.applications.tab.closed': 'Closed',
    'admin.applications.table': 'Applications',
    'admin.applications.col.business': 'Business · Commercial paper',
    'admin.applications.col.sector': 'Sector',
    'admin.applications.col.requested': 'Requested',
    'admin.applications.col.capacity': 'Capacity used',
    'admin.applications.col.rating': 'Engine rating',
    'admin.applications.col.submitted': 'Submitted',
    'admin.applications.col.decision': 'Decision · Actions',
    'admin.applications.terms': '{term}mo · {rate}% flat',
    'admin.applications.capacity_used': 'Capacity used',
    'admin.applications.capacity_unavailable': 'Not available',
    'admin.applications.older': 'Older applications',
    'admin.decision.reason_code.CURRENT_RELEASE_REVIEW_REQUIRED':
        'Current release review required: a retained quote is not a current approval. Check the release gates below.',
    'admin.decision.reason_code.DSCR_BELOW_CUTOFF':
        'Coverage below 1.25: cash flow cannot carry the instalment.',
    'admin.decision.reason_code.RESTRICTION_ACTIVE':
        'An active credit restriction blocks new borrowing.',
    'admin.decision.reason_code.QUOTE_STALE':
        'Closed on its own: the figures its offer was based on changed, so the offer is no longer current.',
    'admin.decision.reason_code.AUTHORITY_CHANGED':
        'Closed on its own: the people who sign for the business changed after it was signed.',
    'admin.decision.reason_code.TERMS_CHANGED':
        "Closed on its own: Rozine's terms changed after it was signed.",
    'admin.decision.reason_code.ENGINE_GATE_FAILED':
        'Closed on its own: the offer no longer passes the published checks.',
    'admin.decision.reason_code.SIGNATURES_REQUIRED':
        'Closed on its own: its signatures no longer bind the offer.',
    'admin.applications.term_only': '{term}mo',
    'admin.applications.decision.approve': 'Auto-approve',
    'admin.applications.decision.reject': 'Flag: reject',
    'admin.applications.decision.audit': 'Route to audit',
    'admin.applications.decision.review': 'Needs review',
    'admin.applications.review': 'Review',
    'admin.applications.review_named': 'Review {name}',
    'admin.applications.approve': 'Approve',
    'admin.applications.approve_named': 'Approve {name}',
    'admin.applications.empty': 'No applications in this queue.',
    'admin.applications.state.submitted': 'Pending',
    'admin.applications.state.under_review': 'Under review',
    'admin.applications.state.info_requested': 'Info requested',
    'admin.applications.state.escalated': 'Escalated',
    'admin.applications.state.approved': 'Approved',
    'admin.applications.state.rejected': 'Rejected',
    'admin.applications.state.closed': 'Closed',
    'admin.review.label': 'Underwriting review, {business}',
    'admin.review.eyebrow': 'Underwriting review',
    'admin.review.recommend.approve': 'Recommend: Approve',
    'admin.review.recommend.reject': 'Recommend: Reject',
    'admin.review.recommend.audit': 'Recommend: Route to audit',
    'admin.review.recommend.review': 'Recommend: Manual review',
    'admin.review.audit.missing_title': 'Listing audit missing',
    'admin.review.audit.missing_body':
        "Approval is blocked until an Audit Partner seals this business's listing audit. Request it from the business, or escalate.",
    'admin.review.audit.pending_title': 'Listing audit in progress',
    'admin.review.audit.pending_body':
        'Approval unlocks when the Audit Partner seals the audit. Nothing can be listed before then.',
    'admin.review.requested': 'Requested',
    'admin.review.rating': 'Rozine internal score',
    'admin.review.rating_score': '· {score} / 5',
    'admin.review.term': 'Term',
    'admin.review.term_months': '{count} months',
    'admin.review.yield': 'Business rate',
    'admin.review.yield_value': '{rate}% flat',
    'admin.review.split.title': 'How the rate splits',
    'admin.review.split.interest': 'Interest the business pays',
    'admin.review.split.investor_return': 'Investor return',
    'admin.review.split.spread': 'Rozine’s spread',
    'admin.review.split.platform_fee': 'Platform fee',
    'admin.review.split.payout': 'Business receives',
    'admin.review.split.rate_value': '{amount} ({rate}% flat)',
    'admin.review.split.spread_value': '{amount} ({points} points)',
    'admin.review.capacity_title': 'Capacity used by this raise',
    'admin.review.capacity_approved': 'Approved capacity {amount}',
    'admin.review.capacity_other': '{amount} other loans',
    'admin.review.capacity_existing':
        '{count} active commercial papers · {amount} out',
    'admin.review.factors_title': 'Rating breakdown',
    'admin.review.factors_caption': 'From the underwriting engine · read-only',
    'admin.review.factor.repayment_history': 'Repayment history',
    'admin.review.factor.revenue_consistency': 'Revenue consistency',
    'admin.review.factor.statement_record': 'Statement record',
    'admin.review.factor.capacity_headroom': 'Capacity headroom',
    'admin.review.factor.sector_risk': 'Sector risk',
    'admin.review.use_of_funds': 'Use of funds',
    'admin.review.submitted': 'Submitted {date}',
    'admin.review.reviewer': 'Reviewer: {name}',
    'admin.review.unassigned': 'Unassigned',
    'admin.review.business_profile': 'View full business profile →',
    'admin.review.trail': 'Decision trail',
    'admin.review.trail_empty': 'No decisions recorded yet.',
    'admin.review.approve': 'Approve & create commercial paper',
    'admin.review.reject': 'Reject',
    'admin.review.take': 'Take for review',
    'admin.review.info': 'Request info',
    'admin.review.escalate': 'Escalate',
    'admin.review.stage.approve.title': 'Approve & create commercial paper',
    'admin.review.stage.approve.body':
        'This creates a live {amount} commercial paper at {rate}% flat over {term} months and publishes it to investors. The business will be notified.',
    'admin.review.stage.approve.cta': 'Confirm approval',
    'admin.review.stage.approve.placeholder':
        'e.g. Evidence complete; DSCR and capacity within policy.',
    'admin.review.stage.reject.title': 'Reject application',
    'admin.review.stage.reject.body':
        'The business will be notified. Add a clear reason so they understand and can re-apply.',
    'admin.review.stage.reject.cta': 'Confirm rejection',
    'admin.review.stage.reject.placeholder':
        'e.g. Requested amount exceeds approved capacity; reduce and re-submit.',
    'admin.review.stage.info.title': 'Request more information',
    'admin.review.stage.info.body':
        'Tell the business exactly what to provide. They’ll get a notification with your request.',
    'admin.review.stage.info.cta': 'Send request',
    'admin.review.stage.info.placeholder':
        'e.g. Upload the last 6 months of bank and mobile-money statements.',
    'admin.review.stage.escalate.title': 'Escalate to Credit Committee',
    'admin.review.stage.escalate.body':
        'This moves the application to senior review. Add context for the committee.',
    'admin.review.stage.escalate.cta': 'Escalate',
    'admin.review.stage.escalate.placeholder':
        'e.g. Borderline evidence but strong repayment history — needs a committee view.',
    'admin.review.stage.take.title': 'Take for review',
    'admin.review.stage.take.body':
        'The application moves to Under review with you as its reviewer.',
    'admin.review.stage.take.cta': 'Take for review',
    'admin.review.stage.take.placeholder':
        "e.g. Picking this up for today's credit session.",
    'admin.maker_checker.by': '{actor} · {at}',
    'admin.disbursements.policy_title': 'Release rules in effect',
    'admin.disbursements.title': 'Disbursements',
    'admin.disbursements.table': 'Disbursements',
    'admin.disbursements.col.reference': 'Payout ref',
    'admin.disbursements.col.note': 'Commercial paper',
    'admin.disbursements.col.recipient': 'Recipient',
    'admin.disbursements.col.amount': 'Amount',
    'admin.disbursements.net': '{amount} to the business',
    'admin.disbursements.col.due': 'Due',
    'admin.disbursements.col.actions': 'State · Actions',
    'admin.disbursements.state.ready': 'Waiting for automatic payment',
    'admin.disbursements.state.awaiting_second_approver':
        'Awaiting second approver',
    'admin.disbursements.state.on_hold': 'On hold',
    'admin.disbursements.state.dispatched': 'Sent to provider',
    'admin.disbursements.state.paid': 'Paid',
    'admin.disbursements.state.failed': 'Payout failed',
    'admin.disbursements.action.release': 'Release',
    'admin.disbursements.action.check': 'Check',
    'admin.disbursements.action.open': 'Open',
    'admin.disbursements.action.inspect': 'Inspect',
    'admin.disbursements.open_named': 'Open {reference}',
    'admin.disbursements.today': 'Today',
    'admin.disbursements.tomorrow': 'Tomorrow',
    'admin.disbursements.in_days': 'In {count} days',
    'admin.disbursements.overdue': 'Overdue {count}d',
    'admin.disbursements.empty_title': 'All disbursements released',
    'admin.disbursements.empty_body': 'No payouts owed right now.',
    'admin.disbursements.drawer_label': 'Disbursement {reference}',
    'admin.disbursements.amount': 'Amount',
    'admin.disbursements.platform_fee':
        'Platform fee {fee}, of which {share} to the Audit Partner. The Business receives {payout}.',
    'admin.disbursements.destination': 'Destination',
    'admin.disbursements.due': 'Due',
    'admin.disbursements.rule_dual':
        'At or above {threshold}, a release needs two different people: one authorizes, another approves. Nobody approves their own release.',
    'admin.disbursements.rule_single':
        'Below {threshold}, one authorized approver releases this payout.',
    'admin.disbursements.failure_title': 'Payout failed',
    'admin.disbursements.failure_code': 'Code',
    'admin.disbursements.failure_provider': 'Provider reference',
    'admin.disbursements.failure_at': 'Failed at',
    'admin.disbursements.failure_attempts': 'Attempts',
    'admin.disbursements.failure_inspect':
        'Inspect before retrying: confirm with the provider that no money left, so the same payout is never sent twice.',
    'admin.disbursements.trail': 'Release trail',
    'admin.disbursements.trail_empty': 'Nothing recorded yet.',
    'admin.disbursements.command.hold': 'Hold',
    'admin.disbursements.command.retry': 'Retry payout',
    'admin.disbursements.stage.hold.title': 'Put this release on hold',
    'admin.disbursements.stage.hold.body':
        'Nothing is paid while it is held. Say why, so the next person knows what to clear.',
    'admin.disbursements.stage.hold.cta': 'Hold release',
    'admin.disbursements.stage.hold.placeholder':
        'e.g. Waiting for the business to confirm its new MoMo number.',
    'admin.disbursements.stage.retry.title': 'Retry this payout',
    'admin.disbursements.stage.retry.body':
        'Only retry once the provider confirms the failed attempt moved no money. {amount} will be sent to {business} again.',
    'admin.disbursements.stage.retry.cta': 'Retry payout',
    'admin.disbursements.stage.retry.placeholder':
        'e.g. MTN confirmed reference MM-88213 reversed in full; destination re-verified.',
    'admin.parties.policy_title': 'Business eligibility rules',
    'admin.parties.filter': 'Filter by status',
    'admin.audit_reports.title': 'Audit report tracker',
    'admin.audit_reports.caption':
        'Every audit with the state of its report. Monthly audits are verified on site by the 7th; the business then has 24 hours to dispute.',
    'admin.audit_reports.field.title': 'Field Flash Audit operations',
    'admin.audit_reports.field.caption':
        'Each field audit shows its CPA and licence, report state and weighted variance, with the retained seal digest and report PDF when available.',
    'admin.audit_reports.field.table': 'Field Flash Audits',
    'admin.audit_reports.field.empty': 'No ISRS 4400 engagements recorded yet.',
    'admin.audit_reports.feed.title': 'Recently audited & published',
    'admin.audit_reports.feed.audited':
        '✓ Audited on site by {auditor} · {licence}',
    'admin.audit_reports.feed.empty': 'No monthly reports audited yet.',
    'admin.audit_reports.filter': 'Audit report views',
    'admin.audit_reports.table': 'Audit reports',
    'admin.audit_reports.empty_title': 'Nothing in this view.',
    'admin.audit_reports.empty_body':
        'Audits appear here once an Audit Partner accepts them.',
    'admin.audit_reports.monthly': 'Monthly audit',
    'admin.audit_reports.flash': 'Flash Audit',
    'admin.audit_reports.due': 'Due {date}',
    'admin.audit_reports.sealed_on': 'Sealed {date}',
    'admin.audit_reports.period_flash': 'On demand',
    'admin.audit_reports.cosign_by': 'Dispute window ends {date}',
    'admin.audit_reports.remind': 'Remind',
    'admin.audit_reports.remind_auditor':
        'Remind the Audit Partner about {business}',
    'admin.audit_reports.remind_business':
        'Remind {business} to review the report',
    'admin.audit_reports.reminded': 'Reminded {date}',
    'admin.audit_reports.act': 'Review and act',
    'admin.audit_reports.act_named': 'Review and act on {business}',
    'admin.audit_reports.pdf': 'Generate PDF',
    'admin.audit_reports.pdf_named':
        'Download the sealed report for {business} (PDF)',
    'admin.audit_reports.stats.published': 'Audited & published',
    'admin.audit_reports.stats.awaiting_cosign': 'In dispute window',
    'admin.audit_reports.stats.overdue': 'Overdue reports',
    'admin.audit_reports.stats.on_time': 'On-time audit rate',
    'admin.audit_reports.chip.all': 'All',
    'admin.audit_reports.chip.owed': 'Owed by a partner',
    'admin.audit_reports.chip.awaiting_cosign': 'In dispute window',
    'admin.audit_reports.chip.published': 'Published',
    'admin.audit_reports.chip.disputed': 'In dispute',
    'admin.audit_reports.col.business': 'Business',
    'admin.audit_reports.col.period': 'Period',
    'admin.audit_reports.col.partner': 'Audit Partner',
    'admin.audit_reports.col.status': 'Status',
    'admin.audit_reports.col.variance': 'Variance',
    'admin.audit_reports.col.action': 'Action',
    'admin.audit_reports.status.not_started': 'Audit not opened',
    'admin.audit_reports.status.in_progress': 'In progress',
    'admin.audit_reports.status.overdue': 'Overdue',
    'admin.audit_reports.status.returned': 'Returned',
    'admin.audit_reports.status.sealed': 'Sealed',
    'admin.audit_reports.status.awaiting_cosign': 'In dispute window',
    'admin.audit_reports.status.published': 'Published',
    'admin.audit_reports.status.disputed': 'Disputed',
    'admin.audit_reports.status.escalated': 'Escalated',
    'admin.audit_reports.status.amended': 'Amended',
    'admin.audit_reports.status.withdrawn': 'Withdrawn',
    'admin.parties.coverage_link': 'Partner coverage',
    'admin.parties.registry.title': 'CPA registry',
    'admin.parties.registry.caption':
        'Every licensed CPA, with their licence, standing and active audits. Open a row for the full profile.',
    'admin.parties.queue.requests.title': 'Partner change requests',
    'admin.parties.queue.requests.caption':
        'Licence renewals waiting for review. The partner sees theirs as pending until you decide.',
    'admin.parties.queue.requests.empty':
        'No partner requests waiting. Licence renewals from the Auditor app land here.',
    'admin.parties.queue.requests.chip': 'RENEWAL',
    'admin.parties.queue.desk.title': 'ICPAR verification desk',
    'admin.parties.queue.desk.caption':
        'Confirm the licence on the ICPAR register, then approve so the partner can take audits.',
    'admin.parties.queue.desk.empty':
        'No auditor applications awaiting verification.',
    'admin.parties.queue.desk.chip': 'PENDING VERIFICATION',
    'admin.parties.queue.approve': 'Approve',
    'admin.parties.queue.reject': 'Reject',
    'admin.parties.queue.review': 'Review',
    'admin.parties.queue.field.licence': 'Licence',
    'admin.parties.queue.field.expires_on': 'Licence expires',
    'admin.parties.queue.field.submitted_at': 'Submitted',
    'admin.parties.chip.all': 'All',
    'admin.parties.chip.healthy': 'Healthy',
    'admin.parties.chip.watch': 'Watch',
    'admin.parties.chip.distressed': 'Distressed',
    'admin.parties.chip.frozen': 'Frozen',
    'admin.parties.chip.verified': 'Verified',
    'admin.parties.chip.pending': 'Pending',
    'admin.parties.chip.kyc_overdue': 'KYC overdue',
    'admin.parties.chip.restricted': 'Restricted',
    'admin.parties.chip.active': 'Active',
    'admin.parties.chip.licence_expired': 'Licence expired',
    'admin.parties.chip.suspended': 'Suspended',
    'admin.parties.select.sector': 'Sector',
    'admin.parties.select.country': 'Country',
    'admin.parties.select.sort': 'Sort',
    'admin.parties.stats.total_businesses': 'Total Businesses',
    'admin.parties.stats.avg_rating': 'Avg rating',
    'admin.parties.stats.active_notes': 'Active Commercial Papers',
    'admin.parties.stats.capital_raised': 'Capital Funded',
    'admin.parties.stats.total_investors': 'Total Investors',
    'admin.parties.stats.kyc_verified': 'KYC Verified',
    'admin.parties.stats.awaiting_kyc': 'Awaiting KYC',
    'admin.parties.stats.total_aum': 'Total AUM',
    'admin.parties.stats.active_audits': 'Active audits',
    'admin.parties.stats.active_partners': 'Active partners',
    'admin.parties.stats.pending_partners': 'Pending ICPAR',
    'admin.parties.stats.licences_expiring': 'Licences expiring ≤30d',
    'admin.parties.stats.operators': 'Operators',
    'admin.parties.stats.approvers': 'Approvers',
    'admin.parties.stats.frozen_accounts': 'Frozen',
    'admin.parties.count.business': '{count} businesses',
    'admin.parties.count.investor': '{count} investors',
    'admin.parties.count.auditor': '{count} Audit Partners',
    'admin.parties.count.staff': '{count} operators',
    'admin.parties.showing.business':
        'Showing first {shown} of {total} businesses',
    'admin.parties.showing.investor':
        'Showing first {shown} of {total} investors',
    'admin.parties.showing.auditor':
        'Showing first {shown} of {total} Audit Partners',
    'admin.parties.showing.staff': 'Showing first {shown} of {total} operators',
    'admin.parties.table.business': 'Businesses',
    'admin.parties.table.investor': 'Investors',
    'admin.parties.table.auditor': 'Audit Partners',
    'admin.parties.table.staff': 'Operators',
    'admin.parties.empty.business': 'No businesses match these filters.',
    'admin.parties.empty.investor': 'No investors match these filters.',
    'admin.parties.empty.auditor': 'No Audit Partners match these filters.',
    'admin.parties.empty.staff': 'No operators match these filters.',
    'admin.parties.col.business': 'Business',
    'admin.parties.col.rating': 'Rating',
    'admin.parties.name_pending': 'Name pending',
    'admin.parties.col.active_notes': 'Active commercial papers',
    'admin.parties.col.investors': 'Original funders',
    'admin.parties.col.raised': 'Funded',
    'admin.parties.col.capacity': 'Capacity used',
    'admin.parties.col.status': 'Status',
    'admin.parties.col.investor': 'Investor',
    'admin.parties.col.kyc': 'KYC',
    'admin.parties.col.portfolio': 'Invested + committed',
    'admin.parties.col.wallet': 'Wallet',
    'admin.parties.col.holdings': 'Holdings',
    'admin.parties.col.businesses': 'Businesses',
    'admin.parties.col.partner': 'Partner',
    'admin.parties.col.district': 'District',
    'admin.parties.col.engagements': 'Engagements',
    'admin.parties.col.on_time': 'On-time',
    'admin.parties.col.share_mtd': 'Share MTD',
    'admin.parties.col.operator': 'Operator',
    'admin.parties.col.role': 'Role',
    'admin.parties.badge.frozen': 'Frozen',
    'admin.parties.badge.red_flag': 'Audit red flag',
    'admin.parties.badge.kyc_overdue': 'KYC overdue',
    'admin.parties.badge.restricted': 'Restricted',
    'admin.parties.health.healthy': 'Healthy',
    'admin.parties.health.watch': 'Watch',
    'admin.parties.health.distressed': 'Distressed',
    'admin.parties.health.active': 'Active',
    'admin.parties.health.kyc_pending': 'KYC pending',
    'admin.parties.health.licence_pending': 'Licence pending',
    'admin.parties.health.frozen': 'Frozen',
    'admin.parties.health.not_tracked': 'Not tracked',
    'admin.parties.health.kyb_pending': 'Verifying business',
    'admin.parties.health.not_applied': 'Not applied yet',
    'admin.parties.health.applying': 'Application in progress',
    'admin.parties.health.applied': 'Application submitted',
    'admin.parties.health.auditing': 'Audit in progress',
    'admin.parties.health.listed': 'Listed',
    'admin.parties.kyc.verified': 'Verified',
    'admin.parties.kyc.pending': 'Pending',
    'admin.parties.kyc.overdue': 'Overdue',
    'admin.parties.kyc.rejected': 'Sent back',
    'admin.parties.status.frozen': 'Frozen',
    'admin.parties.status.suspended': 'Suspended',
    'admin.parties.status.restricted': 'Restricted',
    'admin.parties.status.verified': 'Verified',
    'admin.parties.status.pending': 'Pending',
    'admin.parties.status.active': 'Active',
    'admin.parties.standing.active': 'Active',
    'admin.parties.standing.pending': 'Pending verification',
    'admin.parties.standing.licence_expired': 'Licence expired',
    'admin.parties.standing.suspended': 'Suspended',
    'admin.matrix.title': 'Role permissions',
    'admin.matrix.info':
        'What each tier may do. Lower tiers are blocked from destructive actions, not just hidden from them.',
    'admin.matrix.col.capability': 'Capability',
    'admin.matrix.col.detail': 'What it allows',
    'admin.matrix.granted': 'Allowed',
    'admin.matrix.withheld': 'Not allowed',
    'admin.permission.admin.open': 'Open the console',
    'admin.permission_detail.admin.open':
        'Sign in to the staff console, its dashboard and Staff & Roles.',
    'admin.permission.businesses.view': 'View businesses',
    'admin.permission_detail.businesses.view':
        'Read the business directory and each business 360.',
    'admin.permission.businesses.verify': 'Verify businesses',
    'admin.permission_detail.businesses.verify':
        'Decide business verification, with a recorded reason.',
    'admin.permission.investors.verify': 'KYC decisions',
    'admin.permission_detail.investors.verify':
        'Verify or reject investor identity documents, and read Activity & Audit.',
    'admin.permission.applications.review': 'Approvals',
    'admin.permission_detail.applications.review':
        'Approve applications: release them for listing once every check passes.',
    'admin.permission.audit.partners.verify': 'Verify Audit Partners',
    'admin.permission_detail.audit.partners.verify':
        'Approve CPA firms and read partner coverage.',
    'admin.permission.audit.assignments.manage': 'Assign audits',
    'admin.permission_detail.audit.assignments.manage':
        'Dispatch and reassign audits to Audit Partners.',
    'admin.permission.audit.reports.view': 'Read audit reports',
    'admin.permission_detail.audit.reports.view':
        'Open sealed audit reports and their evidence.',
    'admin.permission.consent.documents.record': 'Record legal documents',
    'admin.permission_detail.consent.documents.record':
        'Record new versions of the Terms and the Privacy Note.',
    'admin.permission.ledger.view': 'View the ledger',
    'admin.permission_detail.ledger.view': 'Read ledger entries and balances.',
    'admin.permission.disbursements.view': 'View disbursements',
    'admin.permission_detail.disbursements.view':
        'See the disbursement queue and each release.',
    'admin.permission.disbursements.hold': 'Hold disbursements',
    'admin.permission_detail.disbursements.hold':
        'Hold a disbursement before it is released.',
    'admin.permission.disbursements.requery': 'Requery disbursements',
    'admin.permission_detail.disbursements.requery':
        "Ask the payment provider for a disbursement's current state.",
    'admin.permission.staging.mail.testers.manage': 'Manage mail testers',
    'admin.permission_detail.staging.mail.testers.manage':
        'Choose who receives email on staging.',
    'admin.permission.staff.manage': 'Manage operators',
    'admin.permission_detail.staff.manage':
        "Add an operator, or suspend or reactivate another operator's access, with a reason.",
    'admin.permission.platform.pause':
        'Pause raises, sign-ups, withdrawals or a business',
    'admin.permission_detail.platform.pause':
        'Pause new raises, new sign-ups, withdrawals or one business on App Control, with a written reason.',
    'admin.permission.legal.texts.edit': 'Edit legal texts',
    'admin.permission_detail.legal.texts.edit':
        'Read and edit the Terms, Privacy Notice, Disclaimers and Audit Partner terms on App Control. Each save is a new version; publishing is a separate step.',
    'admin.pauses.title': 'Pause switches',
    'admin.pauses.explain':
        'Pause one part of Rozine without halting everything. A pause only stops new work: a paused raise keeps its commitments and its 30-day clock, and withdrawals already requested are still paid. Each pause and resume is recorded with your name and reason.',
    'admin.pauses.switch.new_raises': 'New raises',
    'admin.pauses.switch.sign_ups': 'New sign-ups',
    'admin.pauses.switch.withdrawals': 'Withdrawals',
    'admin.pauses.switch.business': 'One business',
    'admin.pauses.effect.new_raises':
        'No business can publish a new raise, and raises waiting in line don’t open. Open raises carry on.',
    'admin.pauses.effect.sign_ups':
        'Nobody new can create an account. People who already have one keep using Rozine.',
    'admin.pauses.effect.withdrawals':
        'No investor or business can request a new withdrawal. Withdrawals already requested are still paid.',
    'admin.pauses.effect.business':
        'This business can’t publish or open a new raise, and nobody can make a new investment in its open raise. Commitments already made and the raise’s 30-day clock are kept.',
    'admin.pauses.state.running': 'Running',
    'admin.pauses.state.paused': 'Paused',
    'admin.pauses.paused_by': 'Paused by {name} on {date}: {reason}',
    'admin.pauses.pause': 'Pause',
    'admin.pauses.resume': 'Resume',
    'admin.pauses.pause_label': 'Pause {scope}',
    'admin.pauses.resume_label': 'Resume {scope}',
    'admin.pauses.business.choose': 'Pause one business',
    'admin.pauses.business.placeholder': 'Choose a business',
    'admin.pauses.business.pause': 'Pause business',
    'admin.pauses.businesses.title': 'Paused businesses',
    'admin.pauses.businesses.table': 'Paused businesses',
    'admin.pauses.businesses.empty': 'No business is paused.',
    'admin.pauses.history.title': 'Recently resumed',
    'admin.pauses.history.table': 'Recently resumed pauses',
    'admin.pauses.history.empty': 'Nothing has been resumed yet.',
    'admin.pauses.col.business': 'Business',
    'admin.pauses.col.scope': 'Switch or business',
    'admin.pauses.col.reason': 'Reason',
    'admin.pauses.col.resume_reason': 'Why it resumed',
    'admin.pauses.col.paused_at': 'Paused on',
    'admin.pauses.col.resumed_at': 'Resumed',
    'admin.pauses.col.actions': 'Actions',
    'admin.pauses.stage.pause.title': 'Pause {scope}?',
    'admin.pauses.stage.pause.cta': 'Pause',
    'admin.pauses.stage.resume.title': 'Resume {scope}?',
    'admin.pauses.stage.resume.body':
        'Everything this pause stopped works again straight away.',
    'admin.pauses.stage.resume.cta': 'Resume',
    'admin.pauses.stage.placeholder': 'Why? This is recorded with your name.',
    'admin.features.title': 'Sandbox feature switches',
    'admin.features.explain':
        'The CMA held these features back from the first sandbox test. Each starts off. Turn one on only once the CMA allows it. Every change needs a reason, recorded with your name, and turning a feature off only stops new work.',
    'admin.features.name.platform_fee': 'Platform fee',
    'admin.features.name.resale_market': 'Resale market',
    'admin.features.name.automatic_investing':
        'Automatic investing and Auto-Deploy',
    'admin.features.name.concurrent_raises':
        'More than one open raise at a time',
    'admin.features.name.final_month_raise':
        "Next raise in a commercial paper's final month",
    'admin.features.on.platform_fee':
        'A raise disburses with the 2% platform fee, 40% of it to the Audit Partner.',
    'admin.features.off.platform_fee':
        'A raise disburses with no platform fee: the business receives the whole amount raised, and withdrawals and repayments carry no Rozine fee.',
    'admin.features.on.resale_market':
        'Investors can list and buy commercial papers on the resale market.',
    'admin.features.off.resale_market':
        "No resale listings or purchases, including on staging's money simulation.",
    'admin.features.on.automatic_investing':
        'The automatic-investing engine places money and sends budget reminders, and new raises wait for it before opening to everyone.',
    'admin.features.off.automatic_investing':
        'The engine and its reminders stop, and new raises open straight to every investor.',
    'admin.features.on.concurrent_raises':
        'Any number of raises can be open on Rozine at the same time.',
    'admin.features.off.concurrent_raises':
        "A raise can't be published while another raise on Rozine is still taking investments.",
    'admin.features.on.final_month_raise':
        'A business that repaid on time can start its next raise in the final month of its commercial paper.',
    'admin.features.off.final_month_raise':
        'A business waits until its previous commercial paper is repaid in full before starting a new raise.',
    'admin.features.state.on': 'On',
    'admin.features.state.off': 'Off',
    'admin.features.changed_by': 'Switched by {name} on {date}: {reason}',
    'admin.features.turn_on': 'Turn on',
    'admin.features.turn_off': 'Turn off',
    'admin.features.turn_on_label': 'Turn on {name}',
    'admin.features.turn_off_label': 'Turn off {name}',
    'admin.features.stage.on.title': 'Turn on {name}?',
    'admin.features.stage.off.title': 'Turn off {name}?',
    'admin.features.history.title': 'Recent switch changes',
    'admin.features.history.table': 'Recent feature switch changes',
    'admin.features.history.empty':
        'No switch has been changed yet. Every feature is off.',
    'admin.features.col.feature': 'Feature',
    'admin.features.col.change': 'Set to',
    'admin.features.col.changed_at': 'Changed',
    'admin.legal.title': 'Legal texts',
    'admin.legal.explain':
        'Read each legal text in full here. A Super-admin can edit a text: every save is a new version, kept with its author and note. Nothing changes for users until the set is published, with your name and reason recorded. This works the same on staging and production.',
    'admin.legal.name.consent':
        'Terms, Privacy Notice and raise risk disclosures',
    'admin.legal.name.auditor_terms': 'Audit Partner engagement terms',
    'admin.legal.kind.terms': 'Terms',
    'admin.legal.kind.privacy': 'Privacy Notice',
    'admin.legal.kind.disclosures': 'Raise risk disclosures',
    'admin.legal.kind.engagement_terms': 'Engagement terms',
    'admin.legal.state.pending': 'Ready to publish',
    'admin.legal.state.live': 'Up to date',
    'admin.legal.in_release': 'Newest: {versions}',
    'admin.legal.live': 'Live now: {versions}',
    'admin.legal.live_none': 'Live now: nothing published yet',
    'admin.legal.publish': 'Publish',
    'admin.legal.publish_label': 'Publish {name}',
    'admin.legal.stage.title': 'Publish {name}?',
    'admin.legal.stage.body.consent':
        'Every user is asked to read and accept these versions before they continue: {versions}.',
    'admin.legal.stage.body.auditor_terms':
        'Every Audit Partner is asked to accept these terms before their next job: {versions}.',
    'admin.legal.stage.placeholder': 'Why now, and who approved the wording',
    'admin.legal.doc.version': 'Version {version}',
    'admin.legal.doc.unpublished': 'Saved, not published yet',
    'admin.legal.read': 'Read',
    'admin.legal.read_label': 'Read {title}',
    'admin.legal.edit': 'Edit',
    'admin.legal.edit_label': 'Edit {title}',
    'admin.legal.versions': 'Versions ({count})',
    'admin.legal.versions_label': 'Versions of {title}',
    'admin.legal.close': 'Close',
    'admin.legal.editor.label': 'Wording of {title} (Markdown)',
    'admin.legal.editor.hint':
        'Keep the Version line under the title: saving fills in the new version name. Use ## for headings and - for lists.',
    'admin.legal.editor.save': 'Save as new version',
    'admin.legal.editor.cancel': 'Cancel',
    'admin.legal.save.title': 'Save {title} as a new version?',
    'admin.legal.save.body':
        'Every earlier version is kept. Nothing changes for users until you publish the set.',
    'admin.legal.save.placeholder': 'What changed, and why',
    'admin.legal.history.empty':
        'No edits yet. The text is the version this release ships.',
    'admin.legal.history.entry': '{version} · {by} · {at}',
    'admin.legal.history.published': 'Published {at}',
    'admin.legal.history.draft': 'Not published',
    'admin.legal.history.show': 'Show text',
    'admin.legal.history.hide': 'Hide text',
    'admin.permission.accounts.freeze': 'Freeze / suspend',
    'admin.permission_detail.accounts.freeze':
        'Pause an account’s access to either app.',
    'admin.permission.partners.pay.hold': 'Hold Audit Partner pay',
    'admin.permission_detail.partners.pay.hold':
        'Put an Audit Partner’s pay on hold with a reason, and release it.',
    'admin.permission.accounts.recover': 'Recover accounts',
    'admin.permission_detail.accounts.recover':
        'Reset a locked-out person’s two-factor sign-in or change their sign-in email, with a reason.',
    'admin.permission.activity.view': 'Read the activity trail',
    'admin.permission_detail.activity.view':
        'See and export every staff and system action on Activity & Audit.',
    'admin.permission.messaging.broadcast': 'Send broadcasts',
    'admin.permission_detail.messaging.broadcast':
        'Send an in-app and email message to a chosen audience, with a reason.',
    'admin.permission.capacity.adjust': 'Adjust capacity',
    'admin.permission_detail.capacity.adjust':
        'Change how much a business may raise.',
    'admin.permission.records.edit': 'Edit entities',
    'admin.permission_detail.records.edit':
        'Change stored details on any record.',
    'admin.permission.ledger.correct': 'Reversals',
    'admin.permission_detail.ledger.correct':
        'Correct a settled entry with a new linked entry and a reason.',
    'admin.permission.policies.change': 'Policies',
    'admin.permission_detail.policies.change':
        'Propose a new value for a policy the founders approve.',
    'admin.permission.policies.approve': 'Approve policy changes',
    'admin.permission_detail.policies.approve':
        'Approve or refuse a proposed policy change. It takes effect once both founders approve.',
    'admin.permission.records.delete': 'Delete',
    'admin.permission_detail.records.delete':
        'Remove a record from the platform permanently.',
    'admin.matrix.withheld.not_built': 'No role yet: not built',
    'admin.matrix.withheld.by_rule':
        'No role, by rule: ledger and audit entries are never deleted',
    'admin.action_log.title': 'Admin action log',
    'admin.staff.approvals.title': 'Awaiting super-admin approval',
    'admin.staff.approvals.body':
        'Super-admin access stays unchanged until a different, currently authorized super-admin approves. The requester and recipient cannot approve.',
    'admin.staff.approvals.grant': '{requester} requested super-admin access.',
    'admin.staff.approvals.reactivate':
        '{requester} requested super-admin reactivation.',
    'admin.staff.approvals.form': 'Approve access for {recipient}',
    'admin.staff.approvals.submit': 'Approve super-admin access',
    'admin.staff.approvals.waiting':
        'Waiting for a different super-admin to approve.',
    'admin.staff.invite.open': '+ Invite operator',
    'admin.staff.invite.title': 'Invite an operator',
    'admin.staff.invite.body':
        'Give an existing account console access with one role. The operator signs up with their own dedicated account and turns on two-factor sign-in first. The change is logged with your name and reason.',
    'admin.staff.invite.email': 'Account email',
    'admin.staff.invite.role': 'Role',
    'admin.staff.invite.cancel': 'Cancel',
    'admin.staff.invite.submit': 'Give access',
    'admin.businesses.onboard.open': '+ Onboard a business',
    'admin.businesses.onboard.title': 'Onboard a business',
    'admin.businesses.onboard.body':
        'Record a company from its RDB code, or a sole trader, with its official representative. The representative must already have a Rozine account with a verified identity. They get every role and permission on the first mandate. The change is logged with your name and reason.',
    'admin.businesses.onboard.prefilled':
        'Filled from an access request. Check each field and add the rest before you onboard.',
    'admin.businesses.onboard.request_closed':
        'That access request is already handled or no longer open, so nothing was filled in.',
    'admin.businesses.onboard.field.kind': 'Type of business',
    'admin.businesses.onboard.kind.organization': 'Company',
    'admin.businesses.onboard.kind.person': 'Sole trader',
    'admin.businesses.onboard.field.rdb_code': 'RDB company code',
    'admin.businesses.onboard.field.name': 'Business name',
    'admin.businesses.onboard.field.industry': 'Sector',
    'admin.businesses.onboard.field.district': 'District',
    'admin.businesses.onboard.field.established_year':
        'Year established (optional)',
    'admin.businesses.onboard.field.representative_email':
        "Representative's account email",
    'admin.businesses.onboard.field.evidence_reference': 'Evidence checked',
    'admin.businesses.onboard.placeholder.rdb_code': '9 digits',
    'admin.businesses.onboard.placeholder.name': 'As on the RDB certificate',
    'admin.businesses.onboard.placeholder.industry': 'Choose a sector',
    'admin.businesses.onboard.placeholder.district': 'Choose a district',
    'admin.businesses.onboard.placeholder.established_year': 'e.g. 2019',
    'admin.businesses.onboard.placeholder.representative_email':
        'name@example.com',
    'admin.businesses.onboard.placeholder.evidence_reference':
        'e.g. RDB certificate and ID checked',
    'admin.businesses.onboard.attest':
        'The representative named here is everyone with authority over this business today.',
    'admin.businesses.onboard.hint.rdb_code':
        'Enter the 9-digit RDB company code.',
    'admin.businesses.onboard.hint.established_year':
        'Enter a year from 1900 to {year}.',
    'admin.businesses.onboard.hint.attest':
        'Tick this box to confirm before you onboard the business.',
    'admin.businesses.onboard.submit': 'Onboard business',
    'admin.businesses.onboarded.title': 'Business onboarded',
    'admin.businesses.onboarded.ready':
        '{name} can open it in the Business app now.',
    'admin.businesses.onboarded.access_needed':
        '{name} needs Business access from an identity operator before they can open it in the Business app.',
    'admin.staff.signed_in_as': 'Signed in as',
    'admin.staff.access_full': 'Full access',
    'admin.staff.access_count': '{granted} of {total} capabilities',
    'admin.action_log.info':
        'The latest changes to staff access, newest first: who made each one, whose access it changed and why.',
    'admin.action_log.empty': 'No admin actions logged yet.',
    'admin.action_log.col.action': 'Action',
    'admin.action_log.col.by': 'By',
    'admin.action_log.col.target': 'Target',
    'admin.action_log.col.reason': 'Reason',
    'admin.action_log.col.when': 'When',
    'admin.action_log.action.staff_suspended': 'Suspended access',
    'admin.action_log.action.staff_enabled': 'Enabled access',
    'admin.action_log.action.staff_granted': 'Added as {role}',
    'admin.permission.reconciliation.view': 'View reconciliation',
    'admin.permission_detail.reconciliation.view':
        'Compare the ledger with provider statements.',
    'admin.permission.exceptions.view': 'View exceptions',
    'admin.permission_detail.exceptions.view':
        "See the Risk Center's open exceptions.",
    'admin.permission.messaging.view': 'View messaging',
    'admin.permission_detail.messaging.view': 'Read the messaging history.',
    'admin.permission.primary.view': 'View the primary market',
    'admin.permission_detail.primary.view':
        'Follow live raises and the Commercial papers register.',
    'admin.permission.payments.view': 'View payments',
    'admin.permission_detail.payments.view': 'Open the Payment Center.',
    'admin.permission.complaints.answer': 'Answer complaints',
    'admin.permission_detail.complaints.answer':
        'Reply to and close participant complaints.',
    'admin.permission.health.view': 'View system health',
    'admin.permission_detail.health.view':
        'See queues, jobs and service status.',
    'admin.permission.cart.releases.resolve': 'Retry stuck cart releases',
    'admin.permission_detail.cart.releases.resolve':
        'Release a whole-cart hold whose expiry failed, every line together.',
    'admin.permission.secondary.halt': 'Halt resale trading',
    'admin.permission_detail.secondary.halt':
        'Halt or reopen the resale market or one commercial paper, with a recorded reason.',
    'admin.permission.secondary.listings.cancel': 'Cancel resale listings',
    'admin.permission_detail.secondary.listings.cancel':
        'Cancel one resale listing, with a reason shown to the seller.',
    'admin.permission.screening.clear': 'Clear screening matches',
    'admin.permission_detail.screening.clear':
        'Clear a possible sanctions or PEP list match, with a recorded reason.',
    'admin.parties.you': 'You',
    'admin.parties.drawer_label': '{name}, party record',
    'admin.parties.type.business': 'Business',
    'admin.parties.type.investor': 'Investor',
    'admin.parties.type.auditor': 'Audit Partner',
    'admin.parties.type.staff': 'Staff',
    'admin.parties.app.business': 'Business',
    'admin.parties.app.investor': 'Investor',
    'admin.parties.app.auditor': 'Auditor',
    'admin.parties.app.staff': 'Admin',
    'admin.parties.tabs': 'Party record',
    'admin.parties.tab.overview': 'Overview',
    'admin.parties.tab.activity': 'Activity',
    'admin.parties.tab.controls': 'Controls',
    'admin.parties.frozen_note':
        'Frozen by {actor} at {at}. See Controls for the reason and release.',
    'admin.parties.kyc_overdue_note':
        'KYC re-verification overdue since {date}.',
    'admin.parties.stat.active_notes': 'Active commercial papers',
    'admin.parties.stat.investors': 'Original funders',
    'admin.parties.stat.raised': 'Funded',
    'admin.parties.stat.rating': 'Rozine internal score',
    'admin.parties.stat.capacity': 'Capacity',
    'admin.parties.stat.capacity_used': 'Capacity used',
    'admin.parties.stat.portfolio': 'Invested + committed',
    'admin.parties.stat.wallet': 'Wallet',
    'admin.parties.stat.holdings': 'Holdings',
    'admin.parties.stat.businesses': 'Businesses',
    'admin.parties.stat.kyc_due': 'KYC due',
    'admin.parties.stat.engagements': 'Engagements',
    'admin.parties.stat.on_time': 'On-time',
    'admin.parties.stat.share_mtd': 'Share MTD',
    'admin.parties.stat.role': 'Role',
    'admin.parties.stat.last_sign_in': 'Last sign-in',
    'admin.parties.list.active_notes': 'Active commercial papers',
    'admin.parties.list.holdings': 'Holdings',
    'admin.parties.list.engagements': 'Engagements',
    'admin.parties.committed_note':
        '{amount} is committed to raises whose commercial papers are not issued yet. The portfolio counts it; it joins Holdings once the commercial papers issue.',
    'admin.parties.list_empty': 'Nothing here yet.',
    'admin.parties.holding_detail': {
        one: '{amount} · {count} × minimum amount',
        other: '{amount} · {count} × minimum amount',
    },
    'admin.parties.note_status.draft': 'Draft',
    'admin.parties.note_status.active': 'Live',
    'admin.parties.note_status.funded': 'Funded',
    'admin.parties.note_status.repaying': 'Repaying',
    'admin.parties.note_status.completed': 'Completed',
    'admin.parties.note_status.failed': 'Failed',
    'admin.parties.history': 'Activity',
    'admin.parties.history_empty': 'No activity recorded yet.',
    'admin.parties.kyc_title': 'KYC & verification',
    'admin.parties.kyc_current': 'Current status',
    'admin.parties.kyc_due': 'Re-verification due {date}',
    'admin.parties.verify_kyc': '✓ Verify KYC',
    'admin.parties.verify_licence': '✓ Verify licence',
    'admin.parties.reject': 'Reject',
    'admin.parties.licence_title': 'ICPAR licence & verification',
    'admin.parties.audit.visit.stock':
        'counted {counted}, declared {declared}, difference {difference}',
    'admin.parties.audit.escalated.title': 'Flash audit red flag',
    'admin.parties.audit.escalated.chip': 'Escalated · needs action',
    'admin.parties.audit.escalated.fail':
        'The Audit Partner sealed this visit as a fail. No audit is open now, but the findings need a decision.',
    'admin.parties.audit.escalated.no_access':
        'The Audit Partner could not get into the business, so nothing was verified. No audit is open now, but this needs a decision.',
    'admin.parties.audit.escalated.next': 'What happens next',
    'admin.parties.audit.escalated.step_review':
        'Review the findings and photos of the visit below.',
    'admin.parties.audit.escalated.step_contact':
        'Contact the business representative about what was found.',
    'admin.parties.audit.escalated.step_restrict':
        'If the findings warrant it, freeze the account under Account state, so no new raise goes ahead.',
    'admin.parties.audit.escalated.step_again':
        'Once the business has answered, request another Flash audit.',
    'admin.parties.audit.visit.earlier': 'Earlier visits ({count})',
    'admin.parties.audit.visit.earlier_title': 'Earlier on-site visit',
    'admin.parties.audit.escalated.no_access_review':
        'Read the partner’s note on why they could not get in, and its time.',
    'admin.parties.audit.escalated.no_access_contact':
        'Contact the business representative to confirm the address and opening hours.',
    'admin.parties.audit.escalated.no_access_again':
        'Request another Flash audit for a time the business is open.',
    'admin.parties.audit.escalated.no_access_restrict':
        'If the business cannot be reached or refuses entry again, freeze the account under Account state.',
    'admin.parties.audit.visit.title': 'On-site visit',
    'admin.parties.audit.visit.event.checked_in': 'Checked in {date}',
    'admin.parties.audit.visit.event.fieldwork': 'Fieldwork finished {date}',
    'admin.parties.audit.visit.event.findings': 'Findings recorded {date}',
    'admin.parties.audit.visit.event.no_access': 'Could not get in {date}',
    'admin.parties.audit.visit.event.sealed': 'Sealed {date}',
    'admin.parties.audit.title': 'Audit',
    'admin.parties.audit.none': 'No audit is open on this business.',
    'admin.parties.audit.closed_last':
        'Audit Operations closed this business’s last audit, so it can never be audited again: no Flash audit or statement review can be requested here.',
    'admin.parties.audit.kind.flash': 'Flash audit · 24-hour deadline',
    'admin.parties.audit.kind.routine': 'Monthly audit',
    'admin.parties.audit.kind.statement_review': 'Statement review',
    'admin.parties.audit.status.operations': 'With Audit Operations',
    'admin.parties.audit.status.offered': 'Offered to a partner',
    'admin.parties.audit.status.accepted': 'Accepted by a partner',
    'admin.parties.audit.status.overdue': 'Overdue',
    'admin.parties.audit.overdue':
        'The 24-hour deadline passed on {date} without a sealed report. A Flash audit must be completed within 24 hours, so this one is in breach. It is listed in Open exceptions for Audit Operations to follow up.',
    'admin.parties.audit.reason.AUDIT_ALL_ELIGIBLE_OFFERED':
        'All currently eligible partners have already received this audit ({attempts} of 3 attempts used). Redispatch requires a different eligible partner. If a replacement is needed, withdraw this audit and request a new one. Closing blocks future audits.',
    'admin.parties.audit.reason.AUDIT_NO_ELIGIBLE_PARTNER':
        'Audit Partners accept this business’s district, but none can take this audit now. Each partner below says why. Dispatch attempts used: {attempts} of 3. Redispatch it once one can.',
    'admin.parties.audit.reason.AUDIT_DISPATCH_EXHAUSTED':
        'Every dispatch attempt is used, or the deadline has passed, so this audit can no longer be redispatched.',
    'admin.parties.audit.remedy': 'Open Audit Partners',
    'admin.parties.audit.field.reason': 'Reason',
    'admin.parties.audit.flash.open': 'Request Flash audit',
    'admin.parties.audit.flash.form': 'Request a Flash audit',
    'admin.parties.audit.flash.form_body':
        'The audit is offered to the next eligible Audit Partner who accepts this business’s district and must be completed within 24 hours. The business is not told in advance.',
    'admin.parties.audit.flash.placeholder':
        'e.g. Unusual movement on the revenue account this week.',
    'admin.parties.audit.flash.cta': 'Request Flash audit',
    'admin.parties.audit.flash.done': 'Flash audit requested.',
    'admin.parties.audit.redispatch.open': 'Redispatch',
    'admin.parties.audit.redispatch.form': 'Redispatch this audit',
    'admin.parties.audit.redispatch.form_body':
        'The audit is offered to the next eligible Audit Partner it has not been offered to. Its original deadline does not move.',
    'admin.parties.audit.redispatch.placeholder':
        'e.g. A new Audit Partner covering this business’s district was approved.',
    'admin.parties.audit.redispatch.cta': 'Redispatch',
    'admin.parties.audit.redispatch.done': 'Audit sent back to dispatch.',
    'admin.parties.audit.close.open': 'Close permanently',
    'admin.parties.audit.close.hint':
        'Closing is permanent: it ends this audit and this business can never be audited again. To end only this audit, withdraw it.',
    'admin.parties.audit.close.done':
        'Audit closed. This business can no longer be audited.',
    'admin.parties.audit.close.form': 'Close this audit',
    'admin.parties.audit.close.form_body':
        'Closing ends this audit without a report and can’t be undone. This business can never be audited again: no Flash audit or statement review can be requested for it afterwards.',
    'admin.parties.audit.close.placeholder':
        'e.g. The business stopped trading before a partner could visit.',
    'admin.parties.audit.close.cta': 'Close audit',
    'admin.parties.audit.withdraw.open': 'Withdraw',
    'admin.parties.audit.withdraw.form': 'Withdraw this audit',
    'admin.parties.audit.withdraw.form_body':
        'Withdrawing ends this audit without a report and takes it from its partner, along with any unsealed draft. Only this audit ends: a new Flash audit or statement review can be requested for the business afterwards.',
    'admin.parties.audit.withdraw.placeholder':
        'e.g. The partner did not seal a report by the deadline.',
    'admin.parties.audit.withdraw.cta': 'Withdraw audit',
    'admin.parties.audit.withdraw.done':
        'Audit withdrawn. You can request a new one.',
    'admin.parties.audit.reason.AUDIT_PARTNER_AVAILABLE':
        'An Audit Partner who accepts this business’s district can take this audit now. Redispatch it to offer it to them. Dispatch attempts used: {attempts} of 3.',
    'admin.parties.audit.reason.AUDIT_INDEPENDENCE_REVIEW_REQUIRED':
        'Audit Partners accept this business’s district, but none has been reviewed as independent of this business for its current mandate, so dispatch can’t offer it to them. Record an independence review for a partner below. Dispatch attempts used: {attempts} of 3.',
    'admin.parties.audit.partners.title': 'Audit Partners in this district',
    'admin.parties.audit.partners.counts': '{can} can take it · {cannot} can’t',
    'admin.parties.audit.partners.reasons': 'Why partners can’t take it',
    'admin.parties.audit.partners.search': 'Search partners by name',
    'admin.parties.audit.partners.find': 'Find',
    'admin.parties.audit.partners.clear': 'Clear',
    'admin.parties.audit.partners.matched':
        'Showing {shown} of {count} matching partners.',
    'admin.parties.audit.partners.showing_can':
        'Showing {shown} of the {count} partners who can take it. Pick a reason above or search to see others.',
    'admin.parties.audit.partners.pick_reason':
        'No partner can take it now. Pick a reason above, or search by name, to see who is held back.',
    'admin.parties.audit.partners.declared':
        'Has declared their independence here',
    'admin.parties.audit.partners.first_time':
        'Declares their independence when they accept',
    'admin.parties.audit.next.title': 'What happens next',
    'admin.parties.audit.step.requested': 'Requested {date}',
    'admin.parties.audit.step.waiting':
        'Waiting on Audit Operations: no Audit Partner can take it yet. Each partner below says why.',
    'admin.parties.audit.step.offered':
        'Offered to {name}, who has been emailed and sees it on their Auditor Home. They must accept by {date}, or it moves to the next partner.',
    'admin.parties.audit.step.accept_pending': 'An Audit Partner accepts it',
    'admin.parties.audit.step.accepted':
        'Accepted by {name} on {date}. They visit the business and seal the report.',
    'admin.parties.audit.step.report_due': 'Report sealed by {date}',
    'admin.parties.audit.step.report': 'The partner seals the report',
    'admin.parties.audit.clock.left':
        '{hours}h {minutes}m left on the 24-hour clock',
    'admin.parties.audit.clock.passed': 'The 24-hour clock has run out',
    'admin.parties.audit.offered_count': {
        one: 'Offered to {count} partner so far.',
        other: 'Offered to {count} partners so far.',
    },
    'admin.parties.audit.partners.can_take': 'Can take it',
    'admin.parties.audit.partners.cannot_take': 'Can’t take it now',
    'admin.parties.audit.blocker.AUDITOR_ROLE_INACTIVE':
        'Their Auditor role isn’t active or verified.',
    'admin.parties.audit.blocker.ACCREDITATION_SUSPENDED':
        'Their accreditation is suspended.',
    'admin.parties.audit.blocker.ACCREDITATION_REQUIRED':
        'They aren’t accredited yet.',
    'admin.parties.audit.blocker.ACCREDITATION_EXPIRED':
        'Their ICPAR licence has expired.',
    'admin.parties.audit.blocker.STANDING_CHECK_REQUIRED':
        'Their licence needs checking again.',
    'admin.parties.audit.blocker.AUDITOR_FACTS_INVALID':
        'Their dispatch record needs checking.',
    'admin.parties.audit.blocker.AUDITOR_UNAVAILABLE':
        'They paused “Accepting audits”.',
    'admin.parties.audit.blocker.AUDIT_ENGAGEMENT_ACCEPTANCE_REQUIRED':
        'They haven’t accepted the current Audit Partner engagement terms.',
    'admin.parties.audit.blocker.AUDITOR_CAPACITY_REACHED':
        'They already have 3 audits open.',
    'admin.parties.audit.blocker.AUDITOR_WEEKLY_LIMIT_REACHED':
        'They reached their weekly job limit.',
    'admin.parties.audit.blocker.AUDITOR_ROTATION_REQUIRED':
        'Rotation: they sealed this business’s last 3 reports.',
    'admin.parties.audit.blocker.AUDITOR_CONFLICT':
        'A conflict of interest is recorded with this business.',
    'admin.parties.audit.blocker.AUDITOR_BLOCKED':
        'Compliance blocked them from this business.',
    'admin.parties.audit.blocker.AUDITOR_ALREADY_OFFERED':
        'This audit was already offered to them.',
    'admin.parties.audit.blocker.AUDITOR_OUTSIDE_COVERAGE':
        'They don’t accept this business’s district.',
    'admin.parties.audit.review.title': 'Statement review',
    'admin.parties.audit.review.months': {
        one: '{count} month transcribed, {first} to {last}.',
        other: '{count} months transcribed, {first} to {last}.',
    },
    'admin.parties.audit.review.no_months':
        'No statement months are transcribed yet.',
    'admin.parties.audit.review.verified': 'Verified by an Audit Partner',
    'admin.parties.audit.review.unverified': 'Not verified',
    'admin.parties.audit.review.ready':
        'The uploaded statements are ready for an Audit Partner to verify. Until they are verified, the business can’t continue its application.',
    'admin.parties.audit.review.blocked.BUSINESS_VERIFICATION_REQUIRED':
        'The business’s registration or representative isn’t currently verified.',
    'admin.parties.audit.review.blocked.STATEMENT_ORIGINAL_REQUIRED':
        'The business hasn’t uploaded any statements yet.',
    'admin.parties.audit.review.blocked.STATEMENT_RECONCILIATION_REQUIRED':
        'The uploaded statements haven’t been transcribed into monthly figures yet.',
    'admin.parties.audit.review.blocked.STATEMENT_TRANSCRIPTION_STALE':
        'New statements were uploaded after the last transcription, so it needs redoing first.',
    'admin.parties.audit.review.blocked.STATEMENT_ALREADY_VERIFIED':
        'An Audit Partner has already verified these statements.',
    'admin.parties.audit.review.blocked.AUDIT_STATEMENT_REVIEW_OPEN':
        'A statement review is already in progress.',
    'admin.parties.audit.review.blocked.AUDIT_ENGAGEMENT_OPEN':
        'Another audit is open on this business. Request the review once it ends.',
    'admin.parties.audit.review.blocked.AUDIT_ENGAGEMENT_OVERDUE':
        'Another audit on this business is past its deadline and no Audit Partner took it, so it blocks this review. Withdraw it in Audit operations, then request the review.',
    'admin.parties.audit.review.blocked.AUDIT_ENGAGEMENT_CLOSED':
        'Audit Operations closed this business’s last audit, so a review can’t be requested here.',
    'admin.parties.audit.review.open': 'Request statement review',
    'admin.parties.audit.review.form': 'Request a statement review',
    'admin.parties.audit.review.form_body':
        'An Audit Partner who accepts this business’s district checks the uploaded statements against their originals. The request is for the statements shown here; if they change first, you’ll be asked to review them again.',
    'admin.parties.audit.review.placeholder':
        'e.g. First review of the statements uploaded with the application.',
    'admin.parties.audit.review.cta': 'Request review',
    'admin.parties.audit.review.done': 'Statement review requested.',
    'admin.parties.licence_status': 'Verification status',
    'admin.parties.licence.verified': 'Verified',
    'admin.parties.licence.pending': 'Pending',
    'admin.parties.licence.expired': 'Expired',
    'admin.parties.licence_field.member_id': 'ICPAR ID',
    'admin.parties.licence_field.licence': 'PPC licence',
    'admin.parties.licence_field.expires_on': 'Expires',
    'admin.parties.licence_field.district': 'District',
    'admin.parties.account_state': 'Account state',
    'admin.parties.monitors.title': "Why a raise is or isn't live",
    'admin.parties.monitors.prospectus': 'Prospectus gates',
    'admin.parties.monitors.prospectus_none':
        'No submitted application has a prospectus yet.',
    'admin.parties.monitors.prospectus_unavailable':
        "{title}: the gates can't be judged yet.",
    'admin.parties.monitors.prospectus_quote_stale':
        '{title}: its offer is no longer current, so its prospectus gates are not judged. Nothing is needed unless the business applies again.',
    'admin.parties.monitors.prospectus_gates':
        '{title}, version {version}: {passed} of {total} gates pass. Only the business can fix a failing gate.',
    'admin.parties.monitors.prospectus_signed':
        '{title}, version {version}: signed and locked. {passed} of {total} gates pass.',
    'admin.parties.monitors.gate_passed': 'Passes',
    'admin.parties.monitors.pass': 'Pass',
    'admin.parties.monitors.fail': 'Fix needed',
    'admin.parties.monitors.raise': 'Raises',
    'admin.parties.monitors.raise_none': 'No raise is open.',
    'admin.parties.monitors.raise_open': 'Open',
    'admin.parties.monitors.raise_paused': 'Paused: no new investments',
    'admin.parties.monitors.closes': 'Clock ends {time}',
    'admin.parties.monitors.refusal.RAISES_PAUSED':
        "New raises are paused across Rozine, so a new raise can't open.",
    'admin.parties.monitors.refusal.BUSINESS_PAUSED':
        "This business is paused, so a new raise can't open.",
    'admin.parties.monitors.repeat': 'Next raise',
    'admin.parties.monitors.repeat_none':
        'No wait: a new raise may start today.',
    'admin.parties.monitors.wait.REPEAT_NOTE_OUTSTANDING':
        'A commercial paper is still being repaid. The next raise may start in its final month, from {date}.',
    'admin.parties.monitors.wait.REPEAT_WAIT_LATE_REPAYMENT':
        'The last commercial paper had a late instalment. The next raise may start from {date}.',
    'admin.parties.monitors.wait.REPEAT_WAIT_FAILED_RAISE':
        "The last raise didn't fill. The next raise may start from {date}.",
    'admin.parties.monitors.wait_open_ended':
        'A commercial paper is still being repaid and an instalment was late, so the next raise waits until it is repaid in full.',
    'admin.parties.monitors.wait_until_repaid':
        'A commercial paper is still being repaid, on time so far. The next raise waits until it is repaid in full.',
    'admin.parties.readiness.title': 'Readiness requirements',
    'admin.parties.readiness.empty':
        'No readiness requirement has been triggered yet.',
    'admin.parties.frozen_by': 'Frozen by {actor} · {at}',
    'admin.parties.legal_hold':
        'A legal hold keeps this account frozen. Only Compliance or Legal can release it.',
    'admin.parties.freeze': 'Freeze account',
    'admin.parties.release': 'Reactivate account',
    'admin.parties.freeze_unavailable':
        "Freezing isn't available for this account from the console yet, so there's no Freeze button here.",
    'admin.table.scroll_hint': 'Swipe sideways to see every column.',
    'admin.parties.freeze_caption':
        'Freezing at once stops deposits, investing, trading, withdrawals and new raises in the {app} app. Repayments and payouts on issued commercial papers keep running. Reversible at any time, and both the freeze and the release carry a reason and a name.',
    'admin.parties.restrictions': 'Freeze history',
    'admin.parties.restrictions_empty': 'This account has never been frozen.',
    'admin.parties.stage.freeze.title': 'Freeze {name}',
    'admin.parties.stage.freeze.body':
        'Deposits, investing, trading, withdrawals and new raises in the {app} app stop at once. Say why, so the release can be judged against it.',
    'admin.parties.stage.freeze.cta': 'Freeze account',
    'admin.parties.stage.freeze.placeholder':
        'e.g. Provider fraud alert FA-2291 on the payout destination.',
    'admin.parties.stage.release.title': 'Reactivate {name}',
    'admin.parties.stage.release.body':
        'Everything the freeze stopped in the {app} app works again at once. Say what cleared the reason for the freeze.',
    'admin.parties.stage.release.cta': 'Reactivate account',
    'admin.parties.stage.release.placeholder':
        'e.g. Provider closed FA-2291 as a false positive; destination re-verified.',
    'admin.parties.stage.verify_kyc.title': 'Verify KYC for {name}',
    'admin.parties.stage.verify_kyc.body':
        'The account can transact in the {app} app within its policy limits once verified.',
    'admin.parties.stage.verify_kyc.cta': 'Verify KYC',
    'admin.parties.stage.verify_kyc.placeholder':
        'e.g. NID and selfie matched; address confirmed against the utility bill.',
    'admin.parties.stage.reject_kyc.title': 'Reject KYC for {name}',
    'admin.parties.stage.reject_kyc.body':
        'The account stays unable to transact in the {app} app. Say what failed so they can fix it.',
    'admin.parties.stage.reject_kyc.cta': 'Reject KYC',
    'admin.parties.stage.reject_kyc.placeholder':
        'e.g. ID photo unreadable; ask for a new upload.',
    'admin.parties.stage.verify_licence.title': 'Verify licence for {name}',
    'admin.parties.stage.verify_licence.body':
        "The partner joins their district's dispatch pool in the {app} app.",
    'admin.parties.stage.verify_licence.cta': 'Verify licence',
    'admin.parties.stage.verify_licence.placeholder':
        'e.g. ICPAR register checked today; practising certificate valid to 2027.',
    'admin.parties.stage.reject_licence.title': 'Reject licence for {name}',
    'admin.parties.stage.reject_licence.body':
        'The partner gets no work in the {app} app until a valid licence is verified.',
    'admin.parties.stage.reject_licence.cta': 'Reject licence',
    'admin.parties.stage.reject_licence.placeholder':
        'e.g. Member ID not on the ICPAR register.',
    'admin.ledger.title': 'Ledger',
    'admin.ledger.caption': 'Every money movement, newest first.',
    'admin.ledger.count': '{count} entries',
    'admin.ledger.table': 'Ledger',
    'admin.ledger.search_label': 'Search the ledger',
    'admin.ledger.search_placeholder': 'Search type, party or reference…',
    'admin.ledger.col.time': 'Time',
    'admin.ledger.col.type': 'Type',
    'admin.ledger.col.from_to': 'From → To',
    'admin.ledger.col.reference': 'Reference',
    'admin.ledger.col.amount': 'Amount',
    'admin.ledger.col.account': 'Account',
    'admin.ledger.col.debit': 'Debit',
    'admin.ledger.col.credit': 'Credit',
    'admin.ledger.open_named': 'Open entry {id}',
    'admin.ledger.see_all': 'Show more on this page ({count} in all)',
    'admin.ledger.older': 'Next page: older entries',
    'admin.ledger.newer': 'Previous page: newer entries',
    'admin.ledger.newest': 'Back to the newest',
    'admin.ledger.empty': 'No ledger entries in this range.',
    'admin.ledger.drawer_label': 'Ledger entry {id}',
    'admin.ledger.fact.from': 'From',
    'admin.ledger.fact.to': 'To',
    'admin.ledger.fact.reference': 'Reference',
    'admin.ledger.fact.operation': 'Operation',
    'admin.ledger.posted_by': 'Posted by {actor} · {at}',
    'admin.ledger.origin':
        'Flow started by {actor} · {at}. Later movements in the same flow keep this origin.',
    'admin.ledger.origin_none':
        'No starting operation is recorded for this entry.',
    'admin.ledger.postings': 'Postings',
    'admin.ledger.total': 'Total',
    'admin.ledger.balanced': 'Balanced',
    'admin.ledger.unbalanced': 'Out of balance',
    'admin.ledger.contra_of': 'This correction is linked to',
    'admin.ledger.contra_by': 'Corrected by entry',
    'admin.ledger.immutable':
        'Ledger entries are never edited. A correction is its own contra entry, linked here.',
    'admin.ledger.open_events': 'See this entry in the event log →',
    'admin.ledger.correct.open': 'Correct this entry',
    'admin.ledger.correct.title': 'Correct entry {id}',
    'admin.ledger.correct.explain':
        'A correction is a new entry linked to this one. This entry never changes.',
    'admin.ledger.correct.direction': 'Which way does the money move?',
    'admin.ledger.correct.credit': 'Pay the customer from Rozine’s own funds',
    'admin.ledger.correct.debit': 'Take back money credited in error',
    'admin.ledger.correct.amount': 'Amount (RWF)',
    'admin.ledger.correct.amount_hint': 'Whole RWF, up to 12 digits.',
    'admin.ledger.correct.continue': 'Continue',
    'admin.ledger.correct.cancel': 'Cancel',
    'admin.ledger.correct.stage_title': 'Post the correction',
    'admin.ledger.correct.stage_body_credit':
        'Pays {amount} into the wallet’s available balance from Rozine’s own funds, linked to entry {id}.',
    'admin.ledger.correct.stage_body_debit':
        'Takes {amount} back from the wallet’s available balance, linked to entry {id}.',
    'admin.ledger.correct.cta': 'Post correction',
    'admin.ledger.correct.placeholder':
        'Why is this entry corrected? e.g. Deposit credited twice by the provider, ticket T-1042.',
    'admin.events.immutable':
        'Audit logs are immutable. Nothing on this screen can be edited or deleted.',
    'admin.events.title': 'Audit trail',
    'admin.events.table': 'Audit trail',
    'admin.events.count': '{count} entries',
    'admin.events.search_label': 'Search the audit trail',
    'admin.events.search_placeholder': 'Search user, action or object…',
    'admin.events.preset.today': 'Today',
    'admin.events.preset.7d': '7d',
    'admin.events.preset.30d': '30d',
    'admin.events.from': 'From date',
    'admin.events.to': 'To date',
    'admin.events.to_word': 'to',
    'admin.events.clear': 'Clear',
    'admin.events.clear_filters': 'Clear filters',
    'admin.events.filtered_empty':
        'Nothing in the trail matches these filters.',
    'admin.events.load_more': 'Load more',
    'admin.events.loading_more': 'Loading more…',
    'admin.events.load_failed':
        'Unable to load more activity. Please try again.',
    'admin.events.retry_more': 'Retry',
    'admin.events.access_revoked':
        'Your access to the activity trail has changed.',
    'admin.events.empty': 'No actions recorded yet.',
    'admin.events.col.when': 'When',
    'admin.events.col.who': 'Who',
    'admin.events.col.action': 'Action',
    'admin.events.col.object': 'Object',
    'admin.events.col.source': 'Source',
    'admin.events.no_reason': 'No reason recorded with this action.',
    'admin.events.field': 'Field',
    'admin.events.before': 'Before',
    'admin.events.after': 'After',
    'admin.events.no_changes': 'No field values changed.',
    'admin.events.see_all': 'See all {count} entries',
    'admin.events.export': 'Export',
    'admin.events.export_running': 'Export running · {actor} · {at}',
    'admin.events.export_download': 'Download export',
    'admin.events.export_title': 'Export this trail',
    'admin.events.export_body':
        'The export uses the filters shown and is itself recorded in the trail. Say who it is for.',
    'admin.events.export_cta': 'Start export',
    'admin.events.export_placeholder':
        'e.g. RCMA request 2026-114, September activity.',
    'business.wallet.title': 'Wallet',
    'business.wallet.back': 'Back to Home',
    'business.wallet.available': 'Available balance',
    'business.wallet.brand': 'Rozine Wallet',
    'business.wallet.range.label': 'Date range',
    'business.wallet.range.all': 'All time',
    'business.wallet.range.start': 'Start',
    'business.wallet.range.now': 'Now',
    'business.wallet.range.from': 'From',
    'business.wallet.range.to': 'To',
    'business.wallet.range.apply': 'Apply',
    'business.wallet.range.clear': 'All time',
    'business.wallet.export.label': 'Download statement',
    'business.wallet.export.pdf': 'Download PDF',
    'business.wallet.export.csv': 'Download CSV',
    'business.wallet.caption': 'Deposits & repayments settle here',
    'business.wallet.deposit.button': 'Deposit',
    'business.wallet.withdraw.button': 'Withdraw',
    'business.wallet.processing': 'Processing…',
    'business.wallet.history': 'Transaction history',
    'business.wallet.detail.when': 'Date & time',
    'business.wallet.detail.reference': 'Reference',
    'business.wallet.detail.done': 'Done',
    'business.servicing.wallet.status.active': 'Active',
    'business.servicing.wallet.status.not_open': 'Not open yet',
    'business.servicing.wallet.status.restricted': 'Restricted',
    'business.servicing.wallet.restricted':
        'Restricted since {date}. Deposits and repayments still go through.',
    'business.servicing.wallet.pending': '{amount} waiting to be confirmed',
    'business.servicing.wallet.to_repayments': 'Go to repayments',
    'business.servicing.wallet.movement': 'Movement type',
    'business.servicing.wallet.filter.all': 'All',
    'business.servicing.wallet.filter.external': 'Deposits',
    'business.servicing.wallet.filter.internal': 'Repayments',
    'business.servicing.wallet.entry.deposit': 'Deposit · {counterparty}',
    'business.servicing.wallet.entry.repayment': 'Repayment · {note}',
    'business.servicing.wallet.instalments': {
        one: 'Instalment {list}',
        other: 'Instalments {list}',
    },
    'business.servicing.wallet.empty': 'Nothing here yet.',
    'business.servicing.wallet.older': 'Show more',
    'business.servicing.wallet.receipt.label': 'Transaction receipt',
    'business.servicing.wallet.receipt.psp_fee': 'Provider fee',
    'business.servicing.wallet.receipt.policy': 'Policy version',
    'auditor.nav.home': 'Home',
    'auditor.nav.jobs': 'Jobs',
    'auditor.nav.portfolio': 'Portfolio',
    'auditor.nav.profile': 'Profile',
    'auditor.nav.conflicts': 'Conflicts',
    'auditor.nav.jobs_badge': '{count} open offers',
    'auditor.clock.label': 'Time left on this job',
    'auditor.clock.time_left': 'Time left',
    'auditor.clock.overdue': 'Overdue',
    'auditor.clock.overdue_label': 'This job’s deadline has passed',
    'auditor.time.minutes_ago': '{count}m ago',
    'auditor.time.hours_ago': '{count}h ago',
    'auditor.time.days_ago': '{count}d ago',
    'auditor.home.head_title': 'Home',
    'auditor.home.wallet_owed': 'Owed to you',
    'auditor.home.withdraw': 'Withdraw',
    'auditor.home.statement': 'Statement',
    'auditor.home.notifications': 'Notifications',
    'auditor.home.notifications_unread': 'Notifications, {count} unread',
    'auditor.home.greeting.morning': 'Good morning,',
    'auditor.home.greeting.afternoon': 'Good afternoon,',
    'auditor.home.greeting.evening': 'Good evening,',
    'auditor.home.tile.yield': 'Fees · {month}',
    'auditor.home.tile.deals': 'Jobs',
    'auditor.home.tile.licence': 'Licence',
    'auditor.rating.word': 'Rating',
    'auditor.rating.label': 'Partner rating {score} out of 100',
    'auditor.availability.accepting': 'Accepting audits',
    'auditor.availability.paused': 'Paused',
    'auditor.availability.home_sub': '{districts} · max {max} jobs/week',
    'auditor.availability.home_paused':
        'Tap to start accepting flash audits again',
    'auditor.availability.toggle': 'Accepting audits',
    'auditor.home.nearby_one': '1 audit in your districts',
    'auditor.home.nearby_other': '{count} audits in your districts',
    'auditor.home.nearby_sub':
        'In {districts} · first to accept locks the file',
    'auditor.home.in_progress': 'In progress',
    'auditor.job.step_of': 'Step {step} of {steps}',
    'auditor.job.status.overdue': 'Overdue',
    'auditor.job.status.awaiting_cosign': 'In dispute window',
    'auditor.job.reassigned': 'Reassigned to you',
    'auditor.standing.title': 'Your standing',
    'auditor.standing.on_time': 'On-time close',
    'auditor.standing.avg_variance': 'Avg variance',
    'auditor.standing.jobs_done': 'Jobs done',
    'auditor.standing.clock_expiries': 'Clock expiries',
    'auditor.activity.title': 'Recent activity',
    'auditor.activity.empty': 'Nothing has happened on your files yet.',
    'auditor.activity.filed': 'Filed · {business}',
    'auditor.activity.filed_sub': '{when} · {variance}% variance',
    'auditor.activity.visit_sealed': 'Visit sealed · {business}',
    'auditor.activity.published': '{month} report approved',
    'auditor.activity.repayment': 'Repayment received',
    'auditor.activity.missed': 'Repayment missed · {business}',
    'auditor.activity.missed_sub': '{when} · your share pauses',
    'auditor.activity.deferred': 'Payment deferred · {business}',
    'auditor.activity.payout': 'Yield-share payout',
    'auditor.sector.agriculture': 'Agriculture',
    'auditor.sector.logistics': 'Logistics',
    'auditor.sector.manufacturing': 'Manufacturing',
    'auditor.sector.retail': 'Retail',
    'auditor.sector.energy': 'Energy',
    'auditor.sector.technology': 'Technology',
    'auditor.sector.services': 'Services',
    'auditor.jobs.head_title': 'Jobs',
    'auditor.jobs.title': 'Audit jobs',
    'auditor.jobs.lead':
        "Open audits in the districts you accept. First to accept locks the file. A Flash audit is due {hours} hours after it's sent out.",
    'auditor.jobs.assigned': 'In progress',
    'auditor.jobs.sector_unavailable': 'Sector unavailable',
    'auditor.jobs.kind_monthly': 'Monthly visit',
    'auditor.jobs.kind_flash': 'Flash audit',
    'auditor.jobs.kind_statement_review': 'Statement review',
    'auditor.jobs.statement_review_sub':
        "Check the business's statements against its records. There is no site visit.",
    'auditor.jobs.show_more': 'Show more',
    'auditor.jobs.conflicts_link': 'Your declared conflicts →',
    'auditor.jobs.page_empty':
        'Nothing to show on this page. Earlier jobs may follow.',
    'auditor.jobs.assigned_empty':
        'No accepted work is on the clock right now.',
    'auditor.jobs.assigned_page_empty': 'Nothing assigned to you on this page.',
    'auditor.jobs.requested': 'Requested',
    'auditor.jobs.dscr': 'DSCR',
    'auditor.jobs.term': 'Term',
    'auditor.jobs.term_months': '{months}mo',
    'auditor.jobs.view_file': 'View full application →',
    'auditor.jobs.decline': 'Decline',
    'auditor.jobs.declare_conflict': 'Declare a conflict',
    'auditor.jobs.empty':
        "No open jobs in your districts. We'll ping you the moment a business in one of them needs a field check.",
    'auditor.monthly.title': 'Monthly reports',
    'auditor.monthly.lead':
        "You open each month's audit file for the businesses you manage. Audit on site and seal before the 7th — the business then has 24 hours to dispute.",
    'auditor.monthly.to_open': 'Audits to open',
    'auditor.monthly.waiting': '{count} waiting',
    'auditor.monthly.not_opened': '{month} · audit file not opened yet',
    'auditor.monthly.not_opened_undated': 'Audit file not opened yet',
    'auditor.desk_review.eyebrow': 'Desk review · {month}',
    'auditor.desk_review.eyebrow_undated': 'Desk review',
    'auditor.desk_review.status.disputed': 'Under desk review',
    'auditor.desk_review.status.escalated': 'Escalated',
    'auditor.desk_review.note':
        'Read-only until Rozine Admin resolves the ticket. Direct contact with this merchant is disabled.',
    'auditor.desk_review.proofs': 'Counter-proof filed',
    'auditor.desk_review.proofs_value': {
        one: '{count} item',
        other: '{count} items',
    },
    'auditor.desk_review.variance': 'Your weighted variance',
    'auditor.desk_review.view': 'View the report →',
    'auditor.monthly.open': 'Open the audit',
    'auditor.monthly.show_all': 'Show all {count} open windows',
    'auditor.monthly.show_fewer': 'Show fewer · {shown} of {count}',
    'auditor.monthly.due_line': '{note} · Due {date}',
    'auditor.monthly.status.in_progress': 'In progress',
    'auditor.monthly.status.overdue': 'Overdue',
    'auditor.monthly.status.changes_requested': 'Sent back',
    'auditor.monthly.status.awaiting_cosign': 'In dispute window',
    'auditor.monthly.inflow': 'Inflow',
    'auditor.monthly.outflow': 'Outflow',
    'auditor.monthly.cover': 'Cover',
    'auditor.monthly.review': 'Review & sign off on site →',
    'auditor.monthly.empty':
        'No monthly reports awaiting your audit right now.',
    'auditor.sheet.close': 'Close',
    'auditor.sheet.cancel': 'Cancel',
    'auditor.decline.title': 'Decline {business}',
    'auditor.decline.lead':
        'The job goes back to dispatch. Choose a reason; it is recorded with your decline.',
    'auditor.decline.placeholder': 'What keeps you from taking this job',
    'auditor.decline.submit': 'Decline job',
    'auditor.conflict.sheet_title': 'Declare an interest in {business}',
    'auditor.conflict.body':
        'If you have any interest in a business you are assigned to verify, say so. The declaration goes on the record, and a blocking conflict stops your work on the file straight away while Audit Operations arranges reassignment. You are never asked to grade a file you sourced — Rozine blocks that outright.',
    'auditor.conflict.kind_label': 'What kind of interest',
    'auditor.conflict.kind.financial_interest': 'Financial interest',
    'auditor.conflict.kind.role_tie':
        'Owner, director, employee or adviser tie',
    'auditor.conflict.kind.family_or_business': 'Close family or business tie',
    'auditor.conflict.kind.other': 'Other',
    'auditor.conflict.note_label': 'Factual explanation (required)',
    'auditor.conflict.note_placeholder': 'What the interest is and since when',
    'auditor.conflict.submit': 'Declare interest',
    'auditor.outcome.done': 'Done',
    'auditor.outcome.conflict.title': 'Interest declared',
    'auditor.outcome.conflict.recorded':
        'Your declaration about {business} is on the record. It does not stop your work on this assignment.',
    'auditor.outcome.declined.title': 'Job declined',
    'auditor.outcome.declined.body':
        '{business} is back with dispatch and your reason is on the record.',
    'auditor.outcome.sealed.title': 'Audit sealed and filed',
    'auditor.outcome.sealed.flash':
        'The field report for {business} is sealed. {business} can dispute it until {date}; the engine rates the business from your findings.',
    'auditor.outcome.sealed.monthly':
        'The {month} report for {business} — its uploaded statements and your factual findings — is sealed. {business} can dispute it until {date}.',
    'auditor.outcome.suggested.title': 'Changes requested',
    'auditor.outcome.suggested.body':
        'The business has your reason and explanation, and can resubmit the filing for your audit.',
    'auditor.outcome.rejected.title': 'Filing rejected',
    'auditor.outcome.rejected.body':
        "This filing version can't be verified and is closed with your reason on the record. It is not a credit judgement, and its evidence and report history are kept.",
    'auditor.sheet.back': 'Back',
    'auditor.file.head_title': '{business} · file',
    'auditor.file.label': '{business} business file',
    'auditor.file.eyebrow_preview': 'Application preview',
    'auditor.file.eyebrow_file': 'Business file',
    'auditor.file.continue': 'Continue the audit',
    'auditor.file.title': 'Review the application',
    'auditor.file.lead':
        "Everything {business} submitted, screened against Rozine's thresholds. Your field check resolves what the engine can't confirm remotely.",
    'auditor.file.lead_provisional':
        "{business}'s application as it currently stands.",
    'auditor.file.lead_no_prescreen': 'No automated pre-screen is on record.',
    'auditor.file.lead_field_check':
        "Your field check confirms what can't be verified remotely.",
    'auditor.file.reassigned_title': 'Reassigned to you',
    'auditor.file.reassigned_body':
        'The original deadline still applies — reassignment does not reset the clock. Earlier evidence on the file stays on the record.',
    'auditor.file.raise': 'The raise',
    'auditor.file.term_months': '{months} months',
    'auditor.file.return': 'Total return',
    'auditor.file.return_value': '{pct}% total',
    'auditor.file.use_of_funds': 'Use of funds',
    'auditor.file.documents': 'Submitted documents',
    'auditor.file.no_documents':
        'No submitted documents are on record for this file yet.',
    'auditor.file.doc_status.parsed': '✓ OCR',
    'auditor.file.doc_status.present': '✓ Present',
    'auditor.file.prescreen': 'Automated pre-screen',
    'auditor.file.no_prescreen':
        'No automated pre-screen result has been published for this file yet.',
    'auditor.file.check.met': 'Met',
    'auditor.file.check.flag': 'Flag',
    'auditor.file.document.pdf': 'Statement (PDF)',
    'auditor.file.document.csv': 'Statement (CSV)',
    'auditor.file.document.received': 'Received {date}',
    'auditor.file.document.received_records': {
        one: 'Received {date} · {count} record',
        other: 'Received {date} · {count} records',
    },
    'auditor.file.title_flash': 'Visit the business',
    'auditor.file.no_raise':
        "The business hasn't submitted its raise yet. You can still visit and confirm the business, its stock and its records.",
    'auditor.file.viewer.open': 'Open {name}',
    'auditor.file.viewer.view': 'View',
    'auditor.file.viewer.download': 'Download',
    'auditor.file.viewer.close': 'Close',
    'auditor.file.viewer.loading': 'Opening the document…',
    'auditor.file.viewer.failed':
        "This document couldn't be opened. Try Download instead.",
    'auditor.visit.steps': 'Visit progress',
    'auditor.visit.step.accepted': 'Accepted',
    'auditor.visit.step.checked_in': 'Checked in',
    'auditor.visit.step.fieldwork': 'Fieldwork',
    'auditor.visit.step.findings': 'Findings',
    'auditor.visit.step.sealed': 'Sealed',
    'auditor.visit.primary.check_in': 'Check in at the business',
    'auditor.visit.primary.fieldwork': 'Finish fieldwork',
    'auditor.visit.primary.findings': 'Record findings',
    'auditor.visit.primary.seal': 'Seal the visit',
    'auditor.visit.primary.no_access': 'Report no access',
    'auditor.visit.locating': 'Getting your location…',
    'auditor.visit.primary.working': 'Working…',
    'auditor.visit.no_access.open': "Couldn't access the business?",
    'auditor.visit.no_access.cancel': 'Cancel, I got in',
    'auditor.visit.no_access.title': "Couldn't access the business",
    'auditor.visit.no_access.lead':
        "Say what happened. Your live location is logged. This seals the visit as a red flag: Rozine's team and the business's investors are told.",
    'auditor.visit.no_access.closed': 'The premises were closed',
    'auditor.visit.no_access.refused': 'I was refused entry',
    'auditor.visit.no_access.not_found': "The business isn't at this address",
    'auditor.visit.no_access.note': 'What happened (required)',
    'auditor.sites.title': 'Business sites on the map',
    'auditor.sites.desk_note':
        "This is a desk review. Pin a site only if you go there: the pin uses the phone's live position.",
    'auditor.sites.intro':
        "Pin each site while you stand there. The pin uses this phone's live GPS and cannot be moved later; investors see only what the business chooses.",
    'auditor.sites.none': 'No site is pinned yet. Pin the site on this visit.',
    'auditor.sites.accuracy': 'GPS to {metres} m',
    'auditor.sites.sells_direct.yes': 'Sells directly to people here',
    'auditor.sites.sells_direct.no': 'Does not sell directly to people here',
    'auditor.sites.move': 'The site moved: pin the new place',
    'auditor.sites.close': 'The site has closed',
    'auditor.sites.pin_first': 'Pin this site',
    'auditor.sites.pin_another': 'Pin another site',
    'auditor.sites.form.new': 'Pin the site where you are standing',
    'auditor.sites.form.moved':
        '{site} moved. Pin the new place where you are standing.',
    'auditor.sites.form.label': 'Site name',
    'auditor.sites.form.street': 'Street address',
    'auditor.sites.form.district': 'District',
    'auditor.sites.form.choose': 'Choose the district',
    'auditor.sites.form.sells_direct':
        'Does the business sell directly to people here?',
    'auditor.sites.form.yes': 'Yes',
    'auditor.sites.form.no': 'No',
    'auditor.sites.form.sells_direct_hint':
        'Yes for shops, restaurants, salons, clinics and pharmacies. No for sales mainly to other businesses or online only. Only a Yes site can offer an investor perk.',
    'auditor.sites.form.locating': 'Reading your location…',
    'auditor.sites.form.submit': 'Pin at my location',
    'auditor.sites.form.cancel': 'Cancel',
    'auditor.sites.form.privacy':
        'The pin is used only to draw an Exact pin, to check perk scans at the counter and for nearby alerts.',
    'auditor.sites.refused':
        'We could not record the pin. Refresh the page and try again.',
    'auditor.sites.position.unsupported':
        "This browser cannot read your location. Open the job in your phone's browser.",
    'auditor.sites.position.denied':
        "Location is blocked. Allow location for Rozine in your phone's settings, then try again.",
    'auditor.sites.position.unavailable':
        'Your location could not be read. Step outside, wait a moment and try again.',
    'business.map.title': 'Your business on the investor map',
    'business.map.intro':
        'Your Audit Partner pins each of your sites on a visit. You choose how much investors see, and you can change it at any time.',
    'business.map.no_sites':
        'No site is pinned yet. Your Audit Partner pins it at the next visit.',
    'business.map.question': 'What investors see on the map',
    'business.map.choice.exact': 'Exact pin',
    'business.map.choice.exact.hint':
        'A pin at each site. Investors who hold your commercial papers can get directions and nearby alerts.',
    'business.map.choice.district': 'District only',
    'business.map.choice.district.hint':
        'A soft circle over your district with your name. Your sites are never shown.',
    'business.map.choice.hidden': 'Hidden',
    'business.map.choice.hidden.hint':
        'Your business does not appear on the map.',
    'business.map.save': 'Save map setting',
    'business.map.saving': 'Saving…',
    'business.map.saved': 'Map setting saved.',
    'business.map.privacy':
        'Whatever you choose, Rozine keeps the verified location for perk checks at the counter. It is never shown unless you choose Exact pin.',
    'business.publish.map_required':
        'Choose what investors see on the map above before you publish your first raise.',
    'auditor.visit.site.title': 'Where to go',
    'auditor.visit.site.map': 'Open in Maps',
    'auditor.visit.site.call': 'Call {phone}',
    'auditor.visit.site.partial':
        'Only the district is on file for this business. Before you go, ask the business for its exact address, or write to Rozine at',
    'auditor.visit.site.unannounced':
        "Flash audits are unannounced. Call only if you can't find the premises.",
    'auditor.visit.photos.title': 'Photos',
    'auditor.visit.photos.lead':
        'Take them with the in-app camera at the business. Each photo is logged with your live location. Gallery uploads are blocked.',
    'auditor.visit.photos.required': '(required)',
    'auditor.visit.photos.alt': '{label} photo taken at {time}',
    'auditor.visit.photo.premises': 'Premises',
    'auditor.visit.photo.stock': 'Stock',
    'auditor.visit.photo.records': 'Records',
    'auditor.visit.photo.other': 'Other',
    'auditor.visit.camera.title': 'Photo: {label}',
    'auditor.visit.camera.close': 'Close',
    'auditor.visit.camera.rule':
        'Only live photos from this camera are accepted.',
    'auditor.visit.camera.take': 'Take photo',
    'auditor.visit.camera.saving': 'Saving…',
    'auditor.visit.camera.starting': 'Starting the camera…',
    'auditor.visit.camera.denied':
        'Camera access was blocked. Allow the camera for Rozine in your browser settings, then try again.',
    'auditor.visit.camera.unsupported':
        "This device or browser can't open the camera. Use a phone with a recent browser.",
    'auditor.visit.stock.title': 'Stock count',
    'auditor.visit.stock.lead':
        'Count the stock on site and value it in RWF. Enter the value the business declared.',
    'auditor.visit.stock.counted': 'Counted value (RWF)',
    'auditor.visit.stock.declared': 'Declared value (RWF)',
    'auditor.visit.stock.no_difference': 'No difference',
    'auditor.visit.stock.difference': 'Difference: RWF {amount}',
    'auditor.visit.stock.explain': 'Explain the difference (required)',
    'auditor.visit.ledgers.title': 'Ledgers and statements',
    'auditor.visit.ledgers.lead':
        'Agree the paper ledgers and receipts with the statements the business submitted (ISRS 4400 agreed-upon procedures).',
    'auditor.visit.ledgers.reconciled': 'They agree with the statements',
    'auditor.visit.ledgers.exceptions': 'I found exceptions',
    'auditor.visit.ledgers.describe': 'Describe the exceptions (required)',
    'auditor.visit.saved.saving': 'Saving…',
    'auditor.visit.saved.saved': 'Saved',
    'auditor.visit.saved.failed': 'Not saved. Check your connection.',
    'auditor.visit.findings.title': 'Findings',
    'auditor.visit.findings.lead':
        'Choose the result of your visit and summarise what you saw.',
    'auditor.visit.findings.pass_hint':
        'The business, its stock and its records are as declared.',
    'auditor.visit.findings.concern_hint':
        'Real, with differences investors should know about.',
    'auditor.visit.findings.fail_hint':
        "Not as declared. Rozine's team and investors are alerted.",
    'auditor.visit.findings.summary':
        'Summary (required for a concern or fail)',
    'auditor.visit.outcome.pass': 'Pass',
    'auditor.visit.outcome.concern': 'Concern',
    'auditor.visit.outcome.fail': 'Fail',
    'auditor.visit.outcome.no_access': "Couldn't access the business",
    'auditor.visit.seal.title': 'Seal the visit',
    'auditor.visit.seal.serious':
        "A fail is a red flag: Rozine's team is alerted and investors in this business get a notice.",
    'auditor.visit.seal.confirm':
        "I visited the premises in person and this record is true and complete. Once sealed it can't be changed.",
    'auditor.visit.recap.review_title': 'Check everything before you seal',
    'auditor.visit.recap.review_lead':
        'This is the full record of your visit. Once sealed it cannot be changed.',
    'auditor.visit.business_file': 'Business file and history',
    'auditor.visit.recap.site': '{label}: {street}, {district}',
    'auditor.visit.recap.title': 'What you recorded',
    'auditor.visit.recap.stock':
        'Counted RWF {counted} · declared RWF {declared}',
    'auditor.visit.sealed.title': 'Visit sealed',
    'auditor.visit.sealed.at': 'Sealed at {time}',
    'auditor.visit.sealed.done':
        "Rozine's team has your record. Nothing else is needed from you on this job.",
    'auditor.visit.sealed.red_flag':
        "Recorded as a red flag. Rozine's team has been alerted and may contact you.",
    'auditor.visit.sealed.digest': 'Seal {digest}',
    'auditor.visit.checked_in':
        'Checked in at {time} (location within {accuracy} m)',
    'auditor.visit.location.denied':
        'Location access is blocked. Allow location for Rozine in your browser settings, then try again.',
    'auditor.visit.location.unsupported':
        "This device can't share its location. Use a phone with location turned on.",
    'auditor.visit.location.unavailable':
        "Your location couldn't be found. Move near a window or outside and try again.",
    'auditor.visit.error.conflict':
        'This visit changed on another device. Reload the page to see the latest.',
    'auditor.visit.error.generic':
        "That didn't go through. Check your connection and try again.",
    'auditor.visit.next.accepted_title':
        'Next: go to the business and check in',
    'auditor.visit.next.accepted_body':
        "Visit unannounced within 24 hours of accepting. Check in when you arrive; your live location must be near the business's address.",
    'auditor.file.brief.flash.reason':
        'Before this business can raise, an Audit Partner visits unannounced and confirms on site that it is real: the premises, its stock and its records. Rozine already checked the submitted statements remotely. Work through the steps below; each one saves as you go.',
    'auditor.file.brief.flash.step_1':
        'Check in at the business premises; your live location is logged with the audit.',
    'auditor.file.brief.flash.step_2':
        'Take the required photos with the in-app camera at the business. Gallery uploads are blocked.',
    'auditor.file.brief.flash.step_3':
        'Count the stock on site and record its value. Any difference from the declared figure must be explained before you can seal.',
    'auditor.file.brief.flash.step_4':
        'Reconcile the paper ledgers and receipts with the verified statements, following the ISRS 4400 agreed-upon procedures.',
    'auditor.file.brief.monthly.reason':
        'Every month while a commercial paper is outstanding, an Audit Partner checks the business’s records in person. In the current app, seal the audited month’s report by the end of the 7th of the following month (Kigali time). The business then has 24 hours to approve or dispute.',
    'auditor.file.brief.monthly.step_1':
        "Review the month's statements the business uploaded.",
    'auditor.file.brief.monthly.step_2':
        'Count cash and stock units on site. Any difference must be explained before you can seal.',
    'auditor.file.brief.monthly.step_3':
        'Take the required photos with the in-app camera at the business.',
    'auditor.file.brief.monthly.step_4':
        'Seal by the report’s due date: the end of the 7th of the following month (Kigali time) in the current app.',
    'auditor.file.why_review': 'Why this statement review is required',
    'auditor.file.mandate_review': 'What you must check',
    'auditor.file.brief.statement_review.reason':
        'Before this business can raise, an Audit Partner checks its bank and Mobile Money statements against the monthly figures it saved. This is a factual review of the documents, done from the statements on file. There is no site visit, stock count or photos.',
    'auditor.file.brief.statement_review.step_1':
        'Open each statement and note where you checked it.',
    'auditor.file.brief.statement_review.step_2':
        'Compare the monthly figures and each account’s opening and closing balances with the statements.',
    'auditor.file.brief.statement_review.step_3':
        'Record every debt you find, with what was paid each month and its schedule ahead.',
    'auditor.file.brief.statement_review.step_4':
        'Record the usual owner draw and your findings, then verify the statements.',
    'auditor.file.why': 'Why a field audit is required',
    'auditor.file.mandate': 'What you must clear on site',
    'auditor.file.history': 'File history',
    'auditor.file.first_visit': 'First visit',
    'auditor.file.first_visit_body':
        'No earlier audit is on file for this business.',
    'auditor.file.last_audit': 'Last audit {date} · {kind} · {by}',
    'auditor.file.kind.flash': 'Flash Audit',
    'auditor.file.kind.monthly': 'Monthly report',
    'auditor.file.flags': 'Flags on file',
    'auditor.file.no_flags': 'No flags on file.',
    'auditor.audit.head_title': '{business} · audit',
    'auditor.audit.label': '{business} audit',
    'auditor.audit.eyebrow_flash': 'Field Flash Audit',
    'auditor.audit.eyebrow_monthly': 'Monthly report · audit',
    'auditor.audit.steps': 'Audit steps',
    'auditor.audit.step.review': 'Review',
    'auditor.audit.step.check_in': 'Check-in',
    'auditor.audit.step.photos': 'Photos',
    'auditor.audit.step.ledger': 'Ledger',
    'auditor.audit.step.seal': 'Seal',
    'auditor.audit.step.statements': 'Statements',
    'auditor.audit.step.count': 'Count & cash',
    'auditor.audit.step.cash_sales': 'Cash sales',
    'auditor.audit.step.costs': 'Costs',
    'auditor.audit.step.history': 'History',
    'auditor.audit.step.premises': 'Premises',
    'auditor.audit.step.people': 'People',
    'auditor.audit.step.registration': 'Registration',
    'auditor.audit.step.trading': 'Trading start',
    'auditor.audit.step.available': 'Money now',
    'auditor.audit.step.reason': 'Reason',
    'auditor.audit.step.drawings': 'Drawings',
    'auditor.audit.step.loans': 'Other loans',
    'auditor.audit.step.differences': 'Differences',
    'auditor.audit.step.staff': 'Staff',
    'auditor.audit.step.expiries': 'Expiry dates',
    'auditor.audit.step.loan_use': 'Loan money',
    'auditor.audit.step.changes': 'Changes',
    'auditor.audit.continue': 'Continue',
    'auditor.audit.to_seal': 'Review & seal',
    'auditor.audit.start_count': 'Start the count',
    'auditor.audit.to_photos': 'Continue to photos',
    'auditor.audit.explain_differences': 'Explain the difference',
    'auditor.audit.back': 'Back',
    'auditor.audit.back_to_jobs': 'Back to jobs',
    'auditor.audit.offline':
        "You're offline. Nothing is lost: what you typed stays on this page, and the capture app keeps your evidence encrypted and syncs it when you reconnect.",
    'auditor.audit.variance': 'Variance',
    'auditor.audit.within_tolerance': 'Within tolerance',
    'auditor.audit.outside_tolerance': 'Variance exceeds tolerance',
    'auditor.capture.title': 'Captured in the Rozine capture app',
    'auditor.capture.body':
        "Photos and your on-site check-in are taken in the capture app, never on the web. Each item's capture time, position and device check are shown exactly as the server records them.",
    'auditor.capture.open': 'Open the capture app',
    'auditor.capture.status.not_started':
        'Capture app not opened on this job yet',
    'auditor.capture.status.capturing':
        'Capturing on your phone · {received} of {expected} received',
    'auditor.capture.status.syncing':
        'Syncing · {received} of {expected} received',
    'auditor.capture.status.complete': 'All {expected} items received',
    'auditor.capture.attention.no_signal':
        'No signal — the capture app keeps everything encrypted and syncs when you reconnect',
    'auditor.capture.attention.storage_full':
        "Your phone's storage is full — free space so the capture app can keep capturing",
    'auditor.capture.attention.upload_failed':
        'Upload failed — open the capture app to retry',
    'auditor.capture.last_sync': 'Last sync {when}',
    'auditor.checkin.title': 'Check in on site',
    'auditor.checkin.lead':
        "Confirm you're physically at the business. Your location is logged with the audit.",
    'auditor.checkin.waiting': 'Waiting for your check-in',
    'auditor.checkin.position': '{position} · ±{accuracy} m',
    'auditor.checkin.done': 'Checked in on site · {time}',
    'auditor.checkin.open': 'Check in with the capture app',
    'auditor.checkin.review_title': 'This check-in goes to review',
    'auditor.checkin.review_body':
        "The location wasn't accurate enough to confirm. Carry on; Audit Operations reviews it.",
    'auditor.photos.title': 'Geo-tagged site photos',
    'auditor.photos.lead':
        'Captured live in the capture app — gallery uploads are disabled to prevent spoofing. {captured} of {required} required captured.',
    'auditor.photos.extras': {
        one: 'Plus {count} extra photo.',
        other: 'Plus {count} extra photos.',
    },
    'auditor.photos.grid': 'Site photos',
    'auditor.photos.pending': 'Not captured yet',
    'auditor.photos.captured': 'Captured',
    'auditor.photos.untitled': 'Untitled',
    'auditor.photos.add': 'Add photo',
    'auditor.photos.titles': 'Title your extra photos',
    'auditor.photos.extra': 'Extra {n}',
    'auditor.photos.left': '{count} left',
    'auditor.photos.placeholder':
        'What this shows — e.g. cold room #2 at capacity',
    'auditor.ledger.title': 'Inventory & ledger sign-off',
    'auditor.ledger.lead':
        'Enter the inventory value you counted. We compare it to the reported figure — a variance over {tolerance} is flagged.',
    'auditor.ledger.reported': 'Reported inventory',
    'auditor.ledger.observed': 'Observed on site · stock value (RWF)',
    'auditor.ledger.observed_placeholder': 'e.g. 42,000,000',
    'auditor.ledger.attachments': 'Ledger book attachments',
    'auditor.ledger.none': 'None attached',
    'auditor.ledger.accepted': '{parsed} of {count} accepted',
    'auditor.ledger.rules':
        'Upload the original ledger as a PDF or CSV (up to 10 MB). A scanned ledger can be a PDF; a scan without text is marked for manual source review.',
    'auditor.ledger.doc.scanning': 'Checking … {detail}',
    'auditor.ledger.doc.scanning_hint':
        'Reading a ledger usually takes about a minute. This page updates on its own.',
    'auditor.ledger.doc.parsed': 'Accepted · {detail}',
    'auditor.ledger.doc.failed': 'Rejected · {detail}',
    'auditor.ledger.reading': 'Reading the document',
    'auditor.ledger.rescan': 'Re-scan this document',
    'auditor.ledger.file_input': 'Ledger document file',
    'auditor.ledger.attach': 'Attach the ledger (PDF or CSV)',
    'auditor.ledger.attach_another': 'Add another ledger document',
    'auditor.ledger.reconciles':
        'Secondary paper ledgers and receipts reconcile with the digital statements.',
    'auditor.ledger.reconciles_blocked':
        'Attach and pass at least one ledger document first.',
    'auditor.statements.title': 'Read the month',
    'auditor.statements.lead':
        'What the bank, MoMo and POS statements on file report for the period. Nothing to fill in here.',
    'auditor.statements.unavailable':
        "Statements for this period aren't on file yet",
    'auditor.statements.parsed': 'Parsed from bank & MoMo statements',
    'auditor.statements.inflow': 'Gross inflow',
    'auditor.statements.outflow': 'Gross outflow',
    'auditor.statements.net': 'Net cash',
    'auditor.statements.cover': 'Liquidity cover',
    'auditor.statements.view': 'View',
    'auditor.count.title': 'Count & cash',
    'auditor.count.lead':
        'Tick the proof you actually saw, then enter what you observed. We compare each figure to the statements on file — no figure here comes from the business.',
    'auditor.count.financial': 'Financial proof',
    'auditor.count.vault': 'Evidence vault',
    'auditor.count.cash': 'Observed on site · cash (RWF)',
    'auditor.count.cash_hint':
        'Statements show {amount} · tolerance {tolerance}',
    'auditor.count.cash_no_statement':
        'No statement balance on file for this period.',
    'auditor.count.period': 'Statement period',
    'auditor.count.account': 'Account / MoMo ref',
    'auditor.count.inventory': 'Inventory proof',
    'auditor.count.stock': 'Observed on site · stock (units)',
    'auditor.count.units': 'units',
    'auditor.count.stock_hint': 'Reported stock: {units} units',
    'auditor.count.stock_no_baseline':
        'No reported stock baseline for this period.',
    'auditor.count.stock_tolerance': 'Stock tolerance: {units} units',
    'auditor.count.operational': 'Operational status',
    'auditor.count.status.active': 'Active',
    'auditor.count.status.suspended': 'Suspended',
    'auditor.count.status.restricted': 'Restricted',
    'auditor.seal.title': 'Sign off & seal',
    'auditor.seal.lead':
        'Your findings are attributed to your ICPAR licence and published to holders once the business has had 24 hours to dispute them.',
    'auditor.seal.note': 'Assessment note',
    'auditor.seal.note_optional': 'Optional',
    'auditor.seal.note_required': 'Required',
    'auditor.seal.note_done': 'Required · done',
    'auditor.seal.note_placeholder': 'Say what you saw and why',
    'auditor.seal.note_count': '{count} / {max}',
    'auditor.seal.preview': 'Preview findings',
    'auditor.seal.suggest': 'Request changes',
    'auditor.seal.suggest_lead':
        "{business}'s filing goes back to the business to correct and resubmit. Choose the reason and state the facts.",
    'auditor.seal.suggest_placeholder':
        'e.g. the September cash count sheet is unsigned',
    'auditor.seal.suggest_submit': 'Request changes',
    'auditor.seal.reject': 'Reject filing',
    'auditor.seal.reject_lead':
        "This version of {business}'s filing can't be verified. Choose the reason and state the facts — this concerns the filing, not the business's credit, and its evidence and history are kept.",
    'auditor.seal.reject_placeholder':
        "What you checked and what couldn't be verified",
    'auditor.seal.reject_submit': 'Reject filing',
    'auditor.seal.findings_eyebrow': 'Factual findings · {version}',
    'auditor.seal.digest': 'Pending digest',
    'auditor.seal.digest_note':
        'Finalised when your ICPAR seal is applied. The signed PDF is compiled by Rozine and released to holders after the business approves.',
    'auditor.seal.apply': 'Re-authenticate to seal',
    'auditor.seal.submit': 'Apply ICPAR licence seal',
    'auditor.sealed.title': 'Sealed and filed',
    'auditor.sealed.body':
        'The report is sealed and can no longer be edited. {party} can dispute it until {date}; it publishes to holders after that.',
    'auditor.sealed.timeline': 'Filing progress',
    'auditor.sealed.stage.sealed': 'Sealed by you',
    'auditor.sealed.stage.cosigned': 'Business co-signature',
    'auditor.sealed.stage.published': 'Published to holders',
    'auditor.sealed.cosign.pending': 'Waiting',
    'auditor.sealed.cosign.signed': 'Signed',
    'auditor.sealed.cosign.declined': 'Disputed',
    'auditor.sealed.cosign.overdue': 'Overdue',
    'auditor.sealed.seal': 'Seal digest',
    'auditor.sealed.licence':
        'Sealed under licence {licence}. The original stays on the record; any correction is a linked amendment.',
    'auditor.sealed.amend': 'Start a linked amendment',
    'auditor.portfolio.head_title': 'Portfolio',
    'auditor.portfolio.title': 'Portfolio',
    'auditor.portfolio.lead':
        'You earn two ways: verification and monitoring on the files you grade, and origination commission on the deals you bring in.',
    'auditor.portfolio.cpa_card': 'Your CPA card',
    'auditor.portfolio.cpa_card_sub': 'Proof you are ours',
    'auditor.portfolio.sourced.title': 'Deals you sourced',
    'auditor.portfolio.sourced.tag': 'Origination',
    'auditor.portfolio.sourced.empty':
        'Deals you bring in earn origination commission from repayments. A different CPA verifies them, so your commission never depends on the grade you would have given.',
    'auditor.portfolio.earnings.title': 'Verification earned · this month',
    'auditor.portfolio.earnings.managed': 'Managed deals',
    'auditor.portfolio.earnings.next_payout': 'Next payout',
    'auditor.portfolio.yield.title': 'Yield-share',
    'auditor.portfolio.yield.empty':
        'Yield-share payouts appear here once they are paid.',
    'auditor.portfolio.managed.title': 'Managed deals',
    'auditor.portfolio.managed.groups': 'Managed deal groups',
    'auditor.portfolio.managed.group.active': 'Active portfolio',
    'auditor.portfolio.managed.group.raising': 'Raising',
    'auditor.portfolio.managed.filter': 'Raise status',
    'auditor.portfolio.managed.chip.all': 'All',
    'auditor.portfolio.managed.chip.live': 'Live',
    'auditor.portfolio.managed.chip.failed': 'Failed',
    'auditor.portfolio.managed.raising_empty':
        'No raises from the businesses you audited in this view.',
    'auditor.portfolio.managed.raised': 'Raised',
    'auditor.portfolio.managed.target': 'Target',
    'auditor.portfolio.managed.investors': 'Investors',
    'auditor.portfolio.managed.count': '{count} total',
    'auditor.portfolio.managed.sub': '{district} · credited {date}',
    'auditor.portfolio.managed.funded': 'Funded',
    'auditor.portfolio.managed.raise': 'Raise',
    'auditor.portfolio.managed.fee': 'Platform fee',
    'auditor.portfolio.managed.share': 'Your 40%',
    'auditor.portfolio.managed.empty':
        "No managed deals yet. Pass a Flash Audit to become a business's account manager.",
    'auditor.calendar.title': 'Audit calendar',
    'auditor.calendar.lead': 'Every monthly verification you owe, and when.',
    'auditor.calendar.previous': 'Previous month',
    'auditor.calendar.next': 'Next month',
    'auditor.calendar.legend.soon': 'Due within 5 days',
    'auditor.calendar.legend.scheduled': 'Scheduled',
    'auditor.calendar.legend.passed': 'Passed',
    'auditor.calendar.day_due_one': '1 verification due',
    'auditor.calendar.day_due_other': '{count} verifications due',
    'auditor.calendar.close': 'Close',
    'auditor.calendar.soon_one': '1 verification due within 5 days',
    'auditor.calendar.soon_other': '{count} verifications due within 5 days',
    'auditor.calendar.soon_body_one':
        'File by the due date: {business}, due {date}.',
    'auditor.calendar.soon_body_other':
        'File each by its due date. The first is {business}, due {date}.',
    'auditor.calendar.clear': 'Nothing due in the next five days',
    'auditor.calendar.clear_next':
        'You are clear. The next filing is {business} on {date}.',
    'auditor.calendar.clear_none':
        'You are clear. The next filing is not scheduled yet.',
    'auditor.calendar.due_in': 'Due in {month}',
    'auditor.calendar.count_one': '1 deal',
    'auditor.calendar.count_other': '{count} deals',
    'auditor.calendar.empty': 'Nothing due in this month.',
    'auditor.calendar.partial': 'Some assigned work is not shown here',
    'auditor.calendar.partial_body':
        'This calendar shows your latest assignments only. Open Jobs to check every verification you owe.',
    'auditor.calendar.partial_empty':
        'Nothing due this month among your latest assignments.',
    'auditor.calendar.reports_partial':
        'Only your latest filed reports are shown here, so a month may be missing some.',
    'auditor.calendar.open_jobs': 'Open Jobs',
    'auditor.calendar.share': 'Your share',
    'auditor.calendar.on_time_by': 'On-time by',
    'auditor.calendar.due_today': 'Due today',
    'auditor.calendar.in_days_one': 'In 1 day',
    'auditor.calendar.in_days_other': 'In {count} days',
    'auditor.calendar.overdue_one': 'Overdue 1 day',
    'auditor.calendar.overdue_other': 'Overdue {count} days',
    'auditor.calendar.monthly': 'Monthly verification',
    'auditor.calendar.filed_on': '{title} · filed {date}',
    'auditor.conflict.title': 'Declare an interest',
    'auditor.conflict.none_assigned':
        'You have no files assigned to verify right now.',
    'auditor.conflict.options_one': 'Declare on your 1 assigned file',
    'auditor.conflict.options_other':
        'Declare on any of your {count} assigned files',
    'auditor.conflict.on_record': 'On the record',
    'auditor.conflict.business_on_record': 'Business on record',
    'auditor.conflict.assignment_ref': 'Ref. {reference}',
    'auditor.conflicts.head_title': 'Your conflicts',
    'auditor.conflicts.title': 'Your declared conflicts',
    'auditor.conflicts.lead':
        'Every conflict you have declared, as it was recorded. Each one stopped your work on that assignment, and only your own receipt remains.',
    'auditor.conflicts.empty': 'You have not declared any conflicts.',
    'auditor.conflicts.page_empty':
        'Nothing to show on this page. Earlier declarations may follow.',
    'auditor.reports.status.awaiting_cosign': 'In dispute window',
    'auditor.reports.status.published': 'Published',
    'auditor.reports.status.late': 'Late',
    'auditor.reports.status.rejected': 'Rejected',
    'auditor.reports.flash': 'Flash Audit',
    'auditor.reports.monthly': '{month} report',
    'auditor.reports.late_by': '{title} · filed {days} days late',
    'auditor.reports.locked': 'Report access is paused.',
    'auditor.reports.review_terms': 'Review the engagement terms.',
    'auditor.reports.district': 'District',
    'auditor.reports.amend': 'Start a linked amendment →',
    'auditor.profile.head_title': 'Profile',
    'auditor.profile.title': 'Profile',
    'auditor.profile.menu': 'Profile sections',
    'auditor.profile.section.accreditation': 'Accreditation',
    'auditor.profile.section.availability': 'Availability & coverage',
    'auditor.profile.section.earnings': 'Earnings',
    'auditor.profile.section.contact': 'Personal & contact',
    'auditor.profile.section.payout': 'Payout bank account',
    'auditor.profile.section.telemetry': 'Audit-the-Auditor telemetry',
    'auditor.profile.section.security': 'Security & devices',
    'auditor.profile.section.learn': 'Auditor Academy',
    'auditor.profile.section.legal': 'Terms & legal',
    'auditor.profile.section.independence': 'Independence',
    'auditor.independence.section': 'Independence',
    'auditor.independence.section_sub':
        'Your independence declaration for each business you have audited. Update one any time; every version is kept.',
    'auditor.independence.empty':
        'You declare your independence when you accept your first job at a business. Your declarations show here.',
    'auditor.independence.title': 'Independence at {business}',
    'auditor.independence.lead':
        'Before your first job at a business, tell us about any ties to it. It takes a minute.',
    'auditor.independence.confirm_title_lead':
        'You declared your independence here before.',
    'auditor.independence.confirm_lead':
        'Your declaration from {date} says you have no ties to this business.',
    'auditor.independence.unchanged': 'Nothing has changed since then',
    'auditor.independence.something_changed': 'Something changed',
    'auditor.independence.accept': 'Accept the job',
    'auditor.independence.changed':
        'This business changed its directors or owners since you last declared, so declare again.',
    'auditor.independence.conflict_note':
        'A “yes” means you can’t audit this business. Declare the conflict and the job goes to the next partner. Your declaration is kept on your record.',
    'auditor.independence.note': 'Anything to add (optional)',
    'auditor.independence.note_placeholder':
        'e.g. I audited a supplier of theirs in 2025.',
    'auditor.independence.cancel': 'Cancel',
    'auditor.independence.declare_conflict': 'Declare the conflict',
    'auditor.independence.question.financial_interest':
        'Do you or your family hold a financial interest in this business?',
    'auditor.independence.question.role_tie':
        'Have you held a role at this business in the last 24 months?',
    'auditor.independence.question.family_or_business':
        'Do you have family or business ties to its owners or directors?',
    'auditor.independence.question.other': 'Any other conflict of interest?',
    'auditor.independence.yes': 'Yes',
    'auditor.independence.no': 'No',
    'auditor.independence.update_title':
        'Update your declaration for {business}',
    'auditor.independence.update_lead':
        'Your answers are saved as a new version. If you now have a conflict, you’ll stop getting this business’s audits.',
    'auditor.independence.save_failed': 'We could not save that. Try again.',
    'auditor.independence.save': 'Save declaration',
    'auditor.independence.blocked': 'Compliance has blocked you here',
    'auditor.independence.conflict': 'Conflict declared',
    'auditor.independence.clear': 'No conflict',
    'auditor.independence.stale': 'Owners changed: declare again',
    'auditor.independence.update': 'Update',
    'auditor.profile.contact.title': 'Personal & contact',
    'auditor.profile.contact.phone': 'Phone',
    'auditor.profile.contact.email': 'Email',
    'auditor.profile.contact.address': 'Address',
    'auditor.profile.contact.district': 'District of operation',
    'auditor.profile.contact.not_provided': 'Not provided',
    'auditor.profile.telemetry.title': 'Audit-the-Auditor telemetry',
    'auditor.profile.telemetry.clock_expiries': 'Clock expiries',
    'auditor.profile.telemetry.clock_expiries_sub':
        'Accepted audits that hit 0:00',
    'auditor.profile.telemetry.variance': 'Variance accuracy',
    'auditor.profile.telemetry.variance_sub':
        'Average gap against the backend analysis',
    'auditor.profile.telemetry.on_time': 'On-time closing',
    'auditor.profile.telemetry.jobs_done': {
        one: '{count} job completed',
        other: '{count} jobs completed',
    },
    'auditor.profile.telemetry.strikes': 'Quality strikes',
    'auditor.profile.telemetry.strikes_sub': 'Disputes upheld against you',
    'auditor.profile.telemetry.defended': 'Disputes defended',
    'auditor.profile.telemetry.defended_sub': 'Desk review confirmed your work',
    'auditor.profile.telemetry.first_note': 'First commercial paper defaults',
    'auditor.profile.telemetry.first_note_sub':
        'Deals defaulting on their first commercial paper',
    'auditor.profile.telemetry.note':
        'Rozine monitors partner performance to protect investor capital. A metric shows a dash until it is measured.',
    'auditor.profile.security.title': 'Security & devices',
    'auditor.profile.security.two_factor': 'Two-factor authentication',
    'auditor.profile.security.two_factor_on':
        'On · authenticator app code at sign-in',
    'auditor.profile.security.two_factor_off':
        'Off · add an authenticator app code at sign-in',
    'auditor.profile.security.password': 'Change password',
    'auditor.profile.legal.title': 'Terms & legal',
    'auditor.profile.legal.engagement': 'Engagement terms',
    'auditor.profile.legal.platform': 'Rozine’s terms and policies',
    'auditor.profile.legal.current':
        'Accepted · the platform MSA and agreed procedures',
    'auditor.profile.legal.required': 'Needs your acceptance',
    'auditor.profile.legal.unavailable': "Can't be read right now",
    'auditor.profile.earnings.title': 'Earnings',
    'auditor.profile.earnings.lead':
        'Everything you have earned this month, every line, and exactly how it was worked out.',
    'auditor.profile.earnings.this_month': 'Earned in {month}',
    'auditor.profile.earnings.total': 'Earned in total',
    'auditor.profile.earnings.sources': 'Where it came from',
    'auditor.profile.earnings.platform_fee': 'Platform fee share',
    'auditor.profile.earnings.platform_fee_rule':
        'Your share of any platform fee is credited when a raise you audited is paid out.',
    'auditor.profile.earnings.earnings_fee': 'Earnings fee share',
    'auditor.profile.earnings.earnings_fee_rule':
        '25% of the earnings fee on each monthly payout to investors. Starts with the first payout.',
    'auditor.profile.earnings.lines': 'Every line this month',
    'auditor.profile.earnings.line_count': {
        one: '{count} line',
        other: '{count} lines',
    },
    'auditor.profile.earnings.empty':
        'Nothing earned yet this month. A line appears the moment a raise you audited is paid out.',
    'auditor.profile.earnings.basis':
        'Raise {raise} · platform fee {fee} · your share {amount}',
    'auditor.profile.pending.payout_title': 'No payout account yet',
    'auditor.profile.pending.payout_body':
        'The bank account your earnings are paid to will show here.',
    'auditor.profile.pending.legal_title': 'Coming to the app soon',
    'auditor.profile.pending.legal_body':
        'Your engagement terms will be readable here.',
    'auditor.profile.on_time': 'On-time',
    'auditor.profile.jobs': 'Jobs',
    'auditor.profile.since': 'Since',
    'auditor.accreditation.title': 'Accreditation',
    'auditor.accreditation.licence_line': 'Licence {licence} · expires {date}',
    'auditor.accreditation.badge.active': '✓ Active',
    'auditor.accreditation.badge.expired': 'Expired',
    'auditor.accreditation.badge.suspended': 'Suspended',
    'auditor.accreditation.badge.pending': 'Renewal pending',
    'auditor.accreditation.standing': 'Days of standing left',
    'auditor.accreditation.days_left': '{count} days until renewal is due',
    'auditor.accreditation.expired_ago': 'Expired {count} days ago',
    'auditor.accreditation.pending_title': 'Renewal under review',
    'auditor.accreditation.pending_line':
        '{id} · licence {licence} to {date}, submitted {submitted}. Rozine staff clear it against the ICPAR register.',
    'auditor.accreditation.withdraw': 'Withdraw',
    'auditor.accreditation.rejected_title': 'Renewal declined',
    'auditor.accreditation.rejected_line':
        '{id} was declined — {reason}. Correct the details and submit again.',
    'auditor.accreditation.renew': 'Renew accreditation',
    'auditor.accreditation.licence_label': 'Licence number',
    'auditor.accreditation.licence_placeholder': 'ICPAR/CPA/0000',
    'auditor.accreditation.expiry_label': 'New expiry date',
    'auditor.accreditation.certificate_label': 'Licence certificate',
    'auditor.accreditation.certificate_drop': 'Drop the ICPAR certificate',
    'auditor.accreditation.submit': 'Submit for review',
    'auditor.availability.title': 'Availability & coverage',
    'auditor.availability.accepting_sub':
        'You appear in the dispatch pool and can be offered flash audits.',
    'auditor.availability.paused_sub':
        'No new jobs are offered. Accepted jobs still run their clock.',
    'business.rating.page_title': 'Financial health',
    'business.rating.page_subtitle':
        'Your score, capacity and verified financials.',
    'business.rating.title': 'Rozine internal score',
    'business.rating.out_of': 'out of 5',
    'business.rating.explainer':
        "Each audited monthly report updates this. A higher score unlocks more capacity and lower rates on your next raise. It is Rozine's own internal score, not a credit rating from a licensed credit rating agency.",
    'business.rating.drift': 'Rated {audited} at audit — now {now}',
    'business.rating.refused':
        'The rating engine could not rate this business yet',
    'business.rating.factors': 'Score breakdown',
    'business.rating.factor.financial_health': 'Financial health',
    'business.rating.factor.repayment_history': 'Repayment history',
    'business.rating.factor.statement_consistency': 'Statement consistency',
    'business.rating.factor.track_record': 'Track record',
    'business.rating.sizing.title': 'How your capacity is sized',
    'business.rating.sizing.cash': 'Cash you keep a month',
    'business.rating.sizing.cash_note':
        'After owner drawings and the debts you already pay',
    'business.rating.sizing.cover': 'Cover kept',
    'business.rating.sizing.cover_note':
        'Every monthly payment must be covered {cover} times by that cash',
    'business.rating.sizing.cover_value': '{cover}×',
    'business.rating.sizing.term': 'Term and rate sized on',
    'business.rating.sizing.priced_on':
        'From your last offer, priced on {date}. A new raise is priced at the rates in force when you apply.',
    'business.rating.sizing.term_value': '{months} months · {rate}% flat',
    'business.rating.sizing.explainer':
        'Your capacity is what the cash your business keeps each month can repay with that margin of safety, capped by the lowest of the three limits above. Nobody at Rozine sets this number by hand. Headroom is that capacity less the raises you have signed since it was sized; every new application is sized again on fresh statements.',
    'business.rating.limits': 'Three limits · the lowest one applies',
    'business.rating.limit.cash_flow': 'What your cash carries',
    'business.rating.limit.cash_flow_detail':
        'Repaid at {cover}× cover over {months} months',
    'business.rating.limit.cash_flow_lift':
        'Keep more cash each month, or choose a longer term',
    'business.rating.limit.exposure': 'Exposure limit',
    'business.rating.limit.exposure_detail':
        '{limit} (35% of a year’s revenue) less {committed} you already owe',
    'business.rating.limit.exposure_detail_other':
        '{limit} (35% of a year’s revenue) less {committed} you already owe, {other} of it other loans on your verified statements',
    'business.rating.limit.exposure_lift':
        'Grow your revenue, or repay what you owe',
    'business.rating.limit.repeat_growth':
        'Growth on your last commercial paper',
    'business.rating.limit.repeat_growth_detail':
        '1.5× the {last} commercial paper you last repaid in full',
    'business.rating.limit.repeat_growth_lift':
        'Repay this raise in full to grow the next one',
    'business.rating.limit.policy_max': 'Policy maximum',
    'business.rating.limit.policy_max_detail':
        'Hard ceiling on any single raise',
    'business.rating.limit.policy_max_lift': 'None — this is absolute',
    'business.rating.limit.yours': 'This is your limit',
    'business.rating.approved': 'Approved capacity',
    'business.rating.bound': 'What is limiting you: {limit}',
    'business.rating.lift': 'To raise it — {how}',
    'business.rating.headroom': 'Headroom available',
    'business.rating.headroom_note': 'You can raise this much more now.',
    'business.rating.headroom_note_none':
        'No new raise is possible yet: what is left is below the minimum raise.',
    'business.rating.headroom_note_waiting':
        'The most your next raise could be, once it opens. Your Home page says when.',
    'business.rating.raise': 'Raise',
    'business.rating.financials': 'Verified financials',
    'business.rating.sources': 'Bank · MoMo',
    'business.rating.financial.revenue': 'Avg monthly rev.',
    'business.rating.financial.ebitda': 'Net cash / month',
    'business.rating.financial.margin': 'Net margin',
    'business.rating.financial.outstanding': 'Outstanding',
    'business.repayments.title': 'Repayments',
    'business.repayments.notes.label': 'Your repaying papers',
    'business.repayments.progress': 'Repayment progress',
    'business.repayments.payments': '{made} / {total} payments',
    'business.repayments.remaining': 'Remaining',
    'business.repayments.total': 'Total',
    'business.repayments.schedule': 'Repayment schedule',
    'business.repayments.late.title': 'If a payment is late',
    'business.repayments.issued.lede': '{title} · as issued',
    'business.repayments.issued.principal': 'Principal',
    'business.repayments.issued.return': 'Return',
    'business.repayments.issued.total': 'Total to repay',
    'business.visit_ready.title': 'Get ready for this month’s visit',
    'business.visit_ready.lede':
        'Your next repayment is due on {due}. Your CPA visits between {from} and {by}, and will ask for the items below. Tick each one when it is ready.',
    'business.visit_ready.progress': '{done} of {total} ready',
    'business.visit_ready.shows': 'Must show: {text}',
    'business.visit_ready.where': 'Where to get it: {text}',
    'business.visit_ready.failed':
        'We couldn’t save that tick. Check your connection and try again.',
    'business.visit_ready.footer':
        'The CPA sees these on the visit; investors only ever see the sealed report. The 10 transactions the CPA will check are shown here 3 days before the visit. Uploading early is optional.',
    'business.visit_ready.item.bank_statements.title':
        'Bank and mobile money statements',
    'business.visit_ready.item.bank_statements.shows':
        'every account’s money in and out for last month',
    'business.visit_ready.item.bank_statements.where':
        'your bank or mobile money app (download the monthly statement)',
    'business.visit_ready.item.cash_and_stock.title':
        'Cash and stock ready to count',
    'business.visit_ready.item.cash_and_stock.shows':
        'the cash on hand and the stock on the premises on the day',
    'business.visit_ready.item.cash_and_stock.where':
        'your till, safe and store room',
    'business.visit_ready.item.sales_records.title':
        'Record of cash sales not banked',
    'business.visit_ready.item.sales_records.shows':
        'cash sales kept or spent before reaching the bank',
    'business.visit_ready.item.sales_records.where':
        'your sales book or receipt book',
    'business.visit_ready.item.cost_receipts.title':
        'Receipts and invoices for costs',
    'business.visit_ready.item.cost_receipts.shows':
        'what you spent on stock, staff, premises, transport, taxes and other costs',
    'business.visit_ready.item.cost_receipts.where':
        'your suppliers, landlord and RRA receipts',
    'business.visit_ready.item.owner_payments.title':
        'Record of money paid to owners',
    'business.visit_ready.item.owner_payments.shows':
        'what the owners took out of the business last month',
    'business.visit_ready.item.owner_payments.where':
        'your cash book or bank statement',
    'business.visit_ready.item.loan_papers.title': 'Papers for other loans',
    'business.visit_ready.item.loan_papers.shows':
        'each other lender, what is still owed and the monthly payment',
    'business.visit_ready.item.loan_papers.where':
        'your loan agreements or lender statements',
    'business.visit_ready.item.rssb_total.title': 'RSSB total page',
    'business.visit_ready.item.rssb_total.shows':
        'the number of staff declared, with names covered',
    'business.visit_ready.item.rssb_total.where':
        'your RSSB declaration (the total page only)',
    'business.visit_ready.item.tax_clearance.title':
        'Tax clearance certificate',
    'business.visit_ready.item.tax_clearance.shows': 'the date it expires',
    'business.visit_ready.item.tax_clearance.where':
        'RRA, or your copy of the certificate',
    'business.visit_ready.item.rssb_clearance.title':
        'RSSB clearance certificate',
    'business.visit_ready.item.rssb_clearance.shows': 'the date it expires',
    'business.visit_ready.item.rssb_clearance.where':
        'RSSB, or your copy of the certificate',
    'business.visit_ready.item.loan_use_proof.title':
        'Proof of how the loan money was used',
    'business.visit_ready.item.loan_use_proof.shows':
        'what the Rozine money paid for',
    'business.visit_ready.item.loan_use_proof.where':
        'the invoices or receipts for what you bought',
    'business.visit_ready.item.change_papers.title': 'Papers for any changes',
    'business.visit_ready.item.change_papers.shows':
        'any new debt, change of director or owner, or legal claim since the last visit',
    'business.visit_ready.item.change_papers.where':
        'contracts, board minutes or court papers',
    'business.visit_ready.item.premises_access.title': 'Access for photos',
    'business.visit_ready.item.premises_access.shows':
        'the premises and stock, so the CPA can take photos in the app',
    'business.visit_ready.item.premises_access.where':
        'someone on site to open up on the day',
    'business.repayments.issued.split':
        'Principal {principal} · return {return}',
    'business.repayments.issued.note':
        'Each instalment is principal plus return, due on the date shown. Payments, late charges and receipts will show here once repayments open.',
    'business.repayments.none.title': 'Nothing to repay yet',
    'business.repayments.none.body':
        'Repayments start once a raise is funded and paid out to you. Its schedule, what is due and every payment will show here.',
    'business.servicing.repay.state.current': 'Current',
    'business.servicing.repay.state.due_today': 'Due today',
    'business.servicing.repay.state.overdue': 'Overdue',
    'business.servicing.repay.state.repaid': 'Repaid',
    'business.servicing.repay.state.defaulted': 'In default',
    'business.servicing.repay.instalments_left': {
        one: '{count} instalment left',
        other: '{count} instalments left',
    },
    'business.servicing.repay.repaid':
        'This commercial paper is fully repaid. Thank you.',
    'business.servicing.repay.due_title': 'Due now',
    'business.servicing.repay.due_today': 'Due today',
    'business.servicing.repay.dpd': {
        one: '{count} day past due',
        other: '{count} days past due',
    },
    'business.servicing.repay.next_title': 'Next instalment · #{index}',
    'business.servicing.repay.due_on': 'Due {date}',
    'business.servicing.repay.next_late_fee':
        'If it is still unpaid on {date}, a late fee of about {amount} is added. This is a projection.',
    'business.servicing.repay.autocollect':
        "We'll collect it from your Rozine wallet on {date}.",
    'business.servicing.repay.autocollect_off':
        'Automatic collection from your wallet is off.',
    'business.servicing.repay.restriction.ARREARS':
        "In arrears since {date}. Your commercial papers can't be traded until it is paid.",
    'business.servicing.repay.restriction.RESTRICTION_ACTIVE':
        'Restricted since {date}. You can still repay.',
    'business.servicing.repay.part.principal': 'Principal',
    'business.servicing.repay.part.return': 'Return',
    'business.servicing.repay.part.late_fees': 'Late fees',
    'business.servicing.repay.part.rozine_fee': 'Rozine fee',
    'business.servicing.repay.part.total': 'Total',
    'business.servicing.repay.pay_title': 'Pay from your wallet',
    'business.servicing.repay.option.due_now': "What's due now",
    'business.servicing.repay.option.next_instalment': 'Next instalment early',
    'business.servicing.repay.option_note.due_now':
        'Pays instalment {list}, with any late fees.',
    'business.servicing.repay.option_note.next_instalment':
        "Pays instalment {list} early, at its scheduled amount. There's no discount for paying early.",
    'business.servicing.repay.wallet_has':
        'Your wallet has {amount} available.',
    'business.servicing.repay.confirm_title': 'Confirm this payment',
    'business.servicing.repay.confirm_body.due_now':
        "{amount} leaves your wallet for instalment {list}, with any late fees. It goes to your investors and can't be undone.",
    'business.servicing.repay.confirm_body.next_instalment':
        "{amount} leaves your wallet to pay instalment {list} early. There's no discount for paying early, and it can't be undone.",
    'business.servicing.repay.confirm_cancel': 'Cancel',
    'business.servicing.repay.confirm_cta': 'Confirm {amount}',
    'business.servicing.repay.pay_cta': 'Pay {amount}',
    'business.servicing.repay.short':
        "There isn't enough in your wallet for this payment.",
    'business.servicing.repay.top_up': 'Add money to your wallet',
    'business.servicing.repay.receipt_title': 'Payment recorded',
    'business.servicing.repay.allocating': 'Being shared with your investors',
    'business.servicing.repay.allocated': {
        one: 'Shared with {count} investor',
        other: 'Shared with {count} investors',
    },
    'business.servicing.repay.unapplied':
        "{amount} wasn't needed and stays in your wallet.",
    'business.servicing.repay.receipt_done': 'Done',
    'business.servicing.repay.recent': 'Recent repayments',
    'business.servicing.repay.row.due': '#{index} · due {date}',
    'business.servicing.repay.row.paid_due':
        '#{index} · due {due} · paid {date}',
    'business.servicing.repay.early': 'Early',
    'business.servicing.repay.status.paid': 'Paid',
    'business.servicing.repay.status.processing': 'Processing',
    'business.servicing.repay.status.due': 'Due',
    'business.servicing.repay.status.partially_paid': 'Part paid',
    'business.servicing.repay.status.overdue': 'Overdue',
    'business.servicing.repay.status.upcoming': 'Upcoming',
    'business.servicing.repay.late_lines': 'Late fees on this instalment',
    'business.servicing.repay.late_line': '{step} · {date} · {status}',
    'business.servicing.repay.step.due_date': 'Due date missed',
    'business.servicing.repay.step.day_7': 'Day 7 unpaid',
    'business.servicing.repay.step.day_30': 'Day 30 unpaid',
    'business.servicing.repay.fee_status.projected': 'projected',
    'business.servicing.repay.fee_status.assessed': 'added',
    'business.servicing.repay.fee_status.partially_collected': 'part paid',
    'business.servicing.repay.fee_status.collected': 'paid',
    'business.servicing.repay.fee_status.waived': 'waived',
    'business.servicing.repay.step_rate': '+{percent}%',
    'business.servicing.repay.ladder_unavailable':
        "The late-fee policy isn't available right now, so no late fee is shown.",
    'business.servicing.repay.ladder_version': 'Late-fee policy {version}.',
    'business.audit_prep.title': 'Get ready for your audit',
    'business.monthly_figures.title': 'Monthly figures',
    'business.monthly_figures.intro':
        'Send what came in and went out in {month}. Your Audit Partner checks these figures at the visit, before {date}.',
    'business.monthly_figures.step': 'Step {current} of {total}',
    'business.monthly_figures.money_in.title': 'Money in for {month}',
    'business.monthly_figures.money_in.body':
        'All the money the business received in the month, in every account and in cash, in Rwandan francs.',
    'business.monthly_figures.money_in.label': 'Money in',
    'business.monthly_figures.costs.title': 'Costs for {month}',
    'business.monthly_figures.costs.body':
        'What the business spent in the month, in each of the six categories. Enter 0 where there was none.',
    'business.monthly_figures.costs.stock': 'Stock and materials',
    'business.monthly_figures.costs.staff': 'Staff pay',
    'business.monthly_figures.costs.premises': 'Rent and utilities',
    'business.monthly_figures.costs.transport': 'Transport',
    'business.monthly_figures.costs.taxes': 'Taxes and fees',
    'business.monthly_figures.costs.other': 'Other costs',
    'business.monthly_figures.costs.total': 'Total costs',
    'business.monthly_figures.costs.total_line': 'Total costs: {amount}',
    'business.monthly_figures.paid.title': 'Paid to owners in {month}',
    'business.monthly_figures.paid.body':
        'Money the owners took out of the business for themselves. Enter 0 if there was none.',
    'business.monthly_figures.paid.label': 'Paid to owners',
    'business.monthly_figures.forecast.title': 'Forecast for {forecast}',
    'business.monthly_figures.forecast.basis':
        'Pre-filled with your verified average for the last three months: {amount}.',
    'business.monthly_figures.forecast.no_basis':
        'Enter the money you expect to come in. There is no verified average yet.',
    'business.monthly_figures.forecast.label': 'Money in expected in {month}',
    'business.monthly_figures.forecast.order': 'Signed order',
    'business.monthly_figures.forecast.order_hint':
        'This forecast is more than 25% away from your verified average. Name the signed order behind it, for example "Order 114 from Simba Supermarket". Your Audit Partner sees it at the visit.',
    'business.monthly_figures.changes.title': 'Changes in {month}',
    'business.monthly_figures.changes.owners': 'Owners or directors changed',
    'business.monthly_figures.changes.premises':
        'Moved premises, or opened or closed a location',
    'business.monthly_figures.changes.borrowing': 'Took a new loan or credit',
    'business.monthly_figures.changes.customers':
        'Lost a main customer or supplier',
    'business.monthly_figures.changes.yes': 'Yes',
    'business.monthly_figures.changes.no': 'No',
    'business.monthly_figures.summary.title': 'Check and send',
    'business.monthly_figures.summary.line':
        '{month}: money in {money_in}, costs {costs}, paid to owners {paid}. Forecast for {forecast_month}: {forecast}.',
    'business.monthly_figures.summary.final':
        'Once sent, these figures are final for the month.',
    'business.monthly_figures.sent.title': 'Figures for {month}',
    'business.monthly_figures.sent.body':
        'Sent {date}. Your Audit Partner checks them at the visit.',
    'business.monthly_figures.back': 'Back',
    'business.monthly_figures.next': 'Next',
    'business.monthly_figures.send': 'Send figures',
    'business.monthly_figures.sending': 'Sending…',
    'business.audit_prep.figures.title': 'Send your monthly figures',
    'business.audit_prep.figures.body':
        'Six short screens, about 3 minutes. Your Audit Partner checks them at the visit.',
    'business.audit_prep.window_open': 'Audit window open',
    'business.audit_prep.next': 'Next audit',
    'business.audit_prep.first': 'Your first audit',
    'business.audit_prep.month': '{month} audit',
    'business.audit_prep.day_left': 'Day left',
    'business.audit_prep.days_left': 'Days left',
    'business.audit_prep.intro':
        'Notification received: Please prepare all bank statements, Mobile Money logs, and physical receipt books for your upcoming CPA visit.',
    'business.audit_prep.reassigned':
        'Your file moved from {from} to {to}, and your history moved with it.',
    'business.audit_prep.ready': 'Have this ready',
    'business.audit_prep.item.statements.title':
        'Bank statements & Mobile Money logs',
    'business.audit_prep.item.statements.body':
        'The full month, to the last day, ready for your CPA to review on site.',
    'business.audit_prep.item.stock.title': 'Stock counted and ledgers current',
    'business.audit_prep.item.stock.body':
        'Your Audit Partner does a physical count. A stale ledger reads as a variance and cuts your borrowing capacity.',
    'business.audit_prep.item.access.title':
        'Access to every bay, store and till',
    'business.audit_prep.item.access.body':
        'Anything locked or unreachable on the day is counted as missing.',
    'business.audit_prep.item.papers.title':
        'Till receipts and transactions reconciled',
    'business.audit_prep.item.papers.body':
        "Ensure all physical till receipts and digital transactions are reconciled for the CPA's on-site review.",
    'business.audit_prep.item.person.title': 'Someone with authority on site',
    'business.audit_prep.item.person.body':
        'They need a person who can open doors and answer for the numbers — not just staff on shift.',
    'business.audit_prep.how': 'How the audit runs',
    'business.audit_prep.flow.closes.title': 'Month closes',
    'business.audit_prep.flow.closes.body':
        'Your CPA opens the audit file for the period. Nothing is required from you to start it.',
    'business.audit_prep.flow.visit.title': 'On-site visit',
    'business.audit_prep.flow.visit.body':
        'Your assigned CPA will visit your premises to review records, reconcile cash flows, and generate the monthly audit report.',
    'business.audit_prep.flow.sealed.title': 'Sealed',
    'business.audit_prep.flow.sealed.body':
        'The factual findings and variances are sealed under their ICPAR licence.',
    'business.audit_prep.flow.cosign.title': 'You review',
    'business.audit_prep.flow.cosign.body':
        'You read the findings and, if something is wrong, dispute with counter-proof by {date}.',
    'business.audit_prep.closing':
        'You never file the monthly report yourself. Your CPA visits, reviews your records on site and seals the report — your part is being ready, then reviewing what they found and disputing it if something is wrong.',
    'investor.investing_for': 'You invest for {name}',
    'investor.nav.deals': 'Deals',
    'investor.nav.portfolio': 'Portfolio',
    'investor.nav.profile': 'Profile',
    'investor.market.order_detail.title': 'Order detail',
    'investor.market.order_detail.status': 'Status',
    'investor.market.order_detail.status_open': 'Open',
    'investor.market.order_detail.status_withdrawn': 'Withdrawn',
    'investor.market.order_detail.status_cancelled': 'Cancelled by Rozine',
    'investor.market.order_detail.status_expired': 'Expired',
    'investor.market.order_detail.listed': 'Units listed',
    'investor.market.order_detail.ended': 'Ended',
    'investor.market.order_detail.reason': 'Reason',
    'investor.market.order_detail.status_reserved': 'Reserved by a buyer',
    'investor.market.order_detail.status_reserved_for_you': 'Reserved for you',
    'investor.market.order_detail.filled': 'Filled',
    'investor.market.order_detail.side': 'Side',
    'investor.market.order_detail.side_buy': 'Buy',
    'investor.market.order_detail.side_sell': 'Sell',
    'investor.market.order_detail.remaining': 'Units',
    'investor.market.order_detail.price': 'Price per unit',
    'investor.market.order_detail.amount_buy': 'You paid',
    'investor.market.order_detail.amount_sell': 'You received',
    'investor.market.order_detail.fee': 'Fee',
    'investor.market.order_detail.settled': 'Settled',
    'investor.market.order_detail.expires': 'Open until',
    'investor.market.order_detail.empty_title': 'No order selected',
    'investor.market.order_detail.empty_body':
        "Pick an order on the left to see why it has or hasn't filled.",
    'investor.nav.market': 'Market',
    'investor.nav.cart': 'Cart',
    'investor.market.title': 'Market',
    'investor.market.subtitle':
        'Trade active Rozine Commercial Papers before maturity.',
    'investor.market.sandbox_closed.title':
        'Resale is closed during the sandbox test',
    'investor.market.sandbox_closed.body':
        "While the CMA sandbox test runs, commercial papers can't be listed or bought from other investors. You can still invest in new raises on Deals, and your holdings keep paying out as scheduled.",
    'investor.market.view.browse': 'Browse',
    'investor.market.view.orders': 'Orders',
    'investor.market.view.saved': 'Saved',
    'investor.market.filter.performance': 'Performance',
    'investor.market.filter.status': 'Status',
    'investor.market.filter.industry': 'Industry',
    'investor.market.performance.all': 'All',
    'investor.market.performance.most_active': 'Most Active',
    'investor.market.performance.highest_yield': 'Highest Yield',
    'investor.market.performance.lowest_risk': 'Lowest Risk',
    'investor.market.performance.most_liquid': 'Most Liquid',
    'investor.market.status.all': 'All',
    'investor.market.status.active': 'Active',
    'investor.market.status.sold': 'Sold',
    'investor.market.status.complete': 'Complete',
    'investor.market.industry.all': 'All',
    'investor.market.industry.agriculture': 'Agriculture',
    'investor.market.industry.manufacturing': 'Manufacturing',
    'investor.market.industry.energy': 'Energy',
    'investor.market.industry.technology': 'Technology',
    'investor.market.industry.logistics': 'Logistics',
    'investor.market.industry.finance': 'Finance',
    'investor.market.orders.label': 'Orders',
    'investor.market.orders.buy': 'Buy Orders',
    'investor.market.orders.sell': 'Sell Orders',
    'investor.market.orders.completed': 'Completed',
    'investor.market.orders.cancelled': 'Cancelled',
    'investor.market.orders.filled': 'Filled orders',
    'investor.market.orders.empty': 'No orders in this tab.',
    'investor.market.browse_none.empty_title':
        'No commercial papers are for sale yet',
    'investor.market.browse_none.empty_body':
        'Commercial papers appear here when investors list them for resale.',
    'investor.market.browse.empty_title':
        'No commercial papers match these filters',
    'investor.market.browse.empty_body': 'Try adjusting the filters above.',
    'investor.market.resale.listings': 'Resale listings',
    'investor.market.resale.sell': 'Sell units',
    'investor.market.resale.sell_title': 'Sell units on the market',
    'investor.market.resale.buy': 'Buy',
    'investor.market.resale.buy_title': 'Buy units of {name}',
    'investor.market.resale.units_at': {
        one: '{units} unit at {price} each',
        other: '{units} units at {price} each',
    },
    'investor.market.resale.yours': 'Your listing',
    'investor.market.resale.reserved': 'Reserved',
    'investor.market.resale.total': 'Total',
    'investor.market.resale.expires': 'Listed until {when}',
    'investor.market.resale.withdraw': 'Withdraw',
    'investor.market.resale.withdraw_confirm': {
        one: 'Withdraw this listing? Its {units} unit goes back to your holding.',
        other: 'Withdraw this listing? Its {units} units go back to your holding.',
    },
    'investor.market.resale.withdraw_yes': 'Yes, withdraw',
    'investor.market.resale.withdraw_keep': 'Keep listing',
    'investor.market.resale.units_reserved':
        '{available} available · {reserved} reserved by a buyer',
    'investor.market.resale.free_only': {
        one: 'You have {count} unit free to list.',
        other: 'You have {count} units free to list.',
    },
    'investor.market.resale.reserved_for_you': {
        one: '{units} unit reserved for you until {when}. Confirm to pay {amount} from your wallet.',
        other: '{units} units reserved for you until {when}. Confirm to pay {amount} from your wallet.',
    },
    'investor.market.resale.confirm': 'Confirm purchase',
    'investor.market.resale.working': 'Working…',
    'investor.market.resale.units': 'Units',
    'investor.market.resale.you_pay': 'You pay {amount}',
    'investor.market.resale.reserve_note':
        'Reserving holds this cash in your wallet for a short time while you confirm.',
    'investor.market.resale.reserve': 'Reserve units',
    'investor.market.resale.holding': 'Holding',
    'investor.market.resale.lot_option': {
        one: '{name} · {units} unit free',
        other: '{name} · {units} units free',
    },
    'investor.market.resale.price': 'Price per unit (RWF)',
    'investor.market.resale.cap': 'At most {cap} per unit',
    'investor.market.resale.listing_total': 'Listing total {amount}',
    'investor.market.resale.list': 'List for sale',
    'investor.market.resale.trade_buy': 'Bought · {name}',
    'investor.market.resale.too_many_free': {
        one: 'Only {count} unit is free while another buyer holds the rest.',
        other: 'Only {count} units are free while another buyer holds the rest.',
    },
    'investor.market.resale.too_many': {
        one: 'Only {count} unit is listed.',
        other: 'Only {count} units are listed.',
    },
    'investor.market.resale.bought': {
        one: 'You bought {count} unit of {name} for {amount}.',
        other: 'You bought {count} units of {name} for {amount}.',
    },
    'investor.market.resale.see_portfolio': 'See it in Portfolio',
    'investor.market.resale.dismiss': 'Dismiss',
    'investor.market.resale.withdrawn': {
        one: 'Listing withdrawn. {count} unit of {name} is back in your holding.',
        other: 'Listing withdrawn. {count} units of {name} are back in your holding.',
    },
    'investor.market.resale.closed_title': 'Listing · {name}',
    'investor.market.resale.see_cancelled': 'See it in Cancelled',
    'investor.market.resale.trade_sell': 'Sold · {name}',
    'investor.market.resale.refusal.holding_limit': {
        one: 'One investor can hold only a set share of a raise. You can buy up to {count} more × minimum amount of this commercial paper.',
        other: 'One investor can hold only a set share of a raise. You can buy up to {count} more × minimum amount of this commercial paper.',
    },
    'investor.market.resale.refusal.holding_full':
        'One investor can hold only a set share of a raise, and you already hold that much of this commercial paper.',
    'investor.market.resale.refusal.price_cap':
        'The price is above the cap of {cap} per unit.',
    'investor.market.resale.refusal.not_held':
        'You don’t have that many units free to list.',
    'investor.market.resale.refusal.not_listed':
        'That many units aren’t listed any more. Choose fewer units.',
    'investor.market.resale.refusal.own_listing':
        'You can’t buy your own listing.',
    'investor.market.resale.refusal.reserved':
        'Another buyer is holding these units right now. Try again shortly.',
    'investor.market.resale.refusal.closed': 'This listing has closed.',
    'investor.market.resale.refusal.reservation_ended':
        'Your reservation has ended. Reserve the units again to buy them.',
    'investor.market.resale.refusal.paused':
        'Trading on this commercial paper is paused right now. Try again later.',
    'investor.market.resale.refused':
        'That didn’t go through ({code}). Check the details and try again.',
    'investor.market.saved.empty_title': 'No saved commercial papers yet',
    'investor.market.saved.empty_body':
        'Swipe a commercial paper up to save it here for later.',
    'investor.cart.title': 'Cart',
    'investor.cart.empty_title': 'Your cart is empty',
    'investor.cart.empty_body':
        'Add commercial papers from Deals, set how much you want in each, and check them all out at once.',
    'investor.cart.browse_deals': 'Browse deals',
    'investor.cart.add': 'Add to cart',
    'investor.cart.in_cart_remove': 'In cart · Remove',
    'investor.cart.update_failed':
        "We couldn't update your cart. Refresh and try again.",
    'investor.cart.count': { one: '{count} deal', other: '{count} deals' },
    'investor.cart.total': 'CART TOTAL',
    'investor.cart.remove': 'Remove {name} from cart',
    'investor.cart.filled_remove': 'Fully funded · Remove',
    'investor.cart.filled_note': {
        one: "{count} deal is fully funded and won't be checked out.",
        other: "{count} deals are fully funded and won't be checked out.",
    },
    'investor.cart.target_of': 'of {amount}',
    'investor.cart.units': { one: 'note', other: 'notes' },
    'investor.cart.quantity': 'Number of minimum investment amounts in {name}',
    'investor.cart.checkout': 'Check out',
    'investor.cart.checkout_note':
        'Check out the whole cart at once below, or open one deal to buy it on its own.',
    'investor.cart.whole.band_title': 'FEE ON EARNINGS',
    'investor.cart.whole.band_next': '{amount} more unlocks {rate}',
    'investor.cart.whole.band_top': "You're on the lowest fee band.",
    'investor.cart.whole.band_basis':
        'Your band counts the commercial papers you hold plus this cart, never wallet cash.',
    'investor.cart.whole.quoting': 'Pricing your cart…',
    'investor.cart.whole.holding': 'Holding your commercial papers…',
    'investor.cart.whole.confirming': 'Confirming…',
    'investor.cart.whole.releasing': 'Releasing…',
    'investor.cart.whole.settling_wait':
        'This usually takes a few minutes. This page updates by itself, then you can check out again.',
    'investor.cart.whole.checkout': 'Check out all · {amount}',
    'investor.cart.whole.fine_print':
        'Holds every commercial paper in your cart for 5 minutes while you confirm. Nothing is committed until you confirm.',
    'investor.cart.whole.remove_filled':
        'Remove the fully funded deals to check out the whole cart.',
    'investor.cart.whole.fix_units':
        'Some deals are above what you can take now. Fit them, or remove them, to check out the whole cart.',
    'investor.cart.whole.over_cap': 'This line is above what you can take now.',
    'investor.cart.whole.fit': {
        one: 'Fit to {count} × minimum amount',
        other: 'Fit to {count} × minimum amount',
    },
    'investor.cart.whole.risks_first':
        'Confirm the risk statements first, then check out the whole cart.',
    'investor.cart.whole.open_checkout': 'Open checkout',
    'investor.cart.whole.held_title': 'Confirm your cart',
    'investor.cart.whole.held_lead':
        'Every commercial paper below is held for you at one fee band. Confirm all buys them together, or none.',
    'investor.cart.whole.line': {
        one: '{count} × minimum amount · {rate}% return',
        other: '{count} × minimum amount · {rate}% return',
    },
    'investor.cart.whole.line_return': 'Return {return} · fee {fee}',
    'investor.cart.whole.net_return': 'Expected return after fee',
    'investor.cart.whole.acknowledge':
        'Paying confirms you have read the prospectus for each commercial paper.',
    'investor.cart.whole.confirm': 'Pay {amount}',
    'investor.cart.whole.release': 'Release all commercial papers',
    'investor.cart.whole.requoted':
        'The terms changed before you confirmed. Check the new total and band, then confirm again.',
    'investor.cart.whole.settling':
        'Your hold has ended. These commercial papers are being released back to your wallet.',
    'investor.cart.whole.done_title': 'Cart checked out',
    'investor.cart.whole.done_body': {
        one: 'You committed {amount} to {count} deal. Your commercial papers are issued after the business is paid.',
        other: 'You committed {amount} across {count} deals. Your commercial papers are issued after each business is paid.',
    },
    'investor.cart.whole.done_fee': 'Fee on earnings {rate}',
    'investor.cart.whole.go_portfolio': 'Go to Portfolio',
    'investor.cart.whole.go_deals': 'Go to Deals',
    'investor.common.back': 'Back',
    'investor.money.rwf': 'RWF',
    'investor.rating.strong': 'Strong',
    'investor.rating.stable': 'Stable',
    'investor.rating.weak': 'Weak',
    'investor.rating.distressed': 'Distressed',
    'investor.deals.head_title': 'Deals',
    'investor.deals.wallet_balance': 'Wallet balance',
    'investor.deals.deposit': 'Deposit',
    'investor.deals.withdraw': 'Withdraw',
    'investor.deals.notifications': 'Notifications',
    'investor.deals.notifications_unread': 'Notifications, {count} unread',
    'investor.deals.sort_label': 'Sort deals',
    'investor.deals.sort.all': 'All',
    'investor.deals.sort.top_interest': 'Top Interest',
    'investor.deals.sort.top_rated': 'Top Rated',
    'investor.deals.sort.top_picks': 'Top Picks',
    'investor.deals.sort.in_cart': 'In cart',
    'investor.deals.industry_label': 'Filter by industry',
    'investor.deals.industry_all': 'All',
    'investor.deals.audited': 'AUDITED',
    'investor.deals.just_listed': 'JUST LISTED',
    'investor.deals.photo_previous': 'Previous photo of {name}',
    'investor.deals.photo_next': 'Next photo of {name}',
    'investor.deals.open_deal': 'Open {name}',
    'investor.deals.raised': 'RAISED',
    'investor.deals.avg_revenue_short': 'AVG MO. REV.',
    'investor.deals.avg_revenue': 'AVG MONTHLY REV.',
    'investor.deals.funded_label': '{name} funding progress',
    'investor.deals.investors_one': 'investor',
    'investor.deals.investors': 'investors',
    'investor.deals.left_to_fill': 'LEFT TO FILL',
    'investor.deals.notes': 'Filled',
    'investor.deals.taken': 'taken',
    'investor.deals.fully_funded': 'Fully funded',
    'investor.deals.days_left': '{count} days',
    'investor.deals.closing': 'Closing',
    'investor.deals.deal_previous': 'Previous deal',
    'investor.deals.deal_next': 'Next deal',
    'investor.deals.empty_title': 'No deals open right now',
    'investor.deals.empty_body':
        'New raises appear here once they pass audit and are listed.',
    'investor.deals.all_closed':
        'Every open raise is fully reserved or closed right now. New raises appear here as they go live.',
    'investor.deals.invest_bar': 'Invest in {name}',
    'investor.deals.notes_quantity': 'Number of minimum investment amounts',
    'investor.deals.notes_suffix': '× MIN',
    'investor.deals.of_left': 'of {count} left',
    'investor.cart.gone.title': 'There is no cart any more',
    'investor.cart.gone.body':
        'Invest in one commercial paper at a time from its Invest panel on Deals. To spread money across many commercial papers, turn on automatic investing in your Profile.',
    'investor.cart.gone.deals': 'Go to Deals',
    'investor.deals.filled': '{pct}% filled',
    'investor.deals.manual_window_left': 'Manual window: {time} left',
    'investor.deals.read_prospectus': 'Read the prospectus',
    'investor.deals.up_to_you': ' · up to {count} for you',
    'investor.deals.term': 'TERM',
    'investor.deals.months_short': '{count} mo',
    'investor.deals.bar_invest': 'INVEST',
    'investor.deals.bar_interest': 'INTEREST',
    'investor.deals.bar_get_back': 'GET BACK',
    'investor.deals.invest': 'Invest',
    'investor.deals.verify_to_invest': 'Verify to invest',
    'investor.deals.gate.verification_required':
        'Verify your identity to invest. Browsing is open to everyone.',
    'investor.deals.gate.verification_pending':
        "We're verifying your identity. You can invest once it's confirmed.",
    'investor.deals.gate.restricted':
        'Investing is paused on this account. Contact support for help.',
    'investor.deal.status.open': 'LIVE',
    'investor.deal.status.sold_out': 'SOLD OUT',
    'investor.deal.status.frozen': 'PAUSED',
    'investor.deal.status.withdrawn': 'WITHDRAWN',
    'investor.deal.notice.sold_out.title': 'This raise is fully funded',
    'investor.deal.notice.sold_out.body':
        'The whole raise has been taken, so there is nothing left to buy here.',
    'investor.deal.notice.frozen.title': 'This raise is paused',
    'investor.deal.notice.frozen.body':
        'Rozine has paused new investment while a review is completed. Nothing you hold is affected.',
    'investor.deal.notice.withdrawn.title': 'This raise was withdrawn',
    'investor.deal.notice.withdrawn.body':
        'The business withdrew it before funding. Any committed money is returned in full, without a fee.',
    'investor.deal.funding_progress': 'Funding progress',
    'investor.deal.loading': 'Loading deal details',
    'investor.deal.raised': 'RAISED',
    'investor.deal.target': 'TARGET',
    'investor.deal.time_left': 'TIME LEFT',
    'investor.deal.notes_sold_of': '{sold} of {total} minimum amounts taken',
    'investor.deal.notes_of': '{sold} of {total} taken',
    'investor.deal.details': 'DETAILS',
    'investor.deal.photos': 'Photos',
    'investor.deal.prospectus.title': 'Prospectus · version {version}',
    'investor.deal.prospectus.signed': 'Signed',
    'investor.deal.prospectus.signed_by': 'Signed by {name} on {date}',
    'investor.deal.prospectus.fingerprint': 'Fingerprint {fingerprint}…',
    'investor.deal.prospectus.read': 'Read',
    'investor.prospectus.title': '{name} prospectus',
    'investor.prospectus.back': 'Back to the deal',
    'investor.prospectus.download': 'Download PDF',
    'investor.prospectus.signed':
        'Version {version}, signed by {name} on {date}',
    'investor.prospectus.fingerprint': 'Fingerprint {fingerprint}',
    'investor.prospectus.purpose': 'Purpose',
    'investor.prospectus.terms': 'Terms and fees',
    'investor.prospectus.principal': 'Amount raised',
    'investor.prospectus.fee': 'Platform fee',
    'investor.prospectus.fee_waived':
        'Rozine platform fee (waived during the CMA sandbox)',
    'investor.prospectus.risk_line':
        '{name} issues this commercial paper. Investing carries risk, including loss of capital. Returns are not guaranteed, and Rozine does not guarantee repayment.',
    'investor.prospectus.net': 'Left for the business to spend',
    'investor.prospectus.term': 'Term',
    'investor.prospectus.instalment': 'Monthly instalment',
    'investor.prospectus.funds': 'Use of funds',
    'investor.prospectus.quoted': 'Quote on file',
    'investor.prospectus.financials': 'CPA-verified financials and forecast',
    'investor.prospectus.verified_revenue': 'Verified average monthly revenue',
    'investor.prospectus.sealed': 'Latest sealed CPA report',
    'investor.prospectus.forecast': 'The business’s forecast',
    'investor.prospectus.month': 'Month',
    'investor.prospectus.revenue': 'Revenue',
    'investor.prospectus.costs': 'Costs',
    'investor.prospectus.contracted': 'Signed contract on file',
    'investor.prospectus.assumptions': 'Assumptions',
    'investor.prospectus.downside': 'If sales fall short',
    'investor.prospectus.management': 'Management',
    'investor.prospectus.role.representative': 'Official representative',
    'investor.prospectus.role.director': 'Director',
    'investor.prospectus.role.owner': 'Owner',
    'investor.prospectus.risks': 'Risks',
    'investor.prospectus.largest_customer':
        'The largest customer brings {percent}% of revenue.',
    'investor.prospectus.concentration': 'Customer concentration',
    'investor.prospectus.months': {
        one: '{count} month',
        other: '{count} months',
    },
    'investor.deal.reported_by_business': 'Reported by business',
    'investor.deal.use_of_funds': 'Use of funds',
    'investor.deal.use.inventory': 'Inventory',
    'investor.deal.use.equipment': 'Equipment',
    'investor.deal.use.expansion': 'Expansion',
    'investor.deal.use.hiring': 'Hiring',
    'investor.deal.use.working_capital': 'Working capital',
    'investor.deal.use.other': 'Other',
    'investor.deal.financials': 'Financials',
    'investor.deal.verified_audited': 'Verified · audited',
    'investor.deal.avg_monthly_revenue': 'AVG MONTHLY REV.',
    'investor.deal.ebitda': 'EBITDA',
    'investor.deal.existing_debt': 'EXISTING DEBT',
    'investor.deal.capacity': 'APPR. CAPACITY',
    'investor.deal.rozine_tag': 'Rozine',
    'investor.deal.assessment': 'Rozine assessment',
    'investor.deal.rozine_analysis': 'Rozine analysis',
    'investor.deal.assessed_by_rozine': 'Assessed by Rozine',
    'investor.deal.rozine_rating': 'Rozine internal score',
    'investor.deal.out_of_five': '{score} / 5',
    'investor.deal.total_return': 'Total return',
    'investor.deal.repayment': 'Repayment',
    'investor.deal.monthly': 'Monthly',
    'investor.deal.term': 'Term',
    'investor.deal.months_long': '{count} months',
    'investor.deal.track_record': 'Track record on Rozine',
    'investor.deal.history': 'HISTORY',
    'investor.deal.raises': 'RAISES',
    'investor.deal.raises_done': 'RAISES DONE',
    'investor.deal.on_time': 'ON-TIME',
    'investor.deal.repaid': 'REPAID',
    'investor.deal.verified': 'Verified',
    'investor.deal.about': 'About the business',
    'investor.deal.registration': 'RDB company code',
    'investor.deal.registered': 'Registered',
    'investor.deal.registered_value': '{year} · {years} yrs',
    'investor.deal.team_size': 'Team size',
    'investor.deal.industry': 'Industry',
    'investor.deal.address': 'Address',
    'investor.deal.monthly_updates': 'Monthly updates',
    'investor.deal.audited': 'Audited',
    'investor.deal.rating': 'SCORE',
    'investor.deal.interest': 'INTEREST',
    'investor.deal.return': 'RETURN',
    'investor.deal.verified_pill': '✓ Verified',
    'investor.deal.overdue_title': '{month} report overdue · compliance watch',
    'investor.deal.overdue_body':
        "The verified audit report wasn't audited by the 7th. Rozine's compliance team is following up with the business's Audit Partner.",
    'investor.deal.your_investment': 'YOUR INVESTMENT',
    'investor.deal.repaid_monthly': 'Repaid monthly · {count} mo',
    'investor.deal.unit_times_one':
        '{count} × {price} minimum investment amount',
    'investor.deal.unit_times_other':
        '{count} × {price} minimum investment amount',
    'investor.deal.expected_return': 'Expected return',
    'investor.deal.fee_at_checkout': 'Shown at checkout',
    'investor.deal.get_back': 'You get back',
    'investor.deal.total_at_maturity': 'Total repaid at maturity',
    'investor.deal.fewer_notes': 'One minimum amount less',
    'investor.deal.more_notes': 'One minimum amount more',
    'investor.checkout.title': 'Checkout',
    'investor.checkout.done': 'Done',
    'investor.checkout.deal_line': '{rate}% return · {count} months',
    'investor.checkout.closes_in': 'CLOSES IN',
    'investor.checkout.amount': 'INVESTMENT AMOUNT',
    'investor.checkout.units_each_one':
        '{count} × minimum investment amount of {price}',
    'investor.checkout.units_each_other':
        '{count} × minimum investment amount of {price}',
    'investor.checkout.expected_return': 'Expected return ({rate}%)',
    'investor.plus.fee': 'Fee on earnings',
    'investor.plus.fee_label': 'Fee on earnings · {rate}',
    'investor.plus.fee_rate': '{rate}% ({tier})',
    'investor.plus.fee_note':
        'Charged on your return only, never on your principal. This rate is fixed for this commercial paper.',
    'investor.plus.no_fee':
        'No fee on your earnings: you receive the full {rate}%.',
    'investor.plus.tier.none': 'No fee',
    'investor.plus.tier.standard': 'Standard',
    'investor.plus.tier.bronze': 'Bronze',
    'investor.plus.tier.silver': 'Silver',
    'investor.plus.tier.gold': 'Gold',
    'investor.plus.tier.platinum': 'Platinum',
    'investor.plus.tier.diamond': 'Diamond',
    'investor.checkout.maturity_value': 'Maturity value · {date}',
    'investor.checkout.wallet': 'Wallet',
    'investor.checkout.wallet_available': 'Available: {amount}',
    'investor.checkout.pay_with': 'Pay with',
    'investor.checkout.wallet_line': '{wallet} · {amount} available',
    'investor.checkout.insufficient':
        'Amount exceeds your wallet balance. Deposit to your wallet, or lower the amount.',
    'investor.checkout.deposit': 'Deposit',
    'investor.checkout.disclosure': 'COST AND RISK',
    'investor.checkout.acknowledge':
        'Paying confirms you have read the prospectus for this commercial paper ({version}).',
    'investor.checkout.refusal.TRADE_BELOW_MINIMUM':
        'Invest at least the minimum investment amount.',
    'investor.checkout.refusal.INSUFFICIENT_AVAILABLE_FUNDS':
        'Amount exceeds your wallet balance. Deposit to your wallet, or lower the amount.',
    'investor.checkout.refusal.EXPOSURE_LIMIT':
        'That takes you past your investment limit. Lower the amount.',
    'investor.checkout.refusal.NOTE_INELIGIBLE':
        'This raise can no longer be bought.',
    'investor.checkout.refusal.RESERVATION_EXPIRED':
        'Your reserved amount was released. Check the amount and confirm again.',
    'investor.checkout.refusal.RESTRICTION_ACTIVE':
        'Investing is paused on this account. Contact support for help.',
    'investor.checkout.refusal.VERSION_CONFLICT':
        'The terms changed while you were reading. Review them and confirm again.',
    'investor.checkout.processing': 'Confirming…',
    'investor.checkout.confirm': 'Pay {amount}',
    'investor.checkout.fine_print':
        'Funds committed instantly · Returns are projected, not guaranteed',
    'investor.checkout.confirmed': 'Investment confirmed',
    'investor.checkout.confirmed_body_before': 'You invested',
    'investor.checkout.confirmed_body_after':
        "in {name}. It's now in your portfolio.",
    'investor.checkout.expected_return_plain': 'Expected return',
    'investor.checkout.maturity_value_plain': 'Maturity value',
    'investor.checkout.maturity_date': 'Maturity date',
    'investor.checkout.transaction_id': 'Transaction ID',
    'investor.checkout.reference': 'Reference',
    'investor.checkout.view_receipt': 'View receipt',
    'investor.checkout.view_portfolio': 'View in portfolio',
    'investor.checkout.explore': 'Explore more deals',
    'investor.updates.status.healthy': 'Healthy',
    'investor.updates.status.watch': 'On watch',
    'investor.updates.net': 'net',
    'investor.updates.none': 'No monthly reports published yet.',
    'investor.updates.parsed_audited': 'Statement parsed · audited',
    'investor.updates.show_more': 'Show more',
    'investor.updates.show_less': 'Show less',
    'investor.updates.sheet_label': '{month} monthly report',
    'investor.updates.verified_report': 'Verified monthly report',
    'investor.updates.audited_by': 'Audited on site by {name}',
    'investor.updates.licence_verified': '{licence} · verified {date}',
    'investor.updates.financials': 'FINANCIALS THIS MONTH',
    'investor.updates.inflow': 'INFLOW',
    'investor.updates.outflow': 'OUTFLOW',
    'investor.updates.verified': 'VERIFIED',
    'investor.updates.from_statements': 'from bank & MoMo statements',
    'investor.updates.net_month': 'Net for the month',
    'investor.updates.from_business': 'FROM THE BUSINESS',
    'investor.updates.auditor_note': "AUDITOR'S NOTE",
    'investor.updates.proof_photos': 'PROOF PHOTOS',
    'investor.updates.open_photo': 'Open photo: {caption}',
    'investor.updates.required_shot': 'Required shot',
    'investor.updates.added_by_auditor': 'Added by auditor',
    'investor.updates.gps': 'GPS COORDINATES',
    'investor.updates.captured': 'CAPTURED',
    'investor.updates.camera_only':
        'Captured live in the Rozine auditor camera · gallery upload disabled',
    'investor.updates.photo_previous': 'Previous photo',
    'investor.updates.photo_next': 'Next photo',
    'investor.audit.kicker': 'Independently audited · {standard}',
    'investor.audit.kicker_plain': 'Independently audited',
    'investor.audit.verified_line': '{licence} · verified {date}',
    'investor.audit.view': 'View',
    'investor.audit.hide': 'Hide',
    'investor.audit.standard': 'Standard',
    'investor.audit.partner': 'Audit Partner',
    'investor.audit.licence': 'ICPAR registration',
    'investor.audit.cash': 'Cash / MoMo observed',
    'investor.audit.inventory': 'Inventory sample count',
    'investor.audit.units': '{count} units',
    'investor.audit.variance': 'Variance vs telemetry',
    'investor.audit.digest': 'Report digest',
    'investor.audit.photos': 'GEO-TAGGED CPA INSPECTION PHOTOS',
    'investor.audit.download': 'Download signed audit report (PDF)',
    'investor.audit.disclaimer':
        'Findings are factual field observations under agreed-upon procedures — not an audit opinion. The digest binds the CPA licence, GPS and timestamp to this report.',
    'investor.auth.tagline': 'Growth capital for profitable businesses',
    'investor.auth.have_account': 'Already have an account?',
    'investor.auth.log_in': 'Log in',
    'investor.auth.new_to_rozine': 'New to Rozine?',
    'investor.auth.create_account': 'Create account',
    'investor.auth.new_here': 'New here?',
    'investor.auth.create_an_account': 'Create an account',
    'investor.auth.create_title': 'Create your account',
    'investor.auth.continue': 'Continue',
    'investor.auth.please_wait': 'Please wait…',
    'investor.auth.email': 'EMAIL',
    'investor.auth.email_placeholder': 'you@example.rw',
    'investor.auth.first_name': 'FIRST NAME',
    'investor.auth.last_name': 'LAST NAME',
    'investor.auth.first_placeholder': 'Robert',
    'investor.auth.last_placeholder': 'Mugisha',
    'investor.auth.entity_name': 'ENTITY NAME',
    'investor.auth.entity_placeholder': 'Horizon Capital Partners',
    'investor.auth.representative': 'REPRESENTATIVE',
    'investor.auth.representative_placeholder': 'Aline Uwase',
    'investor.auth.password_placeholder': '6+ characters',
    'investor.auth.brand_headline':
        'Earn up to {max}% backing profitable Rwandan businesses.',
    'investor.auth.brand_point_1':
        'Every business audited by an ICPAR-certified CPA',
    'investor.auth.brand_point_2':
        'A flat {min}–{max}% per term, repaid monthly',
    'investor.auth.brand_point_3':
        'Sell your units to other investors on the market',
    'investor.auth.type.individual': 'Individual',
    'investor.auth.type.institution': 'Institution',
    'investor.auth.role.individual': 'I am an individual',
    'investor.auth.role.institution': 'I am an institution',
    'investor.auth.role.individual_body':
        'Investing in your own name, from a minimum investment amount of {price}.',
    'investor.auth.role.institution_body':
        'A fund, SACCO, insurer or company treasury investing its own capital.',
    'investor.auth.register_head_title': 'Get started',
    'investor.auth.login.head_title': 'Log in',
    'investor.auth.login.title': 'Welcome back',
    'investor.auth.login.subtitle': 'Log in to manage your portfolio.',
    'investor.auth.login.method': 'How to log in',
    'investor.auth.login.tab_password': 'Password',
    'investor.auth.login.tab_pin': 'PIN',
    'investor.auth.login.id': 'EMAIL OR PHONE',
    'investor.auth.login.password': 'PASSWORD',
    'investor.auth.login.pin': '4-DIGIT PIN',
    'investor.auth.login.use_pin': 'Use PIN instead',
    'investor.auth.login.use_password': 'Use password instead',
    'investor.auth.login.use_pin_short': 'Use a PIN',
    'investor.auth.login.use_password_short': 'Use a password',
    'investor.auth.login.pin_note': 'No OTP required with PIN login.',
    'investor.intro.head_title': 'Welcome',
    'investor.intro.skip': 'Skip',
    'investor.intro.back': 'Back',
    'investor.intro.next': 'Next',
    'investor.intro.start': 'Get started',
    'investor.intro.slide': 'slide',
    'investor.intro.slide_of': '{index} of {count}',
    'investor.intro.audit.title':
        'Every business is audited before you see it.',
    'investor.intro.audit.body':
        'Rozine only lists businesses that pass an independent audit — not a credit score, an actual inspection.',
    'investor.intro.audit.point_1':
        'An ICPAR-certified CPA verifies the books and visits the premises.',
    'investor.intro.audit.point_2':
        'Five years of profitable trading, with a 10% margin held throughout.',
    'investor.intro.audit.point_3':
        'Monthly reports keep coming while your money is out.',
    'investor.intro.rate.title': 'A flat {min}–{max}%, paid back monthly.',
    'investor.intro.rate.body':
        'You know the full return before you commit. No compounding, no moving rate, no fees taken off the top.',
    'investor.intro.rate.point_1':
        'Terms run {term_min} to {term_max} months, repaid every month.',
    'investor.intro.rate.point_2':
        'The rate is set by the business’s internal score and term, and never changes.',
    'investor.intro.rate.point_3':
        'From a minimum investment amount of {price}, across as many businesses as you like.',
    'investor.intro.exit.title': 'Need your money early? Sell it back.',
    'investor.intro.exit.body':
        'Sell your commercial papers to other investors on the open market — matched in seconds at a fair price, or list them and name your own.',
    'investor.intro.exit.point_1':
        'Matched against standing bids and paid to your wallet.',
    'investor.intro.exit.point_2':
        'Set a floor so it never sells below your price.',
    'investor.intro.exit.point_3':
        'Sell part of a holding and keep the rest earning.',
    'investor.signup.progress': 'Sign-up progress',
    'investor.signup.step_label': 'Step {step} of {count} · {type}',
    'investor.signup.create': 'Create account',
    'investor.signup.identity.head_title': 'Personal information',
    'investor.signup.identity.title': 'Personal information',
    'investor.signup.identity.title_institution': 'Institution details',
    'investor.signup.identity.account_type': 'ACCOUNT TYPE',
    'investor.signup.identity.type_individual': 'Individual',
    'investor.signup.identity.type_institution': 'Institution · Plus',
    'investor.signup.identity.institution_name': 'INSTITUTION NAME',
    'investor.signup.identity.contact_person': 'CONTACT PERSON',
    'investor.signup.identity.address': 'ADDRESS / LOCATION',
    'investor.signup.identity.address_placeholder':
        'KN 4 Ave, Nyarugenge, Kigali',
    'investor.signup.identity.company_code': 'RDB COMPANY CODE',
    'investor.signup.identity.company_code_hint':
        'The 9-digit code on your RDB certificate',
    'investor.signup.identity.id_type': 'ID TYPE',
    'investor.signup.identity.id_number': 'ID / PASSPORT / LICENSE NUMBER',
    'investor.signup.identity.id_hint': 'As printed on your selected ID',
    'investor.signup.id.national_id': 'National ID',
    'investor.signup.id.passport': 'Passport',
    'investor.signup.id.drivers_license': 'Driver’s License',
    'investor.signup.id_placeholder.national_id': '1 1990 8 0012345 6 78',
    'investor.signup.id_placeholder.passport': 'PC1234567',
    'investor.signup.id_placeholder.drivers_license': 'RA-0123456',
    'investor.signup.address.head_title': 'Address information',
    'investor.signup.address.title': 'Address information',
    'investor.signup.address.country': 'COUNTRY',
    'investor.signup.address.province': 'PROVINCE',
    'investor.signup.address.district': 'DISTRICT',
    'investor.signup.address.sector': 'SECTOR',
    'investor.signup.address.cell': 'CELL',
    'investor.signup.address.province_placeholder': 'Kigali City',
    'investor.signup.address.district_placeholder': 'Gasabo',
    'investor.signup.address.sector_placeholder': 'Kimironko',
    'investor.signup.address.cell_placeholder': 'Bibare',
    'investor.signup.contact.head_title': 'Contact information',
    'investor.signup.contact.title': 'Contact information',
    'investor.signup.contact.email': 'EMAIL ADDRESS',
    'investor.signup.contact.phone': 'PHONE NUMBER',
    'investor.signup.contact.country_code': 'Country code',
    'investor.signup.security.head_title': 'Secure your account',
    'investor.signup.security.title': 'Secure your account',
    'investor.signup.security.subtitle':
        'Create a 4-digit PIN, or a password of 6+ characters.',
    'investor.signup.security.pin': 'PIN',
    'investor.signup.security.password': 'Password',
    'investor.signup.security.password_placeholder': 'At least 6 characters',
    'investor.signup.payment.head_title': 'Payment information',
    'investor.signup.payment.title': 'Payment information',
    'investor.signup.payment.subtitle':
        'Link a method to fund your wallet. We verify with an OTP.',
    'investor.signup.payment.mtn': 'MTN Mobile Money',
    'investor.signup.payment.airtel': 'Airtel Money',
    'investor.signup.payment.bank': 'Bank account',
    'investor.signup.payment.otp': 'One-time code',
    'investor.signup.payment.otp_placeholder': 'Enter OTP',
    'investor.signup.payment.send_otp': 'Send OTP',
    'investor.signup.payment.otp_sent':
        '✓ OTP sent · enter the 6-digit code to verify',
    'investor.signup.agree.head_title': 'Review & agree',
    'investor.signup.agree.title': 'Review & agree',
    'investor.signup.agree.terms_before': 'Continuing means you agree to the',
    'investor.signup.agree.terms': 'Terms & Conditions',
    'investor.signup.agree.privacy_before': 'and the',
    'investor.signup.agree.privacy': 'Privacy Note',
    'investor.signup.agree.privacy_after': '.',
    'investor.kyc.progress': 'Verification progress',
    'investor.kyc.kicker_identity': 'IDENTITY VERIFICATION',
    'investor.kyc.kicker_business': 'IDENTITY CHECK FOR BUSINESS ACCESS',
    'investor.kyc.kicker_auditor': 'IDENTITY CHECK FOR AUDITOR ACCESS',
    'investor.kyc.kicker_entity': 'ENTITY VERIFICATION',
    'investor.kyc.personal.title': 'Personal details',
    'investor.kyc.personal.subtitle':
        'We verify every investor to keep the platform safe and compliant.',
    'investor.kyc.document.title': 'Verify your ID',
    'investor.kyc.document.subtitle':
        'Choose a document type and upload clear photos.',
    'investor.kyc.review.title': 'Under review',
    'investor.kyc.review.subtitle':
        "Your details are with our Compliance team. We'll let you know once your identity is confirmed.",
    'investor.kyc.liveness.title': 'Liveness check',
    'investor.kyc.liveness.subtitle':
        "A quick selfie confirms it's really you.",
    'investor.kyc.entity.title': 'Entity verification',
    'investor.kyc.entity.subtitle':
        'We verify the legal entity before any capital can be committed.',
    'investor.kyc.representative.title': 'Authorised representative',
    'investor.kyc.representative.subtitle':
        'The person who will place commitments on behalf of the entity.',
    'investor.kyc.declarations.title': 'Source of funds & declarations',
    'investor.kyc.declarations.subtitle':
        'Required before a mandate can be activated.',
    'investor.kyc.country': 'COUNTRY OF RESIDENCE',
    'investor.kyc.dob': 'DATE OF BIRTH',
    'investor.kyc.dob_placeholder': 'DD / MM / YYYY',
    'investor.kyc.dob_hint':
        'Pick the day you were born. You must be at least 18.',
    'investor.kyc.id_number': 'ID NUMBER',
    'investor.kyc.upload_front': 'Upload front',
    'investor.kyc.upload_back': 'Upload back',
    'investor.kyc.uploaded_front': 'Front uploaded',
    'investor.kyc.uploaded_back': 'Back uploaded',
    'investor.kyc.selfie': 'Tap to capture selfie',
    'investor.kyc.selfie_done': 'Selfie captured',
    'investor.kyc.upload_passport': 'Upload passport photo page',
    'investor.kyc.uploaded_passport': 'Passport photo page uploaded',
    'investor.kyc.licence.title': 'Your ICPAR licence',
    'investor.kyc.licence.subtitle':
        'Rozine reviews your licence with your ID, so one approval makes you an Audit Partner.',
    'investor.kyc.licence.number': 'Licence number',
    'investor.kyc.licence.number_placeholder': 'ICPAR-2024-0000',
    'investor.kyc.licence.expires_on': 'Licence expiry date',
    'investor.kyc.licence.upload': 'Upload your ICPAR certificate',
    'investor.kyc.licence.uploaded': 'Certificate uploaded',
    'investor.kyc.licence.certificate': 'ICPAR certificate',
    'investor.kyc.replace': 'Tap to replace',
    'investor.kyc.view_upload': 'View {slot}',
    'investor.kyc.selfie_slot': 'your selfie',
    'investor.kyc.slot.front': 'the front',
    'investor.kyc.slot.back': 'the back',
    'investor.kyc.slot.passport': 'the photo page',
    'investor.kyc.dob_invalid': 'Enter a real date of birth.',
    'investor.kyc.dob_minor': 'You must be at least 18 to invest.',
    'investor.kyc.id_hint.national_id': 'The 16 digits on your national ID.',
    'investor.kyc.id_hint.passport':
        '6 to 12 letters or digits, as printed on the photo page.',
    'investor.kyc.id_invalid.national_id':
        'Enter the 16-digit number on the card.',
    'investor.kyc.id_invalid.passport':
        'Enter the passport number, 6 to 12 letters or digits.',
    'investor.kyc.entity_type': 'ENTITY TYPE',
    'investor.kyc.entity.fund': 'Investment fund',
    'investor.kyc.entity.sacco': 'SACCO',
    'investor.kyc.entity.treasury': 'Corporate treasury',
    'investor.kyc.entity.insurer': 'Insurer',
    'investor.kyc.entity.pension': 'Pension fund',
    'investor.kyc.entity.other': 'Other',
    'investor.kyc.company_code': 'RDB COMPANY CODE',
    'investor.kyc.incorporated': 'INCORPORATED',
    'investor.kyc.incorporated_placeholder': 'MM / YYYY',
    'investor.kyc.certificate': 'Upload certificate',
    'investor.kyc.certificate_done': 'Certificate uploaded',
    'investor.kyc.certificate_hint':
        'Certificate of incorporation · PDF or photo',
    'investor.kyc.rep_name': 'FULL NAME',
    'investor.kyc.rep_role': 'ROLE',
    'investor.kyc.rep_role_placeholder': 'Head of Treasury',
    'investor.kyc.rep_id': 'NATIONAL ID OR PASSPORT NUMBER',
    'investor.kyc.resolution': 'Upload board resolution',
    'investor.kyc.resolution_done': 'Board resolution uploaded',
    'investor.kyc.resolution_hint':
        'Board resolution authorising this person to commit capital',
    'investor.kyc.rep_liveness': 'Liveness check on the representative',
    'investor.kyc.source': 'PRIMARY SOURCE OF FUNDS',
    'investor.kyc.funds.operations': 'Own balance sheet',
    'investor.kyc.funds.member_savings': 'Member deposits',
    'investor.kyc.funds.investment_returns': 'Managed client capital',
    'investor.kyc.funds.premiums': 'Endowment',
    'investor.kyc.funds.contributions': 'Pension contributions',
    'investor.kyc.funds.other': 'Other',
    'investor.kyc.commitment': 'INTENDED ANNUAL COMMITMENT',
    'investor.kyc.commitment_hint':
        'Indicative only — you set the actual commitment inside the app.',
    'investor.kyc.aml':
        "I confirm the entity's beneficial owners have been disclosed and that the funds are not the proceeds of crime.",
    'investor.kyc.target':
        "I understand the Rozine Plus return is a target, not a guarantee, that commercial papers are held in the entity's own name, and that Rozine does not hold capital on its balance sheet.",
    'investor.kyc.check.title': 'Check your details',
    'investor.kyc.check.subtitle':
        "This is everything you're sending for verification. Edit anything that's wrong, then submit.",
    'investor.kyc.check.continue': 'Review my details',
    'investor.kyc.check.edit': 'Edit',
    'investor.kyc.check.edit_step': 'Edit {step}',
    'investor.kyc.check.uploaded': 'Uploaded',
    'investor.kyc.check.missing': 'Not uploaded yet',
    'investor.kyc.check.front': 'ID front',
    'investor.kyc.check.back': 'ID back',
    'investor.kyc.check.passport': 'Passport photo page',
    'investor.kyc.check.selfie': 'Selfie',
    'investor.kyc.check.licence_certificate': 'ICPAR licence certificate',
    'investor.kyc.check.certificate': 'Certificate of incorporation',
    'investor.kyc.check.resolution': 'Board resolution',
    'investor.kyc.check.declarations': 'Declarations',
    'investor.kyc.check.confirmed': 'Both confirmed',
    'investor.kyc.check.not_confirmed': 'Not yet confirmed',
    'investor.kyc.submit': 'Submit for verification',
    'investor.kyc.previous': 'Previous step',
    'investor.kyc.submitted_notice':
        'Your details are with our Compliance team. We will tell you when they have been reviewed.',
    'investor.kyc.requested.title': 'Compliance asked you to change',
    'investor.kyc.requested.still_editable':
        'Change these, then send it again. You can still change any other answer.',
    'investor.kyc.rejected_notice':
        'Compliance could not verify these details: {reason}. Correct them and submit again.',
    'investor.kyc.verifying': 'Verifying your identity…',
    'investor.kyc.verifying_entity': 'Verifying the entity…',
    'investor.verified.title': "You're verified",
    'investor.verified.body':
        'Welcome to Rozine. Your wallet is ready and {count} verified opportunities are waiting for you.',
    'investor.verified.kyc': 'KYC STATUS',
    'investor.verified.verified': 'Verified',
    'investor.verified.wallet': 'WALLET',
    'investor.verified.cta': 'Start exploring',
    'investor.health.healthy': 'Healthy',
    'investor.health.watch': 'Watch',
    'investor.health.arrears': 'In arrears',
    'investor.health.frozen': 'Frozen',
    'investor.health.defaulted': 'Defaulted',
    'investor.health.matured': 'Matured',
    'perk.offer.percent': '{percent}% off, up to {max} a use',
    'perk.offer.fixed': '{amount} off',
    'perk.uses': '{count} uses a month',
    'perk.notice':
        'A perk is a customer discount from the business. It is not part of your return and does not make the investment safer.',
    'perk.deal.title': 'Investor perk',
    'perk.deal.none': 'No investor perk',
    'perk.deal.ended': 'This perk has ended.',
    'perk.step.title': 'Investor perk (optional)',
    'perk.step.intro':
        'Give your investors a customer discount on up to 5 named items. Every holder gets the same perk. Your CPA confirms it on their visit, and then it is fixed for the life of the commercial paper.',
    'perk.step.no_direct_site':
        'Only a business your CPA confirmed sells directly to people at a verified location can offer a perk.',
    'perk.step.barred':
        'A previous perk ended after claims, so this raise cannot offer one.',
    'perk.step.confirmed':
        'Confirmed by your CPA. It is printed in the prospectus and cannot change.',
    'perk.step.awaiting':
        'Waiting for your CPA to confirm it on their visit. You cannot sign the prospectus until they do, or you remove the perk.',
    'perk.step.kind': 'Type of discount',
    'perk.step.kind.percent': 'A percentage off',
    'perk.step.kind.fixed': 'A fixed amount off',
    'perk.step.percent': 'Percentage off (1 to 100)',
    'perk.step.max_per_use': 'Most off per use (RWF)',
    'perk.step.fixed_amount': 'Amount off (RWF)',
    'perk.step.items': 'Products or services, with their regular price',
    'perk.step.item_name': 'Item {number}',
    'perk.step.item_price': 'Regular price (RWF)',
    'perk.step.remove_item': 'Remove item {number}',
    'perk.step.add_item': 'Add an item',
    'perk.step.uses': 'Uses a month for each holder',
    'perk.step.affordability': 'Affordability check',
    'perk.step.passes': 'Affordable: this perk passes.',
    'perk.step.fails':
        'Too costly: lower the discount, the maximum or the uses a month.',
    'perk.step.worst_case':
        'Worst case {worst} a month (about {holders} holders), against a limit of {limit}.',
    'perk.step.remove': 'Remove the perk',
    'perk.step.save': 'Save the perk',
    'perk.step.saving': 'Saving…',
    'auditor.perks.title': 'Investor perk',
    'auditor.perks.intro':
        'Check the items and regular prices with the owner, then confirm with your authenticator code. A confirmed perk never changes.',
    'auditor.perks.status.draft': 'Awaiting you',
    'auditor.perks.status.confirmed': 'Confirmed',
    'auditor.perks.status.ended': 'Ended',
    'auditor.perks.item': '{name}: regular price {price}',
    'auditor.perks.confirm_intro':
        'Enter the 6-digit code from your authenticator app to confirm.',
    'auditor.perks.code': 'Authenticator code',
    'auditor.perks.confirm': 'Confirm perk',
    'auditor.perks.confirming': 'Confirming…',
    'auditor.perks.not_eligible':
        'No verified site sells directly to people, so this perk cannot be confirmed. Pin the site first.',
    'auditor.perks.not_found': 'This perk was withdrawn. Reload the page.',
    'auditor.perks.failed': 'The perk could not be confirmed. Try again.',
    'perk.counter.title': 'Perk counter codes',
    'perk.counter.back': 'Back to profile',
    'perk.counter.back_counter': 'Back to counter codes',
    'perk.counter.intro':
        'Print the code for each place that sells to the public and stick it by the till. Investors scan it with the Rozine app to use their perk.',
    'perk.counter.live': 'Perks in use',
    'perk.counter.none': 'No confirmed perk yet.',
    'perk.counter.guide': 'Print the cashier guide',
    'perk.counter.no_locations':
        'No place selling to the public has been confirmed yet. Your audit partner confirms each place on their visit.',
    'perk.counter.no_code': 'This place has no counter code yet.',
    'perk.counter.create': 'Make a counter code',
    'perk.counter.code_alt': 'Counter code for {label}',
    'perk.counter.issued': 'Issued {date}',
    'perk.counter.print': 'Print',
    'perk.counter.replace': 'Replace code',
    'perk.counter.replace_confirm': 'Yes, replace it',
    'perk.counter.replace_warning':
        'Only replace the code if the old one was lost or copied. The old code stops working at once.',
    'perk.guide.heading': 'How to serve a Rozine investor',
    'perk.guide.step1':
        'The customer scans the counter code by the till with the Rozine app.',
    'perk.guide.step2':
        "Their phone turns green and shows the perk, today's date and a moving clock. A screenshot does not move.",
    'perk.guide.step3': 'Give the discount shown on the screen.',
    'perk.guide.step4':
        'Tap "Discount applied" on their phone, or ask them to.',
    'perk.guide.questions': 'Questions? Call {phone}.',
    'perk.guide.questions_none': 'Questions? Ask the owner.',
    'perk.scan.title': 'Use a perk',
    'perk.scan.back': 'Back',
    'perk.scan.none': 'You hold no commercial paper with a perk right now.',
    'perk.scan.left': '{left} of {count} uses left this month',
    'perk.scan.camera': 'Camera view for the counter code',
    'perk.scan.start': 'Scan the counter code',
    'perk.scan.check_in': 'Use my perk',
    'perk.scan.checking': 'Checking…',
    'perk.scan.choose': 'Which perk do you want to use?',
    'perk.scan.refused.code':
        'This counter code is not active. Ask the cashier for the current one.',
    'perk.scan.refused.far':
        'You need to be at this place to use the perk. Move closer and try again.',
    'perk.scan.refused.not_held':
        "You don't hold a commercial paper with a perk at this business.",
    'perk.scan.refused.no_uses':
        'You have used every perk use for this month. They come back on the 1st.',
    'perk.scan.refused.paused': 'This perk is paused for now.',
    'perk.scan.refused.location':
        'We could not read your location. Turn on location for this site and try again.',
    'perk.scan.refused.camera':
        'We could not open the camera. Allow camera access and try again.',
    'perk.scan.refused.not_ours': 'That is not a Rozine counter code.',
    'perk.scan.refused.other': 'Something went wrong. Try again.',
    'perk.use.title': 'Investor perk',
    'perk.use.count': 'Use {number} of {count} this month',
    'perk.use.clock': 'Live clock',
    'perk.use.cashier': 'Cashier: give this discount, then tap below.',
    'perk.use.apply': 'Discount applied',
    'perk.use.applied': 'Discount applied. Thank you!',
    'perk.use.done': 'Done',
    'perk.counter.open': 'Perk counter codes',
    'perk.scan.open': 'Use a perk at the counter',
    'perk.scan.paused': 'Paused for now',
    'perk.scan.refused.barred':
        'Perks are closed to you for now after claims that were not upheld.',
    'perk.claim.open': 'Perk not honoured?',
    'perk.claim.title': 'Perk not honoured',
    'perk.claim.intro':
        'Report it if the cashier refused the discount. You can report until {time}.',
    'perk.claim.note': 'Note (optional)',
    'perk.claim.send': 'Report it',
    'perk.claim.failed': 'We could not send that. Try again.',
    'perk.log.title': 'Your uses',
    'perk.log.open': 'Open',
    'perk.log.status.open': 'Open',
    'perk.log.status.applied': 'Applied',
    'perk.log.status.not_closed': 'Not closed',
    'perk.log.status.claimed': 'Claimed',
    'perk.log.status.restored': 'Restored',
    'perk.log.status.upheld': 'Upheld',
    'perk.log.status.not_upheld': 'Not upheld',
    'perk.log.explain.open': 'This use is still open.',
    'perk.log.explain.not_closed':
        'The cashier never tapped "Discount applied", and the 2 hours to report it have passed.',
    'perk.log.explain.claimed':
        'You reported this use. It is logged and the Audit Partner checks it at the next visit.',
    'perk.log.explain.restored':
        'You reported this use, and it has been given back to you.',
    'perk.log.explain.upheld': 'The Audit Partner upheld your report.',
    'perk.log.explain.not_upheld':
        'The Audit Partner did not uphold your report.',
    'perk.owner.title': 'Perk uses',
    'perk.owner.month': 'Month',
    'perk.owner.paused':
        'Your perk is paused after reports from three investors this month. Your Audit Partner lifts it at the next visit once staff are briefed and the code is displayed.',
    'perk.owner.totals': '{uses} uses · {applied} marked "Discount applied"',
    'perk.owner.by_hour': 'By time of day',
    'perk.owner.by_day': 'By day',
    'perk.owner.claims': 'Reports of a perk not honoured',
    'perk.owner.no_claims': 'No reports this month.',
    'perk.owner.claim': '{place} · {time}',
    'perk.owner.answered': 'Answer: {answer}',
    'perk.owner.answer_until': 'You can answer until {time}.',
    'perk.owner.answer_label': 'Your answer',
    'perk.owner.answer_hint': 'For example, receipt number 4471',
    'perk.owner.answer': 'Send answer',
    'auditor.perk_check.title': 'Perk check',
    'auditor.perk_check.intro':
        'Mark each report Upheld or Not upheld, and check the counter code is displayed at each perk location.',
    'auditor.perk_check.note': "Investor's note: {note}",
    'auditor.perk_check.no_answer': 'The business has not answered.',
    'auditor.perk_check.upheld': 'Upheld',
    'auditor.perk_check.not_upheld': 'Not upheld',
    'auditor.perk_check.paused':
        'Perk paused since {time} after reports from three investors.',
    'auditor.perk_check.ended': 'Perk ended after a second pause.',
    'auditor.perk_check.briefed': 'Staff are briefed on the perk',
    'auditor.perk_check.displayed':
        'The counter code is displayed at each perk location',
    'auditor.perk_check.resume': 'Lift the pause',
    'auditor.perk_check.resume_hint':
        'Uses start again from the 1st of next month.',
    'auditor.perk_check.failed': 'That did not go through. Try again.',
    'business.grow.wait.REPEAT_NOTE_OUTSTANDING':
        "Your next raise opens once your current commercial paper is repaid. A business that pays every instalment on time may open it in the commercial paper's final month.",
    'business.grow.wait.REPEAT_WAIT_LATE_REPAYMENT':
        'An instalment on your last commercial paper was paid late, so your next raise waits 30 days after full repayment.',
    'business.grow.wait.REPEAT_WAIT_FAILED_RAISE':
        'Your last raise did not fill in time, so your next raise waits 60 days.',
    'business.grow.wait.from': 'You can apply from {date}.',
    'business.apply.outcome.refused.REPEAT_NOTE_OUTSTANDING':
        'Your next raise opens once your current commercial paper is repaid, or in its final month if every instalment was paid on time.',
    'business.apply.outcome.refused.REPEAT_WAIT_LATE_REPAYMENT':
        'An instalment on your last commercial paper was paid late, so your next raise waits 30 days after full repayment.',
    'business.apply.outcome.refused.REPEAT_WAIT_FAILED_RAISE':
        'Your last raise did not fill in time, so your next raise waits 60 days.',
    'investor.portfolio.title': 'Portfolio',
    'investor.portfolio.view.label': 'Show as',
    'investor.portfolio.view.list': 'List',
    'investor.portfolio.view.map': 'Map',
    'investor.map.region': 'Map of your businesses in Rwanda',
    'investor.map.filters': 'Show on the map',
    'investor.map.filter.all': 'All',
    'investor.map.filter.mine': 'My businesses',
    'investor.map.filter.raising': 'Raising',
    'investor.map.loading': 'Loading the map…',
    'investor.map.empty.mine':
        'You hold no commercial papers in a business shown on the map yet.',
    'investor.map.empty.raising':
        'No business shown on the map is raising right now.',
    'investor.map.empty.all': 'No business is on the map yet.',
    'investor.map.cluster': '{count} businesses here. Zoom in',
    'investor.map.close': 'Close',
    'investor.map.held': 'You hold',
    'investor.map.next_payout': 'Next payout',
    'investor.map.view_holding': 'View holding',
    'investor.map.directions': 'Directions',
    'investor.map.directions_to': 'Directions to {site}',
    'investor.map.district_only':
        'This business shows its district only, not its exact location.',
    'investor.map.rate': 'Return',
    'investor.map.term': 'Term',
    'investor.map.months': '{count} mo',
    'investor.map.filled': 'Filled',
    'investor.map.time_left': 'Time left',
    'investor.map.invest': 'Invest',
    'investor.map.invest_again': 'Invest in the new raise',
    'investor.map.prospectus': 'Read the prospectus',
    'investor.portfolio.tabs': 'Holdings',
    'investor.portfolio.tab.active': 'Active',
    'investor.portfolio.tab.matured': 'Matured',
    'investor.portfolio.tab.secondary': 'Secondary',
    'investor.portfolio.tab.saved': 'Saved',
    'investor.portfolio.invested_line': 'Invested RWF {amount}',
    'investor.portfolio.matures_line':
        'Matures {date} · {made}/{total} payments',
    'investor.portfolio.details': 'Details',
    'investor.lot.price_paid': 'PRICE PAID',
    'investor.lot.per_unit': '{price} per minimum amount',
    'investor.lot.units_held': 'MIN. AMOUNTS HELD',
    'investor.lot.bought_on': 'Bought {date}',
    'investor.lot.received': 'RECEIVED SO FAR',
    'investor.lot.payments': '{made}/{total} payments',
    'investor.lot.next_payment': 'NEXT PAYMENT',
    'investor.lot.no_next': 'No payment ahead',
    'investor.lot.matures': 'Matures {date}',
    'investor.lot.repaid': 'Repaid in full',
    'investor.lot.schedule': 'Payment schedule',
    'investor.lot.instalment': 'Payment {index}',
    'investor.lot.status.paid': 'Paid {date}',
    'investor.lot.status.before_purchase': 'Paid to the seller',
    'investor.lot.status.upcoming': 'Due {date}',
    'investor.lot.resell': 'Resell on the market',
    'investor.portfolio.bought.title': 'Bought on the market',
    'investor.portfolio.bought.line': {
        one: '{count} × minimum amount at {price} · bought {date}',
        other: '{count} × minimum amount at {price} each · bought {date}',
    },
    'investor.portfolio.see_all': 'See all {count} more ›',
    'investor.portfolio.empty.active.title': 'Nothing held yet',
    'investor.portfolio.empty.active.body':
        'Commercial papers you buy appear here with their payouts and reports.',
    'investor.portfolio.empty.active.awaiting':
        'Your commercial papers move into your holdings here once they are issued, after disbursement.',
    'investor.portfolio.empty.matured.title': 'Nothing here yet',
    'investor.portfolio.empty.matured.body':
        'Holdings in this category will appear here.',
    'investor.portfolio.empty.secondary.title': 'Nothing here yet',
    'investor.portfolio.empty.secondary.body':
        'Holdings in this category will appear here.',
    'investor.portfolio.empty.saved.title': 'No saved deals yet',
    'investor.portfolio.browse_deals': 'Browse opportunities',
    'investor.portfolio.total_value': 'TOTAL VALUE',
    'investor.portfolio.businesses_one': '1 business',
    'investor.portfolio.businesses': '{count} businesses',
    'investor.portfolio.invested': 'INVESTED',
    'investor.portfolio.total_gain': 'TOTAL GAIN',
    'investor.portfolio.this_month': 'THIS MONTH',
    'investor.portfolio.projected': 'PROJECTED · NEXT 3 MONTHS',
    'investor.portfolio.next_payout': 'Next: {amount} · {month}',
    'investor.portfolio.avg_month': 'AVG / MO',
    'investor.portfolio.upcoming': 'UPCOMING PAYOUTS · RWF',
    'investor.portfolio.pays_one': '{count} business pays this month',
    'investor.portfolio.pays_other': '{count} businesses pay this month',
    'investor.portfolio.upcoming_note':
        'Tap a month to see which businesses pay you. The total steps down as commercial papers mature and drop out of the schedule.',
    'investor.portfolio.diversification': 'DIVERSIFICATION BY INDUSTRY',
    'investor.portfolio.risk_balance': 'RISK BALANCE',
    'investor.portfolio.concentrated': 'Concentrated position',
    'investor.portfolio.concentrated_body':
        '{name} is {pct}% of your invested capital. Spreading across more businesses lowers your exposure if one underperforms.',
    'investor.portfolio.browse': 'Browse to diversify',
    'investor.portfolio.balanced': 'Well diversified',
    'investor.portfolio.balanced_body':
        'Your capital is spread across several businesses with no single position dominating. Keep it up.',
    'investor.portfolio.balanced_count':
        'Your capital is spread across {count} businesses with no single position dominating. Keep it up.',
    'investor.portfolio.idle': 'IDLE IN WALLET',
    'investor.portfolio.idle_body': 'Put it to work in a new commercial paper.',
    'investor.portfolio.reinvest': 'Reinvest ›',
    'investor.holding.frozen_title': 'This commercial paper is frozen',
    'investor.holding.frozen_body':
        'Rozine has frozen this commercial paper while a review is completed. Payouts resume when it is released; your claim is unchanged.',
    'investor.holding.latest_report': 'Latest report',
    'investor.holding.latest_report_month': '{month} report',
    'investor.holding.on_watch': 'Watchlist · under review',
    'investor.monthly.summary.verified':
        'Verified · figures match the statements',
    'investor.monthly.summary.difference':
        'Watch · the Audit Partner noted a difference',
    'investor.monthly.summary.suspended':
        'Watch · operations suspended when audited',
    'investor.monthly.summary.restricted':
        'Watch · operations restricted when audited',
    'investor.holding.on_plan': 'On plan',
    'investor.holding.invested': 'INVESTED',
    'investor.holding.expected_profit': 'EXPECTED PROFIT',
    'investor.holding.yield': '{rate}% yield',
    'investor.holding.total_at_maturity': 'TOTAL AT MATURITY',
    'investor.holding.principal_yield': 'Principal + yield',
    'investor.holding.received': 'RECEIVED SO FAR',
    'investor.holding.payments': '{made}/{total} payments',
    'investor.holding.due.today': 'Today',
    'investor.holding.due.tomorrow': 'Tomorrow',
    'investor.holding.due.in_days': 'in {count} days',
    'investor.holding.next_payment': 'NEXT PAYMENT',
    'investor.holding.no_next.matured': 'Fully repaid',
    'investor.holding.no_next.paused': 'Paused',
    'investor.holding.on_time': 'ON-TIME RECORD',
    'investor.holding.all_on_time': 'All on time',
    'investor.holding.late_one': '{count} payment late',
    'investor.holding.late_other': '{count} payments late',
    'investor.holding.rating': 'SCORE',
    'investor.holding.out_of_five': 'out of 5',
    'investor.holding.repaid': 'REPAID',
    'investor.holding.month_left_one': '{count} month left',
    'investor.holding.month_left_other': '{count} months left',
    'investor.holding.rating_changed': 'Internal score has changed',
    'investor.holding.rating_changed_body':
        'Rated {from} when you invested · now {to}',
    'investor.holding.rating_changed_note':
        'Ratings update from each audited monthly report.',
    'investor.holding.plan_title': 'One payment deferred',
    'investor.holding.plan_state.on_track': 'On track',
    'investor.holding.plan_state.off_track': 'Off track',
    'investor.holding.plan_body':
        '{name} told us before the due date. Checked against their audited figures, approved, and their internal score dropped a band.',
    'investor.holding.plan_reason': 'Reason given',
    'investor.holding.plan_arrives': 'Money arrives',
    'investor.holding.plan_deferred': 'Deferred',
    'investor.holding.delayed': 'Payment delayed',
    'investor.holding.defaulted': 'Payments defaulted',
    'investor.holding.days_overdue': '{count} days overdue',
    'investor.holding.in_recovery': 'IN RECOVERY',
    'investor.holding.arrears_body':
        'The most recent monthly payment from {name} is late. Its Rozine internal score has been adjusted and our recovery team is engaged.',
    'investor.holding.step.missed.title': 'Payment missed',
    'investor.holding.step.missed.body':
        'Automated systems flagged a late repayment.',
    'investor.holding.step.contacted.title': 'Business contacted',
    'investor.holding.step.contacted.body':
        'Rozine reached out and confirmed the cause.',
    'investor.holding.step.plan.title': 'Recovery plan agreed',
    'investor.holding.step.plan.body':
        'A catch-up schedule is being finalised.',
    'investor.holding.step.resume.title': 'Repayments resume',
    'investor.holding.step.resume.body': 'Normal monthly payments continue.',
    'investor.holding.claim_note':
        'Your principal remains a claim on the business. Rozine pursues recovery on your behalf.',
    'investor.holding.photos': 'PHOTOS',
    'investor.holding.progress': 'REPAYMENT PROGRESS',
    'investor.holding.payments_made': '{made} of {total} payments made',
    'investor.holding.investors': '{count} investors',
    'investor.holding.updates': 'MONTHLY UPDATES',
    'investor.wallet.sale_proceeds.title': 'Sale proceeds',
    'investor.wallet.sale_proceeds.body':
        'Money from selling units on resale stays here, apart from your main wallet, so it is never invested without you choosing to. Move it to your main wallet or withdraw it to your account.',
    'investor.wallet.sale_proceeds.move': 'Move all to main wallet',
    'investor.wallet.sale_proceeds.withdraw': 'Withdraw to my account',
    'investor.wallet.title': 'Wallet',
    'investor.wallet.available': 'AVAILABLE BALANCE',
    'investor.wallet.status.active': 'Active',
    'investor.wallet.status.restricted': 'Restricted',
    'investor.wallet.pending_withdrawal': '{amount} withdrawal pending',
    'investor.wallet.instant': 'Instantly available to invest',
    'investor.wallet.rozine_wallet': 'Rozine Wallet',
    'investor.wallet.deposit': 'Deposit',
    'investor.wallet.withdraw': 'Withdraw',
    'investor.wallet.panel.deposit': 'Add money',
    'investor.wallet.panel.withdraw': 'Withdraw',
    'investor.wallet.amount': 'AMOUNT',
    'investor.wallet.method': 'PAYMENT METHOD',
    'investor.wallet.method_to': 'PAYMENT METHOD',
    'investor.wallet.fee': 'Processing fee',
    'investor.wallet.result.deposit': 'New available balance',
    'investor.wallet.result.withdraw': 'You receive',
    'investor.wallet.confirm.deposit': 'Confirm deposit',
    'investor.wallet.confirm.withdraw': 'Confirm withdrawal',
    'investor.wallet.sending.deposit': 'Sending deposit…',
    'investor.wallet.sending.withdraw': 'Sending withdrawal…',
    'investor.wallet.done.deposit.pending':
        "Deposit of {amount} requested. We'll credit it once {method} confirms.",
    'investor.wallet.done.deposit.succeeded':
        '{amount} from {method} is now in your wallet.',
    'investor.wallet.done.deposit.failed':
        "The {amount} deposit from {method} didn't go through. Nothing was credited.",
    'investor.wallet.done.withdraw.pending':
        "Withdrawal of {amount} to {method} requested. It's paid out once {method} confirms.",
    'investor.wallet.done.withdraw.succeeded':
        '{amount} was paid out to {method}.',
    'investor.wallet.done.withdraw.failed':
        "The {amount} withdrawal to {method} didn't go through. The money is back in your wallet.",
    'investor.wallet.c3.credited': 'Credited',
    'investor.wallet.c3.debited': 'Paid',
    'investor.wallet.processing': 'Sending…',
    'investor.wallet.refusal.TRADE_BELOW_MINIMUM':
        'Enter an amount of at least the minimum',
    'investor.wallet.refusal.INSUFFICIENT_AVAILABLE_FUNDS':
        'Amount exceeds your available balance',
    'investor.wallet.refusal.DAILY_LIMIT': 'Exceeds the daily withdrawal cap',
    'investor.wallet.refusal.RESTRICTION_ACTIVE':
        'Withdrawals are paused on this account. Contact support for help.',
    'investor.wallet.no_methods': 'No payout account linked yet.',
    'investor.wallet.link_account': 'Link an account',
    'investor.wallet.earn.title': 'Earnings history',
    'investor.wallet.earn.subtitle': 'Interest earned and principal returned.',
    'investor.wallet.earn.from': 'From date',
    'investor.wallet.earn.to': 'to',
    'investor.wallet.earn.to_date': 'To date',
    'investor.wallet.earn.ranges': 'Earnings period',
    'investor.wallet.earn.range.3m': '3 months',
    'investor.wallet.earn.range.6m': '6 months',
    'investor.wallet.earn.range.12m': '12 months',
    'investor.wallet.earn.range.ytd': 'This year',
    'investor.wallet.earn.interest': 'INTEREST',
    'investor.wallet.earn.received': 'RECEIVED',
    'investor.wallet.earn.payouts': 'PAYOUTS',
    'investor.wallet.earn.avg': 'AVG / MONTH',
    'investor.wallet.earn.month': 'MONTH',
    'investor.wallet.earn.paid': 'PAID',
    'investor.wallet.earn.total': 'TOTAL IN',
    'investor.wallet.earn.empty': 'No payouts landed between those dates.',
    'investor.wallet.tx.title': 'Transaction history',
    'investor.wallet.tx.title_short': 'Transactions',
    'investor.wallet.tx.export': 'Export',
    'investor.wallet.tx.pdf': 'Download PDF',
    'investor.wallet.tx.csv': 'Download CSV',
    'investor.wallet.tx.ranges': 'Transaction period',
    'investor.wallet.tx.range.today': 'Today',
    'investor.wallet.tx.range.7d': '7 days',
    'investor.wallet.tx.range.30d': '30 days',
    'investor.wallet.tx.range.all': 'All',
    'investor.wallet.tx.kind.deposit': 'Deposit · {counterparty}',
    'investor.wallet.tx.kind.withdrawal': 'Withdrawal · {counterparty}',
    'investor.wallet.tx.kind.investment': 'Investment · {counterparty}',
    'investor.wallet.tx.kind.payout': 'Payout · {counterparty}',
    'investor.wallet.tx.kind.refund': 'Refund · {counterparty}',
    'investor.wallet.tx.kind.fee': 'Fee · {counterparty}',
    'investor.wallet.tx.status.completed': 'Completed',
    'investor.wallet.tx.status.pending': 'Pending',
    'investor.wallet.tx.status.failed': 'Failed',
    'investor.wallet.tx.empty': 'No transactions in this range.',
    'investor.wallet.receipt.label': 'Transaction receipt',
    'investor.wallet.receipt.kind.deposit': 'Deposit',
    'investor.wallet.receipt.kind.withdrawal': 'Withdrawal',
    'investor.wallet.receipt.kind.investment': 'Investment',
    'investor.wallet.receipt.kind.payout': 'Monthly repayment',
    'investor.wallet.receipt.kind.refund': 'Refund',
    'investor.wallet.receipt.kind.fee': 'Fee',
    'investor.wallet.receipt.amount': 'AMOUNT',
    'investor.wallet.receipt.status': 'Status',
    'investor.wallet.receipt.type': 'Type',
    'investor.wallet.receipt.credit': 'Credit',
    'investor.wallet.receipt.debit': 'Debit',
    'investor.wallet.receipt.when': 'Date & time',
    'investor.wallet.receipt.transaction_id': 'Transaction ID',
    'investor.wallet.receipt.reference': 'Reference',
    'investor.wallet.receipt.before': 'Balance before',
    'investor.wallet.receipt.after': 'Balance after',
    'investor.wallet.receipt.gross': 'Gross amount',
    'investor.wallet.receipt.fee': 'Processing fee',
    'investor.wallet.receipt.net': 'Net received',
    'investor.wallet.receipt.principal': 'Principal returned',
    'investor.wallet.receipt.return': 'Return paid',
    'investor.wallet.receipt.payout_fee': 'Investor fee (1%)',
    'investor.wallet.receipt.done': 'Done',
    'investor.profile.title': 'Profile',
    'investor.profile.menu': 'Profile menu',
    'investor.profile.kyc.verified': '✓ KYC Verified',
    'investor.profile.kyc.pending': 'Verification pending',
    'investor.profile.kyc.unverified': 'Not verified',
    'investor.profile.kyc.expired': 'Document expired',
    'investor.profile.type.individual': 'Individual',
    'investor.profile.type.institution': 'Institution',
    'investor.profile.support.label': 'Support',
    'investor.profile.support.title': 'Talk to Rozine support',
    'investor.profile.support.sub':
        'Ask a question or raise a complaint. The team replies in the Help center.',
    'investor.profile.support.message': 'Message',
    'investor.profile.member_since': 'Member since {date}',
    'investor.profile.item.linked': 'Linked accounts',
    'investor.profile.item.statements': 'Statements & tax',
    'investor.profile.item.alerts': 'Notifications',
    'investor.nearby.settings.switch':
        'Tell me when I’m near a business I’ve invested in',
    'investor.nearby.settings.consent':
        'When this is on, this phone checks its own location against the verified locations of the businesses you hold that show an exact pin. Rozine is told only which business you were near and when, never where you are, and stores no location. Switching it off deletes those locations from this phone.',
    'investor.nearby.settings.limits':
        'You get at most one alert a day, and at most two for the same business in any 7 days.',
    'investor.nearby.settings.open_only':
        'In the web app, alerts appear only while Rozine is open.',
    'investor.nearby.settings.on_since': 'On since {date}.',
    'investor.nearby.settings.off': 'Off.',
    'investor.nearby.settings.saving': 'Saving…',
    'investor.nearby.settings.denied':
        'Location is blocked for Rozine on this phone. Allow it in your browser settings, then switch alerts on again.',
    'investor.nearby.settings.unsupported':
        'This browser can’t share its location, so nearby alerts can’t work here.',
    'investor.nearby.settings.failed':
        'We could not save your choice. Try again.',
    'investor.nearby.alert':
        'You’re {distance} m from {name}, one of your businesses.',
    'investor.nearby.perk': {
        one: 'Your investor discount works here ({offer}): {count} use left this month.',
        other: 'Your investor discount works here ({offer}): {count} uses left this month.',
    },
    'investor.nearby.open': 'Open',
    'investor.nearby.dismiss': 'Dismiss',
    'investor.profile.item.automation': 'Automatic investing',
    'investor.profile.item.verification': 'Identity verification',
    'investor.profile.item.terms': 'Terms & Conditions',
    'investor.profile.item.privacy': 'Privacy Note',
    'investor.profile.item.disclaimers': 'Disclaimers',
    'investor.profile.item.personal': 'Personal information',
    'investor.profile.item.plan': 'Rozine Plus · how to unlock',
    'investor.profile.item.security': 'Security center',
    'investor.profile.item.help': 'Help center',
    'investor.profile.plan_title': 'Rozine Plus',
    'investor.profile.personal.name': 'FULL NAME',
    'investor.profile.personal.email': 'EMAIL',
    'investor.profile.personal.phone': 'PHONE',
    'investor.profile.personal.id_type': 'ID TYPE',
    'investor.profile.personal.id_number': 'ID NUMBER',
    'investor.profile.personal.passport_number': 'PASSPORT NUMBER',
    'investor.profile.personal.address': 'ADDRESS',
    'investor.profile.personal.country': 'COUNTRY',
    'investor.profile.personal.country_unknown': 'Unknown',
    'investor.profile.personal.province': 'PROVINCE',
    'investor.profile.personal.district': 'DISTRICT',
    'investor.profile.personal.sector': 'SECTOR',
    'investor.profile.personal.cell': 'CELL',
    'investor.profile.personal.under_review': 'Under review',
    'investor.profile.personal.not_provided': 'Not provided',
    'investor.profile.security.two_factor': 'Two-factor authentication',
    'investor.profile.security.two_factor_on':
        'On · authenticator app code at sign-in',
    'investor.profile.security.login_alerts': 'Login alerts',
    'investor.profile.security.login_alerts_hint':
        'Email me on new device sign-in',
    'investor.profile.security.two_factor_off':
        'Off · add an authenticator app code at sign-in',
    'investor.profile.security.password': 'Change password',
    'investor.profile.pending.plan_title': 'Rozine Plus is not open yet',
    'investor.profile.pending.plan_body':
        'Its bands and charges are still being set. Until then, you invest deal by deal on the terms each deal shows.',
    'investor.help.intro':
        'Answers to the questions investors ask most. Tap any card to read the full answer.',
    'support.help.updated': 'Updated {date}',
    'support.help.updated_long': 'Last updated {date}',
    'support.help.count': { one: '{count} answer', other: '{count} answers' },
    'support.help.still_title': 'Still need help?',
    'support.help.still_body':
        'Message us. We acknowledge every message within 4 hours.',
    'support.help.still_action': 'Message support',
    'investor.deals.nudge.tag': 'Keep learning',
    'investor.deals.nudge.title': 'Continue Investor Academy',
    'investor.deals.nudge.body':
        '{done} of {total} lessons done. Pick up where you left off.',
    'investor.deals.nudge.later': 'Later',
    'investor.deals.nudge.continue': 'Continue',
    'investor.academy.title': 'Investor Academy',
    'investor.academy.learning': 'Learning',
    'investor.academy.summary_start': 'Learn how Rozine commercial papers work',
    'investor.academy.summary_resume': 'Pick up where you left off',
    'investor.academy.summary_done': 'All lessons complete',
    'investor.academy.done_count': '{done} of {total} lessons done',
    'investor.academy.tracks': '{count} tracks',
    'investor.academy.intro':
        'Short lessons on how commercial papers, ratings and repayments work. Your progress is saved on this device only.',
    'investor.academy.group.basics': 'Rozine basics',
    'investor.academy.group.mission': 'Our mission',
    'investor.academy.group.investing': 'Investing 101',
    'investor.academy.group.rozine': 'Investing on Rozine',
    'investor.academy.group_progress': '{done}/{total} done',
    'investor.academy.status.start': 'Start',
    'investor.academy.status.progress': '{done}/{total}',
    'investor.academy.status.done': 'Done ✓',
    'investor.academy.close': 'Close lesson',
    'investor.academy.progress': 'Lesson progress',
    'investor.academy.step': '{step} of {total}',
    'investor.academy.got_it': 'Got it',
    'investor.academy.quick_check': 'Quick check',
    'investor.academy.correct': 'Correct',
    'investor.academy.correct_body': 'That’s right. On to the next one.',
    'investor.academy.wrong': 'Not quite',
    'investor.academy.wrong_body':
        'Take another look at this topic. It comes round once more before the lesson ends.',
    'investor.academy.next': 'Next',
    'investor.academy.finish': 'Finish',
    'investor.academy.done_title': 'Lesson complete',
    'investor.academy.done_body': 'You finished {lesson}.',
    'investor.academy.partial_title': 'Not quite yet',
    'investor.academy.partial_body':
        'You passed {passed} of {total} quick checks in {lesson}. Try the lesson again to finish it.',
    'investor.academy.partial_retry': 'Try the lesson again',
    'investor.academy.done_cta': 'Back to the Academy',
    'investor.academy.lesson.notes.title': 'Rozine commercial papers',
    'investor.academy.lesson.notes.sub': 'What you buy and how it pays',
    'investor.academy.lesson.notes.topic1.title': 'What is a commercial paper?',
    'investor.academy.lesson.notes.topic1.body':
        'A commercial paper is a short loan to a verified Rwandan business, with a minimum investment amount of RWF 5,000. The business repays your principal plus a fixed return over 3 to 6 months.',
    'investor.academy.lesson.notes.topic1.q':
        'Buying a commercial paper means you…',
    'investor.academy.lesson.notes.topic1.option1':
        'Lend to a verified business for a fixed return',
    'investor.academy.lesson.notes.topic1.option2': 'Buy shares in Rozine',
    'investor.academy.lesson.notes.topic1.option3':
        'Get a bonus whatever happens',
    'investor.academy.lesson.notes.topic2.title': 'Returns and repayment',
    'investor.academy.lesson.notes.topic2.body':
        'Each deal shows its total return and term. The business repays in equal monthly instalments, and your share of each one is credited to your wallet, less Rozine’s fee on the return part.',
    'investor.academy.lesson.notes.topic2.q': 'Your return is paid…',
    'investor.academy.lesson.notes.topic2.option1':
        'In one lump sum after a year',
    'investor.academy.lesson.notes.topic2.option2':
        'Monthly, over the term of the commercial paper',
    'investor.academy.lesson.notes.topic2.option3': 'Only if you ask for it',
    'investor.academy.lesson.wallet.title': 'Your Rozine wallet',
    'investor.academy.lesson.wallet.sub': 'Deposits, payouts and withdrawals',
    'investor.academy.lesson.wallet.topic1.title':
        'Available, held and committed',
    'investor.academy.lesson.wallet.topic1.body':
        'Available money is ready to invest or withdraw. Money held for a checkout, or committed to a raise you joined, is set aside until the raise fills or is refunded.',
    'investor.academy.lesson.wallet.topic1.q': 'Money committed to a raise is…',
    'investor.academy.lesson.wallet.topic1.option1':
        'Free to withdraw at any time',
    'investor.academy.lesson.wallet.topic1.option2': 'Lost for good',
    'investor.academy.lesson.wallet.topic1.option3':
        'Set aside until the raise fills or is refunded',
    'investor.academy.lesson.wallet.topic2.title': 'Getting paid',
    'investor.academy.lesson.wallet.topic2.body':
        'Payouts land in your wallet on each payment day. You can put them into another open raise, or withdraw them to a verified account in your own name.',
    'investor.academy.lesson.wallet.topic2.q':
        'When a business repays, the money…',
    'investor.academy.lesson.wallet.topic2.option1':
        'Lands in your wallet automatically',
    'investor.academy.lesson.wallet.topic2.option2':
        'Must be claimed within a day',
    'investor.academy.lesson.wallet.topic2.option3':
        'Goes straight into a new commercial paper',
    'investor.academy.lesson.rating.title': 'Reading the Rozine internal score',
    'investor.academy.lesson.rating.sub': 'One plain label',
    'investor.academy.lesson.rating.topic1.title':
        'What the internal score means',
    'investor.academy.lesson.rating.topic1.body':
        'Every business carries one plain label: Strong, Stable or Distressed, from a published formula using verified facts. Every label may raise, and a riskier label pays a slightly higher rate.',
    'investor.academy.lesson.rating.topic1.q':
        'A Distressed business that passes coverage…',
    'investor.academy.lesson.rating.topic1.option1': 'Cannot raise',
    'investor.academy.lesson.rating.topic1.option2':
        'Can raise, at a slightly higher rate',
    'investor.academy.lesson.rating.topic1.option3': 'Is guaranteed to repay',
    'investor.academy.lesson.rating.topic2.title': 'Using it well',
    'investor.academy.lesson.rating.topic2.body':
        'The score is recomputed with every sealed monthly report. A higher score means lower risk, not no risk, so spread your money across several commercial papers.',
    'investor.academy.lesson.rating.topic2.q':
        'The internal score is best used as…',
    'investor.academy.lesson.rating.topic2.option1': 'A promise of profit',
    'investor.academy.lesson.rating.topic2.option2':
        'A reason to put everything in one commercial paper',
    'investor.academy.lesson.rating.topic2.option3':
        'A guide, alongside spreading your money',
    'investor.academy.lesson.mission.title': 'Why Rozine exists',
    'investor.academy.lesson.mission.sub': 'Our mission and values',
    'investor.academy.lesson.mission.topic1.title': 'The mission',
    'investor.academy.lesson.mission.topic1.body':
        'Rozine connects everyday investors with verified Rwandan businesses that need working capital, so local firms can grow and investors can earn a fixed return.',
    'investor.academy.lesson.mission.topic1.q': 'Rozine exists to…',
    'investor.academy.lesson.mission.topic1.option1':
        'Connect investors with verified local businesses',
    'investor.academy.lesson.mission.topic1.option2': 'Trade foreign shares',
    'investor.academy.lesson.mission.topic1.option3': 'Sell insurance',
    'investor.academy.lesson.mission.topic2.title': 'Transparency first',
    'investor.academy.lesson.mission.topic2.body':
        'Every deal is backed by verified bank and mobile money statements, an independent on-site visit and sealed monthly reports, so you can see what you are investing in.',
    'investor.academy.lesson.mission.topic2.q': 'Rozine backs each deal with…',
    'investor.academy.lesson.mission.topic2.option1':
        'The business’s own promises',
    'investor.academy.lesson.mission.topic2.option2':
        'Verified records and sealed monthly reports',
    'investor.academy.lesson.mission.topic2.option3':
        'A pledge from Rozine to repay',
    'investor.academy.lesson.fundamentals.title': 'Investing fundamentals',
    'investor.academy.lesson.fundamentals.sub': 'Risk and return',
    'investor.academy.lesson.fundamentals.topic1.title': 'Risk and return',
    'investor.academy.lesson.fundamentals.topic1.body':
        'A higher possible return usually comes with higher risk. You can lose some or all of the money you invest if a business does not repay.',
    'investor.academy.lesson.fundamentals.topic1.q':
        'A higher possible return usually comes with…',
    'investor.academy.lesson.fundamentals.topic1.option1': 'No risk at all',
    'investor.academy.lesson.fundamentals.topic1.option2':
        'A promise of profit',
    'investor.academy.lesson.fundamentals.topic1.option3': 'Higher risk',
    'investor.academy.lesson.fundamentals.topic2.title': 'Invest with a plan',
    'investor.academy.lesson.fundamentals.topic2.body':
        'Commercial papers cannot be cashed in before they end, so only invest money you will not need during the term, and decide in advance how much you want to put in.',
    'investor.academy.lesson.fundamentals.topic2.q':
        'Before you invest, you should…',
    'investor.academy.lesson.fundamentals.topic2.option1':
        'Only use money you will not need during the term',
    'investor.academy.lesson.fundamentals.topic2.option2':
        'Borrow to invest more',
    'investor.academy.lesson.fundamentals.topic2.option3':
        'Plan to cash in early',
    'investor.academy.lesson.diversify.title': 'Diversification',
    'investor.academy.lesson.diversify.sub': 'Spread your money out',
    'investor.academy.lesson.diversify.topic1.title': 'Spread it out',
    'investor.academy.lesson.diversify.topic1.body':
        'Spreading your money across several businesses means one that pays late has a smaller effect on your total.',
    'investor.academy.lesson.diversify.topic1.q':
        'Diversifying mainly helps to…',
    'investor.academy.lesson.diversify.topic1.option1':
        'Make every commercial paper pay more',
    'investor.academy.lesson.diversify.topic1.option2':
        'Reduce the effect of one business',
    'investor.academy.lesson.diversify.topic1.option3': 'Remove all risk',
    'investor.academy.lesson.diversify.topic2.title':
        'Mix industries and terms',
    'investor.academy.lesson.diversify.topic2.body':
        'Mixing industries, ratings and terms keeps you from depending on a single shock. You can hold only a set share of any one raise.',
    'investor.academy.lesson.diversify.topic2.q':
        'Mixing industries and terms helps you…',
    'investor.academy.lesson.diversify.topic2.option1':
        'Avoid depending on a single shock',
    'investor.academy.lesson.diversify.topic2.option2': 'Pay lower fees',
    'investor.academy.lesson.diversify.topic2.option3':
        'Hold more than your share limit of a raise',
    'investor.academy.lesson.deals.title': 'Choosing a deal',
    'investor.academy.lesson.deals.sub': 'Reading the deal page',
    'investor.academy.lesson.deals.topic1.title': 'What to check',
    'investor.academy.lesson.deals.topic1.body':
        'On each deal page, look at the internal score, return, term, how much is left to fill, the verified figures and the sealed monthly reports before you commit.',
    'investor.academy.lesson.deals.topic1.q':
        'Before investing you should review…',
    'investor.academy.lesson.deals.topic1.option1': 'Only the business’s name',
    'investor.academy.lesson.deals.topic1.option2': 'How many people liked it',
    'investor.academy.lesson.deals.topic1.option3':
        'Internal score, return, term and verified figures',
    'investor.academy.lesson.deals.topic2.title': 'How much you can put in',
    'investor.academy.lesson.deals.topic2.body':
        'Commercial papers are offered from a minimum investment amount of RWF 5,000, so you can start with RWF 5,000. An investment can never be more than what is left to fill.',
    'investor.academy.lesson.deals.topic2.q': 'The smallest investment is…',
    'investor.academy.lesson.deals.topic2.option1': 'RWF 1,000,000',
    'investor.academy.lesson.deals.topic2.option2':
        'The minimum investment amount of RWF 5,000',
    'investor.academy.lesson.deals.topic2.option3': 'Half of the raise',
    'investor.academy.lesson.repayments.title': 'Repayments and payouts',
    'investor.academy.lesson.repayments.sub': 'How you get paid back',
    'investor.academy.lesson.repayments.topic1.title': 'Paid over the term',
    'investor.academy.lesson.repayments.topic1.body':
        'Before you commit, you see the repayment amounts and term. The first instalment is due one full month after the actual payout to the business, then monthly on the same day (or the month’s last day when needed). Exact due dates are fixed and shown when the commercial papers are issued.',
    'investor.academy.lesson.repayments.topic1.q': 'Rozine repayments are…',
    'investor.academy.lesson.repayments.topic1.option1':
        'Scheduled monthly over the term',
    'investor.academy.lesson.repayments.topic1.option2':
        'A single payment at the end',
    'investor.academy.lesson.repayments.topic1.option3':
        'Whenever the business chooses',
    'investor.academy.lesson.repayments.topic2.title': 'Reinvest or withdraw',
    'investor.academy.lesson.repayments.topic2.body':
        'Each payout is yours to put into another open raise or to withdraw. With automatic investing, Reinvest balance is on by default and invests payouts for you; you can switch it off at any time.',
    'investor.academy.lesson.repayments.topic2.q':
        'When you receive a payout you can…',
    'investor.academy.lesson.repayments.topic2.option1':
        'Only leave it in the commercial paper',
    'investor.academy.lesson.repayments.topic2.option2':
        'Only spend it on fees',
    'investor.academy.lesson.repayments.topic2.option3':
        'Reinvest it or withdraw it',

    'investor.help.group.start': 'Getting started',
    'investor.help.group.returns': 'Returns & payouts',
    'investor.help.group.risk': 'Risk & how businesses are vetted',
    'investor.help.group.portfolio': 'Building your portfolio',
    'investor.help.group.secondary': 'Secondary market',
    'investor.help.group.wallet': 'Wallet, deposits & fees',
    'investor.help.group.safety': "Your money's safety",
    'investor.help.group.account': 'Account & support',
    'investor.help.group.problems': 'If something goes wrong',
    'investor.help.start.what.q': 'What is Rozine and how does investing work?',
    'investor.help.start.what.a':
        "Rozine lets you lend to verified Rwandan businesses through commercial papers. You invest in a business's raise; once the raise is fully funded, the business repays in equal monthly instalments, and your share of principal and return is credited to your Rozine wallet.\n\nRozine runs inside the Capital Market Authority's regulatory sandbox, so some limits apply while the sandbox lasts.",
    'investor.help.start.first.q': 'How do I make my first investment?',
    'investor.help.start.first.a':
        "Verify your identity, then add money to your wallet from a mobile money or bank account in your own name. Open a deal on Market to see its internal score, return, term, schedule and the business's verified figures, choose how much to invest, and confirm.\n\nBefore you confirm, you see the amount and exactly what you get back. You can withdraw a commitment for a full refund within 12 hours, and at any time before the raise reaches 100%.",
    'investor.help.start.minimum.q': 'Is there a minimum investment?',
    'investor.help.start.minimum.a':
        'Commercial papers are offered from a minimum investment amount of RWF 5,000, so you can start with RWF 5,000.\n\nIn any one raise you can commit at most 10% of the target, or 25% for an institutional investor, and an investment can never be larger than what is left to fill. Amounts bought on resale do not count towards these limits.',
    'investor.help.returns.when.q': 'How and when are my returns paid?',
    'investor.help.returns.when.a':
        "The first instalment is due one month after the money is disbursed, and each later one on the same day of the following month. On each due date, the business's payment is shared among holders in proportion to what they hold, and credited to their wallets.\n\nThe full schedule is shown before you commit, and it never changes after the commercial paper is issued.",
    'investor.help.returns.yield.q': 'What return can I expect?',
    'investor.help.returns.yield.a':
        "Each commercial paper pays investors a fixed total return of 11% to 14% of principal for the whole term of 3 to 6 months, set from the business's internal score and term when the raise opens. It is not a yearly rate.\n\nYou pay no fee on what you earn, and you earn the full rate the business pays. Rozine is paid only through the platform fee the business pays when its raise is paid out.",
    'investor.help.returns.guaranteed.q': 'Are my returns guaranteed?',
    'investor.help.returns.guaranteed.a':
        'No. The return shown is what the business has agreed to pay, not a guarantee, and Rozine does not guarantee repayment. You can lose some or all of the money you invest if a business does not repay.\n\nDiversifying across several commercial papers limits the effect of any one business.',
    'investor.help.risk.protected.q': 'Is my capital protected?',
    'investor.help.risk.protected.a':
        'No. Your capital is at risk. Every business is checked from its statements and visited by an independent licensed accountant before it can raise, and every month while its commercial paper is outstanding. That lowers the risk, but it does not remove it.\n\nYou can sell units early only on resale, when another investor buys at your price, so only invest money you will not need during the term.',
    'investor.help.risk.vetting.q':
        'How are businesses vetted before they raise?',
    'investor.help.risk.vetting.a':
        'A business needs verified annual revenue of at least RWF 30,000,000 and 36 months of bank and mobile money statements (12 for a repeat issuer that paid on time). Rozine sizes each commercial paper so that the business earns at least 1.5 times its monthly instalment.\n\nNo commercial paper lists until an Audit Partner has visited the premises and sealed a baseline report.',
    'investor.help.risk.rating.q': 'What is the Rozine internal score?',
    'investor.help.risk.rating.a':
        "It is Rozine's own internal score, not a credit rating from a licensed credit rating agency. Each business carries one of three labels: Strong, Stable or Distressed. It is a verified disclosure from a published formula using time trading, profitability, consistency of profit and size, not a recommendation. Every label may raise, and the rate follows the label.\n\nThe label is recomputed with every sealed monthly report and shown to holders. A new label never changes the terms of a commercial paper already issued.",
    'investor.help.problems.unfilled.q':
        'What happens if a raise I invested in does not fill?',
    'investor.help.problems.unfilled.a':
        '1. A raise is open for 30 days. If it has not reached 100% by then, it closes and nothing is paid out to the business.\n2. The money you committed was only held in your own wallet. The hold is released at once, and your Available balance goes back up by the full amount.\n3. You are told that the raise has closed. Nothing is charged.\n4. The money is yours to invest in another raise or to withdraw to your verified account.\n\nThe same happens if you withdraw a commitment yourself, or if a raise is cancelled.',
    'investor.help.risk.late.q':
        'What happens step by step if a business does not pay?',
    'investor.help.risk.late.a':
        "1. Due date: whatever is in the business's wallet is collected and shared among holders. Anything unpaid is in arrears, a late charge of 5% of the unpaid amount is added, and you are told.\n2. From day 1: the business gets daily reminders, and anything it pays in is collected straight away and shared among holders.\n3. Day 7: Rozine contacts the business directly and its Audit Partner visits. A second 5% late charge is added.\n4. Day 30: a formal legal demand is sent to the business, and a third 5% late charge is added. Late charges are capped at 15% of the instalment, all go to holders, and are paid only as they are collected. Rozine takes none of it.\n5. If the business pays everything it owes before day 31, the commercial paper is current again at once.\n6. Day 31: if arrears remain, the commercial paper is in default. You are told in the app, by SMS and by e-mail, and legal recovery begins under Rwandan commercial law. Collection from the business's wallet continues.\n7. Everything recovered is shared among holders in proportion to what they hold.\n\nRecovery may not return the full amount. Rozine does not guarantee repayment, does not cover shortfalls and earns nothing from a default.",
    'investor.help.portfolio.diversify.q': 'How should I diversify?',
    'investor.help.portfolio.diversify.a':
        'Spread your money across several businesses, industries and terms rather than one commercial paper. If one business pays late, the others soften the effect.\n\nMany investors set a limit for any single commercial paper and add variety over time.',
    'investor.help.portfolio.track.q': 'How do I track my investments?',
    'investor.help.portfolio.track.a':
        "Portfolio shows every holding with its principal, what has been paid and what is still due. Each business's sealed monthly report appears on the holding.\n\nEvery payout is listed in your wallet history, and Profile > Statements & tax holds your statements.",
    'investor.help.portfolio.reinvest.q': 'Can I reinvest my payouts?',
    'investor.help.portfolio.reinvest.a':
        'Yes. With automatic investing, Reinvest balance is on by default, so payouts and repaid principal in your main wallet are invested in new raises by the style you chose. You can switch it off at any time.\n\nYou can also put your balance into any open raise yourself. Money in your Sale proceeds wallet is never invested automatically.',
    'investor.help.secondary.exit.q': 'Can I exit an investment early?',
    'investor.help.secondary.exit.a':
        "Yes, through resale, while it is open. You can list your holding in a current commercial paper for another investor to buy, and the money, less the 2% seller fee, goes to your Sale proceeds wallet.\n\nLate, defaulted or disputed commercial papers cannot be traded, and trading in a commercial paper pauses around each due date until that month's payouts are posted.",
    'investor.help.secondary.price.q': 'How will a resale price be decided?',
    'investor.help.secondary.price.a':
        'You choose the number of units and a whole-franc price per unit. The price can never be higher than the payouts the units still have to come, but it can be lower for a quicker sale.\n\nA listing lasts 7 days and can be relisted at no cost. The seller pays a 2% fee on the sale price; the buyer pays nothing.',
    'investor.help.secondary.guaranteed.q': 'Will a sale be guaranteed?',
    'investor.help.secondary.guaranteed.a':
        'No. A sale needs another investor to buy at your price, so a listing may sell only in part, or not at all.\n\nUnits that do not sell stay yours and keep receiving payouts.',
    'investor.help.wallet.move.q': 'How do I add or withdraw money?',
    'investor.help.wallet.move.a':
        'Deposits come by mobile money or bank from a verified account in your own name. Withdrawals go only to your own verified account, between RWF 1,000 and RWF 2,000,000 each.\n\nManage your accounts under Profile > Linked accounts.',
    'investor.help.wallet.fees.q': 'What fees does Rozine charge investors?',
    'investor.help.wallet.fees.a':
        "None to invest and none on what you earn: you earn the full rate the business pays. Rozine is paid only through the platform fee the business pays when its raise is paid out.\n\nIf you sell units on resale, you pay 2% of the sale price. Withdrawals carry no Rozine fee; the provider's own charge is shown before you confirm.",
    'investor.help.wallet.speed.q': 'How quickly are withdrawals processed?',
    'investor.help.wallet.speed.a':
        'Once you confirm, the withdrawal is sent to your account through the payment provider. An unusual request may be held for review for up to 24 hours.\n\nYou can follow each withdrawal in your wallet history. Money committed to an open raise cannot be withdrawn.',
    'investor.help.safety.held.q': 'Where is my money held?',
    'investor.help.safety.held.a':
        "Customer money will be held in a segregated client account at a licensed Rwandan commercial bank, separate from Rozine's own money. We are in talks with GT Bank to provide that account. No agreement has been signed yet, and Rozine will not take real customer money until the account is open.\n\nOnce it is open, the total of all wallets is matched to that account every day, and only fees that were earned and disclosed can move to Rozine's own account.",
    'investor.help.safety.stop.q': 'What happens if Rozine has to stop?',
    'investor.help.safety.stop.a':
        'New business stops the same day, every commitment in an unfunded raise is refunded in full, and every issued commercial paper keeps being serviced to maturity from a dedicated wind-down reserve.\n\nWithdrawals of wallet balances are free during a wind-down.',
    'investor.help.account.secure.q': 'How is my account kept secure?',
    'investor.help.account.secure.a':
        'Add an authenticator app under Profile > Security center for a code at every sign-in, and turn on login alerts to hear about any new device.\n\nRozine never asks for your password or codes by phone, SMS or e-mail.',
    'investor.help.account.complain.q':
        'How does a complaint work, step by step?',
    'investor.help.account.complain.a':
        "1. Message us from this help center with Contact Rozine Support. Say what happened and, if it helps, which commercial paper or payment it is about.\n2. Your complaint gets a reference number straight away, and you can follow it here.\n3. We acknowledge it within 4 hours.\n4. We aim to resolve it within 48 hours. If we can't, we tell you why and when you will hear from us.\n5. If you are not satisfied with our answer, ask for the complaint to go to our Compliance Officer, and then to Rozine's board.\n6. You can take a complaint to the Capital Market Authority at any stage.",
    'investor.profile.pending.terms_title': 'Coming to the app soon',
    'investor.profile.pending.terms_body':
        'The Terms & Conditions will be readable here once they are published.',
    'investor.profile.pending.privacy_title': 'Coming to the app soon',
    'investor.profile.pending.privacy_body':
        'The Privacy Note will be readable here once it is published.',
    'investor.profile.sign_out': 'Sign out',
    'investor.profile.linked.unlink': 'Unlink',
    'investor.profile.linked.unverified': 'Verifying',
    'investor.profile.linked.none':
        'No payout account yet. Link one to deposit and receive payouts.',
    'investor.profile.linked.empty': 'No payout account linked yet.',
    'investor.profile.linked.new': 'Link a new account',
    'investor.profile.linked.add': '+ Link a new account',
    'investor.profile.linked.type': 'TYPE',
    'investor.profile.linked.type_mobile': 'Mobile money',
    'investor.profile.linked.type_bank': 'Bank account',
    'investor.profile.linked.network': 'NETWORK',
    'investor.profile.linked.mtn': 'MTN MoMo',
    'investor.profile.linked.airtel': 'Airtel Money',
    'investor.profile.linked.bank': 'BANK',
    'investor.profile.linked.mobile_number': 'MOBILE NUMBER',
    'investor.profile.linked.account_number': 'ACCOUNT NUMBER',
    'investor.profile.linked.mobile_placeholder': '07X XXX XXXX',
    'investor.profile.linked.account_placeholder': 'Account number',
    'investor.profile.linked.submit': 'Link account',
    'investor.profile.linked.footnote':
        'Rozine sends a one-off verification debit. Payouts only ever reach an account in your own name.',
    'investor.profile.automation.unavailable_title':
        'Verify your identity first',
    'investor.profile.automation.unavailable_body':
        'Automatic investing starts once your identity is verified and your wallet is open.',
    'investor.switched_off.automatic_investing.title':
        'Automatic investing is switched off for now',
    'investor.switched_off.automatic_investing.body':
        'Rozine has paused automatic investing during the CMA sandbox test. You can see your settings, but nothing here can be changed until it is switched back on. You can still invest manually in eligible raises on Deals.',
    'investor.profile.automation.intro_retail':
        'Rozine places the money in your main wallet into new raises for you, by published rules that are the same for everyone. You choose a monthly budget, a style and whether to reinvest. You never pick labels, terms or sectors, but you may exclude sectors.',
    'investor.profile.automation.intro_institution':
        "Auto-Deploy places your institution's main-wallet money into new raises by published rules that are the same for every investor, up to 25% of any one raise. Rozine never recommends a business: you set the budget, the style and the sectors to exclude.",
    'investor.profile.automation.switch': 'Automatic investing',
    'investor.profile.automation.switch_on':
        'On. Every automatic commitment is notified and can be withdrawn within 12 hours.',
    'investor.profile.automation.switch_off':
        'Off. Switching off never cancels a commitment already made.',
    'investor.profile.automation.budget': 'Monthly budget (RWF)',
    'investor.profile.automation.budget_help':
        'The least you plan to put to work each month. It never limits investing: everything in your main wallet is invested. From day {day} we remind you if you are short of it.',
    'investor.profile.automation.budget_zero':
        'With a budget of 0 we never remind you. Everything in your main wallet is still invested while automatic investing is on.',
    'investor.profile.automation.institution_minimum':
        'An institution distributes at least {amount} a month while Auto-Deploy is on. You committed {committed} at sign-up.',
    'investor.profile.automation.style': 'Investing style',
    'investor.profile.automation.style_steady': 'Steady',
    'investor.profile.automation.style_steady_line':
        'At most 10% of your money in Distressed commercial papers.',
    'investor.profile.automation.style_balanced': 'Balanced',
    'investor.profile.automation.style_balanced_line':
        'At most 25% of your money in Distressed commercial papers. The default.',
    'investor.profile.automation.style_ambitious': 'Ambitious',
    'investor.profile.automation.style_ambitious_line':
        'At most 40% of your money in Distressed commercial papers.',
    'investor.profile.automation.style_ten_businesses':
        'No Distressed commercial paper is bought until you hold 10 businesses. Strong and Stable raises are open to every style. No style promises a return.',
    'investor.profile.automation.reinvest': 'Reinvest balance',
    'investor.profile.automation.reinvest_help':
        'Payouts and repaid principal reaching your main wallet are invested by the same rules. Sale proceeds never are.',
    'investor.profile.automation.exclude': 'Sectors to exclude',
    'investor.profile.automation.exclude_help':
        'For faith or ethical reasons. Raises in these sectors are never bought for you.',
    'investor.profile.automation.exclude_empty':
        'No raise is listed yet, so there are no sectors to choose from.',
    'investor.profile.automation.save': 'Save settings',
    'investor.profile.automation.saving': 'Saving…',
    'investor.profile.automation.saved':
        'Saved. Your settings apply to the next commitment.',
    'investor.profile.automation.money_back': 'Get my money back',
    'investor.profile.automation.money_back_help':
        'If you switch off now, nothing new is invested for you. This is what comes back to your wallet as your commercial papers pay out, including commercial papers you chose yourself.',
    'investor.profile.automation.money_back_committed':
        'Committed to raises not yet paid out',
    'investor.profile.automation.money_back_notes': {
        one: 'Still due on {count} commercial paper',
        other: 'Still due on {count} commercial papers',
    },
    'investor.profile.automation.money_back_by':
        'All of it back by {date}, as the commercial papers mature.',
    'investor.profile.automation.recent': 'Automatic commitments',
    'investor.profile.automation.recent_empty':
        'None yet. They show here as soon as money is placed for you.',
    'investor.profile.automation.standby': 'On standby',
    'investor.profile.automation.standby_help':
        'These raises are full. If an investor withdraws, your standby place is used first. Unused standby is released when the raise funds or closes.',
    'investor.profile.automation.standby_line': '{amount} · placed {date}',
    'investor.profile.automation.standby_cancel': 'Cancel',
    'investor.profile.automation.standby_cancelling': 'Cancelling…',
    'investor.profile.automation.recent_unknown': 'A raise',
    'investor.profile.automation.next': 'Choose a deal yourself',
    'investor.profile.statements.intro':
        'Download portfolio statements and tax summaries. Each is generated from your verified transaction history.',
    'investor.profile.statements.year': 'TAX YEAR {year}',
    'investor.profile.statements.annual': 'Annual returns summary',
    'investor.profile.statements.annual_meta':
        'Total interest earned · fees paid',
    'investor.profile.statements.incomplete':
        'Year still open · figures still moving',
    'investor.profile.statements.download_annual': 'Download annual summary',
    'investor.profile.statements.monthly': 'MONTHLY STATEMENTS',
    'investor.profile.statements.pdf': 'PDF statement',
    'investor.profile.statements.month_open':
        '{month} still open · figures may change',
    'investor.profile.statements.none':
        'No statements yet. Your first appears after your first full month.',
    'investor.profile.statements.disclaimer':
        'Statements are provided for your records. Rozine does not provide tax advice — consult a qualified adviser about your obligations.',
    'business.apply.business.unavailable': 'Unavailable',
    'business.apply.business.ineligible': 'Not eligible to raise yet',
    'business.apply.business.requirement':
        'Verified history: {verified} of {required} months',
    'business.apply.business.uploaded_statements': {
        one: '{count} statement uploaded. Months not yet verified count once an Audit Partner verifies them.',
        other: '{count} statements uploaded. Months not yet verified count once an Audit Partner verifies them.',
    },
    'business.apply.business.no_statements':
        'No statements uploaded yet. Upload them below to start verification.',
    'business.apply.business.obligations':
        'Existing loans and other obligations are checked in the same verification, from your statements and a credit bureau check. There is nothing separate to upload.',
    'business.apply.discard.open': 'Discard this draft',
    'business.apply.discard.confirm_title': 'Discard this draft?',
    'business.apply.discard.confirm_body':
        'It is kept only as history and can’t be reopened. You can start a new application from your home any time.',
    'business.apply.discard.confirm': 'Discard draft',
    'business.apply.discard.discarding': 'Discarding…',
    'business.apply.discard.keep': 'Keep it',
    'business.apply.discard.failed':
        'The draft could not be discarded. Try again.',
    'business.apply.business.reason.VERIFIED_HISTORY_INSUFFICIENT':
        'Some months in your statement window are not verified yet. Upload the missing months below, and they count once an Audit Partner verifies them.',
    'business.apply.business.reason.STATEMENTS_OUT_OF_DATE':
        'Your verified statements end in {through}, which is now more than 45 days ago. Upload your {month} statements below; you can continue once an Audit Partner verifies them.',
    'business.apply.business.reason.OBLIGATION_EVIDENCE_REQUIRED':
        'Your existing loans need a repayment schedule covering the months this raise would run. It comes from your Audit Partner’s statement review and the credit bureau check, so there is nothing to upload. Rozine will contact you if anything is needed.',
    'business.apply.business.reason.STATEMENT_REVIEW_PENDING':
        'Your newest statements are waiting for an Audit Partner’s review. The months already verified still count, so only the new ones need checking. Rozine will tell you if anything is needed.',
    'business.apply.statements.title': 'Bank & Mobile Money statements',
    'business.apply.statements.body':
        'Upload the original statement of every bank and Mobile Money account the business uses (PDF, or a CSV export; up to 10 MB each). Rozine reads them, then an Audit Partner verifies them before your figures and capacity appear here.',
    'business.apply.statements.empty': 'No statements received yet.',
    'business.apply.statements.upload': 'Upload a statement',
    'business.apply.statements.failed':
        'We could not keep this statement. Try again.',
    'business.apply.statements.received': 'Received {date}',
    'business.apply.statements.reading.reading': 'Reading',
    'business.apply.statements.reading.read': 'Read · awaiting verification',
    'business.apply.statements.reading.needs_review': 'Our team will check it',
    'business.apply.statements.reading.verified': 'Verified',
    'business.apply.raise.target_required': 'Enter how much you want to raise.',
    'business.apply.raise.resized_reason':
        '{capacity} is the most you can raise right now: your borrowing capacity sets this limit.',
    'business.apply.raise.resized':
        'You asked for {requested} · this is the offer you accept when you sign',
    'business.apply.raise.schedule': 'Repayment schedule',
    'business.apply.raise.instalment': 'Instalment {n}',
    'business.apply.raise.instalment_final': 'Instalment {n} · final',
    'business.apply.review.your_offer': 'Your offer',
    'business.apply.review.flat_rate': '{rate}% flat',
    'business.apply.review.accept_offer':
        'I accept this offer: {principal} over {months} months, repaid on the schedule above.',
    'business.apply.review.no_offer':
        'There is no offer to accept yet. Go back to your raise to get a quote.',
    'business.apply.review.signatories': 'Signatories',
    'business.apply.review.signatures_required':
        "Signatures the company's mandate requires: {count}",
    'business.apply.review.signed_on': 'Signed · {date}',
    'business.apply.review.signer.signed': 'Signed',
    'business.apply.review.signer.pending': 'Pending',
    'business.apply.review.attestation':
        'Typing your name confirms you are signing yourself. Your verified account, not this name, is what signs.',
    'business.apply.review.waiting':
        'Waiting for {names} to sign. The application is submitted once every required signature is in.',
    'business.apply.review.signed':
        'Every required signature is in, so your application is submitted.',
    'business.apply.review.cannot_sign':
        "Only a signatory on the company's verified mandate can sign this application.",
    'business.apply.review.agreement_unavailable':
        "The agreement isn't available yet.",
    'business.apply.review.agreement_unavailable_body':
        'Rozine has not published the approved terms and risk disclosures for this application, so there is nothing to sign yet. Your draft and your offer stay saved.',
    'business.apply.statements.transcribe':
        'Enter the figures from your statements',
    'business.transcription.title': 'Enter your statement figures',
    'business.transcription.intro':
        'Copy each month from the statements you uploaded: the balance at the start and end, and every transaction in between. An Audit Partner then checks these figures against your original statements. Months count only once they are verified.',
    'business.transcription.saved': 'Figures saved · not yet verified',
    'business.transcription.saved_verified':
        'Figures saved · verified by your Audit Partner',
    'business.transcription.verified.title': 'Verified by your Audit Partner',
    'business.transcription.verified.none':
        'No months are verified yet. An Audit Partner reviews your statements once you save their figures.',
    'business.transcription.verified.months':
        '{count} months verified, {from} to {to}.',
    'business.transcription.verified.pending':
        'Newer figures are waiting for your Audit Partner’s review.',
    'business.transcription.verified.file': 'Verified',
    'business.transcription.verified.awaiting': 'Awaiting verification',
    'business.transcription.no_statements':
        'Upload at least one bank or Mobile Money statement on step 1 first. Then come back to enter its figures.',
    'business.transcription.view_only':
        'You can see your statements, but only someone who can save the application can enter their figures.',
    'business.transcription.months.title': 'Months your statements cover',
    'business.transcription.months.first': 'From',
    'business.transcription.months.last': 'To',
    'business.transcription.months.count': {
        one: '{count} month (at most {max})',
        other: '{count} months (at most {max})',
    },
    'business.transcription.accounts.title': 'Accounts',
    'business.transcription.accounts.hint':
        'Add each bank or Mobile Money account the statements are from. Use letters, numbers, - and _ in the name.',
    'business.transcription.account.unnamed': 'Account {number}',
    'business.transcription.account.name': 'Account name',
    'business.transcription.account.placeholder':
        'e.g. BK-current or MoMo-0788',
    'business.transcription.account.from': 'Opened in',
    'business.transcription.account.until': 'Closed in',
    'business.transcription.account.open': 'Still open',
    'business.transcription.account.remove': 'Remove {account}',
    'business.transcription.account.add': 'Add an account',
    'business.transcription.figures.title': 'Monthly figures',
    'business.transcription.figures.months': 'Choose a month',
    'business.transcription.figures.heading': '{account} · {month}',
    'business.transcription.figures.sources': 'From statement',
    'business.transcription.figures.opening': 'Opening balance (RWF)',
    'business.transcription.figures.opening_fixed':
        'Carried from the month before, or 0 in the month the account opened.',
    'business.transcription.figures.transactions': 'Transactions',
    'business.transcription.figures.none': 'No transactions this month.',
    'business.transcription.figures.closing':
        'Closing balance on the statement (RWF)',
    'business.transcription.figures.computed':
        'Opening balance plus transactions: RWF {amount}',
    'business.transcription.row.label': 'Transaction {number}',
    'business.transcription.row.date': 'Date',
    'business.transcription.row.direction': 'Money',
    'business.transcription.row.in': 'In',
    'business.transcription.row.out': 'Out',
    'business.transcription.row.amount': 'Amount (RWF)',
    'business.transcription.row.type': 'What it was',
    'business.transcription.row.choose': 'Choose…',
    'business.transcription.row.link.transfer':
        'The same transfer on your other account',
    'business.transcription.row.link.owner_return':
        'The owner withdrawal it pays back',
    'business.transcription.row.reference': 'Reference on the statement',
    'business.transcription.row.remove': 'Remove {row}',
    'business.transcription.row.add': 'Add a transaction',
    'business.transcription.type.in.operating_inflow':
        'Sales or other business income',
    'business.transcription.type.in.financing': 'Loan or investment received',
    'business.transcription.type.in.transfer':
        'Transfer from your other account',
    'business.transcription.type.in.owner_return': 'Owner paid money back',
    'business.transcription.type.out.operating_outflow': 'Business expense',
    'business.transcription.type.out.debt_service': 'Loan repayment',
    'business.transcription.type.out.owner_draw': 'Owner withdrawal',
    'business.transcription.type.out.transfer':
        'Transfer to your other account',
    'business.transcription.problem.months':
        'Choose the first and last month your statements cover.',
    'business.transcription.problem.too_many_months':
        'Choose {max} months at most.',
    'business.transcription.problem.no_accounts': 'Add at least one account.',
    'business.transcription.problem.account_name':
        'Give the account a name using letters, numbers, - and _.',
    'business.transcription.problem.account_duplicate':
        'Two accounts have the same name.',
    'business.transcription.problem.account_dates':
        'An account cannot close before it opens.',
    'business.transcription.problem.sources':
        'Tick the statement these figures are from.',
    'business.transcription.problem.balance':
        'Enter the opening and closing balances in whole francs.',
    'business.transcription.problem.row_amount':
        'Enter each amount in whole francs.',
    'business.transcription.problem.row_date':
        'Each transaction date must be in this month.',
    'business.transcription.problem.row_reference':
        'Each transaction needs its own reference.',
    'business.transcription.problem.row_type':
        'Choose what each transaction was.',
    'business.transcription.problem.row_link':
        'Link each transfer or owner pay-back to its other side.',
    'business.transcription.problem.difference':
        'This month does not add up: the opening balance plus transactions must equal the closing balance.',
    'business.transcription.problem.closed_balance':
        'An account must end at 0 in the month it closed.',
    'business.transcription.to_fix': {
        one: '{count} thing to fix before saving',
        other: '{count} things to fix before saving',
    },
    'business.transcription.reviewed':
        'I checked every figure against my original statements.',
    'business.transcription.save': 'Save figures',
    'business.transcription.saving': 'Saving…',
    'business.transcription.failed':
        'We could not save these figures. Try again.',
    'business.apply.view_only':
        'You can view this application, but not change it.',
    'business.apply.submitted.application_id': 'Application ID · {id}',
    'business.apply.outcome.checking.title': 'Checking what happened',
    'business.apply.outcome.checking.body':
        "The connection dropped before the server answered. We're asking whether your request went through.",
    'business.apply.outcome.unconfirmed.title': "We couldn't confirm this yet",
    'business.apply.outcome.unconfirmed.body':
        'Nothing will be sent again until the server confirms what happened to your request.',
    'business.apply.outcome.pending.title': 'Still being processed',
    'business.apply.outcome.pending.body':
        'The server has your request and is still working on it.',
    'business.apply.outcome.not_recorded.title': 'No result recorded',
    'business.apply.outcome.not_recorded.body':
        'The server has no result for your request yet. You can send exactly the same request again.',
    'business.apply.outcome.check_again': 'Check again',
    'business.apply.outcome.try_again': 'Try again',
    'business.apply.outcome.refused.VERSION_CONFLICT':
        "This application changed since you opened it. We've loaded the latest version — check it and try again.",
    'business.apply.outcome.refused.IDEMPOTENCY_CONFLICT':
        "This request was already used with different details, so it was not sent again. We've loaded the latest version.",
    'business.apply.outcome.refused.QUOTE_STALE':
        'Your quote changed before you signed. Check the new offer and accept it again.',
    'business.apply.outcome.refused.DOCUMENT_VERSION_STALE':
        'A document or disclosure changed before you signed. Read the new version and accept it again.',
    'business.apply.outcome.refused.ACTION_FORBIDDEN':
        "You can't do this for this business.",
    'business.apply.outcome.refused.MANDATE_REQUIRED':
        "Your verified mandate doesn't let you sign for this business.",
    'business.apply.outcome.refused.NOT_FOUND':
        'This application is no longer available to you.',
    'business.apply.outcome.refused.denied':
        'Your access has changed. Return to your apps and try again.',
    'business.apply.outcome.refused.failed':
        "The server couldn't complete this. We've loaded the latest version.",
    'business.publish.unavailable':
        'Publishing opens once your application is approved and fully signed, and the listing flow is ready.',
    'business.apply.outcome.refused.MANDATE_STALE':
        "The company's signing mandate changed before you signed. Check who must sign now, then sign again.",
    'business.apply.outcome.refused.APPLICATION_PENDING_REVIEW':
        "Your business already has an application under review. You can apply again once it's decided.",
    'business.apply.outcome.refused.APPLICATION_STEP_INVALID':
        'Go back to Review & sign to submit this application.',
    'business.apply.pending_review.link': 'View the application under review',
    'business.apply.review.document_summary': 'Summary',
    'business.apply.review.document_full_text': 'Full text',
    'business.apply.review.reduce.open': 'Take a smaller amount',
    'business.apply.review.reduce.label': 'Amount you want (RWF)',
    'business.apply.review.reduce.help':
        'Up to the offer, in multiples of the minimum investment amount of {unit}. We recalculate the offer for this amount and you accept it again.',
    'business.apply.review.reduce.submit': 'Recalculate',
    'business.apply.review.reduce.cancel': 'Keep the offer',
    'business.apply.review.reduced':
        'You chose {principal} of the {offered} offered.',
    'business.apply.review.use_full': 'Use the full offer',
    'business.apply.recalculating': 'Recalculating…',
    'auditor.capture.unavailable':
        "The capture app isn't available for this assignment yet, so photos and the check-in can't be taken. There's no way to capture them on the web.",
    'auditor.photos.add_unavailable': 'Capture unavailable',
    'auditor.checkin.position_unavailable': 'Position unavailable',
    'auditor.ledger.ingested': 'Received · not yet reviewed',
    'auditor.reason.label': 'Reason',
    'auditor.reason.explanation_required': 'Factual explanation (required)',
    'auditor.reason.explanation_optional': 'Explanation (optional)',
    'auditor.outcome.conflict.blocking.reassignment_pending':
        'Your conflict has been recorded. Work on this assignment is stopped while Audit Operations arranges reassignment.',
    'auditor.outcome.conflict.blocking.reassigned':
        'Your conflict has been recorded and {business} has been reassigned. Your work on this assignment has stopped.',
    'auditor.outcome.conflict.blocking.recorded':
        'Your conflict has been recorded. Work on this assignment is stopped.',
    'auditor.outcome.conflict.blocking.closed':
        'Your conflict has been recorded. Audit Operations has closed this assignment, and your work on it has stopped.',
    'auditor.seal.cites': 'Evidence: {ids}',
    'auditor.seal.evidence': 'Evidence sealed with this report',
    'auditor.seal.versions':
        'Procedure {procedure} · findings {findings} · evidence {evidence}',
    'auditor.seal.code_title': "Confirm it's you",
    'auditor.seal.code_lead':
        'Enter the six-digit code from your authenticator app to seal under licence {licence}.',
    'auditor.seal.code_label': 'Six-digit authenticator code',
    'auditor.seal.code_scope':
        'This code only confirms that you are the one sealing. It says nothing about the phones or devices used to capture the evidence.',
    'auditor.seal.code_wrong':
        "That code didn't match. Enter the current code from your authenticator.",
    'auditor.seal.code_expired':
        'Your confirmation expired before the seal went through. Enter a new code.',
    'auditor.seal.code_throttled':
        'Too many attempts. You can enter a new code in {wait}.',
    'auditor.seal.code_throttled_later':
        'Too many attempts. Wait a moment, then enter a new code.',
    'auditor.seal.code_unreachable':
        "Rozine couldn't be reached to check your code. Nothing was sealed — enter a new code to try again.",
    'auditor.seal.sealing': 'Sealing…',
    'auditor.seal.mfa_title': 'Turn on two-factor authentication to seal',
    'auditor.seal.mfa_body':
        "Sealing asks for a code from an authenticator app you've confirmed on your account. Set one up in your security settings, then come back to seal.",
    'auditor.seal.mfa_settings': 'Open security settings',
    'auditor.sealed.report_id': 'Report',
    'auditor.sealed.signature_ref': 'Signature',
    'auditor.sealed.key_id': 'Key',
    'auditor.sealed.amended_by':
        'Report {report} amends this one; this report stays as sealed.',
    'auditor.sealed.open_amendment': 'Open the amendment',
    'auditor.sealed.verify': 'Verify seal',
    'auditor.audit.amends':
        'This is a linked amendment of report {report}. That report remains unchanged.',
    'auditor.audit.open_original': 'Open the original',
    'auditor.audit.guide.label': 'How to do this step',
    'auditor.audit.guide.how_to': 'How to',
    'auditor.audit.guide.part.do': 'Do',
    'auditor.audit.guide.part.enter': 'Enter',
    'auditor.audit.guide.part.upload': 'Upload',
    'auditor.audit.guide.part.done': 'Done when',
    'auditor.audit.guide.uploads_rule':
        'Collect only what proves a figure: statements, invoices, receipts, contracts, loan agreements, certificates, minutes, audit reports, and premises and asset photos. Never collect staff names or personal details (the RSSB total page only, names covered), passwords or PINs, medical records, or anything about your other clients. Uploads are encrypted and seen only by you, the business and Rozine.',
    'auditor.audit.guide.review.do':
        'Read the business file before you go on site.',
    'auditor.audit.guide.review.done':
        'You have read the file. Continue to check in.',
    'auditor.audit.guide.review.how':
        'Open each document in the file and note what you need to see on site. Nothing is recorded in this step.',
    'auditor.audit.guide.check_in.do':
        'Check in at the business premises with the capture app.',
    'auditor.audit.guide.check_in.enter':
        'Nothing to type. Your position and the time come from your phone.',
    'auditor.audit.guide.check_in.done':
        'Your check-in has arrived and shows here.',
    'auditor.audit.guide.check_in.how':
        'Stand inside the premises, open the capture app, allow location and check in. A check-in with a weak location goes to review; carry on.',
    'auditor.audit.guide.photos.do':
        'Take every required site photo live in the capture app.',
    'auditor.audit.guide.photos.upload':
        'Live photos only. Gallery uploads are refused.',
    'auditor.audit.guide.photos.done':
        'Every required photo has arrived and has a title.',
    'auditor.audit.guide.photos.how':
        'Photograph the premises and the stock as the list asks. Each photo carries its own time and place. Add more photos only where they prove a figure.',
    'auditor.audit.guide.ledger.do':
        'Count the stock and enter the inventory value you counted.',
    'auditor.audit.guide.ledger.enter':
        'Inventory value in whole francs, for example 1250000.',
    'auditor.audit.guide.ledger.upload':
        'The original ledger as a PDF or CSV, up to 10 MB.',
    'auditor.audit.guide.ledger.done':
        'The ledger is attached and the difference from the reported figure is shown.',
    'auditor.audit.guide.ledger.how':
        'Count what is on the shelves, add up its value and type the total. Then attach the ledger the business keeps. A scan without text is marked for manual review.',
    'auditor.audit.guide.statements.do':
        'Read what the bank, MoMo and POS statements on file report for the month.',
    'auditor.audit.guide.statements.done':
        'You have read money in, money out and the net for the month.',
    'auditor.audit.guide.statements.how':
        'Open each statement to see where a figure comes from. Nothing is typed here; the figures come from the statements.',
    'auditor.audit.guide.count.do':
        'Tick the proof you actually saw, then enter what you observed.',
    'auditor.audit.guide.count.enter':
        'Cash on hand in whole francs and the stock units you counted. For example 450000 and 120.',
    'auditor.audit.guide.count.done':
        'Every figure is entered and every listed proof is ticked.',
    'auditor.audit.guide.count.how':
        'Count the cash and the stock yourself. Each figure is compared to the statements on file; nothing here comes from the business.',
    'auditor.audit.guide.cash_sales.do':
        'Record the cash sales this month that were never paid into a bank or mobile-money account.',
    'auditor.audit.guide.cash_sales.enter':
        'One amount in whole francs. For example 15000. Enter 0 if every sale was deposited.',
    'auditor.audit.guide.cash_sales.done':
        'An amount is entered, even if it is 0.',
    'auditor.audit.guide.cash_sales.how':
        'Compare the sales book and receipts with the deposits on the statements. Cash kept back for change or spent before banking counts as not deposited.',
    'auditor.audit.guide.costs.do':
        'Sort this month’s costs into the six categories.',
    'auditor.audit.guide.costs.enter':
        'An amount in whole francs for each category: stock, staff, premises, transport, taxes and other. For example stock 400000. Enter 0 where there was no cost.',
    'auditor.audit.guide.costs.done':
        'Every category has an amount, even if it is 0.',
    'auditor.audit.guide.costs.how':
        'Use the invoices, receipts and statement payments for the month. Put each cost in one category only; anything that fits none goes under Other.',
    'auditor.audit.guide.history.do':
        'Compare each month of the verified history with the business’s statements.',
    'auditor.audit.guide.history.done':
        'You ticked that every month matches the statements.',
    'auditor.audit.guide.history.how':
        'Open the statements for a month, check the money in and out against the row, and move on. Raise anything that does not match with the business before you tick.',
    'auditor.audit.guide.premises.do':
        'Say who holds the premises and list the business’s main assets.',
    'auditor.audit.guide.premises.enter':
        'Owned, rented or shared, then each main asset with an estimated value in whole francs. For example Delivery motorbike, 1800000.',
    'auditor.audit.guide.premises.done':
        'Who holds the premises is chosen. Assets are optional; list at most 10.',
    'auditor.audit.guide.premises.how':
        'Ask for the title deed or the lease. Walk the premises and list only what the business uses to trade, such as vehicles, machines and cold rooms.',
    'auditor.audit.guide.people.do':
        'Check the identity of every director and owner, and confirm the management profiles.',
    'auditor.audit.guide.people.done': 'Both checks are ticked.',
    'auditor.audit.guide.people.how':
        'Compare each person’s ID with the RDB register extract. Confirm that the management profiles the business gave match the people you met.',
    'auditor.audit.guide.registration.do':
        'Check the registration certificate and record the tax clearance expiry date.',
    'auditor.audit.guide.registration.enter':
        'The tax clearance expiry date as written on the certificate. For example 31 March 2027.',
    'auditor.audit.guide.registration.done':
        'The certificate is ticked as checked and a date is entered.',
    'auditor.audit.guide.registration.how':
        'The company name and code on the RDB certificate must match the business’s record. Read the expiry from the RRA tax clearance certificate.',
    'auditor.audit.guide.trading.do':
        'Record the month the business started trading.',
    'auditor.audit.guide.trading.enter':
        'A month and year. For example June 2021.',
    'auditor.audit.guide.trading.done': 'A month is entered.',
    'auditor.audit.guide.trading.how':
        'Use the earliest invoice, statement or trading licence you can see, not the registration date if trading began later.',
    'auditor.audit.guide.available.do':
        'Ask to see every cash box, bank and mobile-money balance the business could pay from today.',
    'auditor.audit.guide.available.enter':
        'The total available now, in whole francs.',
    'auditor.audit.guide.available.done':
        'Every proof you saw is ticked and the total is entered.',
    'auditor.audit.guide.available.how':
        'Count cash yourself and read balances on the live app or a same-day statement, not a printout from earlier.',
    'auditor.audit.guide.reason.do':
        'Ask why the repayment is late and pick the one reason that fits best.',
    'auditor.audit.guide.reason.enter':
        'One reason from the list, and a short note if it is Other.',
    'auditor.audit.guide.reason.done': 'A reason is chosen.',
    'auditor.audit.guide.reason.how':
        'Record what you were told and saw. Do not agree a plan, a new date or any discount: nothing is negotiated on this visit.',
    'auditor.audit.guide.drawings.do':
        'Record what the owners took out of the business this month.',
    'auditor.audit.guide.drawings.enter':
        'One amount in whole francs. For example 150000. Enter 0 if nothing was taken.',
    'auditor.audit.guide.drawings.done':
        'An amount is entered, even if it is 0.',
    'auditor.audit.guide.drawings.how':
        'Look for transfers and cash taken by the owners in the statements and the cash book. Count salaries paid to owners only if they are not on the payroll.',
    'auditor.audit.guide.loans.do':
        'List every loan the business owes anyone other than Rozine.',
    'auditor.audit.guide.loans.enter':
        'For each loan: who lent it, what is still owed and the monthly payment, in whole francs. For example Bank of Kigali, 2400000 and 200000.',
    'auditor.audit.guide.loans.done':
        'Each loan has a lender and the amount still owed. A business with no other loans continues with an empty list.',
    'auditor.audit.guide.loans.how':
        'Ask the owner and check the statements for regular repayments. Read the figures from the loan agreement or the lender’s latest statement.',
    'auditor.audit.guide.differences.do':
        'Give each cause of the cash difference an amount until nothing is left to explain.',
    'auditor.audit.guide.differences.enter':
        'Whole francs per cause. For example 20000 for personal spending and 6000 for an entry error.',
    'auditor.audit.guide.differences.done':
        'The amounts add up to the whole difference, to the franc. A month with no difference has nothing to explain.',
    'auditor.audit.guide.differences.how':
        'Ask the owner about each gap and check it against the ledger or receipts. Use only the causes listed; the amounts are sealed with the cash finding.',
    'auditor.differences.title': 'Explain the difference',
    'auditor.differences.lead':
        'Split the gap between the cash counted and what the statements report across its causes, to the franc.',
    'auditor.differences.lead_none':
        'The cash counted matches the statements, so there is nothing to explain.',
    'auditor.differences.reported': 'Statements',
    'auditor.differences.observed': 'Counted',
    'auditor.differences.difference': 'Difference',
    'auditor.differences.unavailable': 'Unavailable',
    'auditor.differences.lead_declared':
        'Split the gaps in cash, costs and owner drawings across their causes, to the franc.',
    'auditor.differences.lead_none_declared':
        'Cash, costs and owner drawings all match, so there is nothing to explain.',
    'auditor.differences.parts': 'Also to explain',
    'auditor.differences.part.costs':
        'Costs: declared {declared}, verified {verified}',
    'auditor.differences.part.drawings':
        'Owner drawings: declared {declared}, verified {verified}',
    'auditor.differences.not_recorded': 'not recorded',
    'auditor.differences.total': 'Total to explain',
    'auditor.differences.causes': 'Causes',
    'auditor.differences.amount': 'Amount for {cause}',
    'auditor.differences.balanced': 'The whole difference is explained.',
    'auditor.differences.left': '{amount} still to explain.',
    'auditor.differences.over':
        '{amount} more than the difference. Lower an amount.',
    'auditor.differences.cause.unrecorded_sales': 'Sales not recorded',
    'auditor.differences.cause.unproven_expense': 'Expense without proof',
    'auditor.differences.cause.personal_spending':
        'Personal spending from the business',
    'auditor.differences.cause.wrong_month': 'Recorded in the wrong month',
    'auditor.differences.cause.entry_error': 'Entry error',
    'auditor.differences.cause.counted_twice': 'Counted twice',
    'auditor.cash_sales.title': 'Cash sales not deposited',
    'auditor.cash_sales.lead':
        'Cash taken this month that never reached a bank or mobile-money account, from the sales book and receipts.',
    'auditor.cash_sales.amount': 'Not deposited this month',
    'auditor.cash_sales.hint': 'Enter 0 if every cash sale was deposited.',
    'auditor.costs.title': 'Costs',
    'auditor.costs.lead':
        'This month’s costs in the six categories the business also uses for its monthly figures.',
    'auditor.costs.category.stock': 'Stock and supplies',
    'auditor.costs.category.staff': 'Staff',
    'auditor.costs.category.premises': 'Premises',
    'auditor.costs.category.transport': 'Transport',
    'auditor.costs.category.taxes': 'Taxes and fees',
    'auditor.costs.category.other': 'Other',
    'auditor.costs.declared': 'Declared {amount}',
    'auditor.costs.declared_total': 'Business declared',
    'auditor.costs.verified_gap': 'Difference from the declaration',
    'auditor.costs.use_declared': 'Start from the declared figures',
    'auditor.costs.declared_hint':
        'The business declared these figures for the month. Check each one against the statements and receipts and correct it; any difference is explained in step 9.',
    'auditor.costs.not_declared':
        'The business has not sent its figures for this month, so there is nothing to compare.',
    'auditor.costs.total': 'Total costs',
    'auditor.costs.hint': 'Enter 0 for a category with no cost this month.',
    'auditor.history.title': 'Trading history',
    'auditor.history.lead':
        'The verified money in and out for the last {count} months, newest first.',
    'auditor.history.none': 'No verified history is on file yet.',
    'auditor.history.month': 'Month',
    'auditor.history.in': 'Money in (RWF)',
    'auditor.history.out': 'Money out (RWF)',
    'auditor.history.checked':
        'I compared every month with the statements and they match.',
    'auditor.premises.title': 'Premises and assets',
    'auditor.premises.lead':
        'Who holds the premises, and the main assets the business trades with.',
    'auditor.premises.tenure': 'The premises are',
    'auditor.premises.tenure.owned': 'Owned by the business',
    'auditor.premises.tenure.rented': 'Rented',
    'auditor.premises.tenure.shared': 'Shared with another business',
    'auditor.premises.assets': 'Main assets',
    'auditor.premises.none':
        'No assets listed. Continue if the business trades without any.',
    'auditor.premises.item': 'Asset {number}',
    'auditor.premises.asset': 'What it is',
    'auditor.premises.value': 'Estimated value (RWF)',
    'auditor.premises.remove': 'Remove asset {number}',
    'auditor.premises.add': 'Add an asset',
    'auditor.people.title': 'Directors, owners and managers',
    'auditor.people.lead':
        'Check who owns and runs the business before it lists for the first time.',
    'auditor.people.owners_confirmed':
        'I checked the ID of every director and owner against the RDB register.',
    'auditor.people.management_confirmed':
        'The management profiles match the people I met.',
    'auditor.registration.title': 'Registration and tax',
    'auditor.registration.lead':
        'The RDB certificate and the RRA tax clearance, as you saw them.',
    'auditor.registration.confirmed':
        'The RDB certificate matches the business’s name and code.',
    'auditor.registration.no_tax':
        'The business has no tax clearance certificate',
    'auditor.registration.tax': 'Tax clearance expires',
    'auditor.trading.title': 'Date trading started',
    'auditor.trading.lead':
        'The month the business began trading, from its earliest records.',
    'auditor.trading.since': 'Trading since',
    'auditor.available.title': 'Money available now',
    'auditor.available.lead':
        'The repayment is 7 days late. Record what the business could pay with today.',
    'auditor.available.proofs': 'Proof seen',
    'auditor.available.amount': 'Available now',
    'auditor.available.hint':
        'Cash on hand plus bank and mobile-money balances. Enter 0 if there is none.',
    'auditor.late_reason.title': 'Why it is late',
    'auditor.late_reason.lead':
        'Choose the reason that fits best. Nothing is negotiated on this visit.',
    'auditor.late_reason.option.sales_fell': 'Sales fell',
    'auditor.late_reason.option.customers_owe': 'Customers have not paid',
    'auditor.late_reason.option.unexpected_cost': 'An unexpected cost',
    'auditor.late_reason.option.stock_bought': 'Money went on stock',
    'auditor.late_reason.option.owner_away': 'Owner away or unwell',
    'auditor.late_reason.option.trading_stopped': 'Trading has stopped',
    'auditor.late_reason.option.other': 'Other',
    'auditor.late_reason.note': 'Note (optional)',
    'auditor.late_reason.note_required': 'Say what happened',
    'auditor.drawings.title': 'Owner drawings',
    'auditor.drawings.lead':
        'What the owners took out of the business this month, from the statements and the cash book.',
    'auditor.drawings.amount': 'Taken by the owners this month',
    'auditor.drawings.declared': 'Business declared {amount} paid to owners.',
    'auditor.drawings.use_declared': 'Start from the declared figure',
    'auditor.drawings.declared_hint':
        'Check it against the statements and cash book and correct it; any difference is explained in step 9.',
    'auditor.drawings.not_declared':
        'The business has not sent its figures for this month, so there is nothing to compare.',
    'auditor.drawings.hint': 'Enter 0 if the owners took nothing.',
    'auditor.loans.title': 'Other loans',
    'auditor.loans.lead':
        'Every loan the business owes anyone other than Rozine, from the agreement or the lender’s statement.',
    'auditor.loans.none':
        'No other loans recorded. Continue if the business owes no one else.',
    'auditor.loans.item': 'Loan {number}',
    'auditor.loans.lender': 'Lender',
    'auditor.loans.outstanding': 'Still owed (RWF)',
    'auditor.loans.monthly_payment': 'Monthly payment (RWF)',
    'auditor.loans.remove': 'Remove loan {number}',
    'auditor.loans.add': 'Add a loan',
    'auditor.audit.guide.staff.do':
        'Record how many people the business employs, from the RSSB declaration.',
    'auditor.audit.guide.staff.enter':
        'One whole number. For example 6. Enter 0 if no one is employed.',
    'auditor.audit.guide.staff.done':
        'A number is entered and the RSSB total page is checked.',
    'auditor.audit.guide.staff.how':
        'Ask for the latest RSSB declaration and read the total from its summary page. Ask the owner to cover the names; Rozine never collects employee details.',
    'auditor.audit.guide.expiries.do':
        'Record when the tax and RSSB clearance certificates expire.',
    'auditor.audit.guide.expiries.enter':
        'Two dates, as printed on each certificate. For example 31/03/2027.',
    'auditor.audit.guide.expiries.done':
        'Both dates are entered, even if one has already passed.',
    'auditor.audit.guide.expiries.how':
        'Read each date from the certificate itself, not from what the owner says. An expired certificate is recorded as you saw it.',
    'auditor.audit.guide.loan_use.do':
        'Say how the Rozine loan money was used this month.',
    'auditor.audit.guide.loan_use.enter':
        'Choose as planned, partly or not as planned. Anything but as planned needs one line, for example: Part paid the October rent.',
    'auditor.audit.guide.loan_use.done':
        'An answer is chosen, with a line saying where the money went if it was not as planned.',
    'auditor.audit.guide.loan_use.how':
        'Compare what the money paid for with the use stated in the prospectus. Check receipts or statements for the larger payments.',
    'auditor.audit.guide.changes.do':
        'Ask about four changes since the last visit.',
    'auditor.audit.guide.changes.enter':
        'Yes or no for each: a new loan, a director change, an ownership change, a legal claim.',
    'auditor.audit.guide.changes.done': 'Every question has a yes or no.',
    'auditor.audit.guide.changes.how':
        'Ask the owner each question plainly and check the registry extract or loan papers where you can. A yes is sealed with the report.',
    'auditor.staff.title': 'Staff count',
    'auditor.staff.lead':
        'How many people the business employs, read from the RSSB total page.',
    'auditor.staff.count': 'People employed',
    'auditor.staff.rssb_checked':
        'I checked this against the RSSB total page, with the names covered.',
    'auditor.expiries.title': 'Tax and RSSB expiry dates',
    'auditor.expiries.lead':
        'The expiry date printed on each clearance certificate.',
    'auditor.expiries.tax': 'Tax clearance expires',
    'auditor.expiries.rssb': 'RSSB clearance expires',
    'auditor.loan_use.title': 'Use of the loan money',
    'auditor.loan_use.lead':
        'Whether the Rozine loan money went where the prospectus said.',
    'auditor.loan_use.option.as_planned': 'As planned',
    'auditor.loan_use.option.partly': 'Partly as planned',
    'auditor.loan_use.option.not_as_planned': 'Not as planned',
    'auditor.loan_use.note': 'Note (optional)',
    'auditor.loan_use.note_required': 'Where did the money go?',
    'auditor.changes.title': 'Changes',
    'auditor.changes.lead': 'Has any of these changed since the last visit?',
    'auditor.changes.kind.new_debt': 'A new loan or debt',
    'auditor.changes.kind.director_change': 'A change of director',
    'auditor.changes.kind.ownership_change':
        'A change of owners or shareholders',
    'auditor.changes.kind.legal_claim': 'A legal claim against the business',
    'auditor.changes.yes': 'Yes',
    'auditor.changes.no': 'No',
    'auditor.audit.guide.seal.do':
        'Check the result, then seal with your authenticator code.',
    'auditor.audit.guide.seal.enter':
        'The six-digit code from your authenticator app.',
    'auditor.audit.guide.seal.done':
        'Every earlier step is complete. Seal stays off until then.',
    'auditor.audit.guide.seal.how':
        'Read the findings once more. When you seal, the report is fixed under your licence and the business has 24 hours to dispute it.',
    'auditor.receipt.title': 'Conflict recorded',
    'auditor.receipt.body.reassignment_pending':
        'Your conflict has been recorded. Work on this assignment is stopped while Audit Operations arranges reassignment.',
    'auditor.receipt.body.reassigned':
        'Your conflict has been recorded and the assignment has been reassigned. You no longer have access to its file.',
    'auditor.receipt.body.recorded':
        'Your conflict has been recorded. Work on this assignment is stopped, and you no longer have access to its file.',
    'auditor.receipt.body.closed':
        'Your conflict has been recorded. Audit Operations has closed this assignment, and you no longer have access to its file.',
    'auditor.receipt.status': 'Assignment',
    'auditor.receipt.state.reassignment_pending': 'Reassignment pending',
    'auditor.receipt.state.reassigned': 'Reassigned',
    'auditor.receipt.state.recorded': 'Recorded',
    'auditor.receipt.state.closed': 'Closed by Audit Operations',
    'auditor.receipt.kind': 'Kind of interest',
    'auditor.receipt.declared': 'Declared',
    'auditor.receipt.note': 'Your explanation',
    'auditor.evidence.title': 'Evidence',
    'auditor.evidence.captured': 'Captured',
    'auditor.evidence.source': 'Source',
    'auditor.evidence.attestation': 'Device attestation',
    'auditor.evidence.position': 'Position',
    'auditor.evidence.accuracy': 'Accuracy',
    'auditor.evidence.metres': '±{metres} m',
    'auditor.evidence.unavailable': 'Unavailable',
    'auditor.evidence.digest': 'SHA-256 {digest}…',
    'auditor.evidence.source_companion_device': 'Capture app',
    'auditor.evidence.source_web_upload': 'Web upload',
    'auditor.evidence.attestation_verified': 'Attested',
    'auditor.evidence.attestation_unverified': 'Not attested',
    'auditor.evidence.attestation_unavailable': 'Unavailable',
    'auditor.evidence.kind.photo': 'Site photo',
    'auditor.evidence.kind.check_in': 'On-site check-in',
    'auditor.evidence.kind.ledger': 'Ledger document',
    'auditor.evidence.kind.statement': 'Statement',
    'auditor.evidence.kind.licence_certificate': 'Licence certificate',
    'auditor.command.checking.title': 'Checking what happened',
    'auditor.command.checking.body':
        'The answer to your last action was lost, so Rozine is looking up whether it was recorded. Nothing is sent again meanwhile.',
    'auditor.command.unconfirmed.title': "We couldn't confirm your last action",
    'auditor.command.unconfirmed.body':
        "Rozine couldn't be reached to check whether it was recorded. Check again before doing anything else — it won't be sent twice.",
    'auditor.command.pending.title': 'Recorded — still processing',
    'auditor.command.pending.body':
        'Rozine has your last action and is still working on it. Check again in a moment.',
    'auditor.command.not_recorded.title': 'Not recorded',
    'auditor.command.not_recorded.body':
        "Rozine has no record of your last action. You can send the identical request again; it can't be applied twice.",
    'auditor.command.check_again': 'Check again',
    'auditor.command.try_again': 'Try again',
    'auditor.command.refused.VERSION_CONFLICT':
        'This record changed since you opened it. The page has been refreshed — check it and try again.',
    'auditor.command.refused.IDEMPOTENCY_CONFLICT':
        'This request was already used for a different action. Start again from the refreshed page.',
    'auditor.command.refused.DIGEST_STALE':
        'The evidence changed after your preview. Review the new preview and confirm with a new code.',
    'auditor.command.refused.EVIDENCE_VERSION_STALE':
        'The evidence changed after your preview. Review the new preview and confirm again.',
    'auditor.command.refused.FINDINGS_VERSION_STALE':
        'The findings changed after your preview. Review the new preview and confirm again.',
    'auditor.command.refused.PROCEDURE_VERSION_STALE':
        'The procedure version changed. Review the new preview and confirm again.',
    'auditor.command.refused.MANDATE_STALE':
        "Your assignment's terms changed. Review the refreshed page and confirm again.",
    'auditor.command.refused.ACTION_FORBIDDEN':
        "You can't do this on this assignment any more. Your access changed.",
    'auditor.command.refused.NOT_FOUND': "This record isn't available to you.",
    'auditor.command.refused.STEP_UP_INVALID':
        "That confirmation didn't go through. Enter a new code from your authenticator.",
    'auditor.command.refused.STEP_UP_EXPIRED':
        'That confirmation expired before the seal. Enter a new code from your authenticator.',
    'auditor.command.refused.denied':
        "Your access changed, so this wasn't done.",
    'auditor.command.refused.failed':
        "This couldn't be done. Refresh the page and try again.",
    'auditor.accreditation.badge.none': 'Not accredited',
    'auditor.accreditation.badge.first_pending': 'Under review',
    'auditor.accreditation.none_line': 'No licence on record',
    'auditor.accreditation.none_body':
        'Submit your ICPAR licence for review. Submitting gives you no standing: you can take work only after an authorized Rozine staff member records the ICPAR check and its dates.',
    'auditor.accreditation.first_pending_title':
        'First accreditation under review',
    'auditor.accreditation.evidence_line':
        'Certificate {id} · SHA-256 {digest}…',
    'auditor.accreditation.expiry_label_first': 'Licence expiry date',
    'auditor.accreditation.first_submit': 'Submit your accreditation',
    'auditor.availability.locked':
        "Your availability can't be changed from here right now.",
    'auditor.home.unavailable': 'Unavailable',
    'auditor.availability.home_paused_locked':
        'Dispatch is not offering you flash audits',
    'business.grow.starting': 'Starting…',
    'auditor.conflict.not_allowed':
        "You can no longer declare on this file, so your declaration hasn't been sent.",
    'auditor.jobs.accept_due': 'Accept · due {time}',
    'auditor.jobs.accept_plain': 'Accept',
    'auditor.jobs.offer_open': 'Offer open until {time} · {left} left',
    'auditor.jobs.offer_label': 'Time left to accept this offer',
    'auditor.jobs.offer_closed': 'This offer has closed',
    'auditor.command.refused.ASSIGNMENT_ACCEPTANCE_EXPIRED':
        "This offer closed before your acceptance reached Rozine, so it wasn't accepted. The page has been refreshed.",
    'auditor.standing.reason.ACCREDITATION_REQUIRED':
        "You don't have an approved accreditation yet.",
    'auditor.command.refused.ACCREDITATION_REQUIRED':
        "You don't have an approved accreditation yet. Dispatch can't offer you work until then, so this wasn't changed.",
    'auditor.standing.reason.ACCREDITATION_EXPIRED':
        'Your licence has expired. Renew it to receive work again.',
    'auditor.command.refused.ACCREDITATION_EXPIRED':
        "Your licence has expired. Renew it to receive work again. Dispatch can't offer you work until then, so this wasn't changed.",
    'auditor.standing.reason.ACCREDITATION_SUSPENDED':
        'Your accreditation is suspended by Audit Operations.',
    'auditor.command.refused.ACCREDITATION_SUSPENDED':
        "Your accreditation is suspended by Audit Operations. Dispatch can't offer you work until then, so this wasn't changed.",
    'auditor.standing.reason.STANDING_CHECK_REQUIRED':
        'A standing check by Audit Operations is due.',
    'auditor.command.refused.STANDING_CHECK_REQUIRED':
        "A standing check by Audit Operations is due. Dispatch can't offer you work until then, so this wasn't changed.",
    'auditor.standing.paused_until_restored':
        'Dispatch is paused until your standing is restored. Your choice to accept audits is kept.',
    'auditor.standing.turning_on':
        "Turning this on won't bring offers until your standing is restored.",
    'auditor.accreditation.licence_title': 'Practising licence',
    'auditor.accreditation.view_certificate':
        'Download the certificate on record',
    'auditor.accreditation.view_submitted':
        'Download the submitted certificate',
    'auditor.seal.save_note': 'Save note',
    'auditor.seal.save_note_preview': 'Save note to preview',
    'auditor.seal.saving_note': 'Saving note…',
    'auditor.seal.note_unsaved':
        'Save your note before you preview. The preview, your code and the seal all cover the saved note.',
    'auditor.ledger.reported_undeclared': 'Not declared',
    'auditor.ledger.reported_undeclared_note':
        'The business has not declared a stock value, so there is no reported figure to compare your count with. Record what you counted.',
    'auditor.ledger.reconciles_undeclared':
        'Reconciliation stays blocked until the business declares its stock.',
    'auditor.statements.cover_unavailable': 'Unavailable',
    'auditor.statements.documents': 'Source documents',
    'auditor.statements.no_documents':
        'No source documents are on file for this month.',
    'auditor.count.period_unavailable': 'Unavailable',
    'auditor.file.start': 'Start the audit',
    'auditor.file.starting': 'Starting…',
    'auditor.file.application_unavailable':
        'No submitted application is available to audit yet.',
    'auditor.command.refused.APPLICATION_VERSION_CONFLICT':
        "The business's application changed since you opened this file. The page has been refreshed — check it and start again.",
    'auditor.command.refused.APPLICATION_NOT_SUBMITTED':
        "This application hasn't been submitted, so there is nothing to audit yet. The page has been refreshed.",
    'auditor.command.refused.APPLICATION_NOT_FOUND':
        'This application is no longer available to you, so nothing was started.',
    'auditor.command.refused.AUDIT_APPLICATION_BOUND':
        'A report is already bound to this application, so no new one was started. The page has been refreshed — continue from there.',
    'auditor.command.refused.AUDIT_REPORT_REASSIGNMENT_REQUIRED':
        'This report has to be reassigned before work on it can continue, so nothing was started. The page has been refreshed.',
    'auditor.evidence.source_isolated_synthetic':
        'Synthetic test evidence (isolated)',
    'auditor.ledger.file_type': 'Choose the ledger as a PDF or CSV file.',
    'auditor.ledger.file_size':
        'This file is larger than 10 MB. Upload a PDF or CSV of 10 MB or less.',
    'auditor.seal.note_unsaved_unsealable':
        "Your note isn't saved yet. Save it now; sealing opens once the report is ready for it.",
    'auditor.capture.synthetic':
        'Synthetic test evidence (isolated) — not a native capture.',
    'auditor.returned.title.changes_requested': 'Changes requested',
    'auditor.returned.title.rejected': 'Filing rejected',
    'auditor.returned.lead.changes_requested':
        'This filing went back to the business with the reason below. The report is kept exactly as it was returned.',
    'auditor.returned.lead.rejected':
        "This filing version could not be verified, for the reason below. This concerns the filing, not the business's credit. The report is kept exactly as it was rejected.",
    'auditor.returned.reason': 'Reason',
    'auditor.returned.recorded': 'Recorded',
    'auditor.returned.amend': 'Start a linked amendment',
    'auditor.returned.amended_by':
        'An amendment {report} was started from this report.',
    'auditor.returned.view_amendment': 'View the amendment',
    'auditor.reason.count': '{count} / {max}',
    'auditor.command.refused.AUDIT_REPORT_DECISION_NOT_ALLOWED':
        'This report can no longer be returned or rejected, so nothing was recorded. The page has been refreshed.',
    'auditor.command.refused.AUDIT_REPORT_NOT_AMENDABLE':
        "This report can't be amended now, so no amendment was started. The page has been refreshed.",
    'auditor.ledger.download': 'Download original',
    'auditor.sealed.body_undated':
        'The report is sealed and can no longer be edited. {party} still needs to co-sign; it publishes to holders after that.',
    'auditor.sealed.unavailable':
        "This seal can't be verified right now — its signing key is no longer current. The sealed record and its history are unchanged.",
    'auditor.sealed.body_published':
        'Sealed and co-signed; published to holders on {date}.',
    'auditor.sealed.body_signed':
        'The report is sealed and {party} has co-signed it. It publishes to holders next.',
    'auditor.sealed.body_declined':
        'The report is sealed. {party} disputed it rather than co-signing, so it is not published.',
    'auditor.sealed.body_overdue':
        "The report is sealed, but {party}'s co-signing window has passed. It can no longer be co-signed and is not published; nothing is approved automatically.",
    'auditor.command.refused.AUDIT_PROCEDURE_SOURCE_CHANGED':
        'A source changed after your preview. Go back to review it, then preview again before sealing.',
    'auditor.sealed.body_amended':
        "You amended this report, so it won't be co-signed or published. The amendment replaces it.",
    'settlement.notice.checking.title': 'Checking what happened',
    'settlement.notice.checking.body':
        "The answer didn't reach us, so we're looking up whether this was recorded. Nothing is sent again meanwhile.",
    'settlement.notice.unconfirmed.title': 'Not yet confirmed',
    'settlement.notice.unconfirmed.body':
        "We couldn't reach the server to confirm this. Nothing has been sent again. Check again once you're connected.",
    'settlement.notice.pending.title': 'Recorded, not yet confirmed',
    'settlement.notice.pending.body':
        "The server recorded this request and is still working on it. This page shows the result once it's confirmed.",
    'settlement.notice.not_recorded.title': 'Nothing was recorded',
    'settlement.notice.not_recorded.body':
        'The server has no record of this request. We refreshed the details, and you can send the same request again.',
    'settlement.notice.check_again': 'Check again',
    'settlement.notice.try_again': 'Send the same request again',
    'settlement.notice.no_longer_allowed':
        'Nothing was recorded, and this action is no longer available with the current details.',
    'settlement.poll.stopped':
        "Not yet confirmed. We've stopped checking automatically — refresh to see the latest.",
    'settlement.poll.refresh': 'Refresh',
    'settlement.refusal.other':
        'This request was refused. Refresh and try again.',
    'settlement.refusal.VALIDATION_FAILED':
        'Some details need correcting before this can go ahead.',
    'settlement.refusal.EXPOSURE_LIMIT':
        'This would take you over one of your investment limits.',
    'settlement.refusal.INSUFFICIENT_AVAILABLE_FUNDS':
        "Your available balance doesn't cover this amount.",
    'settlement.refusal.VERSION_CONFLICT':
        'Something changed since this page loaded. We refreshed the details — check them and try again.',
    'settlement.refusal.IDEMPOTENCY_CONFLICT':
        'This request was already used for something else. Start again from the current details.',
    'settlement.refusal.RESERVATION_EXPIRED':
        'Your 5-minute hold ended and the amount was released. Reserve again to continue.',
    'settlement.refusal.CAMPAIGN_CLOSED': 'This raise is no longer open.',
    'settlement.refusal.UNITS_UNAVAILABLE':
        'That amount is no longer available. Choose a smaller amount or try again later.',
    'settlement.refusal.COMMITMENT_LOCKED':
        'The raise is fully funded, so this can no longer be cancelled.',
    'settlement.refusal.CAMPAIGN_SETTLEMENT_REQUIRED':
        "Investors have already committed to this raise, so it can't be cancelled here. Their commitments have to be settled first.",
    'settlement.refusal.CAMPAIGN_FUNDED':
        "This raise is funded and awaiting disbursement, so it can't be cancelled.",
    'settlement.refusal.COMMITMENT_WITHDRAWN':
        "You've already withdrawn this commitment. Its amount is back in Available.",
    'settlement.refusal.NOTE_INELIGIBLE':
        "This commercial paper isn't eligible right now.",
    'settlement.refusal.DISCLOSURE_STALE':
        'The disclosure changed. Read the current version and acknowledge it again.',
    'settlement.refusal.POLICY_INPUT_REQUIRED':
        "This isn't available yet: a required policy hasn't been set.",
    'settlement.refusal.DEPOSIT_METHOD_UNVERIFIED':
        "That account isn't verified for deposits yet.",
    'settlement.refusal.WITHDRAWAL_METHOD_UNVERIFIED':
        'Choose a verified account to withdraw to.',
    'settlement.refusal.EXPOSURE_RESERVATION_REQUIRED':
        "No borrowing reservation is on record for this application, so it can't be listed.",
    'settlement.refusal.SIGNATURES_REQUIRED':
        'Not every required signatory has signed at Review.',
    'settlement.refusal.STAFF_RELEASE_REQUIRED':
        "Rozine staff haven't released this application yet.",
    'settlement.refusal.TERMS_CHANGED': 'The terms changed since you signed.',
    'settlement.refusal.FEE_DISCLOSURE_CHANGED':
        'The listing fee disclosure changed. Read the current one before you publish.',
    'settlement.refusal.QUOTE_STALE': 'Your quote is no longer current.',
    'settlement.refusal.APPLICATION_ALREADY_RELEASED':
        'This application has already been released.',
    'settlement.refusal.LISTING_ALREADY_PUBLISHED':
        'This listing is already published.',
    'settlement.refusal.NOTHING_DUE':
        'Nothing is due on this commercial paper right now. The page has been refreshed.',
    'settlement.refusal.NOTE_NOT_SERVICING':
        "This commercial paper isn't being repaid, so there's nothing to pay.",
    'settlement.refusal.APPLICATION_NOT_RELEASED':
        "This application hasn't been released for listing yet.",
    'settlement.refusal.DISBURSEMENT_IN_FLIGHT':
        'The payment intent is already recorded, so this can no longer change it.',
    'settlement.refusal.PROVIDER_OUTCOME_UNRESOLVED':
        "The provider's outcome isn't resolved yet, so this is blocked.",
    'settlement.refusal.ACTION_FORBIDDEN':
        "You can't do this with your current access.",
    'settlement.refusal.IDENTITY_VERIFICATION_REQUIRED':
        'Verify your identity to invest.',
    'settlement.refusal.RESTRICTION_ACTIVE':
        "A restriction is in place, so this isn't available right now.",
    'settlement.refusal.CONNECTED_PARTY':
        "You're connected to this business, so you can't take part.",
    'settlement.refusal.SELF_APPROVAL_FORBIDDEN':
        "A different staff member must do this: you can't check your own action.",
    'settlement.refusal.STEP_UP_REQUIRED':
        'A fresh step-up confirmation is required first.',
    'settlement.refusal.STEP_UP_INVALID':
        "That confirmation didn't go through. Enter a new code from your authenticator.",
    'settlement.refusal.STEP_UP_EXPIRED':
        'That confirmation expired. Enter a new code from your authenticator.',
    'settlement.refusal.MANDATE_REQUIRED':
        "This needs someone authorised under the business's mandate.",
    'settlement.refusal.STAFF_ACCESS_REQUIRED': 'Staff access is required.',
    'settlement.refusal.STAFF_PERMISSION_REQUIRED':
        "Your staff permissions don't include this action.",
    'settlement.refusal.STAFF_VERIFIED_EMAIL_AND_MFA_REQUIRED':
        'Verify your email and turn on two-factor authentication to continue.',
    'settlement.refusal.MFA_REQUIRED': 'Two-factor authentication is required.',
    'settlement.refusal.NOT_FOUND': 'You can no longer view this record.',
    'settlement.refusal.CART_REVISION_CONFLICT':
        'Your cart changed. We refreshed it — check it and try again.',
    'settlement.refusal.CART_LINES_REFUSED':
        "Some deals in your cart can't be bought right now, so nothing was held.",
    'settlement.refusal.CART_QUOTE_STALE':
        'The terms changed since we priced your cart. Check the new total and try again.',
    'settlement.refusal.CART_QUOTE_EXPIRED':
        'Your cart price expired. We priced it again — check it and try again.',
    'settlement.refusal.CART_QUOTE_NOT_FOUND':
        "We couldn't find that price for your cart. Try again.",
    'settlement.refusal.CART_CHECKOUT_ACTIVE':
        'Your cart is held for checkout. Confirm or release it first.',
    'settlement.refusal.CART_EXISTING_RESERVATION':
        'You already hold an amount in one of these deals. Confirm or release that hold first.',
    'settlement.refusal.CART_RESERVATION_EXPIRED':
        'Your hold ended before you confirmed. Check out again.',
    'settlement.refusal.CART_RESERVATION_NOT_HELD':
        'This checkout is no longer held.',
    'settlement.refusal.CART_RESERVATION_NOT_FOUND':
        "We couldn't find this checkout.",
    'settlement.refusal.CART_LINE_UNAVAILABLE':
        'A deal in your cart is no longer open. Remove it to check out.',
    'settlement.refusal.CART_UNITS_ABOVE_LIMIT':
        'Some deals are above what you can take now. Adjust them and try again.',
    'settlement.refusal.WITHDRAWALS_PAUSED':
        'Withdrawals are paused across Rozine for now. Your money stays safe in your wallet. Please try again later.',
    'settlement.refusal.RAISES_PAUSED':
        'New raises are paused across Rozine for now. Your approved application keeps its place. Publish once raises reopen.',
    'settlement.refusal.BUSINESS_PAUSED':
        'New investments in this business are paused for now. Commitments already made are kept.',
    'settlement.refusal.SANDBOX_PRINCIPAL_LIMIT':
        'Rozine has reached its sandbox limit on principal outstanding, so this raise cannot open yet. Your approved application keeps its place.',
    'settlement.refusal.ONE_OPEN_RAISE':
        'During the CMA sandbox test only one raise can be open on Rozine at a time, and another raise is open now. Your approved application keeps its place. Publish once that raise closes.',
    'settlement.refusal.CART_EMPTY': 'Your cart is empty.',
    'settlement.refusal.RISK_ACKNOWLEDGEMENT_REQUIRED':
        'Confirm the risk statements before your first investment.',
    'investor.wallet.c3.available_balance': 'Available balance',
    'investor.wallet.c3.total': 'Wallet total',
    'investor.wallet.c3.bucket.available': 'Available',
    'investor.wallet.c3.bucket.held': 'Held',
    'investor.wallet.c3.bucket.committed': 'Committed',
    'investor.wallet.c3.spendable':
        'Only Available can be spent. Held is in a live checkout; Committed awaits issue.',
    'investor.wallet.c3.restricted':
        'A restriction has applied since {date}. Deposits still work.',
    'investor.wallet.c3.restricted_unavailable':
        'A restriction has applied since {date}. Deposits are not currently available.',
    'investor.wallet.c3.no_pending': 'Instantly available to invest',
    'investor.wallet.c3.pending_deposits':
        '{amount} not yet confirmed — not in the total',
    'investor.wallet.c3.no_policy':
        "Deposits aren't available yet: no deposit policy has been set.",
    'investor.wallet.c3.credited_on_success': 'Credited once confirmed',
    'investor.wallet.c3.policy_minimum': 'Minimum {amount}',
    'investor.wallet.c3.policy_maximum': 'Maximum {amount}',
    'investor.wallet.c3.deposit_between':
        'Enter an amount between {minimum} and {maximum}.',
    'investor.wallet.c3.deposit_at_least': 'Enter at least {amount}.',
    'investor.wallet.c3.deposit_at_most': 'Enter at most {amount}.',
    'investor.wallet.c3.deposit_unavailable':
        "Deposits aren't open on this account yet. Rozine turns them on once the account is cleared for money movement.",
    'investor.wallet.c3.intent_only':
        'This records your deposit request. Nothing is credited until the payment is confirmed.',
    'investor.wallet.c3.holds': 'Held for checkout',
    'investor.wallet.c3.hold_line': {
        one: '{name} · {count} × minimum amount',
        other: '{name} · {count} × minimum amount',
    },
    'investor.wallet.c3.hold_expires': 'Released in {time} unless you confirm',
    'investor.hold_float.label':
        'Held for checkout, {time} left. Open checkout',
    'investor.hold_float.continue': 'Continue to checkout',
    'investor.hold_float.more': {
        one: '+{count} more hold in your wallet',
        other: '+{count} more holds in your wallet',
    },
    'investor.wallet.c3.deposits': 'Deposits',
    'investor.wallet.c3.deposit_from': 'Deposit · {method}',
    'investor.wallet.c3.intent.pending': 'Not yet confirmed',
    'investor.wallet.c3.intent.unknown':
        "Not yet confirmed — we're checking with the provider",
    'investor.wallet.c3.intent.succeeded': 'Credited',
    'investor.wallet.c3.intent.failed': "Didn't go through — nothing credited",
    'investor.wallet.c3.intent.failed_next':
        'The provider declined it and nothing was taken. Try again, or use another method. If it keeps failing, contact support@rozine.rw.',
    'investor.wallet.c3.entry.deposit_in': 'Deposit · {counterparty}',
    'investor.wallet.c3.entry.deposit_out': 'Transfer to {counterparty}',
    'investor.wallet.c3.entry.hold': 'Held for {name}',
    'investor.wallet.c3.entry.hold_release': 'Hold released · {name}',
    'investor.wallet.c3.entry.commitment': 'Investment · {name}',
    'investor.wallet.c3.entry.commitment_refund': 'Refund · {name}',
    'investor.wallet.c3.movement': 'Movement type',
    'investor.wallet.c3.period': 'Time range',
    'investor.wallet.c3.range.today': 'Today',
    'investor.wallet.c3.range.7d': '7 days',
    'investor.wallet.c3.range.30d': '30 days',
    'investor.wallet.c3.range.all': 'All time',
    'investor.wallet.c3.range.all_short': 'All',
    'investor.wallet.c3.filter.external': 'Cash in and out',
    'investor.wallet.c3.filter.internal': 'Holds and commitments',
    'investor.wallet.c3.transfer': '{from} → {to}',
    'investor.wallet.c3.history_loading': 'Loading transaction history…',
    'investor.wallet.c3.older': 'Show older',
    'investor.wallet.c3.receipt_policy': 'Policy version',
    'investor.wallet.c3.not_credited':
        'Recorded, not yet confirmed. Nothing has been credited; it will be only once the payment is confirmed.',
    'investor.wallet.c3.not_credited_failed':
        'The payment was confirmed as not completed. Nothing was credited.',
    'investor.wallet.c3.credit_receipt': 'Credit receipt',
    'investor.wallet.c3.funding': 'Move money',
    'investor.wallet.c3.withdraw_needs_account':
        "Withdrawals aren't open yet: this account has no verified payout account. Link one in your own name, then Rozine opens withdrawals once the account is cleared for money movement.",
    'investor.wallet.c3.withdraw_not_cleared':
        "Your payout account is verified. Withdrawals open once Rozine clears this account for money movement; you don't need to do anything else.",
    'investor.wallet.c3.withdraw_linking_closed':
        "Withdrawals aren't open yet. Rozine hasn't opened payout accounts for this wallet, so there is nothing to link or do now. Your balance stays safe here until it does.",
    'investor.wallet.c3.withdraw_not_allowed':
        'Your payout account is verified, but withdrawals from this wallet are not open to you right now. Contact Rozine support if you need to withdraw.',
    'investor.wallet.c3.withdraw_link_account': 'Go to Linked accounts',
    'investor.wallet.c3.withdraw_at_least': 'Minimum {amount}.',
    'investor.wallet.c3.withdraw_at_most': 'Maximum {amount} at a time.',
    'investor.wallet.c3.withdraw_over_available':
        'More than your available {amount}.',
    'investor.wallet.c3.withdraw_available': 'Available to withdraw: {amount}',
    'investor.wallet.c3.provider_charge': 'Provider charge',
    'investor.wallet.c3.withdraw_terms':
        'Withdraw between {minimum} and {maximum} at a time. Terms {version}.',
    'investor.wallet.c3.withdraw_only_on_success':
        'The amount leaves your available balance now and is paid out once the provider confirms. If the payout fails, it comes back to your wallet.',
    'investor.wallet.c3.withdrawals': 'Withdrawals',
    'investor.wallet.c3.withdrawal_to': 'Withdrawal · {method}',
    'investor.wallet.c3.withdrawal.pending': 'Sending',
    'investor.wallet.c3.withdrawal.unknown':
        "Sending — we're checking with the provider",
    'investor.wallet.c3.withdrawal.succeeded': 'Paid out',
    'investor.wallet.c3.withdrawal.failed':
        "Didn't go through — returned to your wallet",
    'investor.wallet.c3.withdrawal.failed_next':
        "The provider couldn't pay it out, so it's back in your available balance. Check your payout account and try again, or contact support@rozine.rw.",
    'investor.wallet.c3.withdrawal_waiting':
        'Held for this withdrawal until the provider confirms. It stays out of your available balance meanwhile.',
    'investor.wallet.c3.settled_receipt.WITHDRAWAL_PAID': 'Payout receipt',
    'investor.wallet.c3.settled_receipt.WITHDRAWAL_RETURNED': 'Return receipt',
    'investor.wallet.c3.entry.withdrawal_in': 'Returned from {counterparty}',
    'investor.wallet.c3.entry.withdrawal_out': 'Withdrawal · {counterparty}',
    'investor.wallet.c3.entry.resale_out': 'Market purchase · {counterparty}',
    'investor.wallet.c3.entry.resale_in': 'Market sale · {counterparty}',
    'investor.wallet.c3.entry.repayment_in': 'Repayment · {counterparty}',
    'business.publish.intro':
        "{title} goes live for investors once every step below is met. Publishing uses the signatures you gave at Review, so there's nothing more to sign here.",
    'business.publish.release.awaiting':
        'Awaiting Rozine staff review. Staff release an application only when the rating engine, the signing authority and the audit report all pass.',
    'business.publish.release.released':
        'Released for listing by Rozine staff.',
    'business.publish.release.refused': 'Not released for listing',
    'business.publish.cause.ENGINE_GATE_FAILED':
        "The rating engine's credit gates don't pass.",
    'business.publish.cause.AUTHORITY_CHANGED':
        "The company's signing authority changed since you signed.",
    'business.publish.cause.REPORT_NOT_CURRENT':
        'The audit report is no longer current.',
    'business.publish.cause.EXPOSURE_RESERVATION_REQUIRED':
        "No borrowing reservation is on record for this application, so it can't be listed.",
    'business.publish.cause.SIGNATURES_REQUIRED':
        'Not every required signatory has signed at Review.',
    'business.publish.cause.STAFF_RELEASE_REQUIRED':
        "Rozine staff haven't released this application yet.",
    'business.publish.cause.TERMS_CHANGED':
        'The terms changed since you signed.',
    'business.publish.cause.FEE_DISCLOSURE_CHANGED':
        'The listing fee disclosure changed. Read the current one before you publish.',
    'business.publish.cause.QUOTE_STALE': 'Your quote is no longer current.',
    'business.publish.cause.RESTRICTION_ACTIVE':
        'A restriction applies to this business.',
    'business.publish.cause.RELEASE_CHECK_NOT_COMPLETED':
        "A release check couldn't be completed, so the application can't be released yet.",
    'business.publish.cause.other': "A release check didn't pass.",
    'business.publish.prerequisites': 'Before you publish',
    'business.publish.prerequisite.staff_release':
        'Released by Rozine staff after review',
    'business.publish.prerequisite.signatures_retained':
        'Your Review signatures are on record',
    'business.publish.prerequisite.quote_current':
        'Quote unchanged since you signed',
    'business.publish.prerequisite.terms_current':
        'Terms unchanged since you signed',
    'business.publish.met': 'Done',
    'business.publish.not_met': 'Not yet',
    'business.publish.fee_label': 'Listing fee',
    'business.publish.fee_waived': 'Waived for the MVP',
    'business.publish.disclosure_title': 'Fee disclosure',
    'business.publish.disclosure_version': 'Disclosure {version}',
    'business.publish.changed':
        'The quote or terms changed since you signed. Review them and sign again before publishing.',
    'business.publish.review_again': 'Review and sign again',
    'business.publish.blocked':
        'Publishing opens once every step above is met.',
    'business.publish.published.title': 'Listed for investors',
    'business.publish.published.body':
        '{title} is live on the Investor feed. Nothing was charged.',
    'business.publish.published.receipt': 'Listing receipt',
    'business.publish.published.reference': 'Reference',
    'business.publish.published.recorded': 'Recorded',
    'business.publish.published.disclosure': 'Fee disclosure',
    'business.publish.published.campaign': 'View campaign',
    'business.publish.published.home': 'Back to Home',
    'business.publish.scheduled.title': 'Scheduled to open',
    'business.publish.scheduled.body':
        '{title} opens to investors as soon as automatic-investing money for {pct}% of its target is ready. Raises open in the order they were approved.',
    'business.publish.scheduled.refresh':
        'Your raise has waited 14 days. Upload your latest month of statements so its coverage is checked again. There is no visit and no fee.',
    'business.publish.scheduled.ready': 'Investor money ready',
    'business.publish.scheduled.ready_of': '{ready}% of {needed}% needed',
    'business.publish.scheduled.expected': 'Expected to open',
    'business.publish.scheduled.expected_unknown': 'Not known yet',
    'business.publish.scheduled.position': 'Place in line',
    'business.publish.scheduled.since': 'Scheduled',
    'business.publish.scheduled.note':
        'Once it opens, your raise runs for 30 days from that day. We check every few minutes and update the date daily.',
    'business.campaign.investors.title': 'Investors',
    'business.campaign.investors.all': 'View all {count} ›',
    'business.campaign.investors.fewer': 'Show fewer',
    'business.campaign.investors.raised': 'Total raised',
    'business.campaign.investors.holders': 'Holders',
    'business.campaign.investors.average': 'Avg ticket',
    'business.campaign.investors.mix': 'Holder mix',
    'business.campaign.investors.by_capital': 'by capital',
    'business.campaign.investors.kinds.person': 'Individuals',
    'business.campaign.investors.kinds.organization': 'Institutions',
    'business.campaign.investors.kind.person': 'Individual investor',
    'business.campaign.investors.kind.organization': 'Institutional investor',
    'business.campaign.investors.notes': {
        one: '{count} × minimum amount',
        other: '{count} × minimum amount',
    },
    'business.campaign.investors.privacy':
        "Investors are not named here: their identities are protected under Rozine's privacy terms.",
    'business.campaign.state.live': 'Active',
    'business.campaign.state.fully_reserved': 'Fully reserved',
    'business.campaign.state.funded': 'Funded',
    'business.campaign.state.funded_pending_disbursement':
        'Funded · awaiting disbursement',
    'business.campaign.state.disbursing': 'Paying out',
    'business.campaign.state.issued': 'Commercial papers issued',
    'business.campaign.state.expired': "Didn't fill",
    'business.campaign.state.cancelled': 'Cancelled',
    'business.campaign.state.failed_closing': 'Closed and refunded',
    'business.campaign.state.sold_out_pending_settlement': 'Fully committed',
    'business.campaign.state.inventory_unavailable': 'Nothing available',
    'business.campaign.state.closing_pending_settlement': 'Closing',
    'business.campaign.state.repaid': 'Repaid in full',
    'business.campaign.state.unavailable': 'Status unavailable',
    'business.campaign.lifecycle.live': 'Raising · live',
    'business.campaign.lifecycle.fully_reserved': 'Raising · fully reserved',
    'business.campaign.lifecycle.sold_out_pending_settlement':
        'Fully committed · awaiting settlement',
    'business.campaign.lifecycle.inventory_unavailable':
        'Raising · nothing available',
    'business.campaign.lifecycle.closing_pending_settlement':
        'Deadline passed · closing',
    'business.campaign.restriction.RESTRICTION_ACTIVE':
        "Restricted since {date}. New commitments are paused while the restriction lasts; what's already committed stays.",
    'business.campaign.restriction.NOTE_INELIGIBLE':
        "Not eligible for new commitments since {date}; what's already committed stays.",
    'business.campaign.tile.committed': 'Committed',
    'business.campaign.tile.of_target': 'Of target',
    'business.campaign.tile.refunded': 'Refunded',
    'business.campaign.tracker.title': 'Commitment tracker',
    'business.campaign.tracker.committed_pct': '{pct}% committed',
    'business.campaign.not_yet_committed': 'Not yet committed or reserved',
    'business.campaign.closing_now': 'Closing',
    'business.campaign.committed': 'Committed',
    'business.campaign.reserved': 'Reserved',
    'business.campaign.reserved_note':
        "Amounts held in an investor's checkout. They aren't confirmed yet.",
    'business.campaign.units':
        '{committed} of {total} minimum amounts committed · {reserved} reserved · {available} available · {unavailable} unavailable',
    'business.campaign.closes': 'Closes {date}',
    'business.campaign.fully_reserved':
        "Everything still available is held in a checkout. New investors can't reserve right now.",
    'business.campaign.unavailable_note':
        "Unavailable amounts were in a checkout or commitment that has ended. They aren't on sale.",
    'business.campaign.sold_out':
        "The full raise is committed, so new investors can't join. The raise isn't funded until Rozine completes settlement.",
    'business.campaign.inventory_unavailable':
        "Nothing is available to reserve and nothing is held in a checkout, so new investors can't commit right now.",
    'business.campaign.closing':
        "The deadline has passed, so new investors can't commit. Rozine is closing the raise and will show the outcome here.",
    'business.campaign.progress_unavailable':
        "This raise's progress can't be shown right now. Refresh the page to try again.",
    'business.campaign.tile.deadline': 'Deadline',
    'business.campaign.deadline_passed': 'Deadline passed {date}',
    'business.campaign.funded':
        'Fully funded on {date}. The raise can no longer be cancelled.',
    'business.campaign.closing_title': 'Disbursement',
    'business.campaign.closing.awaiting.title': 'Awaiting disbursement',
    'business.campaign.closing.awaiting.body':
        "Rozine is preparing the payment to your account. We'll show it here once it's sent and confirmed.",
    'business.campaign.closing.in_flight.title': 'Not yet confirmed',
    'business.campaign.closing.in_flight.pending':
        "The payment to your account is in progress. We'll show the disbursement here once it's confirmed.",
    'business.campaign.closing.in_flight.unknown':
        "The payment's outcome hasn't been confirmed yet. Nothing is final until it is; we'll show it here once it's confirmed.",
    'business.campaign.disbursed': '{amount} was disbursed to {destination}.',
    'business.campaign.raised_gross': 'Raised',
    'business.campaign.platform_fee': 'Platform fee',
    'business.campaign.disbursed_amount': 'Disbursed',
    'business.campaign.destination': 'To',
    'business.campaign.effective_at': 'Effective',
    'business.campaign.effective_date': 'Schedule date (Kigali)',
    'business.campaign.receipt.title': 'Disbursement receipt',
    'business.campaign.receipt.amount': 'Amount',
    'business.campaign.receipt.reference': 'Reference',
    'business.campaign.receipt.recorded': 'Recorded',
    'business.campaign.receipt.view': 'View receipt',
    'business.campaign.closed.expired':
        'This raise closed on {date} before it was fully funded. {amount} went back to investors in full, without fee.',
    'business.campaign.closed.cancelled':
        'This raise was cancelled on {date}. {amount} went back to investors in full, without fee.',
    'business.campaign.closed.failed_closing':
        'This raise closed on {date} without paying out. {amount} went back to investors in full, without fee.',
    'business.campaign.closed.expired_none':
        'This raise closed on {date} before any investor committed, so there was nothing to refund.',
    'business.campaign.closed.cancelled_none':
        'This raise was cancelled on {date} before any investor committed, so there was nothing to refund.',
    'business.campaign.closed.failed_closing_none':
        'This raise closed on {date} without paying out. No investor had committed, so there was nothing to refund.',
    'business.campaign.cancel.open': 'Cancel this raise',
    'business.campaign.cancel.cancelling': 'Cancelling…',
    'business.campaign.cancel.title': 'Cancel this raise?',
    'business.campaign.cancel.body':
        "The raise closes for good and stops taking investors. This can't be undone.",
    'business.campaign.cancel.reason': 'Reason (optional)',
    'business.campaign.cancel.confirm': 'Cancel raise',
    'business.campaign.cancel.keep': 'Keep raising',
    'admin.disbursements.col.provider': 'Provider',
    'admin.disbursements.state.queued': 'Intent recorded · queued',
    'admin.disbursements.state.succeeded': 'Paid · reconciled',
    'admin.disbursements.state.failed_closing': 'Failed closing · refunded',
    'admin.disbursements.provider.none': 'Not sent',
    'admin.disbursements.provider.pending': 'Pending · not yet confirmed',
    'admin.disbursements.provider.unknown': 'Unknown · not yet confirmed',
    'admin.disbursements.provider.succeeded': 'Succeeded · verified',
    'admin.disbursements.provider.failed': 'Failed · verified',
    'admin.disbursements.older': 'Older disbursements',
    'admin.disbursements.deadline': 'Deadline',
    'admin.disbursements.deadline_unavailable': 'No deadline sourced',
    'admin.disbursements.causes': 'Causes',
    'admin.disbursements.receipt.code': 'Receipt',
    'admin.disbursements.receipt.reference': 'Reference',
    'admin.disbursements.receipt.amount': 'Amount',
    'admin.disbursements.receipt.recorded_at': 'Recorded at',
    'admin.disbursements.receipt.revision': 'Revision',
    'admin.disbursements.check.not_run': 'Not run yet',
    'admin.disbursements.check.passed': 'Passed',
    'admin.disbursements.check.failed': 'Failed',
    'admin.disbursements.precheck.title': 'Precheck',
    'admin.disbursements.checked_at': 'Checked at',
    'admin.disbursements.policy_version': 'Policy version',
    'admin.disbursements.intent.title': 'Payment intent',
    'admin.disbursements.intent.not_payment':
        'Intent recorded — not a payment. The payment worker sends it only after its own recheck.',
    'admin.disbursements.intent.not_sent':
        "Not sent yet: the worker hasn't sent this payment.",
    'admin.disbursements.operation': 'Operation',
    'admin.disbursements.dispatch.title': 'Dispatch',
    'admin.disbursements.dispatch.sent_at': 'Sent at',
    'admin.disbursements.dispatch.recheck': 'Worker recheck',
    'admin.disbursements.outcome.title': 'Provider outcome',
    'admin.disbursements.outcome.pending':
        "Pending: the provider hasn't confirmed an outcome. This is not paid and not failed.",
    'admin.disbursements.outcome.unknown':
        "Unknown: the provider's outcome isn't confirmed. This is not paid and not failed.",
    'admin.disbursements.outcome.succeeded':
        'Succeeded: the provider verified the payment.',
    'admin.disbursements.outcome.failed':
        'Failed: the provider verified a final failure.',
    'admin.disbursements.outcome.failed_unreconciled':
        'Not reconciled yet: nothing is closed or refunded until the failure is reconciled.',
    'admin.disbursements.outcome.exception':
        "Reconciliation exception: the provider's answer conflicts or can't be resolved. This disbursement stays blocked and is not reconciled.",
    'admin.disbursements.outcome.reference': 'Provider reference',
    'admin.disbursements.outcome.error_code': 'Error code',
    'admin.disbursements.outcome.observed_at': 'Observed at',
    'admin.disbursements.outcome.effective_at': 'Effective at',
    'admin.disbursements.outcome.reconciliation': 'Reconciliation',
    'admin.disbursements.outcome.reconciled_at': 'Reconciled at',
    'admin.disbursements.outcome.requery_note':
        'Asking the provider again queries this same operation. It never sends the payment again. A scheduled reconciler asks too.',
    'admin.disbursements.reconciliation.unreconciled': 'Not reconciled yet',
    'admin.disbursements.reconciliation.matched': 'Reconciled',
    'admin.disbursements.reconciliation.exception':
        'Exception · blocked, not reconciled',
    'admin.disbursements.hold.title': 'Hold',
    'admin.disbursements.hold.release_note':
        'Releasing the hold lets automatic payment run again. Any authorised staff member may release it, including the one who placed it.',
    'admin.disbursements.issue.title': 'Issue',
    'admin.disbursements.issue.holdings': 'Holdings issued',
    'admin.disbursements.issue.issued_at': 'Issued at',
    'admin.disbursements.issue.effective_date': 'Effective date (Kigali)',
    'admin.disbursements.refund.title': 'Refunds',
    'admin.disbursements.refund.commitments': 'Commitments refunded',
    'admin.disbursements.refund.total': 'Total refunded',
    'admin.disbursements.ledger': 'Open in the ledger',
    'admin.disbursements.attention_count': '{count} need attention',
    'admin.disbursements.automation.title': 'Automatic payment',
    'admin.disbursements.automation.payout': 'Business receives',
    'admin.disbursements.automation.rule': 'Rule',
    'admin.disbursements.automation.waiting.verified_payout_destination':
        "Waiting for a verified payout destination. Payment starts automatically once the business's destination is verified.",
    'admin.disbursements.automation.waiting.next_run':
        'Payment starts automatically on the next run.',
    'admin.disbursements.command.release_hold': 'Release hold',
    'admin.disbursements.command.requery': 'Ask the provider again',
    'admin.disbursements.stage.release_hold.title': 'Release this hold',
    'admin.disbursements.stage.release_hold.body':
        'Automatic payment runs again once the hold is released. It goes back to where it was before the hold.',
    'admin.disbursements.stage.release_hold.cta': 'Release hold',
    'admin.disbursements.stage.release_hold.placeholder':
        'e.g. The business confirmed its new MoMo number.',
    'admin.disbursements.stage.requery.title': 'Ask the provider again',
    'admin.disbursements.stage.requery.body':
        "This asks the provider about the same operation. It never sends the payment again, and it doesn't mark anything reconciled: the answer goes to reconciliation like any other.",
    'admin.disbursements.stage.requery.cta': 'Ask the provider',
    'admin.disbursements.stage.requery.placeholder':
        "e.g. The provider's status page shows the outage is over.",
    'admin.applications.release.title': 'Release for listing',
    'admin.applications.release.state.awaiting_staff_review':
        'Awaiting staff review',
    'admin.applications.release.state.released': 'Released',
    'admin.applications.release.state.refused': 'Refused',
    'admin.applications.release.explain':
        "Releasing lets the business publish this raise. It needs the engine, authority and report checks to pass, and it can't override a failed check.",
    'admin.applications.release.gates': 'Release checks',
    'admin.applications.release.gate.engine': 'Underwriting engine',
    'admin.applications.release.gate.authority': 'Business authority',
    'admin.applications.release.gate.report': 'Listing audit report',
    'admin.applications.release.gate_state.passed': 'Passed',
    'admin.applications.release.gate_state.failed': 'Blocked',
    'admin.applications.release.cause.ENGINE_GATE_FAILED':
        "The rating engine's credit gates don't pass.",
    'admin.applications.release.cause.AUTHORITY_CHANGED':
        "The company's signing authority changed after it signed.",
    'admin.applications.release.cause.MANDATE_UNVERIFIED':
        "The business's signing mandate isn't verified.",
    'admin.applications.release.cause.REPORT_NOT_CURRENT':
        'The audit report is no longer current.',
    'admin.applications.release.cause.EXPOSURE_RESERVATION_REQUIRED':
        'No borrowing reservation is on record for this application.',
    'admin.applications.release.cause.SIGNATURES_REQUIRED':
        'Not every required signatory has signed at Review.',
    'admin.applications.release.cause.STAFF_RELEASE_REQUIRED':
        'The release on record no longer matches what the business signed.',
    'admin.applications.release.cause.TERMS_CHANGED':
        'The terms changed after the business signed.',
    'admin.applications.release.cause.FEE_DISCLOSURE_CHANGED':
        'The listing fee disclosure changed.',
    'admin.applications.release.cause.QUOTE_STALE':
        'The quote is no longer current.',
    'admin.applications.release.cause.RESTRICTION_ACTIVE':
        'A restriction applies to this business.',
    'admin.applications.release.cause.RELEASE_CHECK_NOT_COMPLETED':
        "This check couldn't be completed.",
    'admin.applications.release.cause.other': "This check didn't pass.",
    'admin.applications.release.gate_state.waiting': 'Not checked',
    'admin.applications.release.cause.waiting':
        'Not checked until the {check} check passes.',
    'admin.applications.release.blocked_next':
        "The business sees the same reason on its Publish page. Once it's fixed, the checks run again and Release appears here.",
    'admin.applications.release.next.ENGINE_GATE_FAILED':
        "The business's latest figures no longer support this commercial paper. The business gets a new quote and signs again.",
    'admin.applications.release.next.AUTHORITY_CHANGED':
        'The business signs again under its current signing mandate.',
    'admin.applications.release.next.MANDATE_UNVERIFIED':
        "The business's signing mandate needs verifying. Check it on the business profile.",
    'admin.applications.release.next.REPORT_NOT_CURRENT':
        'A new listing audit has to be sealed before release.',
    'admin.applications.release.next.EXPOSURE_RESERVATION_REQUIRED':
        'The business submits the application again, which reserves its borrowing.',
    'admin.applications.release.next.SIGNATURES_REQUIRED':
        'The remaining signatories sign at Review on the business account.',
    'admin.applications.release.next.STAFF_RELEASE_REQUIRED':
        'The business signed again after the release. Check the new terms, then release again.',
    'admin.applications.release.next.TERMS_CHANGED':
        'The business accepts the current terms and signs again.',
    'admin.applications.release.next.FEE_DISCLOSURE_CHANGED':
        'The business reads the current fee disclosure and signs again.',
    'admin.applications.release.next.QUOTE_STALE':
        'The business refreshes its quote and signs again.',
    'admin.applications.release.next.RESTRICTION_ACTIVE':
        "Review the restriction on the business profile. Release waits until it's lifted.",
    'admin.applications.release.next.RELEASE_CHECK_NOT_COMPLETED':
        'The check stopped before it finished. Open the application again to rerun it, and tell engineering if it keeps stopping.',
    'admin.applications.release.next.other':
        'Open the business profile to see what changed. The code on hover helps engineering trace it.',
    'admin.applications.release.blocked':
        "A check failed, so this application can't be released. Release never overrides a failed check.",
    'admin.applications.release.receipt': 'Release receipt',
    'admin.applications.release.command': 'Release for listing',
    'admin.applications.release.stage.title': 'Release this application',
    'admin.applications.release.stage.body':
        'The business can then publish its raise. Nothing is listed or funded until it does.',
    'admin.applications.release.stage.cta': 'Release',
    'admin.applications.release.stage.placeholder':
        'e.g. Engine, authority and sealed report all confirmed.',
    'investor.audit.tolerance': 'Governed tolerance',
    'investor.audit.reconciliation': 'RECONCILIATION STATEMENT',
    'investor.deal.ebitda_unavailable': 'Unavailable',
    'investor.deal.ebitda_not_sourced': 'Not sourced as EBITDA',
    'investor.deal.photos_none': "The business hasn't published any photos.",
    'investor.deal.photo_unavailable': 'Image unavailable',
    'investor.deal.restriction.NOTE_INELIGIBLE':
        "Investing is paused: this commercial paper isn't eligible right now",
    'investor.deal.restriction.RESTRICTION_ACTIVE':
        'Investing is paused: a restriction applies',
    'investor.deal.restriction.body':
        'Since {date}. The raise itself carries on as it stands; new reservations wait until the restriction lifts.',
    'investor.deal.lifecycle.live': 'Live',
    'investor.deal.lifecycle.fully_reserved': 'Fully reserved',
    'investor.deal.lifecycle.sold_out_pending_settlement': 'Fully committed',
    'investor.deal.lifecycle.inventory_unavailable': 'Nothing available',
    'investor.deal.lifecycle.closing_pending_settlement': 'Closing',
    'investor.deal.lifecycle.funded': 'Fully funded',
    'investor.deal.lifecycle.disbursing': 'Paying out',
    'investor.deal.lifecycle.issued': 'Commercial papers issued',
    'investor.deal.lifecycle.expired': "Didn't fill",
    'investor.deal.lifecycle.cancelled': 'Cancelled',
    'investor.deal.lifecycle.failed_closing': 'Closed and refunded',
    'investor.deal.notice.fully_reserved.title':
        'Everything is reserved right now',
    'investor.deal.notice.fully_reserved.body':
        "Everything still available is held in other investors' checkouts. Check back later.",
    'investor.deal.notice.sold_out_pending_settlement.title':
        'The raise is fully committed',
    'investor.deal.notice.sold_out_pending_settlement.body':
        "Investors have committed the full raise. Settlement hasn't been recorded yet; commercial papers are issued only once the funds are paid to the business.",
    'investor.deal.notice.inventory_unavailable.title':
        'Nothing is available right now',
    'investor.deal.notice.inventory_unavailable.body':
        'Nothing can be reserved at the moment. Check back later.',
    'investor.deal.notice.closing_pending_settlement.title':
        'This raise has closed',
    'investor.deal.notice.closing_pending_settlement.body':
        'The deadline has passed and the raise is being closed. Any refund due appears in your wallet once it is recorded.',
    'investor.deal.notice.funded.title': 'Fully funded',
    'investor.deal.notice.funded.body':
        'Commitments are locked while the funds are paid to the business. Commercial papers are issued once that payment is confirmed.',
    'investor.deal.notice.disbursing.title': 'Paying out to the business',
    'investor.deal.notice.disbursing.body':
        "The payment to the business isn't confirmed yet. Commercial papers are issued only once it is.",
    'investor.deal.notice.issued.title': 'This raise has closed',
    'investor.deal.notice.issued.body':
        'The business was paid and commercial papers were issued to its investors.',
    'investor.deal.notice.expired.title': "This raise didn't fill in time",
    'investor.deal.notice.expired.body':
        'Every commitment was refunded in full, with no fee.',
    'investor.deal.notice.cancelled.title': 'The business cancelled this raise',
    'investor.deal.notice.cancelled.body':
        'Every commitment was refunded in full, with no fee.',
    'investor.deal.notice.failed_closing.title':
        'This raise closed without paying out',
    'investor.deal.notice.failed_closing.body':
        "The payout to the business didn't go ahead, so every commitment was refunded in full.",
    'investor.deals.paused': 'Paused',
    'investor.deal.cap.max': {
        one: 'Up to {count} × the minimum investment amount: {reason}.',
        other: 'Up to {count} × the minimum investment amount: {reason}.',
    },
    'investor.deal.cap.none': "You can't invest any more here: {reason}.",
    'investor.deal.cap.reason.raise_cap':
        'your single-investor limit for this raise',
    'investor.deal.cap.reason.raise_cap_institution':
        "your institution's limit for this raise",
    'investor.deal.cap.reason.availability':
        "that's everything still available",
    'investor.deal.cap.reason.restriction': 'a restriction applies',
    'investor.deal.cap.reason.connected_party':
        "you're connected to this business",
    'investor.updates.published_photos': 'PUBLISHED PHOTOS',
    'investor.checkout.c3.processing': 'Sending…',
    'investor.checkout.c3.hold_ended':
        'Your hold has ended — this amount may have been released',
    'investor.checkout.c3.hold_left': 'Held for you · {time} left to confirm',
    'investor.checkout.c3.committed': 'Committed',
    'investor.checkout.c3.committed_body':
        'Committed — your commercial papers are issued after the business is paid. Until then this is a commitment, not a holding.',
    'investor.checkout.c3.view_awaiting': 'See it in Awaiting issue',
    'investor.checkout.c3.reserved_title': 'Confirm your investment',
    'investor.checkout.c3.held_amount': 'Held from Available',
    'investor.checkout.c3.release': 'Release this amount',
    'investor.checkout.c3.confirm_fine_print':
        "Paying commits your held amount. You can withdraw it for a full refund until the raise reaches 100%. If the raise doesn't fill, your money comes back to your wallet.",
    'investor.checkout.c3.at_maturity': {
        one: 'Back over {count} month',
        other: 'Back over {count} months',
    },
    'investor.checkout.c3.indicative':
        'Indicative until you reserve: the exact rights of your commercial papers are fixed when they are reserved.',
    'investor.checkout.c3.reserve': 'Reserve · {amount}',
    'investor.notices.title': 'Notifications',
    'investor.notices.unread_count': '{count} unread',
    'investor.notices.ago.now': 'Just now',
    'investor.notices.ago.minutes': '{count} min ago',
    'investor.notices.ago.hour': '1 hour ago',
    'investor.notices.ago.hours': '{count} hours ago',
    'investor.notices.ago.day': '1 day ago',
    'investor.notices.ago.days': '{count} days ago',
    'investor.notices.unread': 'Unread',
    'investor.notices.mark_all': 'Mark all read',
    'investor.notices.close': 'Close notifications',
    'investor.notices.loading': 'Loading notifications',
    'investor.notices.failed': 'Your notifications could not be loaded.',
    'investor.notices.retry': 'Try again',
    'investor.notices.empty': 'No notifications yet.',
    'investor.notices.business.deposit_received.title': 'Deposit received',
    'investor.notices.business.deposit_received.body':
        '{amount} is now in your Business wallet.',
    'investor.notices.business.application_approved.title':
        'Application approved',
    'investor.notices.business.application_approved.body':
        '{title} is approved for {amount} over {months} months. Review and sign to publish the raise.',
    'investor.notices.business.application_closed.title': 'Application closed',
    'investor.notices.business.application_closed.body':
        '{title} for {amount} closed because its offer can no longer be approved. Start a new application to get a current offer.',
    'investor.notices.business.repayment_received.title': 'Repayment received',
    'investor.notices.business.repayment_received.body':
        '{amount} was paid from your wallet to {title}, instalment {instalments}.',
    'investor.notices.business.withdrawal_sent.title': 'Withdrawal sent',
    'investor.notices.business.withdrawal_sent.body':
        '{amount} was sent to {account}.',
    'investor.notices.business.withdrawal_returned.title':
        'Withdrawal returned',
    'investor.notices.business.withdrawal_returned.body':
        "The payout of {amount} to {account} didn't go through. It's back in your Business wallet.",
    'investor.notices.auditor.accreditation_approved.title':
        'Accreditation active',
    'investor.notices.auditor.accreditation_approved.body':
        'Licence {licence} is verified until {date}. You can now take audit jobs.',
    'investor.notices.auditor.accreditation_rejected.title':
        'Accreditation needs another look',
    'investor.notices.auditor.accreditation_rejected.body':
        '{reason} Upload a corrected certificate from your profile.',
    'investor.notices.auditor.accreditation_renewal_due.title':
        'Accreditation renewal due',
    'investor.notices.auditor.accreditation_renewal_due.body':
        'Licence {licence} expires on {date}. Upload the renewal from your profile to keep taking audit jobs.',
    'investor.notices.auditor.report_reminder.title': 'Audit report reminder',
    'investor.notices.auditor.report_reminder.body_monthly':
        'Rozine reminds you that the {month} audit for {business} is due by {date}.',
    'investor.notices.auditor.report_reminder.body_flash':
        'Rozine reminds you that the Flash Audit for {business} is due by {date}.',
    'investor.notices.support.complaint_acknowledged.title':
        'Rozine received your complaint',
    'investor.notices.support.complaint_acknowledged.body':
        'We have received complaint {reference} and are looking into it. We aim to resolve it within 48 hours.',
    'investor.notices.support.complaint_answered.title':
        'Rozine answered your complaint',
    'investor.notices.support.complaint_answered.body':
        'There is a new answer on complaint {reference}.',
    'investor.notices.support.complaint_resolved.title': 'Complaint resolved',
    'investor.notices.support.complaint_resolved.body':
        'Complaint {reference} is resolved. Open it to read the resolution.',
    'support.chat.title': 'Rozine Support',
    'support.chat.open': 'Contact Rozine Support',
    'support.chat.clocks':
        'We acknowledge within 4 hours and resolve within 48',
    'support.chat.reference': 'Reference {reference}',
    'support.chat.greeting':
        'Tell us what went wrong. Your message opens a complaint with a reference number. We acknowledge it within 4 hours and resolve it within 48 hours, or tell you why and when.',
    'support.chat.cma':
        'You can take a complaint to the Capital Market Authority at any stage.',
    'support.chat.closed': 'This complaint is resolved.',
    'support.chat.new': 'New message',
    'support.chat.message': 'Your message',
    'support.chat.placeholder': 'Type your message…',
    'support.chat.send': 'Send',
    'support.chat.list': 'Your complaints',
    'support.chat.opened': 'Opened {at}',
    'support.chat.resolution': 'Resolution · {at}',
    'support.chat.status.awaiting': 'Awaiting reply',
    'support.chat.status.answered': 'Answered',
    'support.chat.status.resolved': 'Resolved',
    'investor.notices.auditor.job_offered.title': 'New audit job',
    'investor.notices.auditor.job_offered.body_flash':
        'Flash audit at {business}, {location}. Accept by {time}.',
    'investor.notices.auditor.job_offered.body_routine':
        'Routine audit at {business}, {location}. Accept by {time}.',
    'investor.notices.auditor.job_offered.body_statement_review':
        'Statement review for {business}, {location}. Accept by {time}.',
    'investor.notices.auditor.job_offered.type.flash': 'Flash audit',
    'investor.notices.auditor.job_offered.type.routine': 'Routine audit',
    'investor.notices.auditor.job_offered.type.statement_review':
        'Statement review',
    'investor.notices.auditor.job_offered.accepted':
        '{job} at {business}, {location}. You accepted it.',
    'investor.notices.auditor.job_offered.declined':
        '{job} at {business}, {location}. You declined it.',
    'investor.notices.auditor.job_offered.expired':
        '{job} at {business}, {location}. The offer expired.',
    'investor.notices.auditor.job_offered.withdrawn':
        '{job} at {business}, {location}. The offer was withdrawn.',
    'investor.notices.business.report_sealed.title':
        'Audit report ready for review',
    'investor.notices.business.report_sealed.body':
        '{auditor} sealed your audit report. Review it, and dispute it if something is wrong.',
    'investor.notices.business.report_sealed.body_due':
        '{auditor} sealed your audit report. Dispute it by {time} if something is wrong.',
    'investor.notices.business.report_review_closing.title':
        'Review window closing',
    'investor.notices.business.report_review_closing.body':
        'Your window to dispute the audit report closes at {time}. If you do nothing, it is published as sealed.',
    'investor.notices.business.reporting_window_open.title':
        'Monthly audit open',
    'investor.notices.business.reporting_window_open.body':
        "Your {month} audit has started. Have the month's statements and records ready so your Audit Partner can verify them and seal the audit report by {date}. You then review it and can raise a dispute.",
    'investor.notices.business.readiness_stage_changed.title':
        'Readiness stage changed',
    'investor.notices.business.readiness_stage_changed.body':
        'Your {month} report moved you from {previous} to {stage}.',
    'investor.notices.business.readiness_requirement_due.title':
        'New readiness requirement',
    'investor.notices.business.readiness_requirement_due.body':
        '{requirement} now applies to your business. Meet it by {date}.',
    'investor.notices.business.readiness_requirement_closing.title':
        'Requirement due soon',
    'investor.notices.business.readiness_requirement_closing.body':
        '{requirement} is due by {date}. Your CPA confirms it at the next visit.',
    'investor.notices.business.readiness_requirement_overdue.title':
        'Requirement overdue',
    'investor.notices.business.readiness_requirement_overdue.body':
        '{requirement} was due on {date}. Your next raise waits until it is met.',
    'investor.notices.business.visit_ready_open.title':
        'Get ready for this month’s visit',
    'investor.notices.business.visit_ready_open.body':
        'Your repayment is due on {date}. Your Audit Partner will ask for {items} things on this month’s visit; the checklist on your Repayments page says what each one is and where to get it.',
    'investor.notices.business.visit_ready_reminder.title':
        'Visit checklist not finished',
    'investor.notices.business.visit_ready_reminder.body':
        '{open} of {items} checklist items are still not ticked for the repayment due on {date}. Tick each one off when it is ready for your Audit Partner’s visit.',
    'investor.notices.business.raise_expired.title':
        'Raise closed without full funding',
    'investor.notices.business.raise_expired.body':
        '{title} closed at its deadline with {committed} of {target} committed. Investors were refunded and no fee was charged.',
    'investor.notices.market.units_bought.title': 'Units bought',
    'investor.notices.market.units_bought.body': {
        one: 'You bought {count} × minimum amount of {title} on the market for {amount}.',
        other: 'You bought {count} × minimum amount of {title} on the market for {amount}.',
    },
    'investor.notices.market.units_sold.title': 'Units sold',
    'investor.notices.market.units_sold.body': {
        one: 'Your {count} × minimum amount of {title} sold. {amount} reached your wallet after the {fee} resale fee.',
        other: 'Your {count} × minimum amount of {title} sold. {amount} reached your wallet after the {fee} resale fee.',
    },
    'investor.notices.market.listing_cancelled.title': 'Listing cancelled',
    'investor.notices.market.listing_cancelled.body': {
        one: 'Rozine cancelled your listing of {count} × minimum amount of {title}. Reason: {reason}',
        other: 'Rozine cancelled your listing of {count} × minimum amount of {title}. Reason: {reason}',
    },
    'investor.notices.market.listing_cancelled.body_halt': {
        one: 'Resale of {title} is halted, so your listing of {count} × minimum amount was cancelled. Reason: {reason}',
        other: 'Resale of {title} is halted, so your listing of {count} × minimum amount was cancelled. Reason: {reason}',
    },
    'investor.notices.market.listing_cancelled.body_halt_market': {
        one: 'The resale market is halted, so your listing of {count} × minimum amount of {title} was cancelled. Reason: {reason}',
        other: 'The resale market is halted, so your listing of {count} × minimum amount of {title} was cancelled. Reason: {reason}',
    },
    'investor.notices.market.reservation_released.title':
        'Reservation released',
    'investor.notices.market.reservation_released.body': {
        one: 'Resale of {title} is halted, so your reservation of {count} × minimum amount ended. Its cash is back in your wallet. Reason: {reason}',
        other: 'Resale of {title} is halted, so your reservation of {count} × minimum amount ended. Its cash is back in your wallet. Reason: {reason}',
    },
    'investor.notices.market.reservation_released.body_market': {
        one: 'The resale market is halted, so your reservation of {count} × minimum amount of {title} ended. Its cash is back in your wallet. Reason: {reason}',
        other: 'The resale market is halted, so your reservation of {count} × minimum amount of {title} ended. Its cash is back in your wallet. Reason: {reason}',
    },
    'investor.notices.market.resale_reopened.title': 'Resale reopened',
    'investor.notices.market.resale_reopened.body':
        'Resale of {title} has reopened. Reason: {reason}',
    'investor.notices.market.resale_reopened.body_market':
        'The resale market has reopened. Reason: {reason}',
    'investor.notices.wallet.payout_received.title': 'Payout received',
    'investor.notices.wallet.payout_received.body':
        '{net} reached your wallet from {title}, instalment {instalments}: {gross} less the {fee} earnings fee.',
    'investor.notices.wallet.deposit_received.title': 'Deposit received',
    'investor.notices.wallet.deposit_received.body':
        '{amount} is now in your wallet.',
    'investor.notices.wallet.deposit_failed.title': "Deposit didn't go through",
    'investor.notices.wallet.deposit_failed.body':
        "Your deposit of {amount} didn't go through, so nothing was credited and nothing was taken. Try again, or use another method. If it keeps failing, contact support@rozine.rw.",
    'investor.notices.wallet.withdrawal_sent.title': 'Withdrawal sent',
    'investor.notices.wallet.withdrawal_sent.body':
        '{amount} was sent to {account}.',
    'investor.notices.wallet.withdrawal_returned.title': 'Withdrawal returned',
    'investor.notices.wallet.withdrawal_returned.body':
        "The payout of {amount} to {account} didn't go through. It's back in your wallet.",
    'investor.notices.primary.refunded.title': 'Raise refunded',
    'investor.notices.primary.refunded.body':
        'The {business} raise closed without reaching its target. {amount} is back in your wallet, with no fee.',
    'investor.notices.primary.raise_funded.title': 'Raise funded',
    'investor.notices.primary.raise_funded.body': {
        one: 'The {business} raise is fully funded. Your {amount} ({count} × minimum investment amount) is set aside until the funds are sent.',
        other: 'The {business} raise is fully funded. Your {amount} ({count} × minimum investment amount) is set aside until the funds are sent.',
    },
    'investor.notices.primary.commitment_confirmed.title': 'Purchase confirmed',
    'investor.notices.primary.commitment_confirmed.body': {
        one: 'You committed {amount} to {business} ({count} × minimum investment amount), at a {rate}% earnings fee. Reference {reference}.',
        other: 'You committed {amount} to {business} ({count} × minimum investment amount), at a {rate}% earnings fee. Reference {reference}.',
    },
    'investor.notices.primary.automatic_commitment.title':
        'Automatic commitment',
    'investor.notices.primary.automatic_commitment.body': {
        one: 'Automatic investing committed {amount} to {business} ({label}, {term} months, {rate}%) for {count} × the minimum investment amount. You can withdraw it within 12 hours.',
        other: 'Automatic investing committed {amount} to {business} ({label}, {term} months, {rate}%) for {count} × the minimum investment amount. You can withdraw it within 12 hours.',
    },
    'investor.notices.primary.automatic_standby.title': 'On standby',
    'investor.notices.primary.automatic_standby.body': {
        one: '{business} is full. Automatic investing put {amount} on standby ({count} × minimum investment amount), used only if another investor withdraws. You can cancel it in Automatic investing.',
        other: '{business} is full. Automatic investing put {amount} on standby ({count} × minimum investment amount), used only if another investor withdraws. You can cancel it in Automatic investing.',
    },
    'investor.notices.wallet.budget_reminder.title': 'Top up to your budget',
    'investor.notices.wallet.budget_reminder.body':
        'Add {gap} to reach your monthly investing budget of {budget}.',
    'investor.notices.primary.holding_issued.title': 'Investment confirmed',
    'investor.notices.primary.holding_issued.body': {
        one: 'Your commercial paper in {business} is issued ({count} × minimum investment amount): {amount} invested, {maturity} expected at maturity on {date}.',
        other: 'Your commercial paper in {business} is issued ({count} × minimum investment amount): {amount} invested, {maturity} expected at maturity on {date}.',
    },
    'investor.notices.business.raise_funded.title': 'Raise fully funded',
    'investor.notices.business.raise_funded.body':
        '{title} reached its target of {principal}. Rozine now prepares the payout to your account.',
    'investor.notices.business.raise_cancelled_missed_final.title':
        'Raise cancelled and refunded',
    'investor.notices.business.waitlist_joined.title':
        'You joined the waitlist',
    'investor.notices.business.waitlist_joined.body':
        'New businesses are joining in turn while approved raises wait for investor money. Your expected start date is {date}. You pay nothing while you wait.',
    'investor.notices.business.waitlist_rescheduled.title':
        'Your start date changed',
    'investor.notices.business.waitlist_rescheduled.body':
        'Your expected start date is now {date}.',
    'investor.notices.business.waitlist_released.title': 'Your turn has come',
    'investor.notices.business.waitlist_released.body':
        'You left the waitlist on {date}. Your Audit Partner statement review is being booked.',
    'investor.notices.business.raise_cancelled_missed_final.body':
        '{title} was cancelled because your current commercial paper’s final instalment was not paid on its due date. Investors were refunded {committed} in full.',
    'investor.notices.business.raise_opened.title': 'Your raise is open',
    'investor.notices.business.raise_opened.body':
        '{title} is now open to investors for 30 days. Automatic investing money was ready for it.',
    'investor.notices.business.raise_refresh_due.title':
        'Upload your latest statements',
    'investor.notices.business.raise_refresh_due.body':
        '{title} has waited 14 days to open. Upload your latest month of statements so its coverage is checked again. There is no visit and no fee.',
    'investor.notices.business.disbursement_sent.title': 'Funds sent',
    'investor.notices.business.disbursement_sent.body':
        '{amount} for {title} was sent to {account}.',
    'investor.notices.business.disbursement_sent.body_fee':
        '{amount} for {title} was sent to {account}: the {principal} raised less the platform fee of {fee}.',
    'investor.notices.primary.flash_audit_red_flag.title': 'Audit alert',
    'investor.notices.primary.flash_audit_red_flag.body':
        "An Audit Partner's on-site visit to {business} found it was not as declared. Rozine's team is reviewing it.",
    'investor.notices.primary.flash_audit_red_flag.body_no_access':
        "An Audit Partner couldn't access {business} for its on-site check. Rozine's team is following up.",
    'investor.notices.primary.report_published.title':
        'Monthly report published',
    'investor.notices.primary.report_published.body':
        '{business} published its {month} report, verified by {partner}.',
    'investor.notices.security.password_changed.title':
        'Your password was changed',
    'investor.notices.security.password_changed.body':
        'If this was not you, reset your password now and contact Rozine support.',
    'investor.notices.security.new_device.title': 'A new device signed in',
    'investor.notices.security.new_device.body':
        '{device} signed in to your account. If this was not you, reset your password now and contact Rozine support.',
    'investor.notices.security.payout_account_linked.title':
        'Payout account linked',
    'investor.notices.security.payout_account_linked.body':
        '{account} is now linked for deposits and withdrawals. If this was not you, contact Rozine support now.',
    'investor.notices.security.payout_account_unlinked.title':
        'Payout account unlinked',
    'investor.notices.security.payout_account_unlinked.body':
        '{account} is no longer linked. If this was not you, contact Rozine support now.',
    'investor.notices.verification.approved.title': 'You are verified',
    'investor.notices.verification.approved.body':
        'Your identity is verified and your wallet is ready to invest.',
    'investor.notices.verification.approved.body_business':
        'Your identity is verified. You can now apply for a raise.',
    'investor.notices.verification.approved.body_auditor':
        'Your identity is verified. You can now take audit jobs.',
    'investor.notices.verification.rejected.title':
        'Your identity details need another look',
    'investor.notices.verification.rejected.body':
        'Compliance could not verify your details: {reason}',
    'investor.notices.verification.submitted.title': 'Identity check received',
    'investor.notices.verification.submitted.body':
        'Compliance has your details and usually decides within 1 working day. We will email you.',
    'investor.notices.role.application_submitted.title': 'Application received',
    'investor.notices.role.application_submitted.body_business':
        'Compliance has the application for {company}. It is decided once your identity is approved.',
    'investor.notices.role.application_submitted.body_auditor':
        'Compliance has your Auditor application. It is decided once your identity is approved.',
    'investor.notices.role.application_returned.title':
        'Compliance asked for changes',
    'investor.notices.role.application_returned.body':
        'Change {items}, then send your application again.',
    'investor.notices.role.application_approved.title': 'Application approved',
    'investor.notices.role.application_approved.body_business':
        '{company} is approved. Your account is now a Business account.',
    'investor.notices.role.application_approved.body_auditor':
        'Your ICPAR licence is approved. Your account is now an Auditor account.',
    'investor.notices.role.application_submitted.body_institution':
        'Compliance has the application for {company}. It is decided once your identity is approved.',
    'investor.notices.role.application_approved.body_institution':
        '{company} is approved. You now invest for it.',
    'investor.notices.role.application_rejected.title':
        'Application not approved',
    'investor.notices.role.application_rejected.body':
        'Compliance could not approve it: {note}',
    'investor.checkout.risks.title': 'Before you invest',
    'investor.checkout.risks.lead':
        'Please read these six statements. You confirm them once; checkout then has nothing extra to ask.',
    'investor.checkout.risks.understood': 'I understand all of the above',
    'investor.checkout.risks.accept': 'Continue',
    'investor.checkout.risks.failed':
        "We couldn't record your answer. Try again.",
    'investor.risk_gate.later': 'Not now',
    'investor.risk_gate.later_wallet': 'Not now, back to Wallet',
    'investor.risk_gate.later_portfolio': 'Not now, go to Portfolio',
    'investor.risk_gate.deposit':
        'Adding money to your wallet opens once you have confirmed these.',
    'investor.risk_gate.money_page':
        'Adding money and checkout open once you have confirmed these.',
    'investor.checkout.c3.reserve_after_risks':
        'Confirm the risk statements first to reserve.',
    'investor.checkout.c3.reserve_unavailable':
        "Reserving isn't available right now.",
    'investor.checkout.c3.reserve_fine_print':
        'Reserving holds the amount for 5 minutes while you confirm.',
    'investor.primary.status.confirmed':
        'Committed — issued after disbursement',
    'investor.primary.status.awaiting_disbursement':
        'Fully funded — awaiting payout',
    'investor.primary.status.in_flight_pending': 'Payout not yet confirmed',
    'investor.primary.status.in_flight_unknown':
        'Payout not yet confirmed — checking',
    'investor.primary.status.issued': 'Issued',
    'investor.primary.status.cancelled': 'Cancelled — refunded',
    'investor.primary.status.expired': "Didn't fill — refunded",
    'investor.primary.status.failed_closing': 'Closed — refunded',
    'investor.primary.status_body.confirmed_cooling':
        "The raise is still open. You can withdraw this commitment for a full refund until {until}, the end of its 12-hour cooling-off, and after that while the raise is below 100%. If the raise doesn't fill, your money comes back to your wallet.",
    'investor.primary.status_body.confirmed':
        "The raise is still open. You can withdraw this commitment for a full refund until the raise reaches 100%. If the raise doesn't fill, your money comes back to your wallet.",
    'investor.primary.status_body.awaiting_disbursement':
        'The raise is fully funded, so cancelling is locked. Commercial papers are issued once the payout to the business is confirmed.',
    'investor.primary.status_body.in_flight_pending':
        "The payout to the business has been sent and isn't confirmed yet. Nothing is issued until it is.",
    'investor.primary.status_body.in_flight_unknown':
        "We don't yet know whether the payout to the business went through, and we're checking. It isn't paid, failed or refunded; nothing is issued until it's confirmed.",
    'investor.primary.status_body.issued':
        'The business was paid and your commercial papers were issued.',
    'investor.primary.status_body.cancelled':
        'Cancelled by {by}. Your principal was refunded in full, with no fee.',
    'investor.primary.status_body.expired':
        "The raise didn't fill in time. Your principal was refunded in full, with no fee.",
    'investor.primary.status_body.failed_closing':
        "The payout to the business didn't go ahead. Your principal was refunded in full, with no fee.",
    'investor.primary.cancelled_by.investor': 'you',
    'investor.primary.cancelled_by.business': 'the business',
    'investor.primary.cancelled_by.none': 'Rozine',
    'investor.primary.receipt.amount': 'Amount',
    'investor.primary.receipt.recorded': 'Recorded',
    'investor.primary.receipt.reference': 'Reference',
    'investor.primary.receipt.confirmation': 'CONFIRMATION RECEIPT',
    'investor.primary.receipt.refund': 'REFUND RECEIPT',
    'investor.primary.units': 'Amount',
    'investor.primary.units_value': {
        one: '{count} × minimum amount · {ordinals}',
        other: '{count} × minimum amount · {ordinals}',
    },
    'investor.primary.units_short': {
        one: '{count} × minimum amount',
        other: '{count} × minimum amount',
    },
    'investor.primary.principal': 'Principal',
    'investor.primary.terms': 'Terms',
    'investor.primary.maturity': 'Maturity date',
    'investor.primary.maturity_at_issue':
        'Set when commercial papers are issued',
    'investor.primary.disclosure': 'Disclosure',
    'investor.primary.disclosure_value': 'Version of {date}',
    'investor.primary.view_holding': 'View holding',
    'investor.primary.awaiting_issue': 'Awaiting issue',
    'investor.primary.awaiting_issue_note': 'Commitments, not yet holdings',
    'investor.primary.rights.title': "Your commercial papers' rights",
    'investor.primary.rights.instalment': 'Instalment',
    'investor.primary.rights.principal': 'Principal',
    'investor.primary.rights.return': 'Return',
    'investor.primary.rights.nth': 'No. {n}',
    'investor.primary.rights.total_return': 'Total return',
    'investor.primary.rights.undated':
        "Due dates are set when the commercial papers are issued: the first falls one month after the payout's effective date.",
    'investor.primary.commitment_title': 'Commitment',
    'investor.primary.back_to_portfolio': 'Back to portfolio',
    'investor.checkout.fee_about': 'about {amount}',
    'investor.checkout.fee_estimate_note':
        'The exact fee is worked out on each repayment once your commercial papers are reserved, so it can differ by a few francs.',
    'investor.primary.cancel': 'Withdraw commitment',
    'investor.primary.cancel_title': 'Withdraw this commitment?',
    'investor.primary.cancel_body':
        'Your full amount goes back to Available at once, with no fee. You can withdraw until the raise reaches 100%.',
    'investor.primary.cancel_confirm': 'Yes, withdraw and refund',
    'investor.primary.cancel_keep': 'Keep it',
    'investor.holding.issue.title': 'Issue record',
    'investor.holding.issue.issued_at': 'Issued',
    'investor.holding.issue.effective_at': 'Payout effective',
    'investor.holding.issue.resold': 'Sold on the market',
    'investor.holding.issue.resold_value': {
        one: '{count} × minimum amount · {held} still held',
        other: '{count} × minimum amount · {held} still held',
    },
    'investor.holding.issue.effective_date': 'Effective date (Kigali)',
    'investor.holding.issue.paid_on': 'Paid {date}',
    'investor.holding.issue.paid_early': 'Paid early {date}',
    'investor.holding.issue.paid_net': '{amount} net',
    'investor.holding.issue.schedule': 'Schedule',
    'investor.holding.issue.due': 'Due',
    /**
     * Plural example. Selection uses Intl.PluralRules for the active locale, so a locale needing
     * more categories than English simply declares them.
     */
    'auditor.engagement.head_title': 'Engagement terms',
    'auditor.engagement.title': 'Engagement terms',
    'auditor.engagement.lead':
        'Read both documents in full before you accept. Dispatch offers you new work only under terms you have accepted.',
    'auditor.engagement.synthetic_title': 'Synthetic test terms',
    'auditor.engagement.synthetic_body':
        'These are test terms, not for real engagements. Accepting them represents no real professional engagement.',
    'auditor.engagement.original_language':
        'The terms are shown in their original language.',
    'auditor.engagement.document.master_services': 'Master Services Agreement',
    'auditor.engagement.document.agreed_procedures': 'Agreed Procedures',
    'auditor.engagement.document_meta': 'Version {version} · SHA-256 {hash}…',
    'auditor.engagement.open_document': 'Open the full {title}',
    'auditor.engagement.platform_terms':
        'These terms add to Rozine’s own documents, which you already agreed to:',
    'auditor.engagement.platform.terms': 'Terms and Conditions',
    'auditor.engagement.platform.privacy': 'Privacy Notice',
    'auditor.engagement.platform.disclaimers': 'Disclaimers',
    'auditor.engagement.print': 'Print or save as PDF',
    'auditor.engagement.back': 'Back to the engagement terms',
    'auditor.engagement.back_to_accept': 'Back to accept the terms',
    'auditor.engagement.acceptance_title': 'Your acceptance',
    'auditor.engagement.release_meta':
        'Version {version} · procedure {procedure}',
    'auditor.engagement.release_hash': 'Release SHA-256 {hash}…',
    'auditor.engagement.accept_label':
        'I have read and accept the Master Services Agreement and the Agreed Procedures',
    'auditor.engagement.accept': 'Accept the terms',
    'auditor.engagement.accepting': 'Accepting…',
    'auditor.engagement.acceptance_required':
        'Tick the box to confirm you have read and accept both documents.',
    'auditor.engagement.accepted': 'You accepted version {version} on {date}',
    'auditor.engagement.accepted_receipt': 'Receipt SHA-256 {hash}…',
    'auditor.engagement.no_accept':
        'Accepting these terms isn’t available to you right now.',
    'auditor.engagement.unavailable':
        'No engagement terms are available right now',
    'auditor.engagement.unavailable_body':
        'New work is paused until Rozine publishes terms. Nothing is needed from you meanwhile.',
    'auditor.engagement.refused.AUDIT_ENGAGEMENT_VERSION_CONFLICT':
        'The engagement terms changed before your acceptance reached Rozine, so nothing was accepted. Read the current version in full before you accept.',
    'auditor.engagement.refused.AUDIT_ENGAGEMENT_TERMS_REQUIRED':
        'These engagement terms were withdrawn before your acceptance reached Rozine, so nothing was accepted.',
    'auditor.engagement.banner.required':
        'Review and accept the engagement terms to take new work',
    'auditor.engagement.banner.unavailable':
        'Engagement terms aren’t available; new work is paused',
    'auditor.command.refused.AUDIT_ENGAGEMENT_ACCEPTANCE_REQUIRED':
        'Accept the current engagement terms to continue.',
    'auditor.command.review_terms': 'Review the terms',
    'auth.two_factor.recovery_codes_remaining': {
        one: '{count} recovery code remaining',
        other: '{count} recovery codes remaining',
    },
    'business.audit_cosign.head_title': 'Co-sign audit report',
    'business.audit_cosign.head_title_review': 'Review audit report',
    'business.audit_cosign.title': 'Co-sign the audit report',
    'business.audit_cosign.title_review': 'Review the audit report',
    'business.audit_cosign.back': 'Back',
    'business.audit_cosign.lead':
        'Your CPA sealed this report after the on-site audit. Read the factual findings before you co-sign.',
    'business.audit_cosign.lead_review':
        "Your CPA sealed this report after the on-site audit. Read the factual findings. You don't need to sign it.",
    'business.audit_cosign.kind.monthly': 'Monthly audit report',
    'business.audit_cosign.kind.flash': 'Flash audit report',
    'business.audit_cosign.period': 'Period',
    'business.audit_cosign.auditor': 'Audit Partner',
    'business.audit_cosign.auditor_value': '{name} · licence {licence}',
    'business.audit_cosign.procedure': 'Procedure',
    'business.audit_cosign.digest': 'Report digest',
    'business.audit_cosign.digest_short': '{digest}…',
    'business.audit_cosign.seal.title': 'Seal',
    'business.audit_cosign.seal.valid': 'Seal valid',
    'business.audit_cosign.seal.valid_at': 'Sealed {date}',
    'business.audit_cosign.seal.verify': 'Verify seal',
    'business.audit_cosign.seal.unavailable':
        "The seal can't be checked right now.",
    'business.audit_cosign.note_title': "Audit Partner's note",
    'business.audit_cosign.findings': 'Factual findings',
    'business.audit_cosign.findings_empty': 'No findings were recorded.',
    'business.audit_cosign.evidence': {
        one: '{count} evidence item',
        other: '{count} evidence items',
    },
    'business.audit_cosign.sealed_note':
        'This report is sealed. Nothing on this page changes it.',
    'business.audit_cosign.status.title': 'Co-signatures',
    'business.audit_cosign.status.title_review': 'Review',
    'business.audit_cosign.status.count': '{signed} of {required} signatures',
    'business.audit_cosign.status.signers': 'Signatories',
    'business.audit_cosign.status.you': 'You',
    'business.audit_cosign.status.signed_on': 'Signed · {date}',
    'business.audit_cosign.status.signed': 'Signed',
    'business.audit_cosign.status.pending': 'Waiting',
    'business.audit_cosign.status.not_signed': 'Not signed',
    'business.audit_cosign.due': 'Co-sign by {date}',
    'business.audit_cosign.overdue': 'Overdue — co-signing was due by {date}',
    'business.audit_cosign.published': 'Published {date}',
    'business.audit_cosign.yours.title': 'Your co-signature',
    'business.audit_cosign.yours.title_review': 'Your response',
    'business.audit_cosign.yours.accept':
        'I have reviewed the audit findings and co-sign this report.',
    'business.audit_cosign.yours.note': 'Your recap (optional)',
    'business.audit_cosign.yours.note_help':
        'Kept with your signature. It does not change the sealed report.',
    'business.audit_cosign.yours.identity':
        'Your verified account signs. Each required signatory co-signs separately.',
    'business.audit_cosign.yours.submit': 'Co-sign report',
    'business.audit_cosign.yours.submitting': 'Co-signing…',
    'business.audit_cosign.yours.signed': 'You co-signed this report.',
    'business.audit_cosign.yours.signed_on': 'You co-signed on {date}.',
    'business.audit_cosign.yours.waiting':
        'Waiting for {names} to co-sign. The report publishes once every required signature is in.',
    'business.audit_cosign.yours.all_in':
        'Every required signature is in. The report publishes once its publication checks pass.',
    'business.audit_cosign.yours.published':
        'Every required signature is in and the report is published.',
    'business.audit_cosign.yours.unavailable':
        "This report isn't open for co-signing right now.",
    'business.audit_cosign.yours.cannot': "You can't co-sign this report.",
    'business.audit_cosign.yours.not_needed':
        'Nothing to sign. If you agree, there is nothing to do: the report is published when the 24-hour window ends. If something is wrong, dispute it before then.',
    'business.audit_cosign.refused.with_code': '{reason} ({code})',
    'business.audit_cosign.refused.VERSION_CONFLICT':
        "This report's signatures changed while you were working on it. We've loaded the latest — check it and try again.",
    'business.audit_cosign.refused.IDEMPOTENCY_CONFLICT':
        "This request was already used with different details, so it was not sent again. We've loaded the latest.",
    'business.audit_cosign.refused.DIGEST_STALE':
        "The report you read is no longer the current one. We've loaded it — read it and try again.",
    'business.audit_cosign.refused.MANDATE_STALE':
        "The company's signing mandate changed. Check who can sign now, then try again.",
    'business.audit_cosign.refused.ACTION_FORBIDDEN':
        "You can't do this for this business.",
    'business.audit_cosign.refused.MANDATE_REQUIRED':
        "Your verified mandate doesn't let you sign for this business.",
    'business.audit_cosign.refused.NOT_FOUND':
        'This report is no longer available to you.',
    'business.audit_cosign.refused.denied':
        'Your access has changed. Return to your apps and try again.',
    'business.audit_cosign.refused.failed':
        "This wasn't recorded. Check the report as it stands now and try again.",
    'business.audit_prep.seal_by':
        'Your CPA seals the {month} report by {seal}. You cannot start or edit it.',
    'business.audit_cosign.count': '{count}/{limit}',
    'business.audit_cosign.published_auto':
        'Published automatically after the 24-hour window',
    'business.audit_cosign.dispute.open': 'Submit a dispute',
    'business.audit_cosign.dispute.submit': 'Submit dispute',
    'business.audit_cosign.dispute.submitting': 'Submitting…',
    'business.audit_cosign.dispute.cancel': 'Cancel',
    'business.audit_cosign.dispute.files_add': 'Add files',
    'business.audit_cosign.dispute.file_remove': 'Remove {name}',
    'audit.verify_seal.head_title': 'Verify audit seal',
    'audit.verify_seal.title': 'Audit seal check',
    'audit.verify_seal.lead':
        'Check whether a Rozine audit report carries a valid seal.',
    'audit.verify_seal.valid': 'Seal verified',
    'audit.verify_seal.valid_body': 'This digest matches the sealed report.',
    'audit.verify_seal.unavailable': "This seal can't be verified right now",
    'audit.verify_seal.unavailable_body': 'Try again later.',
    'audit.verify_seal.report_id': 'Report ID',
    'audit.verify_seal.digest': 'Report digest',
    'audit.verify_seal.amends': 'Amends report {id}',
    'audit.verify_seal.amended_by': 'Amended by report {id}',
    'audit.verify_seal.scope':
        'Only the report ID, its digest and the result of the seal check are shown here.',
    'business.audit_cosign.refused.AUDIT_REPORT_AMENDED':
        "The auditor has amended this report, so it can no longer be co-signed. The amended report will come to you for sign-off once it's sealed.",
    'common.upload.sending': 'Uploading…',
    'common.upload.percent': 'Uploading… {percent}%',
    'common.upload.checking': 'Checking the file…',
    'common.file_size.kb': '{size} KB',
    'common.file_size.mb': '{size} MB',
    'common.file_size.kind': '{kind} · {size}',
    'common.proof_file.download': 'Download {name}',
    'common.proof_file.download_short': 'Download',
    'business.audit_cosign.published_staff': 'Published by Rozine staff {date}',
    'business.audit_cosign.yours.published_auto':
        'Published at the end of the 24-hour window with no dispute. No signature is needed.',
    'business.audit_cosign.yours.published_staff':
        'Rozine staff resolved the dispute and published the report. No signature was recorded for it.',
    'business.audit_cosign.window.title': '24-hour review window',
    'business.audit_cosign.window.left': '{time} left',
    'business.audit_cosign.window.body':
        "Your CPA sealed this report. You don't sign it. If something is wrong, dispute it with supporting proof within 24 hours.",
    'business.audit_cosign.window.delivered': 'Arrived in your app {date}',
    'business.audit_cosign.window.due': 'Dispute by {date}',
    'business.audit_cosign.window.ended': 'The 24-hour window has ended.',
    'business.audit_cosign.window.auto':
        'With no dispute, the report stands and is published when the window ends.',
    'business.audit_cosign.dispute.intro':
        'Show what you dispute in the findings and your proof. Your dispute does not change the sealed report, and it pauses the 24-hour window while the CPA reviews it.',
    'business.audit_cosign.dispute.proof_rule':
        'Add supporting text, at least one file, or both.',
    'business.audit_cosign.dispute.supporting': 'Supporting text',
    'business.audit_cosign.dispute.supporting_help':
        'Plain text, up to 1,000 characters.',
    'business.audit_cosign.dispute.files': 'Proof files',
    'business.audit_cosign.dispute.files_help':
        'Up to {limit} files: PDF, JPEG or PNG, at most 10 MB each.',
    'business.audit_cosign.dispute.file_type':
        "{name} wasn't added: only PDF, JPEG or PNG files are accepted.",
    'business.audit_cosign.dispute.file_size':
        "{name} wasn't added: each file can be at most 10 MB.",
    'business.audit_cosign.dispute.file_limit':
        "{name} wasn't added: a dispute can carry at most {limit} files.",
    'business.audit_cosign.disputed.under_review.title': 'Dispute under review',
    'business.audit_cosign.disputed.under_review.body':
        'The timer is paused. The CPA is reviewing your proof.',
    'business.audit_cosign.disputed.escalated.title':
        'Rozine staff are reviewing',
    'business.audit_cosign.disputed.escalated.body':
        'Rozine staff are reviewing your dispute. The timer stays paused and the report is not published meanwhile.',
    'business.audit_cosign.disputed.amendment_required.title':
        'Amendment required',
    'business.audit_cosign.disputed.amendment_required.body':
        "The auditor must amend the report; you'll get a fresh 24-hour window. The timer stays paused until then.",
    'business.audit_cosign.disputed.amended.title': 'Report amended',
    'business.audit_cosign.disputed.amended.body':
        'The auditor amended the report. The amended report has its own 24-hour window.',
    'business.audit_cosign.disputed.upheld.title': 'Published by Rozine staff',
    'business.audit_cosign.disputed.upheld.body':
        'Rozine staff reviewed your dispute, kept the findings and published the report. No signature was recorded for it.',
    'business.audit_cosign.disputed.resolved.title': 'Dispute closed',
    'business.audit_cosign.disputed.resolved.body': 'This dispute is closed.',
    'business.audit_cosign.disputed.open_amendment':
        'Open the amended report ({report})',
    'business.audit_cosign.disputed.record_title': 'Your dispute',
    'business.audit_cosign.disputed.submitted': 'Submitted {date}',
    'business.audit_cosign.disputed.supporting_text': 'Your supporting text',
    'business.audit_cosign.disputed.files': 'Your proof files',
    'auditor.sealed.body_disputed':
        'The report is sealed. {party} disputed it, so its review window is paused and nothing is published while the dispute is open.',
    'auditor.sealed.dispute.title': 'Business dispute',
    'auditor.sealed.dispute.status.under_review': 'Under review',
    'auditor.sealed.dispute.status.escalated': 'With Rozine staff',
    'auditor.sealed.dispute.status.resolved': 'Resolved',
    'auditor.sealed.dispute.submitted': 'Submitted {date} · {time}',
    'auditor.sealed.dispute.guide.under_review':
        'Review the proof first. Then start a linked amendment, or uphold your findings.',
    'auditor.sealed.dispute.guide.escalated':
        "Rozine staff are reviewing this dispute. Sealing an amendment won't resolve it unless staff record that an amendment is required.",
    'auditor.sealed.dispute.guide.amendment_required':
        'Rozine staff require an amendment. Once you seal a linked amendment, the business gets a fresh 24-hour window.',
    'auditor.sealed.dispute.supporting_text': "The business's supporting text",
    'auditor.sealed.dispute.files': 'Proof files',
    'auditor.sealed.dispute.outcome.amendment_required':
        'Outcome: amendment required',
    'auditor.sealed.dispute.outcome.amended': 'Outcome: amended',
    'auditor.sealed.dispute.outcome.upheld': 'Outcome: findings upheld',
    'auditor.sealed.dispute.uphold': 'Uphold findings',
    'auditor.dispute_uphold.lead':
        "Your reason goes to Rozine staff, who review {business}'s dispute. Upholding does not publish the report.",
    'auditor.dispute_uphold.label': 'Your reason (required)',
    'auditor.dispute_uphold.placeholder':
        'State, as facts, why the findings stand after reviewing the proof.',
    'auditor.dispute_uphold.submit': 'Send to Rozine staff',
    'business.audit_cosign.refused.REPORT_WINDOW_CLOSED':
        "The 24-hour review window has closed, so this report can't be signed off or disputed any more. We've loaded it as it stands now.",
    'business.audit_cosign.refused.REPORT_REVIEW_CLOSED':
        "This report is already disputed, with Rozine staff or published, so it can't be signed off or disputed again. We've loaded it as it stands now.",
    'auditor.sealed.body_published_auto':
        'Published after the 24-hour window with no dispute, on {date}.',
    'auditor.sealed.body_published_staff':
        'Published by Rozine staff on {date}.',
    'auditor.sealed.cosign.not_signed': 'Not co-signed',
    'business.audit_cosign.head_title_read': 'Audit report',
    'business.audit_cosign.lead_read':
        'Your CPA sealed this report after the on-site audit. These are its factual findings.',
    'business.audit_cosign.heading.signed':
        'Audit report, co-signed and published',
    'business.audit_cosign.heading.auto_approved':
        'Audit report, published automatically after the 24-hour window',
    'business.audit_cosign.heading.staff_resolved':
        'Audit report, published by Rozine staff',
    'business.audit_cosign.heading.disputed':
        'Audit report, dispute under review',
    'business.audit_cosign.heading.amended':
        'Audit report, amended after your dispute',
    'business.audit_cosign.heading.dispute_closed':
        'Audit report, dispute closed',
    'business.audit_cosign.heading.unavailable': 'Audit report',
    'business.audit_cosign.disputed.note.cpa': "CPA's reason",
    'business.audit_cosign.disputed.note.staff': 'Rozine staff note',
    'business.audit_cosign.disputed.note.unknown': 'Review note',
    'auditor.sealed.dispute.note.cpa': 'Your reason for upholding',
    'auditor.sealed.dispute.note.staff': 'Rozine staff note',
    'auditor.sealed.dispute.note.unknown': 'Review note',
    'business.campaign.servicing.state.current': 'Repaying · on track',
    'business.campaign.servicing.state.due_today': 'Payment due today',
    'business.campaign.servicing.state.overdue': 'Payment overdue',
    'business.campaign.servicing.state.repaid': 'Fully repaid',
    'business.campaign.servicing.state.defaulted': 'In default',
    'business.campaign.servicing.dpd': {
        one: '{count} day past due',
        other: '{count} days past due',
    },
    'business.campaign.servicing.restriction.ARREARS':
        'In arrears since {date}. Resale of this commercial paper is paused until the overdue payment is received and reconciled.',
    'business.campaign.servicing.restriction.RESTRICTION_ACTIVE':
        'A restriction has applied since {date}. Repayments are still accepted.',
    'business.campaign.servicing.payments': '{made} of {total}',
    'business.campaign.servicing.total': 'Total to repay',
    'business.campaign.servicing.instalments_left': {
        one: '{count} instalment left',
        other: '{count} instalments left',
    },
    'business.campaign.servicing.next_title': 'Next instalment',
    'business.campaign.servicing.next_due': 'Instalment {index} · due {date}',
    'business.campaign.servicing.principal': 'Principal',
    'business.campaign.servicing.return': 'Return',
    'business.campaign.servicing.next_total': 'Total due',
    'business.campaign.servicing.open': 'Open repayments',
    'business.campaign.servicing.repaid':
        'Every instalment is paid: {amount} repaid by {date}.',
    'investor.servicing.title': 'Repayment',
    'investor.servicing.state.current': 'On track',
    'investor.servicing.state.due_today': 'Payment due today',
    'investor.servicing.state.overdue': 'Payment overdue',
    'investor.servicing.state.repaid': 'Fully repaid',
    'investor.servicing.state.defaulted': 'In default',
    'investor.servicing.dpd': {
        one: '{count} day past due',
        other: '{count} days past due',
    },
    'investor.servicing.restriction.ARREARS': 'In arrears since {date}',
    'investor.servicing.restriction.DEFAULT': 'In default since {date}',
    'investor.servicing.restriction.DISPUTED': 'Disputed since {date}',
    'investor.servicing.restriction.RESTRICTION_ACTIVE':
        'Restricted since {date}',
    'investor.servicing.restriction.NOTE_INELIGIBLE':
        'Commercial paper ineligible since {date}',
    'investor.servicing.received.principal': 'Principal received',
    'investor.servicing.received.return': 'Return received',
    'investor.servicing.received.late_fees': 'Late fees received',
    'investor.servicing.received.fees': 'Rozine fees',
    'investor.servicing.received.net': 'Net received',
    'investor.servicing.outstanding_principal': 'Principal outstanding',
    'investor.servicing.remaining_projected': 'Still scheduled',
    'investor.servicing.projection': 'Scheduled, not guaranteed',
    'investor.servicing.next_payment': 'Next payment',
    'investor.servicing.next_payment_value': '{amount} · {date}',
    'investor.servicing.basis': 'Basis',
    'investor.servicing.basis_for': 'Basis for {figure}',
    'investor.servicing.instalments': 'Instalments',
    'investor.servicing.instalment': 'Instalment {index} · due {date}',
    'investor.servicing.instalment_status.upcoming': 'Upcoming',
    'investor.servicing.instalment_status.due': 'Due',
    'investor.servicing.instalment_status.overdue': 'Overdue',
    'investor.servicing.instalment_status.processing':
        'Processing · not yet paid to you',
    'investor.servicing.instalment_status.partially_paid': 'Partly paid',
    'investor.servicing.instalment_status.paid': 'Paid',
    'investor.servicing.entitled':
        'Your share: principal {principal} · return {return}',
    'investor.servicing.paid':
        'Paid to you: principal {principal} · return {return}',
    'investor.servicing.payout_net': 'Payout {amount} net',
    'investor.servicing.late_fees.title': 'Late fees on this holding',
    'investor.servicing.late_fees.line':
        'Instalment {index} · {step} · {rate}%',
    'investor.servicing.late_fees.step.due_date': 'Due date',
    'investor.servicing.late_fees.step.day_7': 'Day 7',
    'investor.servicing.late_fees.step.day_30': 'Day 30',
    'investor.servicing.late_fees.status.projected': 'Projected',
    'investor.servicing.late_fees.status.assessed': 'Charged · not collected',
    'investor.servicing.late_fees.status.partially_collected':
        'Partly collected',
    'investor.servicing.late_fees.status.collected': 'Collected',
    'investor.servicing.late_fees.status.waived': 'Waived',
    'investor.servicing.late_fees.applies': 'Applies from {date}',
    'investor.servicing.late_fees.assessed': 'Your share',
    'investor.servicing.late_fees.collected': 'Collected',
    'investor.servicing.late_fees.outstanding': 'Not yet collected',
    'investor.servicing.late_fees.terms': 'Terms',
    'investor.servicing.late_fees.collection_only': 'Payable only if collected',
    'investor.servicing.late_fees.not_guaranteed': 'Not guaranteed by Rozine',
    'investor.servicing.late_fees.payout': 'View payout',
    'investor.servicing.late_fees.total.assessed': 'Your share, all lines',
    'investor.servicing.late_fees.total.collected': 'Collected',
    'investor.servicing.late_fees.total.outstanding': 'Not yet collected',
    'investor.servicing.late_fees.disclosure':
        'Late charges of 5% of the unpaid amount are added at the due date, day 7 and day 30, up to 15% of the instalment. They are paid to commercial paper holders only as and when collected from the business. Rozine does not guarantee or advance late charge recoveries. Disclosure {version}.',
    'investor.servicing.payouts.title': 'Payouts',
    'investor.servicing.payouts.empty': 'No payouts yet.',
    'investor.servicing.payouts.row': 'Instalment {index} · credited {date}',
    'investor.servicing.payouts.gross': 'Gross',
    'investor.servicing.payouts.fee': '{name} ({rate}%)',
    'investor.servicing.payouts.fee_code.INVESTOR_REPAYMENT_FEE':
        'Repayment fee',
    'investor.servicing.payouts.fee_code.PLUS_EARNINGS_FEE': 'Fee on earnings',
    'investor.servicing.payouts.net': 'Net to your wallet',
    'investor.servicing.payouts.receipt': 'Receipt {reference}',
    'investor.servicing.exit.title': 'Exit options',
    'investor.servicing.exit.unavailable':
        "Selling this holding isn't available.",
    'investor.servicing.exit.cause.FEATURE_DISABLED': "Resale isn't open yet",
    'investor.servicing.exit.cause.MARKET_HALTED': 'The market is halted',
    'investor.servicing.exit.cause.NOTE_HALTED':
        'This commercial paper is halted',
    'investor.servicing.exit.cause.ARREARS':
        'The business is behind on payments',
    'investor.servicing.exit.cause.DEFAULT':
        'The commercial paper is in default',
    'investor.servicing.exit.cause.DISPUTED':
        'The commercial paper is disputed',
    'investor.servicing.exit.cause.RESTRICTION_ACTIVE': 'A restriction applies',
    'investor.servicing.exit.cause.REPORT_STALE':
        'The latest report is out of date',
    'investor.servicing.exit.cause.NO_AVAILABLE_UNITS':
        'No units are free to sell',
    'investor.servicing.exit.cause.NOTE_INELIGIBLE':
        "The commercial paper isn't eligible",
    'investor.servicing.exit.record_date': 'Next record date {date}',
    'investor.earnings.title': 'Earnings',
    'investor.earnings.invested': 'Invested',
    'investor.earnings.outstanding_principal': 'Principal outstanding',
    'investor.earnings.realised': 'Realised · paid to your wallet',
    'investor.earnings.principal_back': 'Principal back',
    'investor.earnings.return': 'Return',
    'investor.earnings.late_fees': 'Late fees',
    'investor.earnings.fees': 'Rozine fees',
    'investor.earnings.net_return': 'Net return',
    'investor.earnings.this_month': 'This month, net',
    'investor.earnings.avg_monthly': 'Monthly average, net',
    'investor.earnings.projected': 'Projected',
    'investor.earnings.remaining_return': 'Return still scheduled',
    'investor.earnings.next_3m': 'Next 3 months',
    'investor.earnings.next_payout': 'Next payout {amount} · {date}',
    'admin.nav.repayments': 'Repayments',
    'admin.section.repayments.title': 'Repayments',
    'admin.section.repayments.subtitle':
        'Receipts against commercial papers, reconciled at the policy tolerance and allocated by the core. Exceptions stay blocked.',
    'admin.section.repayments.search': 'Search business or commercial paper',
    'admin.repayments.title': 'Repayments',
    'admin.repayments.table': 'Repayments',
    'admin.repayments.older': 'Older repayments',
    'admin.repayments.empty_title': 'No repayments yet',
    'admin.repayments.empty_body':
        'Receipts against commercial papers appear here once a business pays.',
    'admin.repayments.count.due_today': {
        one: '{count} due today',
        other: '{count} due today',
    },
    'admin.repayments.count.overdue': {
        one: '{count} overdue',
        other: '{count} overdue',
    },
    'admin.repayments.count.exceptions': {
        one: '{count} exception',
        other: '{count} exceptions',
    },
    'admin.repayments.col.reference': 'Repayment ref',
    'admin.repayments.col.source': 'Source',
    'admin.repayments.dpd': 'DPD',
    'admin.repayments.received_at': 'Received',
    'admin.repayments.state.received': 'Received · allocating',
    'admin.repayments.state.allocated': 'Allocated · reconciled',
    'admin.repayments.state.exception': 'Exception · blocked',
    'admin.repayments.source.wallet': 'Business wallet',
    'admin.repayments.source.inbound_receipt': 'Inbound receipt',
    'admin.repayments.drawer_label': 'Repayment {reference}',
    'admin.repayments.amount': 'Amount',
    'admin.repayments.dpd_at_receipt': 'DPD at receipt',
    'admin.repayments.source.title': 'Source',
    'admin.repayments.source.kind': 'From',
    'admin.repayments.source.wallet_entry': 'Wallet entry',
    'admin.repayments.source.wallet_note':
        'An internal ledger movement: no provider is involved and no staff step is needed.',
    'admin.repayments.source.receipt': 'Inbound receipt',
    'admin.repayments.provider.state': 'Provider',
    'admin.repayments.provider.requery_note':
        'Asking the provider again queries this same operation. It never collects the money again. A scheduled reconciler asks too.',
    'admin.repayments.reconciliation.title': 'Reconciliation',
    'admin.repayments.reconciliation.unreconciled': 'Not reconciled yet',
    'admin.repayments.reconciliation.matched': 'Matched · reconciled',
    'admin.repayments.reconciliation.exception':
        'Exception · blocked, not reconciled',
    'admin.repayments.reconciliation.expected': 'Expected',
    'admin.repayments.reconciliation.observed': 'Observed',
    'admin.repayments.reconciliation.difference': 'Difference',
    'admin.repayments.reconciliation.tolerance': 'Tolerance',
    'admin.repayments.reconciliation.checked_at': 'Checked at',
    'admin.repayments.reconciliation.policy': 'Policy',
    'admin.repayments.reconciliation.blocked':
        'This repayment is blocked: the reconciliation found an exception. Nothing is posted or shown as reconciled, and resolving it is not available yet.',
    'admin.repayments.servicing.title': 'Commercial paper servicing',
    'admin.repayments.servicing.before': 'Before this receipt',
    'admin.repayments.servicing.after': 'After allocation',
    'admin.repayments.servicing.not_posted': 'Not posted yet.',
    'admin.repayments.servicing.state': 'State',
    'admin.repayments.servicing.status.current': 'Current',
    'admin.repayments.servicing.status.due_today': 'Due today',
    'admin.repayments.servicing.status.overdue': 'Overdue',
    'admin.repayments.servicing.status.repaid': 'Repaid',
    'admin.repayments.servicing.status.defaulted': 'Defaulted',
    'admin.repayments.component.principal': 'Principal',
    'admin.repayments.component.return': 'Return',
    'admin.repayments.component.late_fees': 'Late fees',
    'admin.repayments.component.total': 'Outstanding',
    'admin.repayments.allocation.title': 'Allocation',
    'admin.repayments.allocation.pending':
        'Not allocated yet: the receipt is recorded and the allocation has not posted.',
    'admin.repayments.allocation.balanced': 'Balanced',
    'admin.repayments.allocation.unbalanced': 'Not balanced',
    'admin.repayments.allocation.receipt': 'Receipt {amount}',
    'admin.repayments.allocation.paid': 'What the receipt paid',
    'admin.repayments.allocation.distributed': 'Where it went',
    'admin.repayments.allocation.col.kind': 'Line',
    'admin.repayments.allocation.col.account': 'Account',
    'admin.repayments.allocation.col.amount': 'Amount',
    'admin.repayments.allocation.kind.principal': 'Principal',
    'admin.repayments.allocation.kind.return': 'Return',
    'admin.repayments.allocation.kind.late_fee': 'Late fee',
    'admin.repayments.allocation.kind.investor_gross': 'Investors, gross',
    'admin.repayments.allocation.kind.investor_fee': 'Investor fee',
    'admin.repayments.allocation.kind.investor_net': 'Investors, net',
    'admin.repayments.allocation.kind.investor_late_fee':
        'Investors, late fees',
    'admin.repayments.allocation.kind.psp_fee': 'PSP fee',
    'admin.repayments.allocation.kind.unapplied': 'Unapplied',
    'admin.repayments.allocation.instalment': '· instalment {index}',
    'admin.repayments.allocation.holders': {
        one: '· {count} holding',
        other: '· {count} holdings',
    },
    'admin.repayments.allocation.entitlements': {
        one: 'Distributed to {count} holding by largest remainder, record date {date}.',
        other: 'Distributed to {count} holdings by largest remainder, record date {date}.',
    },
    'admin.repayments.allocation.posted_at': 'Posted {at}',
    'admin.repayments.allocation.ledger': 'Open the postings',
    'admin.repayments.receipts': 'Receipts',
    'admin.repayments.business': 'Open the business',
    'admin.repayments.trail': 'Repayment trail',
    'admin.repayments.requery_body':
        'This asks the provider about the same inbound receipt. It never collects the money again.',
    'admin.nav.book': 'Book',
    'admin.nav.exceptions': 'Exceptions',
    'admin.section.book.title': 'Book',
    'admin.section.book.subtitle':
        'Every live commercial paper and its health, as the core records its servicing. Read-only.',
    'admin.section.book.search': 'Search by business or commercial paper…',
    'admin.section.exceptions.title': 'Risk Center',
    'admin.section.exceptions.subtitle':
        'Arrears, halts and variances, each aged and owned until it is resolved. Read-only.',
    'admin.section.exceptions.search': 'Search by business or reference…',
    'admin.book.title': 'Live commercial papers',
    'admin.book.caption':
        'Servicing state and days past due as the core records them. Nothing here changes a commercial paper.',
    'admin.book.table': 'Live commercial papers',
    'admin.book.filter': 'Filter by servicing state',
    'admin.book.stats.live_notes': 'Live commercial papers',
    'admin.book.stats.principal_outstanding': 'Principal outstanding',
    'admin.book.stats.due_today': 'Due today',
    'admin.book.stats.overdue': 'Overdue',
    'admin.book.chip.all': 'All',
    'admin.book.col.note_id': 'Commercial paper ID',
    'admin.book.col.note': 'Business · commercial paper',
    'admin.book.col.principal': 'Principal outstanding',
    'admin.book.col.next_due': 'Next due',
    'admin.book.col.dpd': 'DPD',
    'admin.book.col.health': 'Health',
    'admin.book.nothing_due': 'Nothing scheduled',
    'admin.book.open_named': 'Open {note}',
    'admin.book.more': 'More commercial papers',
    'admin.book.empty_title': 'No live commercial papers',
    'admin.book.empty_body':
        'A commercial paper appears here once its raise is disbursed and servicing starts.',
    'admin.book.filtered_title': 'No commercial papers match this filter',
    'admin.book.filtered_body': 'Choose All to see the whole book.',
    'admin.exceptions.title': 'Open exceptions',
    'admin.exceptions.caption':
        'Every exception stays here, aged, until it is resolved. Assign an owner, escalate with a reason, and resolve with a written resolution.',
    'admin.exceptions.table': 'Open exceptions',
    'admin.exceptions.owner_filter': 'Filter by owner',
    'admin.exceptions.owner.all': 'Everyone',
    'admin.exceptions.owner.mine': 'Mine',
    'admin.exceptions.owner.unassigned': 'Unassigned',
    'admin.exceptions.filter': 'Filter by kind',
    'admin.exceptions.count.open': {
        one: '{count} open',
        other: '{count} open',
    },
    'admin.exceptions.count.unassigned': {
        one: '{count} unassigned',
        other: '{count} unassigned',
    },
    'admin.exceptions.chip.all': 'All',
    'admin.exceptions.kind.arrears': 'Arrears',
    'admin.exceptions.kind.halt': 'Halt',
    'admin.exceptions.kind.variance': 'Variance',
    'admin.exceptions.kind.audit': 'Audit needs attention',
    'admin.exceptions.kind.complaint': 'Complaint',
    'admin.exceptions.kind.cart_release': 'Cart release',
    'admin.exceptions.kind.disbursement': 'Raise not paid out',
    'admin.exceptions.kind.screening': 'Screening match',
    'admin.exceptions.handle': 'Handle',
    'admin.exceptions.handle_named': 'Handle {reference}',
    'admin.exceptions.due': 'Due {time}',
    'admin.exceptions.overdue_since': 'Overdue since {time}',
    'admin.exceptions.funded_on': 'Funded {time}',
    'admin.exceptions.escalated': 'Escalated by {name}',
    'admin.exceptions.assign.label': 'Owner',
    'admin.exceptions.assign.choose': 'Choose an owner',
    'admin.exceptions.assign.send': 'Assign',
    'admin.exceptions.escalate.open': 'Escalate',
    'admin.exceptions.escalate.title': 'Escalate {reference}',
    'admin.exceptions.escalate.body':
        'Say why it needs more senior attention. The reason is recorded with your name and shown on the row.',
    'admin.exceptions.escalate.cta': 'Escalate',
    'admin.exceptions.escalate.placeholder': 'Why it is escalated',
    'admin.exceptions.resolve.open': 'Resolve',
    'admin.exceptions.resolve.title': 'Resolve {reference}',
    'admin.exceptions.resolve.body':
        'Write what was found and what was done. The resolution is recorded with your name, and the exception closes for good.',
    'admin.exceptions.resolve.cta': 'Resolve and close',
    'admin.exceptions.resolve.placeholder': 'What was found and done',
    'admin.exceptions.resolve.elsewhere.complaint':
        'A complaint is resolved on Complaints.',
    'admin.exceptions.resolve.elsewhere.cart_release':
        'A cart release is resolved by retrying it.',
    'admin.exceptions.clear.open': 'Clear as false positive',
    'admin.exceptions.clear.title': 'Clear {reference} as a false positive',
    'admin.exceptions.clear.body':
        'Write why this person is not the listed entry, such as a different date of birth or nationality. The reason is recorded with your name, the match closes for good and the person may be approved.',
    'admin.exceptions.clear.cta': 'Clear the match',
    'admin.exceptions.clear.placeholder': 'Why this is not the listed person',
    'admin.exceptions.confirm.open': 'Confirm match',
    'admin.exceptions.confirm.title': 'Confirm {reference} as a true match',
    'admin.exceptions.confirm.body':
        'Write why this person is the listed entry. The reason is recorded with your name, the account is frozen and the identity approval stays held.',
    'admin.exceptions.confirm.cta': 'Confirm and freeze',
    'admin.exceptions.confirm.placeholder': 'Why this is the listed person',
    'admin.exceptions.retry': 'Retry release',
    'admin.exceptions.retry_named': 'Retry the release of {reference}',
    'admin.exceptions.retrying': 'Releasing…',
    'admin.exceptions.col.reference': 'Reference',
    'admin.exceptions.col.kind': 'Kind',
    'admin.exceptions.col.subject': 'Exception',
    'admin.exceptions.col.amount': 'Amount',
    'admin.exceptions.col.owner': 'Age · owner',
    'admin.exceptions.col.open': 'Record',
    'admin.exceptions.age': {
        one: 'Open {count} day',
        other: 'Open {count} days',
    },
    'admin.exceptions.dpd': '{count} DPD',
    'admin.exceptions.open_named': 'Open {reference}',
    'admin.exceptions.more': 'Older exceptions',
    'admin.exceptions.empty_title': 'No open exceptions',
    'admin.exceptions.empty_body':
        'Arrears, halts and variances appear here when the core opens one.',
    'admin.exceptions.filtered_title': 'No exceptions of this kind',
    'admin.exceptions.filtered_body': 'Choose All to see every open exception.',
    'admin.notes.tabs': 'Commercial papers by state',
    'admin.notes.sort_label': 'Sort commercial papers',
    'admin.notes.sort.newest': 'Sort: Newest',
    'admin.notes.sort.raised': 'Sort: Capital raised',
    'admin.notes.sort.yield': 'Sort: Yield',
    'admin.notes.sort.funded': 'Sort: % funded',
    'admin.notes.sort.investors': 'Sort: Investors',
    'admin.notes.sort.term': 'Sort: Term',
    'admin.notes.state.live': 'Live',
    'admin.notes.state.funded': 'Funded',
    'admin.notes.state.repaying': 'Repaying',
    'admin.notes.state.failed': 'Failed',
    'admin.notes.state.matured': 'Matured',
    'admin.notes.more': 'More commercial papers',
    'admin.notes.open_named': 'Open {business}',
    'admin.notes.drawer_label': '{business} commercial paper holders',
    'admin.notes.holders': 'Holders now',
    'admin.notes.holders_none': 'Nothing issued yet.',
    'admin.notes.register_download': 'Download holder register (CSV)',
    'admin.notes.register_hint':
        'Every holder now and every change: issued, refunded, resold and repaid, with dates and RWF amounts.',
    'admin.notes.holder_issued': 'Issued Holding',
    'admin.notes.holder_bought': 'Bought on the market',
    'admin.notes.holder_units': {
        one: '{count} × minimum amount',
        other: '{count} × minimum amount',
    },
    'admin.primary.title': 'Live raises',
    'admin.primary.caption':
        'Every raise still filling, newest first. Raises fill or fail on their own clock, so there is no moderation here.',
    'admin.primary.col.raise': 'Raise',
    'admin.primary.col.funded': 'Funded',
    'admin.primary.col.progress': 'Progress',
    'admin.primary.col.closes': 'Closes',
    'admin.primary.yield': '{rate}% yield',
    'admin.primary.term': {
        one: '{count} month',
        other: '{count} months',
    },
    'admin.primary.funded': '{pct}%',
    'admin.primary.raised_of': '{raised} of {target}',
    'admin.payments.title': 'Payouts in flight',
    'admin.payments.caption':
        'Withdrawals whose cash is held while the provider confirms the payout. Each one pays out, or returns to the wallet, on the verified outcome.',
    'admin.payments.kpi.count': {
        one: '{count} txn · last 14 days',
        other: '{count} txns · last 14 days',
    },
    'admin.payments.kpi.disbursed_count': {
        one: '{count} payout to businesses · last 14 days',
        other: '{count} payouts to businesses · last 14 days',
    },
    'admin.payments.kpi.in_flight': 'Payouts in flight',
    'admin.payments.kpi.in_flight.sub': 'Awaiting the provider',
    'admin.payments.col.reference': 'Ref',
    'admin.payments.col.who': 'User',
    'admin.payments.col.type': 'Type',
    'admin.payments.col.amount': 'Amount',
    'admin.payments.col.account': 'To account',
    'admin.payments.col.state': 'Status',
    'admin.payments.owner.investor': 'Investor withdrawal',
    'admin.payments.owner.business': 'Business withdrawal',
    'admin.payments.state.pending': 'Awaiting provider',
    'admin.payments.state.unknown': 'Unconfirmed, re-querying',
    'admin.payments.unnamed': 'Unnamed account',
    'admin.payments.empty_title': 'No payouts in flight',
    'admin.payments.empty_body':
        'Every withdrawal has been paid out or returned.',
    'admin.payments.more': 'Show all payouts',
    'admin.primary.investors': {
        one: '{count} investor',
        other: '{count} investors',
    },
    'admin.primary.days_left': {
        one: '{count} day left',
        other: '{count} days left',
    },
    'admin.primary.closes_today': 'Closing',
    'admin.primary.lifecycle.fully_reserved': 'Fully reserved',
    'admin.primary.lifecycle.inventory_unavailable': 'Unavailable',
    'admin.primary.lifecycle.sold_out_pending_settlement': 'Sold out',
    'admin.primary.lifecycle.closing_pending_settlement': 'Closing',
    'admin.primary.trend.last_14': 'Last 14 days',
    'admin.primary.more': 'More live raises',
    'admin.adoption.title': 'Automatic investing adoption',
    'admin.adoption.caption':
        'How investors set up automatic investing, read live. Aggregates only: any group of fewer than {count} investors is hidden.',
    'admin.adoption.groups': 'Investor group',
    'admin.adoption.group.all': 'Everyone',
    'admin.adoption.group.retail': 'Retail',
    'admin.adoption.group.institution': 'Institutions',
    'admin.adoption.hidden':
        'Fewer than {count} investors in this group, so its figures are hidden.',
    'admin.adoption.settings_hidden':
        'Fewer than {count} investors have it on, so their settings are hidden.',
    'admin.adoption.status_title': '{count} investors · {enabled} with it on',
    'admin.adoption.status.on': 'On',
    'admin.adoption.status.switched_off': 'Switched off',
    'admin.adoption.status.opted_out': 'Never switched on',
    'admin.adoption.styles_title': 'Investing style',
    'admin.adoption.style.steady': 'Steady',
    'admin.adoption.style.balanced': 'Balanced',
    'admin.adoption.style.ambitious': 'Ambitious',
    'admin.adoption.budgets_title': 'Monthly budget',
    'admin.adoption.budget.under_50k': 'Under RWF 50,000',
    'admin.adoption.budget.50k_200k': 'RWF 50,000 to 200,000',
    'admin.adoption.budget.200k_1m': 'RWF 200,000 to 1M',
    'admin.adoption.budget.1m_30m': 'RWF 1M to 30M',
    'admin.adoption.budget.30m_up': 'RWF 30M and more',
    'admin.adoption.excluded_title': 'Sectors excluded',
    'admin.adoption.none': 'None yet.',
    'admin.adoption.reinvest': '"Reinvest balance" is on for {pct}% of them.',
    'admin.adoption.reached':
        '{pct}% of investors with it on reached their monthly budget in {month}.',
    'admin.adoption.reached_hidden':
        'Too few investors had it on in {month} to show who reached their budget.',
    'admin.adoption.weekly': 'Share with it on, by week',
    'admin.adoption.to_date': '{month} (to date)',
    'admin.adoption.dash': '— fewer than {count} investors then, so hidden.',
    'admin.adoption.trend_hidden':
        'Fewer than {count} investors so far, so there is no trend to show yet.',
    'admin.adoption.trend_empty': 'No one has turned it on yet.',
    'admin.adoption.monthly': 'Share with it on, by month',
    'admin.primary.empty_title': 'No live raises',
    'admin.primary.empty_body':
        'A raise appears here once its publication is rated and live.',
    'admin.nav.reconciliation': 'Reconciliation',
    'admin.nav.coverage': 'Partner coverage',
    'admin.nav.users': 'Users',
    'admin.section.users.title': 'Users',
    'admin.section.users.subtitle':
        'Every account on Rozine, with its roles and KYC',
    'admin.section.users.search': 'Search users by name or email…',
    'admin.users.stats.total_users': 'Total users',
    'admin.users.stats.new_this_week': 'Signed up this week',
    'admin.users.stats.kyc_verified': 'KYC verified',
    'admin.users.stats.awaiting_kyc': 'Awaiting KYC review',
    'admin.users.filter': 'Filter users by role',
    'admin.users.tabs': 'Account status',
    'admin.users.tab.active': 'Active accounts',
    'admin.users.tab.deleted': 'Deleted accounts',
    'admin.users.col.closed': 'Closed',
    'admin.users.closed_on': 'Closed on {date}',
    'admin.users.closed_reason': 'Reason given: {reason}',
    'admin.users.closed_no_reason': 'No reason given.',
    'admin.users.empty_deleted': 'No deleted accounts match these filters',
    'admin.users.action.account.close': 'Closed their account',
    'admin.users.action.account.two_factor_reset':
        'Two-factor sign-in reset by staff',
    'admin.users.action.account.email_change': 'Sign-in email changed by staff',
    'admin.users.recover.title': 'Recover account',
    'admin.users.recover.explain':
        'For a person locked out of their account. Each change signs them out everywhere, emails them, and is recorded with your name and reason.',
    'admin.users.recover.reset_open': 'Reset two-factor sign-in',
    'admin.users.recover.reset_title': 'Reset two-factor sign-in',
    'admin.users.recover.reset_body':
        '{name} will be signed out everywhere and asked to set up two-factor sign-in again. Confirm who they are before you do this.',
    'admin.users.recover.reset_cta': 'Reset two-factor',
    'admin.users.recover.email_open': 'Change sign-in email',
    'admin.users.recover.email_title': 'Change sign-in email',
    'admin.users.recover.email_explain':
        'The account signs in with {email} today. Enter the address the person can reach now.',
    'admin.users.recover.email_label': 'New email address',
    'admin.users.recover.email_body':
        '{name} will sign in with {email} from now on and must confirm it with a code. Both addresses are emailed. Confirm who they are before you do this.',
    'admin.users.recover.email_cta': 'Change email',
    'admin.users.recover.placeholder':
        'How did you confirm who they are? For example: called the number on file and matched their ID.',
    'admin.users.recover.cancel': 'Cancel',
    'admin.users.recover.continue': 'Continue',
    'admin.users.chip.all': 'All',
    'admin.users.chip.investor': 'Investors',
    'admin.users.chip.business': 'Businesses',
    'admin.users.chip.auditor': 'Auditors',
    'admin.users.chip.staff': 'Staff',
    'admin.users.chip.no_role': 'No role',
    'admin.users.chip.institution': 'Institutions',
    'admin.nav.institutions': 'Institutions',
    'admin.section.institutions.title': 'Institutions',
    'admin.section.institutions.subtitle':
        'Pension funds, VCs and other institutions that invest through Rozine',
    'admin.section.institutions.search': 'Search by name, RDB code or email…',
    'admin.institutions.stats.approved_only': 'Approved institutions',
    'admin.institutions.stats.institutions': 'Institutions',
    'admin.institutions.stats.awaiting_review': 'Awaiting review',
    'admin.institutions.stats.committed_monthly': 'Committed each month',
    'admin.institutions.stats.invested': 'Invested',
    'admin.institutions.filter': 'Filter institutions by status',
    'admin.institutions.chip.all': 'All',
    'admin.institutions.chip.approved': 'Approved',
    'admin.institutions.chip.submitted': 'In review',
    'admin.institutions.chip.changes_requested': 'Sent back',
    'admin.institutions.chip.draft': 'Draft',
    'admin.institutions.chip.rejected': 'Rejected',
    'admin.institutions.status.approved': 'Approved',
    'admin.institutions.status.submitted': 'In review',
    'admin.institutions.status.changes_requested': 'Sent back',
    'admin.institutions.status.draft': 'Draft',
    'admin.institutions.status.rejected': 'Rejected',
    'admin.institutions.showing': 'Showing {shown} of {total} institutions',
    'admin.institutions.count': {
        one: '{count} institution',
        other: '{count} institutions',
    },
    'admin.institutions.table': 'Institutions',
    'admin.institutions.empty': 'No institutions match these filters',
    'admin.institutions.col.institution': 'Institution',
    'admin.institutions.col.representative': 'Representative',
    'admin.institutions.col.status': 'Status',
    'admin.institutions.col.commitment': 'Monthly commitment',
    'admin.institutions.col.invested': 'Invested',
    'admin.institutions.col.wallet': 'Wallet',
    'admin.institutions.name_pending': 'Name not given yet',
    'admin.institutions.rdb': 'RDB {code}',
    'admin.institutions.drawer_label': '{name}, institution',
    'admin.institutions.review': 'Review application',
    'admin.institutions.open_application': 'Open application',
    'admin.institutions.open_user': 'User account →',
    'admin.institutions.open_investor': 'Investor 360 →',
    'admin.institutions.overview': 'Overview',
    'admin.institutions.fact.commitment': 'Monthly commitment',
    'admin.institutions.fact.invested': 'Invested',
    'admin.institutions.fact.wallet': 'Wallet',
    'admin.institutions.fact.committed': 'Committed, not issued',
    'admin.institutions.fact.holdings': 'Commercial papers held',
    'admin.institutions.fact.cap': 'Cap per raise',
    'admin.institutions.fact.submitted': 'Submitted',
    'admin.institutions.fact.approved': 'Approved',
    'admin.institutions.cap_value': '{percent}% of a raise',
    'admin.institutions.not_yet': 'Not yet',
    'admin.institutions.approved_by': '{date} by {name}',
    'admin.institutions.auto_deploy': 'Auto-Deploy',
    'admin.institutions.auto_deploy_on': 'Auto-Deploy is on',
    'admin.institutions.auto_deploy_paused': 'Auto-Deploy is switched off',
    'admin.institutions.auto_deploy_off': 'Auto-Deploy is not set up yet',
    'admin.institutions.auto_deploy_body':
        "The institution committed {amount} a month at KYB. Auto-Deploy places its main-wallet money by Rozine's published rules, the same for every investor.",
    'admin.institutions.auto_deploy_settings':
        'Budget {budget} a month · {style} · {reinvest} · Excluded: {excluded}',
    'admin.institutions.auto_deploy_reinvest_on': 'reinvests payouts',
    'admin.institutions.auto_deploy_reinvest_off':
        'keeps payouts in the wallet',
    'admin.institutions.raises': 'Share of each raise',
    'admin.institutions.raises_empty':
        'No commitments or holdings in any raise yet.',
    'admin.institutions.share_of_cap': '{share}% of the raise · cap {cap}%',
    'admin.institutions.raise_amounts': '{amount} of {total}',
    'admin.institutions.investments': 'Investments',
    'admin.institutions.holdings_empty': 'No issued holdings yet.',
    'admin.institutions.holding': {
        one: '{amount} · {count} × minimum amount',
        other: '{amount} · {count} × minimum amount',
    },
    'admin.institutions.company': 'Company and account',
    'admin.institutions.company_empty':
        'The applicant has not given the company details yet.',
    'admin.institutions.fact.tin': 'TIN',
    'admin.institutions.fact.sector': 'Sector',
    'admin.institutions.fact.incorporated': 'Incorporated',
    'admin.institutions.fact.address': 'Registered address',
    'admin.institutions.fact.phone': 'Phone',
    'admin.institutions.fact.bank': 'Bank account',
    'admin.institutions.people': 'Directors and owners',
    'admin.institutions.director': 'Director',
    'admin.institutions.owner': 'Owner · {percent}%',
    'admin.institutions.pep': 'Politically exposed',
    'admin.institutions.people_empty': 'No people listed yet.',
    'admin.institutions.representative': 'Representative',
    'admin.institutions.fact.name': 'Name',
    'admin.institutions.fact.email': 'Email',
    'admin.institutions.fact.title': 'Title',
    'admin.institutions.fact.kyc': 'Personal KYC',
    'admin.institutions.fact.two_factor': 'Two-factor sign-in',
    'admin.institutions.kyc.approved': 'Approved',
    'admin.institutions.kyc.submitted': 'In review',
    'admin.institutions.kyc.rejected': 'Sent back',
    'admin.institutions.kyc.draft': 'In progress',
    'admin.institutions.kyc.none': 'Not started',
    'admin.institutions.documents': 'Documents',
    'admin.institutions.documents_empty': 'No documents uploaded yet.',
    'admin.institutions.history': 'History',
    'admin.institutions.saves': {
        one: '· {count} save',
        other: '· {count} saves',
    },
    'admin.institutions.then_saves': {
        one: '· then {count} save by the applicant',
        other: '· then {count} saves by the applicant',
    },
    'admin.institutions.history_empty': 'No history yet.',
    'admin.users.select.kyc': 'Filter by KYC',
    'admin.users.select.sort': 'Sort users',
    'admin.users.kyc_filter.any': 'KYC: Any',
    'admin.users.kyc_filter.verified': 'KYC: Verified',
    'admin.users.kyc_filter.in_review': 'KYC: In review',
    'admin.users.kyc_filter.in_progress': 'KYC: In progress',
    'admin.users.kyc_filter.rejected': 'KYC: Sent back',
    'admin.users.kyc_filter.not_started': 'KYC: Not started',
    'admin.users.sort.newest': 'Sort: Newest first',
    'admin.users.sort.oldest': 'Sort: Oldest first',
    'admin.users.sort.name': 'Sort: Name (A–Z)',
    'admin.users.showing': 'Showing {shown} of {total} users',
    'admin.users.count': '{count} users',
    'admin.users.table': 'Users',
    'admin.users.empty': 'No users match these filters',
    'admin.users.col.user': 'User',
    'admin.users.col.roles': 'Roles',
    'admin.users.col.kyc': 'KYC',
    'admin.users.col.signed_up': 'Signed up',
    'admin.users.col.last_seen': 'Last seen',
    'admin.users.role.investor': 'Investor',
    'admin.users.role.business': 'Business',
    'admin.users.role.auditor': 'Auditor',
    'admin.users.role.staff': 'Staff',
    'admin.users.role_with_status': '{role} · {status}',
    'admin.users.membership.pending': 'Pending',
    'admin.users.membership.active': 'Active',
    'admin.users.membership.suspended': 'Suspended',
    'admin.users.membership.revoked': 'Revoked',
    'admin.users.staff_roles': 'Staff: {roles}',
    'admin.users.institution_applying': 'Institution (applying)',
    'admin.users.invests_for': 'Investor for {name}',
    'admin.users.requested': '{role} requested',
    'admin.users.no_role': 'No role yet',
    'admin.users.kyc.verified': 'Verified',
    'admin.users.kyc.in_review': 'In review',
    'admin.users.kyc.in_progress': 'In progress',
    'admin.users.kyc.rejected': 'Sent back',
    'admin.users.kyc.not_started': 'Not started',
    'admin.users.badge.restricted': 'Restricted',
    'admin.users.email_unverified': 'Email not verified',
    'admin.users.email_verified_on': 'Verified {date}',
    'admin.users.never': 'Never',
    'admin.users.drawer_label': '{name}, user account',
    'admin.users.roles_title': 'Roles',
    'admin.users.since': 'Since {date}',
    'admin.users.staff_disabled': 'This staff account is disabled.',
    'admin.users.account_title': 'Account',
    'admin.users.fact.kyc': 'KYC',
    'admin.users.fact.signed_up': 'Signed up',
    'admin.users.fact.last_seen': 'Last seen',
    'admin.users.fact.email': 'Email',
    'admin.users.fact.two_factor': 'Two-factor sign-in',
    'admin.users.fact.passkeys': 'Passkeys',
    'admin.users.fact.kyc_submitted': 'KYC submitted',
    'admin.users.fact.user_id': 'User ID',
    'admin.users.on': 'On',
    'admin.users.off': 'Off',
    'admin.users.requests_title': 'Access requested',
    'admin.users.open_title': 'Open in',
    'admin.users.open.investor': 'Investor directory →',
    'admin.users.open.business': 'Business directory →',
    'admin.users.open.auditor': 'Auditor Network →',
    'admin.users.open.staff': 'Staff & Roles →',
    'admin.users.open.access_requests': 'Access requests →',
    'admin.users.history_title': 'Identity history',
    'admin.users.actor_system': 'System',
    'admin.users.action.investor.self_grant': 'Took the Investor role',
    'admin.users.action.membership.mandate_grant': 'Granted a role',
    'admin.users.action.membership.change': 'Changed a role’s status',
    'admin.users.action.role.select': 'Switched app',
    'admin.users.action.staff.configure': 'Staff access changed',
    'admin.users.action.staff.superadmin.request':
        'Super-admin access requested',
    'admin.users.action.staff.person.record': 'Staff identity recorded',
    'admin.users.action.operator.configure': 'Operator access configured',
    'admin.users.action.organization.resolve': 'Organisation verified',
    'admin.users.action.signed_up': 'Signed up',
    'admin.nav.access_requests': 'Access requests',
    'admin.section.access_requests.title': 'Access requests',
    'admin.section.access_requests.subtitle':
        'Business and Auditor access asked for from the launcher',
    'admin.section.access_requests.search': 'Search…',
    'admin.access_requests.title': 'Access requests',
    'admin.access_requests.caption':
        'People who asked for Business or Auditor access, newest first. Grant the role with Onboard business or in the Auditor Network.',
    'admin.access_requests.table': 'Access requests',
    'admin.access_requests.empty_title': 'No open access requests',
    'admin.access_requests.empty_body':
        'Requests sent from the launcher appear here until the person holds the role or staff decline it.',
    'admin.access_requests.col.person': 'Person',
    'admin.access_requests.col.role': 'Access',
    'admin.access_requests.col.details': 'Details',
    'admin.access_requests.col.sent': 'Sent',
    'admin.access_requests.col.action': 'Grant or decline',
    'admin.access_requests.col.outcome': 'Membership',
    'admin.access_requests.handled_title': 'Handled',
    'admin.access_requests.handled_caption':
        'Requests whose person now holds a membership of that role, with its status, and requests staff declined, with the reason.',
    'admin.access_requests.handled_table': 'Handled access requests',
    'admin.access_requests.outcome.pending': 'Pending',
    'admin.access_requests.outcome.active': 'Active',
    'admin.access_requests.outcome.suspended': 'Suspended',
    'admin.access_requests.outcome.revoked': 'Revoked',
    'admin.access_requests.outcome.declined': 'Declined',
    'admin.access_requests.declined_at': 'Declined {time} CAT',
    'admin.access_requests.declined_reason': 'Reason: {reason} ({name})',
    'admin.access_requests.decline.start': 'Decline',
    'admin.access_requests.decline.title': 'Decline {name}’s request',
    'admin.access_requests.decline.body':
        'Tell them why. They get this reason in the app and by e-mail, and can correct their details and apply again from their dashboard.',
    'admin.access_requests.decline.confirm': 'Decline the request',
    'admin.access_requests.decline.placeholder':
        'For example: the RDB code does not match a registered company.',
    'admin.access_requests.reference.business': 'RDB code {reference}',
    'admin.access_requests.reference.auditor': 'ICPAR licence {reference}',
    'admin.access_requests.grant.business': 'Onboard this business →',
    'admin.access_requests.grant.auditor': 'Grant Auditor access',
    'admin.access_requests.identity.verified': 'Identity verified',
    'admin.access_requests.identity.unverified': 'Identity not verified',
    'admin.access_requests.time': '{time} CAT',
    'admin.access_requests.handled_at': 'Role last updated {time} CAT',
    'admin.access_requests.handled_empty_title': 'Nothing handled yet',
    'admin.access_requests.handled_empty_body':
        'Once the person holds the role they asked for, or staff decline the request, it moves here with that membership’s status or the reason.',
    'admin.nav.reports': 'Reports',
    'admin.section.reconciliation.title': 'Reconciliation',
    'admin.section.reconciliation.subtitle':
        'Each account’s ledger, statement and difference side by side, and every break until it is explained. Read-only.',
    'admin.section.reconciliation.search': 'Search by account or reference…',
    'admin.section.coverage.title': 'Partner coverage',
    'admin.section.coverage.subtitle':
        'Audit Partners and open audits in every district, and whether the district is covered. Read-only.',
    'admin.section.coverage.search': 'Search by district or province…',
    'admin.section.reports.title': 'Audit Reports',
    'admin.section.reports.subtitle':
        'Business performance reports published to investors',
    'admin.section.reports.search': 'Search…',
    'admin.reconciliation.day_close.label': 'Day close',
    'admin.reconciliation.day_close.title': 'Day close · {date}',
    'admin.reconciliation.day_close.state.reconciled': 'Reconciled',
    'admin.reconciliation.day_close.state.open_break': 'Open break',
    'admin.reconciliation.day_close.state.not_reconciled': 'Not yet reconciled',
    'admin.reconciliation.day_close.body.reconciled':
        'Every account reconciled; the day closed at {time}.',
    'admin.reconciliation.day_close.body.open_break':
        'The day cannot close while a break is unexplained. Each break stays below, aged, until it is explained.',
    'admin.reconciliation.day_close.body.not_reconciled':
        'The core has not reconciled this day yet, so it cannot close.',
    'admin.reconciliation.accounts.title': 'Balances',
    'admin.reconciliation.accounts.caption':
        'Ledger, statement and difference for each account, as the core states them.',
    'admin.reconciliation.accounts.table': 'Account balances',
    'admin.reconciliation.accounts.empty_title': 'No accounts reported',
    'admin.reconciliation.accounts.empty_body':
        'An account appears here once the core reconciles it.',
    'admin.reconciliation.col.account': 'Account',
    'admin.reconciliation.col.ledger': 'Ledger',
    'admin.reconciliation.col.statement': 'Statement',
    'admin.reconciliation.col.difference': 'Difference',
    'admin.reconciliation.col.feed': 'Statement feed',
    'admin.reconciliation.col.reference': 'Reference',
    'admin.reconciliation.col.break': 'Break',
    'admin.reconciliation.col.gap': 'Gap',
    'admin.reconciliation.col.owner': 'Age · owner',
    'admin.reconciliation.col.record': 'Record',
    'admin.reconciliation.as_of': 'As of {time}',
    'admin.reconciliation.no_statement': 'No statement',
    'admin.reconciliation.feed.available': 'Receiving',
    'admin.reconciliation.feed.unavailable': 'Unavailable',
    'admin.reconciliation.feed.since': 'Since {time}',
    'admin.reconciliation.breaks.title': 'Open breaks',
    'admin.reconciliation.breaks.caption':
        'Each break stays here, aged, until it is explained. Handle it here or on Risk Center, under Variance: assign an owner, escalate, or resolve it with a written resolution.',
    'admin.reconciliation.breaks.table': 'Open breaks',
    'admin.reconciliation.breaks.empty_title': 'No open breaks',
    'admin.reconciliation.breaks.empty_body':
        'A break appears here when a statement and the ledger disagree.',
    'admin.reconciliation.open_named': 'Open {reference}',
    'admin.reports.title': 'Packs',
    'admin.reports.caption':
        'Each pack for its period, and how final its figures are. Nothing here changes a figure.',
    'admin.reports.table': 'Report packs',
    'admin.reports.col.pack': 'Pack',
    'admin.reports.col.period': 'Period',
    'admin.reports.col.status': 'Status',
    'admin.reports.col.as_of': 'As of',
    'admin.reports.col.download': 'Download',
    'admin.reports.kind.regulator': 'Regulator',
    'admin.reports.kind.board': 'Board',
    'admin.reports.kind.export': 'Export',
    'admin.reports.status.complete': 'Complete',
    'admin.reports.status.incomplete': 'Period not closed',
    'admin.reports.status.moving': 'Figures moving',
    'admin.reports.period': '{start} – {end}',
    'admin.reports.snapshot': 'Snapshot',
    'admin.reports.pending': 'Pending:',
    'admin.reports.not_ready': 'When the period closes',
    'admin.reports.unavailable': 'Download not available',
    'admin.reports.download': 'Download',
    'admin.reports.download_snapshot': 'Download snapshot',
    'admin.reports.download_named': 'Download {label}',
    'admin.reports.empty_title': 'No packs yet',
    'admin.reports.empty_body': 'A pack appears here once its period starts.',
    'admin.coverage.title': 'Districts',
    'admin.coverage.caption':
        'A district is covered when at least one Audit Partner who accepts it can take an audit now: licence current, taking work, engagement terms accepted, fewer than 3 audits in progress and under their weekly limit.',
    'admin.coverage.table': 'District coverage',
    'admin.coverage.stats.districts': 'Districts',
    'admin.coverage.stats.uncovered': 'Uncovered',
    'admin.coverage.stats.audits_open': 'Audits open',
    'admin.coverage.col.district': 'District',
    'admin.coverage.col.partners': 'Ready partners',
    'admin.coverage.col.audits': 'Audits open',
    'admin.coverage.col.capacity': 'Coverage',
    'admin.coverage.col.open': 'Partners',
    'admin.coverage.capacity.covered': 'Covered',
    'admin.coverage.capacity.uncovered': 'Uncovered',
    'admin.coverage.open': 'View',
    'admin.coverage.open_named': 'Audit Partners in {district}',
    'admin.coverage.accepting': 'Accepted by {count}',
    'admin.coverage.detail.title': 'Audit Partners who accept {district}',
    'admin.coverage.detail.caption':
        'Everyone who lists this district, and whether an audit can be sent to them now.',
    'admin.coverage.detail.close': 'Close',
    'admin.coverage.detail.empty': 'No Audit Partner lists this district yet.',
    'admin.coverage.detail.unnamed': 'Unnamed partner',
    'admin.coverage.detail.open': 'Open',
    'admin.coverage.detail.open_named': 'Open {name}',
    'admin.coverage.status.ready': 'Can take an audit now',
    'admin.coverage.status.paused': 'Not taking work',
    'admin.coverage.status.terms': 'Hasn’t accepted the engagement terms',
    'admin.coverage.status.full': 'Has 3 audits in progress',
    'admin.coverage.status.weekly': 'Reached their weekly limit',
    'admin.coverage.status.standing': 'Licence or standing not current',
    'admin.servicing.title': 'Repaying commercial papers',
    'admin.nav.tasks': 'Tasks',
    'admin.section.tasks.title': 'Tasks',
    'admin.section.tasks.subtitle':
        'What is needed from you, from each role and from each person. A task goes away once it is handled on its own page.',
    'admin.section.tasks.search': 'Search tasks or people…',
    'admin.tasks.scope': 'Whose tasks',
    'admin.tasks.scope.me': 'Needed from me',
    'admin.tasks.scope.all': 'Everyone',
    'admin.tasks.by_role': 'By role',
    'admin.tasks.by_person': 'By person',
    'admin.tasks.visible':
        'This page shows and counts only the areas your role can open.',
    'admin.tasks.table': 'Tasks',
    'admin.tasks.col.task': 'Task',
    'admin.tasks.col.needed': 'Needed from',
    'admin.tasks.col.when': 'When',
    'admin.tasks.col.open': 'Action',
    'admin.tasks.policy': '{name}: {from} → {to}',
    'admin.tasks.more': '{count} more in this queue',
    'admin.tasks.assigned': 'Assigned to {name}',
    'admin.tasks.any_of': 'Any one of: {roles}',
    'admin.tasks.nobody': 'Nobody can do this yet',
    'admin.tasks.nobody_hint': 'Another person needs this role: {roles}',
    'admin.tasks.overdue': 'Overdue since {time}',
    'admin.tasks.due': 'Due {time}',
    'admin.tasks.since': 'Waiting since {time}',
    'admin.tasks.open': 'Open',
    'admin.tasks.open_named': 'Open: {task}',
    'admin.tasks.show_more': 'Show all tasks',
    'admin.tasks.empty_me_title': 'Nothing is waiting on you',
    'admin.tasks.empty_me_body':
        'New tasks appear here as soon as something needs your role.',
    'admin.tasks.empty_title': 'Nothing is waiting here',
    'admin.tasks.empty_body':
        'There is no open task for this choice right now.',
    'admin.tasks.see_all': 'See everyone’s tasks',
    'admin.tasks.kind.policy_change': 'Decide a policy change',
    'admin.tasks.kind.staff_access': 'Approve staff access',
    'admin.tasks.kind.application': 'Review a raise application',
    'admin.tasks.kind.identity': 'Check a person’s identity (KYC)',
    'admin.tasks.kind.business_application': 'Review a business (KYB)',
    'admin.tasks.kind.institution_application': 'Review an institution (KYB)',
    'admin.tasks.kind.auditor_application': 'Review an auditor’s application',
    'admin.tasks.kind.auditor_licence': 'Verify an auditor’s licence',
    'admin.tasks.kind.complaint_acknowledge': 'Acknowledge a complaint',
    'admin.tasks.kind.complaint_resolve': 'Resolve a complaint',
    'admin.tasks.kind.personal_data_export':
        'Answer a request for a copy of personal data',
    'admin.tasks.kind.personal_data_erasure':
        'Answer a request to delete personal data',
    'admin.tasks.kind.audit_partner': 'Find an Audit Partner for an audit',
    'admin.tasks.kind.audit_overdue': 'Chase an overdue audit',
    'admin.tasks.kind.audit_dispute': 'Rule on a disputed audit report',
    'admin.tasks.kind.exception_variance': 'Resolve a reconciliation variance',
    'admin.tasks.kind.exception_halt': 'Review an account hold',
    'admin.tasks.kind.exception_cart_release': 'Release a stuck cart',
    'admin.tasks.kind.exception_disbursement':
        'Sort out a funded raise not paid out',
    'admin.tasks.kind.exception_screening':
        'Clear or confirm a screening match',
    'admin.tasks.kind.legal_consent':
        'Publish the updated Terms and Privacy Notice',
    'admin.tasks.kind.legal_auditor_terms':
        'Publish the updated Audit Partner terms',
    'admin.nav.audits': 'Audit operations',
    'admin.section.audits.title': 'Audit operations',
    'admin.section.audits.subtitle':
        'Every audit in play, from dispatch to co-sign. Open one to act on it from its business page.',
    'admin.section.audits.search': 'Search…',
    'admin.audits.caption':
        'Late audits and audits no partner can take come first under Needs action. Every decision is taken on the business page.',
    'admin.audits.reports_link': 'Report tracker',
    'admin.audits.stats.needs_action': 'Needs action',
    'admin.audits.stats.flash': 'Open Flash Audits',
    'admin.audits.stats.dispatching': 'Waiting for a partner',
    'admin.audits.stats.cosign': 'Sealed, not yet published',
    'admin.audits.filter': 'Audit stage',
    'admin.audits.tab.needs_action': 'Needs action',
    'admin.audits.tab.flash': 'Flash 24h',
    'admin.audits.tab.dispatching': 'Dispatching',
    'admin.audits.tab.fieldwork': 'Fieldwork',
    'admin.audits.tab.cosign': 'Co-sign',
    'admin.audits.tab.sealed': 'Published',
    'admin.audits.tab.all': 'All',
    'admin.audits.table': 'Audits',
    'admin.audits.col.business': 'Business',
    'admin.audits.col.stage': 'Stage',
    'admin.audits.col.partner': 'Audit Partner',
    'admin.audits.col.clock': 'Clock',
    'admin.audits.col.action': 'Action',
    'admin.audits.stage.waiting': 'Waiting to be offered',
    'admin.audits.stage.offered': 'Offered',
    'admin.audits.stage.verified': 'Statements verified',
    'admin.audits.stage.needs_partner': 'No partner can take it',
    'admin.audits.accept_by': 'Must accept by {date}',
    'admin.audits.late': 'Late',
    'admin.audits.left': 'Work due in {time}',
    'admin.audits.overdue_by': 'Work {time} overdue',
    'admin.audits.statement_review': 'Statement review',
    'admin.audits.open': 'Open',
    'admin.audits.open_named': 'Open {business}',
    'admin.audits.empty_title': 'Nothing here',
    'admin.audits.empty_body': 'No audit is at this stage right now.',
    'admin.nav.arrears': 'Arrears',
    'admin.section.arrears.title': 'Arrears and defaults',
    'admin.section.arrears.subtitle':
        'Late commercial papers with the collection step now due, PAR30 against its 1.5% threshold, and PD.',
    'admin.section.arrears.search': 'Search business or commercial paper',
    'admin.servicing.arrears.title': 'Late commercial papers',
    'admin.servicing.arrears.table': 'Late commercial papers',
    'admin.servicing.arrears.caption':
        'Most days past due first. Late from the due date, escalation at day 7, legal demand at day 30, default at day 31 unless cured. Nothing here charges, escalates or defaults a commercial paper.',
    'admin.servicing.arrears.empty_title': 'No commercial paper is late',
    'admin.servicing.arrears.empty_body':
        'Commercial papers appear here from the first day an instalment is past due.',
    'admin.servicing.arrears.stats.late': 'Commercial papers past due',
    'admin.servicing.arrears.stats.pd': 'PD: not calibrated',
    'admin.servicing.arrears.stats.partial': 'At least {count}',
    'admin.servicing.arrears.stats.unread': {
        one: '{count} commercial paper can’t be read, so this is a partial count',
        other: '{count} commercial papers can’t be read, so this is a partial count',
    },
    'admin.servicing.table': 'Repaying commercial papers',
    'admin.servicing.caption':
        'Latest first by days past due. Figures are read from servicing; nothing here collects, charges or escalates.',
    'admin.servicing.caption_incomplete':
        'Some commercial papers could not be read, so the portfolio figures are unavailable rather than shown as zero.',
    'admin.servicing.mode.simulation': 'Simulated on staging',
    'admin.servicing.mode.unavailable': 'Servicing not connected',
    'admin.servicing.unavailable': 'Unavailable',
    'admin.servicing.untitled': 'Commercial paper {id}',
    'admin.servicing.reason.outside_simulation_coverage':
        'Outside the staging simulation',
    'admin.servicing.reason.servicing_unavailable':
        'Servicing could not be read',
    'admin.servicing.state.current': 'Current',
    'admin.servicing.state.due_today': 'Due today',
    'admin.servicing.state.overdue': 'Overdue',
    'admin.servicing.state.repaid': 'Repaid',
    'admin.servicing.state.unavailable': 'Unavailable',
    'admin.servicing.stage.late': 'Late',
    'admin.servicing.stage.escalation': 'Escalation due',
    'admin.servicing.stage.legal_demand': 'Legal demand due',
    'admin.servicing.stage.default': 'Default',
    'admin.servicing.paid_of': '{made} of {total} paid',
    'admin.servicing.open': 'Business',
    'admin.servicing.open_named': 'Open the business for {title}',
    'admin.servicing.col.note': 'Commercial paper',
    'admin.servicing.col.state': 'State',
    'admin.servicing.col.dpd': 'DPD',
    'admin.servicing.col.next': 'Next instalment',
    'admin.servicing.col.outstanding': 'Principal owed',
    'admin.servicing.col.payments': 'Payments',
    'admin.servicing.col.stage': 'Policy stage',
    'admin.servicing.col.open': 'Open',
    'admin.servicing.stats.notes': 'Issued commercial papers',
    'admin.servicing.stats.par30': 'PAR30',
    'admin.servicing.stats.outstanding': 'Principal outstanding',
    'admin.servicing.stats.at_risk': 'More than 30 days late',
    'admin.servicing.par30.threshold':
        'Alert at {threshold}% · target below {target}%',
    'admin.servicing.par30.none_owed': 'Nothing owed',
    'admin.servicing.par30.exceeded':
        'PAR30 has reached the {threshold}% internal alert. Every console user is e-mailed once a day until it falls below. The sandbox target is below {target}%.',
    'admin.servicing.empty_title': 'No commercial papers are repaying',
    'admin.servicing.empty_body':
        'Commercial papers appear here once a raise is disbursed and repayments begin.',
    'admin.servicing.footnote':
        'PD is not calibrated yet. Late charges, collection actions and automatic collection are not available.',
    'admin.servicing.stats.readable': {
        one: '{count} readable',
        other: '{count} readable',
    },
    'admin.coverage.empty_title': 'No districts reported',
    'admin.coverage.empty_body':
        'Districts appear here once the core tracks Audit Partner coverage.',
    'admin.nav.complaints': 'Complaints',
    'admin.section.complaints.title': 'Complaints',
    'admin.section.complaints.subtitle':
        'Every complaint with its reference, its 4-hour acknowledgement and 48-hour resolution clocks, and its conversation.',
    'admin.section.complaints.search': 'Search by reference or customer…',
    'admin.kyc.complaints_link': 'Complaints',
    'admin.health.status.critical': 'Critical',
    'admin.health.status.watch': 'Watch',
    'admin.health.status.healthy': 'Healthy',
    'admin.health.status.untracked': 'Not tracked',
    'admin.health.overall.critical': 'Attention required',
    'admin.health.overall.watch': 'Operating with warnings',
    'admin.health.overall.healthy': 'All systems healthy',
    'admin.health.overall.critical.sub':
        '{critical} critical, {watch} watch signals',
    'admin.health.overall.watch.sub': {
        one: '{count} signal needs a look',
        other: '{count} signals need a look',
    },
    'admin.health.overall.healthy.sub':
        'Every tracked signal is within tolerance',
    'admin.health.not_tracked': 'Not tracked yet',
    'admin.health.ledger.label': 'Ledger integrity',
    'admin.health.ledger.value.healthy': 'Balanced',
    'admin.health.ledger.value.critical': 'Out of balance',
    'admin.health.ledger.value.watch': {
        one: '{count} open break',
        other: '{count} open breaks',
    },
    'admin.health.ledger.detail': {
        one: '{count} provider account reconciled',
        other: '{count} provider accounts reconciled',
    },
    'admin.health.ledger.rec.healthy':
        'All movements reconcile. No manual correction needed.',
    'admin.health.ledger.rec.watch':
        'A provider outcome the ledger could not follow is open. Review it in Reconciliation.',
    'admin.health.ledger.rec.critical':
        'A clearing account no longer matches the provider. Review it in Reconciliation.',
    'admin.health.ledger.action': 'Open Reconciliation',
    'admin.health.capital.label': 'Capital in flight',
    'admin.health.capital.detail': {
        one: '{count} raise filling or awaiting disbursement',
        other: '{count} raises filling or awaiting disbursement',
    },
    'admin.health.capital.rec':
        'Liquidity is flowing. Ensure disbursement queue stays clear.',
    'admin.health.queue.label': 'Underwriting queue',
    'admin.health.queue.detail': 'applications awaiting review',
    'admin.health.queue.rec.watch':
        'A backlog is building. Assign an underwriter.',
    'admin.health.queue.rec.healthy': 'Queue is clear.',
    'admin.health.queue.rec.within':
        'Within tolerance. No backlog is building.',
    'admin.health.queue.action': 'Open the queue',
    'admin.health.events.label': 'Event throughput',
    'admin.health.events.value': '{count}/h',
    'admin.health.events.detail': {
        one: '{count} event total',
        other: '{count} events total',
    },
    'admin.health.events.rec.healthy':
        'Actions are being recorded and propagated.',
    'admin.health.events.rec.watch':
        'No events in the last hour. Act in the apps to generate activity.',
    'admin.health.default_rate.label': 'Default rate',
    'admin.health.default_rate.detail': 'Starts when repayments are serviced',
    'admin.health.arrears.label': 'Arrears ratio',
    'admin.health.arrears.detail': 'Starts when repayments are serviced',
    'admin.health.outstanding.label': 'Outstanding repayments',
    'admin.health.outstanding.detail': 'Starts when repayments are serviced',
    'admin.health.treasury.label': 'Treasury position',
    'admin.health.treasury.detail': 'No treasury balance is recorded yet',
    'admin.health.frozen.label': 'Frozen accounts',
    'admin.health.frozen.detail': 'accounts with access paused',
    'admin.health.frozen.rec.healthy': {
        one: 'No operator accounts are currently restricted.',
        other: 'No operator accounts are currently restricted.',
    },
    'admin.health.frozen.rec.watch': {
        one: '{count} operator account is frozen. Review it in Staff & Roles.',
        other: '{count} operator accounts are frozen. Review them in Staff & Roles.',
    },
    'admin.health.frozen.action': 'Open Staff & Roles',
    'admin.complaints.title': 'Complaints',
    'admin.complaints.caption':
        'Acknowledge within 4 hours and resolve within 48, or tell the customer why and when. Escalate to the Compliance Officer, then the board (BRS CMP-R03).',
    'admin.complaints.table': 'Complaints',
    'admin.complaints.stats.unresolved': 'Unresolved',
    'admin.complaints.stats.awaiting': 'Awaiting acknowledgement',
    'admin.complaints.stats.late': 'Past a clock',
    'admin.complaints.col.reference': 'Reference',
    'admin.complaints.col.status': 'Status',
    'admin.complaints.col.clock': 'Next clock',
    'admin.complaints.col.open': 'Conversation',
    'admin.complaints.status.awaiting': 'Awaiting',
    'admin.complaints.status.acknowledged': 'Acknowledged',
    'admin.complaints.status.answered': 'Answered',
    'admin.complaints.status.resolved': 'Resolved',
    'admin.complaints.late.acknowledge': 'Not acknowledged within 4 hours',
    'admin.complaints.late.resolve': 'Not resolved within 48 hours',
    'admin.complaints.role.investor': 'Investor',
    'admin.complaints.role.business': 'Business',
    'admin.complaints.acknowledge_by': 'Acknowledge by {time}',
    'admin.complaints.resolve_by': 'Resolve by {time}',
    'admin.complaints.done': 'Closed',
    'admin.complaints.open': 'Open',
    'admin.complaints.open_named': 'Open complaint {reference}',
    'admin.complaints.empty_title': 'No complaints',
    'admin.complaints.empty_body':
        'A complaint appears here as soon as a customer sends one in the app.',
    'admin.complaints.drawer': 'Complaint {reference}',
    'admin.complaints.from.customer': 'Customer · {time}',
    'admin.complaints.from.staff': 'Rozine · {time}',
    'admin.complaints.from.resolution': 'Resolution · {time}',
    'admin.complaints.answer.label': 'Your answer',
    'admin.complaints.answer.placeholder': 'Write to the customer…',
    'admin.complaints.answer.resolves': 'This answer resolves the complaint',
    'admin.complaints.answer.send': 'Send answer',
    'admin.complaints.answer.hint':
        'The customer reads this in the app and gets a notice. A resolution closes the complaint.',
    'admin.complaints.level.compliance_officer': 'Compliance Officer',
    'admin.complaints.level.board': 'Board',
    'admin.complaints.escalated_to': 'Escalated to {level}',
    'admin.complaints.acknowledge.send': 'Acknowledge',
    'admin.complaints.acknowledge.hint':
        'Tells the customer it was received and stops the 4-hour clock.',
    'admin.complaints.acknowledged_at': 'Acknowledged {time}',
    'admin.complaints.escalate.title': 'Escalate',
    'admin.complaints.escalate.level': 'Escalate to',
    'admin.complaints.escalate.reason': 'Why',
    'admin.complaints.escalate.placeholder':
        'What needs their decision, and why now',
    'admin.complaints.escalate.send': 'Send escalation',
    'admin.complaints.escalate.hint':
        'Recorded with your name. Complaint handlers are e-mailed.',
    'admin.complaints.escalations': 'Escalations',
    'admin.complaints.escalation': '{actor} escalated to {level} · {time}',
    'admin.complaints.closed':
        'This complaint is resolved. Nothing more can be added.',
    'auditor.academy.title': 'Auditor Academy',
    'auditor.academy.intro':
        'Short lessons on verification, sealed reports and your pay on Rozine under the current rules. Your progress is saved on this device only.',
    'auditor.academy.summary_start': 'Learn how verification works on Rozine',
    'auditor.academy.resume': 'Resume: {lesson}',
    'auditor.academy.review': 'Review the Academy',
    'auditor.academy.browse': 'Browse all lessons',
    'auditor.academy.group.role': 'Your role',
    'auditor.academy.group.assignments': 'How work reaches you',
    'auditor.academy.group.verification': 'Verifying a business',
    'auditor.academy.group.monthly': 'Every month',
    'auditor.academy.group.visits': 'Flash Audits and arrears visits',
    'auditor.academy.group.pay': 'How you are paid',
    'auditor.academy.lesson.role.title': 'Who you are',
    'auditor.academy.lesson.role.sub': 'The licensed, independent check',
    'auditor.academy.lesson.role.topic1.title': 'An independent CPA',
    'auditor.academy.lesson.role.topic1.body':
        'You are an Audit Partner: an independent, ICPAR-licensed Certified Public Accountant under contract with Rozine. You check in person what statements alone cannot prove, before a business raises and every month while its commercial paper is outstanding.',
    'auditor.academy.lesson.role.topic1.q':
        'Who can verify businesses on Rozine?',
    'auditor.academy.lesson.role.topic1.option1':
        'Only licensed, independent CPAs',
    'auditor.academy.lesson.role.topic1.option2': 'Any member of Rozine staff',
    'auditor.academy.lesson.role.topic1.option3':
        'The business’s own accountant',
    'auditor.academy.lesson.role.topic2.title': 'Your licence',
    'auditor.academy.lesson.role.topic2.body':
        'Your ICPAR licence is checked when you are accredited and again before every assignment. A lapsed licence blocks new assignments the same day.',
    'auditor.academy.lesson.role.topic2.q':
        'Your licence lapses today. What happens?',
    'auditor.academy.lesson.role.topic2.option1':
        'You keep a grace period of a month',
    'auditor.academy.lesson.role.topic2.option2':
        'You get no new assignments from today',
    'auditor.academy.lesson.role.topic2.option3':
        'Nothing until your next audit ends',
    'auditor.academy.lesson.independence.title': 'Independence',
    'auditor.academy.lesson.independence.sub': 'Conflicts and what you know',
    'auditor.academy.lesson.independence.topic1.title':
        'Declare every conflict',
    'auditor.academy.lesson.independence.topic1.body':
        'You declare any conflict of interest. You are never assigned to a business that you or your firm has a relationship with.',
    'auditor.academy.lesson.independence.topic1.q':
        'Your firm keeps a business’s books. Can you verify it?',
    'auditor.academy.lesson.independence.topic1.option1':
        'Yes, if you mention it in the report',
    'auditor.academy.lesson.independence.topic1.option2':
        'Only for a Flash Audit',
    'auditor.academy.lesson.independence.topic1.option3':
        'No, you cannot be assigned to it',
    'auditor.academy.lesson.independence.topic2.title':
        'Never trade on what you know',
    'auditor.academy.lesson.independence.topic2.body':
        'A report, rating or arrears is not public until Rozine publishes it. Buying a commercial paper you verify between sealing its report and publication opens a surveillance case.',
    'auditor.academy.lesson.independence.topic2.q':
        'You sealed a strong report today and it publishes tomorrow. Can you buy the commercial paper today?',
    'auditor.academy.lesson.independence.topic2.option1':
        'No, it opens a surveillance case',
    'auditor.academy.lesson.independence.topic2.option2':
        'Yes, the report is already sealed',
    'auditor.academy.lesson.independence.topic2.option3':
        'Yes, if the amount is small',
    'auditor.academy.lesson.dispatch.title': 'Assignments',
    'auditor.academy.lesson.dispatch.sub':
        'An eligible CPA in the business’s district',
    'auditor.academy.lesson.dispatch.topic1.title': 'Your districts',
    'auditor.academy.lesson.dispatch.topic1.body':
        'Work goes to an eligible CPA who accepts the business’s district, up to their weekly limit. Eligible means a current licence, no declared conflict and rotation allowing it. You choose your districts under Availability & coverage.',
    'auditor.academy.lesson.dispatch.topic1.q':
        'A business is in a district you don’t accept. What happens?',
    'auditor.academy.lesson.dispatch.topic1.option1':
        'It is offered to you if no one else is free',
    'auditor.academy.lesson.dispatch.topic1.option2':
        'You are never offered it',
    'auditor.academy.lesson.dispatch.topic1.option3':
        'You can claim it from the list',
    'auditor.academy.lesson.dispatch.topic2.title': 'Rotation',
    'auditor.academy.lesson.dispatch.topic2.body':
        'CPAs rotate across businesses, so no single CPA verifies the same business indefinitely. Rozine sets how many months in a row one CPA may verify a business.',
    'auditor.academy.lesson.dispatch.topic2.q': 'Why do CPAs rotate?',
    'auditor.academy.lesson.dispatch.topic2.option1': 'To share pay out evenly',
    'auditor.academy.lesson.dispatch.topic2.option2':
        'Because licences expire every month',
    'auditor.academy.lesson.dispatch.topic2.option3':
        'So no CPA verifies the same business indefinitely',
    'auditor.academy.lesson.baseline.title': 'The baseline report',
    'auditor.academy.lesson.baseline.sub':
        'No commercial paper lists without it',
    'auditor.academy.lesson.baseline.topic1.title': 'Before any listing',
    'auditor.academy.lesson.baseline.topic1.body':
        'No commercial paper lists until you have visited the business and sealed a baseline report. You perform ISRS 4400 agreed-upon procedures on site, and the sealed report is published on the listing.',
    'auditor.academy.lesson.baseline.topic1.q':
        'Can a raise open before its baseline report is sealed?',
    'auditor.academy.lesson.baseline.topic1.option1': 'No, never',
    'auditor.academy.lesson.baseline.topic1.option2':
        'Yes, with a warning to investors',
    'auditor.academy.lesson.baseline.topic1.option3': 'Yes, for small raises',
    'auditor.academy.lesson.baseline.topic2.title': 'Evidence rules',
    'auditor.academy.lesson.baseline.topic2.body':
        'Photos come only from the in-app camera with live location. Gallery uploads are blocked.',
    'auditor.academy.lesson.baseline.topic2.q':
        'You took a photo with your phone’s own camera yesterday. Can you upload it?',
    'auditor.academy.lesson.baseline.topic2.option1': 'Yes, from your gallery',
    'auditor.academy.lesson.baseline.topic2.option2':
        'No, only live in-app photos count',
    'auditor.academy.lesson.baseline.topic2.option3': 'Yes, if you add a note',
    'auditor.academy.lesson.differences.title': 'Differences and the seal',
    'auditor.academy.lesson.differences.sub':
        'What blocks a seal and what it binds',
    'auditor.academy.lesson.differences.topic1.title':
        'Explain every difference',
    'auditor.academy.lesson.differences.topic1.body':
        'Any unexplained difference between the business’s records and what you find on site blocks the seal. Explain each difference in the report, or the report cannot be sealed.',
    'auditor.academy.lesson.differences.topic1.q':
        'You count less stock than the records show and cannot explain why. Can you seal?',
    'auditor.academy.lesson.differences.topic1.option1':
        'Yes, if the gap is small',
    'auditor.academy.lesson.differences.topic1.option2': 'Yes, with a comment',
    'auditor.academy.lesson.differences.topic1.option3':
        'No, the seal is blocked',
    'auditor.academy.lesson.differences.topic2.title': 'What the seal binds',
    'auditor.academy.lesson.differences.topic2.body':
        'A sealed report is locked with a SHA-256 seal that binds your identity, your licence, the report’s contents and the time. Once sealed, nothing in it can change.',
    'auditor.academy.lesson.differences.topic2.q': 'What does the seal bind?',
    'auditor.academy.lesson.differences.topic2.option1':
        'Your identity, licence, the contents and the time',
    'auditor.academy.lesson.differences.topic2.option2':
        'Only the business’s name',
    'auditor.academy.lesson.differences.topic2.option3':
        'The investors who hold the commercial paper',
    'auditor.academy.lesson.numbers.title': 'The numbers behind an offer',
    'auditor.academy.lesson.numbers.sub': 'What your checks confirm',
    'auditor.academy.lesson.numbers.topic1.title': 'CFADS',
    'auditor.academy.lesson.numbers.topic1.body':
        'Cash flow available for debt service is verified monthly cash in, minus operating costs, owner drawings and existing debt payments. RWF 4,200,000 after operating costs, less 600,000 of drawings and a 400,000 loan payment, gives 3,200,000.',
    'auditor.academy.lesson.numbers.topic1.q':
        'Cash in after operating costs is RWF 5,000,000, drawings 1,000,000 and an existing loan payment 500,000. What is CFADS?',
    'auditor.academy.lesson.numbers.topic1.option1': 'RWF 3,500,000',
    'auditor.academy.lesson.numbers.topic1.option2': 'RWF 4,000,000',
    'auditor.academy.lesson.numbers.topic1.option3': 'RWF 5,500,000',
    'auditor.academy.lesson.numbers.topic2.title': 'Coverage and the offer',
    'auditor.academy.lesson.numbers.topic2.body':
        'Coverage is CFADS divided by the proposed instalment. The offer is the lowest of the request, the amount at 1.50 coverage, 35% of verified annual revenue and RWF 100,000,000. Your on-site checks confirm the records these numbers are built on.',
    'auditor.academy.lesson.numbers.topic2.q':
        'At what coverage does Rozine size an offer?',
    'auditor.academy.lesson.numbers.topic2.option1': '1.00',
    'auditor.academy.lesson.numbers.topic2.option2': '1.50',
    'auditor.academy.lesson.numbers.topic2.option3': '1.25',
    'auditor.academy.lesson.cycle.title': 'The monthly cycle',
    'auditor.academy.lesson.cycle.sub': 'The current calendar window',
    'auditor.academy.lesson.cycle.topic1.title': 'By the 7th, in Kigali time',
    'auditor.academy.lesson.cycle.topic1.body':
        'In the current app, seal each audited month’s report by the end of the 7th of the following month (Kigali time). Use the due date shown on the report; it does not move with a commercial paper’s payment day.',
    'auditor.academy.lesson.cycle.topic1.q':
        'In the current app, September’s monthly audit must be sealed by which date?',
    'auditor.academy.lesson.cycle.topic1.option1': '7 October',
    'auditor.academy.lesson.cycle.topic1.option2': '15 October',
    'auditor.academy.lesson.cycle.topic1.option3': '18 October',
    'auditor.academy.lesson.cycle.topic2.title': 'When an audit is late',
    'auditor.academy.lesson.cycle.topic2.body':
        'The current app marks an unsealed monthly audit overdue after that window closes and uses the same deadline for your on-time record. A missing report does not by itself make the commercial paper default.',
    'auditor.academy.lesson.cycle.topic2.q':
        'The monthly seal deadline passes before you seal. What changes?',
    'auditor.academy.lesson.cycle.topic2.option1':
        'The commercial paper automatically defaults',
    'auditor.academy.lesson.cycle.topic2.option2':
        'The audit is overdue and a later seal counts as late',
    'auditor.academy.lesson.cycle.topic2.option3':
        'The deadline follows payment day instead',
    'auditor.academy.lesson.disputes.title': 'Approvals and disputes',
    'auditor.academy.lesson.disputes.sub': 'What happens after you seal',
    'auditor.academy.lesson.disputes.topic1.title': '24 hours to respond',
    'auditor.academy.lesson.disputes.topic1.body':
        'After you seal, the business representative has 24 hours to approve or dispute your report.',
    'auditor.academy.lesson.disputes.topic1.q':
        'How long does the business have to dispute a sealed report?',
    'auditor.academy.lesson.disputes.topic1.option1': 'Until payment day',
    'auditor.academy.lesson.disputes.topic1.option2': 'Seven days',
    'auditor.academy.lesson.disputes.topic1.option3': '24 hours',
    'auditor.academy.lesson.disputes.topic2.title': 'Desk review',
    'auditor.academy.lesson.disputes.topic2.body':
        'A dispute sends the report to desk review by the Head of Finance & Auditor Network. While it is disputed the commercial paper cannot be traded, and the decision and its reason are published with the report.',
    'auditor.academy.lesson.disputes.topic2.q':
        'What happens to the commercial paper while its report is disputed?',
    'auditor.academy.lesson.disputes.topic2.option1': 'It cannot be traded',
    'auditor.academy.lesson.disputes.topic2.option2': 'It defaults',
    'auditor.academy.lesson.disputes.topic2.option3': 'Nothing changes',
    'auditor.academy.lesson.flash.title': 'Flash Audits',
    'auditor.academy.lesson.flash.sub': 'Unannounced, within 24 hours',
    'auditor.academy.lesson.flash.topic1.title': 'Within 24 hours',
    'auditor.academy.lesson.flash.topic1.body':
        'Rozine can send you to a business unannounced. A Flash Audit must be completed within 24 hours of assignment, with the same evidence rules as a baseline report.',
    'auditor.academy.lesson.flash.topic1.q':
        'How long do you have to complete a Flash Audit?',
    'auditor.academy.lesson.flash.topic1.option1': '24 hours from assignment',
    'auditor.academy.lesson.flash.topic1.option2':
        '24 hours from when you arrive',
    'auditor.academy.lesson.flash.topic1.option3': 'Three days',
    'auditor.academy.lesson.flash.topic2.title': 'When the clock runs out',
    'auditor.academy.lesson.flash.topic2.body':
        'An unfinished Flash Audit at 24 hours raises an alert, and a missed CPA deadline alerts the CMA. Only take on what you can finish in time.',
    'auditor.academy.lesson.flash.topic2.q':
        'What happens when a Flash Audit is unfinished at 24 hours?',
    'auditor.academy.lesson.flash.topic2.option1':
        'The deadline extends itself',
    'auditor.academy.lesson.flash.topic2.option2': 'An alert is raised',
    'auditor.academy.lesson.flash.topic2.option3': 'The business is rejected',
    'auditor.academy.lesson.arrears.title': 'Arrears visits',
    'auditor.academy.lesson.arrears.sub': 'When a business is a week late',
    'auditor.academy.lesson.arrears.topic1.title': 'Day 7 of arrears',
    'auditor.academy.lesson.arrears.topic1.body':
        'When a business you verify is seven days late, a visit task is created for you. You visit straight away to check stock, cash and operations.',
    'auditor.academy.lesson.arrears.topic1.q':
        'When is an arrears visit triggered?',
    'auditor.academy.lesson.arrears.topic1.option1': 'On the first day late',
    'auditor.academy.lesson.arrears.topic1.option2': 'On day 30 of arrears',
    'auditor.academy.lesson.arrears.topic1.option3': 'On day 7 of arrears',
    'auditor.academy.lesson.arrears.topic2.title': 'A sealed note to holders',
    'auditor.academy.lesson.arrears.topic2.body':
        'After the visit you file a sealed note to holders, so investors hear what you found from the person who checked.',
    'auditor.academy.lesson.arrears.topic2.q':
        'What do you file after an arrears visit?',
    'auditor.academy.lesson.arrears.topic2.option1': 'A sealed note to holders',
    'auditor.academy.lesson.arrears.topic2.option2':
        'A new offer for the business',
    'auditor.academy.lesson.arrears.topic2.option3':
        'Nothing, Rozine writes to holders',
    'auditor.academy.lesson.earnings.title': 'Your earnings',
    'auditor.academy.lesson.earnings.sub':
        'A share of what Rozine earns on your commercial papers',
    'auditor.academy.lesson.earnings.topic1.title': '40% of the platform fee',
    'auditor.academy.lesson.earnings.topic1.body':
        'The business pays a 2% platform fee on the principal at disbursement. 40% of that fee is credited to you, the Audit Partner who verified the commercial paper, at disbursement. On a RWF 12,000,000 raise the fee is 240,000 and your share is 96,000.',
    'auditor.academy.lesson.earnings.topic1.q':
        'A RWF 10,000,000 raise is disbursed. What is your share of the platform fee?',
    'auditor.academy.lesson.earnings.topic1.option1': 'RWF 200,000',
    'auditor.academy.lesson.earnings.topic1.option2': 'RWF 40,000',
    'auditor.academy.lesson.earnings.topic1.option3': 'RWF 80,000',
    'auditor.academy.lesson.earnings.topic2.title': '25% of the spread',
    'auditor.academy.lesson.earnings.topic2.body':
        'Commercial papers issued before 14 December 2026 carry a spread: the business pays its rate and investors earn 2% less, for example 14.5% and 12.5%. 25% of that spread is credited to you on each repayment of the commercial papers you verify; Rozine keeps the other 75%. Commercial papers issued since then carry no spread, so your pay on them comes from your share of the platform fee.',
    'auditor.academy.lesson.earnings.topic2.q':
        'When is your 25% share of the spread credited?',
    'auditor.academy.lesson.earnings.topic2.option1':
        'On each monthly repayment of commercial papers you verify',
    'auditor.academy.lesson.earnings.topic2.option2':
        'Once per completed audit',
    'auditor.academy.lesson.earnings.topic2.option3':
        'Only when the commercial paper matures',
    'auditor.outcome.verified.title': 'Statements verified',
    'auditor.outcome.verified.body':
        "{business}'s statements and monthly figures are now on record as checked. They count toward its application once every other requirement is met.",
    'auditor.verify.title': 'Verify the statements',
    'auditor.verify.lead':
        'Open each statement, compare it with the figures the business saved, and record what you checked. This is a factual review, not a credit decision.',
    'auditor.verify.waiting_for_figures':
        "The business hasn't saved its monthly figures yet. You can verify the statements once it has.",
    'auditor.verify.statements': 'Statements on file',
    'auditor.verify.open': 'Open',
    'auditor.verify.reference': 'Where you checked it (page, line or note)',
    'auditor.verify.figures': "The business's monthly figures",
    'auditor.verify.month': 'Month',
    'auditor.verify.inflow': 'Money in',
    'auditor.verify.outflow': 'Money out',
    'auditor.verify.owner_draw': 'Owner draw',
    'auditor.verify.debt_service': 'Debt payments',
    'auditor.verify.checks': 'Checks',
    'auditor.verify.check.complete_rail_inventory':
        'Every account and wallet the business uses is listed',
    'auditor.verify.check.originals_authentic':
        'The statements are genuine originals',
    'auditor.verify.check.balances_and_transactions':
        'Balances and transactions match the figures',
    'auditor.verify.check.duplicates_and_classification':
        'No duplicates, and money in and out is classed correctly',
    'auditor.verify.check.debt_schedules':
        'Debts and their payment schedules are accounted for',
    'auditor.verify.check.baseline_and_gaps':
        'The months are complete, with any gaps explained',
    'auditor.verify.check.draws_returns_and_exceptions':
        'Owner draws, refunds and unusual items are explained',
    'auditor.verify.inventory': 'Where the full list of accounts is recorded',
    'auditor.verify.debts': 'Debts',
    'auditor.verify.no_debts':
        'No debts declared. Add any loan or credit you found; leaving none says the business has none.',
    'auditor.verify.debt': 'Debt {number}',
    'auditor.verify.debt_name': 'Lender and loan',
    'auditor.verify.debt_principal': 'Amount still owed (RWF)',
    'auditor.verify.debt_service_in': 'Paid in {month} (RWF)',
    'auditor.verify.debt_scheduled':
        'Scheduled monthly payment from {month} (RWF)',
    'auditor.verify.debt_last_payment': 'Last scheduled payment',
    'auditor.verify.debt_last_payment_pick': 'Choose a month',
    'auditor.verify.debt_beyond': 'After {month}',
    'auditor.verify.debt_schedule_hint':
        'Each coming month fills from the payment above. Change any month that differs, such as a stepped or final balloon payment.',
    'auditor.verify.debt_due_in': 'Due in {month} (RWF)',
    'auditor.verify.debt_sources': 'Statements showing this debt',
    'auditor.verify.add_debt': 'Add a debt',
    'auditor.verify.remove_debt': 'Remove this debt',
    'auditor.verify.owner': 'Owner draw and findings',
    'auditor.verify.owner_draw_amount': 'Usual monthly owner draw (RWF)',
    'auditor.verify.owner_draw_reference': 'Where you saw it',
    'auditor.verify.findings': 'Your findings',
    'auditor.verify.balances': 'Opening and closing balances',
    'auditor.verify.account': 'Account',
    'auditor.verify.opening_balance': 'Opening',
    'auditor.verify.closing_balance': 'Closing',
    'auditor.verify.amount_hint': 'Whole RWF, e.g. 150000',
    'auditor.verify.done.title': 'Verification recorded',
    'auditor.verify.done.body':
        '{business}’s statements are now on record as verified. Nothing more is needed from you on this review.',
    'auditor.verify.done.jobs': 'Back to Jobs',
    'auditor.verify.incomplete':
        'Tick every check and fill in each field to verify. Amounts are whole RWF.',
    'auditor.verify.submit': 'Verify statements',
    'auditor.verify.sending': 'Verifying…',
    'auditor.verify.refused.STATEMENT_REVIEW_INCOMPLETE':
        'Every check must be ticked before the statements can be verified.',
    'auditor.verify.refused.STATEMENT_SOURCE_REVIEW_REQUIRED':
        "A statement on file changed or wasn't reviewed. Reload the file and check each statement again.",
    'auditor.verify.refused.STATEMENT_REVIEW_REFERENCE_REQUIRED':
        'Each note must be plain text of up to 2,000 characters.',
    'auditor.verify.refused.STATEMENT_DEBT_EVIDENCE_REQUIRED':
        'Each debt needs a unique name, its statements and a payment for every month.',
    'auditor.verify.refused.STATEMENT_REVIEW_AMOUNT_INVALID':
        'Amounts must be whole RWF, without separators.',
    'auditor.verify.refused.STATEMENT_COMPLETE_MONTH_REQUIRED':
        "The figures include the current month, which can't be verified until it ends. Ask the business to save completed months only.",
    'auditor.verify.refused.STATEMENT_RECONCILIATION_REQUIRED':
        "The business's figures no longer reconcile with its statements. The business needs to save them again.",
    'auditor.verify.refused.STATEMENT_TRANSCRIPTION_STALE':
        'The business saved new figures since you opened the file. Reload it and review them.',
    'business.prospectus.title': 'Listing Builder',
    'business.prospectus.back': 'Back to Home',
    'business.prospectus.draft': 'Draft · version {version}',
    'business.prospectus.signed': 'Signed · version {version}',
    'business.prospectus.locked':
        'Signed on {date} and locked. Fingerprint {fingerprint}…',
    'business.prospectus.unavailable':
        'We can’t check your prospectus against your approved terms right now. Your drafts still save.',
    'business.prospectus.unavailable.not_accepted':
        'We check your prospectus against your approved terms once you have accepted your offer. Your drafts still save.',
    'business.prospectus.unavailable.quote_stale':
        'Your offer needs refreshing before we can check your prospectus against it. Your drafts still save.',
    'business.prospectus.unavailable.terms_changed':
        'Your approved terms changed. Review your offer again, then we check your prospectus. Your drafts still save.',
    'business.prospectus.unavailable.authority_changed':
        'Your business’s signatories changed. Once the new mandate is confirmed, we check your prospectus. Your drafts still save.',
    'business.prospectus.unavailable.report':
        'Your audit report isn’t current, so we can’t check your prospectus yet. Your drafts still save.',
    'business.prospectus.unavailable.restricted':
        'Raising is paused for your business, so we can’t check your prospectus now. Your drafts still save.',
    'business.prospectus.facts.title': 'Your approved terms',
    'business.prospectus.facts.note':
        'These come from your accepted offer and verified statements. You can’t edit them here.',
    'business.prospectus.facts.principal': 'Amount raised',
    'business.prospectus.facts.fee': 'Platform fee',
    'business.prospectus.facts.net': 'To spend on your plan',
    'business.prospectus.facts.term': 'Term',
    'business.prospectus.facts.instalment': 'Monthly instalment',
    'business.prospectus.facts.revenue': 'Verified average monthly revenue',
    'business.prospectus.checks.title': 'Checks · {passed} of {total} passed',
    'business.prospectus.checks.passed': 'Passed',
    'business.prospectus.purpose.title': 'Purpose and use of funds',
    'business.prospectus.purpose.label': 'What the money is for',
    'business.prospectus.funds.title': 'Use of funds',
    'business.prospectus.funds.label': 'Item',
    'business.prospectus.funds.amount': 'Amount (RWF)',
    'business.prospectus.funds.quote': 'Quote or invoice (RWF)',
    'business.prospectus.funds.add': 'Add a line',
    'business.prospectus.remove': 'Remove',
    'business.prospectus.funds.quote_document': 'Quote document',
    'business.prospectus.evidence.title': 'Quotes and contracts',
    'business.prospectus.evidence.note':
        'Upload the supplier quote or invoice for each line of 20% or more of the principal, and the signed contract for any month more than 25% from your verified revenue. Then choose each document beside its line or month. PDF, PNG or JPEG, up to 10 MiB. An uploaded document cannot be changed.',
    'business.prospectus.evidence.empty': 'No documents uploaded yet.',
    'business.prospectus.evidence.none': 'No document',
    'business.prospectus.evidence.kind': 'Document type',
    'business.prospectus.evidence.kind_quote': 'Quote or invoice',
    'business.prospectus.evidence.kind_contract': 'Signed contract',
    'business.prospectus.evidence.file': 'File',
    'business.prospectus.evidence.upload': 'Upload',
    'business.prospectus.evidence.uploading': 'Uploading…',
    'business.prospectus.forecast.title': 'Forecast',
    'business.prospectus.forecast.revenue': 'Revenue in {month} (RWF)',
    'business.prospectus.forecast.costs': 'Costs in {month} (RWF)',
    'business.prospectus.forecast.contract': 'Signed contract for {month}',
    'business.prospectus.forecast.assumptions': 'Assumptions',
    'business.prospectus.forecast.downside': 'If sales fall short',
    'business.prospectus.management.title': 'Management',
    'business.prospectus.management.name': 'Name as registered',
    'business.prospectus.management.role': 'Role',
    'business.prospectus.management.text': 'About {name}',
    'business.prospectus.management.add': 'Add a person',
    'business.prospectus.management.roles.representative':
        'Official representative',
    'business.prospectus.management.roles.director': 'Director',
    'business.prospectus.management.roles.owner': 'Owner (10% or more)',
    'business.prospectus.risks.title': 'Risk factors',
    'business.prospectus.risks.share':
        'Largest customer’s share of revenue (%)',
    'business.prospectus.risks.text': 'Risk {number}',
    'business.prospectus.risks.concentration': 'Customer concentration',
    'business.prospectus.risks.add': 'Add a risk',
    'business.prospectus.save': 'Save draft',
    'business.prospectus.saving': 'Saving…',
    'business.prospectus.declaration.title': 'Declaration',
    'business.prospectus.declaration.text':
        'I confirm this prospectus is true and complete, and that investors may rely on it. Once signed it is locked and published as written.',
    'business.prospectus.declaration.ready':
        'Every check passes. The official representative can sign now.',
    'business.prospectus.declaration.save_first':
        'Save your changes before signing.',
    'business.prospectus.declaration.waiting':
        'Signing opens for the official representative once every check passes.',
    'business.prospectus.sign': 'Sign and lock',
    'business.prospectus.signing': 'Signing…',
    'business.prospectus.facts.months': {
        one: '{count} month',
        other: '{count} months',
    },
    'auditor.jobs.district': 'District',
    'auditor.coverage.count_one': '1 district',
    'auditor.coverage.count_other': '{count} districts',
    'auditor.jobs.coverage_title': 'Districts you accept',
    'auditor.jobs.coverage_badge': '{districts} · {count} open',
    'auditor.jobs.coverage_badge_page': '{districts} · {count} on this page',
    'auditor.jobs.coverage_none':
        "You haven't chosen any districts yet, so no audits can be offered to you. Choose them under Availability & coverage.",
    'auditor.jobs.coverage_paused':
        "You're paused, so no new audits are offered until you turn Accepting audits back on.",
    'auditor.jobs.coverage_weekly': 'Up to {max} jobs a week',
    'auditor.jobs.coverage_edit': 'Edit coverage',
    'auditor.availability.weekly_title': 'Max jobs per week',
    'auditor.availability.weekly_sub':
        'The engine stops offering you work past this.',
    'auditor.availability.weekly_less': 'One fewer job per week',
    'auditor.availability.weekly_more': 'One more job per week',
    'auditor.availability.districts_title': 'Districts you accept',
    'auditor.availability.districts_count': '{count} of {total} districts',
    'auditor.availability.saving': 'Saving…',
    'auditor.availability.save_failed':
        'Your coverage was not saved. Check your connection and try again.',
    'auditor.availability.districts_none':
        'Choose at least one district. Until you do, no audits can be offered to you.',
    'auditor.profile.contact.add_address': 'Add your registered address',
    'auditor.profile.contact.edit_address': 'Edit registered address',
    'auditor.profile.contact.save': 'Save address',
    'auditor.profile.contact.saving': 'Saving…',
    'auditor.profile.contact.cancel': 'Cancel',
    'role.apply.address.province': 'Province',
    'role.apply.address.select_district': 'Select district',
    'role.apply.address.sector': 'Sector',
    'role.apply.address.sector_placeholder': 'Sector name',
    'role.apply.address.cell': 'Cell',
    'role.apply.address.cell_placeholder': 'Cell name',
    'role.apply.address.street': 'Street',
    'role.apply.address.street_placeholder': 'KG 5 Ave',
    'role.apply.address.street_hint':
        'No street name? Enter the nearest road or a landmark.',
    'admin.parties.audit.reason.AUDIT_DISTRICT_MISSING':
        'This business has no registered district on record, so dispatch can’t match it to a partner. Ask the business to complete its registered address. Dispatch attempts used: {attempts} of 3.',
    'admin.parties.audit.reason.AUDIT_NO_PARTNER_IN_DISTRICT':
        'No Audit Partner accepts audits in this business’s district. Approve a partner who covers it, or ask a partner to add it to their districts. Dispatch attempts used: {attempts} of 3.',
    'admin.parties.coverage.title': 'Dispatch coverage',
    'admin.independence.title': 'Independence declarations',
    'admin.independence.hint':
        'What this partner declared about each business they audit, every version, and compliance’s rulings. Block them at a business, lift a block, or flag a declaration as false.',
    'admin.independence.empty':
        'This partner has not declared at any business yet. They declare before their first job at each one.',
    'admin.independence.question.financial_interest':
        'Financial interest in the business',
    'admin.independence.question.role_tie':
        'A role at the business, now or in the last 24 months',
    'admin.independence.question.family_or_business':
        'Family or business ties to its owners or directors',
    'admin.independence.question.other': 'Any other conflict',
    'admin.independence.short.financial_interest': 'financial interest',
    'admin.independence.short.role_tie': 'role',
    'admin.independence.short.family_or_business': 'family or business tie',
    'admin.independence.short.other': 'other conflict',
    'admin.independence.yes': 'Yes',
    'admin.independence.no': 'No',
    'admin.independence.conflict': 'Conflict declared',
    'admin.independence.clear': 'No conflict',
    'admin.independence.stale': 'Owners or directors changed since',
    'admin.independence.blocked': 'Blocked here',
    'admin.independence.flagged': 'Flagged false',
    'admin.independence.history': {
        one: '{count} version',
        other: '{count} versions',
    },
    'admin.independence.version': 'Version {revision}',
    'admin.independence.none': 'No ties declared',
    'admin.independence.kind.declared': 'Declared',
    'admin.independence.kind.confirmed': 'Confirmed nothing changed',
    'admin.independence.kind.conflict': 'Conflict declared on an offer',
    'admin.independence.kind.reviewed': 'Staff review',
    'admin.independence.ruling.block': 'Blocked',
    'admin.independence.ruling.unblock': 'Block lifted',
    'admin.independence.ruling.false_declaration': 'Flagged as false',
    'admin.independence.audit_title': '{name}’s independence declaration',
    'admin.independence.reason': 'Reason',
    'admin.independence.unnamed_business': 'Business',
    'admin.independence.not_declared':
        'No declaration yet; only compliance rulings.',
    'admin.independence.rule.block.form': 'Block from {business}',
    'admin.independence.rule.block.body':
        'They won’t be offered this business’s audits. An audit they hold here moves to the next partner.',
    'admin.independence.rule.block.cta': 'Block',
    'admin.independence.rule.block.open': 'Block at this business',
    'admin.independence.rule.unblock.form': 'Lift the block at {business}',
    'admin.independence.rule.unblock.body':
        'They can be offered this business’s audits again.',
    'admin.independence.rule.unblock.cta': 'Lift block',
    'admin.independence.rule.unblock.open': 'Lift the block',
    'admin.independence.rule.false_declaration.form':
        'Flag the declaration at {business} as false',
    'admin.independence.rule.false_declaration.body':
        'This goes on their record and blocks them here. An audit they hold here moves to the next partner.',
    'admin.independence.rule.false_declaration.cta': 'Flag as false',
    'admin.independence.rule.false_declaration.open': 'Flag as false',
    'admin.parties.coverage.status': 'Status',
    'admin.parties.coverage.accepting': 'Accepting audits',
    'admin.parties.coverage.paused': 'Paused',
    'admin.parties.coverage.districts': 'Districts accepted',
    'admin.parties.coverage.none': 'None chosen yet',
    'admin.parties.coverage.weekly': 'Max jobs per week',
    'admin.parties.coverage.address': 'Registered address',
    'admin.parties.coverage.no_address': 'Not given yet',
    'admin.workspace.breadcrumb': 'Breadcrumb',
    'admin.workspace.quick_look':
        'This is a quick look. Reviews, decisions and account controls are on the full page.',
    'admin.workspace.open': 'Open full page',
    'admin.nav.personal_data': 'Personal data',
    'admin.section.personal_data.title': 'Personal data',
    'admin.section.personal_data.subtitle':
        'Requests for a copy of personal data or for its deletion, and what Rozine holds',
    'admin.section.personal_data.search':
        'Search by reference, name or e-mail…',
    'admin.permission.personal_data.handle': 'Answer personal-data requests',
    'admin.permission_detail.personal_data.handle':
        'Release a copy of a person’s data, delete it where retention allows, or refuse with a reason.',
    'admin.personal_data.kind.export': 'Copy of data',
    'admin.personal_data.kind.erasure': 'Deletion',
    'admin.personal_data.status.received': 'Waiting',
    'admin.personal_data.status.ready': 'Copy released',
    'admin.personal_data.status.erased': 'Deleted',
    'admin.personal_data.status.refused': 'Refused',
    'admin.personal_data.due': 'Answer by {time}',
    'admin.personal_data.overdue': 'Past due since {time}',
    'admin.personal_data.answered': 'Answered',
    'admin.personal_data.open': 'Open',
    'admin.personal_data.open_named': 'Open request {reference}',
    'admin.personal_data.log.title': 'Log a request made outside the app',
    'admin.personal_data.log.hint':
        'When a person asks by e-mail, phone or letter, log it here so its 30-day clock starts. Check who they are first.',
    'admin.personal_data.log.email': 'E-mail they sign in with',
    'admin.personal_data.log.kind': 'They ask for',
    'admin.personal_data.log.note': 'Note (optional)',
    'admin.personal_data.log.note_placeholder':
        'How and when they asked, in their words…',
    'admin.personal_data.log.send': 'Log request',
    'admin.personal_data.release.start': 'Release the copy',
    'admin.personal_data.release.title': 'Release this copy to the person?',
    'admin.personal_data.release.body':
        'Download it and check it first. Once released, the person can download it from their profile settings for 7 days, and we e-mail them.',
    'admin.personal_data.release.confirm': 'Release copy',
    'admin.personal_data.erase.start': 'Delete their data',
    'admin.personal_data.erase.title': 'Delete this person’s data?',
    'admin.personal_data.erase.body':
        'This closes the account and erases their name, sign-in details, devices, preferences and waitlist entries. It cannot be undone. Identity, money, investment, consent and complaint records stay locked until their retention ends.',
    'admin.personal_data.erase.confirm': 'Delete data',
    'admin.personal_data.refuse.start': 'Refuse with a reason',
    'admin.personal_data.refuse.title': 'Refuse this request',
    'admin.personal_data.refuse.body':
        'The person is e-mailed this reason, so write it to them.',
    'admin.personal_data.refuse.placeholder':
        'Why it cannot be done, and what they can do next…',
    'admin.personal_data.refuse.confirm': 'Refuse request',
    'admin.personal_data.outcome': 'Answer',
    'admin.personal_data.answered_by': 'Answered by {actor} · {time}',
    'admin.personal_data.erased_list': 'Erased: {categories}.',
    'admin.personal_data.kept_list': 'Kept until {time}: {categories}.',
    'admin.personal_data.drawer': 'Personal-data request {reference}',
    'admin.personal_data.closed': 'Account closed',
    'admin.personal_data.logged_by': 'Logged by {actor} · {time}',
    'admin.personal_data.received_in_app': 'Asked in the app · {time}',
    'admin.personal_data.copy': 'Download the copy (JSON)',
    'admin.personal_data.blockers':
        'Deletion waits until these are settled (as the person is told):',
    'admin.personal_data.stats.open': 'Waiting',
    'admin.personal_data.stats.overdue': 'Past 30 days',
    'admin.personal_data.stats.answered': 'Answered',
    'admin.personal_data.title': 'Requests',
    'admin.personal_data.caption':
        'Law N° 058/2021 gives people the right to a copy of their data and to its deletion. Answer each within {days} days.',
    'admin.personal_data.table': 'Personal-data requests',
    'admin.personal_data.empty_title': 'No requests',
    'admin.personal_data.empty_body':
        'Requests people send from their profile settings, and those you log, appear here.',
    'admin.personal_data.col.reference': 'Reference',
    'admin.personal_data.col.kind': 'Asks for',
    'admin.personal_data.col.status': 'Status',
    'admin.personal_data.col.clock': 'Clock',
    'admin.personal_data.col.open': 'Request',
    'admin.personal_data.inventory.title': 'Data inventory',
    'admin.personal_data.inventory.caption':
        'What Rozine holds about a person, where, why and how long. Kept records stay {years} years after the account closes (proposed; Compliance confirms with counsel).',
    'admin.personal_data.inventory.what': 'What and where',
    'admin.personal_data.inventory.why': 'Why we hold it',
    'admin.personal_data.inventory.how_long': 'On deletion',
    'admin.personal_data.retention.erase': 'Erased',
    'admin.personal_data.retention.keep': 'Kept {years} years after closure',
    'admin.personal_data.category.account': 'Account profile',
    'admin.personal_data.category.security': 'Sign-in and devices',
    'admin.personal_data.category.preferences': 'Preferences',
    'admin.personal_data.category.waitlist': 'Waitlist sign-ups',
    'admin.personal_data.category.identity': 'Identity checks',
    'admin.personal_data.category.money': 'Wallet and payments',
    'admin.personal_data.category.investments': 'Investments',
    'admin.personal_data.category.roles': 'Roles and applications',
    'admin.personal_data.category.consents': 'Consents and acknowledgements',
    'admin.personal_data.category.messages': 'Complaints and notices',
    'admin.personal_data.category.activity': 'Account activity',
    'admin.personal_data.category_why.account':
        'Name and e-mail to run the account and contact the person.',
    'admin.personal_data.category_why.security':
        'Sessions, devices, passkeys and tokens that keep sign-in safe.',
    'admin.personal_data.category_why.preferences':
        'Saved places in the app and the nearby-alert choice.',
    'admin.personal_data.category_why.waitlist':
        'Pre-launch interest the person registered.',
    'admin.personal_data.category_why.identity':
        'KYC answers, ID documents and list screening that anti-money-laundering rules require.',
    'admin.personal_data.category_why.money':
        'Wallet, payment methods, deposits and the ledger: financial records the law requires.',
    'admin.personal_data.category_why.investments':
        'Commitments, commercial papers held and automatic investing: capital-market records.',
    'admin.personal_data.category_why.roles':
        'Investor, business and Audit Partner roles, applications and licences.',
    'admin.personal_data.category_why.consents':
        'Proof of the terms, risk warnings and alerts the person agreed to.',
    'admin.personal_data.category_why.messages':
        'Complaints and what we told the person, which the CMA may ask to see.',
    'admin.personal_data.category_why.activity':
        'The audit trail of changes to the account.',
    'settings.personal_data.title': 'Your personal data',
    'settings.personal_data.description':
        'Ask for a copy of everything Rozine holds about you, or for it to be deleted. We answer within 30 days.',
    'settings.personal_data.export': 'Request a copy of my data',
    'settings.personal_data.download': 'Download my data',
    'settings.personal_data.erasure': 'Ask to delete my data',
    'settings.personal_data.erasure_title': 'Ask us to delete your data?',
    'settings.personal_data.erasure_description':
        'Compliance closes your account and deletes your name, sign-in details, devices and preferences once nothing is open on it. The law makes us keep identity, money and investment records, consents and complaints for 10 years after closure. Enter your password to send the request.',
    'settings.personal_data.erasure_submit': 'Send deletion request',
    'settings.personal_data.list': 'Your requests',
    'settings.personal_data.kind.export': 'Copy of your data',
    'settings.personal_data.kind.erasure': 'Deletion of your data',
    'settings.personal_data.status.received':
        'Received. We will answer by {date}.',
    'settings.personal_data.status.ready': 'Ready. Download it until {date}.',
    'settings.personal_data.status.erased':
        'Done. Records the law requires are kept until {date}.',
    'settings.personal_data.status.refused':
        'We could not complete this request:',
} as const;

export default en;
