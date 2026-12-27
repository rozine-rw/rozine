/**
 * French catalog.
 *
 * Structurally complete against `en`. Copy is engineering-supplied and still needs a professional
 * review pass before any locale is activated under D-07.
 */
import type { Catalog } from '@/lib/i18n/types';

const fr: Catalog = {
    'legal.back_home': 'Retour à Rozine',
    'legal.nav_label': 'Documents juridiques',
    'legal.fingerprint': 'Version {version} · Empreinte (SHA-256) {hash}',
    'legal.review_banner':
        'Ces documents sont nouveaux ou ont changé. Acceptez les versions actuelles pour continuer à utiliser Rozine.',
    'legal.review_banner_cta': 'Lire et accepter',
    'legal.review.head_title': 'Accepter pour continuer',
    'legal.review.title': 'Veuillez lire et accepter avant de continuer',
    'legal.review.lead':
        'Nos Conditions générales, notre Politique de confidentialité et nos Avertissements sont nouveaux ou ont changé. Ouvrez chacun d’eux, puis cochez la case pour les accepter. Nous enregistrons la version acceptée et l’heure.',
    'legal.review.submit': 'Accepter et continuer',
    'legal.review.processing': 'Enregistrement…',
    'legal.consent.legend': 'Conditions, confidentialité et avertissements',
    'legal.consent.terms_before': 'J’ai lu et j’accepte les',
    'legal.consent.privacy_before': 'J’ai lu et j’accepte la',
    'legal.consent.disclaimers_before': 'J’ai lu et je comprends les',
    'legal.consent.terms_title': 'Conditions générales',
    'legal.consent.privacy_title': 'Politique de confidentialité',
    'legal.consent.disclaimers_title': 'Avertissements',
    'legal.risk_warning':
        'Investir comporte des risques, y compris la perte du capital. Les rendements ne sont pas garantis, et Rozine ne garantit pas le remboursement.',
    'legal.risk_warning_link': 'Lire les avertissements',
    'suite.sign_out': 'Se déconnecter',
    'site.app_entry.label': 'Applications Rozine',
    'site.app_entry.sign_in': 'Se connecter',
    'site.app_entry.create_account': 'Créer un compte',
    'site.app_entry.open_app': "Ouvrir l'application",
    'suite.preview': 'Aperçu avec des données fictives',
    'suite.mfa_required':
        'Configurez la double authentification pour ouvrir l’application Auditeur.',
    'suite.mfa_setup': 'Configurer la double authentification',
    'suite.network_error':
        'Nous n’avons pas pu confirmer le changement. Vérifiez votre connexion et réessayez.',
    'suite.command_conflict':
        'Cette demande ne peut pas être réutilisée. Actualisez votre accès avant de choisir à nouveau une application.',
    'suite.access_changed':
        'Votre accès ou application active a changé. Actualisez votre accès, puis choisissez une application.',
    'suite.retry': 'Réessayer le changement',
    'suite.refresh_access': 'Actualiser l’accès',
    'suite.admin': 'Ouvrir l’espace personnel',
    'suite.opening': 'Ouverture de votre application…',
    'identity.home.back': 'Choisir une application',
    'identity.denied.title': 'Votre accès doit être vérifié',
    'identity.denied.body':
        'Votre compte ne peut plus ouvrir cette page avec le rôle sélectionné. Choisissez une application pour actualiser votre accès.',
    'identity.denied.role_not_available.title':
        'Cette application n’est pas sur votre compte',
    'identity.denied.role_not_available.body':
        'Cette application appartient à un rôle que votre compte n’a pas. Un compte n’a qu’un rôle à la fois : choisissez une de vos applications.',
    'identity.denied.staff_only.title':
        'Cette page est réservée à l’équipe Rozine',
    'identity.denied.staff_only.body':
        'Seule l’équipe Rozine peut ouvrir cette page. Choisissez une application pour revenir à votre travail.',
    'identity.denied.verification_pending.title':
        "Votre vérification d'identité est en cours d'examen",
    'identity.denied.verification_pending.body':
        "Notre équipe Conformité vérifie les informations que vous avez envoyées. Cette page s'ouvrira dès que votre identité sera confirmée.",
    'identity.denied.verification_required.title':
        'Vérification d’identité requise',
    'identity.denied.verification_required.body':
        'Votre identité doit être vérifiée avant de pouvoir ouvrir cette page. Choisissez une application pour continuer.',
    'identity.denied.verification_required.action': 'Vérifier votre identité',
    'identity.denied.expired_offer.title': 'Cette offre est close',
    'identity.denied.expired_offer.body':
        'Le délai pour accepter cette mission est dépassé : elle ne vous est plus ouverte. Choisissez une application pour voir vos missions en cours.',
    'identity.denied.withdrawn_audit.title':
        'Cet audit a été retiré par Rozine',
    'identity.denied.withdrawn_audit.body':
        'Les Opérations d’audit ont retiré cet audit : il ne vous est plus attribué et vous n’avez plus rien à faire. Vos autres missions sont dans Missions.',
    'identity.denied.withdrawn_audit.action': 'Aller aux missions',
    'identity.denied.completed_review.title': 'Vous avez vérifié ces relevés',
    'identity.denied.completed_review.body':
        'Cette revue des relevés est terminée. Votre vérification est enregistrée et rien de plus ne vous est demandé. Vos autres missions sont dans Missions.',
    'errors.not_found.head_title': 'Page introuvable',
    'errors.not_found.title': 'Nous ne trouvons pas cette page',
    'errors.not_found.body':
        "Le lien est peut-être mal saisi, ou ce vers quoi il pointait n'est plus disponible. Vérifiez le lien ou recommencez depuis Rozine.",
    'errors.not_found.home': "Aller à l'accueil de Rozine",
    'errors.unavailable.head_title': 'Momentanément indisponible',
    'errors.unavailable.title': "Rozine n'a pas pu charger cette page",
    'errors.unavailable.body':
        "Un problème est survenu de notre côté. Ce que vous avez déjà envoyé n'est pas affecté. Patientez un instant, puis réessayez.",
    'errors.unavailable.retry': 'Réessayer',
    'environment.demo': 'Démo — hors production',
    'environment.uat': 'UAT — hors production',
    'environment.synthetic_only':
        'Utilisez uniquement des données fictives. Aucune transaction en argent réel.',
    'common.brand.name': 'Rozine',
    'common.action.log_in': 'Se connecter',
    'common.action.sign_up': "S'inscrire",

    'auth.login.head_title': 'Connexion',
    'auth.login.layout_title': 'Bon retour',
    'auth.login.layout_description': 'Connectez-vous à votre compte Rozine.',
    'auth.login.email_label': 'Adresse e-mail',
    'auth.login.email_placeholder': 'email@exemple.com',
    'auth.login.password_label': 'Mot de passe',
    'auth.login.password_placeholder': 'Mot de passe',
    'auth.login.forgot_password': 'Mot de passe oublié ?',
    'auth.login.remember_me': 'Se souvenir de moi',
    'auth.login.no_account': 'Nouveau sur Rozine ?',

    'auth.forgot_password.head_title': 'Mot de passe oublié',
    'auth.forgot_password.layout_title': 'Mot de passe oublié',
    'auth.forgot_password.layout_description':
        'Saisissez votre e-mail pour recevoir un lien de réinitialisation',
    'auth.forgot_password.email_label': 'Adresse e-mail',
    'auth.forgot_password.email_placeholder': 'email@exemple.com',
    'auth.forgot_password.submit': 'Envoyer le lien de réinitialisation',
    'auth.forgot_password.return_prefix': 'Ou revenez à',
    'auth.forgot_password.return_link': 'la connexion',
    'auth.login.create_account': 'Créer un compte',
    'auth.register.head_title': 'Inscription',
    'auth.register.layout_title': 'Créez votre compte',
    'auth.register.layout_description':
        'Saisissez vos informations pour créer votre compte.',
    'auth.register.name_label': 'Nom',
    'auth.register.name_placeholder': 'Nom complet',
    'auth.register.email_label': 'Adresse e-mail',
    'auth.register.email_placeholder': 'vous@exemple.rw',
    'auth.register.password_label': 'Mot de passe',
    'auth.register.password_placeholder': 'Mot de passe',
    'auth.register.confirm_label': 'Confirmez le mot de passe',
    'auth.register.confirm_placeholder': 'Confirmez le mot de passe',
    'auth.register.submit': 'Créer un compte',
    'auth.register.paused.title': 'Les inscriptions sont suspendues',
    'auth.register.paused.body':
        'Rozine a suspendu les nouvelles inscriptions pour le moment. Réessayez plus tard. Si vous avez déjà un compte, vous pouvez vous connecter comme d’habitude.',
    'auth.register.paused.login': 'Se connecter',
    'auth.register.sandbox.title': 'Avant de vous inscrire',
    'auth.register.sandbox.acknowledge': 'J’ai compris, continuer',
    'auth.register.have_account': 'Vous avez déjà un compte ?',
    'auth.register.log_in': 'Se connecter',
    'auth.brand.wordmark': 'rozine',
    'auth.brand.secure': 'Sécurisé',
    'auth.brand.business.have_account': 'Déjà inscrit ?',
    'auth.brand.business.eyebrow': 'Pour les entreprises',
    'auth.brand.business.login_description':
        'Connectez-vous à votre tableau de bord émetteur.',
    'auth.brand.business.email_label': 'E-mail professionnel',
    'auth.brand.business.email_placeholder': 'vous@entreprise.rw',
    'auth.brand.business.register_cta': 'Enregistrer une entreprise',
    'auth.brand.business.register_title': 'Enregistrez votre entreprise',
    'auth.brand.business.register_description':
        'Créez le compte avec lequel votre entreprise fera sa demande et sa levée.',
    'auth.brand.investor.login_description':
        'Connectez-vous pour gérer votre portefeuille.',
    'auth.brand.investor.register_description':
        'Commencez à investir dans des entreprises vérifiées partout au Rwanda.',
    'auth.brand.auditor.eyebrow': 'Pour les partenaires d’audit',
    'auth.brand.auditor.login_description':
        'Connectez-vous à votre bureau d’audit.',
    'auth.brand.auditor.register_description':
        'Créez le compte avec lequel vous accepterez des missions d’audit.',
    'auth.reset_password.head_title': 'Réinitialiser le mot de passe',
    'auth.reset_password.layout_title': 'Réinitialiser le mot de passe',
    'auth.reset_password.layout_description':
        'Choisissez un nouveau mot de passe pour votre compte.',
    'auth.reset_password.email_label': 'E-mail',
    'auth.reset_password.password_label': 'Mot de passe',
    'auth.reset_password.password_placeholder': 'Mot de passe',
    'auth.reset_password.confirm_label': 'Confirmez le mot de passe',
    'auth.reset_password.confirm_placeholder': 'Confirmez le mot de passe',
    'auth.reset_password.submit': 'Réinitialiser le mot de passe',
    'auth.verify_email.head_title': 'Vérification de l’e-mail',
    'auth.verify_email.layout_title': 'Vérifiez votre e-mail',
    'auth.verify_email.layout_description':
        'Saisissez le code à 6 chiffres que nous vous avons envoyé par e-mail. Il expire dans 10 minutes.',
    'auth.verify_email.resent':
        'Un nouveau code a été envoyé à l’adresse e-mail de votre inscription. Les codes précédents ne fonctionnent plus.',
    'auth.verify_email.submit': 'Vérifier l’e-mail',
    'auth.verify_email.resend': 'Envoyer un nouveau code',
    'auth.verify_email.log_out': 'Se déconnecter',
    'auth.confirm_password.cancel': 'Annuler et revenir aux paramètres',
    'auth.confirm_password.head_title': 'Confirmer le mot de passe',
    'auth.confirm_password.layout_title': 'Confirmer le mot de passe',
    'auth.confirm_password.layout_description':
        'Cette zone est sécurisée. Confirmez votre mot de passe pour continuer.',
    'auth.confirm_password.passkey': 'Confirmer avec une clé d’accès',
    'auth.confirm_password.passkey_loading': 'Confirmation…',
    'auth.confirm_password.separator': 'Ou confirmez avec le mot de passe',
    'auth.confirm_password.password_label': 'Mot de passe',
    'auth.confirm_password.password_placeholder': 'Mot de passe',
    'auth.confirm_password.submit': 'Confirmer le mot de passe',
    'auth.two_factor_challenge.head_title': 'Authentification à deux facteurs',
    'auth.two_factor_challenge.code_title': 'Code d’authentification',
    'auth.two_factor_challenge.code_description':
        'Saisissez le code fourni par votre application d’authentification.',
    'auth.two_factor_challenge.recovery_title': 'Code de récupération',
    'auth.two_factor_challenge.recovery_description':
        'Confirmez l’accès à votre compte en saisissant l’un de vos codes de récupération d’urgence.',
    'auth.two_factor_challenge.recovery_placeholder':
        'Saisissez le code de récupération',
    'auth.two_factor_challenge.submit': 'Continuer',
    'auth.two_factor_challenge.toggle_prefix': 'ou vous pouvez',
    'auth.two_factor_challenge.use_recovery':
        'vous connecter avec un code de récupération',
    'auth.two_factor_challenge.use_code':
        'vous connecter avec un code d’authentification',

    'suite.head_title': 'Vos applications',
    'suite.tagline':
        'La couche des marchés de capitaux de détail pour les économies émergentes',
    'suite.motto': 'Un seul cœur en direct · chaque surface',
    'suite.section.apps': 'Vos applications',
    'suite.header.updates': 'Mises à jour, {count} non lues',
    'suite.header.profile': 'Votre profil',
    'suite.hub.live': 'En direct',
    'suite.hub.greeting': 'Bonjour, {name}',
    'suite.hub.greeting_plain': 'Bienvenue',
    'suite.hub.summary':
        'Vous avez terminé {done} étapes sur {total} pour configurer votre compte.',
    'suite.hub.summary_complete': 'Votre compte est prêt.',
    'suite.hub.needs_one': '1 action vous attend.',
    'suite.hub.needs_many': '{count} actions vous attendent.',
    'suite.hub.setup.title': 'Votre configuration',
    'suite.hub.setup.percent': '{percent} % terminé',
    'suite.hub.step.account': 'Compte créé',
    'suite.hub.step.email': 'E-mail vérifié',
    'suite.hub.step.kyc': 'Vérification d’identité',
    'suite.hub.step.role_business': 'Vérification de l’entreprise',
    'suite.hub.step.role_auditor': 'Vérification de la licence d’auditeur',
    'suite.hub.step.open_investor': 'Commencer à investir',
    'suite.hub.step.open_business': 'Ouvrir Entreprise',
    'suite.hub.step.open_auditor': 'Ouvrir Auditeur',
    'suite.hub.state.done': 'Terminé',
    'suite.hub.state.attention': 'Modifications demandées',
    'suite.hub.state.rejected': 'Non approuvé',
    'suite.hub.state.review': 'Chez la Conformité',
    'suite.hub.state.current': 'À faire',
    'suite.hub.state.upcoming': 'Après approbation',
    'suite.hub.needs.title': 'Ce qui vous attend',
    'suite.hub.needs.empty':
        'Rien ne vous attend pour l’instant. Nous vous préviendrons ici et par e-mail.',
    'suite.hub.tag.urgent': 'Urgent · de la Conformité',
    'suite.hub.tag.todo': 'À faire',
    'suite.hub.tag.recommended': 'Recommandé',
    'suite.hub.items_label': 'Éléments à modifier',
    'suite.hub.action.kyc_changes.title':
        'La Conformité demande des modifications à votre vérification d’identité',
    'suite.hub.action.kyc_changes.body':
        'Modifiez les éléments ci-dessous, puis renvoyez-la.',
    'suite.hub.action.role_changes_business.title':
        'La Conformité demande des modifications à votre demande d’entreprise',
    'suite.hub.action.role_changes_auditor.title':
        'La Conformité demande des modifications à votre demande d’auditeur',
    'suite.hub.action.role_changes.body':
        'Modifiez les éléments ci-dessous, puis renvoyez-la. Vous pouvez aussi changer toute autre réponse.',
    'suite.hub.action.role_rejected_business.title':
        'Votre demande d’entreprise n’a pas été approuvée',
    'suite.hub.action.role_rejected_auditor.title':
        'Votre demande d’auditeur n’a pas été approuvée',
    'suite.hub.action.role_rejected.body':
        'Votre compte Investisseur reste inchangé. Vous pouvez corriger vos informations et refaire une demande.',
    'suite.hub.action.kyc_start.title': 'Vérifiez votre identité',
    'suite.hub.action.kyc_start.body':
        'Chaque compte commence ici. Comptez environ 5 minutes avec votre pièce d’identité et un selfie.',
    'suite.hub.action.kyc_continue.title':
        'Terminez votre vérification d’identité',
    'suite.hub.action.kyc_continue.body':
        'Vous l’avez commencée. Reprenez là où vous vous étiez arrêté.',
    'suite.hub.action.role_continue_business.title':
        'Terminez votre demande d’entreprise',
    'suite.hub.action.role_continue_auditor.title':
        'Terminez votre demande d’auditeur',
    'suite.hub.action.role_continue.body':
        'Envoyez-la à la Conformité une fois vos réponses et documents ajoutés.',
    'suite.hub.action.two_factor.title': 'Activez la connexion à deux facteurs',
    'suite.hub.action.two_factor.body':
        'Protège votre compte et votre portefeuille. 2 minutes avec une application d’authentification.',
    'suite.hub.action.two_factor.body_auditor':
        'Les auditeurs en ont besoin pour ouvrir l’application Auditeur. 2 minutes suffisent.',
    'suite.hub.button.fix': 'Corriger',
    'suite.hub.button.reapply': 'Revoir et refaire la demande',
    'suite.hub.button.start': 'Commencer',
    'suite.hub.button.continue': 'Continuer',
    'suite.hub.button.setup': 'Configurer',
    'suite.hub.next.title': 'Et ensuite',
    'suite.hub.your_business': 'Votre entreprise',
    'suite.hub.next.kyc_send.title': 'Envoyez votre vérification d’identité',
    'suite.hub.next.kyc_send.body':
        'La Conformité l’examine, en général sous 1 jour ouvré.',
    'suite.hub.next.kyc_resend.title': 'La Conformité revérifie votre identité',
    'suite.hub.next.kyc_resend.body':
        'En général sous 1 jour ouvré après l’envoi des corrections. Nous vous écrivons dans tous les cas.',
    'suite.hub.next.kyc_review.title': 'La Conformité examine votre identité',
    'suite.hub.next.kyc_review.body':
        'En général sous 1 jour ouvré. Nous vous écrivons dès la décision.',
    'suite.hub.next.role_send_business.title':
        'Envoyez votre demande d’entreprise',
    'suite.hub.next.role_send_auditor.title':
        'Envoyez votre demande d’auditeur',
    'suite.hub.next.role_send_business.body':
        'La Conformité l’examine une fois votre identité approuvée.',
    'suite.hub.next.role_send_auditor.body':
        'La Conformité examine votre licence ICPAR une fois votre identité approuvée.',
    'suite.hub.next.role_resend.title': 'Renvoyez votre demande',
    'suite.hub.next.role_resend.body':
        'Modifiez les éléments cités par la Conformité, puis renvoyez-la. Vous pouvez aussi changer toute autre réponse.',
    'suite.hub.next.role_review_business.title': '{company} est examinée',
    'suite.hub.next.role_review_auditor.title':
        'Votre licence ICPAR est examinée',
    'suite.hub.next.role_review_business.body':
        'La Conformité l’examine une fois votre identité approuvée. Nous vous écrivons dès la décision.',
    'suite.hub.next.role_review_auditor.body':
        'La Conformité l’examine une fois votre identité approuvée. Nous vous écrivons dès la décision.',
    'suite.hub.next.role_send_business.body_approved':
        'Votre identité est approuvée : la Conformité l’examine dès que vous l’envoyez.',
    'suite.hub.next.role_send_auditor.body_approved':
        'Votre identité est approuvée : la Conformité examine votre licence ICPAR dès que vous l’envoyez.',
    'suite.hub.next.role_review_business.body_approved':
        'La Conformité examine votre entreprise. Nous vous écrivons dès la décision.',
    'suite.hub.next.role_review_auditor.body_approved':
        'La Conformité examine votre licence ICPAR. Nous vous écrivons dès la décision.',
    'suite.hub.next.role_reapply.title':
        'Refaites une demande quand vous êtes prêt',
    'suite.hub.next.role_reapply.body':
        'Corrigez vos informations et envoyez une nouvelle demande.',
    'suite.hub.next.role_switch_business.title':
        'Votre compte passe en Entreprise',
    'suite.hub.next.role_switch_business.body':
        'Vous pourrez alors demander un financement. Préparez 12 mois de relevés bancaires pour gagner du temps.',
    'suite.hub.next.role_switch_auditor.title':
        'Votre compte passe en Auditeur',
    'suite.hub.next.role_switch_auditor.body':
        'Vous pourrez alors recevoir des missions d’audit dans les districts que vous choisissez.',
    'suite.hub.next.investor_ready.title': 'Parcourez les offres ouvertes',
    'suite.hub.next.investor_ready.body':
        'Votre compte est prêt. Ouvrez Investisseur pour voir les entreprises qui lèvent des fonds.',
    'suite.hub.next.business_ready.title': 'Ouvrir Entreprise',
    'suite.hub.next.business_ready.body':
        'Votre entreprise est approuvée. Ouvrez Entreprise pour demander un financement.',
    'suite.hub.next.auditor_ready.title': 'Ouvrir Auditeur',
    'suite.hub.next.auditor_ready.body':
        'Vous êtes Partenaire d’audit actif. Ouvrez Auditeur pour voir vos missions.',
    'suite.hub.done.title': 'Terminé',
    'suite.hub.done.account': 'Compte créé',
    'suite.hub.done.email': 'E-mail vérifié',
    'suite.hub.done.two_factor': 'Connexion à deux facteurs activée',
    'suite.hub.done.kyc_sent': 'Vérification d’identité envoyée',
    'suite.hub.done.kyc_approved': 'Identité vérifiée',
    'suite.hub.done.role_sent_business': 'Demande d’entreprise envoyée',
    'suite.hub.done.role_sent_auditor': 'Demande d’auditeur envoyée',
    'suite.hub.done.role_approved_business': 'Entreprise approuvée',
    'suite.hub.done.role_approved_auditor': 'Licence ICPAR vérifiée',
    'suite.hub.step.role_institution': 'Vérification de l’institution',
    'suite.hub.step.open_institution': 'Investir pour l’institution',
    'suite.hub.action.role_changes_institution.title':
        'La Conformité demande des modifications à votre demande d’institution',
    'suite.hub.action.role_rejected_institution.title':
        'Votre demande d’institution n’a pas été approuvée',
    'suite.hub.action.role_continue_institution.title':
        'Terminez votre demande d’institution',
    'suite.hub.next.role_send_institution.title':
        'Envoyez votre demande d’institution',
    'suite.hub.next.role_send_institution.body':
        'La Conformité l’examine une fois votre identité approuvée.',
    'suite.hub.next.role_send_institution.body_approved':
        'Votre identité est approuvée : la Conformité l’examine dès son envoi.',
    'suite.hub.next.role_review_institution.title':
        '{company} est en cours d’examen',
    'suite.hub.next.role_review_institution.body':
        'La Conformité l’examine une fois votre identité approuvée. Nous vous écrivons dès la décision.',
    'suite.hub.next.role_review_institution.body_approved':
        'La Conformité examine l’institution. Nous vous écrivons dès la décision.',
    'suite.hub.next.role_switch_institution.title':
        'Vous investissez pour l’institution',
    'suite.hub.next.role_switch_institution.body':
        'Ensuite, vous ouvrez Investisseur pour alimenter le portefeuille de l’institution et investir pour elle.',
    'suite.hub.next.institution_ready.title': 'Investir pour l’institution',
    'suite.hub.next.institution_ready.body':
        'L’institution est approuvée. Ouvrez Investisseur pour alimenter son portefeuille et investir.',
    'suite.hub.done.role_sent_institution': 'Demande d’institution envoyée',
    'suite.hub.done.role_approved_institution': 'Institution approuvée',
    'suite.hub.flash.role_title_institution':
        'Votre demande d’institution nécessite des modifications',
    'suite.hub.recent.title': 'Mises à jour récentes',
    'suite.hub.recent.empty':
        'Les mises à jour de la Conformité s’affichent ici.',
    'suite.hub.recent.emailed': 'Envoyé par e-mail',
    'suite.hub.help.title': 'Besoin d’aide ?',
    'suite.hub.help.body': 'Notre équipe répond sous 1 jour ouvré.',
    'suite.hub.help.contact': 'Contacter le support',
    'suite.hub.flash.label': 'Urgent',
    'suite.hub.flash.source': 'Conformité · {time}',
    'suite.hub.flash.position': '{index} sur {total}',
    'suite.hub.flash.previous': 'Précédent',
    'suite.hub.flash.next': 'Suivant',
    'suite.hub.flash.later': 'Plus tard',
    'suite.hub.flash.details': 'Voir le détail',
    'suite.hub.flash.kyc_title':
        'Votre vérification d’identité doit être modifiée',
    'suite.hub.flash.role_title_business':
        'Votre demande d’entreprise doit être modifiée',
    'suite.hub.flash.role_title_auditor':
        'Votre demande d’auditeur doit être modifiée',
    'suite.hub.flash.body_items':
        'La Conformité a signalé : {items}. Corrigez-les pour que l’examen se termine.',
    'suite.hub.flash.body':
        'La Conformité l’a renvoyée. Corrigez-la pour que l’examen se termine.',
    'suite.app.open': "Ouvrir l'application →",
    'suite.app.browse': 'Voir les offres →',
    'suite.app.request_access': "Demander l'accès →",
    'suite.app.add_access': 'Commencer à investir →',
    'suite.app.request_sent': 'Demande envoyée ✓',
    'suite.app.request_sent_summary':
        'L’équipe Rozine a reçu votre demande et vous contactera.',
    'suite.app.verify_first': 'Vérifiez d’abord votre identité →',
    'suite.app.unavailable_reason.business_on_record':
        'Votre accès Entreprise est déjà enregistré chez Rozine. Contactez le support Rozine pour le modifier.',
    'suite.app.unavailable_reason.auditor_account':
        'Les auditeurs partenaires ne peuvent pas avoir un autre rôle Rozine : ce compte Auditeur ne peut donc pas demander l’accès Entreprise.',
    'suite.app.unavailable_reason.auditor_on_record':
        'Votre accès Auditeur est déjà enregistré chez Rozine. Contactez le support Rozine pour le modifier.',
    'suite.app.unavailable_reason.auditor_only_role':
        'Les auditeurs partenaires ne peuvent pas avoir un autre rôle Rozine : ce compte ne peut donc pas demander l’accès Auditeur.',
    'suite.app.unavailable': 'Indisponible avec votre accès actuel',
    'admin.kyc.checks.blocked.IDENTITY_VERIFIED_FOR_ANOTHER_PERSON':
        'Numéro de pièce déjà vérifié pour une autre personne',
    'admin.kyc.blocked.IDENTITY_VERIFIED_FOR_ANOTHER_PERSON':
        'Ce numéro de pièce est déjà vérifié pour une autre personne, il ne peut donc pas être approuvé. Renvoyez la vérification pour que la personne contrôle la pièce indiquée.',
    'admin.kyc.blocked.IDENTITY_VERIFIED_FOR_ANOTHER_PERSON_reason':
        'Le numéro de pièce indiqué est déjà vérifié sur un autre compte. Vérifiez-le et renvoyez votre demande.',
    'admin.kyc.checks.blocked.SCREENING_MATCH':
        'Correspondance possible avec une liste de sanctions ou de PPE',
    'admin.kyc.blocked.SCREENING_MATCH':
        'Une correspondance possible avec une liste de sanctions ou de PPE bloque cette vérification. La Conformité la lève dans Exceptions avant toute approbation ; si la correspondance est réelle, renvoyez la vérification.',
    'admin.kyc.screening.title': 'Filtrage sanctions et PPE',
    'admin.kyc.screening.match': '{list} : {entry}',
    'admin.kyc.screening.list.UN': 'Liste de sanctions de l’ONU',
    'admin.kyc.screening.list.OFAC': 'Liste de sanctions OFAC',
    'admin.kyc.screening.list.EU': 'Liste de sanctions de l’UE',
    'admin.kyc.screening.list.PEP':
        'Liste des personnes politiquement exposées',
    'admin.kyc.screening.status.open': 'Ouverte dans Exceptions',
    'admin.kyc.screening.status.confirmed': 'Correspondance confirmée',
    'role.apply.people.share_number':
        'Indiquez la part en chiffres, par exemple 25 ou 25,5.',
    'suite.app.switch.kyc_fix_summary':
        'Votre demande est chez Conformité. Elle pourra être approuvée dès que vous aurez corrigé ce qui a été demandé sur votre vérification d’identité.',
    'suite.app.switch.kyc_fix': 'Corriger votre vérification d’identité →',
    'admin.role_applications.status.resubmitted': 'Renvoyée pour examen',
    'role.apply.people.pick_director':
        'Un administrateur est-il aussi propriétaire ? Choisissez-le :',
    'role.apply.people.add_other_owner':
        '+ Ajouter un propriétaire qui n’est pas administrateur',
    'role.apply.people.director_badge': 'Administrateur',
    'role.apply.people.total': 'Parts déclarées : {total} % sur 100 %',
    'role.apply.people.total_over':
        'Les parts dépassent 100 %. Réduisez une part.',
    'role.apply.people.full':
        'Les parts atteignent 100 %, vous ne pouvez plus ajouter de propriétaire.',
    'role.apply.people.share_range': 'Indiquez une part entre 25 et 100.',
    'admin.role_applications.kyc_first':
        'Approuvez d’abord le KYC du demandeur (page Utilisateurs). Puis approuvez cette demande.',
    'admin.role_applications.declared_yes': 'confirmé',
    'admin.role_applications.declared_no': 'non confirmé',
    'kyc.rail.steps': 'Étapes',
    'kyc.rail.step_of': 'Étape {current} sur {total}',
    'kyc.rail.privacy_title': 'Vos documents restent privés',
    'kyc.rail.privacy_body':
        'Les fichiers que vous envoyez sont chiffrés, et seule la Conformité de Rozine peut les ouvrir.',
    'kyc.rail.next_title': 'Et ensuite',
    'kyc.rail.next_body':
        'L’équipe Conformité de Rozine examine ce que vous envoyez. Si quelque chose doit changer, elle indique précisément quoi, et vous ne corrigez que cela.',
    'admin.role_applications.resent_title':
        'Renvoyée après votre demande de modifications',
    'admin.role_applications.resent_body': 'Vous avez demandé ceci le {date} :',
    'admin.role_applications.item_changed': 'Modifié',
    'admin.role_applications.item_unchanged': 'Non modifié',
    'admin.role_applications.business.confirm_title':
        'Approuver et intégrer {name} ?',
    'admin.role_applications.business.confirm_body':
        "Cela crée l'entreprise avec {name} comme représentant ; ce sera son seul rôle, à la place d'investisseur s'il l'est. Indiquez pourquoi dans la note.",
    'admin.role_applications.auditor.confirm_title':
        'Approuver {name} comme auditeur ?',
    'admin.role_applications.auditor.confirm_body':
        "Cela accrédite {name} comme auditeur, son seul rôle, à la place d'investisseur s'il l'est. Indiquez pourquoi dans la note.",
    'admin.role_applications.confirm_unchanged':
        '{count} éléments que vous avez demandé de modifier n’ont pas été modifiés.',
    'admin.role_applications.confirm_unchanged_one':
        '1 élément que vous avez demandé de modifier n’a pas été modifié.',
    'admin.role_applications.confirm_note':
        'Écrivez une note ci-dessus pour approuver.',
    'admin.role_applications.company': 'Entreprise',
    'admin.role_applications.rep_name': 'Représentant',
    'admin.role_applications.rep_title': "Fonction dans l'entreprise",
    'admin.role_applications.rep_phone': 'Téléphone du représentant',
    'admin.role_applications.pep_title':
        'Une personne politiquement exposée est déclarée',
    'admin.role_applications.pep_body':
        "Faites une vigilance renforcée avant d'approuver : vérifiez l'origine des fonds et du patrimoine, et notez ce que vous avez vérifié.",
    'admin.role_applications.pep_confirm':
        "J'ai effectué une vigilance renforcée sur cette personne.",
    'admin.role_applications.saves_one': ', puis 1 enregistrement du demandeur',
    'admin.role_applications.saves':
        ', puis {count} enregistrements du demandeur',
    'role.apply.review.unchanged_title':
        "Vous n'avez pas encore modifié ces éléments",
    'role.apply.review.unchanged_body':
        "La conformité vous a demandé de les modifier. Renvoyez seulement s'ils sont déjà corrects.",
    'role.apply.document.resolution_needed':
        "Requise : vous n'êtes pas inscrit comme administrateur.",
    'admin.kyc.checks.title': 'Contrôles automatiques',
    'admin.kyc.check.id_birth_year':
        "L'année de naissance dans le numéro d'identité correspond à la date de naissance",
    'admin.kyc.check.passport_format':
        'Le numéro de passeport a 6 à 12 lettres ou chiffres',
    'admin.kyc.check.passed': 'Réussi',
    'admin.kyc.check.flagged': 'À vérifier',
    'admin.kyc.fact.age': 'Âge',
    'admin.kyc.fact.age_value': '{age} ans',
    'admin.kyc.decide_in_users':
        'Le KYC est approuvé ou refusé dans la page Utilisateurs.',
    'admin.kyc.open_in_users': 'Ouvrir dans Utilisateurs',
    'admin.role_applications.business.title': 'Demandes d’entreprise (KYB)',
    'admin.role_applications.business.caption':
        'Investisseurs demandant à devenir représentant d’entreprise ou à investir pour une institution. Examinez l’entreprise, ses personnes et ses documents, puis décidez ici.',
    'admin.role_applications.business.kicker': 'Demande entreprise',
    'admin.role_applications.business.approve': 'Approuver et intégrer',
    'admin.role_applications.auditor.title': 'Demandes d’auditeur',
    'admin.role_applications.auditor.caption':
        'Investisseurs demandant à devenir auditeur. Vérifiez le certificat ICPAR dans le registre, puis décidez ici.',
    'admin.role_applications.auditor.kicker': 'Demande auditeur',
    'admin.role_applications.auditor.approve': 'Approuver et accréditer',
    'admin.role_applications.institution.confirm_title':
        'Autoriser {person} à investir pour {name} ?',
    'admin.role_applications.institution.confirm_body':
        '{name} reste Investisseur et investit désormais pour l’institution, selon son engagement mensuel. Notez ce que vous avez vérifié.',
    'admin.role_applications.institution.title':
        'Demandes d’investisseurs institutionnels',
    'admin.role_applications.institution.caption':
        'Investisseurs demandant à investir pour une institution.',
    'admin.role_applications.institution.kicker':
        'Demande d’investisseur institutionnel',
    'admin.role_applications.institution.approve': 'Approuver l’institution',
    'admin.role_applications.institution.badge': 'Investisseur institutionnel',
    'admin.role_applications.institution.name_differs':
        'Écrit autrement que le nom enregistré, {name}.',
    'admin.role_applications.institution.declared':
        'Automatise sa distribution selon ses propres règles',
    'admin.role_applications.institution.not_declared': 'Non confirmé',
    'admin.role_applications.tabs': 'Statut des demandes',
    'admin.role_applications.tab.submitted': 'En attente',
    'admin.role_applications.tab.changes_requested': 'Renvoyées',
    'admin.role_applications.tab.approved': 'Approuvées',
    'admin.role_applications.tab.rejected': 'Rejetées',
    'admin.role_applications.empty.submitted': 'Rien en attente d’examen.',
    'admin.role_applications.empty.changes_requested':
        'Aucune demande renvoyée.',
    'admin.role_applications.empty.approved':
        'Aucune demande approuvée pour l’instant.',
    'admin.role_applications.empty.rejected': 'Aucune demande rejetée.',
    'admin.role_applications.kyc_approved': 'KYC approuvé',
    'admin.role_applications.kyc_pending': 'KYC en attente',
    'admin.role_applications.review': 'Examiner',
    'admin.role_applications.sent_on': 'Envoyée le {date}',
    'admin.role_applications.drawer_label': 'Demande de {name}',
    'admin.role_applications.status.draft': 'Brouillon',
    'admin.role_applications.status.submitted': 'En attente d’examen',
    'admin.role_applications.status.changes_requested':
        'Renvoyée pour modifications',
    'admin.role_applications.status.approved': 'Approuvée',
    'admin.role_applications.status.rejected': 'Rejetée',
    'admin.role_applications.identity': 'KYC du demandeur',
    'admin.role_applications.kyc.none': 'Non commencé',
    'admin.role_applications.kyc.draft': 'Commencé, non envoyé',
    'admin.role_applications.kyc.submitted': 'Envoyé, en attente d’approbation',
    'admin.role_applications.kyc.approved': 'Approuvé',
    'admin.role_applications.kyc.rejected': 'Renvoyé',
    'admin.role_applications.open_kyc': 'Ouvrir dans Utilisateurs →',
    'admin.role_applications.two_factor_on':
        'L’authentification à deux facteurs est activée.',
    'admin.role_applications.two_factor_off':
        'L’authentification à deux facteurs est désactivée.',
    'admin.role_applications.representative':
        '{name} postule comme {title} ({phone}).',
    'admin.role_applications.before_approval': 'Avant de pouvoir approuver',
    'admin.role_applications.incomplete': 'Manquant ou invalide : {fields}',
    'admin.role_applications.decision': 'Décision',
    'admin.role_applications.note': 'Note au demandeur',
    'admin.role_applications.note_hint':
        'Une note est requise pour refuser. Pour renvoyer, cochez les éléments à modifier ; la note est facultative. Approuver en fait le seul rôle du demandeur, à la place d’Investisseur s’il l’est.',
    'admin.role_applications.note_hint_institution':
        'Une note est requise pour refuser. Pour renvoyer, cochez les éléments à modifier ; la note est facultative. Approuver laisse le demandeur Investisseur, investissant pour l’institution.',
    'admin.role_applications.reject': 'Rejeter',
    'admin.role_applications.more': 'Demander plus',
    'admin.revision.legend': 'Que doit modifier le demandeur ?',
    'admin.revision.group.details': 'Informations personnelles et photos',
    'admin.revision.group.company': 'Entreprise',
    'admin.revision.group.people': 'Personnes',
    'admin.revision.group.licence': 'Licence ICPAR',
    'admin.revision.group.coverage': 'Couverture',
    'admin.revision.group.institution': 'Engagement et compte',
    'admin.revision.group.documents': 'Documents',
    'admin.revision.note_label': 'Ce qu’il faut corriger dans {item}',
    'admin.revision.note_placeholder': 'Ce qu’il faut corriger (facultatif)',
    'admin.revision.ask_title': 'Demander des modifications',
    'admin.revision.ask_body':
        'Cochez chaque élément que le demandeur doit modifier. Il les voit signalés sur son formulaire et reçoit un e-mail et une notification.',
    'admin.revision.send_one': 'Renvoyer avec 1 élément',
    'admin.revision.send_many': 'Renvoyer avec {count} éléments',
    'admin.role_applications.approving': 'Approbation…',
    'admin.role_applications.history': 'Historique',
    'suite.app.business.switch':
        'Levez des fonds pour votre entreprise. Ajoutez les informations et documents de l’entreprise (KYB) pour passer en Entreprise.',
    'suite.app.auditor.switch':
        'Auditez les entreprises cotées. Ajoutez votre licence ICPAR et vos zones pour passer en Auditeur.',
    'suite.app.switch.one_role':
        'Un compte n’a qu’un rôle à la fois. Votre autre demande est chez la Conformité.',
    'suite.app.switch.held_business':
        'Un compte n’a qu’un rôle à la fois, et le vôtre est Entreprise.',
    'suite.app.switch.held_institution':
        'Un compte n’a qu’un rôle à la fois, et le vôtre investit pour une institution.',
    'suite.institution.prompt':
        'Vous investissez pour un fonds de pension, une société de capital-risque, un assureur ou une autre institution ?',
    'suite.institution.apply': 'Postuler comme investisseur institutionnel →',
    'suite.institution.under_review':
        'Votre demande d’investisseur institutionnel est en cours d’examen par la Conformité.',
    'suite.app.switch.held_auditor':
        'Un compte n’a qu’un rôle à la fois, et le vôtre est Auditeur.',
    'suite.app.switch.under_review_summary':
        'Votre demande est chez notre équipe Conformité. Nous vous dirons quand elle aura été examinée.',
    'suite.app.switch.asked_summary':
        'La Conformité demande quelques modifications. Ouvrez votre demande pour voir quoi corriger.',
    'suite.app.switch.start': 'Passer à ce rôle →',
    'suite.app.switch.continue': 'Continuer votre demande →',
    'suite.app.switch.fix': 'Corriger et renvoyer →',
    'suite.app.switch.under_review': 'En cours d’examen',
    'role.choice.title': 'Choisissez votre rôle',
    'role.choice.kicker': 'Votre rôle',
    'role.choice.subtitle':
        'Tout le monde commence comme Investisseur. Vous pouvez passer à un autre rôle. Un compte n’a qu’un rôle à la fois.',
    'role.choice.current': 'Actuel',
    'role.choice.investor_approved':
        'Votre vérification d’identité est approuvée.',
    'role.choice.investor_pending':
        'Votre vérification d’identité est envoyée et en cours d’examen.',
    'role.choice.business.title': 'Représentant d’entreprise',
    'role.choice.business.body':
        'Levez des fonds pour une entreprise que vous représentez. Vous ajoutez l’immatriculation, les personnes et les documents de l’entreprise (KYB).',
    'role.choice.business.start': 'Postuler comme entreprise',
    'role.choice.auditor.title': 'Auditeur',
    'role.choice.auditor.body':
        'Auditez chaque mois les entreprises cotées. Vous ajoutez votre certificat d’exercice ICPAR et les districts couverts.',
    'role.choice.auditor.start': 'Postuler comme auditeur',
    'role.choice.kyc_note':
        'Vous pouvez envoyer votre demande maintenant. La Conformité l’approuve une fois votre vérification d’identité approuvée.',
    'role.choice.kyc_link': 'Voir votre vérification d’identité',
    'role.apply.kicker_business': 'Demande entreprise',
    'role.apply.kicker_auditor': 'Demande auditeur',
    'role.apply.progress': 'Progression de la demande',
    'role.apply.step.company.title': 'Votre entreprise',
    'role.apply.step.company.subtitle':
        'Tel qu’enregistré au RDB. Nous vérifions ces informations dans le registre RDB.',
    'role.apply.step.people.title': 'Personnes',
    'role.apply.step.people.subtitle':
        'Vous, les administrateurs et toute personne détenant 25 % ou plus.',
    'role.apply.step.documents.title': 'Documents',
    'role.apply.step.documents.subtitle':
        'Des copies lisibles des documents de l’entreprise et de la pièce d’identité de chaque personne.',
    'role.apply.step.licence.title': 'Licence ICPAR',
    'role.apply.step.licence.subtitle':
        'Votre adhésion ICPAR et votre certificat d’exercice en cours.',
    'role.apply.step.coverage.title': 'Zones et conflits',
    'role.apply.step.coverage.subtitle':
        'Où vous pouvez auditer, et votre indépendance.',
    'role.apply.step.review.title': 'Vérifier et envoyer',
    'role.apply.step.review.subtitle':
        'Vérifiez vos réponses puis envoyez-les à notre équipe Conformité.',
    'role.apply.company.rdb_code': 'Code entreprise RDB',
    'role.apply.company.rdb_code_hint': '9 chiffres, sur votre certificat RDB',
    'role.apply.company.legal_name': 'Nom enregistré',
    'role.apply.company.tin': 'NIF (TIN)',
    'role.apply.company.tin_hint': '9 chiffres, de la RRA',
    'role.apply.company.company_type': 'Type d’entreprise',
    'role.apply.company_type.private_limited': 'SARL',
    'role.apply.company_type.public_limited': 'SA',
    'role.apply.company_type.cooperative': 'Coopérative',
    'role.apply.company_type.partnership': 'Société de personnes',
    'role.apply.company_type.other': 'Autre',
    'role.apply.company.incorporated': 'Date de constitution',
    'role.apply.company.district': 'District',
    'role.apply.company.sector': 'Secteur',
    'role.apply.company.address': 'Adresse du siège',
    'role.apply.company.phone': 'Téléphone de l’entreprise',
    'role.apply.people.your_title': 'Votre fonction dans l’entreprise',
    'role.apply.people.your_phone': 'Votre téléphone',
    'role.apply.people.authorised':
        'Je suis autorisé(e) à agir pour cette entreprise sur Rozine.',
    'role.apply.people.directors': 'Administrateurs',
    'role.apply.people.no_major_owner':
        'Personne ne détient ni ne contrôle 25 % ou plus de cette institution (par exemple un fonds de pension, un assureur ou une banque cotée). Ses administrateurs sont les personnes qui la contrôlent.',
    'role.apply.people.owners': 'Propriétaires de 25 % ou plus',
    'role.apply.people.full_name': 'Nom complet',
    'role.apply.people.national_id': 'Carte d’identité',
    'role.apply.people.passport': 'Passeport',
    'role.apply.people.id_number': 'Numéro de pièce',
    'role.apply.people.nationality': 'Nationalité',
    'role.apply.people.share': 'Part (%)',
    'role.apply.people.pep':
        'Occupe ou a occupé une fonction publique importante (PPE)',
    'role.apply.people.remove': 'Retirer',
    'role.apply.people.add_director': '+ Ajouter un administrateur',
    'role.apply.people.add_owner': '+ Ajouter un propriétaire',
    'role.apply.document.rdb_certificate': 'Certificat d’immatriculation RDB',
    'role.apply.document.tin_certificate': 'Certificat NIF (RRA)',
    'role.apply.document.articles': 'Statuts',
    'role.apply.document.shareholder_register': 'Registre des actionnaires',
    'role.apply.document.board_resolution':
        'Résolution du conseil vous désignant',
    'role.apply.document.practising_certificate': 'Certificat d’exercice ICPAR',
    'role.apply.document.person_id': 'Pièce d’identité de {name}',
    'role.apply.document.optional':
        'Facultatif. Requis si vous n’êtes pas administrateur.',
    'role.apply.document.staff_only': 'Seule notre équipe Conformité les voit.',
    'role.apply.document.formats': 'PDF, JPG ou PNG, 10 Mo maximum chacun.',
    'role.apply.document.replace': 'Remplacer',
    'role.apply.document.tap': 'Touchez pour téléverser',
    'role.apply.document.view': 'Voir',
    'role.apply.licence.membership': 'Numéro de membre ICPAR',
    'role.apply.licence.certificate': 'Numéro du certificat d’exercice',
    'role.apply.licence.valid_until': 'Valable jusqu’au',
    'role.apply.licence.firm': 'Cabinet d’audit (facultatif)',
    'role.apply.coverage.districts': 'Districts que vous couvrez',
    'role.apply.coverage.conflicts': 'Indépendance',
    'role.apply.coverage.no_conflicts':
        'Je n’ai aucun intérêt financier ou familial dans une entreprise cotée sur Rozine.',
    'role.apply.coverage.will_declare':
        'Je déclarerai tout conflit avant d’accepter un audit.',
    'role.apply.coverage.ethics':
        'Je respecte le code de déontologie de l’ICPAR.',
    'role.apply.review.kyc_pending_title':
        'Votre vérification d’identité est encore en examen',
    'role.apply.review.kyc_pending_body':
        'Vous pouvez l’envoyer maintenant. La Conformité l’approuve une fois votre identité approuvée.',
    'role.apply.review.uploaded': 'Téléversés',
    'role.apply.review.declare_business':
        'Je confirme que ces informations sont exactes et complètes, et que je peux agir pour cette entreprise.',
    'role.apply.review.declare_auditor':
        'Je confirme que ces informations sont exactes et que ma licence est en cours de validité.',
    'role.apply.blockers.title': 'Avant que la Conformité change votre rôle',
    'role.apply.blocker.INVESTOR_WALLET_BALANCE':
        'Retirez l’argent de votre portefeuille Investisseur.',
    'role.apply.blocker.INVESTOR_MONEY_MOVING':
        'Attendez la fin de vos dépôts et retraits.',
    'role.apply.blocker.INVESTOR_COMMITMENTS':
        'Vos investissements en cours doivent d’abord se clôturer.',
    'role.apply.blocker.INVESTOR_HOLDINGS':
        'Vous détenez encore des investissements. Ils doivent d’abord être remboursés ou vendus.',
    'role.apply.blocker.INVESTOR_MARKET_ORDERS':
        'Annulez vos ordres de marché ouverts.',
    'role.apply.two_factor.title': 'Activez l’authentification à deux facteurs',
    'role.apply.two_factor.body':
        'Les auditeurs doivent protéger leur compte par l’authentification à deux facteurs avant d’envoyer leur demande.',
    'role.apply.two_factor.action': 'Ouvrir les paramètres de sécurité',
    'role.apply.asked_for_more': 'La Conformité demande des modifications',
    'role.apply.flag.change': 'La Conformité vous demande de modifier ceci.',
    'role.apply.flag.note': 'Conformité : {note}',
    'role.apply.flag.list_title': 'Modifiez ceci, puis renvoyez :',
    'role.apply.flag.still_editable':
        'Vous pouvez aussi changer toute autre réponse avant de renvoyer.',
    'role.apply.rejected': 'Votre dernière demande n’a pas été approuvée',
    'role.apply.send': 'Envoyer à la Conformité',
    'role.apply.sending': 'Envoi…',
    'role.apply.continue': 'Enregistrer et continuer',
    'role.apply.saving': 'Enregistrement…',
    'role.apply.waiting_uploads': 'En attente de la fin des téléversements…',
    'role.apply.choose': 'Choisir…',
    'role.apply.edit': 'Modifier',
    'role.apply.back_home': 'Retour à l’accueil',
    'role.apply.review_state.title': 'Demande envoyée',
    'role.apply.review_state.business':
        'Notre équipe Conformité vérifie votre entreprise. Vous restez Investisseur jusqu’à l’approbation.',
    'role.apply.review_state.auditor':
        'Notre équipe Conformité vérifie votre licence. Vous restez Investisseur jusqu’à l’approbation.',
    'role.choice.institution.title': 'Investisseur institutionnel',
    'role.choice.institution.body':
        'Investissez pour un fonds de pension, un fonds de capital-risque, une banque ou une autre institution. Vous ajoutez son immatriculation, ses dirigeants, son compte bancaire et une distribution mensuelle d’au moins 30 M RWF.',
    'role.choice.institution.start': 'Postuler pour une institution',
    'role.apply.kicker_institution': 'Demande d’investisseur institutionnel',
    'role.apply.step.institution.title': 'Engagement et compte',
    'role.apply.step.institution.subtitle':
        'Ce que l’institution distribue chaque mois, et le compte bancaire à son nom.',
    'role.apply.institution.type': 'Type d’institution',
    'role.apply.institution.type.pension_fund': 'Fonds de pension',
    'role.apply.institution.type.venture_capital': 'Capital-risque',
    'role.apply.institution.type.asset_manager': 'Gestionnaire d’actifs',
    'role.apply.institution.type.insurer': 'Assureur',
    'role.apply.institution.type.bank': 'Banque',
    'role.apply.institution.type.corporate_treasury': 'Trésorerie d’entreprise',
    'role.apply.institution.type.other': 'Autre',
    'role.apply.institution.monthly_commitment': 'Distribution mensuelle (RWF)',
    'role.apply.institution.monthly_commitment_hint':
        'Au moins {amount} RWF par mois',
    'role.apply.institution.month': 'mois',
    'role.apply.institution.account': 'Compte bancaire de l’institution',
    'role.apply.institution.bank_name': 'Banque',
    'role.apply.institution.account_number': 'Numéro de compte',
    'role.apply.institution.account_name': 'Titulaire du compte',
    'role.apply.institution.account_name_hint':
        'Doit être le nom enregistré : {name}',
    'role.apply.institution.declarations': 'Comment l’institution investit',
    'role.apply.institution.automates':
        'L’institution distribuera {amount} RWF chaque mois via Auto-Deploy et approvisionnera son compte pour chaque mois.',
    'role.apply.institution.own_rules':
        'L’institution fixe ses propres règles et plafonds d’investissement. Rozine ne recommande aucune entreprise.',
    'role.apply.document.authorisation_letter':
        'Lettre ou résolution du conseil vous autorisant à agir pour l’institution',
    'role.apply.document.bank_letter':
        'Lettre de la banque confirmant que le compte est au nom de l’institution',
    'role.apply.review.declare_institution':
        'Je confirme que ces informations sont exactes et complètes, et que je peux agir pour cette institution.',
    'role.apply.review_state.institution':
        'Notre équipe Conformité vérifie l’institution. Vous restez Investisseur et investissez pour elle une fois approuvée.',
    'role.apply.review_state.sent': 'Demande envoyée',
    'role.apply.review_state.kyc': 'Vérification d’identité approuvée',
    'role.apply.review_state.compliance': 'Décision de la Conformité',
    'suite.request_access.business.title': 'Demander l’accès Entreprise',
    'suite.request_access.business.body':
        'Indiquez l’entreprise pour laquelle vous souhaitez lever des fonds. L’équipe Rozine vérifie l’entreprise et vous, en tant que représentant, avant d’ouvrir l’accès Entreprise.',
    'suite.request_access.business.organization': 'Nom de l’entreprise',
    'suite.request_access.business.reference':
        'Code RDB de l’entreprise (facultatif)',
    'suite.request_access.auditor.title': 'Demander l’accès Auditeur',
    'suite.request_access.auditor.body':
        'Les partenaires d’audit sont des comptables agréés. L’équipe Rozine vérifie votre licence ICPAR avant d’ouvrir l’accès Auditeur. Un compte Auditeur ne peut ni investir ni lever des fonds.',
    'suite.request_access.auditor.organization': 'Cabinet d’audit (facultatif)',
    'suite.request_access.auditor.reference': 'Numéro de licence ICPAR',
    'suite.request_access.phone': 'Numéro de téléphone (facultatif)',
    'suite.request_access.note':
        'Informations utiles pour l’équipe (facultatif)',
    'suite.request_access.submit': 'Envoyer la demande',
    'suite.request_access.sending': 'Envoi…',
    'suite.request_access.cancel': 'Annuler',
    'suite.app.investor.add':
        "Ajoutez l'accès Investisseur à votre identité vérifiée. Aucune nouvelle vérification d'identité.",
    'suite.add_investor.title': "Ajouter l'accès Investisseur",
    'suite.add_investor.body':
        'Votre identité est déjà vérifiée pour votre compte Entreprise : elle ne vous sera pas redemandée. Lisez et acceptez les conditions Investisseur pour commencer à investir.',
    'suite.add_investor.accept':
        'Continuer vaut acceptation de ces conditions Investisseur.',
    'suite.add_investor.confirm': "Ajouter l'accès Investisseur",
    'suite.add_investor.cancel': 'Annuler',
    'suite.add_investor.network_error':
        "Nous n'avons pas pu ajouter l'accès Investisseur. Vérifiez votre connexion et réessayez.",
    'suite.add_investor.terms_changed':
        'Les conditions Investisseur ont changé. Actualisez votre accès et relisez-les.',
    'suite.add_investor.unavailable':
        "L'accès Investisseur ne peut pas être ajouté ici à ce compte. Actualisez votre accès ou contactez Rozine.",
    'suite.app.investor.preview':
        "Parcourez dès maintenant les offres ouvertes. L'investissement s'ouvre une fois votre identité vérifiée.",
    'suite.app.investor.title': 'Investisseur',
    'suite.app.investor.description':
        'Découvrez des entreprises vérifiées, investissez, suivez vos rendements.',
    'suite.app.business.title': 'Entreprise',
    'suite.app.business.description':
        'Levez des capitaux, rendez compte chaque mois aux investisseurs.',
    'suite.app.auditor.title': 'Auditeur',
    'suite.app.auditor.description':
        'Vérifiez sur site, auditez les rapports, percevez un rendement.',
    'suite.blocker.action.verify_email': 'Vérifier votre e-mail →',
    'suite.blocker.action.verify_identity': 'Vérifier votre identité →',
    'suite.blocker.action.contact': 'Contacter le support Rozine →',
    'suite.blocker.EMAIL_VERIFICATION_REQUIRED.title':
        "Vérifiez d'abord votre e-mail",
    'suite.blocker.EMAIL_VERIFICATION_REQUIRED.body':
        'Confirmez le lien que nous vous avons envoyé, puis vos applications apparaîtront ici.',
    'suite.blocker.IDENTITY_NOT_LINKED.title':
        "Votre identité n'est pas encore configurée",
    'suite.blocker.IDENTITY_NOT_LINKED.body':
        "Votre connexion n'est liée à aucune identité vérifiée ; aucune application ne peut encore s'ouvrir.",
    'suite.blocker.IDENTITY_VERIFICATION_PENDING.body':
        "Votre vérification d'identité est entre les mains de notre équipe Conformité. Vous pourrez investir dès qu'elle sera confirmée.",
    'suite.blocker.IDENTITY_VERIFICATION_REQUIRED.title': 'Prêt à investir ?',
    'suite.blocker.PARTY_AUTHORITY_REQUIRED.title':
        'Un pouvoir de signature est requis',
    'suite.blocker.PARTY_AUTHORITY_REQUIRED.body':
        "Ce compte d'organisation nécessite un signataire vérifié avant qu'une application puisse s'ouvrir.",
    'suite.blocker.ROLE_MEMBERSHIP_INVALID.title':
        'Votre compte nécessite une intervention',
    'suite.blocker.ROLE_MEMBERSHIP_INVALID.body':
        "L'une de vos adhésions n'a pas pu être lue. Le support peut la corriger.",
    'suite.blocker.ROLE_MEMBERSHIP_CONFLICT.title':
        'Ces applications ne peuvent pas être combinées',
    'suite.blocker.ROLE_MEMBERSHIP_CONFLICT.body':
        "Un partenaire d'audit ne peut pas aussi investir ou lever des fonds sur Rozine. Le support vous aidera à choisir.",

    'business.auth.wordmark': 'rozine',
    'business.auth.for_business': 'Pour les entreprises',
    'business.auth.rdb_verified': 'Vérifié par le RDB',
    'business.auth.secure': 'Sécurisé',
    'business.auth.please_wait': 'Veuillez patienter…',
    'business.auth.login.head_title': 'Connexion entreprise',
    'business.auth.login.title': 'Bon retour',
    'business.auth.login.subtitle':
        'Connectez-vous à votre tableau de bord émetteur.',
    'business.auth.login.email_label': 'E-mail professionnel',
    'business.auth.login.email_placeholder': 'vous@entreprise.rw',
    'business.auth.login.password_label': 'Mot de passe',
    'business.auth.login.password_placeholder': '••••••••',
    'business.auth.login.submit': 'Se connecter',
    'business.auth.login.switch_prompt': 'Nouveau sur Rozine ?',
    'business.auth.login.switch_action': 'Enregistrer une entreprise',
    'business.auth.register.head_title': 'Enregistrer votre entreprise',
    'business.auth.register.title': 'Enregistrez votre entreprise',
    'business.auth.register.subtitle':
        'Vérifiez votre entreprise auprès du Rwanda Development Board.',
    'business.auth.register.code_label': "Code d'entreprise RDB",
    'business.auth.register.code_placeholder': '102938475',
    'business.auth.register.rdb_note':
        'Nous vérifions votre entreprise directement auprès du Rwanda Development Board — aucune connexion personnelle requise.',
    'business.auth.register.matched': '✓ Entreprise trouvée au RDB',
    'business.auth.register.name_label': "Nom enregistré de l'entreprise",
    'business.auth.register.name_placeholder': 'ex. Karongi Freight Ltd',
    'business.auth.register.code_sent':
        "Saisissez le code à 6 chiffres envoyé au téléphone et à l'e-mail enregistrés pour cette entreprise au RDB.",
    'business.auth.register.otp_label': 'Code à usage unique',
    'business.auth.register.otp_placeholder': 'Code à 6 chiffres',
    'business.auth.register.resend': 'Renvoyer le code',
    'business.auth.register.verify_company': "Vérifier le code d'entreprise",
    'business.auth.register.verifying_company': 'Vérification auprès du RDB…',
    'business.auth.register.verify_code': 'Vérifier et continuer',
    'business.auth.register.verifying_code': 'Vérification du code…',
    'business.auth.register.switch_prompt': 'Déjà enregistré ?',
    'business.auth.register.switch_action': 'Se connecter',

    'common.currency.rwf': 'RWF',
    'app.nav.label': "Navigation de l'application",
    'app.nav.launcher': 'Lanceur',
    'app.nav.off': 'Désactivé',
    'app.read_failure.server':
        "Rozine n'a pas pu charger cette page pour l'instant. Ce que vous avez déjà envoyé n'est pas affecté.",
    'app.read_failure.network':
        'Impossible de joindre Rozine. Vérifiez votre connexion, puis réessayez.',
    'app.read_failure.retry': 'Réessayer',
    'app.connectivity.offline':
        "Vous êtes hors ligne. Ce qui s'affiche peut ne plus être à jour, et rien ne peut être envoyé avant le retour de la connexion.",
    'business.nav.home': 'Accueil',
    'business.nav.reports': 'Rapports',
    'business.nav.readiness': 'Préparation',
    'business.nav.market': 'Marché',
    'business.nav.profile': 'Profil',
    'business.readiness.title': 'Préparation',
    'business.readiness.subtitle':
        'Comment votre entreprise progresse vers le marché des capitaux, au rythme de sa taille. Vous seul voyez cette page.',
    'business.readiness.stage.0': 'Avant Fondation',
    'business.readiness.stage.1': 'Étape 1 · Fondation',
    'business.readiness.stage.2': 'Étape 2 · Croissance',
    'business.readiness.stage.3': 'Étape 3 · Expansion',
    'business.readiness.stage.4': 'Étape 4 · Marché',
    'business.readiness.stage_pending': 'Étape pas encore fixée',
    'business.readiness.status.building': 'En construction',
    'business.readiness.status.ready': 'Prête',
    'business.readiness.vmr': 'Revenu mensuel vérifié',
    'business.readiness.vmr_basis':
        'La moyenne de vos 3 derniers rapports mensuels publiés.',
    'business.readiness.reports_needed': {
        one: 'Votre étape est fixée dès que 3 rapports mensuels sont publiés. Encore {count}.',
        other: 'Votre étape est fixée dès que 3 rapports mensuels sont publiés. Encore {count}.',
    },
    'business.readiness.pending.up': {
        one: '{count} mesure indique déjà {stage}. L’étape monte après {needed} mesures d’affilée, avec 2 des 3 derniers mois au même niveau.',
        other: 'Vos {count} dernières mesures indiquent {stage}. L’étape monte après {needed} mesures d’affilée, avec 2 des 3 derniers mois au même niveau.',
    },
    'business.readiness.pending.down': {
        one: '{count} mesure indique déjà {stage}. L’étape ne descend qu’après {needed} mesures d’affilée, avec 2 des 3 derniers mois au même niveau.',
        other: 'Vos {count} dernières mesures indiquent {stage}. L’étape ne descend qu’après {needed} mesures d’affilée, avec 2 des 3 derniers mois au même niveau.',
    },
    'business.readiness.next':
        '{stage} commence à {threshold} par mois : encore {gap}.',
    'business.readiness.next_reached':
        '{stage} commence à {threshold} par mois. Votre moyenne y est : maintenez-la {needed} mesures d’affilée.',
    'business.readiness.top': 'Vous êtes à l’étape la plus haute.',
    'business.readiness.ready_rule':
        'Vous êtes prête quand chaque exigence due est remplie, que vos trois indicateurs restent dans la cible 3 rapports d’affilée et que vous réussissez les modules essentiels de l’Académie pour votre étape.',
    'business.readiness.guidance.title': 'Conseils du mois',
    'business.readiness.guidance.rule':
        'Après chaque rapport publié, chaque indicateur est comparé à l’objectif de votre étape, avec une action.',
    'business.readiness.guidance.empty':
        'Vos conseils commencent dès qu’un mois pour lequel vous avez envoyé vos chiffres est vérifié dans un rapport publié.',
    'business.readiness.guidance.record_gap': 'Écart de tenue',
    'business.readiness.guidance.forecast_error': 'Erreur de prévision',
    'business.readiness.guidance.on_target': 'Dans l’objectif',
    'business.readiness.guidance.off_target': 'Hors objectif',
    'business.readiness.guidance.value': {
        one: '{value} % sur le {count} dernier mois. Objectif : {target} % au plus.',
        other: '{value} % sur les {count} derniers mois. Objectif : {target} % au plus.',
    },
    'business.readiness.guidance.bias.over':
        'Vos prévisions ont dépassé l’argent réellement reçu.',
    'business.readiness.guidance.bias.under':
        'Vos prévisions sont restées sous l’argent réellement reçu.',
    'business.readiness.guidance.record_gap.keep':
        'Continuez à noter chaque vente et chaque paiement dans vos livres le jour même.',
    'business.readiness.guidance.record_gap.fix':
        'Notez chaque vente en espèces et chaque paiement dans vos livres le jour même, et gardez chaque reçu.',
    'business.readiness.guidance.forecast_error.keep':
        'Continuez à partir de votre moyenne vérifiée et des commandes que vous détenez par écrit.',
    'business.readiness.guidance.forecast_error.fix':
        'Partez de votre moyenne vérifiée pour la prévision du mois prochain, et n’ajoutez que les commandes que vous détenez par écrit.',
    'business.academy.title': 'Académie',
    'business.academy.intro':
        'Des leçons courtes pour votre étape. Chaque module est une série de cartes, puis un test de {questions} questions. {pass} bonnes réponses suffisent.',
    'business.academy.core_title': 'Modules de base pour {stage}',
    'business.academy.preview_title': 'Aperçu de {stage}',
    'business.academy.preview_body':
        'Cartes seulement. Le test s’ouvre quand vous atteignez cette étape.',
    'business.academy.cards': {
        one: '{count} carte',
        other: '{count} cartes',
    },
    'business.academy.state.open': 'Test ouvert',
    'business.academy.state.passed': 'Réussi',
    'business.academy.state.waiting': 'Nouvel essai dès le {date}',
    'business.academy.state.preview': 'Aperçu',
    'business.academy.best': 'Meilleur score : {score} sur {total}',
    'business.academy.syllabus':
        'Académie : {passed} modules de base réussis sur {total} pour votre étape.',
    'business.academy.open': 'Ouvrir l’Académie',
    'business.academy.back': 'Retour',
    'business.academy.flashcards': 'Cartes',
    'business.academy.card_progress': 'Carte {current} sur {total}',
    'business.academy.show_back': 'Voir la réponse',
    'business.academy.previous': 'Précédente',
    'business.academy.start_test': 'Commencer le test',
    'business.academy.stars': {
        one: '{count} étoile',
        other: '{count} étoiles',
    },
    'business.academy.progress': 'Progression',
    'business.academy.term': 'Carte',
    'business.academy.flip_hint': 'Touchez la carte pour la retourner.',
    'business.academy.still_learning': 'À revoir',
    'business.academy.got_it': 'Je sais',
    'business.academy.feedback.known': 'Bravo ! +1 étoile',
    'business.academy.feedback.learning':
        'Pas de souci. Cette carte reviendra à la fin.',
    'business.academy.practice_round': {
        one: 'Révision : encore {count} carte',
        other: 'Révision : encore {count} cartes',
    },
    'business.academy.skip_to_test': 'Passer au test',
    'business.academy.deck_done_title': 'Paquet terminé !',
    'business.academy.deck_done_body':
        'Vous connaissiez {known} cartes sur {total} du premier coup.',
    'business.academy.deck_done_ready':
        'Vous êtes prêt pour le test : {count} questions, {pass} bonnes réponses suffisent.',
    'business.academy.deck_done_revise':
        'Revenez à ces cartes quand vous voulez réviser.',
    'business.academy.restart_cards': 'Revoir les cartes',
    'business.academy.back_to_academy': 'Retour à l’Académie',
    'business.academy.back_to_cards': 'Retour aux cartes',
    'business.academy.go_to_question': 'Aller à la question {current}',
    'business.academy.next_question': 'Question suivante',
    'business.academy.review_answers': 'Vérifier les réponses',
    'business.academy.review_title': 'Vérifiez vos réponses',
    'business.academy.unanswered': 'Pas encore répondu',
    'business.academy.change': 'Modifier',
    'business.academy.change_answer': 'Modifier la réponse {current}',
    'business.academy.ready_to_send':
        'Tout est répondu. Envoyez quand vous êtes prêt.',
    'business.academy.test_title': 'Test',
    'business.academy.test_intro':
        'Répondez aux {count} questions. {pass} bonnes réponses suffisent.',
    'business.academy.question': 'Question {current} sur {total}',
    'business.academy.left': {
        one: 'Il reste {count} question.',
        other: 'Il reste {count} questions.',
    },
    'business.academy.send': 'Envoyer les réponses',
    'business.academy.sending': 'Envoi…',
    'business.academy.result.passed': 'Réussi avec {score} sur {total}.',
    'business.academy.result.waiting':
        'Non réussi : {score} sur {total}. Le test rouvre le {date} CAT avec de nouvelles questions.',
    'business.academy.missed.title': {
        one: 'Vous avez manqué {count} question. Révisez-la avant votre prochain essai :',
        other: 'Vous avez manqué {count} questions. Révisez-les avant votre prochain essai :',
    },
    'business.academy.missed.help':
        'Les réponses se trouvent dans les fiches ci-dessous. Le prochain test tire à nouveau ses questions.',
    'business.academy.result.open':
        'Non réussi : {score} sur {total}. Votre prochain test est prêt ci-dessous.',
    'business.academy.note.passed':
        'Vous avez réussi ce module. Ses cartes restent ici pour réviser.',
    'business.academy.note.preview':
        'Ce module fait partie de l’étape suivante. Son test s’ouvre quand vous l’atteignez.',
    'business.readiness.milestones.title': 'Étapes vers le marché des capitaux',
    'business.readiness.milestones.rule':
        'Chaque étape est franchie automatiquement dès que toutes ses conditions sont remplies. Les conditions que Rozine ne mesure pas encore sont indiquées en attente.',
    'business.readiness.milestones.bond.title': 'Parcours obligataire',
    'business.readiness.milestones.bond.summary':
        'Remplissez toutes les conditions et Rozine prépare votre dossier de préparation obligataire.',
    'business.readiness.milestones.bond.reached':
        'Toutes les conditions sont remplies. Rozine prépare votre dossier de préparation obligataire.',
    'business.readiness.milestones.clinic.title':
        'Orientation vers l’Investment Clinic de la RSE',
    'business.readiness.milestones.clinic.summary':
        'Remplissez toutes les conditions et Rozine peut vous orienter vers l’Investment Clinic de la Bourse du Rwanda, avec votre accord. Les orientations commencent une fois l’accord entre Rozine et la RSE signé.',
    'business.readiness.milestones.clinic.reached':
        'Toutes les conditions sont remplies. Rozine vous oriente, avec votre accord, une fois son accord avec la RSE signé.',
    'business.readiness.milestones.condition.stage': 'Étape 3 ou 4',
    'business.readiness.milestones.condition.ready_6_months':
        'Prête pendant 6 mois consécutifs',
    'business.readiness.milestones.condition.ready_12_months':
        'Prête pendant 12 mois consécutifs',
    'business.readiness.milestones.condition.notes_on_time':
        '3 billets de trésorerie Rozine ou plus, chaque échéance encaissée à sa date',
    'business.readiness.milestones.condition.audited_statements':
        'États financiers annuels audités déposés',
    'business.readiness.milestones.condition.limited_company':
        'Une société à responsabilité limitée',
    'business.readiness.milestones.condition.trading_3_years':
        '3 ans d’activité ou plus',
    'business.readiness.milestones.condition.no_proceedings':
        'Aucune procédure judiciaire majeure',
    'business.readiness.milestones.state.met': 'Remplie',
    'business.readiness.milestones.state.not_met': 'Non remplie',
    'business.readiness.milestones.state.pending': 'En attente',
    'business.readiness.stages': 'Les quatre étapes',
    'business.readiness.stage_from': 'À partir de {amount} par mois',
    'business.readiness.current': 'Actuelle',
    'business.readiness.months': 'Mois pris en compte',
    'business.readiness.months_empty':
        'Aucun rapport mensuel publié pour l’instant.',
    'business.readiness.requirements': 'Exigences',
    'business.readiness.requirements_rule':
        'Votre taille fixe ces exigences. Votre CPA confirme chacune lors de la visite mensuelle.',
    'business.readiness.requirement.status.not_triggered': 'Pas encore',
    'business.readiness.requirement.status.due': 'Due',
    'business.readiness.requirement.status.overdue': 'En retard',
    'business.readiness.requirement.status.met': 'Remplie',
    'business.readiness.requirement.status.lapsed': 'Expirée',
    'business.readiness.requirement.due_by': {
        one: 'À remplir d’ici le {date} · {count} jour restant',
        other: 'À remplir d’ici le {date} · {count} jours restants',
    },
    'business.readiness.requirement.lapsed_by': {
        one: 'À remplir de nouveau d’ici le {date} · {count} jour restant',
        other: 'À remplir de nouveau d’ici le {date} · {count} jours restants',
    },
    'business.readiness.requirement.overdue_line':
        'En retard depuis le {date}. Votre prochaine levée attend qu’elle soit remplie.',
    'business.readiness.requirement.met_on': 'Confirmée le {date}',
    'business.readiness.requirement.met_entry':
        'Vérifiée à votre arrivée sur Rozine',
    'business.readiness.requirement.applies_entry':
        'S’applique dès la publication de votre audit d’entrée',
    'business.readiness.requirement.applies_stage': 'S’applique dès {stage}',
    'business.readiness.requirement.applies_headcount':
        'S’applique dès {count} employés',
    'business.readiness.requirement.C1.title': 'Impôts et RSSB à jour',
    'business.readiness.requirement.C1.detail':
        'Attestation fiscale et cotisations RSSB à jour.',
    'business.readiness.requirement.F1.title':
        'Argent de l’entreprise sur ses comptes',
    'business.readiness.requirement.F1.detail':
        'Tout l’argent de l’entreprise passe par des comptes à son nom, et au moins 90 % du revenu vérifié y est traçable.',
    'business.readiness.requirement.F2.title': 'Comptable qualifié',
    'business.readiness.requirement.F2.detail':
        'Un comptable qualifié, salarié ou sous contrat, et un logiciel comptable utilisé.',
    'business.readiness.requirement.F3.title': 'Responsable financier',
    'business.readiness.requirement.F3.detail':
        'Un responsable financier qualifié à temps plein (CPA, ACCA ou équivalent, au moins 3 ans) et des comptes de gestion mensuels.',
    'business.readiness.requirement.F4.title': 'Audit externe',
    'business.readiness.requirement.F4.detail':
        'Un audit annuel selon l’IFRS pour les PME par un auditeur ICPAR autre que votre CPA Rozine, et des paiements préparés et approuvés par des personnes différentes.',
    'business.readiness.requirement.P1.title': 'Contrat pour chaque employé',
    'business.readiness.requirement.P1.detail':
        'Un contrat écrit et une immatriculation RSSB pour chaque employé.',
    'business.readiness.requirement.P2.title': 'Responsable RH et politique',
    'business.readiness.requirement.P2.detail':
        'Un responsable RH désigné ou un prestataire RH sous contrat, et une politique RH écrite.',
    'business.readiness.requirement.G1.title': 'Conseil d’administration',
    'business.readiness.requirement.G1.detail':
        'Un conseil d’au moins 2 administrateurs se réunissant chaque trimestre avec procès-verbal, et une délégation de paiement écrite.',
    'business.readiness.requirement.G2.title': 'Administrateur indépendant',
    'business.readiness.requirement.G2.detail':
        'Au moins un administrateur indépendant, un code de gouvernance et un registre des parties liées.',
    'business.market.title': 'Aperçu du marché',
    'business.market.subtitle':
        'Comment vos billets de trésorerie se comportent sur le marché secondaire.',
    'business.market.tile.demand': 'DEMANDE',
    'business.market.tile.price': 'PRIX SECONDAIRE MOYEN',
    'business.market.tile.volume': 'VOLUME (7 J)',
    'business.market.tile.liquidity': 'SCORE DE LIQUIDITÉ',
    'business.market.chart': 'Prix secondaire',
    'business.market.range': 'Période du prix',
    'business.market.range_7d': '7 J',
    'business.market.range_14d': '14 J',
    'business.market.range_30d': '30 J',
    'business.market.chart_empty':
        'Aucune transaction secondaire pour le moment.',
    'business.market.high': 'PLUS HAUT',
    'business.market.low': 'PLUS BAS',
    'business.market.notes': 'Vos billets de trésorerie sur le marché',
    'business.market.notes_empty_title':
        "Aucun de vos billets de trésorerie ne s'échange encore",
    'business.market.notes_empty_body':
        "Les billets de trésorerie revendus par les investisseurs avant l'échéance apparaîtront ici avec leur prix.",
    'business.home.head_title': 'Accueil',
    'business.home.wallet_balance': 'Solde du portefeuille',
    'business.home.deposit': 'Déposer',
    'business.home.withdraw': 'Retirer',
    'business.home.notifications': 'Notifications',
    'business.home.notifications_unread': 'Notifications, {count} non lues',
    'business.home.company_code': 'RDB {code}',
    'business.home.rozine_rating': 'Note interne Rozine',
    'business.rating.pending': 'Audit en attente',
    'business.rating.pending_hint': 'Noté après votre premier mois audité',
    'business.rating.pending_next':
        "Votre note interne apparaît dès que votre premier rapport mensuel est audité. Nous vous prévenons à l'ouverture de votre audit, pour que vous prépariez les pièces du mois.",
    'business.rating.band.strong': 'Solide',
    'business.rating.band.stable': 'Stable',
    'business.rating.band.weak': 'Faible',
    'business.rating.band.distressed': 'En difficulté',
    'business.home.raising_now': 'Levée en cours',
    'business.waitlist.kicker': 'Sur la liste d’attente',
    'business.waitlist.title': 'Numéro {position} · début prévu le {date}',
    'business.waitlist.body':
        'L’argent des investisseurs finance d’abord les levées déjà approuvées, les nouvelles entreprises entrent donc à tour de rôle. La visite de votre partenaire d’audit est réservée quand votre tour vient. Vous ne payez rien pendant l’attente.',
    'business.waitlist.leave': 'Quitter la liste d’attente',
    'business.home.funded_progress': 'Progression du financement de {title}',
    'business.home.raised_of': '{raised} sur {target}',
    'business.home.investors_link': '{count} investisseurs ›',
    'business.today.title': "Aujourd'hui",
    'business.today.subtitle': 'Ce qui requiert votre attention maintenant.',
    'business.today.approved.kicker': 'Demande approuvée',
    'business.today.approved.sub':
        'Payez les frais de demande de {fee} pour la publier aux investisseurs.',
    'business.today.approved.cta': 'Payer et publier',
    'business.today.approved.sub_free':
        'Publiez-la auprès des investisseurs. Aucuns frais de publication.',
    'business.today.approved.cta_free': 'Publier',
    'business.today.scheduled.kicker': 'Levée programmée',
    'business.today.scheduled.sub': 'Ouverture prévue le {date}',
    'business.today.scheduled.sub_unknown':
        'En attente d’argent des investisseurs · {pct} % prêt',
    'business.today.scheduled.cta': 'Voir',
    'business.today.cosign.kicker': 'Rapport d’audit prêt',
    'business.today.cosign.sub':
        "Votre expert-comptable l'a scellé. Lisez les constats. Il n'y a rien à signer.",
    'business.today.cosign.cta': 'Examiner le rapport',
    'business.today.cosign.sign_sub':
        "Votre expert-comptable l'a scellé. Lisez les constats avant de cosigner.",
    'business.today.cosign.sign_cta': 'Examiner et cosigner',
    'business.today.cosign.due':
        'Contestez avant le {date} · {hours} h restantes',
    'business.today.signature.kicker': 'Signature requise',
    'business.today.signature.sub':
        'Votre signature est requise avant que cette demande puisse être soumise.',
    'business.today.signature.cta': 'Examiner et signer',
    'business.today.awaiting.kicker': 'En attente de signatures',
    'business.today.awaiting.sub': 'En attente de la signature de {names}.',
    'business.today.awaiting.cta': 'Ouvrir la demande',
    'business.today.declined.kicker': 'Demande refusée',
    'business.today.declined.sub':
        'Au-delà de votre capacité approuvée — contactez-nous avant de soumettre à nouveau.',
    'business.today.declined.cta': 'Voir pourquoi',
    'business.today.disbursement.kicker': 'Levée terminée',
    'business.today.disbursement.cta': 'Confirmer le décaissement',
    'business.today.audit.kicker': "Période d'audit",
    'business.today.audit.title': 'Audit de {month}',
    'business.today.audit.sub_open':
        "Votre CPA passe après la fin du mois · scellé d'ici le {sealed}",
    'business.today.audit.sub_closing':
        "Le mois se termine dans {days} jours · scellé d'ici le {sealed}",
    'business.today.audit.cta': 'Se préparer',
    'business.today.repayment.kicker': 'Prochain remboursement',
    'business.today.repayment.sub': '{note} · Échéance le {date}',
    'business.today.repayment.cta': 'Ouvrir les remboursements',
    'business.today.visit_ready.kicker': 'Préparez la visite de ce mois',
    'business.today.visit_ready.sub':
        'Votre CPA passe entre le {from} et le {by}.',
    'business.today.visit_ready.cta': 'Ouvrir la liste',
    'business.today.blocked.kicker': 'Demande en attente',
    'business.today.blocked.untitled': 'Votre demande',
    'business.today.blocked.sub.UNDERWRITING_EVIDENCE_REQUIRED':
        'Vos relevés doivent être vérifiés par un Audit Partner avant de continuer.',
    'business.today.blocked.sub.VERIFIED_HISTORY_INSUFFICIENT':
        'Il faut davantage de mois de relevés vérifiés avant de continuer.',
    'business.today.blocked.sub.STATEMENTS_OUT_OF_DATE':
        'Vos derniers relevés vérifiés datent de plus de 45 jours. Téléversez les relevés du mois dernier pour continuer.',
    'business.today.blocked.sub.OBLIGATION_EVIDENCE_REQUIRED':
        'Rozine vérifie l’échéancier de vos prêts existants. Rien n’est attendu de vous pour l’instant.',
    'business.today.blocked.sub.STATEMENT_REVIEW_PENDING':
        'Un Audit Partner examine vos derniers relevés. Rien n’est attendu de vous pour l’instant.',
    'business.today.blocked.sub.POLICY_INPUT_REQUIRED':
        'Rozine doit d’abord vérifier votre historique de crédit et vos prêts en cours. Rien ne vous est demandé.',
    'business.today.blocked.sub.RESTRICTION_ACTIVE':
        'Une restriction sur votre compte bloque cette demande pour le moment.',
    'business.today.blocked.sub.other':
        'Un point demande votre attention avant de continuer.',
    'business.today.blocked.cta': 'Voir ce qui manque',
    'business.today.caught_up.title': 'Vous êtes à jour',
    'business.today.caught_up.body':
        'Aucun remboursement ni action en attente. Nous vous préviendrons dès que quelque chose vous concernera.',
    'business.capital.title': 'Votre capital',
    'business.capital.subtitle':
        'Votre historique complet, sur tous vos billets de trésorerie.',
    'business.capital.active_notes': '{count} active(s)',
    'business.capital.active_and_repaying':
        '{active} active(s) · {repaying} en remboursement',
    'business.capital.repaying_notes': '{count} en remboursement',
    'business.capital.about': 'À propos de {label}',
    'business.capital.close': 'Fermer',
    'business.capital.raised.label': 'Levé',
    'business.capital.raised.about':
        'Capital total levé auprès des investisseurs sur tous les billets de trésorerie que vous avez émis sur Rozine.',
    'business.capital.investors.label': 'Investisseurs',
    'business.capital.investors.about':
        'Investisseurs distincts qui soutiennent vos billets de trésorerie. Quiconque a investi dans plusieurs de vos billets de trésorerie est compté une fois.',
    'business.capital.repaid.label': 'Remboursé',
    'business.capital.repaid.about':
        'Capital et rendements remboursés aux investisseurs sur tous vos billets de trésorerie à ce jour.',
    'business.capital.on_time.label': 'À temps',
    'business.capital.on_time.about':
        "Part de vos remboursements prévus effectués à ou avant l'échéance, depuis le début.",
    'business.note.title': 'Vos billets de trésorerie',
    'business.note.filter_label':
        'Filtrer les billets de trésorerie par statut',
    'business.note.filter.draft': 'Brouillon',
    'business.note.filter.active': 'Active',
    'business.note.filter.repaying': 'En remboursement',
    'business.note.filter.failed': 'Échouée',
    'business.note.filter.archived': 'Archivée',
    'business.note.status.draft': 'Brouillon',
    'business.note.status.active': 'Active',
    'business.note.status.funded': 'Financée',
    'business.note.status.repaying': 'En remboursement',
    'business.note.status.completed': 'Remboursée',
    'business.note.status.failed': 'Échouée',
    'business.note.funded': 'financé',
    'business.note.investors': '{count} investisseurs',
    'business.note.continue_application': 'Reprendre la demande',
    'business.note.empty.title': 'Aucun billet de trésorerie avec ce statut',
    'business.note.empty.body':
        'Lancez une levée pour financer votre entreprise.',
    'business.grow.title': 'Croître',
    'business.grow.subtitle': 'Levez davantage quand vous êtes prêt.',
    'business.grow.headroom': 'Marge disponible',
    'business.grow.headroom_body':
        'Vous pouvez encore lever ce montant maintenant.',
    'business.grow.headroom_body_none':
        'Aucune nouvelle levée n’est encore possible : le montant restant est inférieur à la levée minimale.',
    'business.grow.headroom_body_waiting':
        'Le maximum de votre prochaine levée, dès son ouverture.',
    'business.grow.apply': 'Demander une levée',

    'business.apply.head_title': 'Demander une levée',
    'business.apply.label': 'Demande de levée',
    'business.apply.close': 'Fermer',
    'business.apply.back': 'Retour',
    'business.apply.progress': 'Progression de la demande',
    'business.apply.step_of': 'Étape {step} sur {total}',
    'business.apply.continue': 'Continuer',
    'business.apply.saving': 'Enregistrement…',
    'business.apply.submit': 'Signer la demande',
    'business.apply.submitting': 'Signature…',
    'business.apply.incomplete': 'Terminez cette étape pour continuer',
    'business.apply.business.title': 'Entreprise et finances',
    'business.apply.business.subtitle':
        'À partir de votre certificat RDB et de vos relevés bancaires et mobile money vérifiés. Vérifiez — si tout est correct, continuez.',
    'business.apply.business.rdb_verified': '✓ Vérifié par le RDB',
    'business.apply.business.statements_verified': '✓ Relevés vérifiés',
    'business.apply.business.policy_check_next':
        'Ensuite, Rozine doit vérifier votre historique de crédit actuel et vos prêts en cours. Vous n’avez rien à faire, et cette page se met à jour une fois que c’est fait.',
    'business.apply.business.active': '● Active',
    'business.apply.business.established': 'Fondée en {year}',
    'business.apply.business.standing': 'Situation financière',
    'business.apply.business.statements_badge': 'Relevés vérifiés',
    'business.apply.business.period': {
        one: '{from} – {through} · {count} mois',
        other: '{from} – {through} · {count} mois',
    },
    'business.apply.business.partial_year': {
        one: '{year} · {count} mois',
        other: '{year} · {count} mois',
    },
    'business.apply.business.revenue': "Chiffre d'affaires",
    'business.apply.business.costs': 'Coûts',
    'business.apply.business.net_profit': 'Trésorerie d’exploitation nette',
    'business.apply.business.existing_debt': 'Dette existante',
    'business.apply.business.crb_verified': '✓ Vérifié par le CRB',
    'business.apply.business.year_by_year': 'Année par année',
    'business.apply.business.capacity': 'Capacité approuvée',
    'business.apply.business.capacity_basis':
        '· trésorerie × couverture des stocks',
    'business.apply.business.capacity_pending': 'Audit en attente',
    'business.apply.business.capacity_body':
        'La plus grande levée que la trésorerie de votre entreprise peut supporter selon la couverture de stocks vérifiée. Chaque offre est calibrée dans cette limite.',
    'business.apply.raise.title': 'Votre levée',
    'business.apply.raise.subtitle':
        'Fixez vos conditions et présentez-vous aux investisseurs.',
    'business.apply.raise.fundraise': '1 · Levée',
    'business.apply.raise.note_title':
        'Titre du billet de trésorerie · objet de la levée',
    'business.apply.raise.note_title_placeholder':
        'ex. Entrepôt frigorifique, Extension de flotte…',
    'business.apply.raise.note_title_help':
        'Nommez le projet précis que les investisseurs financent.',
    'business.apply.raise.target': 'Objectif de levée (RWF)',
    'business.apply.raise.term': 'Durée',
    'business.apply.raise.term_months': '{months} mois',
    'business.apply.raise.rate': 'Taux',
    'business.apply.raise.rate_info': 'Comment ce rendement est calculé',
    'business.apply.raise.rate_how': 'Comment votre taux est fixé',
    'business.apply.raise.rate_one_charge':
        'Les intérêts sont fixes pour toute la durée. Votre offre indique les éventuels frais de plateforme et le montant versé.',
    'business.apply.raise.rate_yours': 'Votre note interne',
    'business.apply.raise.rate_rated': 'Notée {band}',
    'business.apply.raise.rate_best': 'Meilleure note, 3 mois',
    'business.apply.raise.rate_best_detail': 'Meilleur taux sur Rozine',
    'business.apply.raise.rate_term_detail':
        'Les investisseurs reçoivent {rate} %, votre taux moins l’écart de 2 points',
    'business.apply.raise.rate_term_detail_same':
        'Les investisseurs reçoivent le même taux de {rate} %',
    'business.apply.raise.rate_cap': 'Jamais au-dessus de {cap} %',
    'business.apply.raise.quote_pending':
        'Saisissez un objectif et une durée pour voir votre offre.',
    'business.apply.raise.notes': 'Billets de trésorerie',
    'business.apply.raise.notes_info':
        'À propos des billets de trésorerie Rozine',
    'business.apply.raise.note_unit':
        "Le montant minimum d'investissement est de {price}.",
    'business.apply.raise.term_label': 'Durée · mois de remboursement',
    'business.apply.raise.term_any': '· de {min} à {max}',
    'business.apply.raise.amount_raised': 'Montant levé',
    'business.apply.raise.fee_at_payout':
        'Des frais de plateforme sont déduits lors du versement. Vous remboursez la totalité du montant levé.',
    'business.apply.raise.interest': '+ Intérêts',
    'business.apply.raise.interest_basis':
        '({rate} % forfaitaire · {months} mois)',
    'business.apply.raise.fee_at_payout_amount':
        'Des frais de plateforme de {fee} sont déduits au versement : vous recevez {payout}. Vous remboursez la totalité du montant levé.',
    'business.apply.raise.fee_waived':
        'Aucuns frais de plateforme sur cette levée : vous recevez la totalité des {payout} au versement. Vous remboursez la totalité du montant levé.',
    'business.apply.raise.interest_split':
        'Les investisseurs gagnent {investors}. La marge de {points} points de Rozine, {spread}, est incluse dans chaque échéance.',
    'business.apply.raise.you_repay': 'Vous remboursez',
    'business.apply.raise.per_month': '{amount} / mois',
    'business.apply.raise.first_payment':
        "À partir d'un mois après le financement",
    'business.apply.raise.reserve': 'Réserve de protection des investisseurs',
    'business.apply.raise.reserve_detail':
        'Prélevée sur le coût · rien de plus à payer',
    'business.apply.raise.use_of_funds': 'Utilisation des fonds',
    'business.apply.raise.use.inventory': 'Stocks',
    'business.apply.raise.use.expansion': 'Expansion',
    'business.apply.raise.use.equipment': 'Équipement',
    'business.apply.raise.use.hiring': 'Recrutement',
    'business.apply.raise.use.working_capital': 'Fonds de roulement',
    'business.apply.raise.use.other': 'Autre',
    'business.apply.raise.show_investors': '2 · Montrez qui vous êtes',
    'business.apply.raise.logo': 'Logo',
    'business.apply.raise.photos_help':
        "Ajoutez votre logo et jusqu'à 7 photos — produits, installations, équipe et activités.",
    'business.apply.raise.slot.products': 'Produits',
    'business.apply.raise.slot.facilities': 'Installations',
    'business.apply.raise.slot.team': 'Équipe',
    'business.apply.raise.slot.operations': 'Activités',
    'business.apply.raise.slot.customers': 'Clients',
    'business.apply.raise.slot.impact': 'Impact',
    'business.apply.raise.slot.brand': 'Marque',
    'business.apply.raise.story': '3 · Votre histoire',
    'business.apply.raise.story_prompt':
        'Pourquoi les investisseurs devraient-ils faire confiance à votre entreprise ?',
    'business.apply.raise.story_placeholder':
        "Sebeya Logistics transporte des marchandises en Afrique de l'Est depuis 8 ans...",
    'business.apply.raise.story_count': '{count} / 100 mots',
    'business.apply.review.title': 'Vérifier et signer',
    'business.apply.review.subtitle':
        'Reconnaissez les risques, acceptez les conditions et signez pour soumettre.',
    'business.apply.review.risk_disclosures': 'Informations sur les risques',
    'business.apply.review.agreements': 'Accords',
    'business.apply.review.agree_terms_prefix': "J'accepte les",
    'business.apply.review.agree_privacy_prefix': "J'ai lu la",
    'business.apply.review.document.terms': 'Conditions générales',
    'business.apply.review.document.privacy': 'Note de confidentialité',
    'business.apply.review.read': 'Lire',
    'business.apply.review.document_intro':
        'Rozine · République du Rwanda · version {version}. Un résumé des clauses clés, puis le texte intégral que vous acceptez.',
    'business.apply.review.got_it': 'Compris',
    'business.apply.review.sign_submit': 'Signer et soumettre',
    'business.apply.review.full_name': 'Votre nom complet',
    'business.apply.review.full_name_placeholder': 'Robert Mugisha',
    'business.apply.review.signature': 'Signature numérique',
    'business.apply.review.sign_here': 'Signez ici',
    'business.apply.review.due_on_approval': "Dû à l'approbation",
    'business.apply.review.application_fee': 'Frais de demande',
    'business.apply.review.application_fee_when':
        "Unique, facturés à l'approbation.",
    'business.apply.review.application_fee_free': 'Aucun frais de dossier.',
    'business.apply.review.binding':
        "Votre signature engage légalement l'entreprise aux obligations divulguées. L'identifiant de la demande est attribué à la soumission.",
    'business.apply.approved.title': 'Votre demande est approuvée',
    'business.apply.approved.body':
        'Publiez-la sur le fil des investisseurs pour commencer la levée. Les frais de publication sont offerts.',
    'business.apply.approved.publish': 'Publier sur le fil des investisseurs',
    'business.apply.published.title': 'Votre levée est publiée',
    'business.apply.published.body':
        "Les investisseurs la voient dans le fil et peuvent s'engager dès maintenant.",
    'business.apply.submitted.title': 'Votre demande a été soumise',
    'business.apply.submitted.body':
        "Votre demande est en cours d'examen. Vous serez notifié à chaque étape.",
    'business.apply.submitted.note_id': 'ID du billet de trésorerie · {id}',
    'business.apply.submitted.funded_title': 'Une fois entièrement financée',
    'business.apply.submitted.funded_body':
        "Les fonds arrivent sur le compte bancaire lié de l'entreprise dans les 24 heures suivant la clôture. Ce jour devient votre date d'échéance mensuelle, chaque mois jusqu'au remboursement total.",
    'business.apply.offer.title': 'Votre offre',
    'business.apply.offer.principal': 'Capital',
    'business.apply.offer.instalment': 'Mensualité',
    'business.apply.offer.instalment_value': '{amount} × {count} mois',
    'business.apply.offer.return': 'Rendement des investisseurs',
    'business.apply.offer.return_value': '{amount} ({rate} % fixe)',
    'business.apply.offer.interest': 'Intérêts que vous payez',
    'business.apply.offer.spread': 'Marge de Rozine',
    'business.apply.offer.spread_value': '{amount} ({points} points)',
    'business.apply.offer.waived': 'Commission de plateforme offerte',
    'admin.disbursements.waived':
        'Commission de plateforme offerte. L’entreprise reçoit {payout}.',
    'business.apply.offer.fee': 'Frais de plateforme',
    'business.apply.offer.payout': 'Vous recevez',
    'business.apply.offer.total': 'Total à rembourser',
    'business.apply.offer.sized.requested':
        'Vous levez la totalité des {requested} demandés : ils respectent votre trésorerie, 35 % de votre chiffre d’affaires annuel moins ce que vous devez déjà, et le maximum de 100 M RWF.',
    'business.apply.offer.sized.requested_repeat':
        'Vous levez la totalité des {requested} demandés : ils respectent votre trésorerie, 35 % de votre chiffre d’affaires annuel moins ce que vous devez déjà, {limit} (1,5 fois le dernier billet de trésorerie remboursé en totalité), et le maximum de 100 M RWF.',
    'business.apply.offer.sized.capacity':
        'Calibré selon ce que votre entreprise peut supporter (vous avez demandé {requested}).',
    'business.apply.offer.sized.chosen':
        'Vous avez choisi de lever moins que le montant offert.',
    'business.apply.offer.sized.EXPOSURE_CAPPED':
        'Plafonné à 35 % de votre chiffre d’affaires annuel moins le capital Rozine encore dû (vous avez demandé {requested}).',
    'business.apply.offer.sized.DSCR_SCALED':
        'Calibré pour que votre trésorerie couvre chaque remboursement 1,5 fois (vous avez demandé {requested}).',
    'business.apply.offer.sized.REPEAT_MONTHLY_DSCR_SCALED':
        'Calibré pour que la trésorerie de chaque mois couvre ses remboursements (vous avez demandé {requested}).',
    'business.apply.offer.sized.REPEAT_GROWTH_CAPPED':
        'Plafonné à 1,5 fois le dernier billet de trésorerie remboursé en totalité (vous avez demandé {requested}).',
    'business.apply.offer.sized.PRINCIPAL_MAX_CAPPED':
        'Plafonné au maximum de 100 M RWF par billet de trésorerie (vous avez demandé {requested}).',
    'auditor.sealed.cosign.published': 'Publié',
    'business.audit_cosign.simulated_title':
        'Rapport d’audit publié automatiquement',
    'business.audit_cosign.simulated':
        'Ce rapport de test a été publié immédiatement. L’heure enregistrée marque la fin du délai de vérification simulé. Aucune signature n’est requise.',
    'business.tracker.details': 'Voir les conditions de publication',
    'business.tracker.step.review': 'Examen',
    'business.tracker.step.listing': 'Publication',
    'business.tracker.step.funding': 'Financement',
    'business.tracker.step.settlement': 'Règlement',
    'business.tracker.step.disbursement': 'Décaissement',
    'business.tracker.step.repayment': 'Remboursement',
    'business.tracker.next.audit':
        'Un rapport d’audit à jour est requis avant que l’équipe de Rozine puisse approuver la demande.',
    'business.tracker.next.checks':
        'Un contrôle reste à traiter. Consultez les conditions de publication pour savoir quoi corriger.',
    'business.tracker.next.staff':
        'Les contrôles sont validés. L’équipe de Rozine doit maintenant approuver la demande.',
    'business.tracker.next.map':
        'Votre entreprise doit choisir sa visibilité sur la carte avant la publication.',
    'business.tracker.next.signatory':
        'Un signataire habilité de votre entreprise doit publier la levée.',
    'business.tracker.next.publish':
        'L’équipe a approuvé la demande. Vous pouvez publier la levée pour les investisseurs.',
    'business.tracker.next.scheduled':
        'La levée est en attente. Consultez le calendrier d’ouverture avant de poursuivre.',
    'business.tracker.next.paused':
        'Les nouveaux engagements sont suspendus. Consultez la restriction sur cette levée.',
    'business.tracker.next.live':
        'Les investisseurs peuvent s’engager. Suivez le montant restant à financer dans la levée.',
    'business.tracker.next.reserved':
        'Toutes les unités disponibles sont réservées. Les investisseurs doivent encore confirmer leurs ordres.',
    'business.tracker.next.waiting':
        'Aucune unité disponible. Rozine vérifie les ordres en attente.',
    'business.tracker.next.closing':
        'La période de financement est terminée. Rozine vérifie les derniers engagements.',
    'business.tracker.next.committed':
        'Le montant total est engagé. Rozine doit attendre la fin de tous les délais de rétractation et vérifier le règlement avant le décaissement.',
    'business.tracker.next.funded':
        'Le financement est confirmé. Rozine doit terminer les contrôles de décaissement.',
    'business.tracker.next.sending':
        'Le prestataire de paiement traite le virement à votre entreprise.',
    'business.tracker.next.issued':
        'Votre entreprise a reçu les fonds. Suivez l’échéancier de remboursement de ce titre.',
    'business.tracker.next.repaid':
        'Votre entreprise a intégralement remboursé ce titre. Les versements aux investisseurs sont enregistrés séparément.',
    'business.tracker.next.closed':
        'Cette levée a pris fin sans décaissement. Consultez les détails de clôture.',
    'business.apply.submitted.timeline': 'Avancement de la demande',
    'business.apply.submitted.stage.submitted': 'Soumise',
    'business.apply.submitted.stage.under_review': 'En examen',
    'business.apply.submitted.stage.approved': 'Approuvée',
    'business.apply.submitted.stage.published': 'Publiée',
    'business.apply.submitted.back_home': "Retour à l'accueil",

    'app.skip_to_content': 'Aller au contenu',
    'app.sheet.close': 'Fermer',
    'business.publish.title': 'Publier sur le fil des investisseurs',
    'business.publish.body_fee':
        '{title} a passé la vérification. Payez les frais de demande uniques pour la rendre visible aux investisseurs.',
    'business.publish.body_free':
        '{title} a passé la vérification. Aucuns frais de demande à payer — publiez-la pour la rendre visible aux investisseurs.',
    'business.publish.target': 'Objectif de levée',
    'business.publish.fee': 'Frais de demande',
    'business.publish.pay_with': 'Payer avec',
    'business.publish.source.wallet': 'Portefeuille',
    'business.publish.source.mtn': 'MTN MoMo',
    'business.publish.source.airtel': 'Airtel',
    'business.publish.source.card': 'Carte',
    'business.publish.pay_and_publish': 'Payer et publier',
    'business.publish.publish': 'Publier',
    'business.publish.publishing': 'Publication…',
    'business.publish.not_yet': 'Pas encore',

    'business.onboarding.back': 'Retour',
    'business.onboarding.progress': 'Progression de la configuration',
    'business.onboarding.step_label.confirm': 'ÉTAPE 1 SUR 4 · RDB',
    'business.onboarding.step_label.documents': 'ÉTAPE 2 SUR 4',
    'business.onboarding.step_label.bank': 'ÉTAPE 3 SUR 4',
    'business.onboarding.step_label.finish': 'ÉTAPE 4 SUR 4',
    'business.onboarding.cta.confirm': 'Confirmer et continuer',
    'business.onboarding.cta.documents': 'Continuer',
    'business.onboarding.cta.bank': 'Continuer',
    'business.onboarding.cta.finish': 'Terminer la configuration',
    'business.onboarding.error.certificate':
        "Téléversez et vérifiez votre certificat RDB pour continuer — aucune entreprise n'est publiée sans lui",
    'business.onboarding.error.bank':
        'Liez un compte bancaire professionnel vérifié pour continuer',
    'business.onboarding.confirm.title': 'Confirmez votre entreprise',
    'business.onboarding.confirm.subtitle':
        'Issu du Rwanda Development Board. Vérifiez et confirmez que tout est exact.',
    'business.onboarding.confirm.name': 'Raison sociale',
    'business.onboarding.confirm.company_code': "Code de l'entreprise",
    'business.onboarding.confirm.legal_form': 'Forme juridique',
    'business.onboarding.confirm.registered': 'Immatriculée le',
    'business.onboarding.confirm.status': 'Statut',
    'business.onboarding.confirm.status_active': 'Active',
    'business.onboarding.confirm.status_dormant': 'En sommeil',
    'business.onboarding.confirm.status_deregistered': 'Radiée',
    'business.onboarding.confirm.staff': 'Effectif',
    'business.onboarding.confirm.staff_count': '{count} employés',
    'business.onboarding.confirm.address': 'Adresse du siège',
    'business.onboarding.confirm.industry': 'Secteur',
    'business.onboarding.confirm.auto_detected': '✓ Détecté depuis le RDB',
    'business.onboarding.confirm.industry_help':
        "Nous l'avons déduit de votre immatriculation RDB ({category}). Modifiez-le s'il ne convient pas.",
    'business.onboarding.confirm.management': 'Direction',
    'business.onboarding.confirm.shareholders': 'Actionnaires',
    'business.onboarding.documents.title': 'Certificat RDB, logo et photos',
    'business.onboarding.documents.subtitle':
        "Votre certificat de constitution est obligatoire — rien n'est publié sans lui. Montrez ensuite aux investisseurs qui vous êtes.",
    'business.onboarding.documents.certificate':
        'Certificat de constitution RDB',
    'business.onboarding.documents.certificate_required': 'Obligatoire',
    'business.onboarding.documents.certificate_uploaded': 'Téléversé',
    'business.onboarding.documents.certificate_verified': 'Vérifié',
    'business.onboarding.documents.certificate_drop':
        'Déposez votre certificat RDB (scan PDF ou photo)',
    'business.onboarding.documents.certificate_number': 'Numéro du certificat',
    'business.onboarding.documents.certificate_placeholder': 'RDB/2019/123456',
    'business.onboarding.documents.verify_certificate':
        'Vérifier le certificat',
    'business.onboarding.documents.verifying': 'Vérification…',
    'business.onboarding.documents.certificate_on_file':
        'Certificat enregistré',
    'business.onboarding.documents.logo': 'Logo',
    'business.onboarding.documents.logo_set': 'Logo ajouté',
    'business.onboarding.documents.logo_label': 'Téléverser votre logo',
    'business.onboarding.documents.logo_help':
        'Un logo soigné inspire tout de suite confiance aux investisseurs.',
    'business.onboarding.documents.photos': 'Photos justificatives',
    'business.onboarding.documents.uploaded': 'Téléversée',
    'business.onboarding.bank.title': 'Compte bancaire professionnel',
    'business.onboarding.bank.subtitle':
        "C'est là que vous recevrez les fonds levés. Il doit s'agir d'un compte professionnel rwandais au nom de votre entreprise, avec au moins {count} signataires.",
    'business.onboarding.bank.bank': 'Banque',
    'business.onboarding.bank.select': 'Choisissez votre banque…',
    'business.onboarding.bank.business_account_prefix': "Il s'agit d'un",
    'business.onboarding.bank.business_account': 'compte professionnel',
    'business.onboarding.bank.business_account_suffix':
        " enregistré, pas d'un compte personnel.",
    'business.onboarding.bank.account_name': 'Intitulé du compte',
    'business.onboarding.bank.use_company_name':
        "Utiliser le nom de l'entreprise",
    'business.onboarding.bank.account_number': 'Numéro de compte',
    'business.onboarding.bank.account_number_placeholder': '00012345678',
    'business.onboarding.bank.signatories': 'Signataires',
    'business.onboarding.bank.signatories_count':
        '{selected} choisis · {required}+ requis',
    'business.onboarding.bank.link': 'Lier le compte professionnel',
    'business.onboarding.bank.linking': 'Liaison…',
    'business.onboarding.bank.linked': '✓ Compte bancaire professionnel lié',
    'business.onboarding.bank.locked':
        "Vous ne pouvez lier qu'un seul compte de versement. Pour le modifier plus tard, contactez l'assistance Rozine — cela protège vos fonds contre tout détournement non autorisé.",
    'business.onboarding.finish.title': 'Tout est prêt',
    'business.onboarding.finish.subtitle':
        'Votre espace est prêt. Vérifiez avant de terminer.',
    'business.onboarding.finish.company': 'Entreprise',
    'business.onboarding.finish.rdb': '✓ RDB',
    'business.onboarding.finish.contact': 'Contact',
    'business.onboarding.finish.payout': 'Compte de versement',
    'business.onboarding.finish.setting_up': 'Préparation de votre espace…',

    'business.note.close': "Retour à l'accueil",
    'business.note.back': 'Retour',
    'business.note.tile.outstanding': 'Restant dû',
    'business.note.tile.payments_made': 'Paiements effectués',
    'business.note.tile.investors': 'Investisseurs',
    'business.note.tile.health': 'État des remboursements',
    'business.note.tile.raised': 'Levé',
    'business.note.tile.funded': 'Financé',
    'business.note.tile.closes_in': 'Clôture dans',
    'business.note.payments_made': '{made} / {total}',
    'business.note.health.on_time': 'À jour',
    'business.note.health.late': 'En retard',
    'business.note.pct': '{pct} %',
    'business.note.day': '{count} jour',
    'business.note.days': '{count} jours',
    'business.note.tracker.repayment': 'Suivi des remboursements',
    'business.note.tracker.funding': 'Suivi du financement',
    'business.note.tracker.repaid_pct': '{pct} % remboursé',
    'business.note.tracker.funded_pct': '{pct} % financé',
    'business.note.tracker.repaid': 'Remboursé',
    'business.note.tracker.left_to_pay': 'Reste à payer',
    'business.note.tracker.over_month': 'sur {count} mois',
    'business.note.tracker.over_months': 'sur {count} mois',
    'business.note.tracker.fully_repaid': 'Entièrement remboursé',
    'business.note.tracker.raised': 'Levé',
    'business.note.tracker.left_to_raise': 'Reste à lever',
    'business.note.tracker.closes': 'clôture le {date}',
    'business.note.upcoming': 'Prochain paiement',
    'business.note.due_in_day': 'Échéance le {date} · dans {count} jour',
    'business.note.due_in_days': 'Échéance le {date} · dans {count} jours',
    'business.note.pay': 'Payer',
    'business.note.funded_notice':
        "Entièrement financé le {date}. Rozine prépare votre décaissement — les remboursements mensuels commencent 30 jours après l'arrivée des fonds sur votre compte.",
    'business.note.expired_notice':
        "Cette levée s'est clôturée le {date} sans atteindre {target}. Chaque investisseur a été intégralement remboursé, sans frais.",
    'business.note.photos': 'Photos',
    'business.note.reported_by_business': "Fournies par l'entreprise",
    'business.note.close_photo': 'Fermer la photo',
    'business.note.previous_photo': 'Photo précédente',
    'business.note.next_photo': 'Photo suivante',
    'business.note.trend.title': 'Tendance des performances',
    'business.note.trend.caption': 'Revenu mensuel · état des remboursements',
    'business.note.trend.range': 'Période',
    'business.note.trend.six_months': '6M',
    'business.note.trend.twelve_months': '12M',
    'business.note.trend.hint': 'Touchez une barre pour voir ce mois',
    'business.note.trend.month_on_time':
        "{month} · revenu de {revenue} · paiement à l'heure",
    'business.note.trend.month_late':
        '{month} · revenu de {revenue} · paiement en retard',
    'business.note.trend.high': 'Plus haut',
    'business.note.trend.low': 'Plus bas',
    'business.note.investors.title': 'Investisseurs récents',
    'business.note.investors.view_all': 'Voir les {count} ›',
    'business.note.investors.kind.individual': 'Particulier',
    'business.note.investors.kind.institution': 'Institution',
    'business.note.investors.kind.sacco': 'SACCO',

    'common.ordinal.zero': '{n}',
    'common.ordinal.one': '{n}er',
    'common.ordinal.two': '{n}',
    'common.ordinal.few': '{n}',
    'common.ordinal.many': '{n}',
    'common.ordinal.other': '{n}',
    'business.reports.title': 'Rapports',
    'business.reports.subtitle':
        'Chaque audit éclair et mensuel scellé par votre partenaire d’audit, vérifié sur site.',
    'business.reports.guide.title': 'Comment fonctionnent les audits',
    'business.reports.guide.flash.title':
        'Un audit Flash, à la demande de Rozine',
    'business.reports.guide.flash.body':
        "Avant une levée, ou dès que Rozine a besoin d'une vérification récente, un Audit Partner passe sans prévenir et scelle un rapport Flash sous 24 heures. Vous l'examinez comme un rapport mensuel.",
    'business.reports.guide.opens.title':
        'Chaque mois, rassemblez vos documents',
    'business.reports.guide.opens.body':
        "Entre le 20 et la fin du mois, rassemblez tous vos documents financiers papier et numériques pour l'audit sur place prévu avec votre expert-comptable.",
    'business.reports.guide.visit.title': 'Préparez la visite sur site',
    'business.reports.guide.visit.body_before':
        "L'expert-comptable qui vous est attribué se rend dans vos locaux pour examiner vos documents et rapprocher vos flux de trésorerie, puis scelle le rapport avant le",
    'business.reports.guide.visit.body_after': '.',
    'business.reports.guide.cosign.title': 'Examiner, ou contester',
    'business.reports.guide.cosign.body':
        "Une fois l'audit scellé, vous avez 24 heures pour l'examiner et, si quelque chose est inexact, déposer une contestation avec des contre-preuves. Vous ne le signez pas : sans contestation, le rapport est maintenu. Comme vous ne touchez jamais aux chiffres, le rapport est indépendant — c'est précisément ce que paient les investisseurs.",
    'business.reports.guide.visit.body_undated':
        "L'expert-comptable qui vous est attribué se rend dans vos locaux pour examiner vos documents et rapprocher vos flux de trésorerie, puis scelle le rapport.",
    'business.reports.tabs': 'Statut des rapports',
    'business.reports.tab.verified': 'Publiés',
    'business.reports.tab.in_audit': 'En audit',
    'business.reports.tab.in_audit_cosign': {
        one: 'En audit · {count} à examiner',
        other: 'En audit · {count} à examiner',
    },
    'business.reports.tab.archived': 'Archivés',
    'business.reports.status.verified': 'Vérifié',
    'business.reports.status.in_audit': 'En audit',
    'business.reports.status.awaiting': 'Examiner maintenant',
    'business.reports.status.archived': 'Archivé',
    'business.reports.health.healthy': 'Sain',
    'business.reports.health.watch': 'À surveiller',
    'business.reports.health.at_risk': 'À risque',
    'business.reports.row.filed':
        'Entrées {inflow} · {health} · audité par {auditor}',
    'business.reports.row.in_audit': 'Chez {auditor} · scellé avant le {date}',
    'business.reports.row.awaiting': 'Prêt pour votre examen',
    'business.reports.row.hours_left': {
        one: '{date} · {count} heure restante',
        other: '{date} · {count} heures restantes',
    },
    'business.reports.row.awaiting_by': 'Contestez avant le {date}',
    'business.reports.row.annual': "Synthèse de l'année",
    'business.reports.annual': 'Annuel {year}',
    'business.reports.empty': "Aucun rapport pour l'instant.",
    'business.reports.empty_body':
        'Chaque rapport éclair ou mensuel apparaît ici dès que votre partenaire d’audit l’a scellé.',
    'business.reports.percent': '{value} %',
    'business.reports.count_of': '{count} sur {of}',
    'business.reports.sheet.live': 'Visible par vos investisseurs',
    'business.reports.sheet.archived': 'Dépôt archivé',
    'business.reports.sheet.published':
        'Publié le {date} · vu par {count} investisseurs',
    'business.reports.sheet.filed': 'Déposé le {date} · archivé',
    'business.reports.sheet.inflow': 'Entrées',
    'business.reports.sheet.outflow': 'Sorties',
    'business.reports.sheet.health': 'Santé',
    'business.reports.sheet.recap': 'Ce que lisent les investisseurs',
    'business.reports.sheet.figures': 'Chiffres déposés',
    'business.reports.sheet.audited_by': 'Audité par {name}',
    'business.reports.sheet.disclosure_live':
        "C'est tout ce que vos investisseurs voient pour ce mois. Rien d'autre sur votre entreprise n'est publié.",
    'business.reports.sheet.disclosure_archived':
        'Les dépôts archivés restent à votre dossier mais ne sont plus affichés sur votre page investisseurs.',
    'business.reports.figure.cash_inflow': 'Entrées de trésorerie',
    'business.reports.figure.cash_outflow': 'Sorties de trésorerie',
    'business.reports.figure.net_position': 'Position nette',
    'business.reports.figure.net_margin': 'Marge nette',
    'business.reports.figure.days_cash_on_hand': 'Jours de trésorerie',
    'business.reports.figure.quarters_above_floor':
        'Trimestres au-dessus du plancher de {floor} %',

    'business.profile.title': 'Profil',
    'business.profile.verified': '✓ Vérifiée',
    'business.profile.score': 'Note {score}',
    'business.profile.menu': 'Menu du profil',
    'business.profile.section.company': "Informations sur l'entreprise",
    'business.profile.section.linked': 'Comptes liés',
    'business.profile.section.terms': 'Conditions générales',
    'business.profile.section.privacy': 'Note de confidentialité',
    'business.profile.section.disclaimers': 'Avertissements',
    'business.profile.section.security': 'Centre de sécurité',
    'business.profile.section.permissions': 'Autorisations et rôles',
    'business.profile.section.support': "Centre d'assistance",
    'business.profile.security.two_factor': 'Authentification à deux facteurs',
    'business.profile.security.two_factor_on':
        "Activée · code d'une application d'authentification à la connexion",
    'business.profile.security.login_alerts': 'Alertes de connexion',
    'business.profile.security.login_alerts_hint':
        "E-mail lors d'une connexion depuis un nouvel appareil",
    'business.profile.security.two_factor_off':
        "Désactivée · ajoutez un code d'application d'authentification à la connexion",
    'business.profile.security.password': 'Changer le mot de passe',
    'business.profile.permissions.none':
        'Aucune autorisation sur cette entreprise',
    'business.profile.permissions.business.view': "Consulter l'entreprise",
    'business.profile.permissions.application.create': 'Lancer des levées',
    'business.profile.permissions.application.save': 'Modifier les demandes',
    'business.profile.permissions.application.evaluate':
        "Vérifier l'éligibilité",
    'business.profile.permissions.application.sign': 'Signer les demandes',
    'business.profile.permissions.report.cosign': 'Cosigner les rapports',
    'business.profile.permissions.business.wallet.deposit':
        'Alimenter le portefeuille',
    'business.profile.permissions.business.wallet.withdraw':
        'Retirer du portefeuille',
    'business.profile.permissions.repayment.pay': 'Payer les remboursements',
    'business.profile.permissions.business.profile.update':
        "Modifier les informations de l'entreprise",
    'business.profile.pending.linked_title': 'Aucun compte de versement',
    'business.profile.pending.linked_body':
        'Les comptes de versement liés à cette entreprise apparaîtront ici.',
    'business.help.intro':
        'Les réponses aux questions que les entreprises posent le plus. Touchez une carte pour lire la réponse complète.',
    'business.help.group.start': 'Premiers pas',
    'business.help.group.capacity': 'Capacité et tarification',
    'business.help.group.raise': 'Lever un billet de trésorerie',
    'business.help.group.repay': 'Remboursements',
    'business.help.group.reports': 'Rapports et votre note interne',
    'business.help.group.fees': 'Frais et fonds',
    'business.help.group.investors': 'Investisseurs et marché secondaire',
    'business.help.group.account': 'Compte et assistance',
    'business.help.group.problems': 'En cas de problème',
    'business.help.start.what.q':
        'Qu’est-ce que Rozine et comment aide-t-il mon entreprise ?',
    'business.help.start.what.a':
        'Rozine permet aux entreprises rwandaises vérifiées d’emprunter auprès de nombreux investisseurs au moyen d’un billet de trésorerie. Vous levez de 3 000 000 à 100 000 000 RWF sur 3 à 6 mois et remboursez par mensualités égales de principal et d’un rendement fixe.\n\nVous ne cédez aucune part de votre entreprise. Chaque investisseur est créancier au prorata de ce qu’il détient.',
    'business.help.start.eligible.q':
        'Quelles entreprises peuvent lever des fonds ?',
    'business.help.start.eligible.a':
        'Une entreprise immatriculée au Rwanda avec un chiffre d’affaires annuel vérifié d’au moins 30 000 000 RWF et 36 mois de relevés bancaires et mobile money. Un émetteur récurrent ayant remboursé son dernier billet de trésorerie Rozine à temps a besoin de 12 mois.\n\nToutes les catégories de note interne peuvent lever des fonds. Un Partenaire d’audit doit visiter vos locaux et sceller un rapport initial avant la publication de votre levée.',
    'business.help.start.documents.q': 'De quoi ai-je besoin pour postuler ?',
    'business.help.start.documents.a':
        'Vos informations d’immatriculation et vos relevés bancaires et mobile money, téléversés dans l’application. L’application vous indique si autre chose est nécessaire.\n\nIl n’y a pas de frais de dossier pendant le bac à sable.',
    'business.help.capacity.how.q':
        'Comment le montant de mon billet de trésorerie est-il fixé ?',
    'business.help.capacity.how.a':
        'Rozine calcule la trésorerie qui reste chaque mois à votre entreprise après les charges d’exploitation, les prélèvements du propriétaire et les autres remboursements de dettes, et dimensionne le billet de trésorerie pour que cette trésorerie couvre au moins 1,5 fois la mensualité. Si le montant demandé serait couvert moins que cela, on vous propose le montant qui maintient la couverture à 1,5 fois, et vous choisissez de l’accepter ou non.\n\nUn billet de trésorerie ne dépasse jamais 35 % de votre chiffre d’affaires annuel vérifié et se situe entre 3 000 000 et 100 000 000 RWF.',
    'business.help.capacity.rate.q': 'Quel rendement vais-je payer ?',
    'business.help.capacity.rate.a':
        'Un rendement total de 11 % à 14 % du principal pour toute la durée, fixé selon votre note interne et votre durée dans une grille publiée. Il est figé à l’ouverture de la levée.\n\nLes investisseurs reçoivent ce même taux : il n’y a pas d’écart. Un changement ultérieur de votre note interne ne modifie jamais les conditions d’un billet de trésorerie déjà émis.',
    'business.help.capacity.more.q':
        'Puis-je lever plus que ce qui m’est proposé ?',
    'business.help.capacity.more.a':
        'Non. Une levée ne peut pas dépasser le montant que Rozine calcule à partir de vos chiffres vérifiés, et une nouvelle levée est au plus de 1,5 fois votre billet de trésorerie en cours.\n\nSi vous avez payé chaque mensualité à son échéance, votre prochaine levée peut s’ouvrir pendant le dernier mois de votre billet de trésorerie en cours. Si une mensualité a été en retard, elle peut s’ouvrir 30 jours après le remboursement complet.',
    'business.help.raise.time.q':
        'Combien de temps une levée reste-t-elle ouverte ?',
    'business.help.raise.time.a':
        'Une levée est ouverte aux investisseurs pendant 30 jours, ou jusqu’à son financement complet. Les investisseurs investissent à partir d’un montant minimum d’investissement de 5 000 RWF, et aucun ne peut détenir plus d’une proportion fixée de votre levée ; plusieurs investisseurs la remplissent donc.\n\nChaque investisseur dispose de 12 heures pour retirer un engagement. Vous pouvez suivre à tout moment le montant engagé dans l’application.',
    'business.help.raise.unfunded.q':
        'Que se passe-t-il, étape par étape, si ma levée n’est pas entièrement financée ?',
    'business.help.raise.unfunded.a':
        '1. Votre levée est ouverte aux investisseurs pendant 30 jours, et vous suivez le montant engagé dans l’application.\n2. Si elle n’a pas atteint 100 % au jour 30, elle se clôture. Rien ne vous est versé et vous ne devez rien.\n3. L’argent des investisseurs n’était que bloqué dans leur propre portefeuille, jamais envoyé à vous. Chaque engagement est libéré en totalité, et aucuns frais ne sont facturés, ni à vous ni à eux.\n4. Vous êtes prévenu de la clôture de la levée.\n5. Vous pouvez déposer une nouvelle demande après 60 jours.',
    'business.help.raise.schedule.q':
        'Quand est-ce que je connais mon échéancier ?',
    'business.help.raise.schedule.a':
        'Avant tout engagement. La mensualité correspond au principal plus le rendement total, divisé par le nombre de mois. La première mensualité est due un mois après le versement des fonds, puis chaque mensualité le même jour du mois suivant.\n\nPar exemple, 12 000 000 RWF pour une entreprise Solide sur 6 mois sont au taux de 14,5 %, soit 13 740 000 au total, ou 2 290 000 par mois.',
    'business.help.repay.how.q': 'Comment effectuer un remboursement ?',
    'business.help.repay.how.a':
        'Gardez le montant de la mensualité dans votre portefeuille Rozine d’entreprise. À 23 h 59 le jour de l’échéance, il est prélevé et réparti automatiquement entre les détenteurs du billet de trésorerie.\n\nAlimentez le portefeuille depuis un compte bancaire ou mobile money au nom de votre entreprise.',
    'business.help.repay.early.q': 'Puis-je rembourser par anticipation ?',
    'business.help.repay.early.a':
        'Oui. Vous pouvez rembourser tout le solde restant à tout moment, et le billet de trésorerie prend alors fin.\n\nLe rendement convenu n’est pas réduit : les investisseurs reçoivent exactement les montants encore prévus.',
    'business.help.repay.late.q':
        'Que se passe-t-il, étape par étape, si je ne peux pas payer une échéance ?',
    'business.help.repay.late.a':
        '1. Prévenez-nous dès que vous prévoyez une difficulté, depuis ce centre d’assistance.\n2. Échéance : à 23 h 59, ce qui se trouve dans votre portefeuille est prélevé. Le reste est en arriéré, une pénalité de retard de 5 % du montant impayé s’ajoute, et vos investisseurs sont prévenus.\n3. À partir du jour 1 : vous recevez des rappels quotidiens, et tout argent ajouté est prélevé aussitôt.\n4. Jour 7 : Rozine vous contacte directement et votre Audit Partner se rend sur place. Une deuxième pénalité de 5 % s’ajoute.\n5. Jour 30 : une mise en demeure formelle vous est envoyée, et une troisième pénalité de 5 % s’ajoute. Les pénalités sont plafonnées à 15 % de l’échéance et reviennent toutes à vos investisseurs.\n6. Si vous payez tout ce que vous devez avant le jour 31, votre billet de trésorerie redevient normal aussitôt.\n7. Jour 31 : s’il reste un arriéré, votre billet de trésorerie est en défaut, vos investisseurs sont prévenus et un recouvrement judiciaire est engagé selon le droit commercial rwandais. Le prélèvement sur votre portefeuille continue.\n\nLes dates et les montants ne changent jamais : il n’y a pas de rééchelonnement.',
    'business.help.reports.monthly.q':
        'Comment fonctionne la vérification mensuelle ?',
    'business.help.reports.monthly.a':
        'Chaque mois tant que votre billet de trésorerie court, vous fournissez les relevés et registres du mois, votre Partenaire d’audit les contrôle en personne dans vos locaux et scelle un rapport publié à vos investisseurs avant le jour de paiement.\n\nVous êtes averti lorsqu’un rapport scellé vous attend.',
    'business.help.reports.rating.q':
        'Comment ma note interne Rozine est-elle fixée ?',
    'business.help.reports.rating.a':
        'C’est la note interne propre à Rozine, et non une notation de crédit d’une agence de notation agréée. Votre entreprise porte l’une de trois catégories : Solide, Stable ou En difficulté. Elle découle d’une formule publiée appliquée à des faits vérifiés : ancienneté d’activité, rentabilité, régularité du bénéfice et taille. Elle est recalculée à chaque rapport mensuel scellé et publiée à vos détenteurs.\n\nToutes les catégories peuvent lever des fonds, et votre taux suit votre catégorie. Une nouvelle catégorie ne modifie jamais les conditions d’un billet de trésorerie déjà émis.',
    'business.help.reports.dispute.q': 'Et si je conteste un rapport ?',
    'business.help.reports.dispute.a':
        'Vous disposez de 24 heures après la remise pour contester un rapport scellé, avec un texte justificatif ou jusqu’à cinq pièces. Tant qu’une contestation est ouverte, votre billet de trésorerie est suspendu sur le marché.\n\nSi vous ne contestez pas à temps, le rapport est publié.',
    'business.help.fees.fees.q': 'Quels frais Rozine facture-t-il ?',
    'business.help.fees.fees.a':
        'Des frais de plateforme sur le principal levé, déduits des fonds qui vous sont versés (2 % aujourd’hui, supprimés pendant le test du bac à sable de la CMA). Rien d’autre n’est ajouté à vos mensualités : chaque franc d’intérêt revient à vos investisseurs. Si une levée n’est pas complète, vous ne payez rien.\n\nChaque montant est affiché en RWF avant votre confirmation. Les retraits ne comportent aucun frais Rozine ; les frais du prestataire sont affichés d’abord.',
    'business.help.fees.funds.q':
        'Quand est-ce que je reçois les fonds levés ?',
    'business.help.fees.funds.a':
        'Dès que votre levée atteint 100 % et que le délai de réflexion de 12 heures de chaque investisseur est écoulé, les fonds, moins les frais de plateforme de 2 %, sont versés à votre entreprise et votre échéancier commence.\n\nVous êtes averti lorsque les fonds sont envoyés et pouvez les retirer vers un compte vérifié au nom de votre entreprise.',
    'business.help.investors.who.q': 'Qui finance ma levée ?',
    'business.help.investors.who.a':
        'Des investisseurs vérifiés sur Rozine, chacun détenant une partie de votre billet de trésorerie, à partir d’un montant minimum d’investissement de 5 000 RWF.\n\nVous ne traitez pas avec eux un par un : Rozine répartit chaque paiement entre eux et leur publie vos rapports scellés.',
    'business.help.investors.secondary.q':
        'Le marché secondaire me concerne-t-il ?',
    'business.help.investors.secondary.a':
        'Les investisseurs peuvent se revendre leurs avoirs dans votre billet de trésorerie. Cela ne change jamais ce que vous devez ni quand.\n\nTant que votre billet de trésorerie est en retard, en défaut ou contesté, il ne peut pas être échangé.',
    'business.help.account.team.q': 'Qui peut agir pour mon entreprise ?',
    'business.help.account.team.a':
        'Profil > Autorisations et rôles indique chaque personne de votre compte et ce qu’elle peut faire.\n\nAjoutez une application d’authentification dans le Centre de sécurité pour qu’un code soit demandé à chaque connexion.',
    'business.help.account.complain.q':
        'Comment se déroule une réclamation, étape par étape ?',
    'business.help.account.complain.a':
        '1. Écrivez-nous depuis ce centre d’assistance. Dites ce qui s’est passé et, si cela aide, quel billet de trésorerie, rapport ou paiement est concerné.\n2. Votre réclamation reçoit aussitôt un numéro de référence, et vous pouvez la suivre ici.\n3. Nous en accusons réception sous 4 heures.\n4. Nous visons à la résoudre sous 48 heures. Sinon, nous vous disons pourquoi et quand vous aurez une réponse.\n5. Si notre réponse ne vous satisfait pas, demandez que la réclamation soit transmise à notre responsable de la conformité, puis au conseil d’administration de Rozine.\n6. Vous pouvez saisir l’Autorité des marchés de capitaux (CMA) à tout moment.',
    'business.profile.pending.terms_title': "Bientôt dans l'application",
    'business.profile.pending.terms_body':
        'Les Conditions générales pourront être consultées ici dès leur publication.',
    'business.profile.pending.privacy_title': "Bientôt dans l'application",
    'business.profile.pending.privacy_body':
        'La Note de confidentialité pourra être consultée ici dès sa publication.',
    'business.profile.sign_out': 'Se déconnecter',
    'business.profile.back': 'Retour au profil',
    'business.profile.company.name': "Nom de l'entreprise",
    'business.profile.company.email': 'E-mail professionnel',
    'business.profile.company.phone': 'Téléphone professionnel',
    'business.profile.company.phone_placeholder': '07XX XXX XXX',
    'business.profile.company.email_hint':
        "L'adresse où Rozine envoie les reçus, avis et relevés de l'entreprise.",
    'business.profile.company.address': 'Adresse du siège',
    'business.profile.company.province': 'Province',
    'business.profile.company.district': 'District',
    'business.profile.company.sector': 'Secteur',
    'business.profile.company.cell': 'Cellule',
    'business.profile.company.street': 'Rue',
    'business.profile.company.choose': 'Choisir…',
    'business.profile.company.sector_placeholder': 'Nom du secteur',
    'business.profile.company.cell_placeholder': 'Nom de la cellule',
    'business.profile.company.save': 'Enregistrer',
    'business.profile.company.saving': 'Enregistrement…',
    'business.profile.company.saved':
        "Informations de l'entreprise enregistrées",
    'business.profile.records.certificate': 'Certificat RDB',
    'business.profile.records.expired_notice':
        'Votre certificat RDB a expiré. Téléversez-en un à jour pour continuer à lever des fonds.',
    'business.profile.records.number': 'Numéro du certificat',
    'business.profile.records.status': 'Statut',
    'business.profile.records.status_verified': 'Vérifié',
    'business.profile.records.status_expired': 'Expiré',
    'business.profile.records.expires': 'Expire le',
    'business.profile.records.no_expiry': 'Sans expiration',
    'business.profile.records.signatories': 'Signataires',
    'business.profile.records.mandate':
        '{count} au mandat · {required}+ requis',
    'business.profile.registration.title': 'Au dossier',
    'business.profile.registration.established': 'Année de création',
    'business.profile.registration.note':
        'Issus de votre immatriculation et de votre mandat vérifiés. Ils ne changent que lorsque Rozine vérifie de nouveaux documents.',
    'business.profile.registration.people': 'Personnes au mandat',
    'business.profile.registration.required': 'Signataire requis',
    'business.profile.registration.role.owner': 'Propriétaire',
    'business.profile.registration.role.beneficial_owner':
        'Bénéficiaire effectif',
    'business.profile.registration.role.controller': 'Contrôleur',
    'business.profile.registration.role.director': 'Administrateur',
    'business.profile.registration.role.signatory': 'Signataire',
    'business.profile.registration.role.representative': 'Représentant',
    'business.profile.linked.unlink': 'Dissocier',
    'business.profile.linked.unlink_named': 'Dissocier {name}',
    'business.profile.linked.add': '+ Lier un compte de versement',
    'business.profile.linked.none':
        'Aucun compte lié. Liez-en un pour déposer et retirer.',
    'business.profile.linked.closed':
        'Aucun compte lié pour l’instant. Rozine n’a pas encore ouvert les comptes de versement aux entreprises : vous n’avez rien à faire pour le moment. Votre solde reste en sécurité dans votre portefeuille, et vous pourrez lier ici un compte au nom de l’entreprise dès l’ouverture des versements.',
    'business.profile.linked.not_permitted':
        'Aucun compte lié pour l’instant. Seul un signataire autorisé à retirer pour cette entreprise peut lier un compte de versement. Demandez-lui de le lier ici.',
    'business.profile.linked.ask_support':
        'Des questions ? Contactez le support Rozine.',
    'business.profile.linked.footnote':
        "Seul un compte au nom enregistré de l'entreprise peut être lié. Les retraits ne vont que vers un compte lié.",

    'admin.auth.head_title': 'Connexion',
    'admin.auth.title': 'Connexion',
    'admin.auth.subtitle':
        "Accès interne uniquement. Chaque action est consignée dans la piste d'audit.",
    'admin.auth.email_label': 'E-mail professionnel',
    'admin.auth.email_placeholder': 'vous@rozine.com',
    'admin.auth.password_label': 'Mot de passe',
    'admin.auth.password_placeholder': '••••••••',
    'admin.auth.submit': 'Se connecter à la console',
    'admin.auth.submitting': 'Connexion…',
    'admin.auth.back': '← Retour à toutes les applications',
    'admin.nav.label': 'Navigation de la console',
    'admin.nav.related': 'Pages sous {title}',
    'admin.market.title': 'Contrôles de revente',
    'admin.market.state.open':
        "La revente est ouverte. Une suspension annule chaque annonce ouverte qu'elle couvre et libère les réservations. Le motif est enregistré et montré aux personnes concernées.",
    'admin.market.state.halted':
        "Tout le marché est suspendu. Rien ne s'échange tant que la suspension n'est pas levée.",
    'admin.market.state.off':
        "La revente est désactivée. Suspensions et annulations sont refusées tant qu'elle n'est pas activée.",
    'admin.market.halt_market': 'Suspendre tout le marché',
    'admin.market.halt_note': 'Suspendre le billet de trésorerie',
    'admin.market.halt_note_label': 'Suspendre la revente de {note}',
    'admin.market.lift': 'Lever la suspension',
    'admin.market.lift_label': 'Lever la suspension de {scope}',
    'admin.market.cancel': "Annuler l'annonce",
    'admin.market.cancel_label': "Annuler l'annonce sur {note}",
    'admin.market.whole_market': 'Tout le marché',
    'admin.market.halts.title': 'Suspensions en vigueur',
    'admin.market.halts.table': 'Suspensions en vigueur',
    'admin.market.halts.empty': 'Aucune suspension en vigueur.',
    'admin.market.listings.title': 'Annonces ouvertes',
    'admin.market.listings.table': 'Annonces de revente ouvertes',
    'admin.market.listings.empty': 'Aucune annonce ouverte.',
    'admin.market.state.simulated':
        "La revente fonctionne dans la simulation monétaire de staging. Une suspension annule chaque annonce ouverte qu'elle couvre et libère les réservations. Les personnes concernées reçoivent le motif dans l'application et par e-mail.",
    'admin.market.notes.title': 'Billets de trésorerie émis',
    'admin.market.notes.table': 'Billets de trésorerie émis',
    'admin.market.notes.explain':
        "Suspendre la revente d'un billet de trésorerie, qu'il ait ou non une annonce ouverte.",
    'admin.market.notes.empty':
        "Aucun billet de trésorerie n'a encore été émis.",
    'admin.market.notes.halted': 'Suspendu',
    'admin.market.activity.label': 'Activité des échanges par jour',
    'admin.market.activity.day': {
        one: '{day} : {count} échange pour {value}',
        other: '{day} : {count} échanges pour {value}',
    },
    'admin.market.trades.title': 'Échanges récents',
    'admin.market.trades.table': 'Échanges récents',
    'admin.market.trades.summary': {
        one: '{count} échange à ce jour. Son vendeur a payé {fees} de frais de revente, le montant affiché par la Finance.',
        other: '{count} échanges à ce jour. Les vendeurs ont payé {fees} de frais de revente, le montant affiché par la Finance.',
    },
    'admin.market.trades.empty':
        'Aucun échange de revente n’a encore été réglé.',
    'admin.market.col.units_traded': 'Unités',
    'admin.market.col.gross': 'Valeur',
    'admin.market.col.seller_fee': 'Frais vendeur',
    'admin.market.col.settled_at': 'Réglé',
    'admin.market.col.scope': 'Couvre',
    'admin.market.col.reason': 'Motif',
    'admin.market.col.halted_at': 'Suspendu',
    'admin.market.col.note': 'Billet de trésorerie',
    'admin.market.col.units': 'Unités restantes',
    'admin.market.col.price': 'Prix par unité',
    'admin.market.col.expires_at': 'Expire',
    'admin.market.col.actions': 'Actions',
    'admin.market.stage.placeholder':
        "Pourquoi ? C'est enregistré et montré aux personnes concernées.",
    'admin.market.stage.halt_market.title':
        'Suspendre tout le marché de revente',
    'admin.market.stage.halt_market.body':
        'Chaque annonce ouverte est annulée définitivement et chaque réservation libérée. Rien ne revient quand la suspension est levée.',
    'admin.market.stage.halt_market.cta': 'Suspendre le marché',
    'admin.market.stage.halt_note.title': 'Suspendre la revente de {note}',
    'admin.market.stage.halt_note.body':
        'Chaque annonce ouverte sur ce billet de trésorerie est annulée définitivement et ses réservations libérées. Le reste du marché continue.',
    'admin.market.stage.halt_note.cta': 'Suspendre le billet de trésorerie',
    'admin.market.stage.lift.title': 'Lever la suspension de {scope}',
    'admin.market.stage.lift.body':
        'Les échanges peuvent reprendre. Les annonces annulées par la suspension le restent.',
    'admin.market.stage.lift.cta': 'Lever la suspension',
    'admin.market.stage.cancel.title': "Annuler l'annonce sur {note}",
    'admin.market.stage.cancel.body':
        "Le vendeur voit votre motif. Une annonce avec une réservation ouverte ne peut être annulée qu'une fois celle-ci terminée.",
    'admin.market.stage.cancel.cta': "Annuler l'annonce",
    'admin.nav.open_menu': 'Ouvrir le menu',
    'admin.nav.close_menu': 'Fermer le menu',
    'admin.nav.all_apps': '← Toutes les applications',
    'admin.nav.group.operations': 'Opérations',
    'admin.nav.group.people': 'Personnes',
    'admin.nav.group.money': 'Argent et marchés',
    'admin.nav.group.platform': 'Plateforme',
    'admin.nav.notes': 'Billets de trésorerie',
    'admin.section.notes.title': 'Billets de trésorerie',
    'admin.section.notes.subtitle':
        'Tous les billets de trésorerie émis sur Rozine',
    'admin.section.notes.search':
        'Rechercher un billet de trésorerie par entreprise ou identifiant…',
    'admin.nav.market_balance': 'Équilibre du marché',
    'admin.section.market_balance.title': 'Équilibre du marché',
    'admin.section.market_balance.subtitle':
        "L'argent des investisseurs et les levées des entreprises sont-ils en équilibre, et que faire. Calculé chaque jour à 06 h 00, heure de Kigali.",
    'admin.section.market_balance.search': 'Rechercher',
    'admin.market_balance.empty':
        'Le premier équilibre du marché est calculé à 06 h 00, heure de Kigali.',
    'admin.market_balance.calculated': 'Calculé {when}',
    'admin.market_balance.balance': 'Équilibre du marché',
    'admin.market_balance.no_raises': 'Aucune levée prévue',
    'admin.market_balance.usable':
        '{usable} utilisables pour {approved} de levées approuvées pas encore ouvertes (offres à publier et levées programmées, dans les 30 prochains jours)',
    'admin.market_balance.means.not_enough':
        "Pas assez d'argent investisseur. Développer les dépôts ; les levées sont programmées ; l'intégration suit l'attente de la file.",
    'admin.market_balance.means.tight':
        "Argent juste. Ralentir l'intégration et pousser les dépôts des investisseurs.",
    'admin.market_balance.means.healthy':
        "Sain : un peu plus d'argent que de levées. Fonctionnement normal, la zone cible.",
    'admin.market_balance.means.waiting':
        "Argent en attente. Accélérer l'intégration des entreprises et ralentir le marketing investisseurs.",
    'admin.market_balance.means.too_much':
        "Trop d'argent en attente. Comme orange, plus une revue de direction sous 48 heures. Les règles de crédit ne s'assouplissent jamais.",
    'admin.market_balance.means.nothing':
        "Aucun argent investisseur n'est prêt et aucune levée n'est prévue.",
    'admin.market_balance.queue_wait': 'Attente de la file',
    'admin.market_balance.queue_days': {
        one: '{count} jour',
        other: '{count} jours',
    },
    'admin.market_balance.queue_unknown': 'Pas encore connue',
    'admin.market_balance.queue.green':
        "L'intégration continue : la dernière levée approuvée ouvre sous 2 jours.",
    'admin.market_balance.queue.amber':
        "Entre 2 et 5 jours : l'intégration continue, les entreprises en pause restent en pause.",
    'admin.market_balance.queue.red':
        "Plus de 5 jours : l'intégration est suspendue et les nouvelles entreprises rejoignent la liste d'attente.",
    'admin.market_balance.queue.none':
        "Aucune date d'ouverture n'est encore connue pour la dernière levée approuvée.",
    'admin.market_balance.idle': 'Argent inactif',
    'admin.market_balance.idle_days':
        '{average} jours en moyenne · {p90} au 90e centile',
    'admin.market_balance.idle_none': 'Aucun argent en attente',
    'admin.market_balance.idle.green':
        "L'argent est investi dans l'objectif de 7 jours en moyenne.",
    'admin.market_balance.idle.amber':
        "L'argent attend plus que l'objectif de 7 jours.",
    'admin.market_balance.idle.red':
        "L'argent attend plus du double de l'objectif de 7 jours.",
    'admin.market_balance.idle.none':
        "Aucun argent d'investissement automatique n'attend.",
    'admin.market_balance.distressed': 'Marge Distressed',
    'admin.market_balance.distressed_value':
        '{room} de marge · {scheduled} programmées',
    'admin.market_balance.distressed.green':
        'Les levées Distressed tiennent largement dans ce que les investisseurs peuvent prendre.',
    'admin.market_balance.distressed.amber':
        "Les levées Distressed utilisent l'essentiel de la marge.",
    'admin.market_balance.distressed.red':
        "Les levées Distressed dépassent ce que les investisseurs peuvent prendre : n'en programmez plus.",
    'admin.market_balance.distressed.none':
        'Aucune marge Distressed et rien de programmé.',
    'admin.market_balance.status.red': 'Rouge',
    'admin.market_balance.status.amber': 'Orange',
    'admin.market_balance.status.green': 'Vert',
    'admin.market_balance.status.none': 'Aucune mesure',
    'admin.market_balance.fact.counted': {
        one: '{count} investisseur dont l’argent automatique compte',
        other: '{count} investisseurs dont l’argent automatique compte',
    },
    'admin.market_balance.fact.switched_on': {
        one: '{count} en investissement automatique',
        other: '{count} en investissement automatique',
    },
    'admin.market_balance.fact.ready': '{ready} prêts',
    'admin.market_balance.fact.released': {
        one: '{count} offre à publier',
        other: '{count} offres à publier',
    },
    'admin.market_balance.fact.scheduled': {
        one: '{count} levée programmée',
        other: '{count} levées programmées',
    },
    'admin.market_balance.left_out': 'Écartés : {reasons}',
    'admin.market_balance.left_out.frozen': {
        one: '{count} gelé',
        other: '{count} gelés',
    },
    'admin.market_balance.left_out.unacknowledged': {
        one: '{count} sans reconnaissance des risques à jour',
        other: '{count} sans reconnaissance des risques à jour',
    },
    'admin.market_balance.left_out.wallet_inactive': {
        one: '{count} dont le portefeuille n’est pas actif',
        other: '{count} dont le portefeuille n’est pas actif',
    },
    'admin.market_balance.breakdown': 'Par label et durée',
    'admin.market_balance.col.group': 'Levées',
    'admin.market_balance.col.usable': 'Argent utilisable',
    'admin.market_balance.col.approved': 'Levées approuvées',
    'admin.market_balance.col.balance': 'Équilibre',
    'admin.market_balance.label.strong': 'Strong',
    'admin.market_balance.label.stable': 'Stable',
    'admin.market_balance.label.distressed': 'Distressed',
    'admin.market_balance.term': '{months} mois',
    'admin.market_balance.trend': '12 dernières semaines',
    'admin.market_balance.col.week': 'Semaine du',
    'admin.market_balance.col.queue_wait': 'Attente de la file (jours)',
    'admin.market_balance.col.idle': 'Argent inactif (jours)',
    'admin.market_balance.col.distressed_room': 'Marge Distressed',
    'admin.market_balance.not_measured': '—',
    'admin.nav.primary_market': 'Marché primaire',
    'admin.section.primary_market.title': 'Suivi du marché primaire',
    'admin.section.primary_market.subtitle': 'Supervision des levées en cours',
    'admin.section.primary_market.search':
        'Rechercher une levée par entreprise ou billet de trésorerie…',
    'admin.nav.secondary_market': 'Marché secondaire',
    'admin.section.secondary_market.title': 'Suivi du marché secondaire',
    'admin.section.secondary_market.subtitle': 'Surveillance des négociations',
    'admin.section.secondary_market.search':
        'Rechercher un ordre par billet de trésorerie ou investisseur…',
    'admin.nav.risk': 'Centre des risques',
    'admin.section.risk.title': 'Centre des risques',
    'admin.section.risk.subtitle': 'Gestion des risques de toute la plateforme',
    'admin.section.risk.search':
        'Rechercher un billet de trésorerie en difficulté par entreprise…',
    'admin.nav.compliance': 'Conformité',
    'admin.section.compliance.title': 'Tableau de bord de conformité',
    'admin.section.compliance.subtitle':
        'Supervision KYC, AML et réglementaire',
    'admin.section.compliance.search':
        'Rechercher un dossier par nom ou référence…',
    'admin.nav.payments': 'Paiements',
    'admin.section.payments.title': 'Centre des paiements',
    'admin.section.payments.subtitle':
        "Les mouvements d'argent sur la plateforme",
    'admin.section.payments.search': 'Rechercher un paiement…',
    'admin.nav.ratings': 'Notations',
    'admin.section.ratings.title': 'Notations',
    'admin.section.ratings.subtitle':
        'Les bandes en vigueur, ce qui les a fait évoluer et leurs pondérations',
    'admin.section.ratings.search': 'Rechercher une entreprise…',
    'admin.nav.deferrals': "Reports d'échéance",
    'admin.section.deferrals.title': "Reports d'échéance",
    'admin.section.deferrals.subtitle':
        "Demandes de report d'une date de remboursement",
    'admin.section.deferrals.search':
        'Rechercher un report par entreprise ou billet de trésorerie…',
    'admin.nav.plus': 'Rozine Plus',
    'admin.section.plus.title': 'Rozine Plus',
    'admin.section.plus.subtitle': 'Les abonnements et leurs ordres permanents',
    'admin.section.plus.search': 'Rechercher un membre par nom…',
    'admin.nav.finance': 'Finances',
    'admin.section.finance.title': 'Tableau de bord financier',
    'admin.section.finance.subtitle':
        'Chaque source de revenus et le grand livre',
    'admin.section.finance.search':
        'Rechercher dans le grand livre par type, partie, référence…',
    'admin.nav.messaging': 'Messagerie',
    'admin.section.messaging.title': 'Messagerie et automatisations',
    'admin.section.messaging.subtitle':
        'Les règles qui décident quand, pourquoi et comment chaque notification part',
    'admin.section.messaging.search': 'Rechercher un message…',
    'admin.nav.academies': 'Académies',
    'admin.section.academies.title': 'Académies',
    'admin.section.academies.subtitle':
        'Leçons et points des académies Investisseurs, Entreprises et Auditeurs',
    'admin.section.academies.search': 'Rechercher une leçon…',
    'admin.nav.app_control': 'Contrôle des applications',
    'admin.section.app_control.title': 'Centre de contrôle des applications',
    'admin.section.app_control.subtitle':
        'Tout ce qui compose les applications Investisseur, Entreprise et Auditeur',
    'admin.section.app_control.search':
        'Rechercher une entité par nom ou type…',
    'admin.nav.policies': 'Politiques',
    'admin.section.policies.title': 'Politiques et règles',
    'admin.section.policies.subtitle':
        "Toutes les règles qui régissent l'écosystème",
    'admin.section.policies.search':
        'Rechercher une règle par nom ou description…',
    'admin.nav.map_perks': 'Carte, alertes et avantages',
    'admin.section.map_perks.title': 'Carte, alertes et avantages',
    'admin.section.map_perks.subtitle':
        'Si la carte, les alertes de proximité et les avantages font revenir les investisseurs. Totaux seulement ; aucune position d’investisseur n’est conservée.',
    'admin.section.map_perks.search': 'Rechercher',
    'admin.map_perks.weeks': '8 dernières semaines',
    'admin.map_perks.col.week': 'Semaine du',
    'admin.map_perks.col.map_users': 'Utilisateurs de la carte',
    'admin.map_perks.col.raising': 'Filtre En levée',
    'admin.map_perks.col.map_investments': 'Investissements depuis la carte',
    'admin.map_perks.col.alerts_sent': 'Alertes envoyées',
    'admin.map_perks.col.alerts_opened': 'Alertes ouvertes',
    'admin.map_perks.col.perk_after_alert':
        'Avantages utilisés dans les 2 h suivant une alerte',
    'admin.map_perks.alerts_on': 'Investisseurs avec alertes activées',
    'admin.map_perks.alerts_on_sub':
        '{on} sur {investors} investisseurs détenant un billet de trésorerie',
    'admin.map_perks.offering': 'Entreprises offrant un avantage',
    'admin.map_perks.paused': 'Avantages suspendus ce mois-ci',
    'admin.map_perks.ended': 'Avantages terminés',
    'admin.map_perks.months': 'Utilisations et réclamations',
    'admin.map_perks.col.month': 'Mois',
    'admin.map_perks.col.uses': 'Utilisations',
    'admin.map_perks.col.claims': 'Réclamations',
    'admin.map_perks.col.upheld': 'Fondées',
    'admin.map_perks.upheld_share': '{upheld} sur {decided} tranchées',
    'admin.map_perks.costs': 'Coût des avantages ce mois-ci face à la limite',
    'admin.map_perks.col.business': 'Entreprise',
    'admin.map_perks.col.cost': 'Coût maximal',
    'admin.map_perks.col.limit': 'Limite d’accessibilité',
    'admin.map_perks.over': 'Au-dessus de la limite',
    'admin.map_perks.within': 'Dans la limite',
    'admin.map_perks.costs_empty':
        'Aucune entreprise n’a encore d’avantage actif.',
    'admin.map_perks.privacy':
        'Aucune vue d’administration ne montre la position d’un investisseur. Les alertes n’enregistrent que l’entreprise et l’heure.',
    'admin.nav.raise_flow': 'Flux des levées',
    'admin.section.raise_flow.title': 'Flux des levées',
    'admin.section.raise_flow.subtitle':
        'La vitesse à laquelle les levées se remplissent et sont versées, et où elles ralentissent',
    'admin.section.raise_flow.search': 'Rechercher',
    'admin.raise_flow.window':
        'Levées publiées au cours des {weeks} dernières semaines. Chaque chiffre vient des levées listées ci-dessous.',
    'admin.raise_flow.none': '—',
    'admin.raise_flow.hours': '{hours} h',
    'admin.raise_flow.days': '{days} jours',
    'admin.raise_flow.to_disbursement':
        'De la publication au versement, médiane',
    'admin.raise_flow.to_disbursement_sub':
        '90e centile {p90} · objectif {target} h',
    'admin.raise_flow.at_once': 'Ouvertes tout de suite',
    'admin.raise_flow.at_once_sub':
        'Programmées {scheduled} · délai moyen {delay}',
    'admin.raise_flow.at_once_sub_none_scheduled':
        'Programmées {scheduled} · aucune levée n’a dû attendre',
    'admin.raise_flow.automatic': 'Remplies par l’investissement automatique',
    'admin.raise_flow.automatic_sub':
        'Manuel {manual} · les investisseurs manuels ont pris {taken} de la part qui leur restait',
    'admin.raise_flow.automatic_sub_manual_only':
        'Manuel {manual} · pas encore d’investissement automatique dans ces levées',
    'admin.raise_flow.oldest': 'Argent le plus ancien dans la file',
    'admin.raise_flow.oldest_sub':
        'Depuis combien de temps il attend d’être investi',
    'admin.raise_flow.standby': 'Levées ayant utilisé la réserve',
    'admin.raise_flow.standby_sub':
        '{raises} levées avec réserve · {rounds} tours de remplissage · conservée {held} en moyenne',
    'admin.raise_flow.cancelled':
        'Engagements automatiques annulés pendant le délai de réflexion',
    'admin.raise_flow.cancelled_sub':
        '{automatic} automatiques · manuels {manual} ({manual_count})',
    'admin.raise_flow.unfilled': 'Levées non remplies après le jour 30',
    'admin.raise_flow.unfilled_sub': 'Objectif : aucune',
    'admin.raise_flow.waitlist': 'Liste d’attente des entreprises',
    'admin.raise_flow.waitlist_empty': 'Aucune entreprise n’attend',
    'admin.raise_flow.waitlist_sub':
        'Attente la plus longue {days} jours · prochaines sorties {dates}',
    'admin.raise_flow.raises': 'Levées derrière les chiffres',
    'admin.raise_flow.empty': 'Aucune levée publiée sur cette période.',
    'admin.raise_flow.col.business': 'Entreprise',
    'admin.raise_flow.col.listed': 'Publiée',
    'admin.raise_flow.col.opening': 'Contrôle d’ouverture',
    'admin.raise_flow.col.to_disbursement': 'Jusqu’au versement',
    'admin.raise_flow.col.automatic': 'Automatique',
    'admin.raise_flow.col.manual': 'Manuel',
    'admin.raise_flow.col.taken': 'Part manuelle prise',
    'admin.raise_flow.col.standby': 'Remplissages par réserve',
    'admin.raise_flow.col.cancelled': 'Annulés pendant la réflexion',
    'admin.raise_flow.cancelled_of': '{cancelled} sur {commitments}',
    'admin.raise_flow.opened_at_once': 'Ouverte tout de suite',
    'admin.raise_flow.scheduled_after': 'Programmée, ouverte après {delay}',
    'admin.raise_flow.past_day_limit': 'Après le jour 30',
    'admin.raise_flow.not_disbursed': 'Pas encore versée',
    'admin.nav.sandbox_measures': 'Mesures du bac à sable',
    'admin.section.sandbox_measures.title': 'Mesures du bac à sable',
    'admin.section.sandbox_measures.subtitle':
        'Chaque mesure promise à la CMA, avec son objectif et sa tendance',
    'admin.section.sandbox_measures.search': 'Rechercher',
    'admin.cma_alerts.title': 'Alertes à la CMA',
    'admin.cma_alerts.caption':
        'Émises automatiquement quand un délai de l’auditeur est manqué, qu’un écart de rapprochement apparaît ou que le marché est suspendu. Les arriérés sont transmis à la CMA dans les rapports mensuels et trimestriels.',
    'admin.cma_alerts.empty': 'Aucune alerte émise',
    'admin.cma_alerts.col.trigger': 'Déclencheur',
    'admin.cma_alerts.col.summary': 'Ce qui s’est passé',
    'admin.cma_alerts.col.raised': 'Émise',
    'admin.cma_alerts.col.delivery': 'Envoi',
    'admin.cma_alerts.trigger.cpa_deadline_missed':
        'Délai de l’auditeur manqué',
    'admin.cma_alerts.trigger.reconciliation_break': 'Écart de rapprochement',
    'admin.cma_alerts.trigger.market_halted': 'Marché suspendu',
    'admin.cma_alerts.outbox': 'En attente d’envoi',
    'admin.cma_alerts.delivered': 'Envoyée {time}',
    'admin.sandbox_measures.week':
        'Semaine du {week}, calculée chaque jour à 06 h 00, heure de Kigali. Chaque mesure indique la période couverte. L’export mensuel pour la CMA reprend ces chiffres.',
    'admin.sandbox_measures.not_yet':
        'Pas encore mesuré. Le premier calcul a lieu à 06 h 00, heure de Kigali.',
    'admin.sandbox_measures.table': 'Mesures promises à la CMA',
    'admin.sandbox_measures.col.measure': 'Mesure',
    'admin.sandbox_measures.col.target': 'Objectif',
    'admin.sandbox_measures.col.value': 'Actuel',
    'admin.sandbox_measures.col.trend': '12 semaines',
    'admin.sandbox_measures.none': '—',
    'admin.sandbox_measures.unit.hours': '{value} h',
    'admin.sandbox_measures.unit.percent': '{value} %',
    'admin.sandbox_measures.unit.points': {
        one: '{value} pt',
        other: '{value} pts',
    },
    'admin.sandbox_measures.unit.count': '{value}',
    'admin.sandbox_measures.compare.at_most': '{target} ou moins',
    'admin.sandbox_measures.compare.at_least': 'Au moins {target}',
    'admin.sandbox_measures.compare.below': 'Moins de {target}',
    'admin.sandbox_measures.compare.above': 'Plus de {target}',
    'admin.sandbox_measures.compare.exactly': '{target}',
    'admin.sandbox_measures.status.green': 'Objectif atteint',
    'admin.sandbox_measures.status.red': 'Objectif manqué',
    'admin.sandbox_measures.trend_label': '{measure}, 12 dernières semaines',
    'admin.sandbox_measures.measure.listing_to_disbursement':
        'Délai médian entre publication et versement',
    'admin.sandbox_measures.measure.repeat_after_on_time':
        'Entreprises remboursant à temps qui lèvent à nouveau',
    'admin.sandbox_measures.measure.small_first_investment':
        'Investisseurs dont le premier investissement était de 50 000 RWF ou moins',
    'admin.sandbox_measures.measure.automatic_money_share':
        'Argent levé par l’investissement automatique',
    'admin.sandbox_measures.measure.automatic_kept_on':
        'Investisseurs ayant toujours l’investissement automatique après 3 mois',
    'admin.sandbox_measures.measure.par30': 'PAR30',
    'admin.sandbox_measures.measure.return_vs_table':
        'Rendement reçu par rapport au taux du barème',
    'admin.sandbox_measures.measure.withdrawal_complaints_upheld':
        'Plaintes fondées : engagement non retirable à temps',
    'admin.sandbox_measures.measure.resale_fill':
        'Délai médian de revente, billets de trésorerie Strong et Stable',
    'admin.sandbox_measures.measure.prospectus_corrections':
        'Prospectus nécessitant une correction des chiffres d’origine',
    'admin.sandbox_measures.measure.retail_concentration':
        'Investisseurs particuliers avec au plus 25 % dans une entreprise après 6 mois',
    'admin.sandbox_measures.measure.label_kept':
        'Entreprises qui gardent ou améliorent leur label',
    'admin.sandbox_measures.measure.above_capacity':
        'Billets de trésorerie émis au-delà de la capacité vérifiée',
    'admin.sandbox_measures.measure.cpa_on_time':
        'Vérifications mensuelles CPA à temps',
    'admin.sandbox_measures.measure.reconciliation_variance':
        'Écarts significatifs de rapprochement quotidien, 30 derniers jours',
    'admin.sandbox_measures.measure.complaints_48h':
        'Plaintes résolues sous 48 heures',
    'admin.sandbox_measures.reason.no_completed_payouts':
        'Mesuré dès que les versements aux investisseurs sont enregistrés sur des billets de trésorerie terminés.',
    'admin.sandbox_measures.reason.complaints_have_no_topic':
        'Les plaintes n’enregistrent pas encore de sujet, elles ne peuvent donc pas être comptées.',
    'admin.sandbox_measures.reason.no_label_history':
        'Mesuré dès que les entreprises ont une deuxième notation à comparer.',
    'admin.sandbox_measures.reason.checked_at_signing':
        'La signature refuse un billet de trésorerie au-delà de la capacité vérifiée ; pas encore compté à part.',
    'admin.sandbox_measures.reason.no_monthly_due_dates':
        'Les échéances des vérifications mensuelles ne sont pas encore enregistrées.',
    'admin.sandbox_measures.trend_first': 'Première semaine',
    'admin.sandbox_measures.window.weeks_12': '12 dernières semaines',
    'admin.sandbox_measures.window.all_time': 'Depuis le début',
    'admin.sandbox_measures.window.now': 'À ce jour',
    'admin.sandbox_measures.window.days_30': '30 derniers jours',
    'admin.sandbox_measures.reason.no_disbursement':
        'Aucune levée versée ces 12 dernières semaines.',
    'admin.sandbox_measures.reason.no_on_time_note':
        'Aucune entreprise n’a encore remboursé un billet de trésorerie à temps.',
    'admin.sandbox_measures.reason.no_investment':
        'Aucun investisseur n’a encore fait de premier investissement.',
    'admin.sandbox_measures.reason.no_commitment':
        'Aucun engagement confirmé ces 12 dernières semaines.',
    'admin.sandbox_measures.reason.no_investor_3_months':
        'Aucun investisseur n’a encore l’investissement automatique depuis 3 mois.',
    'admin.sandbox_measures.reason.no_loan_book':
        'Aucun billet de trésorerie n’est encore en remboursement.',
    'admin.sandbox_measures.reason.no_resale':
        'Aucune annonce de revente Strong ou Stable vendue ces 12 dernières semaines.',
    'admin.sandbox_measures.reason.no_signed_prospectus':
        'Aucun prospectus n’a encore été signé.',
    'admin.sandbox_measures.reason.no_investor_6_months':
        'Aucun investisseur particulier ne détient encore de billets de trésorerie depuis 6 mois.',
    'admin.sandbox_measures.reason.no_reconciled_day':
        'Aucune journée rapprochée : les comptes ne sont pas encore déclarés.',
    'admin.sandbox_measures.reason.no_complaint_due':
        'Aucune réclamation des 12 dernières semaines n’a atteint 48 heures ni été résolue.',
    'admin.nav.system_health': 'État du système',
    'admin.section.system_health.title': 'État du système',
    'admin.section.system_health.subtitle':
        "Suivi des signaux de l'écosystème, avec recommandations",
    'admin.section.system_health.search':
        'Rechercher un signal par nom ou statut…',
    'admin.nav.engines': 'Moteurs',
    'admin.section.engines.title': 'Moteurs',
    'admin.section.engines.subtitle':
        "Comment la plateforme décide : dimensionnement, refinancement, file d'attente, planchers partenaires, répartition CPA et courbes de pertes",
    'admin.section.engines.search': 'Rechercher un paramètre…',
    'admin.design.tabs': 'Vues : {section}',
    'admin.design.col.note': 'Billet de trésorerie',
    'admin.design.col.issuer': 'Émetteur',
    'admin.design.col.state': 'État',
    'admin.design.col.yield': 'Rendement',
    'admin.design.col.term': 'Durée',
    'admin.design.col.funded': 'Financé',
    'admin.design.col.raised': 'Levé',
    'admin.design.col.raise': 'Levée',
    'admin.design.col.progress': 'Progression',
    'admin.design.col.closes': 'Clôture',
    'admin.design.col.orders': 'Ordres',
    'admin.design.col.avg_ask': 'Prix moyen demandé',
    'admin.design.col.spread': 'Écart',
    'admin.design.col.volume_30d': 'Vol. 30 j',
    'admin.design.col.trades': 'Transactions',
    'admin.design.col.business': 'Entreprise',
    'admin.design.col.outstanding': 'Encours',
    'admin.design.col.days_late': 'Jours de retard',
    'admin.design.col.risk': 'Risque',
    'admin.design.col.default_probability': 'Prob. de défaut',
    'admin.design.col.applicant': 'Demandeur',
    'admin.design.col.document': 'Document',
    'admin.design.col.checks': 'Contrôles automatiques',
    'admin.design.col.decision': 'Décision',
    'admin.design.col.reference': 'Réf.',
    'admin.design.col.user': 'Utilisateur',
    'admin.design.col.type': 'Type',
    'admin.design.col.amount': 'Montant',
    'admin.design.col.compliance': 'Conformité',
    'admin.design.col.sector': 'Secteur',
    'admin.design.col.band': 'Bande',
    'admin.design.col.change': 'Variation',
    'admin.design.col.reason': 'Motif',
    'admin.design.col.why': 'Pourquoi',
    'admin.design.col.ask': 'Demande',
    'admin.design.col.deferred': 'Reporté',
    'admin.design.col.opened': 'Ouvert le',
    'admin.design.col.plan': 'Plan',
    'admin.design.col.due': 'Échéance',
    'admin.design.col.decided': 'Décidé le',
    'admin.design.col.investor': 'Investisseur',
    'admin.design.col.tier': 'Niveau',
    'admin.design.col.monthly': 'Mensuel',
    'admin.design.col.min_interest': 'Intérêt min.',
    'admin.design.col.bands': 'Bandes',
    'admin.design.col.filled_mtd': 'Exécuté ce mois',
    'admin.design.col.stream': 'Source',
    'admin.design.col.limit': 'Limite',
    'admin.design.col.used': 'Utilisé',
    'admin.design.col.cap': 'Plafond',
    'admin.design.col.share': 'Part utilisée',
    'admin.design.col.rate': 'Taux',
    'admin.design.col.paid_by': 'Payé par',
    'admin.design.col.collected': 'Perçu',
    'admin.design.col.earned': 'Gagné',
    'admin.design.col.swept': 'Transféré',
    'admin.design.col.awaiting': 'En attente de transfert',
    'admin.design.col.partner': 'Partenaire d’audit',
    'admin.design.col.credits': 'Crédits',
    'admin.design.col.owed': 'Dû',
    'admin.design.col.paid_out': 'Payé',
    'admin.design.col.position': 'Position',
    'admin.design.col.updated': 'Mis à jour',
    'admin.design.col.entry': 'Écriture',
    'admin.design.col.account': 'Compte',
    'admin.design.col.debit': 'Débit',
    'admin.design.col.credit': 'Crédit',
    'admin.design.col.posted': 'Comptabilisé',
    'admin.design.col.rule': 'Règle',
    'admin.design.col.fires_when': 'Déclenchée quand',
    'admin.design.col.timing': 'Délai et canaux',
    'admin.design.col.template': 'Modèle',
    'admin.design.col.channel': 'Canal',
    'admin.design.col.campaign': 'Campagne',
    'admin.design.col.audience': 'Audience',
    'admin.design.col.sent': 'Envoyé',
    'admin.design.col.message': 'Message',
    'admin.design.col.recipient': 'Destinataire',
    'admin.design.col.lesson': 'Leçon',
    'admin.design.col.app': 'Application',
    'admin.design.col.status': 'Statut',
    'admin.design.col.assigned_cpa': 'CPA assigné',
    'admin.design.col.variance': 'V_total / J',
    'admin.design.col.signed': 'Signature',
    'admin.design.col.period': 'Période',
    'admin.design.col.audit_partner': "Partenaire d'audit",
    'admin.design.col.features': 'Fonctionnalités',
    'admin.design.col.entity': 'Élément',
    'admin.design.col.input': 'Paramètre',
    'admin.design.col.value': 'Valeur',
    'admin.design.col.source': 'Source',
    'admin.design.col.signal': 'Signal',
    'admin.design.col.reading': 'Mesure',
    'admin.design.col.recommendation': 'Recommandation',
    'admin.design.notes.kpi.total': 'Total des billets de trésorerie',
    'admin.design.notes.kpi.live': 'Levées en cours',
    'admin.design.notes.kpi.repaying': 'En remboursement',
    'admin.design.notes.kpi.raised': 'Capital émis',
    'admin.design.notes.tab.all': 'Toutes',
    'admin.design.notes.tab.live': 'En cours',
    'admin.design.notes.tab.repaying': 'En remboursement',
    'admin.design.notes.tab.matured': 'Échues',
    'admin.design.notes.tab.failed': 'Échouées',
    'admin.design.notes.notes.title': 'Billets de trésorerie',
    'admin.design.notes.notes.empty':
        'Aucun billet de trésorerie à afficher pour le moment.',
    'admin.design.primary_market.kpi.active': 'Levées actives',
    'admin.design.primary_market.kpi.active.sub': 'En cours',
    'admin.design.primary_market.kpi.in_flight': 'Levé par les levées actives',
    'admin.design.primary_market.kpi.in_flight.sub':
        'Engagé dans les levées en cours',
    'admin.design.primary_market.kpi.fill': 'Remplissage moyen',
    'admin.design.primary_market.kpi.fill.sub': "De l'objectif",
    'admin.design.primary_market.kpi.completion': "Taux d'achèvement",
    'admin.design.primary_market.kpi.completion.sub': "Atteignent l'objectif",
    'admin.design.primary_market.trend.title': 'Évolution du financement',
    'admin.design.primary_market.trend.empty':
        'Aucun financement à représenter pour le moment.',
    'admin.design.primary_market.raises.title': 'Levées en cours',
    'admin.design.primary_market.raises.empty':
        'Aucune levée en cours à afficher pour le moment.',
    'admin.design.secondary_market.kpi.volume': 'Volume du jour',
    'admin.design.secondary_market.kpi.orders': 'Ordres ouverts',
    'admin.design.secondary_market.kpi.orders.sub': 'Dans le carnet',
    'admin.design.secondary_market.kpi.trades': 'Total des transactions',
    'admin.design.secondary_market.kpi.trades.sub': 'Depuis le début',
    'admin.design.secondary_market.kpi.tradable': 'Billets de trésorerie émis',
    'admin.design.secondary_market.kpi.tradable.sub':
        'Émises aux investisseurs, tout état',
    'admin.design.secondary_market.activity.title': 'Activité de négociation',
    'admin.design.secondary_market.activity.empty':
        'Aucune transaction à représenter pour le moment.',
    'admin.design.secondary_market.market.title':
        'Marché par billet de trésorerie',
    'admin.design.secondary_market.market.sub':
        'Ordres de vente ouverts, prix moyen demandé par rapport au pair et volume sur 30 jours.',
    'admin.design.secondary_market.market.empty':
        'Aucun ordre ouvert à afficher pour le moment.',
    'admin.design.risk.kpi.exposure': 'Exposition au risque',
    'admin.design.risk.kpi.late': 'Retards de paiement',
    'admin.design.risk.kpi.distressed': 'Billets de trésorerie en difficulté',
    'admin.design.risk.kpi.default_probability': 'Prob. moyenne de défaut',
    'admin.design.risk.distressed.title':
        'Billets de trésorerie en difficulté · alerte précoce',
    'admin.design.risk.distressed.empty':
        'Aucun billet de trésorerie en difficulté à afficher pour le moment.',
    'admin.design.reports.kpi.published': 'Audités et publiés',
    'admin.design.reports.kpi.awaiting': "En attente d'audit",
    'admin.design.reports.kpi.breached': 'SLA dépassé',
    'admin.design.reports.kpi.on_time': "Taux d'audit à temps",
    'admin.design.reports.field.title':
        "Opérations d'audit flash sur le terrain",
    'admin.design.reports.field.sub':
        "Chaque visite de terrain avec son CPA, l'écart, l'heure de validation et les constats signés.",
    'admin.design.reports.field.empty':
        'Aucune mission ISRS 4400 enregistrée pour le moment.',
    'admin.design.reports.monthly.title':
        'Suivi de conformité des audits mensuels',
    'admin.design.reports.monthly.sub':
        'Relevés mensuels, vérifiés sur place avant le 7.',
    'admin.design.reports.monthly.empty': 'Rien dans cette vue.',
    'admin.design.compliance.kpi.kyc_completion': 'Achèvement KYC',
    'admin.design.compliance.kpi.aml_alerts': 'Alertes AML',
    'admin.design.compliance.kpi.sanctions': 'Correspondances sanctions',
    'admin.design.compliance.kpi.pending': 'Revues en attente',
    'admin.design.compliance.queue.title': 'File de revue KYC',
    'admin.design.compliance.queue.empty':
        'Aucune revue KYC à afficher pour le moment.',
    'admin.design.payments.kpi.deposits': 'Dépôts',
    'admin.design.payments.kpi.withdrawals': 'Retraits',
    'admin.design.payments.kpi.disbursed': 'Décaissé',
    'admin.design.payments.kpi.disbursed.sub': 'Aux entreprises',
    'admin.design.payments.kpi.awaiting': "En attente d'approbation",
    'admin.design.payments.kpi.awaiting.sub': 'Dans la file',
    'admin.design.payments.movement.title': "Mouvements d'argent",
    'admin.design.payments.movement.empty':
        "Aucun mouvement d'argent à représenter pour le moment.",
    'admin.design.payments.approvals.title': "File d'approbation",
    'admin.design.payments.approvals.empty':
        "Rien en attente d'approbation à afficher pour le moment.",
    'admin.design.ratings.kpi.rated': 'Notations publiées',
    'admin.design.ratings.kpi.changed': 'Bande modifiée',
    'admin.design.ratings.kpi.trending_down': 'En baisse',
    'admin.design.ratings.kpi.pinned': 'Fixées par le personnel',
    'admin.design.ratings.tab.changed': 'Bande modifiée',
    'admin.design.ratings.tab.trending_down': 'En baisse',
    'admin.design.ratings.tab.all': 'Toutes les entreprises',
    'admin.design.ratings.book.title': 'Le registre des notations',
    'admin.design.ratings.book.sub':
        "Entreprises dont la notation a été publiée avec une levée. Les notations des demandes en cours d'examen sont provisoires et figurent dans la file des demandes.",
    'admin.design.ratings.book.empty':
        'Aucune notation à afficher pour le moment.',
    'admin.design.deferrals.kpi.this_month': 'Reports ce mois-ci',
    'admin.design.deferrals.kpi.live': 'En cours',
    'admin.design.deferrals.kpi.deferred': 'Reporté',
    'admin.design.deferrals.kpi.extra_paid':
        'Supplément versé aux investisseurs',
    'admin.design.deferrals.awaiting.title': 'En attente de votre décision',
    'admin.design.deferrals.awaiting.empty':
        'Aucun plan en attente de décision à afficher pour le moment.',
    'admin.design.deferrals.live_plans.title': 'Plans en cours',
    'admin.design.deferrals.live_plans.sub': 'Approuvés et en cours.',
    'admin.design.deferrals.live_plans.empty':
        'Aucun plan en cours à afficher pour le moment.',
    'admin.design.deferrals.decided.title': 'Décidés',
    'admin.design.deferrals.decided.empty':
        'Aucune décision à afficher pour le moment.',
    'admin.design.plus.tab.tiers': 'Niveaux Plus',
    'admin.design.plus.tab.institutions': 'Institutions',
    'admin.design.plus.tab.all': 'Tous les investisseurs',
    'admin.design.plus.subscribers.title': 'Abonnés Rozine Plus',
    'admin.design.plus.subscribers.empty':
        'Aucun abonné à afficher pour le moment.',
    'admin.design.plus.orders.title': 'Ordres permanents',
    'admin.design.plus.orders.sub': 'Achats automatiques des comptes Plus.',
    'admin.design.plus.orders.empty':
        'Aucun ordre permanent à afficher pour le moment.',
    'admin.design.finance.kpi.revenue': 'Tous les revenus',
    'admin.design.finance.kpi.primary': 'Marché primaire',
    'admin.design.finance.kpi.investor_fees': 'Frais investisseurs',
    'admin.design.finance.kpi.secondary': 'Marché secondaire',
    'admin.design.finance.kpi.revenue.sub': 'Tous les flux, depuis le début',
    'admin.design.finance.kpi.revenue.sub_period':
        'Tous les flux, sur cette période',
    'admin.finance.period.showing': 'Affichage',
    'admin.finance.period.hint': 'Filtre chaque chiffre de cette page',
    'admin.finance.period.days': {
        one: '{count} jour',
        other: '{count} jours',
    },
    'admin.finance.period.year': '1 an',
    'admin.finance.period.to': 'au',
    'admin.finance.period.since': 'Depuis le {from}',
    'admin.finance.period.until': 'Jusqu’au {to}',
    'admin.design.finance.kpi.primary.sub':
        'Frais de plateforme et marge, part de Rozine',
    'admin.design.finance.kpi.investor_fees.sub':
        'Frais sur les gains des investisseurs',
    'admin.design.finance.kpi.secondary.sub': 'Frais de revente',
    'admin.design.finance.tab.streams': 'Sources de revenus',
    'admin.design.finance.raise.title': 'Marché primaire',
    'admin.design.finance.raise.sub':
        'Ce que les entreprises paient pour lever des fonds',
    'admin.design.finance.raise.empty': 'Aucuns frais de levée à afficher.',
    'admin.design.finance.earnings.title': 'Frais investisseurs',
    'admin.design.finance.earnings.sub':
        'Ce que les investisseurs paient sur leurs gains',
    'admin.design.finance.earnings.empty':
        'Aucuns frais sur les gains à afficher.',
    'admin.design.finance.trades.title': 'Marché secondaire',
    'admin.design.finance.trades.sub':
        'Ce que paient les sorties anticipées et les échanges',
    'admin.design.finance.trades.empty': "Aucuns frais d'échange à afficher.",
    'admin.design.finance.residual.title': 'Recouvrement des coûts et résidus',
    'admin.design.finance.residual.sub': "Petites lignes. N'en prévoyez rien.",
    'admin.design.finance.residual.empty':
        'Aucune ligne résiduelle à afficher.',
    'admin.design.finance.tab.sweep': 'Transfert des frais',
    'admin.design.finance.tab.partner_pay':
        'Rémunération des partenaires d’audit',
    'admin.design.finance.sweep.title': 'Transfert des frais',
    'admin.design.finance.sweep.sub':
        'Les frais gagnés par Rozine passent sur son compte d’exploitation uniquement par instruction du système, rapprochés des écritures de frais. Aucun compte d’exploitation n’est encore relié, donc rien n’a été transféré. Depuis le début.',
    'admin.design.finance.sweep.empty': 'Aucun frais gagné pour l’instant.',
    'admin.design.finance.partner_pay.title':
        'Rémunération des partenaires d’audit',
    'admin.design.finance.partner_pay.sub':
        'Chaque partenaire gagne une part des frais de plateforme sur les billets de trésorerie qu’il vérifie, au taux en vigueur lors du financement, et 25 % de la marge sur les anciens billets. Les paiements ne fonctionnent pas encore, donc tout ce qui est crédité reste dû. Une suspension retient la rémunération d’un partenaire jusqu’à ce que la Trésorerie la lève.',
    'admin.design.finance.partner_pay.empty':
        'Aucun partenaire d’audit n’a encore été crédité.',
    'admin.design.messaging.tab.automations': 'Automatisations',
    'admin.design.messaging.tab.templates': 'Modèles',
    'admin.design.messaging.tab.campaigns': 'Campagnes',
    'admin.design.messaging.tab.history': 'Historique',
    'admin.design.messaging.automations.title': 'Automatisations',
    'admin.design.messaging.automations.empty':
        'Aucune automatisation à afficher pour le moment.',
    'admin.design.messaging.templates.title': 'Modèles',
    'admin.design.messaging.templates.empty':
        'Aucun modèle à afficher pour le moment.',
    'admin.design.messaging.campaigns.title': 'Campagnes',
    'admin.design.messaging.campaigns.empty':
        'Aucune campagne à afficher pour le moment.',
    'admin.messaging.broadcast.open': 'Nouvelle diffusion',
    'admin.messaging.broadcast.title': 'Envoyer une diffusion',
    'admin.messaging.broadcast.explain':
        'Pour un arrêt du marché, une liquidation ou toute information que chaque compte doit connaître. Chaque personne la reçoit dans l’application et par e-mail.',
    'admin.messaging.broadcast.audience': 'Destinataires',
    'admin.messaging.broadcast.subject': 'Objet',
    'admin.messaging.broadcast.body': 'Message',
    'admin.messaging.broadcast.cancel': 'Annuler',
    'admin.messaging.broadcast.continue': 'Continuer',
    'admin.messaging.broadcast.stage_title': 'Envoyer cette diffusion',
    'admin.messaging.broadcast.stage_body':
        '« {subject} » sera envoyé à {audience} dans l’application et par e-mail. Il ne peut pas être rappelé.',
    'admin.messaging.broadcast.cta': 'Envoyer la diffusion',
    'admin.messaging.broadcast.placeholder':
        'Pourquoi envoyez-vous ce message ? Par exemple : marché suspendu selon SEC-R08 pendant le rapprochement.',
    'admin.messaging.broadcast.sent': '{delivered} sur {recipients} · {date}',
    'admin.messaging.broadcast.recipient': 'E-mail du compte',
    'admin.messaging.broadcast.preview': 'Ce qui sera envoyé',
    'admin.messaging.broadcast.reach': {
        one: 'Envoyé à {count} compte',
        other: 'Envoyé à {count} comptes',
    },
    'admin.messaging.broadcast.reach_account': 'Envoyé à {email} uniquement',
    'admin.messaging.broadcast.to_account': 'Un compte · {name}',
    'admin.messaging.trigger.platform.announcement':
        'Quand la Conformité ou un super-admin envoie une diffusion',
    'admin.messaging.template.account.platform_announcement':
        'Message de Rozine',
    'investor.notices.platform.announcement.title': 'Message de Rozine',
    'admin.design.messaging.history.title': 'Historique',
    'admin.design.messaging.history.empty':
        'Aucun message à afficher pour le moment.',
    'admin.messaging.col.recipient': 'Destinataire',
    'admin.messaging.col.message': 'Message',
    'admin.messaging.col.category': 'Catégorie',
    'admin.messaging.col.why': 'Pourquoi il a été envoyé',
    'admin.messaging.col.via': 'Via',
    'admin.messaging.col.when': 'Quand',
    'admin.messaging.source.automation': 'Automatisation',
    'admin.messaging.status.delivered': 'Dans la boîte de l’app',
    'admin.messaging.status.sent': 'E-mail envoyé',
    'admin.messaging.status.failed': 'Échec de l’e-mail',
    'admin.messaging.channel.in_app': 'Dans l’app',
    'admin.messaging.channel.mail': 'E-mail',
    'admin.messaging.category.onboarding': 'Inscription',
    'admin.messaging.category.wallet': 'Portefeuille',
    'admin.messaging.category.fundraising': 'Levée de fonds',
    'admin.messaging.category.portfolio': 'Investissements',
    'admin.messaging.category.reporting': 'Rapports',
    'admin.messaging.category.security': 'Sécurité',
    'admin.messaging.category.underwriting': 'Analyse',
    'admin.messaging.category.payments': 'Paiements',
    'admin.messaging.category.audits': 'Audits',
    'admin.messaging.category.support': 'Assistance',
    'admin.messaging.category.general': 'Général',
    'admin.messaging.audience.investor': 'Investisseurs',
    'admin.messaging.audience.business': 'Entreprises',
    'admin.messaging.audience.auditor': 'Partenaires d’audit',
    'admin.messaging.audience.everyone': 'Tous les titulaires de compte',
    'admin.messaging.audience.account': 'Un compte (pour tester un message)',
    'admin.messaging.audience.staff': 'Équipe Rozine',
    'admin.messaging.trigger.verification.approved':
        'La conformité approuve une vérification d’identité',
    'admin.messaging.trigger.verification.rejected':
        'La conformité renvoie une vérification d’identité',
    'admin.messaging.trigger.verification.submitted':
        'Une personne envoie sa vérification d’identité',
    'admin.messaging.trigger.role.application_submitted':
        'Une personne envoie une demande Entreprise ou Auditeur',
    'admin.messaging.trigger.role.application_returned':
        'La Conformité renvoie une demande Entreprise ou Auditeur',
    'admin.messaging.trigger.role.application_approved':
        'La Conformité approuve une demande Entreprise ou Auditeur',
    'admin.messaging.trigger.role.application_rejected':
        'La Conformité refuse une demande Entreprise ou Auditeur',
    'admin.messaging.trigger.market.units_bought':
        'Un achat sur le marché secondaire est réglé',
    'admin.messaging.trigger.market.units_sold':
        "Les parts mises en vente d'un détenteur sont vendues",
    'admin.messaging.trigger.market.listing_cancelled':
        "La Conformité ou une suspension annule l'annonce d'un détenteur",
    'admin.messaging.trigger.market.reservation_released':
        "Une suspension libère la réservation d'un acheteur",
    'admin.messaging.trigger.market.resale_reopened':
        'Une suspension qui a arrêté un ordre est levée',
    'admin.messaging.trigger.wallet.payout_received':
        'Le service verse à un détenteur sa part d’un remboursement',
    'admin.messaging.trigger.wallet.deposit_received':
        'Le prestataire confirme un dépôt',
    'admin.messaging.trigger.wallet.deposit_failed': 'Un dépôt n’aboutit pas',
    'admin.messaging.trigger.wallet.withdrawal_sent': 'Un retrait est versé',
    'admin.messaging.trigger.wallet.withdrawal_returned':
        'Un retrait revient dans le portefeuille',
    'admin.messaging.trigger.primary.refunded':
        'Une levée se clôt sans atteindre son objectif',
    'admin.messaging.trigger.primary.flash_audit_red_flag':
        "Un audit éclair échoue ou l'auditeur ne peut pas entrer",
    'admin.messaging.trigger.primary.report_published':
        'Le rapport mensuel d’une entreprise détenue est scellé',
    'admin.messaging.trigger.primary.raise_funded':
        'Une levée où l’investisseur s’est engagé est entièrement financée',
    'admin.messaging.trigger.primary.automatic_commitment':
        "L'investissement automatique engage de l'argent pour l'investisseur",
    'admin.messaging.trigger.primary.automatic_standby':
        "L'investissement automatique met l'investisseur en attente sur une levée complète",
    'admin.messaging.trigger.wallet.budget_reminder':
        "L'investisseur n'a pas atteint son budget mensuel",
    'admin.messaging.trigger.primary.commitment_confirmed':
        'L’investisseur confirme un achat',
    'admin.messaging.trigger.primary.holding_issued':
        'Des billets de trésorerie sont émis pour l’investisseur',
    'admin.messaging.trigger.security.password_changed':
        'Le mot de passe est modifié',
    'admin.messaging.trigger.security.payout_account_linked':
        'Un compte de versement est lié',
    'admin.messaging.trigger.security.payout_account_unlinked':
        'Un compte de versement est retiré',
    'admin.messaging.trigger.security.new_device':
        'Un nouvel appareil se connecte',
    'admin.messaging.trigger.business.deposit_received':
        'Le prestataire confirme un dépôt de l’entreprise',
    'admin.messaging.trigger.business.application_approved':
        'Une demande de billet de trésorerie est approuvée',
    'admin.messaging.trigger.business.application_closed':
        'Une demande soumise ne peut plus être approuvée et se clôture',
    'admin.messaging.trigger.business.raise_expired':
        'La levée se clôt sans atteindre son objectif',
    'admin.messaging.trigger.business.raise_funded':
        'Une levée atteint son objectif',
    'admin.messaging.trigger.business.raise_opened':
        'Une levée programmée s’ouvre',
    'admin.messaging.trigger.business.waitlist_joined':
        'Une nouvelle entreprise rejoint la liste d’attente',
    'admin.messaging.trigger.business.waitlist_rescheduled':
        'La date de début prévue d’une entreprise en attente change',
    'admin.messaging.trigger.business.waitlist_released':
        'Une entreprise en attente est libérée et sa visite réservée',
    'admin.messaging.trigger.business.raise_cancelled_missed_final':
        'Une nouvelle levée est annulée après une dernière échéance manquée',
    'admin.messaging.trigger.business.raise_refresh_due':
        'Une levée programmée attend depuis 14 jours',
    'admin.messaging.trigger.business.disbursement_sent':
        'Les fonds sont versés sur le portefeuille de l’entreprise',
    'admin.messaging.trigger.business.repayment_received':
        'Une entreprise paie un remboursement depuis son portefeuille',
    'admin.messaging.trigger.business.withdrawal_sent':
        'Un retrait de l’entreprise est versé',
    'admin.messaging.trigger.business.withdrawal_returned':
        'Un retrait de l’entreprise revient',
    'admin.messaging.trigger.business.report_sealed':
        'Le partenaire d’audit scelle le rapport mensuel',
    'admin.messaging.trigger.business.report_review_closing':
        'La fenêtre pour contester un rapport se ferme',
    'admin.messaging.trigger.business.reporting_window_open':
        'Un audit mensuel s’ouvre pour une entreprise ayant un billet de trésorerie actif',
    'admin.messaging.trigger.business.readiness_stage_changed':
        'Une entreprise change d’étape de préparation',
    'admin.messaging.trigger.business.readiness_requirement_due':
        'Une exigence de préparation devient due',
    'admin.messaging.trigger.business.readiness_requirement_closing':
        'Il reste 14 jours pour une exigence de préparation',
    'admin.messaging.trigger.business.readiness_requirement_overdue':
        'Une exigence de préparation passe en retard',
    'admin.messaging.trigger.business.visit_ready_open':
        'La liste de préparation de la visite s’ouvre 14 jours avant une échéance',
    'admin.messaging.trigger.business.visit_ready_reminder':
        'Des éléments de la liste ne sont pas cochés 11 jours avant une échéance',
    'admin.messaging.trigger.auditor.accreditation_approved':
        'L’accréditation est approuvée',
    'admin.messaging.trigger.auditor.accreditation_rejected':
        'L’accréditation est refusée',
    'admin.messaging.trigger.auditor.job_offered':
        'Une mission d’audit est proposée',
    'admin.messaging.trigger.auditor.report_reminder':
        'L’équipe rappelle un rapport au partenaire d’audit',
    'admin.messaging.trigger.auditor.accreditation_renewal_due':
        'Le renouvellement de la licence arrive à échéance',
    'admin.messaging.trigger.support.complaint_acknowledged':
        'Le support accuse réception d’une réclamation',
    'admin.messaging.trigger.support.complaint_answered':
        'Le support répond à une réclamation',
    'admin.messaging.trigger.support.complaint_resolved':
        'Une réclamation est résolue',
    'admin.messaging.automations.live': '{count} automatisations actives',
    'admin.messaging.automations.fire':
        'Chacune se déclenche d’elle-même lorsque son événement survient',
    'admin.messaging.automations.group': 'Automatisations · {audience}',
    'admin.design.col.on': 'Active',
    'admin.messaging.timing': 'Dès l’événement · {channels}',
    'admin.messaging.state.live': 'Active',
    'admin.messaging.automations.sub':
        'Chaque avis part de lui-même lorsque son événement est enregistré. Ils ne sont pas encore modifiables depuis la console.',
    'admin.messaging.templates.sub':
        'Les e-mails transactionnels envoyés par Rozine. Ils ne sont pas encore modifiables depuis la console.',
    'admin.messaging.rule.funds_disbursed': 'Fonds décaissés',
    'admin.messaging.rule.verification_approved': 'Vérification approuvée',
    'admin.messaging.rule.raise_fully_funded': 'Levée entièrement financée',
    'admin.messaging.template.account.new_device_sign_in':
        'Connexion depuis un nouvel appareil',
    'admin.messaging.template.account.onboarding_update':
        'Mise à jour de l’inscription',
    'admin.messaging.template.account.one_time_code': 'Code à usage unique',
    'admin.messaging.template.account.reset_password':
        'Réinitialisation du mot de passe',
    'admin.messaging.template.account.verify_email':
        'Vérification de l’adresse e-mail',
    'admin.messaging.template.account.account_recovered':
        'Compte récupéré par l’équipe',
    'admin.messaging.template.auditor.accreditation_decided':
        'Décision d’accréditation',
    'admin.messaging.template.auditor.job_offered': 'Mission d’audit proposée',
    'admin.messaging.template.business.application_decided':
        'Décision sur la demande',
    'admin.messaging.template.business.disbursement_sent': 'Fonds décaissés',
    'admin.messaging.template.business.raise_expired': 'Levée expirée',
    'admin.messaging.template.business.repayment_reminder':
        'Rappel de remboursement',
    'admin.messaging.template.business.reporting_window_open':
        'Rappel du rapport mensuel',
    'admin.messaging.template.investor.investment_confirmed':
        'Investissement confirmé',
    'admin.messaging.template.investor.payment_delayed': 'Paiement retardé',
    'admin.messaging.template.investor.payout_received': 'Versement reçu',
    'admin.messaging.template.investor.purchase_confirmed': 'Achat confirmé',
    'admin.messaging.template.investor.raise_expired': 'Levée expirée',
    'admin.messaging.template.investor.report_published': 'Rapport publié',
    'admin.messaging.template.investor.verification_decided':
        'Décision de vérification',
    'admin.messaging.template.investor.wallet_transfer_completed':
        'Transfert du portefeuille effectué',
    'admin.messaging.no_match':
        'Aucun message ne correspond à votre recherche.',
    'admin.messaging.older': 'Messages plus anciens',
    'admin.messaging.newest': 'Messages les plus récents',
    'admin.design.academies.kpi.completed': 'Leçons terminées',
    'admin.design.academies.kpi.live': 'Leçons en ligne',
    'admin.design.col.track': 'Parcours',
    'admin.design.col.topics': 'Thèmes',
    'admin.design.academies.kpi.tracks': 'Parcours',
    'admin.design.academies.kpi.checks': 'Vérifications rapides',
    'admin.design.academies.kpi.completed.sub':
        'Conservé sur l’appareil de chaque apprenant',
    'admin.design.academies.lessons.sub':
        'Chaque thème se termine par une vérification rapide. La progression reste sur l’appareil de l’apprenant : les leçons terminées et les scores ne sont donc pas indiqués ici.',
    'admin.design.academies.tab.investor': 'Académie Investisseurs',
    'admin.design.academies.tab.business': 'Académie Entreprises',
    'admin.design.academies.tab.auditor': 'Académie Auditeurs',
    'admin.design.academies.tab.all': 'Toutes',
    'admin.design.academies.lessons.live': '{count} en ligne',
    'admin.design.academies.lessons.live_in': '{count} en ligne dans {app}',
    'admin.design.academies.app.investor': 'l’app Investisseur',
    'admin.design.academies.app.business': 'l’app Entreprise',
    'admin.design.academies.app.auditor': 'l’app Auditeur',
    'admin.design.academies.state.live': 'En ligne',
    'admin.design.academies.lessons.title': 'Leçons',
    'admin.design.academies.lessons.empty':
        'Aucune leçon à afficher pour le moment.',
    'admin.design.app_control.tab.pauses': 'Pauses',
    'admin.design.app_control.tab.sandbox': 'Bac à sable',
    'admin.design.app_control.tab.apps': 'Applications et contenu',
    'admin.design.app_control.tab.legal': 'Textes juridiques',
    'admin.design.app_control.apps.title': 'Applications',
    'admin.design.app_control.apps.sub':
        'Les applications Investisseur, Entreprise et Auditeur et leurs fonctionnalités.',
    'admin.design.app_control.apps.empty':
        "Aucun réglage d'application à afficher pour le moment.",
    'admin.design.app_control.app.investor': 'Application Investisseur',
    'admin.design.app_control.app.business': 'Application Entreprise',
    'admin.design.app_control.app.auditor': 'Application Auditeur',
    'admin.design.app_control.online': 'En ligne',
    'admin.design.app_control.feature.sign_ups': 'Nouvelles inscriptions',
    'admin.design.app_control.feature.secondary_market': 'Marché secondaire',
    'admin.design.app_control.feature.academy': 'Académie Investisseur',
    'admin.design.app_control.feature.note_creation': 'Création de RNP',
    'admin.design.app_control.feature.monthly_reports': 'Rapports mensuels',
    'admin.design.app_control.feature.auditor_sign_ups':
        'Inscriptions des auditeurs',
    'admin.design.app_control.feature.auto_dispatch':
        'Affectation automatique par district',
    'admin.design.app_control.feature.flash_audits': 'Audits flash (24 h)',
    'admin.design.app_control.state.live': 'Actif',
    'admin.design.app_control.state.not_built': 'Pas encore développé',
    'admin.design.app_control.sandbox.title': 'Limites du bac à sable',
    'admin.design.app_control.sandbox.sub':
        'Part utilisée de chaque limite du bac à sable de la CMA. Rien n’est accepté au-delà d’une limite.',
    'admin.design.app_control.sandbox.empty':
        'Aucune utilisation à afficher pour l’instant.',
    'admin.design.app_control.sandbox.businesses':
        'Entreprises au mandat actif',
    'admin.design.app_control.sandbox.investors': 'Investisseurs vérifiés',
    'admin.design.app_control.sandbox.principal': 'Capital restant dû',
    'admin.design.app_control.content.title': 'Contenu',
    'admin.design.app_control.content.sub':
        'Les éléments des applications Investisseur, Entreprise et Auditeur.',
    'admin.design.app_control.content.empty':
        'Aucun contenu à afficher pour le moment.',
    'admin.design.app_control.type.business': 'Entreprise',
    'admin.design.app_control.unrated': 'Pas encore noté',
    'admin.design.app_control.content_state.active': 'Actif',
    'admin.design.app_control.content_state.pending': 'Vérification en attente',
    'admin.design.engines.tab.sizing': 'Dimensionnement',
    'admin.design.engines.tab.refinance': 'Refinancement',
    'admin.design.engines.tab.queue': "La file d'attente",
    'admin.design.engines.tab.floors': 'Planchers partenaires',
    'admin.design.engines.tab.cpa': 'Répartition CPA',
    'admin.design.engines.tab.loss': 'Courbes de pertes',
    'admin.design.engines.sizing.title': 'Dimensionnement',
    'admin.design.engines.sizing.empty':
        'Aucun paramètre de dimensionnement à afficher pour le moment.',
    'admin.design.engines.refinance.title': 'Refinancement',
    'admin.design.engines.refinance.empty':
        'Aucun paramètre de refinancement à afficher pour le moment.',
    'admin.design.engines.queue.title': "La file d'attente",
    'admin.design.engines.queue.empty':
        "Aucun paramètre de file d'attente à afficher pour le moment.",
    'admin.design.engines.floors.title': 'Planchers partenaires',
    'admin.design.engines.floors.empty':
        'Aucun plancher partenaire à afficher pour le moment.',
    'admin.design.engines.cpa.title': 'Répartition CPA',
    'admin.design.engines.cpa.empty':
        'Aucun paramètre de répartition CPA à afficher pour le moment.',
    'admin.design.engines.loss.title': 'Courbes de pertes',
    'admin.design.engines.loss.empty':
        'Aucune courbe de pertes à afficher pour le moment.',
    'admin.design.policies.tab.fees': 'Frais',
    'admin.design.policies.tab.underwriting': 'Souscription',
    'admin.design.policies.tab.business': 'Éligibilité entreprises',
    'admin.design.policies.tab.investor': 'Éligibilité investisseurs',
    'admin.design.policies.tab.kyc': 'Exigences KYC',
    'admin.design.policies.tab.penalties': 'Conformité et pénalités',
    'admin.design.policies.tab.limits': 'Limites',
    'admin.design.policies.fees.sub':
        "Ce que chaque partie paie à Rozine, et la part versée à l'auditeur attitré.",
    'admin.design.policies.underwriting.sub':
        'Les règles qui décident si une levée est approuvée et à quelles conditions.',
    'admin.design.policies.business.sub':
        'Qui peut lever des fonds sur Rozine.',
    'admin.design.policies.investor.sub': 'Qui peut investir sur Rozine.',
    'admin.design.policies.kyc.sub':
        "Ce que chaque partie doit fournir. Un élément requis bloque les opérations tant qu'il manque ; un élément non collecté n'est jamais demandé.",
    'admin.design.policies.penalties.sub':
        'Comment Rozine traite les difficultés, les défauts et les infractions.',
    'admin.design.policies.limits.sub':
        "Garde-fous sur l'activité dans les deux applications.",
    'admin.design.policies.rules.empty':
        'Aucune règle à afficher pour le moment.',
    'admin.design.system_health.signals.title': 'Signaux',
    'admin.design.system_health.signals.empty':
        'Aucun signal à afficher pour le moment.',
    'admin.pending.title': "Rien pour l'instant",
    'admin.pending.body':
        "Cette partie de la console n'est pas encore connectée. Elle affichera les données dès que la plateforme les enregistrera.",
    'admin.nav.today': 'Tableau de bord',
    'admin.nav.businesses': 'Entreprises',
    'admin.nav.investors': 'Investisseurs',
    'admin.nav.auditors': 'Auditeurs',
    'admin.nav.applications': 'Demandes',
    'admin.nav.disbursements': 'Décaissements',
    'admin.nav.ledger': 'Grand livre',
    'admin.nav.staff': 'Personnel et rôles',
    'admin.nav.events': 'Activité et audit',
    'admin.section.about': 'À propos de {title}',
    'admin.section.today.title': 'Centre des opérations Rozine',
    'admin.section.today.subtitle':
        "La santé de la plateforme en un coup d'œil",
    'admin.section.today.search':
        'Rechercher entreprises, billets de trésorerie, investisseurs…',
    'admin.section.applications.title': 'File des demandes',
    'admin.section.applications.subtitle':
        'Examiner et souscrire les nouvelles demandes de RNP',
    'admin.section.applications.search': 'Entreprise ou identifiant…',
    'admin.section.disbursements.title': 'Décaissements',
    'admin.section.disbursements.subtitle':
        'Levées approuvées en attente de versement. Au-delà du seuil, deux personnes différentes doivent approuver chaque versement.',
    'admin.section.disbursements.search':
        'Rechercher par entreprise, billet de trésorerie ou référence…',
    'admin.section.businesses.title': 'Annuaire des entreprises',
    'admin.section.businesses.subtitle':
        'Toutes les entreprises vérifiées de la plateforme',
    'admin.section.businesses.search': 'Rechercher une entreprise…',
    'admin.section.investors.title': 'Annuaire des investisseurs',
    'admin.section.investors.subtitle':
        'Gérer les comptes investisseurs et le KYC',
    'admin.section.investors.search': 'Rechercher par nom ou KYC…',
    'admin.section.auditors.title': "Réseau d'auditeurs",
    'admin.section.auditors.subtitle':
        'Partenaires ICPAR, leurs licences et leur statut',
    'admin.section.auditors.search': 'Rechercher par nom, cabinet ou district…',
    'admin.section.staff.title': 'Personnel et rôles',
    'admin.section.staff.subtitle':
        "Comptes des opérateurs, leurs rôles et l'état du compte",
    'admin.section.staff.search': 'Rechercher par nom ou e-mail…',
    'admin.section.ledger.title': 'Grand livre',
    'admin.section.ledger.subtitle':
        "Chaque mouvement d'argent, le plus récent d'abord. Ouvrez-en un pour voir ses écritures.",
    'admin.section.ledger.search': 'Rechercher par type, partie, référence…',
    'admin.section.events.title': 'Activité et audit',
    'admin.section.events.subtitle':
        'Registre immuable de chaque action — filtrer par auteur, action ou objet',
    'admin.section.events.search': 'Rechercher dans le journal…',
    'admin.command.open': 'Rechercher',
    'admin.command.title': 'Rechercher dans la console',
    'admin.command.placeholder':
        'Rechercher pages, réglages, personnes, références…',
    'admin.command.clear': 'Effacer',
    'admin.command.close': 'Fermer la recherche',
    'admin.command.cancel': 'Annuler',
    'admin.command.scopes': 'Afficher',
    'admin.command.results': 'Résultats',
    'admin.command.scope.all': 'Tout',
    'admin.command.scope.pages': 'Pages',
    'admin.command.scope.settings': 'Réglages',
    'admin.command.scope.people': 'Personnes',
    'admin.command.scope.businesses': 'Entreprises',
    'admin.command.scope.raises': 'Levées',
    'admin.command.scope.money': 'Argent',
    'admin.command.scope.cases': 'Audits et dossiers',
    'admin.command.recent': 'Récents',
    'admin.command.go_to': 'Aller à',
    'admin.command.best': 'Meilleur résultat',
    'admin.command.show_all': 'Tout afficher ({count})',
    'admin.command.corrected': 'Résultats pour {words}',
    'admin.command.searching': 'Recherche en cours…',
    'admin.command.failed': 'Certains résultats n’ont pas pu être chargés.',
    'admin.command.retry': 'Réessayer',
    'admin.command.none': 'Aucun résultat pour « {term} »',
    'admin.command.none_hint':
        'Vérifiez l’orthographe, ou essayez un nom, une référence ou un réglage. La recherche couvre uniquement ce que votre rôle peut ouvrir.',
    'admin.command.elsewhere': {
        one: 'Il y a {count} résultat hors de {scope}.',
        other: 'Il y a {count} résultats hors de {scope}.',
    },
    'admin.command.everything': 'Tout rechercher',
    'admin.command.main_menu': 'Menu principal',
    'admin.command.browse': 'Saisissez pour rechercher : {scope}.',
    'admin.command.key.move': 'naviguer',
    'admin.command.key.open': 'ouvrir',
    'admin.command.key.new_tab': 'nouvel onglet',
    'admin.command.role': 'Affiche uniquement ce que vous pouvez ouvrir',
    'admin.command.state.active': 'Actif',
    'admin.command.state.frozen': 'Gelé',
    'admin.command.state.deleted': 'Supprimé',
    'admin.command.state.offered': 'Proposé',
    'admin.command.state.accepted': 'Accepté',
    'admin.command.state.with_rozine': 'Chez Rozine',
    'admin.command.state.completed': 'Terminé',
    'admin.command.state.withdrawn': 'Retiré',
    'admin.search.label': 'Rechercher dans cette section',
    'admin.search.empty_title': 'Aucun résultat',
    'admin.search.clear': 'Effacer la recherche',
    'admin.search.empty_body':
        'Rien dans {section} ne correspond à « {term} ». Essayez un terme plus court ou différent.',
    'admin.account.open': 'Compte, {name}',
    'settings.back_to_console': 'Retour à la console d’administration',
    'settings.close.title': 'Supprimer le compte',
    'settings.close.description': 'Fermer définitivement votre compte Rozine',
    'settings.close.danger_zone': 'Zone sensible',
    'settings.close.ready_hint':
        'La fermeture de votre compte ne peut pas être annulée depuis l’application.',
    'settings.close.blocked_hint':
        'Certains éléments sont encore ouverts. Réglez-les avant de fermer votre compte.',
    'settings.close.blocked_title': 'Avant de pouvoir supprimer votre compte',
    'settings.close.blocked_description':
        'Votre compte reste ouvert jusqu’à ce que chacun de ces éléments soit réglé.',
    'settings.close.settle': 'Y aller',
    'settings.close.keep': 'Garder mon compte',
    'settings.close.confirm_title': 'Supprimer votre compte ?',
    'settings.close.confirm_description':
        'Cela ferme votre compte Rozine pour tous les rôles qu’il détient.',
    'settings.close.consequence.sign_in':
        'Vous ne pourrez plus vous connecter et vos comptes de versement liés ne pourront plus être utilisés.',
    'settings.close.consequence.records':
        'Rozine conserve vos dossiers pendant la durée exigée par le droit financier et fiscal rwandais, puis les supprime.',
    'settings.close.consequence.reopen':
        'Pour le rouvrir plus tard, écrivez à info@rozine.rw.',
    'settings.close.warning':
        'La suppression n’annule aucun montant qui vous est dû ou que vous devez. Rozine peut conserver les dossiers requis à des fins juridiques, fiscales et de lutte contre le blanchiment, conformément à nos Conditions.',
    'settings.close.reason': 'Pourquoi partez-vous ? (facultatif)',
    'settings.close.password': 'Mot de passe',
    'settings.close.type_delete': 'Tapez DELETE pour confirmer',
    'settings.close.submit': 'Supprimer définitivement le compte',
    'settings.close.processing': 'Suppression…',
    'settings.close.role.investor': 'Investisseur',
    'settings.close.role.business': 'Entreprise',
    'settings.close.role.auditor': 'Auditeur partenaire',
    'settings.close.role.staff': 'Personnel',
    'settings.close.blocker.STAFF_ACCOUNT':
        'Les comptes du personnel sont fermés par un administrateur, pas depuis les paramètres.',
    'settings.close.blocker.INVESTOR_WALLET_BALANCE':
        'Votre portefeuille contient encore de l’argent. Retirez-le d’abord vers votre propre compte.',
    'settings.close.blocker.INVESTOR_MONEY_MOVING':
        'Un dépôt est encore en cours. Attendez qu’il arrive, puis retirez-le.',
    'settings.close.blocker.INVESTOR_COMMITMENTS':
        'Vous avez de l’argent engagé dans une levée qui n’est pas encore clôturée.',
    'settings.close.blocker.INVESTOR_HOLDINGS':
        'Vous détenez encore des billets de trésorerie en cours de remboursement. Vendez-les sur le marché ou attendez leur remboursement.',
    'settings.close.blocker.INVESTOR_MARKET_ORDERS':
        'Vous avez une annonce ou un achat ouvert sur le marché. Annulez-le ou terminez-le d’abord.',
    'settings.close.blocker.BUSINESS_LIVE_RAISE':
        'Votre entreprise a une levée en cours ou pas encore décaissée.',
    'settings.close.blocker.BUSINESS_APPLICATION_IN_REVIEW':
        'Votre entreprise a une demande en cours d’examen.',
    'settings.close.blocker.BUSINESS_REPAYMENTS_OWED':
        'Votre entreprise doit encore des remboursements aux investisseurs.',
    'settings.close.blocker.BUSINESS_WALLET_BALANCE':
        'Le portefeuille de votre entreprise contient encore de l’argent. Retirez-le d’abord.',
    'settings.close.blocker.BUSINESS_MONEY_MOVING':
        'Un dépôt vers le portefeuille de votre entreprise est encore en cours.',
    'settings.close.blocker.AUDITOR_OPEN_AUDITS':
        'Vous avez un audit proposé ou en cours. Terminez-le ou refusez-le d’abord.',
    'settings.close.blocker.AUDITOR_REPORTS_PENDING':
        'Vous avez un rapport qui n’est pas encore final. Terminez-le d’abord.',
    'admin.account.close': 'Fermer le menu du compte',
    'admin.account.sign_out': 'Se déconnecter',
    'admin.role.analyst': 'Analyste',
    'admin.role.approver': 'Approbateur',
    'admin.role.superadmin': 'Super-administrateur',
    'admin.role.access.analyst': 'Accès au tri',
    'admin.role.access.approver': 'Accès approbateur',
    'admin.role.access.superadmin': 'Accès complet',
    'admin.role.compliance': 'Conformité',
    'admin.role.access.compliance': 'Accès conformité',
    'admin.role.treasury': 'Trésorerie',
    'admin.policy.investor_cap_percent':
        "Part maximale d'une levée pour un particulier",
    'admin.policy.institution_cap_percent':
        "Part maximale d'une levée pour une institution",
    'admin.policy.institution_min_commitment':
        'Minimum institutionnel · par mois',
    'admin.policy.institution_reminder_day':
        'Début des rappels de recharge · jour du mois',
    'admin.policy.raise_open_percent':
        'Ouverture de la levée · argent automatique prêt',
    'admin.policy.hint.investor_cap_percent':
        "Plafond qu'un investisseur particulier peut détenir d'une levée. Les fondateurs approuvent les changements.",
    'admin.policy.hint.institution_cap_percent':
        "Plafond qu'un investisseur institutionnel peut détenir d'une levée. Les fondateurs approuvent les changements.",
    'admin.policy.hint.institution_min_commitment':
        "Montant minimum qu'une institution s'engage à distribuer chaque mois via Auto-Deploy.",
    'admin.policy.hint.institution_reminder_day':
        'Jour où les institutions commencent à recevoir les rappels de recharge pour le mois suivant.',
    'admin.policy.hint.raise_open_percent':
        "Part d'une levée que l'investissement automatique doit pouvoir acheter avant son ouverture. 0 % ouvre chaque levée tout de suite. Les fondateurs approuvent les changements.",
    'admin.role.founder': 'Fondateur',
    'admin.role.access.founder': 'Approuve les changements de politique',
    'admin.role.supervisor': 'Superviseur CMA',
    'admin.role.access.supervisor': 'Consulte tout, ne modifie rien',
    'admin.policy_changes.title': 'Politiques approuvées par les fondateurs',
    'admin.policy_changes.intro': {
        one: "Un changement ne prend effet qu'après l'approbation de {count} fondateur.",
        other: "Un changement ne prend effet qu'après l'approbation des deux fondateurs ({count} approbations), chacun séparément. Un refus le clôt.",
    },
    'admin.policy_changes.waiting':
        'En attente · {done} sur {count} approbations',
    'admin.policy_changes.proposed': '{from} → {to}, proposé par {name}',
    'admin.policy_changes.approved_by': 'Approuvé par {name}',
    'admin.policy_changes.you_decided':
        "Vous avez décidé. L'autre fondateur décide ensuite.",
    'admin.policy_changes.approve': 'Approuver',
    'admin.policy_changes.reject': 'Refuser',
    'admin.policy_changes.change': 'Proposer un changement',
    'admin.policy_changes.new_value': 'Nouvelle valeur pour {name}',
    'admin.policy_changes.range': 'De {min} à {max}',
    'admin.policy_changes.next': 'Suivant',
    'admin.policy_changes.cancel': 'Annuler',
    'admin.policy_changes.day': 'Jour {day}',
    'admin.policy_changes.unit.years': {
        one: '{count} an',
        other: '{count} ans',
    },
    'admin.policy_changes.unit.hours': {
        one: '{count} heure',
        other: '{count} heures',
    },
    'admin.policy_changes.unit.days': {
        one: '{count} jour',
        other: '{count} jours',
    },
    'admin.policy_changes.unit.months': {
        one: '{count} mois',
        other: '{count} mois',
    },
    'admin.policy_changes.unit.minutes': {
        one: '{count} minute',
        other: '{count} minutes',
    },
    'admin.policy_changes.step': 'Par paliers de {step}',
    'admin.policy.affects.investor_cap_percent':
        'S’applique aux achats et à l’investissement automatique à partir de maintenant. Les parts déjà détenues sont conservées.',
    'admin.policy.affects.institution_cap_percent':
        'S’applique aux achats des institutions à partir de maintenant. Les parts déjà détenues sont conservées.',
    'admin.policy.affects.institution_min_commitment':
        'S’applique aux institutions qui postulent ou modifient leur engagement à partir de maintenant. Les engagements existants gardent leur montant.',
    'admin.policy.affects.institution_reminder_day':
        'S’applique à la prochaine série de rappels. Les rappels déjà envoyés ne changent pas.',
    'admin.policy.affects.raise_open_percent':
        'S’applique aux levées pas encore ouvertes. Les levées déjà ouvertes restent ouvertes.',
    'admin.policy.affects.sandbox_businesses':
        'S’applique aux approbations à partir de maintenant. Aucune entreprise déjà active n’est retirée.',
    'admin.policy.affects.sandbox_investors':
        'S’applique aux approbations d’identité à partir de maintenant. Aucun investisseur déjà vérifié n’est retiré.',
    'admin.policy.affects.sandbox_principal':
        'S’applique aux levées qui ouvrent à partir de maintenant. Les billets déjà levés gardent leur principal.',
    'admin.policy.affects.target_dscr':
        'Dimensionne les nouvelles offres. Les offres déjà faites, les offres signées et les billets en cours gardent la couverture utilisée.',
    'admin.policy.affects.unit_price':
        'S’applique aux offres faites à partir de maintenant. Levées à ce jour : {count}. Chacune garde son prix de la part, de même que ses investissements, ses détentions et ses versements. Le plus petit et le plus grand billet doivent être des parts entières.',
    'admin.policy.affects.min_principal':
        'S’applique aux nouvelles offres. Les offres déjà faites et les billets en cours gardent leurs bornes.',
    'admin.policy.affects.max_principal':
        'S’applique aux nouvelles offres et à l’exposition maximale d’une entreprise. Les offres déjà faites et les billets en cours gardent les leurs.',
    'admin.policy.affects.revenue_cap':
        'S’applique aux nouvelles offres. Les offres déjà faites et les billets en cours gardent leur plafond.',
    'admin.policy.affects.minimum_age':
        'S’applique aux vérifications d’identité soumises à partir de maintenant. Les investisseurs déjà vérifiés le restent.',
    'admin.policy.affects.complaint_acknowledge':
        'S’applique aux plaintes ouvertes à partir de maintenant. Plaintes ouvertes : {count}. Elles gardent leurs délais.',
    'admin.policy.affects.complaint_resolve':
        'S’applique aux plaintes ouvertes à partir de maintenant. Plaintes ouvertes : {count}. Elles gardent leurs délais.',
    'admin.policy.affects.withdrawal_min':
        'S’applique aux retraits demandés à partir de maintenant. Chaque retrait passé garde ses bornes.',
    'admin.policy.affects.withdrawal_max':
        'S’applique aux retraits demandés à partir de maintenant. Chaque retrait passé garde ses bornes.',
    'admin.policy.affects.resale_listing_days':
        'S’applique aux annonces de revente créées à partir de maintenant. Annonces ouvertes : {count}. Elles gardent leur date de fin.',
    'admin.policy.affects.resale_reservation_minutes':
        'S’applique aux réservations faites à partir de maintenant. Les réservations en cours gardent leur fin.',
    'admin.policy.affects.cpa_weekly_limit':
        'S’applique aux partenaires d’audit qui rejoignent à partir de maintenant. Partenaires inscrits : {count}. Ils gardent leur propre limite.',
    'admin.policy.affects.platform_fee':
        'S’applique aux levées versées à partir de maintenant. Levées déjà versées : {count}. Chacune garde les frais sous lesquels elle a été versée.',
    'admin.policy.affects.cpa_share':
        'S’applique aux levées versées à partir de maintenant. Levées déjà versées : {count}. Chacune garde la part du partenaire d’audit sous laquelle elle a été versée.',
    'admin.policy.affects.resale_fee':
        'S’applique aux annonces de revente créées à partir de maintenant. Annonces ouvertes : {count}. Chaque vente qui en découle garde leurs frais.',
    'admin.policy.affects.cooling_off_hours':
        'S’applique aux engagements pris à partir de maintenant. Levées ouvertes : {count}. Chaque engagement garde le délai de réflexion sous lequel il a été pris.',
    'admin.policy.affects.withdrawal_fee':
        "S'applique aux retraits demandés à partir de maintenant. Retraits jusqu'ici : {count}. Chacun garde les frais qui lui ont été facturés ; un retrait qui échoue rend tout le montant, frais compris.",
    'admin.policy.affects.repayment_fee':
        "S'applique aux remboursements effectués à partir de maintenant. Remboursements jusqu'ici : {count}. Chacun garde les frais qui lui ont été facturés ; les frais s'ajoutent aux échéances et ne vont jamais aux investisseurs.",
    'investor.wallet.rozine_fee': 'Frais Rozine',
    'admin.policy_changes.stage.propose.body_founder':
        "Rien ne change encore. Votre proposition vaut votre approbation ; l'autre fondateur doit aussi l'approuver avant qu'elle prenne effet.",
    'admin.today.attention.policy_decisions':
        'Changements de règles en attente de vous',
    'admin.policy.affects.listing_fee':
        'S’applique aux levées versées à partir de maintenant, et au versement affiché par chaque nouveau devis. Levées déjà versées : {count}. Chacune garde les frais sous lesquels elle a été versée.',
    'admin.policy.affects.application_fee':
        'S’applique aux levées versées à partir de maintenant, et au versement affiché par chaque nouveau devis. Levées déjà versées : {count}. Chacune garde les frais sous lesquels elle a été versée.',
    'admin.policy.option.min_rating.none': 'Aucune · toute notation peut lever',
    'admin.policy.option.min_rating.distressed': 'En difficulté ou mieux',
    'admin.policy.option.min_rating.stable': 'Stable ou mieux',
    'admin.policy.option.min_rating.strong': 'Solide uniquement',
    'admin.policy.term.distressed': 'En difficulté ou mieux',
    'admin.policy.term.stable': 'Stable ou mieux',
    'admin.policy.term.strong': 'Solide uniquement',
    'admin.policy.affects.min_revenue':
        'S’applique aux devis établis à partir de maintenant. Devis à ce jour : {count}. Chaque devis garde le plancher sous lequel il a été calculé.',
    'admin.policy.affects.min_rating':
        'S’applique aux devis établis à partir de maintenant. Devis à ce jour : {count}. Chaque devis garde la notation minimale sous laquelle il a été calculé.',
    'admin.policy.affects.max_notes':
        'S’applique aux levées ouvertes à partir de maintenant. Levées non clôturées : {count}. Chaque levée garde le nombre autorisé à son ouverture.',
    'admin.policy.affects.withdrawal_daily_cap':
        'S’applique aux retraits demandés à partir de maintenant. Retraits à ce jour : {count}. Chacun garde le plafond sous lequel il a été vérifié.',
    'admin.policy.affects.raise_days':
        'S’applique aux levées ouvertes à partir de maintenant. Levées ouvertes : {count}. Chacune garde sa propre échéance.',
    'admin.policy.affects.first_issue_months':
        'S’applique aux offres calculées à partir de maintenant pour une première levée. Une offre déjà faite, et chaque titre émis, garde la période sous laquelle il a été calculé.',
    'admin.policy.affects.rate_strong':
        'S’applique aux offres faites à partir de maintenant. Une offre déjà faite, et chaque billet émis, garde le taux auquel il a été fixé.',
    'admin.policy.affects.rate_stable':
        'S’applique aux offres faites à partir de maintenant. Une offre déjà faite, et chaque billet émis, garde le taux auquel il a été fixé.',
    'admin.policy.affects.rate_distressed':
        'S’applique aux offres faites à partir de maintenant. Une offre déjà faite, et chaque billet émis, garde le taux auquel il a été fixé.',
    'admin.policy.affects.rate_month_step':
        'S’applique aux offres faites à partir de maintenant. Une offre déjà faite, et chaque billet émis, garde le taux auquel il a été fixé.',
    'admin.policy.affects.min_term':
        'S’applique aux offres faites à partir de maintenant et aux durées qu’une entreprise peut choisir. Une offre déjà faite, et chaque billet émis, garde sa durée et son taux.',
    'admin.policy.affects.max_term':
        'S’applique aux offres faites à partir de maintenant et aux durées qu’une entreprise peut choisir. Une offre déjà faite, et chaque billet émis, garde sa durée et son taux.',
    'admin.policy.affects.repeat_issue_months':
        'S’applique aux offres calculées à partir de maintenant pour une nouvelle levée. Une offre déjà faite, et chaque titre émis, garde la période sous laquelle il a été calculé.',
    'admin.policy_changes.history': 'Décisions récentes',
    'admin.policy_changes.history_row': '{name} : {from} → {to} · {by}',
    'admin.policy_changes.status.applied': 'En vigueur',
    'admin.policy_changes.status.rejected': 'Refusé',
    'admin.policy_changes.status.pending': 'En attente',
    'admin.policy_changes.stage.propose.title':
        'Changer {name} de {from} à {to} ?',
    'admin.policy_changes.stage.propose.body':
        "Rien ne change encore. Les deux fondateurs doivent l'approuver, chacun séparément, avant qu'il prenne effet.",
    'admin.policy_changes.stage.propose.cta': 'Proposer le changement',
    'admin.policy_changes.stage.propose.placeholder':
        'Pourquoi ce changement ? Les fondateurs le lisent avant de décider.',
    'admin.policy_changes.stage.approve.title':
        'Approuver {name} : {from} → {to} ?',
    'admin.policy_changes.stage.approve.body':
        'Votre approbation est enregistrée à votre nom. Le changement prend effet une fois approuvé par chaque fondateur.',
    'admin.policy_changes.stage.approve.cta': 'Approuver le changement',
    'admin.policy_changes.stage.approve.placeholder':
        "Votre raison d'approuver.",
    'admin.policy_changes.stage.reject.title':
        'Refuser {name} : {from} → {to} ?',
    'admin.policy_changes.stage.reject.body':
        'Refuser clôt ce changement. La valeur en vigueur reste inchangée.',
    'admin.policy_changes.stage.reject.cta': 'Refuser le changement',
    'admin.policy_changes.stage.reject.placeholder': 'Votre raison de refuser.',
    'admin.role.access.treasury': 'Accès trésorerie',
    'admin.kyc.intro':
        'Vérifications d’identité de personnes qui souhaitent investir. Ouvrez-en une pour lire ses documents et ses contrôles automatiques. La décision se prend sur la page Utilisateurs, où chaque KYC est approuvé, renvoyé ou rejeté.',
    'admin.kyc.tabs': 'États de vérification',
    'admin.kyc.tab.submitted': "En attente d'examen",
    'admin.kyc.tab.decided': 'Traitées',
    'admin.kyc.table': "Demandes de vérification d'identité",
    'admin.kyc.queue': 'File de vérification KYC',
    'admin.kyc.col.document': 'Document',
    'admin.kyc.col.applicant': 'Demandeur',
    'admin.kyc.col.checks': 'Contrôles automatiques',
    'admin.kyc.submitted_ago': 'Envoyé {ago}',
    'admin.kyc.checks.passed': 'Tous les contrôles KYC automatiques réussis',
    'admin.kyc.checks.screening':
        "Âge, numéro d'identité, documents, selfie · sanctions et PPE filtrées chaque heure et avant l'approbation",
    'admin.kyc.check.age': '18 ans ou plus',
    'admin.kyc.check.id_number': "Format du numéro d'identité",
    'admin.kyc.check.documents': 'Photos du document envoyées',
    'admin.kyc.check.selfie': 'Selfie prise',
    'admin.kyc.stats.aml': 'Alertes LBC',
    'admin.kyc.stats.sanctions': 'Correspondances sanctions',
    'admin.kyc.stats.not_connected': 'Non connecté',
    'admin.kyc.stats.aml_sub':
        "La surveillance des transactions n'est pas encore connectée",
    'admin.kyc.stats.sanctions_sub':
        'Correspondances sanctions ou PPE ouvertes, levées dans Exceptions',
    'admin.kyc.col.status': 'Statut',
    'admin.kyc.col.decision': 'Décision',
    'admin.kyc.review': 'Examiner',
    'admin.kyc.review_named': 'Examiner {name}',
    'admin.kyc.stats.completion': 'Dossiers KYC approuvés',
    'admin.kyc.stats.completion_sub':
        "{verified} sur {total} soumissions dans l'app",
    'admin.kyc.stats.percent': '{value} %',
    'admin.kyc.stats.pending': 'Examens en attente',
    'admin.kyc.stats.turnaround': 'Délai moyen {hours} h',
    'admin.kyc.stats.turnaround_none': 'Aucune décision en 30 jours',
    'admin.kyc.id_type.national_id': "Carte d'identité nationale",
    'admin.kyc.id_type.passport': 'Passeport',
    'admin.kyc.id_type.drivers_license': 'Permis de conduire',
    'admin.kyc.status.draft': 'Rouverte',
    'admin.kyc.status.submitted': 'En attente',
    'admin.kyc.status.approved': 'Approuvée',
    'admin.kyc.licence.title': 'Licence ICPAR',
    'admin.kyc.licence.number': 'Licence {number}',
    'admin.kyc.licence.expires': 'Expire le {date}',
    'admin.kyc.slot.certificate': 'Certificat ICPAR',
    'admin.kyc.purpose.business':
        "Pour l'accès Entreprise · aucun accès Investisseur à l'approbation",
    'admin.kyc.purpose.auditor':
        "Pour l'accès Auditeur · l'approbation vérifie aussi la licence ICPAR et en fait un Auditeur",
    'admin.kyc.status.rejected': 'Renvoyée',
    'admin.kyc.empty.submitted': "Aucune demande n'attend d'examen.",
    'admin.kyc.empty.decided': 'Aucune décision pour le moment.',
    'admin.kyc.more': 'Afficher plus',
    'admin.kyc.drawer': "Demande de vérification d'identité",
    'admin.kyc.facts': 'Informations envoyées',
    'admin.kyc.fact.date_of_birth': 'Date de naissance',
    'admin.kyc.fact.id_type': 'Document',
    'admin.kyc.fact.id_number': 'Numéro du document',
    'admin.kyc.fact.submitted_at': 'Envoyée',
    'admin.kyc.documents': 'Documents',
    'admin.kyc.slot.front': "Recto de la pièce d'identité",
    'admin.kyc.slot.back': "Verso de la pièce d'identité",
    'admin.kyc.slot.selfie': 'Selfie',
    'admin.kyc.slot.passport': 'Page photo du passeport',
    'admin.kyc.document.replaced': 'Envoi remplacé',
    'admin.kyc.document.meta': '{name} · {size} Ko',
    'admin.kyc.document.open': 'Télécharger {name}',
    'admin.kyc.document.download': 'Télécharger',
    'admin.kyc.document.current': 'Documents actuels',
    'admin.kyc.document.earlier': 'Envois précédents',
    'admin.kyc.document.earlier_hint':
        "Fichiers que la personne a remplacés par un envoi plus récent. Ils sont conservés pour l'historique et ne portent pas de type de document, car leur contenu n'est pas vérifié.",
    'admin.kyc.document.view': 'Voir {slot}',
    'admin.kyc.document.show': 'Voir',
    'admin.kyc.document.view_file': 'Voir {name}',
    'admin.kyc.document.pdf': 'PDF',
    'admin.kyc.viewer.position': '{index} sur {total}',
    'admin.kyc.viewer.new_tab': 'Ouvrir dans un nouvel onglet',
    'admin.kyc.viewer.close': 'Fermer la visionneuse',
    'admin.kyc.viewer.previous': 'Document précédent',
    'admin.kyc.viewer.next': 'Document suivant',
    'admin.kyc.decision': 'Décision',
    'admin.kyc.history': 'Historique',
    'admin.kyc.command.verification.save': 'Étape enregistrée',
    'admin.kyc.command.verification.upload': 'Document téléversé',
    'admin.kyc.command.verification.submit': 'Envoyée pour examen',
    'admin.kyc.command.verification.approve': 'Approuvée par la conformité',
    'admin.kyc.command.verification.reject': 'Renvoyée par la conformité',
    'admin.kyc.approve': 'Approuver',
    'admin.kyc.reject': 'Renvoyer',
    'admin.kyc.stage.approve.title': 'Approuver cette identité',
    'admin.kyc.stage.approve.body':
        'Cela vérifie la personne et ouvre son accès Investisseur. Indiquez ce que vous avez vérifié.',
    'admin.kyc.stage.approve.cta': "Approuver l'identité",
    'admin.kyc.stage.approve.placeholder':
        'p. ex. La photo, le numéro et le selfie correspondent au titulaire du compte',
    'admin.kyc.stage.reject.title':
        'Renvoyer cette vérification pour modifications',
    'admin.kyc.stage.reject.body':
        'Cochez ce que la personne doit modifier et dites pourquoi. Elle reçoit un e-mail et voit chaque élément signalé sur son formulaire.',
    'admin.kyc.stage.reject.cta': 'Renvoyer pour modifications',
    'admin.kyc.stage.reject.placeholder':
        'p. ex. La photo de la pièce est floue. Téléversez une photo plus nette.',
    'admin.nav.mail_testers': 'Testeurs e-mail de préproduction',
    'admin.section.mail_testers.title': 'Testeurs e-mail de préproduction',
    'admin.section.mail_testers.subtitle':
        'Les personnes à qui la préproduction peut envoyer de vrais e-mails. Préproduction uniquement.',
    'admin.section.mail_testers.search': 'Rechercher un testeur par e-mail…',
    'admin.mail_testers.intro':
        'La préproduction n’envoie de vrais e-mails qu’aux testeurs approuvés ; les autres messages sont abandonnés. Ajoutez ici l’adresse exacte d’un testeur, avec un motif. Chaque modification est enregistrée à votre nom.',
    'admin.mail_testers.server.title': 'Toujours approuvés sur ce serveur',
    'admin.mail_testers.server.body':
        'Définis sur le serveur de préproduction. Modifiez-les là-bas, pas ici.',
    'admin.mail_testers.add.label': 'Ajouter un testeur',
    'admin.mail_testers.add.email': 'Adresse e-mail du testeur',
    'admin.mail_testers.add.placeholder': 'nom@exemple.com',
    'admin.mail_testers.add.cta': 'Ajouter le testeur',
    'admin.mail_testers.table': 'Testeurs nommés',
    'admin.mail_testers.col.email': 'E-mail',
    'admin.mail_testers.col.added_by': 'Ajouté par',
    'admin.mail_testers.col.added_at': 'Ajouté',
    'admin.mail_testers.col.actions': 'Actions',
    'admin.mail_testers.remove': 'Retirer',
    'admin.mail_testers.remove_label': 'Retirer {email}',
    'admin.mail_testers.empty': 'Aucun testeur nommé pour le moment.',
    'admin.mail_testers.stage.add.title': 'Ajouter {email} comme testeur',
    'admin.mail_testers.stage.add.body':
        'La préproduction pourra envoyer de vrais e-mails à cette adresse, y compris les messages d’inscription et de réinitialisation du mot de passe.',
    'admin.mail_testers.stage.add.cta': 'Ajouter le testeur',
    'admin.mail_testers.stage.add.placeholder':
        'Pourquoi cette personne a-t-elle besoin des e-mails de préproduction ?',
    'admin.mail_testers.stage.remove.title': 'Retirer {email}',
    'admin.mail_testers.stage.remove.body':
        'La préproduction cessera immédiatement d’envoyer des e-mails à cette adresse.',
    'admin.mail_testers.stage.remove.cta': 'Retirer le testeur',
    'admin.mail_testers.stage.remove.placeholder':
        'Pourquoi retirer ce testeur ?',
    'admin.drawer.close': 'Fermer',
    'admin.stage.reason_label': 'Motif pour le registre',
    'admin.stage.logged_as':
        "Consigné dans la piste d'audit au nom de {name} · {role}",
    'admin.stage.cancel': 'Annuler',
    'admin.rating.pending': 'Pas encore noté',
    'admin.rating.of_five': '{band} {score} / 5',
    'admin.rating.band.strong': 'Solide',
    'admin.rating.band.stable': 'Stable',
    'admin.rating.band.weak': 'Faible',
    'admin.rating.band.distressed': 'En difficulté',
    'admin.design.ratings.weights.title': 'Calcul de la notation',
    'admin.design.ratings.weights.sub':
        "Chaque critère est ramené de 0 à 100 sur sa plage, pondéré puis additionné ; le score divisé par 20 donne la note sur 5. Les plafonds de conduite s'appliquent ensuite.",
    'admin.design.ratings.weights.empty':
        'Seuls les analystes crédit voient la grille.',
    'admin.design.ratings.bands.title': 'Catégories',
    'admin.design.ratings.bands.empty':
        'Seuls les analystes crédit voient les catégories.',
    'admin.engine.target_dscr': 'DSCR cible',
    'admin.engine.minimum_dscr': 'DSCR minimal',
    'admin.engine.repeat_monthly_dscr': 'DSCR mensuel · nouvelle émission',
    'admin.engine.min_principal': 'Levée minimale',
    'admin.engine.max_principal': 'Levée maximale',
    'admin.engine.issuance_unit': 'Levée arrondie à',
    'admin.engine.first_issue_months': 'Mois audités · première émission',
    'admin.engine.repeat_issue_months': 'Mois audités · nouvelle émission',
    'admin.engine.tenors': 'Durée · mois',
    'admin.engine.rate_band': 'Fourchette de taux · fixe, tout compris',
    'admin.engine.platform_fee': 'Frais de plateforme · au décaissement',
    'admin.engine.cpa_share': "Part du partenaire d'audit",
    'admin.engine.coverage': 'Couverture de la dette',
    'admin.engine.cfads_margin': 'Trésorerie disponible / revenus',
    'admin.engine.nocf_stability': "Stabilité de la trésorerie d'exploitation",
    'admin.engine.positive_months': 'Mois de trésorerie positive',
    'admin.engine.history_depth': "Mois d'historique",
    'admin.engine.conduct': 'Conduite de remboursement et de reporting',
    'admin.engine.adverse_conduct_cap':
        'Plafond · rapports en retard ou manquants',
    'admin.engine.default_cap': 'Plafond · défaut',
    'admin.engine.strong': 'Solide',
    'admin.engine.stable': 'Stable',
    'admin.engine.weak': 'Faible',
    'admin.engine.distressed': 'En difficulté',
    'admin.design.engines.sizing.sub':
        "Les quatre limites s'appliquent et la plus basse l'emporte : capacité au DSCR cible, montant demandé, levée maximale et marge d'exposition restante. Une levée sous le minimum est refusée. Le montant est ensuite réduit jusqu'à tenir le DSCR cible, puis arrondi à l'unité d'émission.",
    'admin.design.ratings.movers.title': 'Ce qui fait bouger une note',
    'admin.design.ratings.movers.sub':
        "Chaque relevé vérifié recalcule les critères financiers : la hausse ou la baisse des revenus et de la trésorerie fait bouger la note. Les remboursements et les rapports mensuels font bouger la conduite, et les plafonds maintiennent la note basse tant qu'un retard, un manquement de reporting ou un défaut persiste. Aucune dérogation du personnel n'existe.",
    'admin.design.ratings.movers.empty':
        'Seuls les analystes crédit voient ce qui fait bouger une note.',
    'admin.engine.new_issuer_conduct':
        'Conduite avant tout remboursement · sur 100',
    'admin.engine.instalment_conduct':
        'Échéances payées à temps · part de la conduite',
    'admin.engine.report_conduct':
        'Rapports mensuels à temps · part de la conduite',
    'admin.policy.eyebrow': 'Défini dans les politiques',
    'admin.policy.open': 'Politiques',
    'admin.policy.strip.audit_routing': "Bande de routage d'audit",
    'admin.policy.strip.min_statement_years': 'Années de relevés min.',
    'admin.policy.strip.kyc_reverify': 'Revérification KYC',
    'admin.policy.target_dscr': 'DSCR cible',
    'admin.policy.listing_audit': "Audit d'admission",
    'admin.policy.audit_routing': "Seuil d'orientation vers l'audit",
    'admin.policy.rate_band': 'Fourchette de taux · fixe, tout compris',
    'admin.policy.min_revenue': "Chiffre d'affaires annuel min.",
    'admin.policy.min_statement_years': 'Années de relevés min.',
    'admin.policy.rdb_certificate': 'Certificat RDB',
    'admin.policy.max_notes': 'Billets de trésorerie actifs max. / entreprise',
    'admin.policy.platform_fee': 'Frais de plateforme · au décaissement',
    'admin.policy.cpa_share': 'Part du CPA — Kigali',
    'admin.policy.listing_fee': 'Frais de mise en ligne',
    'admin.policy.repayment_fee': 'Frais de remboursement',
    'admin.payments.policy_title': 'Barème des frais en vigueur',
    'admin.policy.minimum_age': "Âge minimum de l'investisseur",
    'admin.policy.identity_evidence': "Pièces d'identité par dossier",
    'admin.policy.complaint_acknowledge': 'Réclamation accusée sous',
    'admin.policy.complaint_resolve': 'Réclamation résolue sous',
    'admin.kyc.policy_title': 'Règles de conformité en vigueur',
    'admin.policy.min_principal': 'Levée minimale',
    'admin.policy.max_principal': 'Levée maximale',
    'admin.policy.first_issue_months': 'Mois audités · première émission',
    'admin.policy.repeat_issue_months': 'Mois audités · émission répétée',
    'admin.policy.withdrawal_min': 'Retrait minimal',
    'admin.policy.withdrawal_max': 'Retrait maximal',
    'admin.policy.cpa_share_upcountry': 'Part du CPA — hors Kigali',
    'admin.policy.resale_fee': 'Frais de revente · vendeur',
    'admin.policy.earnings_fee':
        'Frais sur les gains des investisseurs · supprimés',
    'admin.policy.cpa_earnings_share': "Part du CPA sur l'écart · historique",
    'admin.policy.application_fee': 'Frais de dossier',
    'admin.policy.withdrawal_fee': 'Frais de retrait',
    'admin.policy.min_rating': 'Note minimale pour lever',
    'admin.policy.revenue_cap': "Levée maximale · part du chiffre d'affaires",
    'admin.policy.kyc_reverify': 'Nouvelle vérification KYC',
    'admin.policy.late_charge': 'Pénalités de retard',
    'admin.policy.miss_grace': 'Délai de grâce',
    'admin.policy.default_at': 'Défaut',
    'admin.policy.auto_freeze': 'Gel automatique en cas de défaut',
    'admin.policy.min_investment': "Montant minimum d'investissement",
    'admin.policy.cooling_off_hours': 'Délai de réflexion · heures',
    'admin.policy.raise_days': 'Durée de la levée · jours',
    'admin.policy.resale_listing_days':
        "Durée d'une annonce de revente · jours",
    'admin.policy.resale_reservation_minutes':
        'Réservation de revente · minutes',
    'admin.policy.cpa_dispatch': 'Affectation du CPA',
    'admin.policy.cpa_weekly_limit': 'Limite hebdomadaire du CPA (par défaut)',
    'admin.policy.sandbox_businesses': 'Limite du bac à sable · entreprises',
    'admin.policy.sandbox_investors': 'Limite du bac à sable · investisseurs',
    'admin.policy.sandbox_principal':
        'Limite du bac à sable · capital restant dû',
    'admin.policy.residency': 'Résidence',
    'admin.policy.risk_statements':
        'Déclarations de risque avant un premier investissement',
    'admin.policy.bank_signatories': 'Signataires bancaires minimum',
    'admin.policy.recovery_rate': 'Taux de recouvrement en cas de défaut',
    'admin.policy.withdrawal_daily_cap': 'Plafond de retrait journalier',
    'admin.policy.hint.bank_signatories':
        'Un représentant officiel signe pour l’entreprise. En exiger davantage nécessite une étape de cosignature que l’application entreprise n’a pas encore ; d’ici là, un nombre plus élevé empêcherait toute entreprise de postuler.',
    'admin.policy.hint.recovery_rate':
        "Part de l'encours versée aux détenteurs en cas de défaut.",
    'admin.policy.hint.withdrawal_daily_cap':
        'Montant maximal qu’un compte peut retirer par jour, tous retraits confondus. 0 signifie aucun plafond.',
    'admin.policy.term.pro_rata': 'La totalité, au prorata des détenteurs',
    'admin.policy.term.district_match':
        "Correspondance du district de l'entreprise",
    'admin.policy.hint.platform_fee':
        "Prélevés sur la levée lors du versement à l'entreprise.",
    'admin.policy.hint.cpa_share':
        "Part des frais de plateforme versée à l'auditeur attitré pour les dossiers de Kigali.",
    'admin.policy.hint.cpa_share_upcountry':
        'Suit « Part du CPA — Kigali » ci-dessus : FEE-R02 fixe une seule part partout.',
    'admin.policy.hint.earnings_fee':
        "Supprimés par la BRS v4.1. Les investisseurs ne paient aucuns frais. Depuis le 14 déc. 2026, les nouveaux billets de trésorerie ne comportent plus d'écart : Rozine perçoit seulement les frais de plateforme.",
    'admin.policy.hint.cpa_earnings_share':
        'Historique : ne concerne que les effets de commerce tarifés avant le 14 déc. 2026, qui portent encore l’écart de 2 points. Les nouveaux n’en portent pas, il n’y a donc rien à modifier.',
    'admin.policy.hint.resale_fee':
        "Facturés au vendeur quand un billet de trésorerie est revendu avant l'échéance.",
    'admin.policy.hint.listing_fee':
        'Part de la levée que Rozine prélève au versement, en plus des frais de plateforme. Tout revient à Rozine. 0 selon le BRS (FEE-R01).',
    'admin.policy.hint.repayment_fee':
        "Taux de Rozine sur les échéances de chaque remboursement, payé par l'entreprise en plus de celles-ci. 0 % signifie aucun (FEE-R01 aujourd'hui). Facturés seulement quand les frais de plateforme sont activés dans App Control.",
    'admin.policy.hint.application_fee':
        'Montant fixe que Rozine prélève sur une levée au versement : une entreprise refusée ou jamais financée ne paie rien. 0 signifie aucun.',
    'admin.policy.hint.withdrawal_fee':
        "Montant fixe que Rozine prélève sur chaque retrait versé, en plus des frais du prestataire. 0 signifie aucun (LED-R04 aujourd'hui). Prélevé seulement tant que les frais de plateforme sont activés dans App Control.",
    'admin.policy.hint.target_dscr':
        'La levée maximale est plafonnée pour que la trésorerie couvre les remboursements à ce ratio.',
    'admin.policy.hint.listing_audit':
        'Un CPA audite chaque levée avant sa mise en ligne. Fixe : chaque devis, notation et prospectus est construit à partir de l’audit scellé (AUD-R03), une levée ne peut donc pas être publiée sans lui.',
    'admin.policy.hint.audit_routing':
        'DSCR le plus bas admis. En dessous, la demande est refusée.',
    'admin.policy.hint.min_rate':
        'Taux forfaitaire le plus bas qu’un effet de commerce peut porter, tout compris. Fixé par la grille de taux ci-dessus.',
    'admin.policy.hint.max_rate':
        'Taux forfaitaire le plus élevé qu’un effet de commerce peut porter, tout compris. Fixé par la grille de taux ci-dessus.',
    'admin.policy.hint.unit_price':
        'Le prix d’une part d’un billet, et donc le plus petit investissement. Chaque levée garde le prix de la part de son offre.',
    'admin.policy.hint.min_term':
        "Durée la plus courte d'un billet de trésorerie.",
    'admin.policy.hint.max_term':
        "Durée la plus longue d'un billet de trésorerie.",
    'admin.policy.hint.min_principal':
        "Plus petite levée qu'une entreprise peut demander.",
    'admin.policy.hint.max_principal':
        "Plus grande levée qu'une entreprise peut demander.",
    'admin.policy.hint.min_rating': 'Notation la plus basse autorisée à lever.',
    'admin.policy.hint.revenue_cap':
        "Plus grande levée, en part du chiffre d'affaires annuel vérifié.",
    'admin.policy.hint.registration_countries':
        'Fixé au Rwanda : KYC-R03 exige l’enregistrement RDB, et le bac à sable ne sert que des entreprises rwandaises. Il s’ouvrira quand la CMA élargira le bac à sable.',
    'admin.policy.hint.min_statement_years':
        'Fixé par « Mois audités · première émission » ci-dessus.',
    'admin.policy.hint.min_revenue':
        'Chiffre d’affaires vérifié des 12 derniers mois nécessaire pour une offre. 0 signifie aucun plancher.',
    'admin.policy.hint.rate_strong':
        'Taux fixe qu’une entreprise Solide paie, et que ses investisseurs gagnent, sur le billet le plus court.',
    'admin.policy.hint.rate_stable':
        'Taux fixe qu’une entreprise Stable paie, et que ses investisseurs gagnent, sur le billet le plus court.',
    'admin.policy.hint.rate_distressed':
        'Taux fixe qu’une entreprise Faible ou En difficulté paie, et que ses investisseurs gagnent, sur le billet le plus court.',
    'admin.policy.hint.rate_month_step':
        'Ajouté au taux de chaque catégorie pour chaque mois au-delà de la durée la plus courte.',
    'admin.policy.hint.first_issue_months':
        'Mois de relevés audités avant une première levée.',
    'admin.policy.hint.repeat_issue_months':
        'Mois audités avant chaque levée suivante.',
    'admin.policy.hint.rdb_certificate':
        'Fixé : KYC-R03 exige l’enregistrement RDB, donc chaque entreprise téléverse son certificat.',
    'admin.policy.hint.max_notes':
        "Billets de trésorerie en cours ou en remboursement qu'une entreprise peut avoir à la fois.",
    'admin.policy.hint.residency':
        'Fixé au Rwanda : KYC-R02 réserve l’investissement aux résidents du Rwanda pendant le bac à sable. Il s’ouvrira quand la CMA élargira le bac à sable.',
    'admin.policy.hint.minimum_age': "Âge minimum d'un investisseur.",
    'admin.policy.hint.min_investment': 'Une part : suit le prix de la part.',
    'admin.policy.hint.risk_statements':
        'Déclarations qu’un investisseur accepte avant un premier investissement. Suit leur rédaction, qui change lors d’une mise en production.',
    'admin.policy.hint.kyc_investor_id':
        'Recto et verso du document. Fixé : KYC-R02 exige une NID ou un passeport vérifié.',
    'admin.policy.hint.kyc_investor_selfie':
        'Une photo en direct comparée au document. Fixé : c’est ainsi que la NID ou le passeport est vérifié comme celui de l’investisseur (KYC-R02).',
    'admin.policy.hint.kyc_investor_dob':
        'Montre que l’investisseur a l’âge requis. Fixé : l’âge minimum ci-dessus est vérifié avec elle.',
    'admin.policy.hint.kyc_investor_address':
        "L'inscription ne le demande pas.",
    'admin.policy.hint.kyc_business_rdb':
        'Vérifié avant qu’une entreprise puisse postuler. Fixé : KYC-R03 l’exige.',
    'admin.policy.hint.identity_evidence':
        'Photos de chaque dossier d’identité : recto, verso et selfie. Suit les documents demandés au KYC investisseur.',
    'admin.policy.hint.kyc_reverify':
        "Mois avant qu'un utilisateur doive revérifier son KYC.",
    'admin.policy.hint.late_charge': 'Ajoutée à une échéance en retard.',
    'admin.policy.hint.miss_grace':
        "Jours avant qu'un paiement manqué soit signalé.",
    'admin.policy.hint.default_at':
        'Quand une échéance impayée devient un défaut.',
    'admin.policy.hint.auto_freeze':
        'Geler automatiquement une entreprise en défaut.',
    'admin.policy.hint.complaint_acknowledge':
        "Délai pour accuser réception d'une plainte.",
    'admin.policy.hint.complaint_resolve': 'Délai pour résoudre une plainte.',
    'admin.policy.hint.cooling_off_hours':
        'Durée pendant laquelle un investisseur peut retirer un engagement contre un remboursement intégral.',
    'admin.policy.hint.raise_days': "Durée d'ouverture d'une levée.",
    'admin.policy.hint.withdrawal_min': 'Plus petit retrait du portefeuille.',
    'admin.policy.hint.withdrawal_max': 'Plus grand retrait autorisé.',
    'admin.policy.hint.resale_listing_days': "Durée d'une offre de revente.",
    'admin.policy.hint.resale_reservation_minutes':
        "Durée de réservation d'une part avant paiement.",
    'admin.policy.hint.cpa_dispatch':
        'Fixe : la règle des 30 km a été retirée le 24 nov. 2026 ; le district de l’entreprise est le seul critère d’affectation d’un CPA.',
    'admin.policy.hint.cpa_weekly_limit':
        "Nombre maximal d'audits proposés à un CPA chaque semaine, sauf s'il le modifie.",
    'admin.policy.hint.sandbox_businesses':
        "Nombre maximal d'entreprises actives dans la sandbox CMA. Les approbations au-delà restent en file. À baisser seulement avec l'accord de la CMA ; les fondateurs approuvent.",
    'admin.policy.hint.sandbox_investors':
        "Nombre maximal d'investisseurs vérifiés dans la sandbox. Les approbations KYC au-delà restent en file. À baisser seulement avec l'accord de la CMA ; les fondateurs approuvent.",
    'admin.policy.hint.sandbox_principal':
        "Principal en cours maximal dans la sandbox. Une levée qui le dépasserait ne peut pas ouvrir. À baisser seulement avec l'accord de la CMA ; les fondateurs approuvent.",
    'admin.policy.hint.rate_band':
        "Fourchette de taux fixe d'un billet de trésorerie, tout compris.",
    'admin.policy.hint.dual_control_threshold':
        'À partir de ce montant, un second approbateur est requis.',
    'admin.policy.rate_strong': 'Taux · Solide, 3 mois',
    'admin.policy.rate_stable': 'Taux · Stable, 3 mois',
    'admin.policy.rate_distressed': 'Taux · En difficulté, 3 mois',
    'admin.policy.rate_month_step': 'Taux ajouté par mois supplémentaire',
    'admin.policy.min_rate': 'Taux minimum · fixe',
    'admin.policy.max_rate': 'Taux maximum · fixe',
    'admin.policy.unit_price': 'Prix de la part',
    'admin.policy.min_term': 'Durée minimale · mois',
    'admin.policy.max_term': 'Durée maximale · mois',
    'admin.policy.registration_countries': "Pays d'immatriculation autorisés",
    'admin.policy.kyc_investor_id':
        "Investisseur · Carte d'identité / passeport",
    'admin.policy.kyc_investor_selfie': 'Investisseur · Selfie de vivacité',
    'admin.policy.kyc_investor_dob': 'Investisseur · Date de naissance',
    'admin.policy.kyc_investor_address':
        'Investisseur · Justificatif de domicile',
    'admin.policy.kyc_business_rdb': 'Entreprise · Certificat RDB',
    'admin.policy.term.rwanda': 'Rwanda',
    'admin.policy.term.not_collected': 'Non collecté',
    'admin.policy.term.resident_rwanda': 'Résident au Rwanda',
    'admin.policy.term.every_deal': 'Exigé pour chaque levée',
    'admin.policy.term.required': 'Exigé',
    'admin.policy.term.not_set': 'Non défini',
    'admin.policy.term.none': 'Aucun',
    'admin.policy.term.late_from_due': "Aucun · en retard dès l'échéance",
    'admin.policy.term.day_31': 'Jour 31 sans paiement',
    'admin.policy.term.late_schedule': '5 % à D, J7 et J30 · plafond 15 %',
    'admin.design.col.rate_charged': 'Taux appliqué',
    'admin.design.col.rate_now': 'Taux actuel',
    'admin.design.col.charged_on': 'Calculé sur',
    'admin.design.col.fee': 'Frais',
    'admin.design.col.rozine_keeps': 'Part de Rozine',
    'admin.design.col.month': 'Mois',
    'admin.design.col.platform_fee': 'Frais de plateforme',
    'admin.design.col.earnings_fee': 'Frais sur gains',
    'admin.design.col.resale_fee': 'Frais de revente',
    'admin.design.col.other_fees': 'Autres frais',
    'admin.design.col.total': 'Total',
    'admin.design.finance.tab.charges': 'Tous les frais',
    'admin.design.finance.tab.months': 'Par mois',
    'admin.design.finance.tab.businesses': 'Par entreprise',
    'admin.design.finance.charges.title': 'Tous les frais',
    'admin.design.finance.charges.sub':
        'Chaque frais tel qu’il a été prélevé, du plus récent au plus ancien. Le taux est celui en vigueur au moment de la transaction ; un changement de règle ultérieur ne le modifie jamais. Ouvrez une date pour voir l’écriture.',
    'admin.design.finance.charges.empty':
        'Aucun frais prélevé sur cette période.',
    'admin.design.finance.trend.title': 'Gagné chaque mois',
    'admin.design.finance.trend.empty': 'Rien de gagné sur cette période.',
    'admin.design.finance.months.title': 'Mois par mois',
    'admin.design.finance.months.sub':
        'Ce que Rozine a conservé, après la part des partenaires d’audit. Affiche les 12 derniers mois de la période. Les autres frais sont ceux de dépôt, de retrait et de remboursement.',
    'admin.design.finance.months.empty': 'Rien de gagné sur cette période.',
    'admin.design.finance.businesses.title': 'Entreprise par entreprise',
    'admin.design.finance.businesses.sub':
        'Ce que Rozine a conservé sur les billets de trésorerie de chaque entreprise, après la part des partenaires d’audit, du plus élevé au plus bas. Affiche jusqu’à 50 entreprises.',
    'admin.design.finance.businesses.empty': 'Rien de gagné sur cette période.',
    'admin.design.col.raises': 'Levées',
    'admin.design.finance.money_raised.title': 'Fonds levés',
    'admin.design.finance.money_raised.sub':
        'Chaque levée versée à une entreprise, selon les frais de plateforme en vigueur à ce moment-là. Les levées sans frais y figurent aussi. Chacune compte au jour où son versement a été comptabilisé, comme tous les frais ici.',
    'admin.design.finance.money_raised.empty':
        'Aucune levée versée sur cette période.',
    'admin.finance.raised.no_fee': 'Sans frais',
    'admin.finance.raised.switched_off':
        'Versée pendant que les frais de Rozine étaient désactivés',
    'admin.finance.raised.before_fees':
        'Versée avant l’entrée en vigueur des frais de plateforme',
    'admin.finance.raised.partner_share': '{rate} des frais de plateforme',
    'admin.finance.raised.free': 'dont {amount} sans frais',
    'admin.finance.charged_on.platform_fee':
        'La totalité des frais de plateforme',
    'admin.finance.charged_on.spread': 'La totalité de la marge',
    'admin.finance.charged_on.unrecorded': 'Montant non enregistré',
    'admin.finance.charged_on.at': '{amount} à {rate}',
    'admin.finance.charged_on.unrated': '{amount} sans taux enregistré',
    'admin.finance.charged_on.rest':
        'Montant non enregistré pour {amount} de frais',
    'admin.finance.stream.spread': 'Marge · part Rozine',
    'admin.finance.stream.spread.hint':
        'Anciens billets uniquement. Les billets tarifés depuis le 14 déc. 2026 n’ont pas de marge.',
    'admin.finance.stream.audit_partner_spread_share':
        'Marge · part Audit Partner (à payer)',
    'admin.finance.charge.platform_fee': 'Frais de plateforme',
    'admin.finance.charge.spread': 'Marge',
    'admin.finance.charge.deposit_fees': 'Frais de dépôt',
    'admin.finance.charge.earnings_fee': 'Frais sur gains',
    'admin.finance.charge.resale_fee': 'Frais de revente',
    'admin.finance.charge.withdrawal_fee': 'Frais de retrait',
    'admin.finance.charge.repayment_fee': 'Frais de remboursement',
    'admin.finance.charges.shown': '{shown} frais affichés sur {total}',
    'admin.finance.charges.newest': 'Revenir aux plus récents',
    'admin.finance.charges.older': 'Frais plus anciens',
    'admin.finance.charges.on': 'Sur {business}',
    'admin.finance.charges.partner_share': '{rate} des frais',
    'admin.finance.rate.points': {
        one: '{count} point',
        other: '{count} points',
    },
    'admin.finance.rate.flat': '{amount} par opération',
    'admin.finance.rate.listing': '{rate} de frais de publication',
    'admin.finance.rate.application': '{amount} de frais de dossier',
    'admin.finance.rate.unrecorded': 'Taux non enregistré',
    'admin.finance.rate.off': 'Désactivé',
    'admin.finance.rate.once_on': '{rate} une fois activé',
    'admin.finance.trend.month': '{month} : {value}',
    'admin.finance.businesses.investors':
        'Dépôts et retraits des investisseurs',
    'admin.finance.stream.platform_fee': 'Frais de plateforme · part Rozine',
    'admin.finance.stream.audit_partner_share':
        'Frais de plateforme · part Audit Partner (à payer)',
    'admin.finance.stream.deposit_fees': 'Frais de dépôt',
    'admin.finance.collected_untracked': 'Pas encore suivi',
    'admin.finance.paid_by.business': 'Entreprises',
    'admin.finance.paid_by.investor': 'Investisseurs',
    'admin.finance.paid_by.seller': 'Vendeur',
    'admin.finance.stream.earnings_fee': 'Frais sur gains',
    'admin.finance.stream.resale_fee': 'Frais de revente',
    'admin.finance.stream.withdrawal_fee': 'Frais de retrait',
    'admin.finance.stream.repayment_fee': 'Frais de remboursement',
    'admin.finance.sweep.total': 'Total',
    'admin.finance.sweep.next':
        'Transféré chaque jour après rapprochement, une fois le compte d’exploitation relié',
    'admin.finance.partner_pay.actions': 'Actions',
    'admin.finance.partner_pay.owed': 'Dû',
    'admin.finance.partner_pay.held': 'Suspendu',
    'admin.finance.partner_pay.held_by': 'Suspendu par {actor} le {at}',
    'admin.finance.partner_pay.hold': 'Suspendre',
    'admin.finance.partner_pay.release': 'Lever la suspension',
    'admin.finance.partner_pay.hold_label':
        'Suspendre la rémunération de {name}',
    'admin.finance.partner_pay.release_label':
        'Lever la suspension de la rémunération de {name}',
    'admin.finance.partner_pay.stage.hold.title':
        'Suspendre la rémunération de {name}',
    'admin.finance.partner_pay.stage.hold.body':
        'Sa rémunération reste chez Rozine jusqu’à ce que la Trésorerie la libère. Le partenaire continue d’accumuler des crédits. Votre motif est enregistré avec votre nom.',
    'admin.finance.partner_pay.stage.hold.cta': 'Suspendre',
    'admin.finance.partner_pay.stage.release.title':
        'Lever la suspension de la rémunération de {name}',
    'admin.finance.partner_pay.stage.release.body':
        'Sa rémunération part avec le prochain paiement. Votre motif est enregistré avec votre nom.',
    'admin.finance.partner_pay.stage.release.cta': 'Lever la suspension',
    'admin.finance.partner_pay.stage.placeholder':
        'Pourquoi ? Par exemple : licence en cours d’examen, ou compte de paiement en vérification.',
    'admin.policy.dual_control_threshold': 'Deux approbateurs à partir de',
    'admin.time.now': "à l'instant",
    'admin.time.minutes': 'il y a {count} min',
    'admin.time.hours': 'il y a {count} h',
    'admin.time.days': 'il y a {count} j',
    'admin.ledger.kind.investment': 'Investissement',
    'admin.ledger.kind.disbursement': 'Décaissement',
    'admin.ledger.kind.repayment': 'Remboursement',
    'admin.ledger.kind.platform_fee': 'Frais de plateforme',
    'admin.ledger.kind.repayment_fee': 'Frais de remboursement',
    'admin.ledger.kind.auditor_share': "Part du partenaire d'audit",
    'admin.ledger.kind.distribution': 'Versement aux investisseurs',
    'admin.ledger.kind.recovery': 'Versement de recouvrement',
    'admin.ledger.kind.deposit': 'Dépôt au portefeuille',
    'admin.ledger.kind.withdrawal': 'Retrait',
    'admin.ledger.kind.secondary': 'Transaction secondaire',
    'admin.ledger.kind.secondary_fee': 'Frais secondaires',
    'admin.ledger.kind.contra': 'Correction',
    'admin.today.commands': 'Commandes rapides',
    'admin.today.command.review_queue': "File d'examen",
    'admin.today.command.audit_desk': "Bureau d'audit",
    'admin.today.command.policies': 'Politiques',
    'admin.today.kpi.capital_raised': 'Capital émis',
    'admin.today.kpi.capital_raised_trend':
        'Billets de trésorerie versés uniquement, hors levées financées en attente de versement',
    'admin.today.kpi.active_businesses': 'Entreprises actives',
    'admin.today.kpi.active_businesses_trend': 'Sur la plateforme',
    'admin.today.kpi.verified_investors': 'Investisseurs vérifiés',
    'admin.today.kpi.verified_investors_trend': 'KYC validé',
    'admin.today.kpi.outstanding_notes': 'Billets de trésorerie ouverts',
    'admin.today.kpi.outstanding_notes_trend':
        'En ligne · financement · remboursement',
    'admin.today.kpi.treasury_position': 'Position de trésorerie',
    'admin.today.kpi.treasury_positive':
        'Frais encaissés, moins les versements',
    'admin.today.kpi.treasury_negative': "Plus versé qu'encaissé",
    'admin.today.kpi.default_rate': 'Taux de défaut',
    'admin.today.kpi.default_rate_trend':
        '{failed} sur {total} billets de trésorerie',
    'admin.today.kpi.secondary_volume': 'Volume secondaire du jour',
    'admin.today.kpi.secondary_volume_trend': "D'investisseur à investisseur",
    'admin.today.kpi.not_tracked': 'Pas encore suivi',
    'admin.today.attention.applications_pending': 'Demandes en attente',
    'admin.today.attention.kyc_awaiting': "KYC en attente d'examen",
    'admin.today.attention.notes_late':
        'Billets de trésorerie en retard de paiement',
    'admin.today.attention.notes_default_risk':
        'Billets de trésorerie à risque de défaut',
    'admin.today.attention.frozen_accounts': 'Comptes gelés',
    'admin.today.par30_alert':
        'Le PAR30 est de {percent} %, au niveau ou au-dessus de l’alerte interne de {threshold} %. Chaque utilisateur de la console reçoit un e-mail par jour jusqu’à ce qu’il repasse en dessous. L’objectif du bac à sable est sous {target} %.',
    'admin.today.par30_open': 'Ouvrir les retards et défauts',
    'admin.today.attention.complaints_late': 'Réclamations hors délai',
    'admin.today.breaks.title': 'Écarts de rapprochement',
    'admin.today.breaks.caption':
        "Chaque écart reste ici, daté, jusqu'à son explication. Attribuez-le ou escaladez-le.",
    'admin.today.breaks.ledger': 'Ouvrir le grand livre',
    'admin.today.breaks.empty_title': 'Grand livre entièrement rapproché',
    'admin.today.breaks.empty_body': 'Aucun écart ouvert.',
    'admin.today.breaks.untracked_title': 'Rapprochement pas encore suivi',
    'admin.today.breaks.untracked_body':
        'Les écarts apparaîtront ici une fois le rapprochement des relevés connecté.',
    'admin.today.breaks.age': 'Ouvert depuis {days} jours',
    'admin.today.breaks.unassigned': 'Non attribué',
    'admin.today.breaks.owner': 'Responsable : {name}',
    'admin.today.breaks.assign': "M'attribuer",
    'admin.today.breaks.escalate': 'Escalader',
    'admin.today.breaks.assign_title': 'Prendre en charge {reference}',
    'admin.today.breaks.assign_body':
        "Vous devenez responsable de cet écart jusqu'à son explication. Dites comment vous allez le traiter.",
    'admin.today.breaks.assign_cta': 'Prendre en charge',
    'admin.today.breaks.assign_placeholder':
        'ex. Rapprochement avec le fichier de règlement MoMo du 22 sept.',
    'admin.today.breaks.escalate_title': 'Escalader {reference}',
    'admin.today.breaks.escalate_body':
        "L'écart passe à la direction financière. Dites ce que vous avez trouvé et pourquoi elle est nécessaire.",
    'admin.today.breaks.escalate_cta': 'Escalader',
    'admin.today.breaks.escalate_placeholder':
        "ex. Le relevé du prestataire contredit notre registre d'envoi ; la banque est nécessaire.",
    'admin.today.capital.title': 'Capital levé',
    'admin.today.capital.from': 'Du',
    'admin.today.capital.to': 'Au',
    'admin.today.capital.from_date': 'Date de début',
    'admin.today.capital.from_time': 'Heure de début',
    'admin.today.capital.to_date': 'Date de fin',
    'admin.today.capital.to_time': 'Heure de fin',
    'admin.today.capital.clear': 'Effacer',
    'admin.trend.refused':
        'Choisissez une date de fin égale ou postérieure à la date de début.',
    'admin.today.capital.all_time': 'Depuis le début',
    'admin.today.capital.range': '{from} → {to}',
    'admin.today.capital.caption': '{range} · regroupé par {grain}',
    'admin.today.capital.grain.year': 'année',
    'admin.today.capital.grain.month': 'mois',
    'admin.today.capital.grain.day': 'jour',
    'admin.today.capital.grain.hour': 'heure',
    'admin.today.health.title': 'Santé du portefeuille',
    'admin.today.health.caption':
        '{count} billets de trésorerie émis, selon leur dernier rapport mensuel',
    'admin.today.health.donut': '{pct} % des billets de trésorerie sains',
    'admin.today.health.healthy_caption': 'sains',
    'admin.today.health.healthy': 'Sain',
    'admin.today.health.watch': 'Sous surveillance',
    'admin.today.health.distressed': 'En difficulté',
    'admin.today.health.untracked': 'Pas encore suivi',
    'admin.today.activity.title': 'Activité en direct',
    'admin.today.activity.caption': "Dans tout l'écosystème",
    'admin.today.activity.empty': "Aucun mouvement d'argent pour l'instant.",
    'admin.today.activity.loading': 'Chargement de l’activité',
    'admin.today.activity.failed': 'Impossible de charger l’activité.',
    'admin.today.activity.retry': 'Réessayer',
    'admin.today.untracked': 'Pas encore suivi dans la console.',
    'admin.today.capital.empty': 'Aucun capital levé sur cette période.',
    'admin.today.activity.see_all': "Voir toute l'activité dans le grand livre",
    'admin.today.lifecycle.title': 'Cycle de vie des billets de trésorerie',
    'admin.today.lifecycle.caption':
        'Où se trouve chaque billet de trésorerie en ce moment',
    'admin.today.lifecycle.submitted': 'Soumis',
    'admin.today.lifecycle.live': 'En ligne',
    'admin.today.lifecycle.funded': 'Financé',
    'admin.today.lifecycle.repaying': 'En remboursement',
    'admin.today.lifecycle.matured': 'Arrivé à échéance',
    'admin.today.lifecycle.failed': 'Échoué',
    'admin.today.pending.title': 'Demandes en attente',
    'admin.today.pending.empty': 'Aucune demande en attente.',
    'admin.today.pending.restricted':
        'Vous n’avez pas accès aux demandes en attente.',
    'admin.today.pending.review': 'Examiner',
    'admin.today.pending.review_named': 'Examiner {name}',
    'admin.today.sectors.title': 'Exposition sectorielle',
    'admin.today.sectors.about': "À propos de l'exposition sectorielle",
    'admin.today.sectors.tip':
        'Capital des billets de trésorerie ouverts par secteur : levées en cours (montant engagé), levées financées et billets de trésorerie en remboursement. Le rouge signale au moins un billet de trésorerie sous surveillance ou en difficulté.',
    'admin.today.sectors.notes': {
        one: '{count} billet de trésorerie',
        other: '{count} billets de trésorerie',
    },
    'admin.today.sectors.empty':
        'Aucun billet de trésorerie ouvert pour le moment.',
    'admin.today.health.empty':
        'Aucun billet de trésorerie en cours de remboursement pour le moment.',
    'admin.today.treasury.title': 'Aperçu de la trésorerie',
    'admin.today.treasury.invested': 'Capital investi (primaire)',
    'admin.today.treasury.disbursed': 'Versé aux entreprises',
    'admin.today.treasury.platform_net': 'Position nette de la plateforme',
    'admin.today.treasury.paid_to_investors': 'Versé aux investisseurs',
    'admin.today.collections.title': 'Recouvrements',
    'admin.today.collections.caption':
        '{count} billets de trésorerie en remboursement',
    'admin.today.collections.outstanding': 'Encours',
    'admin.today.collections.next_due': 'Prochaines échéances',
    'admin.today.collections.on_track': 'Dans les temps',
    'admin.today.collections.late': 'En retard',
    'admin.today.collections.default_risk': 'À risque de défaut',
    'admin.trail.by': 'par {actor}',
    'admin.trail.reason': 'Motif : {reason}',
    'admin.applications.policy_title': 'Règles de souscription en vigueur',
    'admin.applications.tabs': 'États des demandes',
    'admin.applications.tab.pending': 'En attente',
    'admin.applications.tab.under_review': 'En examen',
    'admin.applications.tab.escalated': 'Escaladées',
    'admin.applications.tab.approved': 'Approuvées',
    'admin.applications.tab.rejected': 'Refusées',
    'admin.applications.tab.closed': 'Clôturées',
    'admin.applications.table': 'Demandes',
    'admin.applications.col.business': 'Entreprise · Billet de trésorerie',
    'admin.applications.col.sector': 'Secteur',
    'admin.applications.col.requested': 'Demandé',
    'admin.applications.col.capacity': 'Capacité utilisée',
    'admin.applications.col.rating': 'Notation du moteur',
    'admin.applications.col.submitted': 'Soumise',
    'admin.applications.col.decision': 'Décision · Actions',
    'admin.applications.terms': '{term} mois · {rate} % fixe',
    'admin.applications.capacity_used': 'Capacité utilisée',
    'admin.applications.capacity_unavailable': 'Non disponible',
    'admin.applications.older': 'Demandes plus anciennes',
    'admin.decision.reason_code.CURRENT_RELEASE_REVIEW_REQUIRED':
        "Revue d'autorisation actuelle requise : une offre conservée n'est pas une approbation en cours. Vérifiez les contrôles d'autorisation ci-dessous.",
    'admin.decision.reason_code.DSCR_BELOW_CUTOFF':
        "Couverture inférieure à 1,25 : les flux de trésorerie ne couvrent pas l'échéance.",
    'admin.decision.reason_code.RESTRICTION_ACTIVE':
        'Une restriction de crédit active bloque tout nouvel emprunt.',
    'admin.decision.reason_code.QUOTE_STALE':
        "Clôturée d'office : les chiffres de l'offre ont changé, l'offre n'est donc plus à jour.",
    'admin.decision.reason_code.AUTHORITY_CHANGED':
        "Clôturée d'office : les signataires de l'entreprise ont changé après la signature.",
    'admin.decision.reason_code.TERMS_CHANGED':
        "Clôturée d'office : les conditions de Rozine ont changé après la signature.",
    'admin.decision.reason_code.ENGINE_GATE_FAILED':
        "Clôturée d'office : l'offre ne passe plus les contrôles publiés.",
    'admin.decision.reason_code.SIGNATURES_REQUIRED':
        "Clôturée d'office : ses signatures ne couvrent plus l'offre.",
    'admin.applications.term_only': '{term} mois',
    'admin.applications.decision.approve': 'Approbation auto',
    'admin.applications.decision.reject': 'Signal : refus',
    'admin.applications.decision.audit': "Orienter vers l'audit",
    'admin.applications.decision.review': 'À examiner',
    'admin.applications.review': 'Examiner',
    'admin.applications.review_named': 'Examiner {name}',
    'admin.applications.approve': 'Approuver',
    'admin.applications.approve_named': 'Approuver {name}',
    'admin.applications.empty': 'Aucune demande dans cette file.',
    'admin.applications.state.submitted': 'En attente',
    'admin.applications.state.under_review': 'En examen',
    'admin.applications.state.info_requested': 'Informations demandées',
    'admin.applications.state.escalated': 'Escaladée',
    'admin.applications.state.approved': 'Approuvée',
    'admin.applications.state.rejected': 'Refusée',
    'admin.applications.state.closed': 'Clôturée',
    'admin.review.label': 'Examen de souscription, {business}',
    'admin.review.eyebrow': 'Examen de souscription',
    'admin.review.recommend.approve': 'Recommandation : approuver',
    'admin.review.recommend.reject': 'Recommandation : refuser',
    'admin.review.recommend.audit': "Recommandation : orienter vers l'audit",
    'admin.review.recommend.review': 'Recommandation : examen manuel',
    'admin.review.audit.missing_title': "Audit d'admission manquant",
    'admin.review.audit.missing_body':
        "L'approbation est bloquée jusqu'à ce qu'un partenaire d'audit scelle l'audit d'admission de cette entreprise. Demandez-le à l'entreprise ou escaladez.",
    'admin.review.audit.pending_title': "Audit d'admission en cours",
    'admin.review.audit.pending_body':
        "L'approbation se débloque quand le partenaire d'audit scelle l'audit. Rien ne peut être admis avant.",
    'admin.review.requested': 'Demandé',
    'admin.review.rating': 'Note interne Rozine',
    'admin.review.rating_score': '· {score} / 5',
    'admin.review.term': 'Durée',
    'admin.review.term_months': '{count} mois',
    'admin.review.yield': 'Taux de l’entreprise',
    'admin.review.yield_value': '{rate} % fixe',
    'admin.review.split.title': 'Répartition du taux',
    'admin.review.split.interest': 'Intérêts payés par l’entreprise',
    'admin.review.split.investor_return': 'Rendement investisseur',
    'admin.review.split.spread': 'Marge de Rozine',
    'admin.review.split.platform_fee': 'Frais de plateforme',
    'admin.review.split.payout': 'L’entreprise reçoit',
    'admin.review.split.rate_value': '{amount} ({rate} % fixe)',
    'admin.review.split.spread_value': '{amount} ({points} points)',
    'admin.review.capacity_title': 'Capacité utilisée par cette levée',
    'admin.review.capacity_approved': 'Capacité approuvée {amount}',
    'admin.review.capacity_other': '{amount} d’autres prêts',
    'admin.review.capacity_existing':
        '{count} billets de trésorerie actifs · {amount} en cours',
    'admin.review.factors_title': 'Détail de la notation',
    'admin.review.factors_caption': 'Du moteur de souscription · lecture seule',
    'admin.review.factor.repayment_history': 'Historique de remboursement',
    'admin.review.factor.revenue_consistency':
        "Régularité du chiffre d'affaires",
    'admin.review.factor.statement_record': 'Historique des relevés',
    'admin.review.factor.capacity_headroom': 'Marge de capacité',
    'admin.review.factor.sector_risk': 'Risque sectoriel',
    'admin.review.use_of_funds': 'Utilisation des fonds',
    'admin.review.submitted': 'Soumise le {date}',
    'admin.review.reviewer': 'Examinateur : {name}',
    'admin.review.unassigned': 'Non attribué',
    'admin.review.business_profile': "Voir le profil complet de l'entreprise →",
    'admin.review.trail': 'Historique des décisions',
    'admin.review.trail_empty': 'Aucune décision enregistrée.',
    'admin.review.approve': 'Approuver et créer le billet de trésorerie',
    'admin.review.reject': 'Refuser',
    'admin.review.take': 'Prendre en examen',
    'admin.review.info': 'Demander des informations',
    'admin.review.escalate': 'Escalader',
    'admin.review.stage.approve.title':
        'Approuver et créer le billet de trésorerie',
    'admin.review.stage.approve.body':
        "Cela crée un billet de trésorerie de {amount} à {rate} % fixe sur {term} mois et le publie aux investisseurs. L'entreprise sera avertie.",
    'admin.review.stage.approve.cta': "Confirmer l'approbation",
    'admin.review.stage.approve.placeholder':
        'ex. Preuves complètes ; DSCR et capacité conformes à la politique.',
    'admin.review.stage.reject.title': 'Refuser la demande',
    'admin.review.stage.reject.body':
        "L'entreprise sera avertie. Donnez un motif clair pour qu'elle comprenne et puisse redéposer.",
    'admin.review.stage.reject.cta': 'Confirmer le refus',
    'admin.review.stage.reject.placeholder':
        'ex. Le montant demandé dépasse la capacité approuvée ; réduisez-le et redéposez.',
    'admin.review.stage.info.title': "Demander plus d'informations",
    'admin.review.stage.info.body':
        "Dites précisément à l'entreprise quoi fournir. Elle recevra une notification avec votre demande.",
    'admin.review.stage.info.cta': 'Envoyer la demande',
    'admin.review.stage.info.placeholder':
        'ex. Téléversez les relevés bancaires et mobile money des 6 derniers mois.',
    'admin.review.stage.escalate.title': 'Escalader au comité de crédit',
    'admin.review.stage.escalate.body':
        'La demande passe en examen senior. Ajoutez du contexte pour le comité.',
    'admin.review.stage.escalate.cta': 'Escalader',
    'admin.review.stage.escalate.placeholder':
        'ex. Preuves limites mais bon historique de remboursement — avis du comité nécessaire.',
    'admin.review.stage.take.title': 'Prendre en examen',
    'admin.review.stage.take.body':
        'La demande passe en examen avec vous comme examinateur.',
    'admin.review.stage.take.cta': 'Prendre en examen',
    'admin.review.stage.take.placeholder':
        'ex. Je le prends pour la séance de crédit du jour.',
    'admin.maker_checker.by': '{actor} · {at}',
    'admin.disbursements.policy_title': 'Règles de versement en vigueur',
    'admin.disbursements.title': 'Décaissements',
    'admin.disbursements.table': 'Décaissements',
    'admin.disbursements.col.reference': 'Réf. versement',
    'admin.disbursements.col.note': 'Billet de trésorerie',
    'admin.disbursements.col.recipient': 'Bénéficiaire',
    'admin.disbursements.col.amount': 'Montant',
    'admin.disbursements.net': '{amount} versés à l’entreprise',
    'admin.disbursements.col.due': 'Échéance',
    'admin.disbursements.col.actions': 'État · Actions',
    'admin.disbursements.state.ready': 'En attente du paiement automatique',
    'admin.disbursements.state.awaiting_second_approver':
        'En attente du second approbateur',
    'admin.disbursements.state.on_hold': 'En suspens',
    'admin.disbursements.state.dispatched': 'Envoyé au prestataire',
    'admin.disbursements.state.paid': 'Payé',
    'admin.disbursements.state.failed': 'Versement échoué',
    'admin.disbursements.action.release': 'Verser',
    'admin.disbursements.action.check': 'Vérifier',
    'admin.disbursements.action.open': 'Ouvrir',
    'admin.disbursements.action.inspect': 'Inspecter',
    'admin.disbursements.open_named': 'Ouvrir {reference}',
    'admin.disbursements.today': "Aujourd'hui",
    'admin.disbursements.tomorrow': 'Demain',
    'admin.disbursements.in_days': 'Dans {count} jours',
    'admin.disbursements.overdue': 'En retard de {count} j',
    'admin.disbursements.empty_title': 'Tous les décaissements sont versés',
    'admin.disbursements.empty_body': "Aucun versement dû pour l'instant.",
    'admin.disbursements.drawer_label': 'Décaissement {reference}',
    'admin.disbursements.amount': 'Montant',
    'admin.disbursements.platform_fee':
        'Commission de plateforme de {fee}, dont {share} pour le partenaire d’audit. L’entreprise reçoit {payout}.',
    'admin.disbursements.destination': 'Destination',
    'admin.disbursements.due': 'Échéance',
    'admin.disbursements.rule_dual':
        "À partir de {threshold}, un versement exige deux personnes différentes : l'une autorise, l'autre approuve. Personne n'approuve son propre versement.",
    'admin.disbursements.rule_single':
        'En dessous de {threshold}, un seul approbateur autorisé verse ce montant.',
    'admin.disbursements.failure_title': 'Versement échoué',
    'admin.disbursements.failure_code': 'Code',
    'admin.disbursements.failure_provider': 'Référence prestataire',
    'admin.disbursements.failure_at': 'Échec le',
    'admin.disbursements.failure_attempts': 'Tentatives',
    'admin.disbursements.failure_inspect':
        "Inspectez avant de réessayer : confirmez auprès du prestataire qu'aucun argent n'est sorti, pour ne jamais envoyer deux fois le même versement.",
    'admin.disbursements.trail': 'Historique du versement',
    'admin.disbursements.trail_empty': "Rien d'enregistré pour l'instant.",
    'admin.disbursements.command.hold': 'Suspendre',
    'admin.disbursements.command.retry': 'Réessayer le versement',
    'admin.disbursements.stage.hold.title': 'Suspendre ce versement',
    'admin.disbursements.stage.hold.body':
        "Rien n'est versé pendant la suspension. Dites pourquoi, pour que la personne suivante sache quoi lever.",
    'admin.disbursements.stage.hold.cta': 'Suspendre',
    'admin.disbursements.stage.hold.placeholder':
        "ex. En attente de la confirmation du nouveau numéro MoMo de l'entreprise.",
    'admin.disbursements.stage.retry.title': 'Réessayer ce versement',
    'admin.disbursements.stage.retry.body':
        "Ne réessayez qu'une fois le prestataire ayant confirmé que la tentative échouée n'a déplacé aucun argent. {amount} sera renvoyé à {business}.",
    'admin.disbursements.stage.retry.cta': 'Réessayer',
    'admin.disbursements.stage.retry.placeholder':
        "ex. MTN confirme l'annulation complète de MM-88213 ; destination revérifiée.",
    'admin.parties.policy_title': "Règles d'éligibilité des entreprises",
    'admin.parties.filter': 'Filtrer par statut',
    'admin.audit_reports.title': "Suivi des rapports d'audit",
    'admin.audit_reports.caption':
        "Chaque audit avec l'état de son rapport. Les audits mensuels sont vérifiés sur place avant le 7 ; l'entreprise dispose ensuite de 24 heures pour contester.",
    'admin.audit_reports.field.title':
        "Opérations d'audit flash sur le terrain",
    'admin.audit_reports.field.caption':
        'Chaque audit de terrain présente son CPA et sa licence, l’état du rapport et l’écart pondéré, avec l’empreinte du sceau conservé et le rapport PDF lorsqu’ils sont disponibles.',
    'admin.audit_reports.field.table': 'Audits flash sur le terrain',
    'admin.audit_reports.field.empty':
        "Aucune mission ISRS 4400 enregistrée pour l'instant.",
    'admin.audit_reports.feed.title': 'Récemment audités et publiés',
    'admin.audit_reports.feed.audited':
        '✓ Audité sur place par {auditor} · {licence}',
    'admin.audit_reports.feed.empty':
        'Aucun rapport mensuel audité pour le moment.',
    'admin.audit_reports.filter': "Vues des rapports d'audit",
    'admin.audit_reports.table': "Rapports d'audit",
    'admin.audit_reports.empty_title': 'Rien dans cette vue.',
    'admin.audit_reports.empty_body':
        "Les audits apparaissent ici dès qu'un partenaire d'audit les accepte.",
    'admin.audit_reports.monthly': 'Audit mensuel',
    'admin.audit_reports.flash': 'Audit flash',
    'admin.audit_reports.due': 'Échéance {date}',
    'admin.audit_reports.sealed_on': 'Scellé le {date}',
    'admin.audit_reports.period_flash': 'Sur demande',
    'admin.audit_reports.cosign_by': 'Fenêtre de contestation jusqu’au {date}',
    'admin.audit_reports.remind': 'Relancer',
    'admin.audit_reports.remind_auditor':
        "Relancer le partenaire d'audit pour {business}",
    'admin.audit_reports.remind_business':
        'Rappeler à {business} d’examiner le rapport',
    'admin.audit_reports.reminded': 'Relancé le {date}',
    'admin.audit_reports.act': 'Examiner et agir',
    'admin.audit_reports.act_named': 'Examiner et agir pour {business}',
    'admin.audit_reports.pdf': 'Générer le PDF',
    'admin.audit_reports.pdf_named':
        'Télécharger le rapport scellé de {business} (PDF)',
    'admin.audit_reports.stats.published': 'Audités et publiés',
    'admin.audit_reports.stats.awaiting_cosign': 'Fenêtre de contestation',
    'admin.audit_reports.stats.overdue': 'Rapports en retard',
    'admin.audit_reports.stats.on_time': "Taux d'audits à temps",
    'admin.audit_reports.chip.all': 'Tous',
    'admin.audit_reports.chip.owed': 'Dus par un partenaire',
    'admin.audit_reports.chip.awaiting_cosign': 'Fenêtre de contestation',
    'admin.audit_reports.chip.published': 'Publiés',
    'admin.audit_reports.chip.disputed': 'Contestés',
    'admin.audit_reports.col.business': 'Entreprise',
    'admin.audit_reports.col.period': 'Période',
    'admin.audit_reports.col.partner': "Partenaire d'audit",
    'admin.audit_reports.col.status': 'Statut',
    'admin.audit_reports.col.variance': 'Écart',
    'admin.audit_reports.col.action': 'Action',
    'admin.audit_reports.status.not_started': 'Audit non ouvert',
    'admin.audit_reports.status.in_progress': 'En cours',
    'admin.audit_reports.status.overdue': 'En retard',
    'admin.audit_reports.status.returned': 'Renvoyé',
    'admin.audit_reports.status.sealed': 'Scellé',
    'admin.audit_reports.status.awaiting_cosign': 'Fenêtre de contestation',
    'admin.audit_reports.status.published': 'Publié',
    'admin.audit_reports.status.disputed': 'Contesté',
    'admin.audit_reports.status.escalated': 'Transmis',
    'admin.audit_reports.status.amended': 'Modifié',
    'admin.audit_reports.status.withdrawn': 'Retiré',
    'admin.parties.coverage_link': 'Couverture des partenaires',
    'admin.parties.registry.title': 'Registre des CPA',
    'admin.parties.registry.caption':
        'Chaque CPA agréé, avec sa licence, son statut et ses audits en cours. Ouvrez une ligne pour le profil complet.',
    'admin.parties.queue.requests.title':
        'Demandes de modification des partenaires',
    'admin.parties.queue.requests.caption':
        "Renouvellements de licence en attente d'examen. Le partenaire voit sa demande en attente jusqu'à votre décision.",
    'admin.parties.queue.requests.empty':
        "Aucune demande de partenaire en attente. Les renouvellements de licence de l'app Auditeur arrivent ici.",
    'admin.parties.queue.requests.chip': 'RENOUVELLEMENT',
    'admin.parties.queue.desk.title': 'Bureau de vérification ICPAR',
    'admin.parties.queue.desk.caption':
        "Confirmez la licence au registre de l'ICPAR, puis approuvez pour que le partenaire puisse prendre des audits.",
    'admin.parties.queue.desk.empty':
        "Aucune demande d'auditeur en attente de vérification.",
    'admin.parties.queue.desk.chip': 'VÉRIFICATION EN ATTENTE',
    'admin.parties.queue.approve': 'Approuver',
    'admin.parties.queue.reject': 'Rejeter',
    'admin.parties.queue.review': 'Examiner',
    'admin.parties.queue.field.licence': 'Licence',
    'admin.parties.queue.field.expires_on': 'Licence expire le',
    'admin.parties.queue.field.submitted_at': 'Soumise le',
    'admin.parties.chip.all': 'Tous',
    'admin.parties.chip.healthy': 'Sains',
    'admin.parties.chip.watch': 'Sous surveillance',
    'admin.parties.chip.distressed': 'En difficulté',
    'admin.parties.chip.frozen': 'Gelés',
    'admin.parties.chip.verified': 'Vérifiés',
    'admin.parties.chip.pending': 'En attente',
    'admin.parties.chip.kyc_overdue': 'KYC en retard',
    'admin.parties.chip.restricted': 'Restreints',
    'admin.parties.chip.active': 'Actifs',
    'admin.parties.chip.licence_expired': 'Licence expirée',
    'admin.parties.chip.suspended': 'Suspendus',
    'admin.parties.select.sector': 'Secteur',
    'admin.parties.select.country': 'Pays',
    'admin.parties.select.sort': 'Trier',
    'admin.parties.stats.total_businesses': 'Entreprises au total',
    'admin.parties.stats.avg_rating': 'Notation moyenne',
    'admin.parties.stats.active_notes': 'Billets de trésorerie actifs',
    'admin.parties.stats.capital_raised': 'Capital financé',
    'admin.parties.stats.total_investors': 'Investisseurs au total',
    'admin.parties.stats.kyc_verified': 'KYC vérifié',
    'admin.parties.stats.awaiting_kyc': 'KYC en attente',
    'admin.parties.stats.total_aum': 'Encours total',
    'admin.parties.stats.active_audits': 'Audits en cours',
    'admin.parties.stats.active_partners': 'Partenaires actifs',
    'admin.parties.stats.pending_partners': 'ICPAR en attente',
    'admin.parties.stats.licences_expiring': 'Licences expirant ≤30 j',
    'admin.parties.stats.operators': 'Opérateurs',
    'admin.parties.stats.approvers': 'Approbateurs',
    'admin.parties.stats.frozen_accounts': 'Gelés',
    'admin.parties.count.business': '{count} entreprises',
    'admin.parties.count.investor': '{count} investisseurs',
    'admin.parties.count.auditor': "{count} partenaires d'audit",
    'admin.parties.count.staff': '{count} opérateurs',
    'admin.parties.showing.business':
        '{shown} premières sur {total} entreprises',
    'admin.parties.showing.investor':
        '{shown} premiers sur {total} investisseurs',
    'admin.parties.showing.auditor':
        "{shown} premiers sur {total} partenaires d'audit",
    'admin.parties.showing.staff': '{shown} premiers sur {total} opérateurs',
    'admin.parties.table.business': 'Entreprises',
    'admin.parties.table.investor': 'Investisseurs',
    'admin.parties.table.auditor': "Partenaires d'audit",
    'admin.parties.table.staff': 'Opérateurs',
    'admin.parties.empty.business':
        'Aucune entreprise ne correspond à ces filtres.',
    'admin.parties.empty.investor':
        'Aucun investisseur ne correspond à ces filtres.',
    'admin.parties.empty.auditor':
        "Aucun partenaire d'audit ne correspond à ces filtres.",
    'admin.parties.empty.staff': 'Aucun opérateur ne correspond à ces filtres.',
    'admin.parties.col.business': 'Entreprise',
    'admin.parties.col.rating': 'Notation',
    'admin.parties.name_pending': 'Nom en attente',
    'admin.parties.col.active_notes': 'Billets de trésorerie actifs',
    'admin.parties.col.investors': 'Financeurs initiaux',
    'admin.parties.col.raised': 'Financé',
    'admin.parties.col.capacity': 'Capacité utilisée',
    'admin.parties.col.status': 'Statut',
    'admin.parties.col.investor': 'Investisseur',
    'admin.parties.col.kyc': 'KYC',
    'admin.parties.col.portfolio': 'Investi + engagé',
    'admin.parties.col.wallet': 'Portefeuille espèces',
    'admin.parties.col.holdings': 'Positions',
    'admin.parties.col.businesses': 'Entreprises',
    'admin.parties.col.partner': 'Partenaire',
    'admin.parties.col.district': 'District',
    'admin.parties.col.engagements': 'Missions',
    'admin.parties.col.on_time': "À l'heure",
    'admin.parties.col.share_mtd': 'Part du mois',
    'admin.parties.col.operator': 'Opérateur',
    'admin.parties.col.role': 'Rôle',
    'admin.parties.badge.frozen': 'Gelé',
    'admin.parties.badge.red_flag': 'Alerte d’audit',
    'admin.parties.badge.kyc_overdue': 'KYC en retard',
    'admin.parties.badge.restricted': 'Restreint',
    'admin.parties.health.healthy': 'Sain',
    'admin.parties.health.watch': 'Sous surveillance',
    'admin.parties.health.distressed': 'En difficulté',
    'admin.parties.health.active': 'Actif',
    'admin.parties.health.kyc_pending': 'KYC en attente',
    'admin.parties.health.licence_pending': 'Licence en attente',
    'admin.parties.health.frozen': 'Gelé',
    'admin.parties.health.not_tracked': 'Non suivi',
    'admin.parties.health.kyb_pending': 'Vérification en cours',
    'admin.parties.health.not_applied': 'Pas encore de demande',
    'admin.parties.health.applying': 'Demande en cours',
    'admin.parties.health.applied': 'Demande soumise',
    'admin.parties.health.auditing': 'Audit en cours',
    'admin.parties.health.listed': 'Cotée',
    'admin.parties.kyc.verified': 'Vérifié',
    'admin.parties.kyc.pending': 'En attente',
    'admin.parties.kyc.overdue': 'En retard',
    'admin.parties.kyc.rejected': 'Renvoyé',
    'admin.parties.status.frozen': 'Gelé',
    'admin.parties.status.suspended': 'Suspendu',
    'admin.parties.status.restricted': 'Restreint',
    'admin.parties.status.verified': 'Vérifié',
    'admin.parties.status.pending': 'En attente',
    'admin.parties.status.active': 'Actif',
    'admin.parties.standing.active': 'Actif',
    'admin.parties.standing.pending': 'Vérification en attente',
    'admin.parties.standing.licence_expired': 'Licence expirée',
    'admin.parties.standing.suspended': 'Suspendu',
    'admin.matrix.title': 'Permissions des rôles',
    'admin.matrix.info':
        'Ce que chaque niveau peut faire. Les niveaux inférieurs sont bloqués pour les actions destructrices, pas seulement privés de leur affichage.',
    'admin.matrix.col.capability': 'Capacité',
    'admin.matrix.col.detail': 'Ce qu’elle permet',
    'admin.matrix.granted': 'Autorisé',
    'admin.matrix.withheld': 'Non autorisé',
    'admin.permission.admin.open': 'Ouvrir la console',
    'admin.permission_detail.admin.open':
        'Se connecter à la console du personnel, à son tableau de bord et à Personnel et rôles.',
    'admin.permission.businesses.view': 'Voir les entreprises',
    'admin.permission_detail.businesses.view':
        "Consulter l'annuaire des entreprises et la fiche 360 de chacune.",
    'admin.permission.businesses.verify': 'Vérifier les entreprises',
    'admin.permission_detail.businesses.verify':
        'Décider de la vérification des entreprises, avec un motif consigné.',
    'admin.permission.investors.verify': 'Décisions KYC',
    'admin.permission_detail.investors.verify':
        "Décider des contrôles d'identité des investisseurs et consulter Activité et audit.",
    'admin.permission.applications.review': 'Approbations',
    'admin.permission_detail.applications.review':
        'Examiner les demandes de levée et les libérer pour publication.',
    'admin.permission.audit.partners.verify':
        "Vérifier les partenaires d'audit",
    'admin.permission_detail.audit.partners.verify':
        'Approuver les cabinets CPA et consulter la couverture des partenaires.',
    'admin.permission.audit.assignments.manage': 'Attribuer les audits',
    'admin.permission_detail.audit.assignments.manage':
        "Envoyer et réattribuer les audits aux partenaires d'audit.",
    'admin.permission.audit.reports.view': "Lire les rapports d'audit",
    'admin.permission_detail.audit.reports.view':
        "Ouvrir les rapports d'audit scellés et leurs preuves.",
    'admin.permission.consent.documents.record':
        'Enregistrer les documents juridiques',
    'admin.permission_detail.consent.documents.record':
        'Enregistrer les nouvelles versions des Conditions et de la Note de confidentialité.',
    'admin.permission.ledger.view': 'Voir le grand livre',
    'admin.permission_detail.ledger.view':
        'Consulter les écritures et les soldes du grand livre.',
    'admin.permission.disbursements.view': 'Voir les décaissements',
    'admin.permission_detail.disbursements.view':
        'Voir la file des décaissements et chaque libération.',
    'admin.permission.disbursements.hold': 'Suspendre les décaissements',
    'admin.permission_detail.disbursements.hold':
        'Suspendre un décaissement avant sa libération.',
    'admin.permission.disbursements.requery': 'Réinterroger les décaissements',
    'admin.permission_detail.disbursements.requery':
        "Demander au prestataire de paiement l'état actuel d'un décaissement.",
    'admin.permission.staging.mail.testers.manage': 'Gérer les testeurs e-mail',
    'admin.permission_detail.staging.mail.testers.manage':
        'Choisir qui reçoit les e-mails en préproduction.',
    'admin.permission.staff.manage': 'Gérer les opérateurs',
    'admin.permission_detail.staff.manage':
        "Ajouter un opérateur, ou suspendre ou réactiver l'accès d'un autre opérateur, avec un motif.",
    'admin.permission.platform.pause':
        'Suspendre levées, inscriptions, retraits ou une entreprise',
    'admin.permission_detail.platform.pause':
        'Suspendre les nouvelles levées, les inscriptions, les retraits ou une entreprise depuis App Control, avec un motif écrit.',
    'admin.permission.legal.texts.edit': 'Modifier les textes juridiques',
    'admin.permission_detail.legal.texts.edit':
        'Lire et modifier les Conditions, la Politique de confidentialité, les Avertissements et les conditions des partenaires d’audit dans App Control. Chaque enregistrement est une nouvelle version ; la publication est une étape distincte.',
    'admin.pauses.title': 'Interrupteurs de pause',
    'admin.pauses.explain':
        'Suspendez une partie de Rozine sans tout arrêter. Une pause n’arrête que le nouveau travail : une levée suspendue garde ses engagements et son délai de 30 jours, et les retraits déjà demandés sont payés. Chaque pause et reprise est enregistrée avec votre nom et votre motif.',
    'admin.pauses.switch.new_raises': 'Nouvelles levées',
    'admin.pauses.switch.sign_ups': 'Nouvelles inscriptions',
    'admin.pauses.switch.withdrawals': 'Retraits',
    'admin.pauses.switch.business': 'Une entreprise',
    'admin.pauses.effect.new_raises':
        'Aucune entreprise ne peut publier de nouvelle levée, et les levées en attente ne s’ouvrent pas. Les levées ouvertes continuent.',
    'admin.pauses.effect.sign_ups':
        'Personne ne peut créer de nouveau compte. Ceux qui en ont déjà un continuent d’utiliser Rozine.',
    'admin.pauses.effect.withdrawals':
        'Aucun investisseur ni aucune entreprise ne peut demander de nouveau retrait. Les retraits déjà demandés sont payés.',
    'admin.pauses.effect.business':
        'Cette entreprise ne peut ni publier ni ouvrir de nouvelle levée, et personne ne peut investir de nouveau dans sa levée ouverte. Les engagements pris et le délai de 30 jours sont conservés.',
    'admin.pauses.state.running': 'En service',
    'admin.pauses.state.paused': 'Suspendu',
    'admin.pauses.paused_by': 'Suspendu par {name} le {date} : {reason}',
    'admin.pauses.pause': 'Suspendre',
    'admin.pauses.resume': 'Reprendre',
    'admin.pauses.pause_label': 'Suspendre : {scope}',
    'admin.pauses.resume_label': 'Reprendre : {scope}',
    'admin.pauses.business.choose': 'Suspendre une entreprise',
    'admin.pauses.business.placeholder': 'Choisir une entreprise',
    'admin.pauses.business.pause': 'Suspendre l’entreprise',
    'admin.pauses.businesses.title': 'Entreprises suspendues',
    'admin.pauses.businesses.table': 'Entreprises suspendues',
    'admin.pauses.businesses.empty': 'Aucune entreprise n’est suspendue.',
    'admin.pauses.history.title': 'Reprises récentes',
    'admin.pauses.history.table': 'Pauses reprises récemment',
    'admin.pauses.history.empty': 'Rien n’a encore été repris.',
    'admin.pauses.col.business': 'Entreprise',
    'admin.pauses.col.scope': 'Interrupteur ou entreprise',
    'admin.pauses.col.reason': 'Motif',
    'admin.pauses.col.resume_reason': 'Motif de reprise',
    'admin.pauses.col.paused_at': 'Suspendu le',
    'admin.pauses.col.resumed_at': 'Repris le',
    'admin.pauses.col.actions': 'Actions',
    'admin.pauses.stage.pause.title': 'Suspendre {scope} ?',
    'admin.pauses.stage.pause.cta': 'Suspendre',
    'admin.pauses.stage.resume.title': 'Reprendre {scope} ?',
    'admin.pauses.stage.resume.body':
        'Tout ce que cette pause arrêtait refonctionne immédiatement.',
    'admin.pauses.stage.resume.cta': 'Reprendre',
    'admin.pauses.stage.placeholder':
        'Pourquoi ? C’est enregistré avec votre nom.',
    'admin.features.title': 'Interrupteurs de fonctions du bac à sable',
    'admin.features.explain':
        "La CMA a retiré ces fonctions du premier test du bac à sable. Chacune démarre désactivée. Activez-en une seulement quand la CMA l'autorise. Chaque changement exige un motif, enregistré avec votre nom, et désactiver une fonction n'arrête que le nouveau travail.",
    'admin.features.name.platform_fee': 'Frais de plateforme',
    'admin.features.name.resale_market': 'Marché de revente',
    'admin.features.name.automatic_investing':
        'Investissement automatique et Auto-Deploy',
    'admin.features.name.concurrent_raises':
        'Plusieurs levées ouvertes à la fois',
    'admin.features.name.final_month_raise':
        "Nouvelle levée pendant le dernier mois d'un billet de trésorerie",
    'admin.features.on.platform_fee':
        "Une levée est versée avec les frais de plateforme de 2 %, dont 40 % pour l'Audit Partner.",
    'admin.features.off.platform_fee':
        "Une levée est versée sans frais de plateforme : l'entreprise reçoit tout le montant levé, et les retraits et les remboursements ne portent aucuns frais Rozine.",
    'admin.features.on.resale_market':
        'Les investisseurs peuvent mettre en vente et acheter des billets de trésorerie sur le marché de revente.',
    'admin.features.off.resale_market':
        "Aucune mise en vente ni aucun achat en revente, y compris sur la simulation d'argent de l'environnement de test.",
    'admin.features.on.automatic_investing':
        "Le moteur d'investissement automatique place l'argent et envoie les rappels de budget, et les nouvelles levées l'attendent avant d'ouvrir à tous.",
    'admin.features.off.automatic_investing':
        "Le moteur et ses rappels s'arrêtent, et les nouvelles levées ouvrent directement à tous les investisseurs.",
    'admin.features.on.concurrent_raises':
        'Plusieurs levées peuvent être ouvertes en même temps sur Rozine.',
    'admin.features.off.concurrent_raises':
        "Une levée ne peut pas être publiée tant qu'une autre levée sur Rozine reçoit encore des investissements.",
    'admin.features.on.final_month_raise':
        'Une entreprise qui a remboursé à temps peut lancer sa levée suivante pendant le dernier mois de son billet de trésorerie.',
    'admin.features.off.final_month_raise':
        'Une entreprise attend que son billet de trésorerie précédent soit entièrement remboursé avant de lancer une nouvelle levée.',
    'admin.features.state.on': 'Activée',
    'admin.features.state.off': 'Désactivée',
    'admin.features.changed_by': 'Modifié par {name} le {date} : {reason}',
    'admin.features.turn_on': 'Activer',
    'admin.features.turn_off': 'Désactiver',
    'admin.features.turn_on_label': 'Activer {name}',
    'admin.features.turn_off_label': 'Désactiver {name}',
    'admin.features.stage.on.title': 'Activer {name} ?',
    'admin.features.stage.off.title': 'Désactiver {name} ?',
    'admin.features.history.title': 'Changements récents',
    'admin.features.history.table':
        'Changements récents des interrupteurs de fonctions',
    'admin.features.history.empty':
        "Aucun interrupteur n'a encore été modifié. Toutes les fonctions sont désactivées.",
    'admin.features.col.feature': 'Fonction',
    'admin.features.col.change': 'Réglée sur',
    'admin.features.col.changed_at': 'Modifiée',
    'admin.legal.title': 'Textes juridiques',
    'admin.legal.explain':
        'Lisez ici chaque texte juridique en entier. Un super-administrateur peut modifier un texte : chaque enregistrement est une nouvelle version, conservée avec son auteur et sa note. Rien ne change pour les utilisateurs avant la publication de l’ensemble, avec votre nom et votre motif. Cela fonctionne de la même façon en préproduction et en production.',
    'admin.legal.name.consent':
        'Conditions, Avis de confidentialité et avertissements de levée',
    'admin.legal.name.auditor_terms':
        'Conditions de mission des partenaires d’audit',
    'admin.legal.kind.terms': 'Conditions',
    'admin.legal.kind.privacy': 'Avis de confidentialité',
    'admin.legal.kind.disclosures': 'Avertissements de levée',
    'admin.legal.kind.engagement_terms': 'Conditions de mission',
    'admin.legal.state.pending': 'Prêt à publier',
    'admin.legal.state.live': 'À jour',
    'admin.legal.in_release': 'Plus récente : {versions}',
    'admin.legal.live': 'En ligne : {versions}',
    'admin.legal.live_none': 'En ligne : rien de publié pour l’instant',
    'admin.legal.publish': 'Publier',
    'admin.legal.publish_label': 'Publier {name}',
    'admin.legal.stage.title': 'Publier {name} ?',
    'admin.legal.stage.body.consent':
        'Chaque utilisateur devra lire et accepter ces versions avant de continuer : {versions}.',
    'admin.legal.stage.body.auditor_terms':
        'Chaque partenaire d’audit devra accepter ces conditions avant sa prochaine mission : {versions}.',
    'admin.legal.stage.placeholder':
        'Pourquoi maintenant, et qui a approuvé la rédaction',
    'admin.legal.doc.version': 'Version {version}',
    'admin.legal.doc.unpublished': 'Enregistrée, pas encore publiée',
    'admin.legal.read': 'Lire',
    'admin.legal.read_label': 'Lire {title}',
    'admin.legal.edit': 'Modifier',
    'admin.legal.edit_label': 'Modifier {title}',
    'admin.legal.versions': 'Versions ({count})',
    'admin.legal.versions_label': 'Versions de {title}',
    'admin.legal.close': 'Fermer',
    'admin.legal.editor.label': 'Texte de {title} (Markdown)',
    'admin.legal.editor.hint':
        'Gardez la ligne Version sous le titre : l’enregistrement y inscrit le nouveau nom de version. Utilisez ## pour les titres et - pour les listes.',
    'admin.legal.editor.save': 'Enregistrer comme nouvelle version',
    'admin.legal.editor.cancel': 'Annuler',
    'admin.legal.save.title': 'Enregistrer {title} comme nouvelle version ?',
    'admin.legal.save.body':
        'Chaque version précédente est conservée. Rien ne change pour les utilisateurs avant la publication de l’ensemble.',
    'admin.legal.save.placeholder': 'Ce qui a changé, et pourquoi',
    'admin.legal.history.empty':
        'Aucune modification pour l’instant. Le texte est la version livrée avec cette mise à jour.',
    'admin.legal.history.entry': '{version} · {by} · {at}',
    'admin.legal.history.published': 'Publiée le {at}',
    'admin.legal.history.draft': 'Non publiée',
    'admin.legal.history.show': 'Afficher le texte',
    'admin.legal.history.hide': 'Masquer le texte',
    'admin.permission.accounts.freeze': 'Geler / suspendre',
    'admin.permission_detail.accounts.freeze':
        "Suspendre l'accès d'un investisseur ou d'une entreprise à son application.",
    'admin.permission.partners.pay.hold':
        'Suspendre la rémunération des partenaires d’audit',
    'admin.permission_detail.partners.pay.hold':
        'Suspendre la rémunération d’un partenaire d’audit avec un motif, et la libérer.',
    'admin.permission.accounts.recover': 'Récupérer des comptes',
    'admin.permission_detail.accounts.recover':
        'Réinitialiser la double authentification d’une personne bloquée ou changer son e-mail de connexion, avec un motif.',
    'admin.permission.activity.view': 'Consulter le journal d’activité',
    'admin.permission_detail.activity.view':
        'Voir et exporter chaque action du personnel et du système dans Activité et audit.',
    'admin.permission.messaging.broadcast': 'Envoyer des annonces',
    'admin.permission_detail.messaging.broadcast':
        'Envoyer un message dans l’application et par e-mail à un public choisi, avec un motif.',
    'admin.permission.capacity.adjust': 'Ajuster la capacité',
    'admin.permission_detail.capacity.adjust':
        "Modifier le montant qu'une entreprise peut lever.",
    'admin.permission.records.edit': 'Modifier les fiches',
    'admin.permission_detail.records.edit':
        "Modifier les informations enregistrées d'une fiche.",
    'admin.permission.ledger.correct': 'Contre-passations',
    'admin.permission_detail.ledger.correct':
        'Corriger une écriture réglée par une nouvelle écriture liée, avec un motif.',
    'admin.permission.policies.change': 'Règles',
    'admin.permission_detail.policies.change':
        'Proposer une nouvelle valeur pour une politique que les fondateurs approuvent.',
    'admin.permission.policies.approve':
        'Approuver les changements de politique',
    'admin.permission_detail.policies.approve':
        'Approuver ou refuser un changement de politique proposé. Il prend effet une fois approuvé par les deux fondateurs.',
    'admin.permission.records.delete': 'Supprimer',
    'admin.permission_detail.records.delete':
        'Retirer définitivement une fiche de la plateforme.',
    'admin.matrix.withheld.not_built':
        'Aucun rôle pour l’instant : pas encore disponible',
    'admin.matrix.withheld.by_rule':
        "Aucun rôle, par règle : les écritures du grand livre et de l'audit ne sont jamais supprimées",
    'admin.action_log.title': "Journal des actions d'administration",
    'admin.staff.approvals.title': 'Approbation super-admin en attente',
    'admin.staff.approvals.body':
        'L’accès super-admin reste inchangé jusqu’à l’approbation d’un autre super-admin actuellement autorisé. Le demandeur et le bénéficiaire ne peuvent pas approuver.',
    'admin.staff.approvals.grant':
        '{requester} a demandé un accès super-admin.',
    'admin.staff.approvals.reactivate':
        '{requester} a demandé la réactivation super-admin.',
    'admin.staff.approvals.form': 'Approuver l’accès de {recipient}',
    'admin.staff.approvals.submit': 'Approuver l’accès super-admin',
    'admin.staff.approvals.waiting':
        'En attente de l’approbation d’un autre super-admin.',
    'admin.staff.invite.open': '+ Inviter un opérateur',
    'admin.staff.invite.title': 'Inviter un opérateur',
    'admin.staff.invite.body':
        'Donnez à un compte existant l’accès à la console avec un rôle. L’opérateur crée d’abord son propre compte dédié et active la connexion à deux facteurs. Le changement est consigné avec votre nom et votre motif.',
    'admin.staff.invite.email': 'E-mail du compte',
    'admin.staff.invite.role': 'Rôle',
    'admin.staff.invite.cancel': 'Annuler',
    'admin.staff.invite.submit': 'Donner l’accès',
    'admin.businesses.onboard.open': '+ Intégrer une entreprise',
    'admin.businesses.onboard.title': 'Intégrer une entreprise',
    'admin.businesses.onboard.body':
        'Enregistrez une société à partir de son code RDB, ou un entrepreneur individuel, avec son représentant officiel. Le représentant doit déjà avoir un compte Rozine avec une identité vérifiée. Il reçoit tous les rôles et toutes les autorisations du premier mandat. La modification est enregistrée avec votre nom et votre motif.',
    'admin.businesses.onboard.prefilled':
        'Rempli à partir d’une demande d’accès. Vérifiez chaque champ et complétez le reste avant d’intégrer.',
    'admin.businesses.onboard.request_closed':
        'Cette demande d’accès est déjà traitée ou n’est plus ouverte : rien n’a été pré-rempli.',
    'admin.businesses.onboard.field.kind': 'Type d’entreprise',
    'admin.businesses.onboard.kind.organization': 'Société',
    'admin.businesses.onboard.kind.person': 'Entrepreneur individuel',
    'admin.businesses.onboard.field.rdb_code': 'Code d’entreprise RDB',
    'admin.businesses.onboard.field.name': 'Nom de l’entreprise',
    'admin.businesses.onboard.field.industry': 'Secteur',
    'admin.businesses.onboard.field.district': 'District',
    'admin.businesses.onboard.field.established_year':
        'Année de création (facultatif)',
    'admin.businesses.onboard.field.representative_email':
        'E-mail du compte du représentant',
    'admin.businesses.onboard.field.evidence_reference':
        'Justificatifs vérifiés',
    'admin.businesses.onboard.placeholder.rdb_code': '9 chiffres',
    'admin.businesses.onboard.placeholder.name': 'Comme sur le certificat RDB',
    'admin.businesses.onboard.placeholder.industry': 'Choisissez un secteur',
    'admin.businesses.onboard.placeholder.district': 'Choisissez un district',
    'admin.businesses.onboard.placeholder.established_year': 'ex. 2019',
    'admin.businesses.onboard.placeholder.representative_email':
        'nom@exemple.com',
    'admin.businesses.onboard.placeholder.evidence_reference':
        'ex. Certificat RDB et pièce d’identité vérifiés',
    'admin.businesses.onboard.attest':
        'Le représentant indiqué ici est la seule personne ayant autorité sur cette entreprise aujourd’hui.',
    'admin.businesses.onboard.hint.rdb_code':
        'Saisissez le code d’entreprise RDB à 9 chiffres.',
    'admin.businesses.onboard.hint.established_year':
        'Saisissez une année entre 1900 et {year}.',
    'admin.businesses.onboard.hint.attest':
        'Cochez cette case pour confirmer avant d’intégrer l’entreprise.',
    'admin.businesses.onboard.submit': 'Intégrer l’entreprise',
    'admin.businesses.onboarded.title': 'Entreprise intégrée',
    'admin.businesses.onboarded.ready':
        '{name} peut l’ouvrir dès maintenant dans l’application Entreprise.',
    'admin.businesses.onboarded.access_needed':
        '{name} doit obtenir l’accès Entreprise auprès d’un opérateur d’identité avant de pouvoir l’ouvrir dans l’application Entreprise.',
    'admin.staff.signed_in_as': 'Connecté en tant que',
    'admin.staff.access_full': 'Accès complet',
    'admin.staff.access_count': '{granted} capacités sur {total}',
    'admin.action_log.info':
        "Les dernières modifications des accès du personnel, les plus récentes d'abord : qui les a faites, quel accès a changé et pourquoi.",
    'admin.action_log.empty':
        "Aucune action d'administration enregistrée pour l'instant.",
    'admin.action_log.col.action': 'Action',
    'admin.action_log.col.by': 'Par',
    'admin.action_log.col.target': 'Cible',
    'admin.action_log.col.reason': 'Motif',
    'admin.action_log.col.when': 'Quand',
    'admin.action_log.action.staff_suspended': 'Accès suspendu',
    'admin.action_log.action.staff_enabled': 'Accès activé',
    'admin.action_log.action.staff_granted': 'Ajouté comme {role}',
    'admin.permission.reconciliation.view': 'Voir le rapprochement',
    'admin.permission_detail.reconciliation.view':
        'Comparer le grand livre aux relevés des prestataires.',
    'admin.permission.exceptions.view': 'Voir les exceptions',
    'admin.permission_detail.exceptions.view':
        'Voir les exceptions ouvertes du Centre des risques.',
    'admin.permission.messaging.view': 'Voir la messagerie',
    'admin.permission_detail.messaging.view':
        "Consulter l'historique de la messagerie.",
    'admin.permission.primary.view': 'Voir le marché primaire',
    'admin.permission_detail.primary.view':
        'Suivre les levées en cours et le registre des billets de trésorerie.',
    'admin.permission.payments.view': 'Voir les paiements',
    'admin.permission_detail.payments.view': 'Ouvrir le Centre des paiements.',
    'admin.permission.complaints.answer': 'Répondre aux réclamations',
    'admin.permission_detail.complaints.answer':
        'Répondre aux réclamations des participants et les clôturer.',
    'admin.permission.health.view': "Voir l'état du système",
    'admin.permission_detail.health.view':
        "Voir les files, les tâches et l'état des services.",
    'admin.permission.cart.releases.resolve':
        'Relancer les libérations de panier bloquées',
    'admin.permission_detail.cart.releases.resolve':
        "Libérer une réservation de panier dont l'expiration a échoué, toutes les lignes ensemble.",
    'admin.permission.secondary.halt': 'Suspendre le marché secondaire',
    'admin.permission_detail.secondary.halt':
        'Suspendre ou rouvrir le marché secondaire ou un billet de trésorerie, avec un motif enregistré.',
    'admin.permission.secondary.listings.cancel':
        'Annuler des annonces de revente',
    'admin.permission_detail.secondary.listings.cancel':
        'Annuler une annonce de revente, avec un motif montré au vendeur.',
    'admin.permission.screening.clear': 'Lever les correspondances de filtrage',
    'admin.permission_detail.screening.clear':
        'Lever une correspondance possible avec une liste de sanctions ou de PPE, avec un motif enregistré.',
    'admin.parties.you': 'Vous',
    'admin.parties.drawer_label': '{name}, fiche de la partie',
    'admin.parties.type.business': 'Entreprise',
    'admin.parties.type.investor': 'Investisseur',
    'admin.parties.type.auditor': "Partenaire d'audit",
    'admin.parties.type.staff': 'Personnel',
    'admin.parties.app.business': 'Entreprise',
    'admin.parties.app.investor': 'Investisseur',
    'admin.parties.app.auditor': 'Auditeur',
    'admin.parties.app.staff': 'Admin',
    'admin.parties.tabs': 'Fiche de la partie',
    'admin.parties.tab.overview': 'Aperçu',
    'admin.parties.tab.activity': 'Activité',
    'admin.parties.tab.controls': 'Contrôles',
    'admin.parties.frozen_note':
        'Gelé par {actor} le {at}. Voir Contrôles pour le motif et la levée.',
    'admin.parties.kyc_overdue_note':
        'Revérification KYC en retard depuis le {date}.',
    'admin.parties.stat.active_notes': 'Billets de trésorerie actifs',
    'admin.parties.stat.investors': 'Financeurs initiaux',
    'admin.parties.stat.raised': 'Financé',
    'admin.parties.stat.rating': 'Note interne Rozine',
    'admin.parties.stat.capacity': 'Capacité',
    'admin.parties.stat.capacity_used': 'Capacité utilisée',
    'admin.parties.stat.portfolio': 'Investi + engagé',
    'admin.parties.stat.wallet': 'Portefeuille espèces',
    'admin.parties.stat.holdings': 'Positions',
    'admin.parties.stat.businesses': 'Entreprises',
    'admin.parties.stat.kyc_due': 'Échéance KYC',
    'admin.parties.stat.engagements': 'Missions',
    'admin.parties.stat.on_time': "À l'heure",
    'admin.parties.stat.share_mtd': 'Part du mois',
    'admin.parties.stat.role': 'Rôle',
    'admin.parties.stat.last_sign_in': 'Dernière connexion',
    'admin.parties.list.active_notes': 'Billets de trésorerie actifs',
    'admin.parties.list.holdings': 'Positions',
    'admin.parties.list.engagements': 'Missions',
    'admin.parties.committed_note':
        "{amount} sont engagés dans des levées dont les billets de trésorerie ne sont pas encore émis. Le portefeuille les compte ; ils rejoignent les Positions à l'émission des billets de trésorerie.",
    'admin.parties.list_empty': "Rien pour l'instant.",
    'admin.parties.holding_detail': {
        one: '{amount} · {count} × montant minimum',
        other: '{amount} · {count} × montant minimum',
    },
    'admin.parties.note_status.draft': 'Brouillon',
    'admin.parties.note_status.active': 'En ligne',
    'admin.parties.note_status.funded': 'Financé',
    'admin.parties.note_status.repaying': 'En remboursement',
    'admin.parties.note_status.completed': 'Terminé',
    'admin.parties.note_status.failed': 'Échoué',
    'admin.parties.history': 'Activité',
    'admin.parties.history_empty': 'Aucune activité enregistrée.',
    'admin.parties.kyc_title': 'KYC et vérification',
    'admin.parties.kyc_current': 'Statut actuel',
    'admin.parties.kyc_due': 'Revérification due le {date}',
    'admin.parties.verify_kyc': '✓ Valider le KYC',
    'admin.parties.verify_licence': '✓ Valider la licence',
    'admin.parties.reject': 'Refuser',
    'admin.parties.licence_title': 'Licence ICPAR et vérification',
    'admin.parties.audit.visit.stock':
        'compté {counted}, déclaré {declared}, écart {difference}',
    'admin.parties.audit.escalated.title': 'Alerte de l’audit Flash',
    'admin.parties.audit.escalated.chip': 'Escaladé · action requise',
    'admin.parties.audit.escalated.fail':
        'L’Audit Partner a scellé cette visite comme un échec. Aucun audit n’est ouvert, mais les constats demandent une décision.',
    'admin.parties.audit.escalated.no_access':
        'L’Audit Partner n’a pas pu accéder à l’entreprise, donc rien n’a été vérifié. Aucun audit n’est ouvert, mais une décision est requise.',
    'admin.parties.audit.escalated.next': 'Et maintenant',
    'admin.parties.audit.escalated.step_review':
        'Examinez les constats et les photos de la visite ci-dessous.',
    'admin.parties.audit.escalated.step_contact':
        'Contactez le représentant de l’entreprise au sujet des constats.',
    'admin.parties.audit.escalated.step_restrict':
        'Si les constats le justifient, gelez le compte sous État du compte, afin qu’aucune nouvelle levée n’ait lieu.',
    'admin.parties.audit.escalated.step_again':
        'Une fois que l’entreprise a répondu, demandez un nouvel audit Flash.',
    'admin.parties.audit.visit.earlier': 'Visites précédentes ({count})',
    'admin.parties.audit.visit.earlier_title': 'Visite sur place précédente',
    'admin.parties.audit.escalated.no_access_review':
        'Lisez la note du partenaire expliquant pourquoi il n’a pas pu entrer, et son heure.',
    'admin.parties.audit.escalated.no_access_contact':
        'Contactez le représentant de l’entreprise pour confirmer l’adresse et les heures d’ouverture.',
    'admin.parties.audit.escalated.no_access_again':
        'Demandez un nouvel audit Flash à un moment où l’entreprise est ouverte.',
    'admin.parties.audit.escalated.no_access_restrict':
        'Si l’entreprise reste injoignable ou refuse à nouveau l’accès, gelez le compte sous État du compte.',
    'admin.parties.audit.visit.title': 'Visite sur place',
    'admin.parties.audit.visit.event.checked_in': 'Arrivée {date}',
    'admin.parties.audit.visit.event.fieldwork': 'Terrain terminé {date}',
    'admin.parties.audit.visit.event.findings': 'Constats enregistrés {date}',
    'admin.parties.audit.visit.event.no_access': 'Accès impossible {date}',
    'admin.parties.audit.visit.event.sealed': 'Scellée {date}',
    'admin.parties.audit.title': 'Audit',
    'admin.parties.audit.none':
        'Aucun audit n’est en cours pour cette entreprise.',
    'admin.parties.audit.closed_last':
        'Les Opérations d’audit ont clôturé le dernier audit de cette entreprise, qui ne pourra donc plus jamais être auditée : aucun audit éclair ni examen des relevés ne peut être demandé ici.',
    'admin.parties.audit.kind.flash': 'Audit éclair · délai de 24 heures',
    'admin.parties.audit.kind.routine': 'Audit mensuel',
    'admin.parties.audit.kind.statement_review': 'Revue des états financiers',
    'admin.parties.audit.status.operations': 'Aux Opérations d’audit',
    'admin.parties.audit.status.offered': 'Proposé à un partenaire',
    'admin.parties.audit.status.accepted': 'Accepté par un partenaire',
    'admin.parties.audit.status.overdue': 'En retard',
    'admin.parties.audit.overdue':
        'Le délai de 24 heures a expiré le {date} sans rapport scellé. Un audit éclair doit être terminé en 24 heures : celui-ci est donc en infraction. Il figure dans les exceptions ouvertes pour suivi par les Opérations d’audit.',
    'admin.parties.audit.reason.AUDIT_ALL_ELIGIBLE_OFFERED':
        'Tous les partenaires actuellement admissibles ont déjà reçu cet audit ({attempts} tentatives sur 3). Une nouvelle attribution exige un autre partenaire admissible. Pour remplacer cet audit, retirez-le et demandez-en un nouveau. La clôture empêche tout audit ultérieur.',
    'admin.parties.audit.reason.AUDIT_NO_ELIGIBLE_PARTNER':
        'Des partenaires d’audit acceptent le district de cette entreprise, mais aucun ne peut prendre cet audit maintenant. Chaque partenaire ci-dessous indique pourquoi. Tentatives d’affectation utilisées : {attempts} sur 3. Réaffectez-le dès que l’un d’eux le peut.',
    'admin.parties.audit.reason.AUDIT_DISPATCH_EXHAUSTED':
        'Toutes les tentatives d’affectation sont utilisées ou le délai est dépassé : cet audit ne peut plus être réaffecté.',
    'admin.parties.audit.remedy': 'Ouvrir les Partenaires d’audit',
    'admin.parties.audit.field.reason': 'Motif',
    'admin.parties.audit.flash.open': 'Demander un audit éclair',
    'admin.parties.audit.flash.form': 'Demander un audit éclair',
    'admin.parties.audit.flash.form_body':
        'L’audit est proposé au prochain partenaire d’audit éligible qui accepte le district de cette entreprise et doit être réalisé sous 24 heures. L’entreprise n’est pas prévenue à l’avance.',
    'admin.parties.audit.flash.placeholder':
        'p. ex. Mouvements inhabituels sur le compte de recettes cette semaine.',
    'admin.parties.audit.flash.cta': 'Demander un audit éclair',
    'admin.parties.audit.flash.done': 'Audit Flash demandé.',
    'admin.parties.audit.redispatch.open': 'Réaffecter',
    'admin.parties.audit.redispatch.form': 'Réaffecter cet audit',
    'admin.parties.audit.redispatch.form_body':
        'L’audit est proposé au prochain Partenaire d’audit éligible à qui il n’a pas encore été proposé. Son délai initial ne change pas.',
    'admin.parties.audit.redispatch.placeholder':
        'p. ex. Un nouveau Partenaire d’audit couvrant le district de cette entreprise a été approuvé.',
    'admin.parties.audit.redispatch.cta': 'Réaffecter',
    'admin.parties.audit.redispatch.done': 'Audit renvoyé à l’attribution.',
    'admin.parties.audit.close.open': 'Clôturer définitivement',
    'admin.parties.audit.close.hint':
        'La clôture est définitive : elle met fin à cet audit et cette entreprise ne pourra plus jamais être auditée. Pour ne mettre fin qu’à cet audit, retirez-le.',
    'admin.parties.audit.close.done':
        'Audit clôturé. Cette entreprise ne peut plus être auditée.',
    'admin.parties.audit.close.form': 'Clôturer cet audit',
    'admin.parties.audit.close.form_body':
        'La clôture met fin à cet audit sans rapport et est irréversible. Cette entreprise ne pourra plus jamais être auditée : aucun audit éclair ni examen des relevés ne pourra ensuite être demandé pour elle.',
    'admin.parties.audit.close.placeholder':
        'p. ex. L’entreprise a cessé son activité avant la visite d’un partenaire.',
    'admin.parties.audit.close.cta': 'Clôturer l’audit',
    'admin.parties.audit.withdraw.open': 'Retirer',
    'admin.parties.audit.withdraw.form': 'Retirer cet audit',
    'admin.parties.audit.withdraw.form_body':
        'Retirer met fin à cet audit sans rapport et le reprend à son partenaire, avec tout brouillon non scellé. Seul cet audit prend fin : un nouvel audit Flash ou une revue des relevés pourra ensuite être demandé pour l’entreprise.',
    'admin.parties.audit.withdraw.placeholder':
        'ex. Le partenaire n’a pas scellé de rapport avant l’échéance.',
    'admin.parties.audit.withdraw.cta': 'Retirer l’audit',
    'admin.parties.audit.withdraw.done':
        'Audit retiré. Vous pouvez en demander un nouveau.',
    'admin.parties.audit.reason.AUDIT_PARTNER_AVAILABLE':
        'Un partenaire d’audit qui accepte le district de cette entreprise peut prendre cet audit maintenant. Réaffectez-le pour le lui proposer. Tentatives d’affectation utilisées : {attempts} sur 3.',
    'admin.parties.audit.reason.AUDIT_INDEPENDENCE_REVIEW_REQUIRED':
        'Des partenaires d’audit acceptent le district de cette entreprise, mais aucun n’a été examiné comme indépendant de celle-ci pour son mandat actuel : l’affectation ne peut pas le leur proposer. Enregistrez un examen d’indépendance pour un partenaire ci-dessous. Tentatives d’affectation utilisées : {attempts} sur 3.',
    'admin.parties.audit.partners.title': 'Partenaires d’audit de ce district',
    'admin.parties.audit.partners.counts':
        '{can} peuvent le prendre · {cannot} ne peuvent pas',
    'admin.parties.audit.partners.reasons':
        'Pourquoi des partenaires ne peuvent pas le prendre',
    'admin.parties.audit.partners.search': 'Rechercher un partenaire par nom',
    'admin.parties.audit.partners.find': 'Rechercher',
    'admin.parties.audit.partners.clear': 'Effacer',
    'admin.parties.audit.partners.matched':
        '{shown} partenaires affichés sur {count} correspondants.',
    'admin.parties.audit.partners.showing_can':
        '{shown} affichés sur les {count} partenaires qui peuvent le prendre. Choisissez une raison ci-dessus ou recherchez pour voir les autres.',
    'admin.parties.audit.partners.pick_reason':
        'Aucun partenaire ne peut le prendre pour l’instant. Choisissez une raison ci-dessus, ou recherchez par nom, pour voir qui est retenu.',
    'admin.parties.audit.partners.declared':
        'A déjà déclaré son indépendance ici',
    'admin.parties.audit.partners.first_time':
        'Déclare son indépendance en acceptant',
    'admin.parties.audit.next.title': 'Prochaines étapes',
    'admin.parties.audit.step.requested': 'Demandé le {date}',
    'admin.parties.audit.step.waiting':
        'En attente des Opérations d’audit : aucun partenaire d’audit ne peut encore le prendre. Chaque partenaire ci-dessous indique pourquoi.',
    'admin.parties.audit.step.offered':
        'Proposé à {name}, qui a reçu un e-mail et le voit sur son accueil Auditeur. Il doit l’accepter avant le {date}, sinon il passe au partenaire suivant.',
    'admin.parties.audit.step.accept_pending':
        'Un partenaire d’audit l’accepte',
    'admin.parties.audit.step.accepted':
        'Accepté par {name} le {date}. Il se rend dans l’entreprise et scelle le rapport.',
    'admin.parties.audit.step.report_due': 'Rapport scellé avant le {date}',
    'admin.parties.audit.step.report': 'Le partenaire scelle le rapport',
    'admin.parties.audit.clock.left':
        'Il reste {hours} h {minutes} min sur le délai de 24 heures',
    'admin.parties.audit.clock.passed': 'Le délai de 24 heures est écoulé',
    'admin.parties.audit.offered_count': {
        one: 'Proposé à {count} partenaire jusqu’ici.',
        other: 'Proposé à {count} partenaires jusqu’ici.',
    },
    'admin.parties.audit.partners.can_take': 'Peut le prendre',
    'admin.parties.audit.partners.cannot_take': 'Ne peut pas le prendre',
    'admin.parties.audit.blocker.AUDITOR_ROLE_INACTIVE':
        'Son rôle d’auditeur n’est pas actif ou vérifié.',
    'admin.parties.audit.blocker.ACCREDITATION_SUSPENDED':
        'Son accréditation est suspendue.',
    'admin.parties.audit.blocker.ACCREDITATION_REQUIRED':
        'Il n’est pas encore accrédité.',
    'admin.parties.audit.blocker.ACCREDITATION_EXPIRED':
        'Sa licence ICPAR a expiré.',
    'admin.parties.audit.blocker.STANDING_CHECK_REQUIRED':
        'Sa licence doit être revérifiée.',
    'admin.parties.audit.blocker.AUDITOR_FACTS_INVALID':
        'Son dossier d’affectation doit être vérifié.',
    'admin.parties.audit.blocker.AUDITOR_UNAVAILABLE':
        'Il a mis en pause « Accepte des audits ».',
    'admin.parties.audit.blocker.AUDIT_ENGAGEMENT_ACCEPTANCE_REQUIRED':
        'Il n’a pas accepté les conditions d’engagement actuelles des partenaires d’audit.',
    'admin.parties.audit.blocker.AUDITOR_CAPACITY_REACHED':
        'Il a déjà 3 audits ouverts.',
    'admin.parties.audit.blocker.AUDITOR_WEEKLY_LIMIT_REACHED':
        'Il a atteint sa limite hebdomadaire de missions.',
    'admin.parties.audit.blocker.AUDITOR_ROTATION_REQUIRED':
        'Rotation : il a scellé les 3 derniers rapports de cette entreprise.',
    'admin.parties.audit.blocker.AUDITOR_CONFLICT':
        'Un conflit d’intérêts est enregistré avec cette entreprise.',
    'admin.parties.audit.blocker.AUDITOR_BLOCKED':
        'La conformité l’a exclu de cette entreprise.',
    'admin.parties.audit.blocker.AUDITOR_ALREADY_OFFERED':
        'Cet audit lui a déjà été proposé.',
    'admin.parties.audit.blocker.AUDITOR_OUTSIDE_COVERAGE':
        'Il n’accepte pas le district de cette entreprise.',
    'admin.parties.audit.review.title': 'Examen des relevés',
    'admin.parties.audit.review.months': {
        one: '{count} mois transcrit, de {first} à {last}.',
        other: '{count} mois transcrits, de {first} à {last}.',
    },
    'admin.parties.audit.review.no_months':
        'Aucun mois de relevé n’est encore transcrit.',
    'admin.parties.audit.review.verified': 'Vérifiés par un Audit Partner',
    'admin.parties.audit.review.unverified': 'Non vérifiés',
    'admin.parties.audit.review.ready':
        'Les relevés téléversés sont prêts à être vérifiés par un Audit Partner. Tant qu’ils ne le sont pas, l’entreprise ne peut pas poursuivre sa demande.',
    'admin.parties.audit.review.blocked.BUSINESS_VERIFICATION_REQUIRED':
        'L’enregistrement ou le représentant de l’entreprise n’est pas vérifié actuellement.',
    'admin.parties.audit.review.blocked.STATEMENT_ORIGINAL_REQUIRED':
        'L’entreprise n’a encore téléversé aucun relevé.',
    'admin.parties.audit.review.blocked.STATEMENT_RECONCILIATION_REQUIRED':
        'Les relevés téléversés n’ont pas encore été transcrits en chiffres mensuels.',
    'admin.parties.audit.review.blocked.STATEMENT_TRANSCRIPTION_STALE':
        'De nouveaux relevés ont été téléversés après la dernière transcription, qui doit d’abord être refaite.',
    'admin.parties.audit.review.blocked.STATEMENT_ALREADY_VERIFIED':
        'Un Audit Partner a déjà vérifié ces relevés.',
    'admin.parties.audit.review.blocked.AUDIT_STATEMENT_REVIEW_OPEN':
        'Un examen des relevés est déjà en cours.',
    'admin.parties.audit.review.blocked.AUDIT_ENGAGEMENT_OPEN':
        'Un autre audit est ouvert pour cette entreprise. Demandez l’examen quand il sera terminé.',
    'admin.parties.audit.review.blocked.AUDIT_ENGAGEMENT_OVERDUE':
        'Un autre audit de cette entreprise a dépassé son échéance sans qu’aucun Audit Partner ne l’accepte : il bloque cet examen. Retirez-le dans Opérations d’audit, puis demandez l’examen.',
    'admin.parties.audit.review.blocked.AUDIT_ENGAGEMENT_CLOSED':
        'Audit Operations a clôturé le dernier audit de cette entreprise : un examen ne peut pas être demandé ici.',
    'admin.parties.audit.review.open': 'Demander un examen des relevés',
    'admin.parties.audit.review.form': 'Demander un examen des relevés',
    'admin.parties.audit.review.form_body':
        'Un partenaire d’audit qui accepte le district de cette entreprise vérifie les relevés téléversés par rapport à leurs originaux. La demande porte sur les relevés affichés ici ; s’ils changent d’abord, il vous sera demandé de les revoir.',
    'admin.parties.audit.review.placeholder':
        'ex. Premier examen des relevés téléversés avec la demande.',
    'admin.parties.audit.review.cta': 'Demander l’examen',
    'admin.parties.audit.review.done': 'Examen des relevés demandé.',
    'admin.parties.licence_status': 'Statut de vérification',
    'admin.parties.licence.verified': 'Vérifiée',
    'admin.parties.licence.pending': 'En attente',
    'admin.parties.licence.expired': 'Expirée',
    'admin.parties.licence_field.member_id': 'ID ICPAR',
    'admin.parties.licence_field.licence': 'Licence PPC',
    'admin.parties.licence_field.expires_on': 'Expire le',
    'admin.parties.licence_field.district': 'District',
    'admin.parties.account_state': 'État du compte',
    'admin.parties.monitors.title': 'Pourquoi une levée est ouverte ou non',
    'admin.parties.monitors.prospectus': 'Contrôles du prospectus',
    'admin.parties.monitors.prospectus_none':
        'Aucune demande soumise n’a encore de prospectus.',
    'admin.parties.monitors.prospectus_unavailable':
        '{title} : les contrôles ne peuvent pas encore être évalués.',
    'admin.parties.monitors.prospectus_quote_stale':
        '{title} : son offre n’est plus à jour, ses critères de prospectus ne sont donc plus évalués. Rien n’est nécessaire sauf si l’entreprise fait une nouvelle demande.',
    'admin.parties.monitors.prospectus_gates':
        '{title}, version {version} : {passed} contrôles sur {total} réussis. Seule l’entreprise peut corriger un contrôle échoué.',
    'admin.parties.monitors.prospectus_signed':
        '{title}, version {version} : signé et verrouillé. {passed} contrôles sur {total} réussis.',
    'admin.parties.monitors.gate_passed': 'Réussi',
    'admin.parties.monitors.pass': 'Réussi',
    'admin.parties.monitors.fail': 'À corriger',
    'admin.parties.monitors.raise': 'Levées',
    'admin.parties.monitors.raise_none': 'Aucune levée n’est ouverte.',
    'admin.parties.monitors.raise_open': 'Ouverte',
    'admin.parties.monitors.raise_paused':
        'En pause : aucun nouvel investissement',
    'admin.parties.monitors.closes': 'Fin du délai {time}',
    'admin.parties.monitors.refusal.RAISES_PAUSED':
        'Les nouvelles levées sont en pause sur Rozine : aucune nouvelle levée ne peut s’ouvrir.',
    'admin.parties.monitors.refusal.BUSINESS_PAUSED':
        'Cette entreprise est en pause : aucune nouvelle levée ne peut s’ouvrir.',
    'admin.parties.monitors.repeat': 'Prochaine levée',
    'admin.parties.monitors.repeat_none':
        'Aucune attente : une nouvelle levée peut commencer aujourd’hui.',
    'admin.parties.monitors.wait.REPEAT_NOTE_OUTSTANDING':
        'Un billet de trésorerie est encore en remboursement. La prochaine levée peut commencer dans son dernier mois, à partir du {date}.',
    'admin.parties.monitors.wait.REPEAT_WAIT_LATE_REPAYMENT':
        'Le dernier billet de trésorerie a eu une échéance en retard. La prochaine levée peut commencer à partir du {date}.',
    'admin.parties.monitors.wait.REPEAT_WAIT_FAILED_RAISE':
        'La dernière levée n’a pas été complétée. La prochaine levée peut commencer à partir du {date}.',
    'admin.parties.monitors.wait_open_ended':
        'Un billet de trésorerie est encore en remboursement et une échéance a été payée en retard : la prochaine levée attend son remboursement complet.',
    'admin.parties.monitors.wait_until_repaid':
        'Un billet de trésorerie est encore en cours de remboursement, à temps jusqu’ici. La prochaine levée attend son remboursement complet.',
    'admin.parties.readiness.title': 'Exigences de préparation',
    'admin.parties.readiness.empty':
        'Aucune exigence de préparation déclenchée pour le moment.',
    'admin.parties.frozen_by': 'Gelé par {actor} · {at}',
    'admin.parties.legal_hold':
        'Une retenue légale maintient ce compte gelé. Seuls la conformité ou le juridique peuvent le lever.',
    'admin.parties.freeze': 'Geler le compte',
    'admin.parties.release': 'Réactiver le compte',
    'admin.parties.freeze_unavailable':
        "Le gel de ce compte n'est pas encore disponible dans la console : il n'y a donc pas de bouton Geler ici.",
    'admin.table.scroll_hint':
        'Faites défiler sur le côté pour voir toutes les colonnes.',
    'admin.parties.freeze_caption':
        "Le gel arrête aussitôt les dépôts, investissements, échanges, retraits et nouvelles levées dans l'application {app}. Les remboursements et versements sur les billets de trésorerie émis continuent. Réversible à tout moment ; le gel et la levée portent un motif et un nom.",
    'admin.parties.restrictions': 'Historique des gels',
    'admin.parties.restrictions_empty': "Ce compte n'a jamais été gelé.",
    'admin.parties.stage.freeze.title': 'Geler {name}',
    'admin.parties.stage.freeze.body':
        "Les dépôts, investissements, échanges, retraits et nouvelles levées dans l'application {app} s'arrêtent aussitôt. Dites pourquoi, pour que la levée puisse être jugée.",
    'admin.parties.stage.freeze.cta': 'Geler le compte',
    'admin.parties.stage.freeze.placeholder':
        'ex. Alerte fraude FA-2291 du prestataire sur la destination de versement.',
    'admin.parties.stage.release.title': 'Réactiver {name}',
    'admin.parties.stage.release.body':
        "Tout ce que le gel avait arrêté dans l'application {app} fonctionne de nouveau. Dites ce qui a levé le motif du gel.",
    'admin.parties.stage.release.cta': 'Réactiver le compte',
    'admin.parties.stage.release.placeholder':
        'ex. Le prestataire a clos FA-2291 comme faux positif ; destination revérifiée.',
    'admin.parties.stage.verify_kyc.title': 'Valider le KYC de {name}',
    'admin.parties.stage.verify_kyc.body':
        "Une fois vérifié, le compte peut opérer dans l'application {app} dans les limites de la politique.",
    'admin.parties.stage.verify_kyc.cta': 'Valider le KYC',
    'admin.parties.stage.verify_kyc.placeholder':
        'ex. NID et selfie concordants ; adresse confirmée par la facture.',
    'admin.parties.stage.reject_kyc.title': 'Refuser le KYC de {name}',
    'admin.parties.stage.reject_kyc.body':
        "Le compte reste sans possibilité d'opérer dans l'application {app}. Dites ce qui a échoué pour qu'il corrige.",
    'admin.parties.stage.reject_kyc.cta': 'Refuser le KYC',
    'admin.parties.stage.reject_kyc.placeholder':
        'ex. Photo de la pièce illisible ; demander un nouveau téléversement.',
    'admin.parties.stage.verify_licence.title': 'Valider la licence de {name}',
    'admin.parties.stage.verify_licence.body':
        "Le partenaire rejoint le pool d'affectation de son district dans l'application {app}.",
    'admin.parties.stage.verify_licence.cta': 'Valider la licence',
    'admin.parties.stage.verify_licence.placeholder':
        "ex. Registre ICPAR vérifié aujourd'hui ; certificat valide jusqu'en 2027.",
    'admin.parties.stage.reject_licence.title': 'Refuser la licence de {name}',
    'admin.parties.stage.reject_licence.body':
        "Le partenaire ne reçoit aucune mission dans l'application {app} tant qu'une licence valide n'est pas vérifiée.",
    'admin.parties.stage.reject_licence.cta': 'Refuser la licence',
    'admin.parties.stage.reject_licence.placeholder':
        'ex. ID membre absent du registre ICPAR.',
    'admin.ledger.title': 'Grand livre',
    'admin.ledger.caption':
        "Chaque mouvement d'argent, le plus récent d'abord.",
    'admin.ledger.count': '{count} écritures',
    'admin.ledger.table': 'Grand livre',
    'admin.ledger.search_label': 'Rechercher dans le grand livre',
    'admin.ledger.search_placeholder': 'Rechercher type, partie ou référence…',
    'admin.ledger.col.time': 'Heure',
    'admin.ledger.col.type': 'Type',
    'admin.ledger.col.from_to': 'De → À',
    'admin.ledger.col.reference': 'Référence',
    'admin.ledger.col.amount': 'Montant',
    'admin.ledger.col.account': 'Compte',
    'admin.ledger.col.debit': 'Débit',
    'admin.ledger.col.credit': 'Crédit',
    'admin.ledger.open_named': "Ouvrir l'écriture {id}",
    'admin.ledger.see_all': 'Afficher plus sur cette page ({count} au total)',
    'admin.ledger.older': 'Page suivante : écritures plus anciennes',
    'admin.ledger.newer': 'Page précédente : écritures plus récentes',
    'admin.ledger.newest': 'Revenir aux plus récentes',
    'admin.ledger.empty': 'Aucune écriture sur cette période.',
    'admin.ledger.drawer_label': 'Écriture {id}',
    'admin.ledger.fact.from': 'De',
    'admin.ledger.fact.to': 'À',
    'admin.ledger.fact.reference': 'Référence',
    'admin.ledger.fact.operation': 'Opération',
    'admin.ledger.posted_by': 'Passée par {actor} · {at}',
    'admin.ledger.origin':
        'Flux lancé par {actor} · {at}. Les mouvements suivants du même flux gardent cette origine.',
    'admin.ledger.origin_none':
        'Aucune opération de départ n’est enregistrée pour cette écriture.',
    'admin.ledger.postings': 'Écritures',
    'admin.ledger.total': 'Total',
    'admin.ledger.balanced': 'Équilibrée',
    'admin.ledger.unbalanced': 'Déséquilibrée',
    'admin.ledger.contra_of': 'Cette correction porte sur',
    'admin.ledger.contra_by': 'Corrigée par l’écriture',
    'admin.ledger.immutable':
        'Les écritures ne sont jamais modifiées. Une correction est une contre-passation distincte, liée ici.',
    'admin.ledger.open_events': 'Voir cette écriture dans le journal →',
    'admin.ledger.correct.open': 'Corriger cette écriture',
    'admin.ledger.correct.title': 'Corriger l’écriture {id}',
    'admin.ledger.correct.explain':
        'Une correction est une nouvelle écriture liée à celle-ci. Cette écriture ne change jamais.',
    'admin.ledger.correct.direction': 'Dans quel sens va l’argent ?',
    'admin.ledger.correct.credit':
        'Payer le client sur les fonds propres de Rozine',
    'admin.ledger.correct.debit': 'Reprendre un montant crédité par erreur',
    'admin.ledger.correct.amount': 'Montant (RWF)',
    'admin.ledger.correct.amount_hint': 'RWF entiers, 12 chiffres au plus.',
    'admin.ledger.correct.continue': 'Continuer',
    'admin.ledger.correct.cancel': 'Annuler',
    'admin.ledger.correct.stage_title': 'Passer la correction',
    'admin.ledger.correct.stage_body_credit':
        'Verse {amount} sur le solde disponible du portefeuille, sur les fonds propres de Rozine, lié à l’écriture {id}.',
    'admin.ledger.correct.stage_body_debit':
        'Reprend {amount} sur le solde disponible du portefeuille, lié à l’écriture {id}.',
    'admin.ledger.correct.cta': 'Passer la correction',
    'admin.ledger.correct.placeholder':
        'Pourquoi corriger cette écriture ? ex. Dépôt crédité deux fois par le prestataire, ticket T-1042.',
    'admin.events.immutable':
        "Les journaux d'audit sont immuables. Rien sur cet écran ne peut être modifié ni supprimé.",
    'admin.events.title': "Piste d'audit",
    'admin.events.table': "Piste d'audit",
    'admin.events.count': '{count} entrées',
    'admin.events.search_label': "Rechercher dans la piste d'audit",
    'admin.events.search_placeholder':
        'Rechercher utilisateur, action ou objet…',
    'admin.events.preset.today': "Aujourd'hui",
    'admin.events.preset.7d': '7 j',
    'admin.events.preset.30d': '30 j',
    'admin.events.from': 'Date de début',
    'admin.events.to': 'Date de fin',
    'admin.events.to_word': 'au',
    'admin.events.clear': 'Effacer',
    'admin.events.clear_filters': 'Effacer les filtres',
    'admin.events.filtered_empty':
        'Rien dans la piste ne correspond à ces filtres.',
    'admin.events.load_more': 'Charger plus',
    'admin.events.loading_more': 'Chargement…',
    'admin.events.load_failed':
        'Impossible de charger les activités. Réessayez.',
    'admin.events.retry_more': 'Réessayer',
    'admin.events.access_revoked':
        'Votre accès au journal d’activité a changé.',
    'admin.events.empty': 'Aucune action enregistrée.',
    'admin.events.col.when': 'Quand',
    'admin.events.col.who': 'Qui',
    'admin.events.col.action': 'Action',
    'admin.events.col.object': 'Objet',
    'admin.events.col.source': 'Source',
    'admin.events.no_reason': 'Aucun motif enregistré pour cette action.',
    'admin.events.field': 'Champ',
    'admin.events.before': 'Avant',
    'admin.events.after': 'Après',
    'admin.events.no_changes': 'Aucune valeur modifiée.',
    'admin.events.see_all': 'Voir les {count} entrées',
    'admin.events.export': 'Exporter',
    'admin.events.export_running': 'Export en cours · {actor} · {at}',
    'admin.events.export_download': "Télécharger l'export",
    'admin.events.export_title': 'Exporter cette piste',
    'admin.events.export_body':
        "L'export reprend les filtres affichés et est lui-même consigné dans la piste. Dites à qui il est destiné.",
    'admin.events.export_cta': "Lancer l'export",
    'admin.events.export_placeholder':
        'ex. Demande RCMA 2026-114, activité de septembre.',

    'business.wallet.title': 'Portefeuille',
    'business.wallet.back': "Retour à l'accueil",
    'business.wallet.available': 'Solde disponible',
    'business.wallet.brand': 'Portefeuille Rozine',
    'business.wallet.range.label': 'Période',
    'business.wallet.range.all': 'Depuis le début',
    'business.wallet.range.start': 'Début',
    'business.wallet.range.now': 'Aujourd’hui',
    'business.wallet.range.from': 'Du',
    'business.wallet.range.to': 'Au',
    'business.wallet.range.apply': 'Appliquer',
    'business.wallet.range.clear': 'Depuis le début',
    'business.wallet.export.label': 'Télécharger le relevé',
    'business.wallet.export.pdf': 'Télécharger le PDF',
    'business.wallet.export.csv': 'Télécharger le CSV',
    'business.wallet.caption': 'Dépôts et remboursements sont réglés ici',
    'business.wallet.deposit.button': 'Déposer',
    'business.wallet.withdraw.button': 'Retirer',
    'business.wallet.processing': 'Traitement…',
    'business.wallet.history': 'Historique des transactions',
    'business.wallet.detail.when': 'Date et heure',
    'business.wallet.detail.reference': 'Référence',
    'business.wallet.detail.done': 'Terminé',

    'business.servicing.wallet.status.active': 'Actif',
    'business.servicing.wallet.status.not_open': 'Pas encore ouvert',
    'business.servicing.wallet.status.restricted': 'Restreint',
    'business.servicing.wallet.restricted':
        'Restreint depuis le {date}. Les dépôts et les remboursements restent possibles.',
    'business.servicing.wallet.pending': '{amount} en attente de confirmation',
    'business.servicing.wallet.to_repayments': 'Aller aux remboursements',
    'business.servicing.wallet.movement': 'Type de mouvement',
    'business.servicing.wallet.filter.all': 'Tout',
    'business.servicing.wallet.filter.external': 'Dépôts',
    'business.servicing.wallet.filter.internal': 'Remboursements',
    'business.servicing.wallet.entry.deposit': 'Dépôt · {counterparty}',
    'business.servicing.wallet.entry.repayment': 'Remboursement · {note}',
    'business.servicing.wallet.instalments': {
        one: 'Échéance {list}',
        other: 'Échéances {list}',
    },
    'business.servicing.wallet.empty': 'Rien pour le moment.',
    'business.servicing.wallet.older': 'Afficher plus',
    'business.servicing.wallet.receipt.label': 'Reçu de la transaction',
    'business.servicing.wallet.receipt.psp_fee': 'Frais du prestataire',
    'business.servicing.wallet.receipt.policy': 'Version de la politique',
    'auditor.nav.home': 'Accueil',
    'auditor.nav.jobs': 'Missions',
    'auditor.nav.portfolio': 'Portefeuille',
    'auditor.nav.profile': 'Profil',
    'auditor.nav.conflicts': 'Conflits',
    'auditor.nav.jobs_badge': '{count} offres ouvertes',
    'auditor.clock.label': 'Temps restant pour cette mission',
    'auditor.clock.time_left': 'Temps restant',
    'auditor.clock.overdue': 'En retard',
    'auditor.clock.overdue_label': 'Le délai de cette mission est dépassé',
    'auditor.time.minutes_ago': 'il y a {count} min',
    'auditor.time.hours_ago': 'il y a {count} h',
    'auditor.time.days_ago': 'il y a {count} j',
    'auditor.home.head_title': 'Accueil',
    'auditor.home.wallet_owed': 'Montant dû',
    'auditor.home.withdraw': 'Retirer',
    'auditor.home.statement': 'Relevé',
    'auditor.home.notifications': 'Notifications',
    'auditor.home.notifications_unread': 'Notifications, {count} non lues',
    'auditor.home.greeting.morning': 'Bonjour,',
    'auditor.home.greeting.afternoon': 'Bon après-midi,',
    'auditor.home.greeting.evening': 'Bonsoir,',
    'auditor.home.tile.yield': 'Honoraires · {month}',
    'auditor.home.tile.deals': 'Missions',
    'auditor.home.tile.licence': 'Licence',
    'auditor.rating.word': 'Note',
    'auditor.rating.label': 'Note du partenaire {score} sur 100',
    'auditor.availability.accepting': 'Audits acceptés',
    'auditor.availability.paused': 'En pause',
    'auditor.availability.home_sub': '{districts} · {max} missions max/semaine',
    'auditor.availability.home_paused':
        'Touchez pour accepter à nouveau les audits flash',
    'auditor.availability.toggle': 'Accepter des audits',
    'auditor.home.nearby_one': '1 audit dans vos districts',
    'auditor.home.nearby_other': '{count} audits dans vos districts',
    'auditor.home.nearby_sub':
        'À {districts} · le premier à accepter verrouille le dossier',
    'auditor.home.in_progress': 'En cours',
    'auditor.job.step_of': 'Étape {step} sur {steps}',
    'auditor.job.status.overdue': 'En retard',
    'auditor.job.status.awaiting_cosign': 'Fenêtre de contestation',
    'auditor.job.reassigned': 'Vous a été réattribué',
    'auditor.standing.title': 'Votre situation',
    'auditor.standing.on_time': 'Clôture à temps',
    'auditor.standing.avg_variance': 'Écart moyen',
    'auditor.standing.jobs_done': 'Missions faites',
    'auditor.standing.clock_expiries': 'Délais expirés',
    'auditor.activity.title': 'Activité récente',
    'auditor.activity.empty': "Rien ne s'est encore passé sur vos dossiers.",
    'auditor.activity.filed': 'Déposé · {business}',
    'auditor.activity.filed_sub': '{when} · écart de {variance} %',
    'auditor.activity.visit_sealed': 'Visite scellée · {business}',
    'auditor.activity.published': 'Rapport de {month} approuvé',
    'auditor.activity.repayment': 'Remboursement reçu',
    'auditor.activity.missed': 'Remboursement manqué · {business}',
    'auditor.activity.missed_sub': '{when} · votre part est suspendue',
    'auditor.activity.deferred': 'Paiement reporté · {business}',
    'auditor.activity.payout': 'Versement de la part de rendement',
    'auditor.sector.agriculture': 'Agriculture',
    'auditor.sector.logistics': 'Logistique',
    'auditor.sector.manufacturing': 'Industrie',
    'auditor.sector.retail': 'Commerce de détail',
    'auditor.sector.energy': 'Énergie',
    'auditor.sector.technology': 'Technologie',
    'auditor.sector.services': 'Services',
    'auditor.jobs.head_title': 'Missions',
    'auditor.jobs.title': "Missions d'audit",
    'auditor.jobs.lead':
        'Contrôles sur le terrain ouverts dans les districts que vous acceptez. Le premier à accepter verrouille le dossier. Chaque audit flash est dû {hours} heures après son envoi.',
    'auditor.jobs.assigned': 'En cours',
    'auditor.jobs.sector_unavailable': 'Secteur indisponible',
    'auditor.jobs.kind_monthly': 'Visite mensuelle',
    'auditor.jobs.kind_flash': 'Audit flash',
    'auditor.jobs.kind_statement_review': 'Revue des relevés',
    'auditor.jobs.statement_review_sub':
        'Vérifiez les relevés de l’entreprise par rapport à ses registres. Aucune visite sur place.',
    'auditor.jobs.show_more': 'Afficher plus',
    'auditor.jobs.conflicts_link': 'Vos conflits déclarés →',
    'auditor.jobs.page_empty':
        'Rien à afficher sur cette page. Des missions plus anciennes peuvent suivre.',
    'auditor.jobs.assigned_empty':
        "Aucune mission acceptée n'est en cours pour le moment.",
    'auditor.jobs.assigned_page_empty':
        'Rien ne vous est attribué sur cette page.',
    'auditor.jobs.requested': 'Demandé',
    'auditor.jobs.dscr': 'DSCR',
    'auditor.jobs.term': 'Durée',
    'auditor.jobs.term_months': '{months} mois',
    'auditor.jobs.view_file': 'Voir le dossier complet →',
    'auditor.jobs.decline': 'Refuser',
    'auditor.jobs.declare_conflict': 'Déclarer un conflit',
    'auditor.jobs.empty':
        "Aucune mission ouverte dans vos districts. Nous vous préviendrons dès qu'une entreprise de l'un d'eux aura besoin d'un contrôle sur le terrain.",
    'auditor.monthly.title': 'Rapports mensuels',
    'auditor.monthly.lead':
        "Vous ouvrez chaque mois le dossier d'audit des entreprises que vous suivez. Auditez sur place et scellez avant le 7 — l'entreprise dispose ensuite de 24 heures pour contester.",
    'auditor.monthly.to_open': 'Audits à ouvrir',
    'auditor.monthly.waiting': '{count} en attente',
    'auditor.monthly.not_opened': "{month} · dossier d'audit pas encore ouvert",
    'auditor.monthly.not_opened_undated': "Dossier d'audit pas encore ouvert",
    'auditor.desk_review.eyebrow': 'Revue documentaire · {month}',
    'auditor.desk_review.eyebrow_undated': 'Revue documentaire',
    'auditor.desk_review.status.disputed': 'En revue documentaire',
    'auditor.desk_review.status.escalated': 'Escaladé',
    'auditor.desk_review.note':
        "En lecture seule jusqu'à ce que l'administration Rozine traite le dossier. Le contact direct avec ce commerçant est désactivé.",
    'auditor.desk_review.proofs': 'Contre-preuves déposées',
    'auditor.desk_review.proofs_value': {
        one: '{count} pièce',
        other: '{count} pièces',
    },
    'auditor.desk_review.variance': 'Votre écart pondéré',
    'auditor.desk_review.view': 'Voir le rapport →',
    'auditor.monthly.open': "Ouvrir l'audit",
    'auditor.monthly.show_all': 'Afficher les {count} fenêtres ouvertes',
    'auditor.monthly.show_fewer': 'Afficher moins · {shown} sur {count}',
    'auditor.monthly.due_line': '{note} · Échéance {date}',
    'auditor.monthly.status.in_progress': 'En cours',
    'auditor.monthly.status.overdue': 'En retard',
    'auditor.monthly.status.changes_requested': 'Renvoyé',
    'auditor.monthly.status.awaiting_cosign': 'Fenêtre de contestation',
    'auditor.monthly.inflow': 'Entrées',
    'auditor.monthly.outflow': 'Sorties',
    'auditor.monthly.cover': 'Couverture',
    'auditor.monthly.review': 'Examiner et valider sur site →',
    'auditor.monthly.empty':
        "Aucun rapport mensuel n'attend votre audit pour le moment.",
    'auditor.sheet.close': 'Fermer',
    'auditor.sheet.cancel': 'Annuler',
    'auditor.decline.title': 'Refuser {business}',
    'auditor.decline.lead':
        "La mission retourne à l'affectation. Choisissez un motif ; il est enregistré avec votre refus.",
    'auditor.decline.placeholder':
        "Ce qui vous empêche d'accepter cette mission",
    'auditor.decline.submit': 'Refuser la mission',
    'auditor.conflict.sheet_title': 'Déclarer un intérêt dans {business}',
    'auditor.conflict.body':
        "Si vous avez un intérêt dans une entreprise que vous devez vérifier, dites-le. La déclaration est consignée, et un conflit bloquant arrête aussitôt votre travail sur le dossier pendant que les Opérations d'audit organisent la réattribution. On ne vous demande jamais d'évaluer un dossier que vous avez apporté — Rozine l'interdit.",
    'auditor.conflict.kind_label': "Quel type d'intérêt",
    'auditor.conflict.kind.financial_interest': 'Intérêt financier',
    'auditor.conflict.kind.role_tie':
        'Lien de propriétaire, dirigeant, salarié ou conseil',
    'auditor.conflict.kind.family_or_business':
        "Lien familial ou d'affaires proche",
    'auditor.conflict.kind.other': 'Autre',
    'auditor.conflict.note_label': 'Explication factuelle (obligatoire)',
    'auditor.conflict.note_placeholder':
        "La nature de l'intérêt et depuis quand",
    'auditor.conflict.submit': "Déclarer l'intérêt",
    'auditor.outcome.done': 'Terminé',
    'auditor.outcome.conflict.title': 'Intérêt déclaré',
    'auditor.outcome.conflict.recorded':
        "Votre déclaration concernant {business} est consignée. Elle n'arrête pas votre travail sur cette mission.",
    'auditor.outcome.declined.title': 'Mission refusée',
    'auditor.outcome.declined.body':
        "{business} est retourné à l'affectation et votre motif est consigné.",
    'auditor.outcome.sealed.title': 'Audit scellé et déposé',
    'auditor.outcome.sealed.flash':
        "Le rapport de terrain de {business} est scellé. {business} peut le contester jusqu'au {date} ; le moteur note l'entreprise à partir de vos constats.",
    'auditor.outcome.sealed.monthly':
        "Le rapport de {month} de {business} — ses relevés téléversés et vos constats factuels — est scellé. {business} peut le contester jusqu'au {date}.",
    'auditor.outcome.suggested.title': 'Modifications demandées',
    'auditor.outcome.suggested.body':
        "L'entreprise a reçu votre motif et votre explication, et peut soumettre à nouveau le dépôt pour votre audit.",
    'auditor.outcome.rejected.title': 'Dépôt rejeté',
    'auditor.outcome.rejected.body':
        "Cette version du dépôt ne peut pas être vérifiée et est close avec votre motif consigné. Ce n'est pas un jugement de crédit, et ses preuves et l'historique du rapport sont conservés.",
    'auditor.sheet.back': 'Retour',
    'auditor.file.head_title': '{business} · dossier',
    'auditor.file.label': "Dossier de l'entreprise {business}",
    'auditor.file.eyebrow_preview': 'Aperçu de la demande',
    'auditor.file.eyebrow_file': "Dossier de l'entreprise",
    'auditor.file.continue': "Poursuivre l'audit",
    'auditor.file.title': 'Examiner la demande',
    'auditor.file.lead':
        'Tout ce que {business} a soumis, contrôlé selon les seuils de Rozine. Votre contrôle sur site lève ce que le moteur ne peut pas confirmer à distance.',
    'auditor.file.lead_provisional':
        'La demande de {business} telle qu’elle se présente actuellement.',
    'auditor.file.lead_no_prescreen':
        'Aucune présélection automatique n’est enregistrée.',
    'auditor.file.lead_field_check':
        'Votre contrôle sur site confirme ce qui ne peut pas être vérifié à distance.',
    'auditor.file.reassigned_title': 'Ce dossier vous a été réattribué',
    'auditor.file.reassigned_body':
        "Le délai initial s'applique toujours — la réattribution ne relance pas le délai. Les preuves déjà au dossier restent consignées.",
    'auditor.file.raise': 'La levée',
    'auditor.file.term_months': '{months} mois',
    'auditor.file.return': 'Rendement total',
    'auditor.file.return_value': '{pct} % au total',
    'auditor.file.use_of_funds': 'Utilisation des fonds',
    'auditor.file.documents': 'Documents soumis',
    'auditor.file.no_documents':
        "Aucun document soumis n'est encore enregistré pour ce dossier.",
    'auditor.file.doc_status.parsed': '✓ OCR',
    'auditor.file.doc_status.present': '✓ Présent',
    'auditor.file.prescreen': 'Présélection automatique',
    'auditor.file.no_prescreen':
        "Aucun résultat de présélection automatique n'a encore été publié pour ce dossier.",
    'auditor.file.check.met': 'Atteint',
    'auditor.file.check.flag': 'Signalé',
    'auditor.file.document.pdf': 'Relevé (PDF)',
    'auditor.file.document.csv': 'Relevé (CSV)',
    'auditor.file.document.received': 'Reçu le {date}',
    'auditor.file.document.received_records': {
        one: 'Reçu le {date} · {count} enregistrement',
        other: 'Reçu le {date} · {count} enregistrements',
    },
    'auditor.file.title_flash': "Visiter l'entreprise",
    'auditor.file.no_raise':
        "L'entreprise n'a pas encore soumis sa levée. Vous pouvez quand même la visiter et confirmer l'entreprise, son stock et ses registres.",
    'auditor.file.viewer.open': 'Ouvrir {name}',
    'auditor.file.viewer.view': 'Voir',
    'auditor.file.viewer.download': 'Télécharger',
    'auditor.file.viewer.close': 'Fermer',
    'auditor.file.viewer.loading': 'Ouverture du document…',
    'auditor.file.viewer.failed':
        "Ce document n'a pas pu s'ouvrir. Essayez Télécharger.",
    'auditor.visit.steps': 'Avancement de la visite',
    'auditor.visit.step.accepted': 'Acceptée',
    'auditor.visit.step.checked_in': 'Arrivée',
    'auditor.visit.step.fieldwork': 'Terrain',
    'auditor.visit.step.findings': 'Constats',
    'auditor.visit.step.sealed': 'Scellée',
    'auditor.visit.primary.check_in': 'Enregistrer mon arrivée',
    'auditor.visit.primary.fieldwork': 'Terminer le terrain',
    'auditor.visit.primary.findings': 'Enregistrer les constats',
    'auditor.visit.primary.seal': 'Sceller la visite',
    'auditor.visit.primary.no_access': "Signaler l'accès impossible",
    'auditor.visit.locating': 'Recherche de votre position…',
    'auditor.visit.primary.working': 'En cours…',
    'auditor.visit.no_access.open': "Impossible d'accéder à l'entreprise ?",
    'auditor.visit.no_access.cancel': "Annuler, j'ai pu entrer",
    'auditor.visit.no_access.title': "Accès impossible à l'entreprise",
    'auditor.visit.no_access.lead':
        "Dites ce qui s'est passé. Votre position en direct est consignée. La visite est scellée comme signal d'alerte : l'équipe Rozine et les investisseurs de l'entreprise sont prévenus.",
    'auditor.visit.no_access.closed': 'Les locaux étaient fermés',
    'auditor.visit.no_access.refused': "On m'a refusé l'entrée",
    'auditor.visit.no_access.not_found':
        "L'entreprise n'est pas à cette adresse",
    'auditor.visit.no_access.note': "Ce qui s'est passé (obligatoire)",
    'auditor.sites.title': 'Sites de l’entreprise sur la carte',
    'auditor.sites.desk_note':
        'Il s’agit d’une revue sur pièces. N’épinglez un site que si vous vous y rendez : l’épingle utilise la position du téléphone.',
    'auditor.sites.intro':
        'Épinglez chaque site sur place. L’épingle utilise le GPS en direct de ce téléphone et ne peut plus être déplacée ; les investisseurs ne voient que ce que l’entreprise choisit.',
    'auditor.sites.none':
        'Aucun site n’est encore épinglé. Épinglez le site lors de cette visite.',
    'auditor.sites.accuracy': 'GPS à {metres} m',
    'auditor.sites.sells_direct.yes': 'Vend directement aux particuliers ici',
    'auditor.sites.sells_direct.no':
        'Ne vend pas directement aux particuliers ici',
    'auditor.sites.move': 'Le site a déménagé : épingler le nouveau lieu',
    'auditor.sites.close': 'Le site a fermé',
    'auditor.sites.pin_first': 'Épingler ce site',
    'auditor.sites.pin_another': 'Épingler un autre site',
    'auditor.sites.form.new': 'Épinglez le site où vous vous trouvez',
    'auditor.sites.form.moved':
        '{site} a déménagé. Épinglez le nouveau lieu où vous vous trouvez.',
    'auditor.sites.form.label': 'Nom du site',
    'auditor.sites.form.street': 'Adresse',
    'auditor.sites.form.district': 'District',
    'auditor.sites.form.choose': 'Choisissez le district',
    'auditor.sites.form.sells_direct':
        'L’entreprise vend-elle directement aux particuliers ici ?',
    'auditor.sites.form.yes': 'Oui',
    'auditor.sites.form.no': 'Non',
    'auditor.sites.form.sells_direct_hint':
        'Oui pour les boutiques, restaurants, salons, cliniques et pharmacies. Non pour les ventes surtout à d’autres entreprises ou uniquement en ligne. Seul un site « Oui » peut offrir un avantage investisseur.',
    'auditor.sites.form.locating': 'Lecture de votre position…',
    'auditor.sites.form.submit': 'Épingler à ma position',
    'auditor.sites.form.cancel': 'Annuler',
    'auditor.sites.form.privacy':
        'L’épingle sert uniquement à afficher un repère exact, à vérifier les scans d’avantages au comptoir et aux alertes de proximité.',
    'auditor.sites.refused':
        'Nous n’avons pas pu enregistrer l’épingle. Actualisez la page et réessayez.',
    'auditor.sites.position.unsupported':
        'Ce navigateur ne peut pas lire votre position. Ouvrez la mission dans le navigateur de votre téléphone.',
    'auditor.sites.position.denied':
        'La localisation est bloquée. Autorisez-la pour Rozine dans les réglages du téléphone, puis réessayez.',
    'auditor.sites.position.unavailable':
        'Votre position n’a pas pu être lue. Sortez, patientez un instant et réessayez.',
    'business.map.title': 'Votre entreprise sur la carte des investisseurs',
    'business.map.intro':
        'Votre partenaire d’audit épingle chacun de vos sites lors d’une visite. Vous choisissez ce que voient les investisseurs et pouvez le changer à tout moment.',
    'business.map.no_sites':
        'Aucun site n’est encore épinglé. Votre partenaire d’audit l’épinglera à la prochaine visite.',
    'business.map.question': 'Ce que voient les investisseurs sur la carte',
    'business.map.choice.exact': 'Repère exact',
    'business.map.choice.exact.hint':
        'Un repère sur chaque site. Les investisseurs qui détiennent vos billets de trésorerie peuvent obtenir l’itinéraire et des alertes de proximité.',
    'business.map.choice.district': 'District seulement',
    'business.map.choice.district.hint':
        'Un cercle sur votre district avec votre nom. Vos sites ne sont jamais montrés.',
    'business.map.choice.hidden': 'Masqué',
    'business.map.choice.hidden.hint':
        'Votre entreprise n’apparaît pas sur la carte.',
    'business.map.save': 'Enregistrer le réglage de carte',
    'business.map.saving': 'Enregistrement…',
    'business.map.saved': 'Réglage de carte enregistré.',
    'business.map.privacy':
        'Quel que soit votre choix, Rozine conserve l’emplacement vérifié pour contrôler les avantages au comptoir. Il n’est jamais montré sauf si vous choisissez Repère exact.',
    'business.publish.map_required':
        'Choisissez ce que voient les investisseurs sur la carte ci-dessus avant de publier votre première levée.',
    'auditor.visit.site.title': 'Où aller',
    'auditor.visit.site.map': 'Ouvrir dans Maps',
    'auditor.visit.site.call': 'Appeler {phone}',
    'auditor.visit.site.partial':
        'Seul le district de cette entreprise est enregistré. Avant de partir, demandez-lui son adresse exacte ou écrivez à Rozine à',
    'auditor.visit.site.unannounced':
        "Les audits éclair sont inopinés. N'appelez que si vous ne trouvez pas les locaux.",
    'auditor.visit.photos.title': 'Photos',
    'auditor.visit.photos.lead':
        "Prenez-les avec l'appareil photo de l'app sur place. Chaque photo est consignée avec votre position en direct. L'import depuis la galerie est bloqué.",
    'auditor.visit.photos.required': '(obligatoire)',
    'auditor.visit.photos.alt': 'Photo {label} prise à {time}',
    'auditor.visit.photo.premises': 'Locaux',
    'auditor.visit.photo.stock': 'Stock',
    'auditor.visit.photo.records': 'Registres',
    'auditor.visit.photo.other': 'Autre',
    'auditor.visit.camera.title': 'Photo : {label}',
    'auditor.visit.camera.close': 'Fermer',
    'auditor.visit.camera.rule':
        'Seules les photos prises en direct avec cet appareil sont acceptées.',
    'auditor.visit.camera.take': 'Prendre la photo',
    'auditor.visit.camera.saving': 'Enregistrement…',
    'auditor.visit.camera.starting': "Démarrage de l'appareil photo…",
    'auditor.visit.camera.denied':
        "L'accès à l'appareil photo est bloqué. Autorisez-le pour Rozine dans les réglages du navigateur, puis réessayez.",
    'auditor.visit.camera.unsupported':
        "Cet appareil ou navigateur ne peut pas ouvrir l'appareil photo. Utilisez un téléphone avec un navigateur récent.",
    'auditor.visit.stock.title': 'Inventaire du stock',
    'auditor.visit.stock.lead':
        "Comptez le stock sur place et évaluez-le en RWF. Saisissez la valeur déclarée par l'entreprise.",
    'auditor.visit.stock.counted': 'Valeur comptée (RWF)',
    'auditor.visit.stock.declared': 'Valeur déclarée (RWF)',
    'auditor.visit.stock.no_difference': 'Aucun écart',
    'auditor.visit.stock.difference': 'Écart : {amount} RWF',
    'auditor.visit.stock.explain': "Expliquez l'écart (obligatoire)",
    'auditor.visit.ledgers.title': 'Registres et relevés',
    'auditor.visit.ledgers.lead':
        'Rapprochez les registres papier et reçus des relevés soumis (procédures convenues ISRS 4400).',
    'auditor.visit.ledgers.reconciled': 'Ils concordent avec les relevés',
    'auditor.visit.ledgers.exceptions': "J'ai relevé des écarts",
    'auditor.visit.ledgers.describe': 'Décrivez les écarts (obligatoire)',
    'auditor.visit.saved.saving': 'Enregistrement…',
    'auditor.visit.saved.saved': 'Enregistré',
    'auditor.visit.saved.failed': 'Non enregistré. Vérifiez votre connexion.',
    'auditor.visit.findings.title': 'Constats',
    'auditor.visit.findings.lead':
        'Choisissez le résultat de votre visite et résumez ce que vous avez constaté.',
    'auditor.visit.findings.pass_hint':
        "L'entreprise, son stock et ses registres sont conformes aux déclarations.",
    'auditor.visit.findings.concern_hint':
        'Réelle, avec des écarts que les investisseurs doivent connaître.',
    'auditor.visit.findings.fail_hint':
        "Non conforme aux déclarations. L'équipe Rozine et les investisseurs sont alertés.",
    'auditor.visit.findings.summary':
        'Résumé (obligatoire pour une réserve ou un échec)',
    'auditor.visit.outcome.pass': 'Conforme',
    'auditor.visit.outcome.concern': 'Réserve',
    'auditor.visit.outcome.fail': 'Échec',
    'auditor.visit.outcome.no_access': 'Accès impossible',
    'auditor.visit.seal.title': 'Sceller la visite',
    'auditor.visit.seal.serious':
        "Un échec est un signal d'alerte : l'équipe Rozine est alertée et les investisseurs de l'entreprise reçoivent un avis.",
    'auditor.visit.seal.confirm':
        "J'ai visité les locaux en personne et ce dossier est exact et complet. Une fois scellé, il ne peut plus être modifié.",
    'auditor.visit.recap.review_title': 'Vérifiez tout avant de sceller',
    'auditor.visit.recap.review_lead':
        'Voici le dossier complet de votre visite. Une fois scellé, il ne peut plus être modifié.',
    'auditor.visit.business_file': 'Dossier et historique de l’entreprise',
    'auditor.visit.recap.site': '{label} : {street}, {district}',
    'auditor.visit.recap.title': 'Ce que vous avez relevé',
    'auditor.visit.recap.stock':
        'Compté {counted} RWF · déclaré {declared} RWF',
    'auditor.visit.sealed.title': 'Visite scellée',
    'auditor.visit.sealed.at': 'Scellée à {time}',
    'auditor.visit.sealed.done':
        "L'équipe Rozine a votre dossier. Rien d'autre n'est requis de votre part pour cette mission.",
    'auditor.visit.sealed.red_flag':
        "Enregistré comme signal d'alerte. L'équipe Rozine a été alertée et pourra vous contacter.",
    'auditor.visit.sealed.digest': 'Sceau {digest}',
    'auditor.visit.checked_in':
        'Arrivée à {time} (position à {accuracy} m près)',
    'auditor.visit.location.denied':
        "L'accès à la position est bloqué. Autorisez-le pour Rozine dans les réglages du navigateur, puis réessayez.",
    'auditor.visit.location.unsupported':
        'Cet appareil ne peut pas partager sa position. Utilisez un téléphone avec la localisation activée.',
    'auditor.visit.location.unavailable':
        "Votre position est introuvable. Approchez-vous d'une fenêtre ou sortez, puis réessayez.",
    'auditor.visit.error.conflict':
        'Cette visite a changé sur un autre appareil. Rechargez la page pour voir la dernière version.',
    'auditor.visit.error.generic':
        "Cela n'a pas abouti. Vérifiez votre connexion et réessayez.",
    'auditor.visit.next.accepted_title':
        'Prochaine étape : rendez-vous sur place et enregistrez votre arrivée',
    'auditor.visit.next.accepted_body':
        "Visitez sans prévenir dans les 24 heures suivant l'acceptation. Enregistrez votre arrivée sur place ; votre position doit être proche de l'adresse de l'entreprise.",
    'auditor.file.brief.flash.reason':
        "Avant que cette entreprise puisse lever des fonds, un Audit Partner la visite sans prévenir et confirme sur place qu'elle est réelle : les locaux, le stock et les registres. Rozine a déjà vérifié les relevés à distance. Suivez les étapes ci-dessous ; chacune s'enregistre au fur et à mesure.",
    'auditor.file.brief.flash.step_1':
        "Enregistrez votre arrivée dans les locaux de l'entreprise ; votre position en direct est consignée avec l'audit.",
    'auditor.file.brief.flash.step_2':
        "Prenez les photos requises avec l'appareil photo de l'application, sur place dans l'entreprise. Les imports depuis la galerie sont bloqués.",
    'auditor.file.brief.flash.step_3':
        'Comptez le stock sur place et notez sa valeur. Tout écart avec le chiffre déclaré doit être expliqué avant de pouvoir sceller.',
    'auditor.file.brief.flash.step_4':
        'Rapprochez les registres papier et les reçus des relevés vérifiés, selon les procédures convenues de la norme ISRS 4400.',
    'auditor.file.brief.monthly.reason':
        'Chaque mois tant qu’un billet de trésorerie est en cours, un Audit Partner contrôle sur place les registres de l’entreprise. Dans l’application actuelle, scellez le rapport du mois audité au plus tard à la fin du 7 du mois suivant (heure de Kigali). L’entreprise dispose ensuite de 24 heures pour approuver ou contester.',
    'auditor.file.brief.monthly.step_1':
        "Examinez les relevés du mois téléversés par l'entreprise.",
    'auditor.file.brief.monthly.step_2':
        'Comptez la trésorerie et les unités de stock sur place. Tout écart doit être expliqué avant de pouvoir sceller.',
    'auditor.file.brief.monthly.step_3':
        "Prenez les photos requises avec l'appareil photo de l'application, sur place dans l'entreprise.",
    'auditor.file.brief.monthly.step_4':
        'Scellez avant l’échéance du rapport : la fin du 7 du mois suivant (heure de Kigali) dans l’application actuelle.',
    'auditor.file.why_review': 'Pourquoi cette revue des relevés est requise',
    'auditor.file.mandate_review': 'Ce que vous devez vérifier',
    'auditor.file.brief.statement_review.reason':
        'Avant que cette entreprise puisse lever des fonds, un Audit Partner compare ses relevés bancaires et Mobile Money aux chiffres mensuels qu’elle a enregistrés. C’est une revue factuelle des documents, faite à partir des relevés au dossier. Il n’y a ni visite sur site, ni comptage de stock, ni photos.',
    'auditor.file.brief.statement_review.step_1':
        'Ouvrez chaque relevé et notez où vous l’avez vérifié.',
    'auditor.file.brief.statement_review.step_2':
        'Comparez les chiffres mensuels et les soldes d’ouverture et de clôture de chaque compte avec les relevés.',
    'auditor.file.brief.statement_review.step_3':
        'Enregistrez chaque dette trouvée, avec ce qui a été payé chaque mois et son échéancier à venir.',
    'auditor.file.brief.statement_review.step_4':
        'Enregistrez le retrait habituel du propriétaire et vos constats, puis vérifiez les relevés.',
    'auditor.file.why': 'Pourquoi un audit sur site est requis',
    'auditor.file.mandate': 'Ce que vous devez lever sur site',
    'auditor.file.history': 'Historique du dossier',
    'auditor.file.first_visit': 'Première visite',
    'auditor.file.first_visit_body':
        "Aucun audit antérieur n'est au dossier de cette entreprise.",
    'auditor.file.last_audit': 'Dernier audit le {date} · {kind} · {by}',
    'auditor.file.kind.flash': 'Audit flash',
    'auditor.file.kind.monthly': 'Rapport mensuel',
    'auditor.file.flags': 'Signalements au dossier',
    'auditor.file.no_flags': 'Aucun signalement au dossier.',
    'auditor.audit.head_title': '{business} · audit',
    'auditor.audit.label': 'Audit de {business}',
    'auditor.audit.eyebrow_flash': 'Audit flash sur site',
    'auditor.audit.eyebrow_monthly': 'Rapport mensuel · audit',
    'auditor.audit.steps': "Étapes de l'audit",
    'auditor.audit.step.review': 'Examen',
    'auditor.audit.step.check_in': 'Arrivée',
    'auditor.audit.step.photos': 'Photos',
    'auditor.audit.step.ledger': 'Registre',
    'auditor.audit.step.seal': 'Sceau',
    'auditor.audit.step.statements': 'Relevés',
    'auditor.audit.step.count': 'Comptage',
    'auditor.audit.step.cash_sales': 'Ventes en espèces',
    'auditor.audit.step.costs': 'Charges',
    'auditor.audit.step.history': 'Historique',
    'auditor.audit.step.premises': 'Locaux',
    'auditor.audit.step.people': 'Personnes',
    'auditor.audit.step.registration': 'Immatriculation',
    'auditor.audit.step.trading': 'Début d’activité',
    'auditor.audit.step.available': 'Fonds disponibles',
    'auditor.audit.step.reason': 'Motif',
    'auditor.audit.step.drawings': 'Prélèvements',
    'auditor.audit.step.loans': 'Autres prêts',
    'auditor.audit.step.differences': 'Écarts',
    'auditor.audit.step.staff': 'Personnel',
    'auditor.audit.step.expiries': 'Échéances',
    'auditor.audit.step.loan_use': 'Fonds du prêt',
    'auditor.audit.step.changes': 'Changements',
    'auditor.audit.continue': 'Continuer',
    'auditor.audit.to_seal': 'Examiner et sceller',
    'auditor.audit.start_count': 'Commencer le comptage',
    'auditor.audit.to_photos': 'Continuer vers les photos',
    'auditor.audit.explain_differences': 'Expliquer l’écart',
    'auditor.audit.back': 'Retour',
    'auditor.audit.back_to_jobs': 'Retour aux missions',
    'auditor.audit.offline':
        "Vous êtes hors ligne. Rien n'est perdu : votre saisie reste sur cette page et l'application de capture garde vos preuves chiffrées et les synchronise à la reconnexion.",
    'auditor.audit.variance': 'Écart',
    'auditor.audit.within_tolerance': 'Dans la tolérance',
    'auditor.audit.outside_tolerance': "L'écart dépasse la tolérance",
    'auditor.capture.title': "Capturé dans l'application de capture Rozine",
    'auditor.capture.body':
        "Les photos et votre arrivée sur site sont prises dans l'application de capture, jamais sur le web. L'heure, la position et le contrôle de l'appareil de chaque élément s'affichent tels que le serveur les enregistre.",
    'auditor.capture.open': "Ouvrir l'application de capture",
    'auditor.capture.status.not_started':
        "L'application de capture n'a pas encore été ouverte pour cette mission",
    'auditor.capture.status.capturing':
        'Capture en cours sur votre téléphone · {received} sur {expected} reçus',
    'auditor.capture.status.syncing':
        'Synchronisation · {received} sur {expected} reçus',
    'auditor.capture.status.complete': 'Les {expected} éléments sont reçus',
    'auditor.capture.attention.no_signal':
        "Pas de réseau — l'application garde tout chiffré et synchronise à la reconnexion",
    'auditor.capture.attention.storage_full':
        "Le stockage de votre téléphone est plein — libérez de l'espace pour continuer la capture",
    'auditor.capture.attention.upload_failed':
        "Échec de l'envoi — ouvrez l'application de capture pour réessayer",
    'auditor.capture.last_sync': 'Dernière synchro {when}',
    'auditor.checkin.title': 'Signaler votre arrivée sur site',
    'auditor.checkin.lead':
        "Confirmez que vous êtes physiquement à l'entreprise. Votre position est enregistrée avec l'audit.",
    'auditor.checkin.waiting': 'En attente de votre arrivée',
    'auditor.checkin.position': '{position} · ±{accuracy} m',
    'auditor.checkin.done': 'Arrivée enregistrée · {time}',
    'auditor.checkin.open': "Signaler l'arrivée avec l'application",
    'auditor.checkin.review_title': 'Cette arrivée sera examinée',
    'auditor.checkin.review_body':
        "La position n'était pas assez précise pour être confirmée. Continuez ; les opérations d'audit l'examinent.",
    'auditor.photos.title': 'Photos du site géolocalisées',
    'auditor.photos.lead':
        "Prises en direct dans l'application — l'import depuis la galerie est désactivé pour éviter la fraude. {captured} sur {required} requises prises.",
    'auditor.photos.extras': {
        one: 'Plus {count} photo supplémentaire.',
        other: 'Plus {count} photos supplémentaires.',
    },
    'auditor.photos.grid': 'Photos du site',
    'auditor.photos.pending': 'Pas encore prise',
    'auditor.photos.captured': 'Prise',
    'auditor.photos.untitled': 'Sans titre',
    'auditor.photos.add': 'Ajouter une photo',
    'auditor.photos.titles': 'Titrez vos photos supplémentaires',
    'auditor.photos.extra': 'Supplément {n}',
    'auditor.photos.left': '{count} restants',
    'auditor.photos.placeholder':
        "Ce qu'elle montre — ex. chambre froide n° 2 pleine",
    'auditor.ledger.title': 'Inventaire et registres',
    'auditor.ledger.lead':
        'Saisissez la valeur du stock que vous avez comptée. Nous la comparons au chiffre déclaré — un écart supérieur à {tolerance} est signalé.',
    'auditor.ledger.reported': 'Stock déclaré',
    'auditor.ledger.observed': 'Constaté sur site · valeur du stock (RWF)',
    'auditor.ledger.observed_placeholder': 'ex. 42 000 000',
    'auditor.ledger.attachments': 'Pièces des registres',
    'auditor.ledger.none': 'Aucune pièce',
    'auditor.ledger.accepted': '{parsed} sur {count} acceptées',
    'auditor.ledger.rules':
        'Téléversez le registre original en PDF ou CSV (10 Mo au plus). Un registre scanné peut être un PDF ; un scan sans texte est signalé pour une vérification manuelle de la source.',
    'auditor.ledger.doc.scanning': 'Vérification … {detail}',
    'auditor.ledger.doc.scanning_hint':
        'La lecture d’un grand livre prend en général environ une minute. Cette page se met à jour toute seule.',
    'auditor.ledger.doc.parsed': 'Acceptée · {detail}',
    'auditor.ledger.doc.failed': 'Refusée · {detail}',
    'auditor.ledger.reading': 'Lecture du document',
    'auditor.ledger.rescan': 'Numériser à nouveau ce document',
    'auditor.ledger.file_input': 'Fichier du registre',
    'auditor.ledger.attach': 'Joindre le registre (PDF ou CSV)',
    'auditor.ledger.attach_another': 'Ajouter un autre registre',
    'auditor.ledger.reconciles':
        'Les registres papier et les reçus concordent avec les relevés numériques.',
    'auditor.ledger.reconciles_blocked':
        "Joignez d'abord au moins un registre accepté.",
    'auditor.statements.title': 'Lire le mois',
    'auditor.statements.lead':
        'Ce que les relevés bancaires, MoMo et TPE au dossier indiquent pour la période. Rien à remplir ici.',
    'auditor.statements.unavailable':
        'Les relevés de cette période ne sont pas encore au dossier',
    'auditor.statements.parsed': 'Extrait des relevés bancaires et MoMo',
    'auditor.statements.inflow': 'Entrées brutes',
    'auditor.statements.outflow': 'Sorties brutes',
    'auditor.statements.net': 'Trésorerie nette',
    'auditor.statements.cover': 'Couverture de liquidité',
    'auditor.statements.view': 'Voir',
    'auditor.count.title': 'Comptage et trésorerie',
    'auditor.count.lead':
        "Cochez les preuves réellement vues, puis saisissez ce que vous avez constaté. Nous comparons chaque chiffre aux relevés au dossier — aucun chiffre ici ne vient de l'entreprise.",
    'auditor.count.financial': 'Preuves financières',
    'auditor.count.vault': 'Coffre de preuves',
    'auditor.count.cash': 'Constaté sur site · espèces (RWF)',
    'auditor.count.cash_hint':
        'Les relevés indiquent {amount} · tolérance {tolerance}',
    'auditor.count.cash_no_statement':
        'Aucun solde de relevé au dossier pour cette période.',
    'auditor.count.period': 'Période du relevé',
    'auditor.count.account': 'Compte / réf. MoMo',
    'auditor.count.inventory': "Preuves d'inventaire",
    'auditor.count.stock': 'Constaté sur site · stock (unités)',
    'auditor.count.units': 'unités',
    'auditor.count.stock_hint': 'Stock déclaré : {units} unités',
    'auditor.count.stock_no_baseline':
        'Aucune base de stock déclarée pour cette période.',
    'auditor.count.stock_tolerance': 'Tolérance de stock : {units} unités',
    'auditor.count.operational': 'Statut opérationnel',
    'auditor.count.status.active': 'Actif',
    'auditor.count.status.suspended': 'Suspendu',
    'auditor.count.status.restricted': 'Restreint',
    'auditor.seal.title': 'Valider et sceller',
    'auditor.seal.lead':
        "Vos constats sont attribués à votre licence ICPAR et publiés aux porteurs à la fin du délai de contestation de 24 heures de l'entreprise.",
    'auditor.seal.note': "Note d'évaluation",
    'auditor.seal.note_optional': 'Facultatif',
    'auditor.seal.note_required': 'Obligatoire',
    'auditor.seal.note_done': 'Obligatoire · fait',
    'auditor.seal.note_placeholder': 'Dites ce que vous avez vu et pourquoi',
    'auditor.seal.note_count': '{count} / {max}',
    'auditor.seal.preview': 'Aperçu des constats',
    'auditor.seal.suggest': 'Demander des modifications',
    'auditor.seal.suggest_lead':
        "Le dépôt de {business} retourne à l'entreprise pour correction et nouvelle soumission. Choisissez le motif et exposez les faits.",
    'auditor.seal.suggest_placeholder':
        "ex. la fiche de comptage de septembre n'est pas signée",
    'auditor.seal.suggest_submit': 'Demander des modifications',
    'auditor.seal.reject': 'Rejeter le dépôt',
    'auditor.seal.reject_lead':
        "Cette version du dépôt de {business} ne peut pas être vérifiée. Choisissez le motif et exposez les faits — cela concerne le dépôt, pas le crédit de l'entreprise, et ses preuves et son historique sont conservés.",
    'auditor.seal.reject_placeholder':
        "Ce que vous avez contrôlé et ce qui n'a pas pu être vérifié",
    'auditor.seal.reject_submit': 'Rejeter le dépôt',
    'auditor.seal.findings_eyebrow': 'Constats factuels · {version}',
    'auditor.seal.digest': 'Empreinte en attente',
    'auditor.seal.digest_note':
        "Finalisée lors de l'apposition de votre sceau ICPAR. Le PDF signé est compilé par Rozine et publié aux porteurs après l'accord de l'entreprise.",
    'auditor.seal.apply': 'Se réauthentifier pour sceller',
    'auditor.seal.submit': 'Apposer le sceau de licence ICPAR',
    'auditor.sealed.title': 'Scellé et déposé',
    'auditor.sealed.body':
        "Le rapport est scellé et ne peut plus être modifié. {party} peut le contester jusqu'au {date} ; il est ensuite publié aux détenteurs.",
    'auditor.sealed.timeline': 'Avancement du dépôt',
    'auditor.sealed.stage.sealed': 'Scellé par vous',
    'auditor.sealed.stage.cosigned': "Cosignature de l'entreprise",
    'auditor.sealed.stage.published': 'Publié aux porteurs',
    'auditor.sealed.cosign.pending': 'En attente',
    'auditor.sealed.cosign.signed': 'Signé',
    'auditor.sealed.cosign.declined': 'Contesté',
    'auditor.sealed.cosign.overdue': 'En retard',
    'auditor.sealed.seal': 'Empreinte du sceau',
    'auditor.sealed.licence':
        "Scellé sous la licence {licence}. L'original reste consigné ; toute correction est un avenant lié.",
    'auditor.sealed.amend': 'Créer un avenant lié',
    'auditor.portfolio.head_title': 'Portefeuille',
    'auditor.portfolio.title': 'Portefeuille',
    'auditor.portfolio.lead':
        "Vous gagnez de deux façons : la vérification et le suivi des dossiers que vous notez, et la commission d'origination sur les opérations que vous apportez.",
    'auditor.portfolio.cpa_card': 'Votre carte CPA',
    'auditor.portfolio.cpa_card_sub': 'La preuve que vous êtes des nôtres',
    'auditor.portfolio.sourced.title': 'Opérations que vous avez apportées',
    'auditor.portfolio.sourced.tag': 'Origination',
    'auditor.portfolio.sourced.empty':
        "Les opérations que vous apportez rapportent une commission d'origination sur les remboursements. Un autre CPA les vérifie, donc votre commission ne dépend jamais de la note que vous auriez donnée.",
    'auditor.portfolio.earnings.title': 'Vérification gagnée · ce mois-ci',
    'auditor.portfolio.earnings.managed': 'Opérations gérées',
    'auditor.portfolio.earnings.next_payout': 'Prochain versement',
    'auditor.portfolio.yield.title': 'Part du rendement',
    'auditor.portfolio.yield.empty':
        'Les versements de part du rendement apparaissent ici une fois payés.',
    'auditor.portfolio.managed.title': 'Opérations gérées',
    'auditor.portfolio.managed.groups': 'Groupes de dossiers gérés',
    'auditor.portfolio.managed.group.active': 'Portefeuille actif',
    'auditor.portfolio.managed.group.raising': 'En levée',
    'auditor.portfolio.managed.filter': 'Statut de la levée',
    'auditor.portfolio.managed.chip.all': 'Tous',
    'auditor.portfolio.managed.chip.live': 'En cours',
    'auditor.portfolio.managed.chip.failed': 'Échouée',
    'auditor.portfolio.managed.raising_empty':
        'Aucune levée des entreprises que vous avez auditées dans cette vue.',
    'auditor.portfolio.managed.raised': 'Levé',
    'auditor.portfolio.managed.target': 'Objectif',
    'auditor.portfolio.managed.investors': 'Investisseurs',
    'auditor.portfolio.managed.count': '{count} au total',
    'auditor.portfolio.managed.sub': '{district} · crédité le {date}',
    'auditor.portfolio.managed.funded': 'Financé',
    'auditor.portfolio.managed.raise': 'Levée',
    'auditor.portfolio.managed.fee': 'Frais de plateforme',
    'auditor.portfolio.managed.share': 'Vos 40 %',
    'auditor.portfolio.managed.empty':
        "Aucune opération gérée pour l'instant. Réussissez un audit flash pour devenir gestionnaire de compte d'une entreprise.",
    'auditor.calendar.title': "Calendrier d'audit",
    'auditor.calendar.lead':
        'Chaque vérification mensuelle que vous devez, et quand.',
    'auditor.calendar.previous': 'Mois précédent',
    'auditor.calendar.next': 'Mois suivant',
    'auditor.calendar.legend.soon': 'Dans les 5 jours',
    'auditor.calendar.legend.scheduled': 'Prévue',
    'auditor.calendar.legend.passed': 'Passée',
    'auditor.calendar.day_due_one': '1 vérification à rendre',
    'auditor.calendar.day_due_other': '{count} vérifications à rendre',
    'auditor.calendar.close': 'Fermer',
    'auditor.calendar.soon_one': '1 vérification à rendre dans les 5 jours',
    'auditor.calendar.soon_other':
        '{count} vérifications à rendre dans les 5 jours',
    'auditor.calendar.soon_body_one':
        "Déposez-la avant l'échéance : {business}, le {date}.",
    'auditor.calendar.soon_body_other':
        'Déposez chacune avant son échéance. La première : {business}, le {date}.',
    'auditor.calendar.clear': 'Rien à rendre dans les cinq prochains jours',
    'auditor.calendar.clear_next':
        'Vous êtes à jour. Le prochain dépôt est {business} le {date}.',
    'auditor.calendar.clear_none':
        "Vous êtes à jour. Aucun prochain dépôt n'est encore prévu.",
    'auditor.calendar.due_in': 'À rendre en {month}',
    'auditor.calendar.count_one': '1 opération',
    'auditor.calendar.count_other': '{count} opérations',
    'auditor.calendar.empty': 'Rien à rendre ce mois-ci.',
    'auditor.calendar.partial': "Une partie de vos missions n'apparaît pas ici",
    'auditor.calendar.partial_body':
        'Ce calendrier ne montre que vos missions les plus récentes. Ouvrez Missions pour voir chaque vérification à rendre.',
    'auditor.calendar.partial_empty':
        'Rien à rendre ce mois-ci parmi vos missions les plus récentes.',
    'auditor.calendar.reports_partial':
        'Seuls vos derniers rapports déposés apparaissent ici ; un mois peut donc en omettre certains.',
    'auditor.calendar.open_jobs': 'Ouvrir Missions',
    'auditor.calendar.share': 'Votre part',
    'auditor.calendar.on_time_by': 'Échéance',
    'auditor.calendar.due_today': "À rendre aujourd'hui",
    'auditor.calendar.in_days_one': 'Dans 1 jour',
    'auditor.calendar.in_days_other': 'Dans {count} jours',
    'auditor.calendar.overdue_one': 'En retard de 1 jour',
    'auditor.calendar.overdue_other': 'En retard de {count} jours',
    'auditor.calendar.monthly': 'Vérification mensuelle',
    'auditor.calendar.filed_on': '{title} · déposé le {date}',
    'auditor.conflict.title': 'Déclarer un intérêt',
    'auditor.conflict.none_assigned':
        'Aucun dossier ne vous est attribué pour vérification en ce moment.',
    'auditor.conflict.options_one': 'Déclarer sur votre dossier attribué',
    'auditor.conflict.options_other':
        "Déclarer sur l'un de vos {count} dossiers attribués",
    'auditor.conflict.on_record': 'Consigné',
    'auditor.conflict.business_on_record': 'Entreprise enregistrée',
    'auditor.conflict.assignment_ref': 'Réf. {reference}',
    'auditor.conflicts.head_title': 'Vos conflits',
    'auditor.conflicts.title': 'Vos conflits déclarés',
    'auditor.conflicts.lead':
        "Chaque conflit que vous avez déclaré, tel qu'il a été enregistré. Chacun a arrêté votre travail sur la mission concernée, et seul votre reçu demeure.",
    'auditor.conflicts.empty': "Vous n'avez déclaré aucun conflit.",
    'auditor.conflicts.page_empty':
        'Rien à afficher sur cette page. Des déclarations plus anciennes peuvent suivre.',
    'auditor.reports.status.awaiting_cosign': 'Fenêtre de contestation',
    'auditor.reports.status.published': 'Publié',
    'auditor.reports.status.late': 'En retard',
    'auditor.reports.status.rejected': 'Rejeté',
    'auditor.reports.flash': 'Audit flash',
    'auditor.reports.monthly': 'Rapport de {month}',
    'auditor.reports.late_by': '{title} · déposé avec {days} jours de retard',
    'auditor.reports.locked': 'L’accès au rapport est suspendu.',
    'auditor.reports.review_terms': 'Consultez les conditions de la mission.',
    'auditor.reports.district': 'District',
    'auditor.reports.amend': 'Créer un avenant lié →',
    'auditor.profile.head_title': 'Profil',
    'auditor.profile.title': 'Profil',
    'auditor.profile.menu': 'Sections du profil',
    'auditor.profile.section.accreditation': 'Accréditation',
    'auditor.profile.section.availability': 'Disponibilité et couverture',
    'auditor.profile.section.earnings': 'Revenus',
    'auditor.profile.section.contact': 'Informations personnelles',
    'auditor.profile.section.payout': 'Compte bancaire de versement',
    'auditor.profile.section.telemetry': "Télémétrie de l'auditeur",
    'auditor.profile.section.security': 'Sécurité et appareils',
    'auditor.profile.section.learn': 'Académie des auditeurs',
    'auditor.profile.section.legal': 'Conditions et mentions légales',
    'auditor.profile.section.independence': 'Indépendance',
    'auditor.independence.section': 'Indépendance',
    'auditor.independence.section_sub':
        'Votre déclaration d’indépendance pour chaque entreprise auditée. Mettez-la à jour à tout moment ; chaque version est conservée.',
    'auditor.independence.empty':
        'Vous déclarez votre indépendance en acceptant votre première mission dans une entreprise. Vos déclarations s’affichent ici.',
    'auditor.independence.title': 'Indépendance vis-à-vis de {business}',
    'auditor.independence.lead':
        'Avant votre première mission auprès d’une entreprise, déclarez tout lien avec elle. Cela prend une minute.',
    'auditor.independence.confirm_title_lead':
        'Vous avez déjà déclaré votre indépendance ici.',
    'auditor.independence.confirm_lead':
        'Votre déclaration du {date} indique que vous n’avez aucun lien avec cette entreprise.',
    'auditor.independence.unchanged': 'Rien n’a changé depuis',
    'auditor.independence.something_changed': 'Quelque chose a changé',
    'auditor.independence.accept': 'Accepter la mission',
    'auditor.independence.changed':
        'Cette entreprise a changé de dirigeants ou de propriétaires depuis votre dernière déclaration : déclarez de nouveau.',
    'auditor.independence.conflict_note':
        'Un « oui » signifie que vous ne pouvez pas auditer cette entreprise. Déclarez le conflit et la mission passe au partenaire suivant. Votre déclaration est conservée à votre dossier.',
    'auditor.independence.note': 'Un ajout (facultatif)',
    'auditor.independence.note_placeholder':
        'ex. J’ai audité l’un de ses fournisseurs en 2025.',
    'auditor.independence.cancel': 'Annuler',
    'auditor.independence.declare_conflict': 'Déclarer le conflit',
    'auditor.independence.question.financial_interest':
        'Vous ou votre famille détenez-vous un intérêt financier dans cette entreprise ?',
    'auditor.independence.question.role_tie':
        'Avez-vous exercé une fonction dans cette entreprise au cours des 24 derniers mois ?',
    'auditor.independence.question.family_or_business':
        'Avez-vous des liens familiaux ou d’affaires avec ses propriétaires ou dirigeants ?',
    'auditor.independence.question.other': 'Un autre conflit d’intérêts ?',
    'auditor.independence.yes': 'Oui',
    'auditor.independence.no': 'Non',
    'auditor.independence.update_title':
        'Mettre à jour votre déclaration pour {business}',
    'auditor.independence.update_lead':
        'Vos réponses sont enregistrées comme une nouvelle version. En cas de conflit, les audits de cette entreprise ne vous seront plus proposés.',
    'auditor.independence.save_failed': 'Enregistrement impossible. Réessayez.',
    'auditor.independence.save': 'Enregistrer la déclaration',
    'auditor.independence.blocked': 'La conformité vous a exclu ici',
    'auditor.independence.conflict': 'Conflit déclaré',
    'auditor.independence.clear': 'Aucun conflit',
    'auditor.independence.stale':
        'Propriétaires modifiés : déclarez de nouveau',
    'auditor.independence.update': 'Mettre à jour',
    'auditor.profile.contact.title': 'Informations personnelles',
    'auditor.profile.contact.phone': 'Téléphone',
    'auditor.profile.contact.email': 'E-mail',
    'auditor.profile.contact.address': 'Adresse',
    'auditor.profile.contact.district': "District d'activité",
    'auditor.profile.contact.not_provided': 'Non renseigné',
    'auditor.profile.telemetry.title': "Télémétrie de l'auditeur",
    'auditor.profile.telemetry.clock_expiries': 'Délais expirés',
    'auditor.profile.telemetry.clock_expiries_sub':
        'Audits acceptés arrivés à 0:00',
    'auditor.profile.telemetry.variance': 'Précision des écarts',
    'auditor.profile.telemetry.variance_sub':
        "Écart moyen avec l'analyse interne",
    'auditor.profile.telemetry.on_time': 'Clôture dans les délais',
    'auditor.profile.telemetry.jobs_done': {
        one: '{count} mission terminée',
        other: '{count} missions terminées',
    },
    'auditor.profile.telemetry.strikes': 'Avertissements qualité',
    'auditor.profile.telemetry.strikes_sub': 'Litiges retenus contre vous',
    'auditor.profile.telemetry.defended': 'Litiges défendus',
    'auditor.profile.telemetry.defended_sub':
        'La revue a confirmé votre travail',
    'auditor.profile.telemetry.first_note':
        'Défauts au premier billet de trésorerie',
    'auditor.profile.telemetry.first_note_sub':
        'Opérations en défaut dès le premier billet de trésorerie',
    'auditor.profile.telemetry.note':
        "Rozine suit la performance des partenaires pour protéger le capital des investisseurs. Une mesure affiche un tiret tant qu'elle n'est pas mesurée.",
    'auditor.profile.security.title': 'Sécurité et appareils',
    'auditor.profile.security.two_factor': 'Authentification à deux facteurs',
    'auditor.profile.security.two_factor_on':
        "Activée · code d'une application d'authentification à la connexion",
    'auditor.profile.security.two_factor_off':
        "Désactivée · ajoutez un code d'application d'authentification à la connexion",
    'auditor.profile.security.password': 'Changer le mot de passe',
    'auditor.profile.legal.title': 'Conditions et mentions légales',
    'auditor.profile.legal.engagement': "Conditions d'engagement",
    'auditor.profile.legal.platform': 'Conditions et politiques de Rozine',
    'auditor.profile.legal.current':
        'Acceptées · le contrat-cadre et les procédures convenues',
    'auditor.profile.legal.required': 'Votre acceptation est requise',
    'auditor.profile.legal.unavailable': 'Lecture impossible pour le moment',
    'auditor.profile.earnings.title': 'Revenus',
    'auditor.profile.earnings.lead':
        'Tout ce que vous avez gagné ce mois-ci, ligne par ligne, et comment chaque montant a été calculé.',
    'auditor.profile.earnings.this_month': 'Gagné en {month}',
    'auditor.profile.earnings.total': 'Gagné au total',
    'auditor.profile.earnings.sources': 'Provenance',
    'auditor.profile.earnings.platform_fee': 'Part des frais de plateforme',
    'auditor.profile.earnings.platform_fee_rule':
        'Votre part des frais de plateforme éventuels est créditée au versement de la levée que vous avez auditée.',
    'auditor.profile.earnings.earnings_fee': 'Part des frais sur les gains',
    'auditor.profile.earnings.earnings_fee_rule':
        '25 % des frais sur les gains à chaque versement mensuel aux investisseurs. Commence au premier versement.',
    'auditor.profile.earnings.lines': 'Toutes les lignes du mois',
    'auditor.profile.earnings.line_count': {
        one: '{count} ligne',
        other: '{count} lignes',
    },
    'auditor.profile.earnings.empty':
        "Rien de gagné ce mois-ci. Une ligne apparaît dès qu'une levée que vous avez auditée est décaissée.",
    'auditor.profile.earnings.basis':
        'Levée {raise} · frais de plateforme {fee} · votre part {amount}',
    'auditor.profile.pending.payout_title': 'Aucun compte de versement',
    'auditor.profile.pending.payout_body':
        'Le compte bancaire sur lequel vos revenus sont versés apparaîtra ici.',
    'auditor.profile.pending.legal_title': "Bientôt dans l'application",
    'auditor.profile.pending.legal_body':
        "Vos conditions d'engagement pourront être consultées ici.",
    'auditor.profile.on_time': 'À temps',
    'auditor.profile.jobs': 'Missions',
    'auditor.profile.since': 'Depuis',
    'auditor.accreditation.title': 'Accréditation',
    'auditor.accreditation.licence_line':
        'Licence {licence} · expire le {date}',
    'auditor.accreditation.badge.active': '✓ Active',
    'auditor.accreditation.badge.expired': 'Expirée',
    'auditor.accreditation.badge.suspended': 'Suspendue',
    'auditor.accreditation.badge.pending': 'Renouvellement en cours',
    'auditor.accreditation.standing': 'Jours de validité restants',
    'auditor.accreditation.days_left':
        "{count} jours avant l'échéance du renouvellement",
    'auditor.accreditation.expired_ago': 'Expirée depuis {count} jours',
    'auditor.accreditation.pending_title': "Renouvellement en cours d'examen",
    'auditor.accreditation.pending_line':
        "{id} · licence {licence} jusqu'au {date}, soumise le {submitted}. L'équipe Rozine la vérifie auprès du registre ICPAR.",
    'auditor.accreditation.withdraw': 'Retirer',
    'auditor.accreditation.rejected_title': 'Renouvellement refusé',
    'auditor.accreditation.rejected_line':
        '{id} a été refusée — {reason}. Corrigez les informations et soumettez à nouveau.',
    'auditor.accreditation.renew': "Renouveler l'accréditation",
    'auditor.accreditation.licence_label': 'Numéro de licence',
    'auditor.accreditation.licence_placeholder': 'ICPAR/CPA/0000',
    'auditor.accreditation.expiry_label': "Nouvelle date d'expiration",
    'auditor.accreditation.certificate_label': 'Certificat de licence',
    'auditor.accreditation.certificate_drop': 'Déposez le certificat ICPAR',
    'auditor.accreditation.submit': 'Soumettre pour examen',
    'auditor.availability.title': 'Disponibilité et couverture',
    'auditor.availability.accepting_sub':
        "Vous figurez dans le vivier d'affectation et pouvez recevoir des audits flash.",
    'auditor.availability.paused_sub':
        "Aucune nouvelle mission n'est proposée. Les missions acceptées gardent leur délai.",

    'business.rating.page_title': 'Santé financière',
    'business.rating.page_subtitle':
        'Votre note, votre capacité et vos chiffres vérifiés.',
    'business.rating.title': 'Note interne Rozine',
    'business.rating.out_of': 'sur 5',
    'business.rating.explainer':
        'Chaque rapport mensuel audité la met à jour. Une meilleure note débloque plus de capacité et de meilleurs taux pour votre prochaine levée. C’est la note interne propre à Rozine, et non une notation de crédit d’une agence de notation agréée.',
    'business.rating.drift': "Noté {audited} à l'audit — désormais {now}",
    'business.rating.refused':
        'Le moteur de notation ne peut pas encore noter cette entreprise',
    'business.rating.factors': 'Détail de la note',
    'business.rating.factor.financial_health': 'Santé financière',
    'business.rating.factor.repayment_history': 'Historique de remboursement',
    'business.rating.factor.statement_consistency': 'Cohérence des relevés',
    'business.rating.factor.track_record': 'Historique vérifié',
    'business.rating.sizing.title': 'Comment votre capacité est calculée',
    'business.rating.sizing.cash': 'Trésorerie conservée par mois',
    'business.rating.sizing.cash_note':
        'Après les prélèvements du propriétaire et les dettes que vous payez déjà',
    'business.rating.sizing.cover': 'Couverture exigée',
    'business.rating.sizing.cover_note':
        'Chaque mensualité doit être couverte {cover} fois par cette trésorerie',
    'business.rating.sizing.cover_value': '{cover}×',
    'business.rating.sizing.term': 'Durée et taux retenus',
    'business.rating.sizing.priced_on':
        'Selon votre dernière offre, calculée le {date}. Une nouvelle levée est calculée aux taux en vigueur lors de votre demande.',
    'business.rating.sizing.term_value': '{months} mois · {rate} % forfaitaire',
    'business.rating.sizing.explainer':
        'Votre capacité est ce que la trésorerie conservée chaque mois peut rembourser avec cette marge de sécurité, plafonnée par la plus basse des trois limites ci-dessus. Personne chez Rozine ne fixe ce montant à la main. La marge disponible est cette capacité moins les levées signées depuis ce calcul ; chaque nouvelle demande est recalculée sur des relevés récents.',
    'business.rating.limits': 'Trois limites · la plus basse s’applique',
    'business.rating.limit.cash_flow': 'Ce que votre trésorerie supporte',
    'business.rating.limit.cash_flow_detail':
        'Remboursé avec une couverture de {cover}× sur {months} mois',
    'business.rating.limit.cash_flow_lift':
        'Conservez plus de trésorerie chaque mois, ou choisissez une durée plus longue',
    'business.rating.limit.exposure': 'Limite d’exposition',
    'business.rating.limit.exposure_detail':
        '{limit} (35 % du chiffre d’affaires annuel) moins {committed} déjà dus',
    'business.rating.limit.exposure_detail_other':
        '{limit} (35 % du chiffre d’affaires annuel) moins {committed} déjà dus, dont {other} d’autres prêts sur vos relevés vérifiés',
    'business.rating.limit.exposure_lift':
        'Augmentez votre chiffre d’affaires, ou remboursez ce que vous devez',
    'business.rating.limit.repeat_growth':
        'Croissance sur votre dernier billet de trésorerie',
    'business.rating.limit.repeat_growth_detail':
        '1,5 × le billet de trésorerie de {last} remboursé en dernier en totalité',
    'business.rating.limit.repeat_growth_lift':
        'Remboursez cette levée en totalité pour faire grandir la suivante',
    'business.rating.limit.policy_max': 'Plafond réglementaire',
    'business.rating.limit.policy_max_detail':
        'Plafond absolu pour toute levée',
    'business.rating.limit.policy_max_lift': 'Aucun — ce plafond est absolu',
    'business.rating.limit.yours': 'C’est votre limite',
    'business.rating.approved': 'Capacité approuvée',
    'business.rating.bound': 'Ce qui vous limite : {limit}',
    'business.rating.lift': "Pour l'augmenter — {how}",
    'business.rating.headroom': 'Marge disponible',
    'business.rating.headroom_note':
        'Vous pouvez encore lever ce montant maintenant.',
    'business.rating.headroom_note_none':
        'Aucune nouvelle levée n’est encore possible : le montant restant est inférieur à la levée minimale.',
    'business.rating.headroom_note_waiting':
        'Le maximum de votre prochaine levée, dès qu’elle sera possible. Votre page d’accueil indique quand.',
    'business.rating.raise': 'Lever',
    'business.rating.financials': 'Chiffres vérifiés',
    'business.rating.sources': 'Banque · MoMo',
    'business.rating.financial.revenue': 'CA mensuel moyen',
    'business.rating.financial.ebitda': 'Trésorerie nette / mois',
    'business.rating.financial.margin': 'Marge nette',
    'business.rating.financial.outstanding': 'Encours',

    'business.repayments.title': 'Remboursements',
    'business.repayments.notes.label': 'Vos titres en remboursement',
    'business.repayments.progress': 'Avancement des remboursements',
    'business.repayments.payments': '{made} / {total} paiements',
    'business.repayments.remaining': 'Restant',
    'business.repayments.total': 'Total',
    'business.repayments.schedule': 'Échéancier',
    'business.repayments.late.title': 'En cas de retard de paiement',
    'business.repayments.issued.lede': "{title} · tel qu'émis",
    'business.repayments.issued.principal': 'Capital',
    'business.repayments.issued.return': 'Rendement',
    'business.repayments.issued.total': 'Total à rembourser',
    'business.visit_ready.title': 'Préparez la visite de ce mois',
    'business.visit_ready.lede':
        'Votre prochain remboursement est dû le {due}. Votre expert-comptable passe entre le {from} et le {by} et vous demandera les éléments ci-dessous. Cochez chacun quand il est prêt.',
    'business.visit_ready.progress': '{done} sur {total} prêts',
    'business.visit_ready.shows': 'Doit montrer : {text}',
    'business.visit_ready.where': 'Où l’obtenir : {text}',
    'business.visit_ready.failed':
        'Nous n’avons pas pu enregistrer cette coche. Vérifiez votre connexion et réessayez.',
    'business.visit_ready.footer':
        'L’expert-comptable les consulte pendant la visite ; les investisseurs ne voient que le rapport scellé. Les 10 transactions à vérifier s’affichent ici 3 jours avant la visite. Le téléversement anticipé est facultatif.',
    'business.visit_ready.item.bank_statements.title':
        'Relevés bancaires et mobile money',
    'business.visit_ready.item.bank_statements.shows':
        'les entrées et sorties de chaque compte le mois dernier',
    'business.visit_ready.item.bank_statements.where':
        'votre banque ou votre application mobile money (relevé mensuel)',
    'business.visit_ready.item.cash_and_stock.title':
        'Espèces et stock prêts à compter',
    'business.visit_ready.item.cash_and_stock.shows':
        'les espèces en caisse et le stock sur place le jour même',
    'business.visit_ready.item.cash_and_stock.where':
        'votre caisse, coffre et réserve',
    'business.visit_ready.item.sales_records.title':
        'Registre des ventes en espèces non déposées',
    'business.visit_ready.item.sales_records.shows':
        'les ventes en espèces gardées ou dépensées avant la banque',
    'business.visit_ready.item.sales_records.where':
        'votre livre des ventes ou carnet de reçus',
    'business.visit_ready.item.cost_receipts.title':
        'Reçus et factures des charges',
    'business.visit_ready.item.cost_receipts.shows':
        'vos dépenses en stock, personnel, locaux, transport, impôts et autres',
    'business.visit_ready.item.cost_receipts.where':
        'vos fournisseurs, votre bailleur et les reçus RRA',
    'business.visit_ready.item.owner_payments.title':
        'Registre des sommes versées aux propriétaires',
    'business.visit_ready.item.owner_payments.shows':
        'ce que les propriétaires ont retiré le mois dernier',
    'business.visit_ready.item.owner_payments.where':
        'votre livre de caisse ou relevé bancaire',
    'business.visit_ready.item.loan_papers.title': 'Documents des autres prêts',
    'business.visit_ready.item.loan_papers.shows':
        'chaque autre prêteur, le restant dû et la mensualité',
    'business.visit_ready.item.loan_papers.where':
        'vos contrats de prêt ou relevés du prêteur',
    'business.visit_ready.item.rssb_total.title': 'Page récapitulative RSSB',
    'business.visit_ready.item.rssb_total.shows':
        'le nombre d’employés déclarés, noms masqués',
    'business.visit_ready.item.rssb_total.where':
        'votre déclaration RSSB (page récapitulative seulement)',
    'business.visit_ready.item.tax_clearance.title':
        'Attestation de régularité fiscale',
    'business.visit_ready.item.tax_clearance.shows': 'sa date d’expiration',
    'business.visit_ready.item.tax_clearance.where':
        'la RRA, ou votre copie de l’attestation',
    'business.visit_ready.item.rssb_clearance.title':
        'Attestation de régularité RSSB',
    'business.visit_ready.item.rssb_clearance.shows': 'sa date d’expiration',
    'business.visit_ready.item.rssb_clearance.where':
        'la RSSB, ou votre copie de l’attestation',
    'business.visit_ready.item.loan_use_proof.title':
        'Preuve de l’utilisation du prêt',
    'business.visit_ready.item.loan_use_proof.shows':
        'ce que l’argent de Rozine a payé',
    'business.visit_ready.item.loan_use_proof.where':
        'les factures ou reçus de vos achats',
    'business.visit_ready.item.change_papers.title':
        'Documents de tout changement',
    'business.visit_ready.item.change_papers.shows':
        'toute nouvelle dette, tout changement de dirigeant ou d’actionnaire, ou tout litige depuis la dernière visite',
    'business.visit_ready.item.change_papers.where':
        'contrats, procès-verbaux ou pièces judiciaires',
    'business.visit_ready.item.premises_access.title': 'Accès pour les photos',
    'business.visit_ready.item.premises_access.shows':
        'les locaux et le stock, pour les photos prises dans l’application',
    'business.visit_ready.item.premises_access.where':
        'une personne sur place pour ouvrir le jour même',
    'business.repayments.issued.split':
        'Capital {principal} · rendement {return}',
    'business.repayments.issued.note':
        "Chaque échéance correspond au capital plus le rendement, due à la date indiquée. Les paiements, frais de retard et reçus apparaîtront ici dès l'ouverture des remboursements.",
    'business.repayments.none.title': 'Rien à rembourser pour le moment',
    'business.repayments.none.body':
        "Les remboursements commencent une fois qu'une levée est financée et que les fonds vous sont versés. Son échéancier, les montants dus et chaque paiement apparaîtront ici.",
    'business.servicing.repay.state.current': 'À jour',
    'business.servicing.repay.state.due_today': "Dû aujourd'hui",
    'business.servicing.repay.state.overdue': 'En retard',
    'business.servicing.repay.state.repaid': 'Remboursé',
    'business.servicing.repay.state.defaulted': 'En défaut',
    'business.servicing.repay.instalments_left': {
        one: '{count} échéance restante',
        other: '{count} échéances restantes',
    },
    'business.servicing.repay.repaid':
        'Ce billet de trésorerie est entièrement remboursé. Merci.',
    'business.servicing.repay.due_title': 'À payer maintenant',
    'business.servicing.repay.due_today': "Dû aujourd'hui",
    'business.servicing.repay.dpd': {
        one: '{count} jour de retard',
        other: '{count} jours de retard',
    },
    'business.servicing.repay.next_title': 'Prochaine échéance · n° {index}',
    'business.servicing.repay.due_on': 'Échéance le {date}',
    'business.servicing.repay.next_late_fee':
        "Si le montant n'est toujours pas payé le {date}, des frais de retard d'environ {amount} s'ajoutent. Il s'agit d'une projection.",
    'business.servicing.repay.autocollect':
        'Nous le prélèverons sur votre portefeuille Rozine le {date}.',
    'business.servicing.repay.autocollect_off':
        'Le prélèvement automatique sur votre portefeuille est désactivé.',
    'business.servicing.repay.restriction.ARREARS':
        "En arriéré depuis le {date}. Vos billets de trésorerie ne peuvent pas être échangés tant qu'il n'est pas payé.",
    'business.servicing.repay.restriction.RESTRICTION_ACTIVE':
        'Restreint depuis le {date}. Vous pouvez toujours rembourser.',
    'business.servicing.repay.part.principal': 'Capital',
    'business.servicing.repay.part.return': 'Rendement',
    'business.servicing.repay.part.late_fees': 'Frais de retard',
    'business.servicing.repay.part.rozine_fee': 'Frais Rozine',
    'business.servicing.repay.part.total': 'Total',
    'business.servicing.repay.pay_title': 'Payer depuis votre portefeuille',
    'business.servicing.repay.option.due_now': 'Le montant dû maintenant',
    'business.servicing.repay.option.next_instalment':
        'Prochaine échéance en avance',
    'business.servicing.repay.option_note.due_now':
        "Règle l'échéance {list}, avec les éventuels frais de retard.",
    'business.servicing.repay.option_note.next_instalment':
        "Règle l'échéance {list} en avance, au montant prévu. Aucune remise pour un paiement anticipé.",
    'business.servicing.repay.wallet_has':
        'Votre portefeuille dispose de {amount}.',
    'business.servicing.repay.confirm_title': 'Confirmer ce paiement',
    'business.servicing.repay.confirm_body.due_now':
        "{amount} quitte votre portefeuille pour l'échéance {list}, avec les éventuels frais de retard. Le montant va à vos investisseurs et ne peut pas être annulé.",
    'business.servicing.repay.confirm_body.next_instalment':
        "{amount} quitte votre portefeuille pour régler l'échéance {list} en avance. Aucune remise pour un paiement anticipé, et ce paiement ne peut pas être annulé.",
    'business.servicing.repay.confirm_cancel': 'Annuler',
    'business.servicing.repay.confirm_cta': 'Confirmer {amount}',
    'business.servicing.repay.pay_cta': 'Payer {amount}',
    'business.servicing.repay.short':
        'Votre portefeuille ne suffit pas pour ce paiement.',
    'business.servicing.repay.top_up': 'Alimenter votre portefeuille',
    'business.servicing.repay.receipt_title': 'Paiement enregistré',
    'business.servicing.repay.allocating':
        'En cours de répartition entre vos investisseurs',
    'business.servicing.repay.allocated': {
        one: 'Réparti entre {count} investisseur',
        other: 'Réparti entre {count} investisseurs',
    },
    'business.servicing.repay.unapplied':
        "{amount} n'était pas nécessaire et reste dans votre portefeuille.",
    'business.servicing.repay.receipt_done': 'Terminé',
    'business.servicing.repay.recent': 'Remboursements récents',
    'business.servicing.repay.row.due': 'n° {index} · échéance le {date}',
    'business.servicing.repay.row.paid_due':
        'n° {index} · échéance le {due} · payé le {date}',
    'business.servicing.repay.early': 'En avance',
    'business.servicing.repay.status.paid': 'Payé',
    'business.servicing.repay.status.processing': 'En traitement',
    'business.servicing.repay.status.due': 'Dû',
    'business.servicing.repay.status.partially_paid': 'Payé en partie',
    'business.servicing.repay.status.overdue': 'En retard',
    'business.servicing.repay.status.upcoming': 'À venir',
    'business.servicing.repay.late_lines': 'Frais de retard sur cette échéance',
    'business.servicing.repay.late_line': '{step} · {date} · {status}',
    'business.servicing.repay.step.due_date': 'Échéance manquée',
    'business.servicing.repay.step.day_7': 'Impayé au 7e jour',
    'business.servicing.repay.step.day_30': 'Impayé au 30e jour',
    'business.servicing.repay.fee_status.projected': 'projeté',
    'business.servicing.repay.fee_status.assessed': 'appliqué',
    'business.servicing.repay.fee_status.partially_collected': 'payé en partie',
    'business.servicing.repay.fee_status.collected': 'payé',
    'business.servicing.repay.fee_status.waived': 'annulé',
    'business.servicing.repay.step_rate': '+{percent} %',
    'business.servicing.repay.ladder_unavailable':
        "La politique de frais de retard n'est pas disponible pour le moment ; aucun frais n'est affiché.",
    'business.servicing.repay.ladder_version':
        'Politique de frais de retard {version}.',
    'business.audit_prep.title': 'Préparez votre audit',
    'business.monthly_figures.title': 'Chiffres du mois',
    'business.monthly_figures.intro':
        'Envoyez ce qui est entré et sorti en {month}. Votre partenaire d’audit vérifie ces chiffres lors de la visite, avant le {date}.',
    'business.monthly_figures.step': 'Étape {current} sur {total}',
    'business.monthly_figures.money_in.title': 'Entrées de {month}',
    'business.monthly_figures.money_in.body':
        'Tout l’argent reçu par l’entreprise pendant le mois, sur chaque compte et en espèces, en francs rwandais.',
    'business.monthly_figures.money_in.label': 'Entrées',
    'business.monthly_figures.costs.title': 'Dépenses de {month}',
    'business.monthly_figures.costs.body':
        'Ce que l’entreprise a dépensé pendant le mois, dans chacune des six catégories. Saisissez 0 s’il n’y en a pas eu.',
    'business.monthly_figures.costs.stock': 'Stock et matières',
    'business.monthly_figures.costs.staff': 'Salaires',
    'business.monthly_figures.costs.premises': 'Loyer et charges',
    'business.monthly_figures.costs.transport': 'Transport',
    'business.monthly_figures.costs.taxes': 'Impôts et frais',
    'business.monthly_figures.costs.other': 'Autres dépenses',
    'business.monthly_figures.costs.total': 'Total des dépenses',
    'business.monthly_figures.costs.total_line':
        'Total des dépenses : {amount}',
    'business.monthly_figures.paid.title': 'Versé aux propriétaires en {month}',
    'business.monthly_figures.paid.body':
        'L’argent que les propriétaires ont retiré de l’entreprise pour eux-mêmes. Saisissez 0 s’il n’y en a pas eu.',
    'business.monthly_figures.paid.label': 'Versé aux propriétaires',
    'business.monthly_figures.forecast.title': 'Prévision pour {forecast}',
    'business.monthly_figures.forecast.basis':
        'Prérempli avec votre moyenne vérifiée des trois derniers mois : {amount}.',
    'business.monthly_figures.forecast.no_basis':
        'Saisissez les entrées que vous attendez. Il n’y a pas encore de moyenne vérifiée.',
    'business.monthly_figures.forecast.label': 'Entrées attendues en {month}',
    'business.monthly_figures.forecast.order': 'Commande signée',
    'business.monthly_figures.forecast.order_hint':
        'Cette prévision s’écarte de plus de 25 % de votre moyenne vérifiée. Indiquez la commande signée qui la justifie, par exemple « Commande 114 de Simba Supermarket ». Votre partenaire d’audit la voit lors de la visite.',
    'business.monthly_figures.changes.title': 'Changements en {month}',
    'business.monthly_figures.changes.owners':
        'Les propriétaires ou les administrateurs ont changé',
    'business.monthly_figures.changes.premises':
        'Déménagement, ou ouverture ou fermeture d’un site',
    'business.monthly_figures.changes.borrowing': 'Nouveau prêt ou crédit',
    'business.monthly_figures.changes.customers':
        'Perte d’un client ou d’un fournisseur principal',
    'business.monthly_figures.changes.yes': 'Oui',
    'business.monthly_figures.changes.no': 'Non',
    'business.monthly_figures.summary.title': 'Vérifier et envoyer',
    'business.monthly_figures.summary.line':
        '{month} : entrées {money_in}, dépenses {costs}, versé aux propriétaires {paid}. Prévision pour {forecast_month} : {forecast}.',
    'business.monthly_figures.summary.final':
        'Une fois envoyés, ces chiffres sont définitifs pour le mois.',
    'business.monthly_figures.sent.title': 'Chiffres de {month}',
    'business.monthly_figures.sent.body':
        'Envoyés le {date}. Votre partenaire d’audit les vérifie lors de la visite.',
    'business.monthly_figures.back': 'Retour',
    'business.monthly_figures.next': 'Suivant',
    'business.monthly_figures.send': 'Envoyer les chiffres',
    'business.monthly_figures.sending': 'Envoi…',
    'business.audit_prep.figures.title': 'Envoyez vos chiffres du mois',
    'business.audit_prep.figures.body':
        'Six écrans courts, environ 3 minutes. Votre partenaire d’audit les vérifie lors de la visite.',
    'business.audit_prep.window_open': "Fenêtre d'audit ouverte",
    'business.audit_prep.next': 'Prochain audit',
    'business.audit_prep.first': 'Votre premier audit',
    'business.audit_prep.month': 'Audit de {month}',
    'business.audit_prep.day_left': 'Jour restant',
    'business.audit_prep.days_left': 'Jours restants',
    'business.audit_prep.intro':
        'Notification reçue : veuillez préparer tous vos relevés bancaires, historiques Mobile Money et carnets de reçus papier pour la prochaine visite de votre expert-comptable.',
    'business.audit_prep.reassigned':
        'Votre dossier est passé de {from} à {to}, avec tout votre historique.',
    'business.audit_prep.ready': 'Préparez ceci',
    'business.audit_prep.item.statements.title':
        'Relevés bancaires et historiques Mobile Money',
    'business.audit_prep.item.statements.body':
        "Le mois complet, jusqu'au dernier jour, prêt à être examiné sur place par votre expert-comptable.",
    'business.audit_prep.item.stock.title': 'Stock compté et registres à jour',
    'business.audit_prep.item.stock.body':
        "Votre auditeur fait un comptage physique. Un registre pas à jour apparaît comme un écart et réduit votre capacité d'emprunt.",
    'business.audit_prep.item.access.title':
        'Accès à chaque entrepôt, magasin et caisse',
    'business.audit_prep.item.access.body':
        'Tout ce qui est fermé ou inaccessible le jour J est compté comme manquant.',
    'business.audit_prep.item.papers.title':
        'Tickets de caisse et transactions rapprochés',
    'business.audit_prep.item.papers.body':
        "Assurez-vous que tous les tickets de caisse papier et toutes les transactions numériques sont rapprochés pour l'examen sur place de l'expert-comptable.",
    'business.audit_prep.item.person.title': 'Une personne habilitée sur place',
    'business.audit_prep.item.person.body':
        'Il faut une personne qui peut ouvrir les portes et répondre des chiffres — pas seulement le personnel de service.',
    'business.audit_prep.how': "Déroulement de l'audit",
    'business.audit_prep.flow.closes.title': 'Clôture du mois',
    'business.audit_prep.flow.closes.body':
        "Votre expert-comptable ouvre le dossier d'audit de la période. Rien n'est requis de votre part pour le lancer.",
    'business.audit_prep.flow.visit.title': 'Visite sur site',
    'business.audit_prep.flow.visit.body':
        "L'expert-comptable qui vous est attribué se rendra dans vos locaux pour examiner vos documents, rapprocher vos flux de trésorerie et établir le rapport d'audit mensuel.",
    'business.audit_prep.flow.sealed.title': 'Scellé',
    'business.audit_prep.flow.sealed.body':
        'Les constats factuels et les écarts sont scellés sous sa licence ICPAR.',
    'business.audit_prep.flow.cosign.title': 'Vous examinez',
    'business.audit_prep.flow.cosign.body':
        'Vous lisez les constats et, si quelque chose est inexact, vous contestez avec des contre-preuves avant le {date}.',
    'business.audit_prep.closing':
        "Vous ne déposez jamais vous-même le rapport mensuel. Votre expert-comptable passe, examine vos registres sur place et scelle le rapport — votre rôle est d'être prêt, puis d'examiner ses constats et de les contester en cas d'erreur.",

    'investor.investing_for': 'Vous investissez pour {name}',
    'investor.nav.deals': 'Offres',
    'investor.nav.portfolio': 'Portefeuille',
    'investor.nav.profile': 'Profil',
    'investor.market.order_detail.title': "Détail de l'ordre",
    'investor.market.order_detail.status': 'Statut',
    'investor.market.order_detail.status_open': 'Ouvert',
    'investor.market.order_detail.status_withdrawn': 'Retirée',
    'investor.market.order_detail.status_cancelled': 'Annulée par Rozine',
    'investor.market.order_detail.status_expired': 'Expirée',
    'investor.market.order_detail.listed': 'Parts proposées',
    'investor.market.order_detail.ended': 'Terminée',
    'investor.market.order_detail.reason': 'Motif',
    'investor.market.order_detail.status_reserved': 'Réservé par un acheteur',
    'investor.market.order_detail.status_reserved_for_you': 'Réservé pour vous',
    'investor.market.order_detail.filled': 'Exécuté',
    'investor.market.order_detail.side': 'Sens',
    'investor.market.order_detail.side_buy': 'Achat',
    'investor.market.order_detail.side_sell': 'Vente',
    'investor.market.order_detail.remaining': 'Unités',
    'investor.market.order_detail.price': 'Prix par unité',
    'investor.market.order_detail.amount_buy': 'Vous avez payé',
    'investor.market.order_detail.amount_sell': 'Vous avez reçu',
    'investor.market.order_detail.fee': 'Frais',
    'investor.market.order_detail.settled': 'Réglé',
    'investor.market.order_detail.expires': "Ouvert jusqu'au",
    'investor.market.order_detail.empty_title': 'Aucun ordre sélectionné',
    'investor.market.order_detail.empty_body':
        'Choisissez un ordre à gauche pour voir pourquoi il a été exécuté ou non.',
    'investor.nav.market': 'Marché',
    'investor.nav.cart': 'Panier',
    'investor.market.title': 'Marché',
    'investor.market.subtitle':
        'Échangez des billets de trésorerie Rozine actifs avant leur échéance.',
    'investor.market.sandbox_closed.title':
        'La revente est fermée pendant le test du bac à sable',
    'investor.market.sandbox_closed.body':
        'Pendant le test du bac à sable de la CMA, les billets de trésorerie ne peuvent pas être mis en vente ni achetés auprès d’autres investisseurs. Vous pouvez toujours investir dans de nouvelles levées depuis Offres, et vos placements continuent de vous verser leurs paiements comme prévu.',
    'investor.market.view.browse': 'Parcourir',
    'investor.market.view.orders': 'Ordres',
    'investor.market.view.saved': 'Enregistrées',
    'investor.market.filter.performance': 'Performance',
    'investor.market.filter.status': 'Statut',
    'investor.market.filter.industry': 'Secteur',
    'investor.market.performance.all': 'Toutes',
    'investor.market.performance.most_active': 'Les plus actives',
    'investor.market.performance.highest_yield': 'Rendement le plus élevé',
    'investor.market.performance.lowest_risk': 'Risque le plus faible',
    'investor.market.performance.most_liquid': 'Les plus liquides',
    'investor.market.status.all': 'Tous',
    'investor.market.status.active': 'Actives',
    'investor.market.status.sold': 'Vendues',
    'investor.market.status.complete': 'Terminées',
    'investor.market.industry.all': 'Tous',
    'investor.market.industry.agriculture': 'Agriculture',
    'investor.market.industry.manufacturing': 'Industrie',
    'investor.market.industry.energy': 'Énergie',
    'investor.market.industry.technology': 'Technologie',
    'investor.market.industry.logistics': 'Logistique',
    'investor.market.industry.finance': 'Finance',
    'investor.market.orders.label': 'Ordres',
    'investor.market.orders.buy': "Ordres d'achat",
    'investor.market.orders.sell': 'Ordres de vente',
    'investor.market.orders.completed': 'Exécutés',
    'investor.market.orders.cancelled': 'Annulés',
    'investor.market.orders.filled': 'Ordres exécutés',
    'investor.market.orders.empty': 'Aucun ordre dans cet onglet.',
    'investor.market.browse_none.empty_title':
        "Aucun billet de trésorerie n'est encore en vente",
    'investor.market.browse_none.empty_body':
        'Les billets de trésorerie apparaissent ici quand des investisseurs les mettent en revente.',
    'investor.market.browse.empty_title':
        'Aucun billet de trésorerie ne correspond à ces filtres',
    'investor.market.browse.empty_body':
        'Essayez de modifier les filtres ci-dessus.',
    'investor.market.resale.listings': 'Annonces de revente',
    'investor.market.resale.sell': 'Vendre des parts',
    'investor.market.resale.sell_title': 'Vendre des parts sur le marché',
    'investor.market.resale.buy': 'Acheter',
    'investor.market.resale.buy_title': 'Acheter des parts de {name}',
    'investor.market.resale.units_at': {
        one: '{units} part à {price}',
        other: '{units} parts à {price} chacune',
    },
    'investor.market.resale.yours': 'Votre annonce',
    'investor.market.resale.reserved': 'Réservée',
    'investor.market.resale.total': 'Total',
    'investor.market.resale.expires': 'Annoncée jusqu’au {when}',
    'investor.market.resale.withdraw': 'Retirer',
    'investor.market.resale.withdraw_confirm': {
        one: 'Retirer cette annonce ? Sa {units} part retourne dans votre détention.',
        other: 'Retirer cette annonce ? Ses {units} parts retournent dans votre détention.',
    },
    'investor.market.resale.withdraw_yes': 'Oui, retirer',
    'investor.market.resale.withdraw_keep': 'Garder l’annonce',
    'investor.market.resale.units_reserved':
        '{available} disponibles · {reserved} réservées par un acheteur',
    'investor.market.resale.free_only': {
        one: 'Vous avez {count} part libre à proposer.',
        other: 'Vous avez {count} parts libres à proposer.',
    },
    'investor.market.resale.reserved_for_you': {
        one: '{units} part réservée pour vous jusqu’au {when}. Confirmez pour payer {amount} depuis votre portefeuille.',
        other: '{units} parts réservées pour vous jusqu’au {when}. Confirmez pour payer {amount} depuis votre portefeuille.',
    },
    'investor.market.resale.confirm': 'Confirmer l’achat',
    'investor.market.resale.working': 'En cours…',
    'investor.market.resale.units': 'Parts',
    'investor.market.resale.you_pay': 'Vous payez {amount}',
    'investor.market.resale.reserve_note':
        'La réservation bloque ce montant dans votre portefeuille pendant que vous confirmez.',
    'investor.market.resale.reserve': 'Réserver les parts',
    'investor.market.resale.holding': 'Placement',
    'investor.market.resale.lot_option': {
        one: '{name} · {units} part libre',
        other: '{name} · {units} parts libres',
    },
    'investor.market.resale.price': 'Prix par part (RWF)',
    'investor.market.resale.cap': 'Au plus {cap} par part',
    'investor.market.resale.listing_total': 'Total de l’annonce {amount}',
    'investor.market.resale.list': 'Mettre en vente',
    'investor.market.resale.trade_buy': 'Acheté · {name}',
    'investor.market.resale.too_many_free': {
        one: 'Seulement {count} part est libre, un autre acheteur réserve le reste.',
        other: 'Seulement {count} parts sont libres, un autre acheteur réserve le reste.',
    },
    'investor.market.resale.too_many': {
        one: 'Seulement {count} part est proposée.',
        other: 'Seulement {count} parts sont proposées.',
    },
    'investor.market.resale.bought': {
        one: 'Vous avez acheté {count} unité de {name} pour {amount}.',
        other: 'Vous avez acheté {count} unités de {name} pour {amount}.',
    },
    'investor.market.resale.see_portfolio': 'Voir dans le portefeuille',
    'investor.market.resale.dismiss': 'Fermer',
    'investor.market.resale.withdrawn': {
        one: 'Annonce retirée. {count} part de {name} est revenue dans votre détention.',
        other: 'Annonce retirée. {count} parts de {name} sont revenues dans votre détention.',
    },
    'investor.market.resale.closed_title': 'Annonce · {name}',
    'investor.market.resale.see_cancelled': 'Voir dans Annulées',
    'investor.market.resale.trade_sell': 'Vendu · {name}',
    'investor.market.resale.refusal.holding_limit': {
        one: 'Un investisseur ne peut détenir qu’une proportion fixée d’une levée. Vous pouvez encore acheter jusqu’à {count} × le montant minimum de ce billet de trésorerie.',
        other: 'Un investisseur ne peut détenir qu’une proportion fixée d’une levée. Vous pouvez encore acheter jusqu’à {count} × le montant minimum de ce billet de trésorerie.',
    },
    'investor.market.resale.refusal.holding_full':
        'Un investisseur ne peut détenir qu’une proportion fixée d’une levée, et vous avez déjà atteint cette limite pour ce billet de trésorerie.',
    'investor.market.resale.refusal.price_cap':
        'Le prix dépasse le plafond de {cap} par part.',
    'investor.market.resale.refusal.not_held':
        'Vous n’avez pas autant de parts libres à mettre en vente.',
    'investor.market.resale.refusal.not_listed':
        'Il n’y a plus autant de parts en vente. Choisissez moins de parts.',
    'investor.market.resale.refusal.own_listing':
        'Vous ne pouvez pas acheter votre propre annonce.',
    'investor.market.resale.refusal.reserved':
        'Un autre acheteur réserve ces parts en ce moment. Réessayez dans un instant.',
    'investor.market.resale.refusal.closed': 'Cette annonce est fermée.',
    'investor.market.resale.refusal.reservation_ended':
        'Votre réservation a pris fin. Réservez à nouveau les parts pour les acheter.',
    'investor.market.resale.refusal.paused':
        'Les échanges sur ce billet de trésorerie sont suspendus pour le moment. Réessayez plus tard.',
    'investor.market.resale.refused':
        'Cela n’a pas abouti ({code}). Vérifiez et réessayez.',
    'investor.market.saved.empty_title':
        'Aucun billet de trésorerie enregistré pour le moment',
    'investor.market.saved.empty_body':
        "Faites glisser un billet de trésorerie vers le haut pour l'enregistrer ici.",
    'investor.cart.title': 'Panier',
    'investor.cart.empty_title': 'Votre panier est vide',
    'investor.cart.empty_body':
        'Ajoutez des notes depuis les Offres, choisissez le montant de chacune et payez-les toutes en une fois.',
    'investor.cart.browse_deals': 'Parcourir les offres',
    'investor.cart.add': 'Ajouter au panier',
    'investor.cart.in_cart_remove': 'Dans le panier · Retirer',
    'investor.cart.update_failed':
        "Nous n'avons pas pu mettre à jour votre panier. Actualisez et réessayez.",
    'investor.cart.count': { one: '{count} offre', other: '{count} offres' },
    'investor.cart.total': 'TOTAL DU PANIER',
    'investor.cart.remove': 'Retirer {name} du panier',
    'investor.cart.filled_remove': 'Entièrement financée · Retirer',
    'investor.cart.filled_note': {
        one: '{count} offre est entièrement financée et ne sera pas payée.',
        other: '{count} offres sont entièrement financées et ne seront pas payées.',
    },
    'investor.cart.target_of': 'sur {amount}',
    'investor.cart.units': { one: 'note', other: 'notes' },
    'investor.cart.quantity': 'Nombre de notes dans {name}',
    'investor.cart.checkout': 'Payer',
    'investor.cart.checkout_note':
        'Payez tout le panier en une fois ci-dessous, ou ouvrez une offre pour la payer seule.',
    'investor.cart.whole.band_title': 'FRAIS SUR LES GAINS',
    'investor.cart.whole.band_next': '{amount} de plus débloque {rate}',
    'investor.cart.whole.band_top': 'Vous êtes au palier de frais le plus bas.',
    'investor.cart.whole.band_basis':
        'Votre palier compte les titres que vous détenez plus ce panier, jamais le solde du portefeuille.',
    'investor.cart.whole.quoting': 'Calcul du prix de votre panier…',
    'investor.cart.whole.holding': 'Réservation de vos titres…',
    'investor.cart.whole.confirming': 'Confirmation…',
    'investor.cart.whole.releasing': 'Libération…',
    'investor.cart.whole.settling_wait':
        'Cela prend généralement quelques minutes. Cette page se met à jour toute seule, puis vous pourrez payer à nouveau.',
    'investor.cart.whole.checkout': 'Tout payer · {amount}',
    'investor.cart.whole.fine_print':
        'Réserve chaque titre du panier pendant 5 minutes, le temps de confirmer. Rien n’est engagé avant votre confirmation.',
    'investor.cart.whole.remove_filled':
        'Retirez les offres entièrement financées pour payer tout le panier.',
    'investor.cart.whole.fix_units':
        'Certaines offres dépassent ce que vous pouvez prendre maintenant. Ajustez-les ou retirez-les pour payer tout le panier.',
    'investor.cart.whole.over_cap':
        'Cette ligne dépasse ce que vous pouvez prendre maintenant.',
    'investor.cart.whole.fit': {
        one: 'Ajuster à {count} titre',
        other: 'Ajuster à {count} titres',
    },
    'investor.cart.whole.risks_first':
        'Confirmez d’abord les déclarations de risque, puis payez tout le panier.',
    'investor.cart.whole.open_checkout': 'Ouvrir le paiement',
    'investor.cart.whole.held_title': 'Confirmez votre panier',
    'investor.cart.whole.held_lead':
        'Chaque titre ci-dessous vous est réservé à un seul palier de frais. Tout confirmer les achète ensemble, ou aucun.',
    'investor.cart.whole.line': {
        one: '{count} titre · rendement {rate} %',
        other: '{count} titres · rendement {rate} %',
    },
    'investor.cart.whole.line_return': 'Rendement {return} · frais {fee}',
    'investor.cart.whole.net_return': 'Rendement attendu après frais',
    'investor.cart.whole.acknowledge':
        'Payer confirme que vous avez lu le prospectus de chaque titre.',
    'investor.cart.whole.confirm': 'Payer {amount}',
    'investor.cart.whole.release': 'Libérer tous les titres',
    'investor.cart.whole.requoted':
        'Les conditions ont changé avant votre confirmation. Vérifiez le nouveau total et le palier, puis confirmez à nouveau.',
    'investor.cart.whole.settling':
        'Votre réservation a pris fin. Ces titres sont en cours de libération vers votre portefeuille.',
    'investor.cart.whole.done_title': 'Panier payé',
    'investor.cart.whole.done_body': {
        one: 'Vous avez engagé {amount} dans {count} offre. Vos titres sont émis après le paiement de l’entreprise.',
        other: 'Vous avez engagé {amount} dans {count} offres. Vos titres sont émis après le paiement de chaque entreprise.',
    },
    'investor.cart.whole.done_fee': 'Frais sur les gains {rate}',
    'investor.cart.whole.go_portfolio': 'Aller au portefeuille',
    'investor.cart.whole.go_deals': 'Aller aux offres',
    'investor.common.back': 'Retour',
    'investor.money.rwf': 'RWF',
    'investor.rating.strong': 'Solide',
    'investor.rating.stable': 'Stable',
    'investor.rating.weak': 'Faible',
    'investor.rating.distressed': 'En difficulté',
    'investor.deals.head_title': 'Offres',
    'investor.deals.wallet_balance': 'Solde du portefeuille',
    'investor.deals.deposit': 'Déposer',
    'investor.deals.withdraw': 'Retirer',
    'investor.deals.notifications': 'Notifications',
    'investor.deals.notifications_unread': 'Notifications, {count} non lues',
    'investor.deals.sort_label': 'Trier les offres',
    'investor.deals.sort.all': 'Toutes',
    'investor.deals.sort.top_interest': 'Meilleur rendement',
    'investor.deals.sort.top_rated': 'Mieux notées',
    'investor.deals.sort.top_picks': 'Sélection',
    'investor.deals.sort.in_cart': 'Dans le panier',
    'investor.deals.industry_label': 'Filtrer par secteur',
    'investor.deals.industry_all': 'Tous',
    'investor.deals.audited': 'AUDITÉ',
    'investor.deals.just_listed': 'NOUVEAU',
    'investor.deals.photo_previous': 'Photo précédente de {name}',
    'investor.deals.photo_next': 'Photo suivante de {name}',
    'investor.deals.open_deal': 'Ouvrir {name}',
    'investor.deals.raised': 'LEVÉ',
    'investor.deals.avg_revenue_short': 'REV. MOY. MENS.',
    'investor.deals.avg_revenue': 'REVENU MENSUEL MOYEN',
    'investor.deals.funded_label': 'Financement de {name}',
    'investor.deals.investors_one': 'investisseur',
    'investor.deals.investors': 'investisseurs',
    'investor.deals.left_to_fill': 'RESTE À LEVER',
    'investor.deals.notes': 'FINANCÉ',
    'investor.deals.taken': 'pris',
    'investor.deals.fully_funded': 'Entièrement financé',
    'investor.deals.days_left': '{count} jours',
    'investor.deals.closing': 'Clôture',
    'investor.deals.deal_previous': 'Offre précédente',
    'investor.deals.deal_next': 'Offre suivante',
    'investor.deals.empty_title': "Aucune offre ouverte pour l'instant",
    'investor.deals.empty_body':
        'Les nouvelles levées apparaissent ici une fois auditées et publiées.',
    'investor.deals.all_closed':
        "Toutes les levées ouvertes sont entièrement réservées ou clôturées pour l'instant. Les nouvelles levées apparaissent ici dès leur ouverture.",
    'investor.deals.invest_bar': 'Investir dans {name}',
    'investor.deals.notes_quantity':
        "Nombre de montants minimums d'investissement",
    'investor.deals.notes_suffix': '× MIN',
    'investor.deals.of_left': 'sur {count} restants',
    'investor.cart.gone.title': "Il n'y a plus de panier",
    'investor.cart.gone.body':
        "Investissez dans une note à la fois depuis son panneau Investir dans Offres. Pour répartir votre argent sur plusieurs notes, activez l'investissement automatique dans votre Profil.",
    'investor.cart.gone.deals': 'Aller aux offres',
    'investor.deals.filled': '{pct} % rempli',
    'investor.deals.manual_window_left': 'Fenêtre manuelle : {time} restantes',
    'investor.deals.read_prospectus': 'Lire le prospectus',
    'investor.deals.up_to_you': ' · jusqu’à {count} pour vous',
    'investor.deals.term': 'DURÉE',
    'investor.deals.months_short': '{count} mois',
    'investor.deals.bar_invest': 'INVESTIR',
    'investor.deals.bar_interest': 'INTÉRÊT',
    'investor.deals.bar_get_back': 'À RECEVOIR',
    'investor.deals.invest': 'Investir',
    'investor.deals.verify_to_invest': 'Vérifiez pour investir',
    'investor.deals.gate.verification_required':
        'Vérifiez votre identité pour investir. La consultation reste ouverte à tous.',
    'investor.deals.gate.verification_pending':
        'Nous vérifions votre identité. Vous pourrez investir une fois confirmée.',
    'investor.deals.gate.restricted':
        "L'investissement est suspendu sur ce compte. Contactez le support.",
    'investor.deal.status.open': 'EN COURS',
    'investor.deal.status.sold_out': 'COMPLET',
    'investor.deal.status.frozen': 'SUSPENDU',
    'investor.deal.status.withdrawn': 'RETIRÉ',
    'investor.deal.notice.sold_out.title':
        'Cette levée est entièrement financée',
    'investor.deal.notice.sold_out.body':
        "Toute la levée a été prise ; il n'y a plus rien à acheter ici.",
    'investor.deal.notice.frozen.title': 'Cette levée est suspendue',
    'investor.deal.notice.frozen.body':
        "Rozine a suspendu les nouveaux investissements le temps d'un examen. Vos avoirs ne sont pas affectés.",
    'investor.deal.notice.withdrawn.title': 'Cette levée a été retirée',
    'investor.deal.notice.withdrawn.body':
        "L'entreprise l'a retirée avant le financement. Tout montant engagé est remboursé intégralement, sans frais.",
    'investor.deal.funding_progress': 'Progression du financement',
    'investor.deal.loading': "Chargement des détails de l'opportunité",
    'investor.deal.raised': 'LEVÉ',
    'investor.deal.target': 'OBJECTIF',
    'investor.deal.time_left': 'TEMPS RESTANT',
    'investor.deal.notes_sold_of': '{sold} sur {total} montants minimums pris',
    'investor.deal.notes_of': '{sold} sur {total} pris',
    'investor.deal.details': 'DÉTAILS',
    'investor.deal.photos': 'Photos',
    'investor.deal.prospectus.title': 'Prospectus · version {version}',
    'investor.deal.prospectus.signed': 'Signé',
    'investor.deal.prospectus.signed_by': 'Signé par {name} le {date}',
    'investor.deal.prospectus.fingerprint': 'Empreinte {fingerprint}…',
    'investor.deal.prospectus.read': 'Lire',
    'investor.prospectus.title': 'Prospectus de {name}',
    'investor.prospectus.back': 'Retour à l’offre',
    'investor.prospectus.download': 'Télécharger le PDF',
    'investor.prospectus.signed':
        'Version {version}, signée par {name} le {date}',
    'investor.prospectus.fingerprint': 'Empreinte {fingerprint}',
    'investor.prospectus.purpose': 'Objet',
    'investor.prospectus.terms': 'Conditions et frais',
    'investor.prospectus.principal': 'Montant levé',
    'investor.prospectus.fee': 'Frais de plateforme',
    'investor.prospectus.fee_waived':
        'Frais de plateforme Rozine (supprimés pendant le bac à sable de la CMA)',
    'investor.prospectus.risk_line':
        '{name} émet ce billet de trésorerie. Investir comporte des risques, y compris la perte du capital. Les rendements ne sont pas garantis, et Rozine ne garantit pas le remboursement.',
    'investor.prospectus.net': 'Montant restant à dépenser par l’entreprise',
    'investor.prospectus.term': 'Durée',
    'investor.prospectus.instalment': 'Mensualité',
    'investor.prospectus.funds': 'Utilisation des fonds',
    'investor.prospectus.quoted': 'Devis au dossier',
    'investor.prospectus.financials':
        'Données financières vérifiées par l’expert-comptable et prévisions',
    'investor.prospectus.verified_revenue': 'Revenu mensuel moyen vérifié',
    'investor.prospectus.sealed':
        'Dernier rapport scellé de l’expert-comptable',
    'investor.prospectus.forecast': 'Prévisions de l’entreprise',
    'investor.prospectus.month': 'Mois',
    'investor.prospectus.revenue': 'Revenu',
    'investor.prospectus.costs': 'Charges',
    'investor.prospectus.contracted': 'Contrat signé au dossier',
    'investor.prospectus.assumptions': 'Hypothèses',
    'investor.prospectus.downside': 'Si les ventes baissent',
    'investor.prospectus.management': 'Direction',
    'investor.prospectus.role.representative': 'Représentant officiel',
    'investor.prospectus.role.director': 'Administrateur',
    'investor.prospectus.role.owner': 'Propriétaire',
    'investor.prospectus.risks': 'Risques',
    'investor.prospectus.largest_customer':
        'Le plus gros client représente {percent} % du revenu.',
    'investor.prospectus.concentration': 'Concentration de clientèle',
    'investor.prospectus.months': {
        one: '{count} mois',
        other: '{count} mois',
    },
    'investor.deal.reported_by_business': "Déclaré par l'entreprise",
    'investor.deal.use_of_funds': 'Utilisation des fonds',
    'investor.deal.use.inventory': 'Stock',
    'investor.deal.use.equipment': 'Équipement',
    'investor.deal.use.expansion': 'Expansion',
    'investor.deal.use.hiring': 'Recrutement',
    'investor.deal.use.working_capital': 'Fonds de roulement',
    'investor.deal.use.other': 'Autre',
    'investor.deal.financials': 'Données financières',
    'investor.deal.verified_audited': 'Vérifié · audité',
    'investor.deal.avg_monthly_revenue': 'REVENU MENSUEL MOYEN',
    'investor.deal.ebitda': 'EBITDA',
    'investor.deal.existing_debt': 'DETTE EXISTANTE',
    'investor.deal.capacity': 'CAPACITÉ ÉVALUÉE',
    'investor.deal.rozine_tag': 'Rozine',
    'investor.deal.assessment': 'Évaluation Rozine',
    'investor.deal.rozine_analysis': 'Analyse Rozine',
    'investor.deal.assessed_by_rozine': 'Évalué par Rozine',
    'investor.deal.rozine_rating': 'Note interne Rozine',
    'investor.deal.out_of_five': '{score} / 5',
    'investor.deal.total_return': 'Rendement total',
    'investor.deal.repayment': 'Remboursement',
    'investor.deal.monthly': 'Mensuel',
    'investor.deal.term': 'Durée',
    'investor.deal.months_long': '{count} mois',
    'investor.deal.track_record': 'Historique sur Rozine',
    'investor.deal.history': 'HISTORIQUE',
    'investor.deal.raises': 'LEVÉES',
    'investor.deal.raises_done': 'LEVÉES RÉALISÉES',
    'investor.deal.on_time': 'À TEMPS',
    'investor.deal.repaid': 'REMBOURSÉ',
    'investor.deal.verified': 'Vérifié',
    'investor.deal.about': "À propos de l'entreprise",
    'investor.deal.registration': "Code d'entreprise RDB",
    'investor.deal.registered': 'Enregistrée',
    'investor.deal.registered_value': '{year} · {years} ans',
    'investor.deal.team_size': 'Effectif',
    'investor.deal.industry': 'Secteur',
    'investor.deal.address': 'Adresse',
    'investor.deal.monthly_updates': 'Rapports mensuels',
    'investor.deal.audited': 'Audité',
    'investor.deal.rating': 'NOTE INTERNE',
    'investor.deal.interest': 'INTÉRÊT',
    'investor.deal.return': 'RENDEMENT',
    'investor.deal.verified_pill': '✓ Vérifié',
    'investor.deal.overdue_title':
        'Rapport de {month} en retard · sous surveillance',
    'investor.deal.overdue_body':
        "Le rapport vérifié n'a pas été audité avant le 7. L'équipe conformité de Rozine assure le suivi avec l'auditeur de l'entreprise.",
    'investor.deal.your_investment': 'VOTRE INVESTISSEMENT',
    'investor.deal.repaid_monthly': 'Remboursé chaque mois · {count} mois',
    'investor.deal.unit_times_one':
        "{count} × {price} montant minimum d'investissement",
    'investor.deal.unit_times_other':
        "{count} × {price} montant minimum d'investissement",
    'investor.deal.expected_return': 'Rendement attendu',
    'investor.deal.fee_at_checkout': 'Indiqués au paiement',
    'investor.deal.get_back': 'Montant récupéré',
    'investor.deal.total_at_maturity': "Total remboursé à l'échéance",
    'investor.deal.fewer_notes': 'Un montant minimum de moins',
    'investor.deal.more_notes': 'Un montant minimum de plus',
    'investor.checkout.title': 'Paiement',
    'investor.checkout.done': 'Terminé',
    'investor.checkout.deal_line': '{rate} % de rendement · {count} mois',
    'investor.checkout.closes_in': 'CLÔTURE DANS',
    'investor.checkout.amount': 'MONTANT INVESTI',
    'investor.checkout.units_each_one':
        "{count} × montant minimum d'investissement de {price}",
    'investor.checkout.units_each_other':
        "{count} × montant minimum d'investissement de {price}",
    'investor.checkout.expected_return': 'Rendement attendu ({rate} %)',
    'investor.plus.fee': 'Frais sur les gains',
    'investor.plus.fee_label': 'Frais sur les gains · {rate}',
    'investor.plus.fee_rate': '{rate} % ({tier})',
    'investor.plus.fee_note':
        'Prélevés uniquement sur votre rendement, jamais sur votre capital. Ce taux est fixé pour ce billet de trésorerie.',
    'investor.plus.no_fee':
        'Aucun frais sur vos gains : vous recevez la totalité des {rate} %.',
    'investor.plus.tier.none': 'Sans frais',
    'investor.plus.tier.standard': 'Standard',
    'investor.plus.tier.bronze': 'Bronze',
    'investor.plus.tier.silver': 'Argent',
    'investor.plus.tier.gold': 'Or',
    'investor.plus.tier.platinum': 'Platine',
    'investor.plus.tier.diamond': 'Diamant',
    'investor.checkout.maturity_value': "Valeur à l'échéance · {date}",
    'investor.checkout.wallet': 'Portefeuille',
    'investor.checkout.wallet_available': 'Disponible : {amount}',
    'investor.checkout.pay_with': 'Payer avec',
    'investor.checkout.wallet_line': '{wallet} · {amount} disponibles',
    'investor.checkout.insufficient':
        'Le montant dépasse votre solde. Déposez sur votre portefeuille ou réduisez le montant.',
    'investor.checkout.deposit': 'Déposer',
    'investor.checkout.disclosure': 'COÛTS ET RISQUES',
    'investor.checkout.acknowledge':
        'Payer confirme que vous avez lu le prospectus de ce billet de trésorerie ({version}).',
    'investor.checkout.refusal.TRADE_BELOW_MINIMUM':
        "Investissez au moins le montant minimum d'investissement.",
    'investor.checkout.refusal.INSUFFICIENT_AVAILABLE_FUNDS':
        'Le montant dépasse votre solde. Déposez sur votre portefeuille ou réduisez le montant.',
    'investor.checkout.refusal.EXPOSURE_LIMIT':
        "Cela dépasse votre plafond d'investissement. Réduisez le montant.",
    'investor.checkout.refusal.NOTE_INELIGIBLE':
        'Cette levée ne peut plus être achetée.',
    'investor.checkout.refusal.RESERVATION_EXPIRED':
        'Votre montant réservé a été libéré. Vérifiez le montant et confirmez à nouveau.',
    'investor.checkout.refusal.RESTRICTION_ACTIVE':
        "L'investissement est suspendu sur ce compte. Contactez le support.",
    'investor.checkout.refusal.VERSION_CONFLICT':
        'Les conditions ont changé pendant votre lecture. Relisez-les et confirmez à nouveau.',
    'investor.checkout.processing': 'Confirmation…',
    'investor.checkout.confirm': 'Payer {amount}',
    'investor.checkout.fine_print':
        'Fonds engagés immédiatement · Rendements projetés, non garantis',
    'investor.checkout.confirmed': 'Investissement confirmé',
    'investor.checkout.confirmed_body_before': 'Vous avez investi',
    'investor.checkout.confirmed_body_after':
        "dans {name}. C'est désormais dans votre portefeuille.",
    'investor.checkout.expected_return_plain': 'Rendement attendu',
    'investor.checkout.maturity_value_plain': "Valeur à l'échéance",
    'investor.checkout.maturity_date': "Date d'échéance",
    'investor.checkout.transaction_id': 'N° de transaction',
    'investor.checkout.reference': 'Référence',
    'investor.checkout.view_receipt': 'Voir le reçu',
    'investor.checkout.view_portfolio': 'Voir dans le portefeuille',
    'investor.checkout.explore': "Voir d'autres offres",
    'investor.updates.status.healthy': 'Sain',
    'investor.updates.status.watch': 'Sous surveillance',
    'investor.updates.net': 'net',
    'investor.updates.none': "Aucun rapport mensuel publié pour l'instant.",
    'investor.updates.parsed_audited': 'Relevé analysé · audité',
    'investor.updates.show_more': 'Voir plus',
    'investor.updates.show_less': 'Voir moins',
    'investor.updates.sheet_label': 'Rapport mensuel de {month}',
    'investor.updates.verified_report': 'Rapport mensuel vérifié',
    'investor.updates.audited_by': 'Audité sur place par {name}',
    'investor.updates.licence_verified': '{licence} · vérifié le {date}',
    'investor.updates.financials': 'FINANCES DU MOIS',
    'investor.updates.inflow': 'ENTRÉES',
    'investor.updates.outflow': 'SORTIES',
    'investor.updates.verified': 'VÉRIFIÉ',
    'investor.updates.from_statements': "d'après les relevés bancaires et MoMo",
    'investor.updates.net_month': 'Net du mois',
    'investor.updates.from_business': "DE L'ENTREPRISE",
    'investor.updates.auditor_note': "NOTE DE L'AUDITEUR",
    'investor.updates.proof_photos': 'PHOTOS PROBANTES',
    'investor.updates.open_photo': 'Ouvrir la photo : {caption}',
    'investor.updates.required_shot': 'Photo requise',
    'investor.updates.added_by_auditor': "Ajoutée par l'auditeur",
    'investor.updates.gps': 'COORDONNÉES GPS',
    'investor.updates.captured': 'PRISE LE',
    'investor.updates.camera_only':
        'Prise en direct avec la caméra auditeur Rozine · import depuis la galerie désactivé',
    'investor.updates.photo_previous': 'Photo précédente',
    'investor.updates.photo_next': 'Photo suivante',
    'investor.audit.kicker': 'Audité en toute indépendance · {standard}',
    'investor.audit.kicker_plain': 'Audité en toute indépendance',
    'investor.audit.verified_line': '{licence} · vérifié le {date}',
    'investor.audit.view': 'Voir',
    'investor.audit.hide': 'Masquer',
    'investor.audit.standard': 'Référentiel',
    'investor.audit.partner': 'Auditeur',
    'investor.audit.licence': 'Inscription ICPAR',
    'investor.audit.cash': 'Espèces / MoMo constatés',
    'investor.audit.inventory': "Comptage d'échantillon de stock",
    'investor.audit.units': '{count} unités',
    'investor.audit.variance': 'Écart vs télémétrie',
    'investor.audit.digest': 'Empreinte du rapport',
    'investor.audit.photos': "PHOTOS D'INSPECTION GÉOLOCALISÉES",
    'investor.audit.download': "Télécharger le rapport d'audit signé (PDF)",
    'investor.audit.disclaimer':
        "Les constats sont des observations factuelles selon des procédures convenues — pas une opinion d'audit. L'empreinte lie la licence du CPA, le GPS et l'horodatage à ce rapport.",
    'investor.auth.tagline':
        'Du capital de croissance pour des entreprises rentables',
    'investor.auth.have_account': 'Vous avez déjà un compte ?',
    'investor.auth.log_in': 'Se connecter',
    'investor.auth.new_to_rozine': 'Nouveau sur Rozine ?',
    'investor.auth.create_account': 'Créer un compte',
    'investor.auth.new_here': 'Nouveau ici ?',
    'investor.auth.create_an_account': 'Créer un compte',
    'investor.auth.create_title': 'Créez votre compte',
    'investor.auth.continue': 'Continuer',
    'investor.auth.please_wait': 'Veuillez patienter…',
    'investor.auth.email': 'E-MAIL',
    'investor.auth.email_placeholder': 'vous@exemple.rw',
    'investor.auth.first_name': 'PRÉNOM',
    'investor.auth.last_name': 'NOM',
    'investor.auth.first_placeholder': 'Robert',
    'investor.auth.last_placeholder': 'Mugisha',
    'investor.auth.entity_name': "NOM DE L'ENTITÉ",
    'investor.auth.entity_placeholder': 'Horizon Capital Partners',
    'investor.auth.representative': 'REPRÉSENTANT',
    'investor.auth.representative_placeholder': 'Aline Uwase',
    'investor.auth.password_placeholder': '6 caractères ou plus',
    'investor.auth.brand_headline':
        "Gagnez jusqu'à {max} % en soutenant des entreprises rwandaises rentables.",
    'investor.auth.brand_point_1':
        'Chaque entreprise auditée par un CPA agréé ICPAR',
    'investor.auth.brand_point_2':
        'Un taux fixe de {min} à {max} % par durée, remboursé chaque mois',
    'investor.auth.brand_point_3':
        "Revendez vos parts à d'autres investisseurs sur le marché",
    'investor.auth.type.individual': 'Particulier',
    'investor.auth.type.institution': 'Institution',
    'investor.auth.role.individual': 'Je suis un particulier',
    'investor.auth.role.institution': 'Je suis une institution',
    'investor.auth.role.individual_body':
        "Investir en votre nom, à partir d'un montant minimum d'investissement de {price}.",
    'investor.auth.role.institution_body':
        "Un fonds, une SACCO, un assureur ou une trésorerie d'entreprise investissant ses propres fonds.",
    'investor.auth.register_head_title': 'Commencer',
    'investor.auth.login.head_title': 'Connexion',
    'investor.auth.login.title': 'Bon retour',
    'investor.auth.login.subtitle':
        'Connectez-vous pour gérer votre portefeuille.',
    'investor.auth.login.method': 'Méthode de connexion',
    'investor.auth.login.tab_password': 'Mot de passe',
    'investor.auth.login.tab_pin': 'PIN',
    'investor.auth.login.id': 'E-MAIL OU TÉLÉPHONE',
    'investor.auth.login.password': 'MOT DE PASSE',
    'investor.auth.login.pin': 'PIN À 4 CHIFFRES',
    'investor.auth.login.use_pin': 'Utiliser plutôt le PIN',
    'investor.auth.login.use_password': 'Utiliser plutôt le mot de passe',
    'investor.auth.login.use_pin_short': 'Utiliser un PIN',
    'investor.auth.login.use_password_short': 'Utiliser un mot de passe',
    'investor.auth.login.pin_note': 'Aucun code OTP requis avec le PIN.',
    'investor.intro.head_title': 'Bienvenue',
    'investor.intro.skip': 'Passer',
    'investor.intro.back': 'Retour',
    'investor.intro.next': 'Suivant',
    'investor.intro.start': 'Commencer',
    'investor.intro.slide': 'diapositive',
    'investor.intro.slide_of': '{index} sur {count}',
    'investor.intro.audit.title':
        'Chaque entreprise est auditée avant que vous ne la voyiez.',
    'investor.intro.audit.body':
        'Rozine ne publie que les entreprises qui réussissent un audit indépendant — pas une note de crédit, une vraie inspection.',
    'investor.intro.audit.point_1':
        'Un CPA agréé ICPAR vérifie les comptes et visite les locaux.',
    'investor.intro.audit.point_2':
        "Cinq ans d'activité rentable, avec une marge de 10 % maintenue.",
    'investor.intro.audit.point_3':
        'Les rapports mensuels continuent tant que votre argent est investi.',
    'investor.intro.rate.title':
        'Un taux fixe de {min} à {max} %, remboursé chaque mois.',
    'investor.intro.rate.body':
        "Vous connaissez le rendement complet avant de vous engager. Pas d'intérêts composés, pas de taux variable, pas de frais prélevés d'avance.",
    'investor.intro.rate.point_1':
        'Les durées vont de {term_min} à {term_max} mois, remboursées chaque mois.',
    'investor.intro.rate.point_2':
        "Le taux dépend de la note interne et de la durée de l'entreprise, et ne change jamais.",
    'investor.intro.rate.point_3':
        "À partir d'un montant minimum d'investissement de {price}, dans autant d'entreprises que vous voulez.",
    'investor.intro.exit.title': 'Besoin de votre argent plus tôt ? Revendez.',
    'investor.intro.exit.body':
        "Vendez vos billets de trésorerie à d'autres investisseurs sur le marché — appariés en quelques secondes à un juste prix, ou fixez votre prix.",
    'investor.intro.exit.point_1':
        'Apparié aux offres existantes et payé sur votre portefeuille.',
    'investor.intro.exit.point_2':
        'Fixez un plancher pour ne jamais vendre sous votre prix.',
    'investor.intro.exit.point_3':
        'Vendez une partie et laissez le reste rapporter.',
    'investor.signup.progress': "Progression de l'inscription",
    'investor.signup.step_label': 'Étape {step} sur {count} · {type}',
    'investor.signup.create': 'Créer le compte',
    'investor.signup.identity.head_title': 'Informations personnelles',
    'investor.signup.identity.title': 'Informations personnelles',
    'investor.signup.identity.title_institution':
        "Informations sur l'institution",
    'investor.signup.identity.account_type': 'TYPE DE COMPTE',
    'investor.signup.identity.type_individual': 'Particulier',
    'investor.signup.identity.type_institution': 'Institution · Plus',
    'investor.signup.identity.institution_name': "NOM DE L'INSTITUTION",
    'investor.signup.identity.contact_person': 'PERSONNE DE CONTACT',
    'investor.signup.identity.address': 'ADRESSE / LIEU',
    'investor.signup.identity.address_placeholder':
        'KN 4 Ave, Nyarugenge, Kigali',
    'investor.signup.identity.company_code': "CODE D'ENTREPRISE RDB",
    'investor.signup.identity.company_code_hint':
        'Le code à 9 chiffres de votre certificat RDB',
    'investor.signup.identity.id_type': 'TYPE DE PIÈCE',
    'investor.signup.identity.id_number': 'N° DE PIÈCE / PASSEPORT / PERMIS',
    'investor.signup.identity.id_hint': "Tel qu'imprimé sur la pièce choisie",
    'investor.signup.id.national_id': "Carte d'identité",
    'investor.signup.id.passport': 'Passeport',
    'investor.signup.id.drivers_license': 'Permis de conduire',
    'investor.signup.id_placeholder.national_id': '1 1990 8 0012345 6 78',
    'investor.signup.id_placeholder.passport': 'PC1234567',
    'investor.signup.id_placeholder.drivers_license': 'RA-0123456',
    'investor.signup.address.head_title': 'Adresse',
    'investor.signup.address.title': 'Adresse',
    'investor.signup.address.country': 'PAYS',
    'investor.signup.address.province': 'PROVINCE',
    'investor.signup.address.district': 'DISTRICT',
    'investor.signup.address.sector': 'SECTEUR',
    'investor.signup.address.cell': 'CELLULE',
    'investor.signup.address.province_placeholder': 'Ville de Kigali',
    'investor.signup.address.district_placeholder': 'Gasabo',
    'investor.signup.address.sector_placeholder': 'Kimironko',
    'investor.signup.address.cell_placeholder': 'Bibare',
    'investor.signup.contact.head_title': 'Coordonnées',
    'investor.signup.contact.title': 'Coordonnées',
    'investor.signup.contact.email': 'ADRESSE E-MAIL',
    'investor.signup.contact.phone': 'NUMÉRO DE TÉLÉPHONE',
    'investor.signup.contact.country_code': 'Indicatif du pays',
    'investor.signup.security.head_title': 'Sécurisez votre compte',
    'investor.signup.security.title': 'Sécurisez votre compte',
    'investor.signup.security.subtitle':
        'Créez un PIN à 4 chiffres ou un mot de passe de 6 caractères ou plus.',
    'investor.signup.security.pin': 'PIN',
    'investor.signup.security.password': 'Mot de passe',
    'investor.signup.security.password_placeholder': 'Au moins 6 caractères',
    'investor.signup.payment.head_title': 'Moyen de paiement',
    'investor.signup.payment.title': 'Moyen de paiement',
    'investor.signup.payment.subtitle':
        'Liez un moyen pour alimenter votre portefeuille. Nous vérifions par OTP.',
    'investor.signup.payment.mtn': 'MTN Mobile Money',
    'investor.signup.payment.airtel': 'Airtel Money',
    'investor.signup.payment.bank': 'Compte bancaire',
    'investor.signup.payment.otp': 'Code à usage unique',
    'investor.signup.payment.otp_placeholder': "Saisir l'OTP",
    'investor.signup.payment.send_otp': "Envoyer l'OTP",
    'investor.signup.payment.otp_sent':
        '✓ OTP envoyé · saisissez le code à 6 chiffres',
    'investor.signup.agree.head_title': 'Vérifier et accepter',
    'investor.signup.agree.title': 'Vérifier et accepter',
    'investor.signup.agree.terms_before': 'En continuant, vous acceptez les',
    'investor.signup.agree.terms': 'Conditions générales de Rozine',
    'investor.signup.agree.privacy_before': 'et la',
    'investor.signup.agree.privacy': 'Note de confidentialité',
    'investor.signup.agree.privacy_after': '.',
    'investor.kyc.progress': 'Progression de la vérification',
    'investor.kyc.kicker_identity': "VÉRIFICATION D'IDENTITÉ",
    'investor.kyc.kicker_business':
        "VÉRIFICATION D'IDENTITÉ POUR L'ACCÈS ENTREPRISE",
    'investor.kyc.kicker_auditor':
        "VÉRIFICATION D'IDENTITÉ POUR L'ACCÈS AUDITEUR",
    'investor.kyc.kicker_entity': "VÉRIFICATION DE L'ENTITÉ",
    'investor.kyc.personal.title': 'Informations personnelles',
    'investor.kyc.personal.subtitle':
        'Nous vérifions chaque investisseur pour garder la plateforme sûre et conforme.',
    'investor.kyc.document.title': "Vérifiez votre pièce d'identité",
    'investor.kyc.document.subtitle':
        'Choisissez un type de document et envoyez des photos nettes.',
    'investor.kyc.review.title': "En cours d'examen",
    'investor.kyc.review.subtitle':
        'Vos informations sont entre les mains de notre équipe Conformité. Nous vous préviendrons dès que votre identité sera confirmée.',
    'investor.kyc.liveness.title': 'Contrôle de présence',
    'investor.kyc.liveness.subtitle':
        "Un selfie rapide confirme que c'est bien vous.",
    'investor.kyc.entity.title': "Vérification de l'entité",
    'investor.kyc.entity.subtitle':
        "Nous vérifions l'entité juridique avant tout engagement de capital.",
    'investor.kyc.representative.title': 'Représentant autorisé',
    'investor.kyc.representative.subtitle':
        "La personne qui engagera des fonds au nom de l'entité.",
    'investor.kyc.declarations.title': 'Origine des fonds et déclarations',
    'investor.kyc.declarations.subtitle':
        "Requis avant l'activation d'un mandat.",
    'investor.kyc.country': 'PAYS DE RÉSIDENCE',
    'investor.kyc.dob': 'DATE DE NAISSANCE',
    'investor.kyc.dob_placeholder': 'JJ / MM / AAAA',
    'investor.kyc.dob_hint':
        'Choisissez votre date de naissance. Vous devez avoir au moins 18 ans.',
    'investor.kyc.id_number': 'NUMÉRO DE PIÈCE',
    'investor.kyc.upload_front': 'Envoyer le recto',
    'investor.kyc.upload_back': 'Envoyer le verso',
    'investor.kyc.uploaded_front': 'Recto envoyé',
    'investor.kyc.uploaded_back': 'Verso envoyé',
    'investor.kyc.selfie': 'Touchez pour prendre un selfie',
    'investor.kyc.selfie_done': 'Selfie enregistré',
    'investor.kyc.upload_passport': 'Envoyer la page photo du passeport',
    'investor.kyc.uploaded_passport': 'Page photo du passeport envoyée',
    'investor.kyc.licence.title': 'Votre licence ICPAR',
    'investor.kyc.licence.subtitle':
        "Rozine examine votre licence avec votre pièce d'identité : une seule approbation fait de vous un Partenaire d'audit.",
    'investor.kyc.licence.number': 'Numéro de licence',
    'investor.kyc.licence.number_placeholder': 'ICPAR-2024-0000',
    'investor.kyc.licence.expires_on': "Date d'expiration de la licence",
    'investor.kyc.licence.upload': 'Téléversez votre certificat ICPAR',
    'investor.kyc.licence.uploaded': 'Certificat téléversé',
    'investor.kyc.licence.certificate': 'Certificat ICPAR',
    'investor.kyc.replace': 'Touchez pour remplacer',
    'investor.kyc.view_upload': 'Voir {slot}',
    'investor.kyc.selfie_slot': 'votre selfie',
    'investor.kyc.slot.front': 'le recto',
    'investor.kyc.slot.back': 'le verso',
    'investor.kyc.slot.passport': 'la page photo',
    'investor.kyc.dob_invalid': 'Saisissez une date de naissance valide.',
    'investor.kyc.dob_minor': 'Vous devez avoir au moins 18 ans pour investir.',
    'investor.kyc.id_hint.national_id':
        'Les 16 chiffres de votre carte d’identité nationale.',
    'investor.kyc.id_hint.passport':
        '6 à 12 lettres ou chiffres, tels qu’imprimés sur la page photo.',
    'investor.kyc.id_invalid.national_id':
        'Saisissez le numéro à 16 chiffres de la carte.',
    'investor.kyc.id_invalid.passport':
        'Saisissez le numéro de passeport, 6 à 12 lettres ou chiffres.',
    'investor.kyc.entity_type': "TYPE D'ENTITÉ",
    'investor.kyc.entity.fund': "Fonds d'investissement",
    'investor.kyc.entity.sacco': 'SACCO',
    'investor.kyc.entity.treasury': "Trésorerie d'entreprise",
    'investor.kyc.entity.insurer': 'Assureur',
    'investor.kyc.entity.pension': 'Fonds de pension',
    'investor.kyc.entity.other': 'Autre',
    'investor.kyc.company_code': "CODE D'ENTREPRISE RDB",
    'investor.kyc.incorporated': 'DATE DE CONSTITUTION',
    'investor.kyc.incorporated_placeholder': 'MM / AAAA',
    'investor.kyc.certificate': 'Envoyer le certificat',
    'investor.kyc.certificate_done': 'Certificat envoyé',
    'investor.kyc.certificate_hint':
        'Certificat de constitution · PDF ou photo',
    'investor.kyc.rep_name': 'NOM COMPLET',
    'investor.kyc.rep_role': 'FONCTION',
    'investor.kyc.rep_role_placeholder': 'Responsable de la trésorerie',
    'investor.kyc.rep_id': "N° DE CARTE D'IDENTITÉ OU DE PASSEPORT",
    'investor.kyc.resolution': 'Envoyer la résolution du conseil',
    'investor.kyc.resolution_done': 'Résolution du conseil envoyée',
    'investor.kyc.resolution_hint':
        'Résolution autorisant cette personne à engager des fonds',
    'investor.kyc.rep_liveness': 'Contrôle de présence du représentant',
    'investor.kyc.source': 'ORIGINE PRINCIPALE DES FONDS',
    'investor.kyc.funds.operations': 'Bilan propre',
    'investor.kyc.funds.member_savings': 'Dépôts des membres',
    'investor.kyc.funds.investment_returns': 'Capital géré pour des clients',
    'investor.kyc.funds.premiums': 'Dotation',
    'investor.kyc.funds.contributions': 'Cotisations de retraite',
    'investor.kyc.funds.other': 'Autre',
    'investor.kyc.commitment': 'ENGAGEMENT ANNUEL PRÉVU',
    'investor.kyc.commitment_hint':
        "Indicatif seulement — vous fixez l'engagement réel dans l'application.",
    'investor.kyc.aml':
        "Je confirme que les bénéficiaires effectifs de l'entité ont été déclarés et que les fonds ne proviennent pas d'un crime.",
    'investor.kyc.target':
        "Je comprends que le rendement Rozine Plus est un objectif, pas une garantie, que les billets de trésorerie sont détenus au nom de l'entité et que Rozine ne détient pas de capital à son bilan.",
    'investor.kyc.check.title': 'Vérifiez vos informations',
    'investor.kyc.check.subtitle':
        'Voici tout ce que vous envoyez pour vérification. Corrigez ce qui ne va pas, puis soumettez.',
    'investor.kyc.check.continue': 'Relire mes informations',
    'investor.kyc.check.edit': 'Modifier',
    'investor.kyc.check.edit_step': 'Modifier : {step}',
    'investor.kyc.check.uploaded': 'Envoyé',
    'investor.kyc.check.missing': 'Pas encore envoyé',
    'investor.kyc.check.front': "Recto de la pièce d'identité",
    'investor.kyc.check.back': "Verso de la pièce d'identité",
    'investor.kyc.check.passport': 'Page photo du passeport',
    'investor.kyc.check.selfie': 'Selfie',
    'investor.kyc.check.licence_certificate': 'Certificat de licence ICPAR',
    'investor.kyc.check.certificate': "Certificat d'immatriculation",
    'investor.kyc.check.resolution': "Résolution du conseil d'administration",
    'investor.kyc.check.declarations': 'Déclarations',
    'investor.kyc.check.confirmed': 'Les deux confirmées',
    'investor.kyc.check.not_confirmed': 'Pas encore confirmées',
    'investor.kyc.submit': 'Soumettre pour vérification',
    'investor.kyc.previous': 'Étape précédente',
    'investor.kyc.submitted_notice':
        "Vos informations sont entre les mains de notre équipe Conformité. Nous vous préviendrons une fois l'examen terminé.",
    'investor.kyc.requested.title': 'La Conformité vous demande de modifier',
    'investor.kyc.requested.still_editable':
        'Modifiez ceci, puis renvoyez. Vous pouvez aussi changer toute autre réponse.',
    'investor.kyc.rejected_notice':
        "La Conformité n'a pas pu vérifier ces informations : {reason}. Corrigez-les et soumettez-les à nouveau.",
    'investor.kyc.verifying': 'Vérification de votre identité…',
    'investor.kyc.verifying_entity': "Vérification de l'entité…",
    'investor.verified.title': 'Vous êtes vérifié',
    'investor.verified.body':
        'Bienvenue sur Rozine. Votre portefeuille est prêt et {count} opportunités vérifiées vous attendent.',
    'investor.verified.kyc': 'STATUT KYC',
    'investor.verified.verified': 'Vérifié',
    'investor.verified.wallet': 'PORTEFEUILLE',
    'investor.verified.cta': 'Commencer à explorer',
    'investor.health.healthy': 'Sain',
    'investor.health.watch': 'Surveillance',
    'investor.health.arrears': 'En retard',
    'investor.health.frozen': 'Gelé',
    'investor.health.defaulted': 'En défaut',
    'investor.health.matured': 'Échu',
    'perk.offer.percent':
        '{percent}% de réduction, jusqu’à {max} par utilisation',
    'perk.offer.fixed': '{amount} de réduction',
    'perk.uses': '{count} utilisations par mois',
    'perk.notice':
        'Un avantage est une réduction client offerte par l’entreprise. Il ne fait pas partie de votre rendement et ne rend pas l’investissement plus sûr.',
    'perk.deal.title': 'Avantage investisseur',
    'perk.deal.none': 'Aucun avantage investisseur',
    'perk.deal.ended': 'Cet avantage a pris fin.',
    'perk.step.title': 'Avantage investisseur (facultatif)',
    'perk.step.intro':
        'Offrez à vos investisseurs une réduction client sur 5 articles au plus. Chaque détenteur a le même avantage. Votre CPA le confirme lors de sa visite ; il est ensuite fixé pour toute la durée du billet de trésorerie.',
    'perk.step.no_direct_site':
        'Seule une entreprise dont le CPA a confirmé qu’elle vend directement aux particuliers sur un site vérifié peut offrir un avantage.',
    'perk.step.barred':
        'Un avantage précédent a pris fin après des réclamations ; cette levée ne peut donc pas en offrir.',
    'perk.step.confirmed':
        'Confirmé par votre CPA. Il figure dans le prospectus et ne peut plus changer.',
    'perk.step.awaiting':
        'En attente de la confirmation de votre CPA lors de sa visite. Vous ne pouvez pas signer le prospectus avant, sauf si vous retirez l’avantage.',
    'perk.step.kind': 'Type de réduction',
    'perk.step.kind.percent': 'Un pourcentage',
    'perk.step.kind.fixed': 'Un montant fixe',
    'perk.step.percent': 'Pourcentage (1 à 100)',
    'perk.step.max_per_use': 'Réduction maximale par utilisation (RWF)',
    'perk.step.fixed_amount': 'Montant de la réduction (RWF)',
    'perk.step.items': 'Produits ou services, avec leur prix habituel',
    'perk.step.item_name': 'Article {number}',
    'perk.step.item_price': 'Prix habituel (RWF)',
    'perk.step.remove_item': 'Retirer l’article {number}',
    'perk.step.add_item': 'Ajouter un article',
    'perk.step.uses': 'Utilisations par mois pour chaque détenteur',
    'perk.step.affordability': 'Contrôle d’accessibilité',
    'perk.step.passes': 'Abordable : cet avantage est accepté.',
    'perk.step.fails':
        'Trop coûteux : baissez la réduction, le maximum ou les utilisations par mois.',
    'perk.step.worst_case':
        'Pire cas {worst} par mois (environ {holders} détenteurs), pour une limite de {limit}.',
    'perk.step.remove': 'Retirer l’avantage',
    'perk.step.save': 'Enregistrer l’avantage',
    'perk.step.saving': 'Enregistrement…',
    'auditor.perks.title': 'Avantage investisseur',
    'auditor.perks.intro':
        'Vérifiez les articles et les prix habituels avec le propriétaire, puis confirmez avec votre code d’authentification. Un avantage confirmé ne change plus.',
    'auditor.perks.status.draft': 'En attente',
    'auditor.perks.status.confirmed': 'Confirmé',
    'auditor.perks.status.ended': 'Terminé',
    'auditor.perks.item': '{name} : prix habituel {price}',
    'auditor.perks.confirm_intro':
        'Saisissez le code à 6 chiffres de votre application d’authentification pour confirmer.',
    'auditor.perks.code': 'Code d’authentification',
    'auditor.perks.confirm': 'Confirmer l’avantage',
    'auditor.perks.confirming': 'Confirmation…',
    'auditor.perks.not_eligible':
        'Aucun site vérifié ne vend directement aux particuliers ; épinglez d’abord le site.',
    'auditor.perks.not_found': 'Cet avantage a été retiré. Rechargez la page.',
    'auditor.perks.failed': 'L’avantage n’a pas pu être confirmé. Réessayez.',
    'perk.counter.title': 'Codes de caisse des avantages',
    'perk.counter.back': 'Retour au profil',
    'perk.counter.back_counter': 'Retour aux codes de caisse',
    'perk.counter.intro':
        "Imprimez le code de chaque lieu qui vend au public et collez-le près de la caisse. Les investisseurs le scannent avec l'application Rozine pour utiliser leur avantage.",
    'perk.counter.live': 'Avantages en cours',
    'perk.counter.none': "Aucun avantage confirmé pour l'instant.",
    'perk.counter.guide': 'Imprimer le guide du caissier',
    'perk.counter.no_locations':
        "Aucun lieu de vente au public n'est encore confirmé. Votre partenaire d'audit confirme chaque lieu lors de sa visite.",
    'perk.counter.no_code': "Ce lieu n'a pas encore de code de caisse.",
    'perk.counter.create': 'Créer un code de caisse',
    'perk.counter.code_alt': 'Code de caisse pour {label}',
    'perk.counter.issued': 'Émis le {date}',
    'perk.counter.print': 'Imprimer',
    'perk.counter.replace': 'Remplacer le code',
    'perk.counter.replace_confirm': 'Oui, le remplacer',
    'perk.counter.replace_warning':
        "Ne remplacez le code que si l'ancien a été perdu ou copié. L'ancien code cesse aussitôt de fonctionner.",
    'perk.guide.heading': 'Comment servir un investisseur Rozine',
    'perk.guide.step1':
        "Le client scanne le code près de la caisse avec l'application Rozine.",
    'perk.guide.step2':
        "Son téléphone devient vert et affiche l'avantage, la date du jour et une horloge qui bouge. Une capture d'écran ne bouge pas.",
    'perk.guide.step3': "Accordez la remise affichée à l'écran.",
    'perk.guide.step4':
        'Touchez « Remise appliquée » sur son téléphone, ou demandez-lui de le faire.',
    'perk.guide.questions': 'Des questions ? Appelez le {phone}.',
    'perk.guide.questions_none': 'Des questions ? Demandez au propriétaire.',
    'perk.scan.title': 'Utiliser un avantage',
    'perk.scan.back': 'Retour',
    'perk.scan.none':
        'Vous ne détenez aucun billet de trésorerie avec un avantage pour le moment.',
    'perk.scan.left': '{left} sur {count} utilisations restantes ce mois-ci',
    'perk.scan.camera': 'Vue de la caméra pour le code de caisse',
    'perk.scan.start': 'Scanner le code de caisse',
    'perk.scan.check_in': 'Utiliser mon avantage',
    'perk.scan.checking': 'Vérification…',
    'perk.scan.choose': 'Quel avantage voulez-vous utiliser ?',
    'perk.scan.refused.code':
        "Ce code de caisse n'est pas actif. Demandez le code actuel au caissier.",
    'perk.scan.refused.far':
        "Vous devez être sur place pour utiliser l'avantage. Rapprochez-vous et réessayez.",
    'perk.scan.refused.not_held':
        'Vous ne détenez aucun billet de trésorerie avec un avantage dans cette entreprise.',
    'perk.scan.refused.no_uses':
        'Vous avez utilisé toutes vos utilisations ce mois-ci. Elles reviennent le 1er.',
    'perk.scan.refused.paused': 'Cet avantage est suspendu pour le moment.',
    'perk.scan.refused.location':
        'Impossible de lire votre position. Activez la localisation pour ce site et réessayez.',
    'perk.scan.refused.camera':
        "Impossible d'ouvrir la caméra. Autorisez l'accès et réessayez.",
    'perk.scan.refused.not_ours': "Ce n'est pas un code de caisse Rozine.",
    'perk.scan.refused.other': 'Un problème est survenu. Réessayez.',
    'perk.use.title': 'Avantage investisseur',
    'perk.use.count': 'Utilisation {number} sur {count} ce mois-ci',
    'perk.use.clock': 'Horloge en direct',
    'perk.use.cashier':
        'Caissier : accordez cette remise, puis touchez ci-dessous.',
    'perk.use.apply': 'Remise appliquée',
    'perk.use.applied': 'Remise appliquée. Merci !',
    'perk.use.done': 'Terminé',
    'perk.counter.open': 'Codes de caisse des avantages',
    'perk.scan.open': 'Utiliser un avantage en caisse',
    'perk.scan.paused': 'Suspendu pour le moment',
    'perk.scan.refused.barred':
        'Les avantages vous sont fermés pour le moment après des signalements non retenus.',
    'perk.claim.open': 'Avantage refusé ?',
    'perk.claim.title': 'Avantage non honoré',
    'perk.claim.intro':
        "Signalez-le si le caissier a refusé la remise. Vous pouvez le signaler jusqu'au {time}.",
    'perk.claim.note': 'Note (facultatif)',
    'perk.claim.send': 'Signaler',
    'perk.claim.failed': "L'envoi a échoué. Réessayez.",
    'perk.log.title': 'Vos utilisations',
    'perk.log.open': 'Ouvrir',
    'perk.log.status.open': 'Ouverte',
    'perk.log.status.applied': 'Appliquée',
    'perk.log.status.not_closed': 'Non clôturée',
    'perk.log.status.claimed': 'Signalée',
    'perk.log.status.restored': 'Rendue',
    'perk.log.status.upheld': 'Retenue',
    'perk.log.status.not_upheld': 'Non retenue',
    'perk.log.explain.open': 'Cette utilisation est encore ouverte.',
    'perk.log.explain.not_closed':
        "Le caissier n'a jamais touché « Remise appliquée », et le délai de 2 heures pour le signaler est passé.",
    'perk.log.explain.claimed':
        "Vous avez signalé cette utilisation. Elle est enregistrée et le partenaire d'audit la vérifie à la prochaine visite.",
    'perk.log.explain.restored':
        'Vous avez signalé cette utilisation, et elle vous a été rendue.',
    'perk.log.explain.upheld':
        "Le partenaire d'audit a retenu votre signalement.",
    'perk.log.explain.not_upheld':
        "Le partenaire d'audit n'a pas retenu votre signalement.",
    'perk.owner.title': "Utilisations de l'avantage",
    'perk.owner.month': 'Mois',
    'perk.owner.paused':
        "Votre avantage est suspendu après les signalements de trois investisseurs ce mois-ci. Votre partenaire d'audit le rétablit à la prochaine visite, une fois le personnel informé et le code affiché.",
    'perk.owner.totals':
        '{uses} utilisations · {applied} marquées « Remise appliquée »',
    'perk.owner.by_hour': 'Par heure',
    'perk.owner.by_day': 'Par jour',
    'perk.owner.claims': "Signalements d'avantage non honoré",
    'perk.owner.no_claims': 'Aucun signalement ce mois-ci.',
    'perk.owner.claim': '{place} · {time}',
    'perk.owner.answered': 'Réponse : {answer}',
    'perk.owner.answer_until': "Vous pouvez répondre jusqu'au {time}.",
    'perk.owner.answer_label': 'Votre réponse',
    'perk.owner.answer_hint': 'Par exemple, reçu n° 4471',
    'perk.owner.answer': 'Envoyer la réponse',
    'auditor.perk_check.title': "Contrôle de l'avantage",
    'auditor.perk_check.intro':
        'Marquez chaque signalement Retenu ou Non retenu, et vérifiez que le code de caisse est affiché à chaque lieu.',
    'auditor.perk_check.note': "Note de l'investisseur : {note}",
    'auditor.perk_check.no_answer': "L'entreprise n'a pas répondu.",
    'auditor.perk_check.upheld': 'Retenu',
    'auditor.perk_check.not_upheld': 'Non retenu',
    'auditor.perk_check.paused':
        'Avantage suspendu depuis le {time} après les signalements de trois investisseurs.',
    'auditor.perk_check.ended':
        'Avantage terminé après une seconde suspension.',
    'auditor.perk_check.briefed': "Le personnel est informé de l'avantage",
    'auditor.perk_check.displayed':
        'Le code de caisse est affiché à chaque lieu',
    'auditor.perk_check.resume': 'Lever la suspension',
    'auditor.perk_check.resume_hint':
        'Les utilisations reprennent le 1er du mois prochain.',
    'auditor.perk_check.failed': "Cela n'a pas abouti. Réessayez.",
    'business.grow.wait.REPEAT_NOTE_OUTSTANDING':
        "Votre prochaine levée s'ouvre une fois votre billet de trésorerie actuel remboursé. Une entreprise qui paie chaque échéance à temps peut l'ouvrir pendant le dernier mois du billet de trésorerie.",
    'business.grow.wait.REPEAT_WAIT_LATE_REPAYMENT':
        'Une échéance de votre dernier billet de trésorerie a été payée en retard : votre prochaine levée attend 30 jours après le remboursement complet.',
    'business.grow.wait.REPEAT_WAIT_FAILED_RAISE':
        "Votre dernière levée n'a pas été complétée à temps : votre prochaine levée attend 60 jours.",
    'business.grow.wait.from': 'Vous pourrez postuler à partir du {date}.',
    'business.apply.outcome.refused.REPEAT_NOTE_OUTSTANDING':
        "Votre prochaine levée s'ouvre une fois votre billet de trésorerie actuel remboursé, ou pendant son dernier mois si chaque échéance a été payée à temps.",
    'business.apply.outcome.refused.REPEAT_WAIT_LATE_REPAYMENT':
        'Une échéance de votre dernier billet de trésorerie a été payée en retard : votre prochaine levée attend 30 jours après le remboursement complet.',
    'business.apply.outcome.refused.REPEAT_WAIT_FAILED_RAISE':
        "Votre dernière levée n'a pas été complétée à temps : votre prochaine levée attend 60 jours.",
    'investor.portfolio.title': 'Portefeuille',
    'investor.portfolio.view.label': 'Afficher en',
    'investor.portfolio.view.list': 'Liste',
    'investor.portfolio.view.map': 'Carte',
    'investor.map.region': 'Carte de vos entreprises au Rwanda',
    'investor.map.filters': 'Afficher sur la carte',
    'investor.map.filter.all': 'Toutes',
    'investor.map.filter.mine': 'Mes entreprises',
    'investor.map.filter.raising': 'En levée',
    'investor.map.loading': 'Chargement de la carte…',
    'investor.map.empty.mine':
        'Vous ne détenez encore aucun billet de trésorerie d’une entreprise visible sur la carte.',
    'investor.map.empty.raising':
        'Aucune entreprise visible sur la carte ne lève de fonds en ce moment.',
    'investor.map.empty.all': 'Aucune entreprise n’est encore sur la carte.',
    'investor.map.cluster': '{count} entreprises ici. Zoomer',
    'investor.map.close': 'Fermer',
    'investor.map.held': 'Vous détenez',
    'investor.map.next_payout': 'Prochain versement',
    'investor.map.view_holding': 'Voir la détention',
    'investor.map.directions': 'Itinéraire',
    'investor.map.directions_to': 'Itinéraire vers {site}',
    'investor.map.district_only':
        'Cette entreprise n’affiche que son district, pas son adresse exacte.',
    'investor.map.rate': 'Rendement',
    'investor.map.term': 'Durée',
    'investor.map.months': '{count} mois',
    'investor.map.filled': 'Rempli',
    'investor.map.time_left': 'Temps restant',
    'investor.map.invest': 'Investir',
    'investor.map.invest_again': 'Investir dans la nouvelle levée',
    'investor.map.prospectus': 'Lire le prospectus',
    'investor.portfolio.tabs': 'Avoirs',
    'investor.portfolio.tab.active': 'Actifs',
    'investor.portfolio.tab.matured': 'Échus',
    'investor.portfolio.tab.secondary': 'Secondaire',
    'investor.portfolio.tab.saved': 'Enregistrés',
    'investor.portfolio.invested_line': 'Investi RWF {amount}',
    'investor.portfolio.matures_line':
        'Échéance {date} · {made}/{total} versements',
    'investor.portfolio.details': 'Détails',
    'investor.lot.price_paid': 'PRIX PAYÉ',
    'investor.lot.per_unit': '{price} par montant minimum',
    'investor.lot.units_held': 'MONTANTS MIN. DÉTENUS',
    'investor.lot.bought_on': 'Acheté le {date}',
    'investor.lot.received': 'REÇU À CE JOUR',
    'investor.lot.payments': '{made}/{total} paiements',
    'investor.lot.next_payment': 'PROCHAIN PAIEMENT',
    'investor.lot.no_next': 'Aucun paiement à venir',
    'investor.lot.matures': 'Échéance le {date}',
    'investor.lot.repaid': 'Remboursé en totalité',
    'investor.lot.schedule': 'Échéancier',
    'investor.lot.instalment': 'Paiement {index}',
    'investor.lot.status.paid': 'Payé le {date}',
    'investor.lot.status.before_purchase': 'Versé au vendeur',
    'investor.lot.status.upcoming': 'Dû le {date}',
    'investor.lot.resell': 'Revendre sur le marché',
    'investor.portfolio.bought.title': 'Achetées sur le marché',
    'investor.portfolio.bought.line': {
        one: '{count} × montant minimum à {price} · acheté le {date}',
        other: '{count} × montant minimum à {price} chacun · acheté le {date}',
    },
    'investor.portfolio.see_all': 'Voir les {count} autres ›',
    'investor.portfolio.empty.active.title': "Aucun avoir pour l'instant",
    'investor.portfolio.empty.active.body':
        'Les billets de trésorerie achetés apparaissent ici avec leurs versements et rapports.',
    'investor.portfolio.empty.active.awaiting':
        'Vos billets de trésorerie apparaîtront ici dans vos avoirs une fois émis, après le décaissement.',
    'investor.portfolio.empty.matured.title': "Rien pour l'instant",
    'investor.portfolio.empty.matured.body':
        'Les avoirs de cette catégorie apparaîtront ici.',
    'investor.portfolio.empty.secondary.title': "Rien pour l'instant",
    'investor.portfolio.empty.secondary.body':
        'Les avoirs de cette catégorie apparaîtront ici.',
    'investor.portfolio.empty.saved.title':
        'Aucune opération enregistrée pour le moment',
    'investor.portfolio.browse_deals': 'Voir les opportunités',
    'investor.portfolio.total_value': 'VALEUR TOTALE',
    'investor.portfolio.businesses_one': '1 entreprise',
    'investor.portfolio.businesses': '{count} entreprises',
    'investor.portfolio.invested': 'INVESTI',
    'investor.portfolio.total_gain': 'GAIN TOTAL',
    'investor.portfolio.this_month': 'CE MOIS',
    'investor.portfolio.projected': 'PRÉVU · 3 PROCHAINS MOIS',
    'investor.portfolio.next_payout': 'Prochain : {amount} · {month}',
    'investor.portfolio.avg_month': 'MOY. / MOIS',
    'investor.portfolio.upcoming': 'VERSEMENTS À VENIR · RWF',
    'investor.portfolio.pays_one': '{count} entreprise paie ce mois-ci',
    'investor.portfolio.pays_other': '{count} entreprises paient ce mois-ci',
    'investor.portfolio.upcoming_note':
        'Touchez un mois pour voir quelles entreprises vous paient. Le total baisse à mesure que les billets de trésorerie arrivent à échéance.',
    'investor.portfolio.diversification': 'DIVERSIFICATION PAR SECTEUR',
    'investor.portfolio.risk_balance': 'ÉQUILIBRE DES RISQUES',
    'investor.portfolio.concentrated': 'Position concentrée',
    'investor.portfolio.concentrated_body':
        "{name} représente {pct} % de votre capital investi. Répartir sur plus d'entreprises réduit votre exposition si l'une sous-performe.",
    'investor.portfolio.browse': 'Diversifier',
    'investor.portfolio.balanced': 'Bien diversifié',
    'investor.portfolio.balanced_body':
        'Votre capital est réparti sur plusieurs entreprises sans position dominante. Continuez ainsi.',
    'investor.portfolio.balanced_count':
        'Votre capital est réparti sur {count} entreprises sans position dominante. Continuez ainsi.',
    'investor.portfolio.idle': 'INUTILISÉ SUR LE PORTEFEUILLE',
    'investor.portfolio.idle_body':
        'Investissez-le dans un nouveau billet de trésorerie.',
    'investor.portfolio.reinvest': 'Réinvestir ›',
    'investor.holding.frozen_title': 'Ce billet de trésorerie est gelé',
    'investor.holding.frozen_body':
        "Rozine a gelé ce billet de trésorerie le temps d'un examen. Les versements reprennent à sa levée ; votre créance reste inchangée.",
    'investor.holding.latest_report': 'Dernier rapport',
    'investor.holding.latest_report_month': 'Rapport de {month}',
    'investor.holding.on_watch': 'Sous surveillance · en cours d’examen',
    'investor.monthly.summary.verified':
        'Vérifié · les chiffres correspondent aux relevés',
    'investor.monthly.summary.difference':
        "À surveiller · l'Audit Partner a relevé un écart",
    'investor.monthly.summary.suspended':
        "À surveiller · activité suspendue lors de l'audit",
    'investor.monthly.summary.restricted':
        "À surveiller · activité restreinte lors de l'audit",
    'investor.holding.on_plan': 'Conforme au plan',
    'investor.holding.invested': 'INVESTI',
    'investor.holding.expected_profit': 'PROFIT ATTENDU',
    'investor.holding.yield': 'Rendement de {rate} %',
    'investor.holding.total_at_maturity': "TOTAL À L'ÉCHÉANCE",
    'investor.holding.principal_yield': 'Capital + rendement',
    'investor.holding.received': 'REÇU À CE JOUR',
    'investor.holding.payments': '{made}/{total} versements',
    'investor.holding.due.today': 'Aujourd’hui',
    'investor.holding.due.tomorrow': 'Demain',
    'investor.holding.due.in_days': 'dans {count} jours',
    'investor.holding.next_payment': 'PROCHAIN VERSEMENT',
    'investor.holding.no_next.matured': 'Entièrement remboursé',
    'investor.holding.no_next.paused': 'Suspendu',
    'investor.holding.on_time': 'PONCTUALITÉ',
    'investor.holding.all_on_time': 'Tous à temps',
    'investor.holding.late_one': '{count} versement en retard',
    'investor.holding.late_other': '{count} versements en retard',
    'investor.holding.rating': 'NOTE INTERNE',
    'investor.holding.out_of_five': 'sur 5',
    'investor.holding.repaid': 'REMBOURSÉ',
    'investor.holding.month_left_one': '{count} mois restant',
    'investor.holding.month_left_other': '{count} mois restants',
    'investor.holding.rating_changed': 'La note interne a changé',
    'investor.holding.rating_changed_body':
        'Noté {from} lors de votre investissement · maintenant {to}',
    'investor.holding.rating_changed_note':
        'Les notes se mettent à jour à chaque rapport mensuel audité.',
    'investor.holding.plan_title': 'Un versement reporté',
    'investor.holding.plan_state.on_track': 'En bonne voie',
    'investor.holding.plan_state.off_track': 'En retard sur le plan',
    'investor.holding.plan_body':
        "{name} nous a prévenus avant l'échéance. Vérifié par rapport aux chiffres audités, approuvé, et sa note interne a baissé d'un cran.",
    'investor.holding.plan_reason': 'Motif invoqué',
    'investor.holding.plan_arrives': 'Arrivée des fonds',
    'investor.holding.plan_deferred': 'Reporté',
    'investor.holding.delayed': 'Paiement en retard',
    'investor.holding.defaulted': 'Paiements en défaut',
    'investor.holding.days_overdue': '{count} jours de retard',
    'investor.holding.in_recovery': 'EN RECOUVREMENT',
    'investor.holding.arrears_body':
        'Le dernier versement mensuel de {name} est en retard. Sa note interne Rozine a été ajustée et notre équipe de recouvrement est mobilisée.',
    'investor.holding.step.missed.title': 'Paiement manqué',
    'investor.holding.step.missed.body':
        'Les systèmes automatiques ont signalé un retard.',
    'investor.holding.step.contacted.title': 'Entreprise contactée',
    'investor.holding.step.contacted.body':
        'Rozine a pris contact et confirmé la cause.',
    'investor.holding.step.plan.title': 'Plan de recouvrement convenu',
    'investor.holding.step.plan.body':
        'Un calendrier de rattrapage est en cours de finalisation.',
    'investor.holding.step.resume.title': 'Reprise des remboursements',
    'investor.holding.step.resume.body':
        'Les versements mensuels normaux reprennent.',
    'investor.holding.claim_note':
        "Votre capital reste une créance sur l'entreprise. Rozine poursuit le recouvrement pour vous.",
    'investor.holding.photos': 'PHOTOS',
    'investor.holding.progress': 'AVANCEMENT DU REMBOURSEMENT',
    'investor.holding.payments_made': '{made} versements sur {total}',
    'investor.holding.investors': '{count} investisseurs',
    'investor.holding.updates': 'RAPPORTS MENSUELS',
    'investor.wallet.sale_proceeds.title': 'Produit des ventes',
    'investor.wallet.sale_proceeds.body':
        'L’argent de vos ventes de parts sur le marché secondaire reste ici, à part de votre portefeuille principal, pour qu’il ne soit jamais investi sans votre choix. Transférez-le vers votre portefeuille principal ou retirez-le vers votre compte.',
    'investor.wallet.sale_proceeds.move':
        'Tout transférer vers le portefeuille principal',
    'investor.wallet.sale_proceeds.withdraw': 'Retirer vers mon compte',
    'investor.wallet.title': 'Portefeuille',
    'investor.wallet.available': 'SOLDE DISPONIBLE',
    'investor.wallet.status.active': 'Actif',
    'investor.wallet.status.restricted': 'Restreint',
    'investor.wallet.pending_withdrawal': 'Retrait de {amount} en attente',
    'investor.wallet.instant': 'Disponible immédiatement pour investir',
    'investor.wallet.rozine_wallet': 'Portefeuille Rozine',
    'investor.wallet.deposit': 'Déposer',
    'investor.wallet.withdraw': 'Retirer',
    'investor.wallet.panel.deposit': "Ajouter de l'argent",
    'investor.wallet.panel.withdraw': 'Retirer',
    'investor.wallet.amount': 'MONTANT',
    'investor.wallet.method': 'MOYEN DE PAIEMENT',
    'investor.wallet.method_to': 'MOYEN DE PAIEMENT',
    'investor.wallet.fee': 'Frais de traitement',
    'investor.wallet.result.deposit': 'Nouveau solde disponible',
    'investor.wallet.result.withdraw': 'Vous recevez',
    'investor.wallet.confirm.deposit': 'Confirmer le dépôt',
    'investor.wallet.confirm.withdraw': 'Confirmer le retrait',
    'investor.wallet.sending.deposit': 'Envoi du dépôt…',
    'investor.wallet.sending.withdraw': 'Envoi du retrait…',
    'investor.wallet.done.deposit.pending':
        'Dépôt de {amount} demandé. Nous le créditerons dès que {method} le confirmera.',
    'investor.wallet.done.deposit.succeeded':
        '{amount} depuis {method} est maintenant dans votre portefeuille.',
    'investor.wallet.done.deposit.failed':
        "Le dépôt de {amount} depuis {method} n'a pas abouti. Rien n'a été crédité.",
    'investor.wallet.done.withdraw.pending':
        'Retrait de {amount} vers {method} demandé. Il sera versé dès que {method} le confirmera.',
    'investor.wallet.done.withdraw.succeeded':
        '{amount} a été versé sur {method}.',
    'investor.wallet.done.withdraw.failed':
        "Le retrait de {amount} vers {method} n'a pas abouti. L'argent est de retour dans votre portefeuille.",
    'investor.wallet.c3.credited': 'Crédité',
    'investor.wallet.c3.debited': 'Payé',
    'investor.wallet.processing': 'Envoi…',
    'investor.wallet.refusal.TRADE_BELOW_MINIMUM':
        'Saisissez au moins le montant minimum',
    'investor.wallet.refusal.INSUFFICIENT_AVAILABLE_FUNDS':
        'Le montant dépasse votre solde disponible',
    'investor.wallet.refusal.DAILY_LIMIT':
        'Dépasse le plafond de retrait journalier',
    'investor.wallet.refusal.RESTRICTION_ACTIVE':
        'Les retraits sont suspendus sur ce compte. Contactez le support.',
    'investor.wallet.no_methods': 'Aucun compte de versement lié.',
    'investor.wallet.link_account': 'Lier un compte',
    'investor.wallet.earn.title': 'Historique des gains',
    'investor.wallet.earn.subtitle': 'Intérêts perçus et capital remboursé.',
    'investor.wallet.earn.from': 'Date de début',
    'investor.wallet.earn.to': 'au',
    'investor.wallet.earn.to_date': 'Date de fin',
    'investor.wallet.earn.ranges': 'Période des gains',
    'investor.wallet.earn.range.3m': '3 mois',
    'investor.wallet.earn.range.6m': '6 mois',
    'investor.wallet.earn.range.12m': '12 mois',
    'investor.wallet.earn.range.ytd': 'Cette année',
    'investor.wallet.earn.interest': 'INTÉRÊTS',
    'investor.wallet.earn.received': 'REÇU',
    'investor.wallet.earn.payouts': 'VERSEMENTS',
    'investor.wallet.earn.avg': 'MOY. / MOIS',
    'investor.wallet.earn.month': 'MOIS',
    'investor.wallet.earn.paid': 'PAYÉS',
    'investor.wallet.earn.total': 'TOTAL REÇU',
    'investor.wallet.earn.empty': 'Aucun versement entre ces dates.',
    'investor.wallet.tx.title': 'Historique des transactions',
    'investor.wallet.tx.title_short': 'Transactions',
    'investor.wallet.tx.export': 'Exporter',
    'investor.wallet.tx.pdf': 'Télécharger le PDF',
    'investor.wallet.tx.csv': 'Télécharger le CSV',
    'investor.wallet.tx.ranges': 'Période des transactions',
    'investor.wallet.tx.range.today': "Aujourd'hui",
    'investor.wallet.tx.range.7d': '7 jours',
    'investor.wallet.tx.range.30d': '30 jours',
    'investor.wallet.tx.range.all': 'Tout',
    'investor.wallet.tx.kind.deposit': 'Dépôt · {counterparty}',
    'investor.wallet.tx.kind.withdrawal': 'Retrait · {counterparty}',
    'investor.wallet.tx.kind.investment': 'Investissement · {counterparty}',
    'investor.wallet.tx.kind.payout': 'Versement · {counterparty}',
    'investor.wallet.tx.kind.refund': 'Remboursement · {counterparty}',
    'investor.wallet.tx.kind.fee': 'Frais · {counterparty}',
    'investor.wallet.tx.status.completed': 'Terminé',
    'investor.wallet.tx.status.pending': 'En attente',
    'investor.wallet.tx.status.failed': 'Échoué',
    'investor.wallet.tx.empty': 'Aucune transaction sur cette période.',
    'investor.wallet.receipt.label': 'Reçu de transaction',
    'investor.wallet.receipt.kind.deposit': 'Dépôt',
    'investor.wallet.receipt.kind.withdrawal': 'Retrait',
    'investor.wallet.receipt.kind.investment': 'Investissement',
    'investor.wallet.receipt.kind.payout': 'Remboursement mensuel',
    'investor.wallet.receipt.kind.refund': 'Remboursement',
    'investor.wallet.receipt.kind.fee': 'Frais',
    'investor.wallet.receipt.amount': 'MONTANT',
    'investor.wallet.receipt.status': 'Statut',
    'investor.wallet.receipt.type': 'Type',
    'investor.wallet.receipt.credit': 'Crédit',
    'investor.wallet.receipt.debit': 'Débit',
    'investor.wallet.receipt.when': 'Date et heure',
    'investor.wallet.receipt.transaction_id': 'N° de transaction',
    'investor.wallet.receipt.reference': 'Référence',
    'investor.wallet.receipt.before': 'Solde avant',
    'investor.wallet.receipt.after': 'Solde après',
    'investor.wallet.receipt.gross': 'Montant brut',
    'investor.wallet.receipt.fee': 'Frais de traitement',
    'investor.wallet.receipt.net': 'Net reçu',
    'investor.wallet.receipt.principal': 'Capital remboursé',
    'investor.wallet.receipt.return': 'Rendement versé',
    'investor.wallet.receipt.payout_fee': 'Frais investisseur (1 %)',
    'investor.wallet.receipt.done': 'Terminé',
    'investor.profile.title': 'Profil',
    'investor.profile.menu': 'Menu du profil',
    'investor.profile.kyc.verified': '✓ KYC vérifié',
    'investor.profile.kyc.pending': 'Vérification en cours',
    'investor.profile.kyc.unverified': 'Non vérifié',
    'investor.profile.kyc.expired': 'Document expiré',
    'investor.profile.type.individual': 'Particulier',
    'investor.profile.type.institution': 'Institution',
    'investor.profile.support.label': 'Assistance',
    'investor.profile.support.title': 'Contacter l’assistance Rozine',
    'investor.profile.support.sub':
        'Posez une question ou déposez une réclamation. L’équipe répond dans le centre d’aide.',
    'investor.profile.support.message': 'Écrire',
    'investor.profile.member_since': 'Membre depuis {date}',
    'investor.profile.item.linked': 'Comptes liés',
    'investor.profile.item.statements': 'Relevés et impôts',
    'investor.profile.item.alerts': 'Notifications',
    'investor.nearby.settings.switch':
        'Me prévenir quand je suis près d’une entreprise où j’ai investi',
    'investor.nearby.settings.consent':
        'Activé, ce téléphone compare sa propre position aux adresses vérifiées des entreprises que vous détenez et qui affichent un repère exact. Rozine apprend seulement près de quelle entreprise vous étiez et quand, jamais où vous êtes, et ne garde aucune position. Désactiver supprime ces adresses de ce téléphone.',
    'investor.nearby.settings.limits':
        'Vous recevez au plus une alerte par jour, et au plus deux pour la même entreprise sur 7 jours.',
    'investor.nearby.settings.open_only':
        'Dans l’application web, les alertes n’apparaissent que lorsque Rozine est ouvert.',
    'investor.nearby.settings.on_since': 'Activé depuis le {date}.',
    'investor.nearby.settings.off': 'Désactivé.',
    'investor.nearby.settings.saving': 'Enregistrement…',
    'investor.nearby.settings.denied':
        'La localisation est bloquée pour Rozine sur ce téléphone. Autorisez-la dans les réglages du navigateur, puis réactivez les alertes.',
    'investor.nearby.settings.unsupported':
        'Ce navigateur ne peut pas partager sa position : les alertes de proximité ne fonctionnent pas ici.',
    'investor.nearby.settings.failed':
        'Nous n’avons pas pu enregistrer votre choix. Réessayez.',
    'investor.nearby.alert':
        'Vous êtes à {distance} m de {name}, une de vos entreprises.',
    'investor.nearby.perk': {
        one: 'Votre remise d’investisseur est valable ici ({offer}) : {count} utilisation restante ce mois-ci.',
        other: 'Votre remise d’investisseur est valable ici ({offer}) : {count} utilisations restantes ce mois-ci.',
    },
    'investor.nearby.open': 'Ouvrir',
    'investor.nearby.dismiss': 'Ignorer',
    'investor.profile.item.automation': 'Investissement automatique',
    'investor.profile.item.verification': "Vérification d'identité",
    'investor.profile.item.terms': 'Conditions générales',
    'investor.profile.item.privacy': 'Note de confidentialité',
    'investor.profile.item.disclaimers': 'Avertissements',
    'investor.profile.item.personal': 'Informations personnelles',
    'investor.profile.item.plan': 'Rozine Plus · comment le débloquer',
    'investor.profile.item.security': 'Centre de sécurité',
    'investor.profile.item.help': "Centre d'aide",
    'investor.profile.plan_title': 'Rozine Plus',
    'investor.profile.personal.name': 'NOM COMPLET',
    'investor.profile.personal.email': 'E-MAIL',
    'investor.profile.personal.phone': 'TÉLÉPHONE',
    'investor.profile.personal.id_type': 'TYPE DE PIÈCE',
    'investor.profile.personal.id_number': 'NUMÉRO DE PIÈCE',
    'investor.profile.personal.passport_number': 'NUMÉRO DE PASSEPORT',
    'investor.profile.personal.address': 'ADRESSE',
    'investor.profile.personal.country': 'PAYS',
    'investor.profile.personal.country_unknown': 'Inconnu',
    'investor.profile.personal.province': 'PROVINCE',
    'investor.profile.personal.district': 'DISTRICT',
    'investor.profile.personal.sector': 'SECTEUR',
    'investor.profile.personal.cell': 'CELLULE',
    'investor.profile.personal.under_review': "En cours d'examen",
    'investor.profile.personal.not_provided': 'Non renseigné',
    'investor.profile.security.two_factor': 'Authentification à deux facteurs',
    'investor.profile.security.two_factor_on':
        "Activée · code d'une application d'authentification à la connexion",
    'investor.profile.security.login_alerts': 'Alertes de connexion',
    'investor.profile.security.login_alerts_hint':
        "M'envoyer un e-mail lors d'une connexion depuis un nouvel appareil",
    'investor.profile.security.two_factor_off':
        "Désactivée · ajoutez un code d'application d'authentification à la connexion",
    'investor.profile.security.password': 'Changer le mot de passe',
    'investor.profile.pending.plan_title':
        "Rozine Plus n'est pas encore ouvert",
    'investor.profile.pending.plan_body':
        "Ses paliers et ses frais sont encore en cours de définition. D'ici là, vous investissez opération par opération, aux conditions affichées pour chacune.",
    'investor.help.intro':
        'Les réponses aux questions que les investisseurs posent le plus. Touchez une carte pour lire la réponse complète.',
    'support.help.updated': 'Mis à jour le {date}',
    'support.help.updated_long': 'Dernière mise à jour le {date}',
    'support.help.count': {
        one: '{count} réponse',
        other: '{count} réponses',
    },
    'support.help.still_title': 'Besoin d’aide supplémentaire ?',
    'support.help.still_body':
        'Écrivez-nous. Nous accusons réception de chaque message sous 4 heures.',
    'support.help.still_action': 'Écrire au support',
    'investor.deals.nudge.tag': 'Continuez à apprendre',
    'investor.deals.nudge.title': 'Reprendre l’Académie de l’investisseur',
    'investor.deals.nudge.body':
        '{done} leçons terminées sur {total}. Reprenez là où vous vous êtes arrêté.',
    'investor.deals.nudge.later': 'Plus tard',
    'investor.deals.nudge.continue': 'Continuer',
    'investor.academy.title': 'Académie de l’investisseur',
    'investor.academy.learning': 'Apprendre',
    'investor.academy.summary_start':
        'Découvrez le fonctionnement des billets de trésorerie Rozine',
    'investor.academy.summary_resume': 'Reprenez là où vous vous êtes arrêté',
    'investor.academy.summary_done': 'Toutes les leçons sont terminées',
    'investor.academy.done_count': '{done} leçons sur {total} terminées',
    'investor.academy.tracks': '{count} parcours',
    'investor.academy.intro':
        'De courtes leçons sur le fonctionnement des billets de trésorerie, des notes internes et des remboursements. Votre progression est enregistrée sur cet appareil uniquement.',
    'investor.academy.group.basics': 'Les bases de Rozine',
    'investor.academy.group.mission': 'Notre mission',
    'investor.academy.group.investing': 'Investir : les bases',
    'investor.academy.group.rozine': 'Investir sur Rozine',
    'investor.academy.group_progress': '{done}/{total} terminées',
    'investor.academy.status.start': 'Commencer',
    'investor.academy.status.progress': '{done}/{total}',
    'investor.academy.status.done': 'Terminé ✓',
    'investor.academy.close': 'Fermer la leçon',
    'investor.academy.progress': 'Progression de la leçon',
    'investor.academy.step': '{step} sur {total}',
    'investor.academy.got_it': 'Compris',
    'investor.academy.quick_check': 'Petit test',
    'investor.academy.correct': 'Bonne réponse',
    'investor.academy.correct_body': 'C’est exact. Passons à la suite.',
    'investor.academy.wrong': 'Pas tout à fait',
    'investor.academy.wrong_body':
        'Relisez ce thème : il revient une fois avant la fin de la leçon.',
    'investor.academy.next': 'Suivant',
    'investor.academy.finish': 'Terminer',
    'investor.academy.done_title': 'Leçon terminée',
    'investor.academy.done_body': 'Vous avez terminé « {lesson} ».',
    'investor.academy.partial_title': 'Pas encore tout à fait',
    'investor.academy.partial_body':
        'Vous avez réussi {passed} des {total} vérifications rapides de {lesson}. Reprenez la leçon pour la terminer.',
    'investor.academy.partial_retry': 'Reprendre la leçon',
    'investor.academy.done_cta': 'Retour à l’Académie',
    'investor.academy.lesson.notes.title': 'Les billets de trésorerie Rozine',
    'investor.academy.lesson.notes.sub':
        'Ce que vous achetez et comment il rapporte',
    'investor.academy.lesson.notes.topic1.title':
        'Qu’est-ce qu’un billet de trésorerie ?',
    'investor.academy.lesson.notes.topic1.body':
        'Un billet de trésorerie est un prêt court à une entreprise rwandaise vérifiée, avec un montant minimum d’investissement de 5 000 RWF. L’entreprise rembourse votre principal et un rendement fixe sur 3 à 6 mois.',
    'investor.academy.lesson.notes.topic1.q':
        'Acheter un billet de trésorerie, c’est…',
    'investor.academy.lesson.notes.topic1.option1':
        'Prêter à une entreprise vérifiée contre un rendement fixe',
    'investor.academy.lesson.notes.topic1.option2':
        'Acheter des actions de Rozine',
    'investor.academy.lesson.notes.topic1.option3':
        'Recevoir une prime quoi qu’il arrive',
    'investor.academy.lesson.notes.topic2.title': 'Rendement et remboursement',
    'investor.academy.lesson.notes.topic2.body':
        'Chaque offre indique son rendement total et sa durée. L’entreprise rembourse par mensualités égales, et votre part de chacune est créditée sur votre portefeuille, moins les frais de Rozine sur la part de rendement.',
    'investor.academy.lesson.notes.topic2.q': 'Votre rendement est versé…',
    'investor.academy.lesson.notes.topic2.option1':
        'En une seule fois après un an',
    'investor.academy.lesson.notes.topic2.option2':
        'Chaque mois, pendant la durée du billet de trésorerie',
    'investor.academy.lesson.notes.topic2.option3':
        'Seulement si vous le demandez',
    'investor.academy.lesson.wallet.title': 'Votre portefeuille Rozine',
    'investor.academy.lesson.wallet.sub': 'Dépôts, versements et retraits',
    'investor.academy.lesson.wallet.topic1.title':
        'Disponible, réservé et engagé',
    'investor.academy.lesson.wallet.topic1.body':
        'L’argent disponible peut être investi ou retiré. L’argent réservé pour un paiement, ou engagé dans une levée que vous avez rejointe, est mis de côté jusqu’à ce que la levée soit complète ou remboursée.',
    'investor.academy.lesson.wallet.topic1.q':
        'L’argent engagé dans une levée est…',
    'investor.academy.lesson.wallet.topic1.option1': 'Retirable à tout moment',
    'investor.academy.lesson.wallet.topic1.option2': 'Perdu définitivement',
    'investor.academy.lesson.wallet.topic1.option3':
        'Mis de côté jusqu’à ce que la levée soit complète ou remboursée',
    'investor.academy.lesson.wallet.topic2.title': 'Être payé',
    'investor.academy.lesson.wallet.topic2.body':
        'Les versements arrivent sur votre portefeuille à chaque échéance. Vous pouvez les placer dans une autre levée ouverte ou les retirer vers un compte vérifié à votre nom.',
    'investor.academy.lesson.wallet.topic2.q':
        'Quand une entreprise rembourse, l’argent…',
    'investor.academy.lesson.wallet.topic2.option1':
        'Arrive automatiquement sur votre portefeuille',
    'investor.academy.lesson.wallet.topic2.option2':
        'Doit être réclamé dans la journée',
    'investor.academy.lesson.wallet.topic2.option3':
        'Va directement dans un nouveau billet de trésorerie',
    'investor.academy.lesson.rating.title': 'Lire la note interne Rozine',
    'investor.academy.lesson.rating.sub': 'Une catégorie simple',
    'investor.academy.lesson.rating.topic1.title':
        'Ce que signifie la note interne',
    'investor.academy.lesson.rating.topic1.body':
        'Chaque entreprise porte une catégorie simple : Solide, Stable ou En difficulté, issue d’une formule publiée appliquée à des faits vérifiés. Toutes les catégories peuvent lever des fonds, et une catégorie plus risquée paie un taux légèrement plus élevé.',
    'investor.academy.lesson.rating.topic1.q':
        'Une entreprise En difficulté qui passe le test de couverture…',
    'investor.academy.lesson.rating.topic1.option1':
        'Ne peut pas lever de fonds',
    'investor.academy.lesson.rating.topic1.option2':
        'Peut lever des fonds, à un taux légèrement plus élevé',
    'investor.academy.lesson.rating.topic1.option3': 'Est sûre de rembourser',
    'investor.academy.lesson.rating.topic2.title': 'Bien s’en servir',
    'investor.academy.lesson.rating.topic2.body':
        'La note interne est recalculée à chaque rapport mensuel scellé. Une note plus élevée signifie un risque plus faible, pas l’absence de risque : répartissez donc votre argent sur plusieurs billets de trésorerie.',
    'investor.academy.lesson.rating.topic2.q':
        'La note interne sert surtout de…',
    'investor.academy.lesson.rating.topic2.option1': 'Promesse de profit',
    'investor.academy.lesson.rating.topic2.option2':
        'Raison de tout placer dans un seul billet de trésorerie',
    'investor.academy.lesson.rating.topic2.option3':
        'Repère, en plus de la répartition de votre argent',
    'investor.academy.lesson.mission.title': 'Pourquoi Rozine existe',
    'investor.academy.lesson.mission.sub': 'Notre mission et nos valeurs',
    'investor.academy.lesson.mission.topic1.title': 'La mission',
    'investor.academy.lesson.mission.topic1.body':
        'Rozine met en relation des investisseurs ordinaires et des entreprises rwandaises vérifiées qui ont besoin de fonds de roulement, pour que les entreprises locales grandissent et que les investisseurs perçoivent un rendement fixe.',
    'investor.academy.lesson.mission.topic1.q': 'Rozine existe pour…',
    'investor.academy.lesson.mission.topic1.option1':
        'Relier les investisseurs à des entreprises locales vérifiées',
    'investor.academy.lesson.mission.topic1.option2':
        'Négocier des actions étrangères',
    'investor.academy.lesson.mission.topic1.option3': 'Vendre des assurances',
    'investor.academy.lesson.mission.topic2.title': 'La transparence d’abord',
    'investor.academy.lesson.mission.topic2.body':
        'Chaque offre s’appuie sur des relevés bancaires et mobile money vérifiés, une visite indépendante sur site et des rapports mensuels scellés : vous voyez dans quoi vous investissez.',
    'investor.academy.lesson.mission.topic2.q':
        'Rozine appuie chaque offre sur…',
    'investor.academy.lesson.mission.topic2.option1':
        'Les seules promesses de l’entreprise',
    'investor.academy.lesson.mission.topic2.option2':
        'Des relevés vérifiés et des rapports mensuels scellés',
    'investor.academy.lesson.mission.topic2.option3':
        'Un engagement de Rozine à rembourser',
    'investor.academy.lesson.fundamentals.title':
        'Les fondamentaux de l’investissement',
    'investor.academy.lesson.fundamentals.sub': 'Risque et rendement',
    'investor.academy.lesson.fundamentals.topic1.title': 'Risque et rendement',
    'investor.academy.lesson.fundamentals.topic1.body':
        'Un rendement potentiel plus élevé s’accompagne généralement d’un risque plus élevé. Vous pouvez perdre tout ou partie de l’argent investi si une entreprise ne rembourse pas.',
    'investor.academy.lesson.fundamentals.topic1.q':
        'Un rendement potentiel plus élevé s’accompagne en général…',
    'investor.academy.lesson.fundamentals.topic1.option1': 'D’aucun risque',
    'investor.academy.lesson.fundamentals.topic1.option2':
        'D’une promesse de profit',
    'investor.academy.lesson.fundamentals.topic1.option3':
        'D’un risque plus élevé',
    'investor.academy.lesson.fundamentals.topic2.title':
        'Investir avec un plan',
    'investor.academy.lesson.fundamentals.topic2.body':
        'Les billets de trésorerie ne peuvent pas être encaissés avant leur terme : n’investissez que l’argent dont vous n’aurez pas besoin pendant la durée, et décidez à l’avance du montant à placer.',
    'investor.academy.lesson.fundamentals.topic2.q':
        'Avant d’investir, il faut…',
    'investor.academy.lesson.fundamentals.topic2.option1':
        'N’utiliser que l’argent dont vous n’aurez pas besoin pendant la durée',
    'investor.academy.lesson.fundamentals.topic2.option2':
        'Emprunter pour investir davantage',
    'investor.academy.lesson.fundamentals.topic2.option3':
        'Prévoir d’encaisser avant le terme',
    'investor.academy.lesson.diversify.title': 'La diversification',
    'investor.academy.lesson.diversify.sub': 'Répartissez votre argent',
    'investor.academy.lesson.diversify.topic1.title': 'Répartir',
    'investor.academy.lesson.diversify.topic1.body':
        'Répartir votre argent entre plusieurs entreprises réduit l’effet sur votre total d’une entreprise qui paie en retard.',
    'investor.academy.lesson.diversify.topic1.q': 'Diversifier sert surtout à…',
    'investor.academy.lesson.diversify.topic1.option1':
        'Faire rapporter plus chaque billet de trésorerie',
    'investor.academy.lesson.diversify.topic1.option2':
        'Réduire l’effet d’une seule entreprise',
    'investor.academy.lesson.diversify.topic1.option3': 'Supprimer tout risque',
    'investor.academy.lesson.diversify.topic2.title':
        'Varier secteurs et durées',
    'investor.academy.lesson.diversify.topic2.body':
        'Varier les secteurs, les notations et les durées vous évite de dépendre d’un seul choc. Vous ne pouvez détenir qu’une part fixée d’une levée.',
    'investor.academy.lesson.diversify.topic2.q':
        'Varier secteurs et durées vous aide à…',
    'investor.academy.lesson.diversify.topic2.option1':
        'Ne pas dépendre d’un seul choc',
    'investor.academy.lesson.diversify.topic2.option2': 'Payer moins de frais',
    'investor.academy.lesson.diversify.topic2.option3':
        'Détenir plus que votre part limite d’une levée',
    'investor.academy.lesson.deals.title': 'Choisir une offre',
    'investor.academy.lesson.deals.sub': 'Lire la page de l’offre',
    'investor.academy.lesson.deals.topic1.title': 'Ce qu’il faut vérifier',
    'investor.academy.lesson.deals.topic1.body':
        'Sur chaque page d’offre, regardez la note interne, le rendement, la durée, ce qui reste à financer, les chiffres vérifiés et les rapports mensuels scellés avant de vous engager.',
    'investor.academy.lesson.deals.topic1.q': 'Avant d’investir, examinez…',
    'investor.academy.lesson.deals.topic1.option1':
        'Seulement le nom de l’entreprise',
    'investor.academy.lesson.deals.topic1.option2':
        'Le nombre de personnes qui l’ont aimée',
    'investor.academy.lesson.deals.topic1.option3':
        'La note interne, le rendement, la durée et les chiffres vérifiés',
    'investor.academy.lesson.deals.topic2.title': 'Combien vous pouvez placer',
    'investor.academy.lesson.deals.topic2.body':
        'Les billets de trésorerie sont proposés à partir d’un montant minimum d’investissement de 5 000 RWF : vous pouvez donc commencer avec 5 000 RWF. Un investissement ne peut jamais dépasser ce qui reste à financer.',
    'investor.academy.lesson.deals.topic2.q':
        'Le plus petit investissement est…',
    'investor.academy.lesson.deals.topic2.option1': '1 000 000 RWF',
    'investor.academy.lesson.deals.topic2.option2':
        'Le montant minimum d’investissement de 5 000 RWF',
    'investor.academy.lesson.deals.topic2.option3': 'La moitié de la levée',
    'investor.academy.lesson.repayments.title': 'Remboursements et versements',
    'investor.academy.lesson.repayments.sub': 'Comment vous êtes remboursé',
    'investor.academy.lesson.repayments.topic1.title': 'Payé pendant la durée',
    'investor.academy.lesson.repayments.topic1.body':
        'Avant de vous engager, vous voyez les montants des remboursements et la durée. La première mensualité est due un mois complet après le versement effectif des fonds à l’entreprise, puis chaque mois le même jour (ou le dernier jour du mois si nécessaire). Les dates exactes sont fixées et affichées à l’émission des billets de trésorerie.',
    'investor.academy.lesson.repayments.topic1.q':
        'Les remboursements Rozine sont…',
    'investor.academy.lesson.repayments.topic1.option1':
        'Mensuels, selon un échéancier fixé',
    'investor.academy.lesson.repayments.topic1.option2':
        'Un paiement unique à la fin',
    'investor.academy.lesson.repayments.topic1.option3':
        'Quand l’entreprise le décide',
    'investor.academy.lesson.repayments.topic2.title': 'Réinvestir ou retirer',
    'investor.academy.lesson.repayments.topic2.body':
        'Chaque versement vous appartient : placez-le dans une autre levée ouverte ou retirez-le. Avec l’investissement automatique, Réinvestir le solde est activé par défaut et investit vos versements pour vous ; vous pouvez le désactiver à tout moment.',
    'investor.academy.lesson.repayments.topic2.q':
        'Quand vous recevez un versement, vous pouvez…',
    'investor.academy.lesson.repayments.topic2.option1':
        'Seulement le laisser dans le billet de trésorerie',
    'investor.academy.lesson.repayments.topic2.option2':
        'Seulement l’utiliser pour des frais',
    'investor.academy.lesson.repayments.topic2.option3':
        'Le réinvestir ou le retirer',

    'investor.help.group.start': 'Premiers pas',
    'investor.help.group.returns': 'Rendements et versements',
    'investor.help.group.risk': 'Risque et vérification des entreprises',
    'investor.help.group.portfolio': 'Construire votre portefeuille',
    'investor.help.group.secondary': 'Marché secondaire',
    'investor.help.group.wallet': 'Portefeuille, dépôts et frais',
    'investor.help.group.safety': 'La sécurité de votre argent',
    'investor.help.group.account': 'Compte et assistance',
    'investor.help.group.problems': 'En cas de problème',
    'investor.help.start.what.q':
        'Qu’est-ce que Rozine et comment fonctionne l’investissement ?',
    'investor.help.start.what.a':
        'Rozine vous permet de prêter à des entreprises rwandaises vérifiées au moyen de billets de trésorerie. Vous investissez dans la levée d’une entreprise ; une fois la levée entièrement financée, l’entreprise rembourse par mensualités égales, et votre part du principal et du rendement est créditée sur votre portefeuille Rozine.\n\nRozine opère dans le bac à sable réglementaire de l’Autorité des marchés de capitaux ; certaines limites s’appliquent donc pendant sa durée.',
    'investor.help.start.first.q': 'Comment faire mon premier investissement ?',
    'investor.help.start.first.a':
        'Vérifiez votre identité, puis alimentez votre portefeuille depuis un compte mobile money ou bancaire à votre nom. Ouvrez une offre dans Marché pour voir sa note interne, son rendement, sa durée, son échéancier et les chiffres vérifiés de l’entreprise, choisissez le montant à investir et confirmez.\n\nAvant de confirmer, vous voyez le montant et exactement ce que vous recevrez. Vous pouvez retirer un engagement contre un remboursement intégral dans les 12 heures, et à tout moment avant que la levée atteigne 100 %.',
    'investor.help.start.minimum.q': 'Y a-t-il un investissement minimum ?',
    'investor.help.start.minimum.a':
        'Les billets de trésorerie sont proposés à partir d’un montant minimum d’investissement de 5 000 RWF ; vous pouvez donc commencer avec 5 000 RWF.\n\nDans une même levée, vous pouvez engager au plus 10 % de l’objectif, ou 25 % pour un investisseur institutionnel, et un investissement ne peut jamais dépasser ce qui reste à financer. Les montants achetés en revente ne comptent pas dans ces limites.',
    'investor.help.returns.when.q':
        'Comment et quand mes rendements sont-ils versés ?',
    'investor.help.returns.when.a':
        'La première mensualité est due un mois après le décaissement, puis chaque mensualité le même jour du mois suivant. À chaque échéance, le paiement de l’entreprise est réparti entre les détenteurs au prorata de ce qu’ils détiennent et crédité sur leurs portefeuilles.\n\nL’échéancier complet est affiché avant votre engagement et ne change jamais après l’émission du billet de trésorerie.',
    'investor.help.returns.yield.q': 'Quel rendement puis-je attendre ?',
    'investor.help.returns.yield.a':
        'Chaque billet de trésorerie verse aux investisseurs un rendement total fixe de 11 % à 14 % du principal pour toute sa durée de 3 à 6 mois, fixé selon la note interne et la durée de l’entreprise à l’ouverture de la levée. Ce n’est pas un taux annuel.\n\nVous ne payez aucun frais sur vos gains et vous percevez le taux complet payé par l’entreprise. Rozine est rémunérée seulement par les frais de plateforme que l’entreprise paie quand sa levée lui est versée.',
    'investor.help.returns.guaranteed.q': 'Mes rendements sont-ils garantis ?',
    'investor.help.returns.guaranteed.a':
        'Non. Le rendement affiché est ce que l’entreprise s’est engagée à payer, pas une garantie, et Rozine ne garantit pas le remboursement. Vous pouvez perdre tout ou partie de votre investissement si une entreprise ne rembourse pas.\n\nDiversifier sur plusieurs billets de trésorerie limite l’effet d’une seule entreprise.',
    'investor.help.risk.protected.q': 'Mon capital est-il protégé ?',
    'investor.help.risk.protected.a':
        'Non. Votre capital est exposé au risque. Chaque entreprise est contrôlée à partir de ses relevés et visitée par un expert-comptable agréé indépendant avant de pouvoir lever des fonds, puis chaque mois tant que son billet de trésorerie court. Cela réduit le risque sans le supprimer.\n\nVous ne pouvez vendre avant le terme qu’en revente, si un autre investisseur achète à votre prix ; n’investissez donc que l’argent dont vous n’aurez pas besoin pendant la durée.',
    'investor.help.risk.vetting.q':
        'Comment les entreprises sont-elles vérifiées avant une levée ?',
    'investor.help.risk.vetting.a':
        'Une entreprise doit justifier d’un chiffre d’affaires annuel vérifié d’au moins 30 000 000 RWF et de 36 mois de relevés bancaires et mobile money (12 pour un émetteur récurrent ayant payé à temps). Rozine dimensionne chaque billet de trésorerie pour que l’entreprise gagne au moins 1,5 fois sa mensualité.\n\nAucun billet de trésorerie n’est publié avant qu’un Partenaire d’audit n’ait visité les locaux et scellé un rapport initial.',
    'investor.help.risk.rating.q': 'Qu’est-ce que la note interne Rozine ?',
    'investor.help.risk.rating.a':
        'C’est la note interne propre à Rozine, et non une notation de crédit d’une agence de notation agréée. Chaque entreprise porte l’une de trois catégories : Solide, Stable ou En difficulté. C’est une information vérifiée issue d’une formule publiée appliquée à l’ancienneté d’activité, la rentabilité, la régularité du bénéfice et la taille, et non une recommandation. Toutes les catégories peuvent lever des fonds, et le taux suit la catégorie.\n\nLa catégorie est recalculée à chaque rapport mensuel scellé et montrée aux détenteurs. Une nouvelle catégorie ne modifie jamais les conditions d’un billet de trésorerie déjà émis.',
    'investor.help.problems.unfilled.q':
        'Que se passe-t-il si une levée dans laquelle j’ai investi n’est pas entièrement financée ?',
    'investor.help.problems.unfilled.a':
        '1. Une levée est ouverte 30 jours. Si elle n’a pas atteint 100 % à cette date, elle se clôture et rien n’est versé à l’entreprise.\n2. L’argent que vous avez engagé n’était que bloqué dans votre propre portefeuille. Le blocage est levé aussitôt, et votre solde disponible remonte du montant total.\n3. Vous êtes prévenu de la clôture de la levée. Rien n’est facturé.\n4. L’argent est à vous : investissez-le dans une autre levée ou retirez-le vers votre compte vérifié.\n\nIl en va de même si vous retirez vous-même un engagement, ou si une levée est annulée.',
    'investor.help.risk.late.q':
        'Que se passe-t-il, étape par étape, si une entreprise ne paie pas ?',
    'investor.help.risk.late.a':
        '1. Échéance : ce qui se trouve dans le portefeuille de l’entreprise est prélevé et réparti entre les détenteurs. Le reste est en arriéré, une pénalité de retard de 5 % du montant impayé s’ajoute, et vous êtes prévenu.\n2. À partir du jour 1 : l’entreprise reçoit des rappels quotidiens, et tout ce qu’elle verse est prélevé aussitôt et réparti entre les détenteurs.\n3. Jour 7 : Rozine contacte directement l’entreprise et son Audit Partner se rend sur place. Une deuxième pénalité de 5 % s’ajoute.\n4. Jour 30 : une mise en demeure formelle est envoyée à l’entreprise, et une troisième pénalité de 5 % s’ajoute. Les pénalités sont plafonnées à 15 % de l’échéance, reviennent toutes aux détenteurs et ne sont versées qu’une fois recouvrées. Rozine n’en garde rien.\n5. Si l’entreprise paie tout ce qu’elle doit avant le jour 31, le billet de trésorerie redevient courant aussitôt.\n6. Jour 31 : s’il reste un arriéré, le billet de trésorerie est en défaut. Vous êtes prévenu dans l’application, par SMS et par e-mail, et un recouvrement judiciaire est engagé selon le droit commercial rwandais. Le prélèvement sur le portefeuille de l’entreprise continue.\n7. Tout ce qui est recouvré est réparti entre les détenteurs au prorata de ce qu’ils détiennent.\n\nLe recouvrement peut ne pas restituer la totalité. Rozine ne garantit pas le remboursement, ne couvre pas les pertes et ne gagne rien sur un défaut.',
    'investor.help.portfolio.diversify.q': 'Comment diversifier ?',
    'investor.help.portfolio.diversify.a':
        'Répartissez votre argent entre plusieurs entreprises, secteurs et durées plutôt qu’un seul billet de trésorerie. Si une entreprise paie en retard, les autres en atténuent l’effet.\n\nBeaucoup d’investisseurs fixent une limite par billet de trésorerie et ajoutent de la variété au fil du temps.',
    'investor.help.portfolio.track.q': 'Comment suivre mes investissements ?',
    'investor.help.portfolio.track.a':
        'Portefeuille affiche chaque détention avec son principal, ce qui a été payé et ce qui reste dû. Le rapport mensuel scellé de chaque entreprise apparaît sur la détention.\n\nChaque versement figure dans l’historique de votre portefeuille, et Profil > Relevés et impôts contient vos relevés.',
    'investor.help.portfolio.reinvest.q': 'Puis-je réinvestir mes versements ?',
    'investor.help.portfolio.reinvest.a':
        'Oui. Avec l’investissement automatique, Réinvestir le solde est activé par défaut : les versements et le principal remboursé de votre portefeuille principal sont investis dans de nouvelles levées selon le style choisi. Vous pouvez le désactiver à tout moment.\n\nVous pouvez aussi placer vous-même votre solde dans une levée ouverte. L’argent de votre portefeuille Produits de vente n’est jamais investi automatiquement.',
    'investor.help.secondary.exit.q':
        'Puis-je sortir d’un investissement plus tôt ?',
    'investor.help.secondary.exit.a':
        'Oui, par la revente, lorsqu’elle est ouverte. Vous pouvez mettre en vente votre avoir dans un billet de trésorerie à jour pour qu’un autre investisseur l’achète ; l’argent, moins les frais vendeur de 2 %, arrive sur votre portefeuille Produits de vente.\n\nLes billets de trésorerie en retard, en défaut ou contestés ne peuvent pas être échangés, et les échanges d’un billet de trésorerie sont suspendus autour de chaque échéance jusqu’à la publication des versements du mois.',
    'investor.help.secondary.price.q':
        'Comment le prix de revente sera-t-il fixé ?',
    'investor.help.secondary.price.a':
        'Vous choisissez le nombre de parts et un prix par part en francs entiers. Le prix ne peut jamais dépasser les versements restant dus sur ces parts, mais il peut être inférieur pour vendre plus vite.\n\nUne annonce dure 7 jours et peut être republiée sans frais. Le vendeur paie des frais de 2 % du prix de vente ; l’acheteur ne paie rien.',
    'investor.help.secondary.guaranteed.q': 'Une vente sera-t-elle garantie ?',
    'investor.help.secondary.guaranteed.a':
        'Non. Une vente nécessite qu’un autre investisseur achète à votre prix ; une annonce peut donc ne se vendre qu’en partie, ou pas du tout.\n\nLes parts invendues restent à vous et continuent de recevoir les versements.',
    'investor.help.wallet.move.q': 'Comment déposer ou retirer de l’argent ?',
    'investor.help.wallet.move.a':
        'Les dépôts arrivent par mobile money ou virement depuis un compte vérifié à votre nom. Les retraits vont uniquement vers votre propre compte vérifié, entre 1 000 et 2 000 000 RWF chacun.\n\nGérez vos comptes dans Profil > Comptes liés.',
    'investor.help.wallet.fees.q':
        'Quels frais Rozine facture-t-il aux investisseurs ?',
    'investor.help.wallet.fees.a':
        'Aucun pour investir et aucun sur vos gains : vous percevez le taux complet payé par l’entreprise. Rozine est rémunérée seulement par les frais de plateforme que l’entreprise paie quand sa levée lui est versée.\n\nSi vous vendez des parts en revente, vous payez 2 % du prix de vente. Les retraits ne comportent aucun frais Rozine ; les frais propres du prestataire sont affichés avant confirmation.',
    'investor.help.wallet.speed.q':
        'En combien de temps les retraits sont-ils traités ?',
    'investor.help.wallet.speed.a':
        'Une fois confirmé, le retrait est envoyé vers votre compte par le prestataire de paiement. Une demande inhabituelle peut être retenue pour examen jusqu’à 24 heures.\n\nVous pouvez suivre chaque retrait dans l’historique de votre portefeuille. L’argent engagé dans une levée ouverte ne peut pas être retiré.',
    'investor.help.safety.held.q': 'Où mon argent est-il conservé ?',
    'investor.help.safety.held.a':
        'L’argent des clients sera conservé sur un compte client cantonné dans une banque commerciale rwandaise agréée, séparé des fonds propres de Rozine. Nous sommes en discussion avec GT Bank pour ce compte. Aucun accord n’est encore signé, et Rozine n’acceptera pas d’argent réel de clients avant l’ouverture du compte.\n\nUne fois le compte ouvert, le total de tous les portefeuilles est rapproché de ce compte chaque jour, et seuls les frais gagnés et communiqués peuvent être transférés sur le compte de Rozine.',
    'investor.help.safety.stop.q':
        'Que se passe-t-il si Rozine doit cesser son activité ?',
    'investor.help.safety.stop.a':
        'Les nouvelles opérations cessent le jour même, chaque engagement dans une levée non financée est intégralement remboursé, et chaque billet de trésorerie émis continue d’être servie jusqu’à son terme grâce à une réserve de liquidation dédiée.\n\nLes retraits des soldes de portefeuille sont gratuits pendant la liquidation.',
    'investor.help.account.secure.q': 'Comment mon compte est-il sécurisé ?',
    'investor.help.account.secure.a':
        'Ajoutez une application d’authentification dans Profil > Centre de sécurité pour un code à chaque connexion, et activez les alertes de connexion pour être prévenu de tout nouvel appareil.\n\nRozine ne vous demande jamais votre mot de passe ni vos codes par téléphone, SMS ou e-mail.',
    'investor.help.account.complain.q':
        'Comment se déroule une réclamation, étape par étape ?',
    'investor.help.account.complain.a':
        "1. Écrivez-nous depuis ce centre d’aide avec Contacter l'assistance Rozine. Dites ce qui s’est passé et, si cela aide, quel billet de trésorerie ou quel paiement est concerné.\n2. Votre réclamation reçoit aussitôt un numéro de référence, et vous pouvez la suivre ici.\n3. Nous en accusons réception sous 4 heures.\n4. Nous visons à la résoudre sous 48 heures. Sinon, nous vous disons pourquoi et quand vous aurez une réponse.\n5. Si notre réponse ne vous satisfait pas, demandez que la réclamation soit transmise à notre responsable de la conformité, puis au conseil d’administration de Rozine.\n6. Vous pouvez saisir l’Autorité des marchés de capitaux (CMA) à tout moment.",
    'investor.profile.pending.terms_title': "Bientôt dans l'application",
    'investor.profile.pending.terms_body':
        'Les Conditions générales pourront être consultées ici dès leur publication.',
    'investor.profile.pending.privacy_title': "Bientôt dans l'application",
    'investor.profile.pending.privacy_body':
        'La Note de confidentialité pourra être consultée ici dès sa publication.',
    'investor.profile.sign_out': 'Se déconnecter',
    'investor.profile.linked.unlink': 'Délier',
    'investor.profile.linked.unverified': 'En vérification',
    'investor.profile.linked.none':
        'Aucun compte de versement. Liez-en un pour déposer et recevoir vos versements.',
    'investor.profile.linked.empty': 'Aucun compte de versement lié.',
    'investor.profile.linked.new': 'Lier un nouveau compte',
    'investor.profile.linked.add': '+ Lier un nouveau compte',
    'investor.profile.linked.type': 'TYPE',
    'investor.profile.linked.type_mobile': 'Mobile money',
    'investor.profile.linked.type_bank': 'Compte bancaire',
    'investor.profile.linked.network': 'RÉSEAU',
    'investor.profile.linked.mtn': 'MTN MoMo',
    'investor.profile.linked.airtel': 'Airtel Money',
    'investor.profile.linked.bank': 'BANQUE',
    'investor.profile.linked.mobile_number': 'NUMÉRO MOBILE',
    'investor.profile.linked.account_number': 'NUMÉRO DE COMPTE',
    'investor.profile.linked.mobile_placeholder': '07X XXX XXXX',
    'investor.profile.linked.account_placeholder': 'Numéro de compte',
    'investor.profile.linked.submit': 'Lier le compte',
    'investor.profile.linked.footnote':
        "Rozine effectue un débit de vérification unique. Les versements n'arrivent que sur un compte à votre nom.",
    'investor.profile.automation.unavailable_title':
        "Vérifiez d'abord votre identité",
    'investor.profile.automation.unavailable_body':
        "L'investissement automatique démarre une fois votre identité vérifiée et votre portefeuille ouvert.",
    'investor.switched_off.automatic_investing.title':
        "L'investissement automatique est désactivé pour le moment",
    'investor.switched_off.automatic_investing.body':
        "Rozine a suspendu l'investissement automatique pendant le test du bac à sable de la CMA. Vous voyez vos réglages, mais rien ne peut être modifié ici tant qu'il n'est pas réactivé. Vous pouvez toujours investir manuellement dans les levées éligibles depuis Offres.",
    'investor.profile.automation.intro_retail':
        "Rozine place l'argent de votre portefeuille principal dans les nouvelles levées, selon des règles publiées et identiques pour tous. Vous choisissez un budget mensuel, un style et le réinvestissement. Vous ne choisissez ni labels, ni durées, ni secteurs, mais vous pouvez exclure des secteurs.",
    'investor.profile.automation.intro_institution':
        "Auto-Deploy place l'argent du portefeuille principal de votre institution dans les nouvelles levées, selon des règles publiées et identiques pour tous, jusqu'à 25 % d'une levée. Rozine ne recommande jamais d'entreprise : vous fixez le budget, le style et les secteurs à exclure.",
    'investor.profile.automation.switch': 'Investissement automatique',
    'investor.profile.automation.switch_on':
        'Activé. Chaque engagement automatique est notifié et peut être retiré sous 12 heures.',
    'investor.profile.automation.switch_off':
        "Désactivé. La désactivation n'annule jamais un engagement déjà pris.",
    'investor.profile.automation.budget': 'Budget mensuel (RWF)',
    'investor.profile.automation.budget_help':
        "Le minimum que vous prévoyez d'investir chaque mois. Il ne limite jamais l'investissement : tout votre portefeuille principal est investi. À partir du {day}, nous vous le rappelons s'il manque.",
    'investor.profile.automation.budget_zero':
        "Avec un budget de 0, nous ne vous rappelons jamais rien. Tout l'argent de votre portefeuille principal reste investi tant que l'investissement automatique est activé.",
    'investor.profile.automation.institution_minimum':
        "Une institution distribue au moins {amount} par mois tant qu'Auto-Deploy est activé. Vous vous êtes engagé à {committed} à l'inscription.",
    'investor.profile.automation.style': "Style d'investissement",
    'investor.profile.automation.style_steady': 'Prudent',
    'investor.profile.automation.style_steady_line':
        'Au plus 10 % de votre argent en billets de trésorerie Distressed.',
    'investor.profile.automation.style_balanced': 'Équilibré',
    'investor.profile.automation.style_balanced_line':
        'Au plus 25 % de votre argent en billets de trésorerie Distressed. Par défaut.',
    'investor.profile.automation.style_ambitious': 'Ambitieux',
    'investor.profile.automation.style_ambitious_line':
        'Au plus 40 % de votre argent en billets de trésorerie Distressed.',
    'investor.profile.automation.style_ten_businesses':
        "Aucun billet de trésorerie Distressed n'est acheté avant que vous déteniez 10 entreprises. Les levées Strong et Stable sont ouvertes à tous les styles. Aucun style ne promet de rendement.",
    'investor.profile.automation.reinvest': 'Réinvestir le solde',
    'investor.profile.automation.reinvest_help':
        "Les versements et le capital remboursé arrivant dans votre portefeuille principal sont investis selon les mêmes règles. Le produit des ventes ne l'est jamais.",
    'investor.profile.automation.exclude': 'Secteurs à exclure',
    'investor.profile.automation.exclude_help':
        'Pour des raisons religieuses ou éthiques. Les levées de ces secteurs ne sont jamais achetées pour vous.',
    'investor.profile.automation.exclude_empty':
        "Aucune levée n'est encore publiée, il n'y a donc aucun secteur à choisir.",
    'investor.profile.automation.save': 'Enregistrer',
    'investor.profile.automation.saving': 'Enregistrement…',
    'investor.profile.automation.saved':
        "Enregistré. Vos réglages s'appliquent au prochain engagement.",
    'investor.profile.automation.money_back': 'Récupérer mon argent',
    'investor.profile.automation.money_back_help':
        "Si vous désactivez maintenant, plus rien n'est investi pour vous. Voici ce qui revient dans votre portefeuille à mesure que vos billets de trésorerie paient, y compris ceux que vous avez choisis vous-même.",
    'investor.profile.automation.money_back_committed':
        'Engagé dans des levées pas encore versées',
    'investor.profile.automation.money_back_notes': {
        one: 'Encore dû sur {count} billet de trésorerie',
        other: 'Encore dû sur {count} billets de trésorerie',
    },
    'investor.profile.automation.money_back_by':
        "Tout revient d'ici le {date}, à l'échéance des billets de trésorerie.",
    'investor.profile.automation.recent': 'Engagements automatiques',
    'investor.profile.automation.recent_empty':
        "Aucun pour l'instant. Ils s'affichent dès que de l'argent est placé pour vous.",
    'investor.profile.automation.standby': 'En attente',
    'investor.profile.automation.standby_help':
        'Ces levées sont complètes. Si un investisseur se retire, votre place en attente est utilisée en premier. Une place non utilisée est libérée quand la levée est financée ou clôturée.',
    'investor.profile.automation.standby_line': '{amount} · placée le {date}',
    'investor.profile.automation.standby_cancel': 'Annuler',
    'investor.profile.automation.standby_cancelling': 'Annulation…',
    'investor.profile.automation.recent_unknown': 'Une levée',
    'investor.profile.automation.next': 'Choisir une opportunité vous-même',
    'investor.profile.statements.intro':
        'Téléchargez vos relevés de portefeuille et récapitulatifs fiscaux. Chacun est généré à partir de votre historique vérifié.',
    'investor.profile.statements.year': 'ANNÉE FISCALE {year}',
    'investor.profile.statements.annual': 'Récapitulatif annuel des rendements',
    'investor.profile.statements.annual_meta': 'Intérêts perçus · frais payés',
    'investor.profile.statements.incomplete':
        'Année en cours · chiffres provisoires',
    'investor.profile.statements.download_annual':
        'Télécharger le récapitulatif annuel',
    'investor.profile.statements.monthly': 'RELEVÉS MENSUELS',
    'investor.profile.statements.pdf': 'Relevé PDF',
    'investor.profile.statements.month_open':
        "{month} en cours · chiffres susceptibles d'évoluer",
    'investor.profile.statements.none':
        "Aucun relevé pour l'instant. Le premier arrive après votre premier mois complet.",
    'investor.profile.statements.disclaimer':
        'Les relevés sont fournis pour vos archives. Rozine ne fournit pas de conseil fiscal — consultez un conseiller qualifié.',

    'business.apply.business.unavailable': 'Indisponible',
    'business.apply.business.ineligible': 'Pas encore éligible à une levée',
    'business.apply.business.requirement':
        'Historique vérifié : {verified} mois sur {required}',
    'business.apply.business.uploaded_statements': {
        one: '{count} relevé téléversé. Les mois pas encore vérifiés comptent dès qu’un Audit Partner les vérifie.',
        other: '{count} relevés téléversés. Les mois pas encore vérifiés comptent dès qu’un Audit Partner les vérifie.',
    },
    'business.apply.business.no_statements':
        'Aucun relevé téléversé. Téléversez-les ci-dessous pour lancer la vérification.',
    'business.apply.business.obligations':
        "Les prêts et autres obligations existants sont contrôlés lors de la même vérification, à partir de vos relevés et d'une consultation du bureau de crédit. Il n'y a rien d'autre à téléverser.",
    'business.apply.discard.open': 'Abandonner ce brouillon',
    'business.apply.discard.confirm_title': 'Abandonner ce brouillon ?',
    'business.apply.discard.confirm_body':
        'Il est conservé uniquement comme historique et ne peut pas être rouvert. Vous pouvez commencer une nouvelle demande depuis votre accueil à tout moment.',
    'business.apply.discard.confirm': 'Abandonner le brouillon',
    'business.apply.discard.discarding': 'Abandon en cours…',
    'business.apply.discard.keep': 'Le garder',
    'business.apply.discard.failed':
        'Le brouillon n’a pas pu être abandonné. Réessayez.',
    'business.apply.business.reason.VERIFIED_HISTORY_INSUFFICIENT':
        'Certains mois de votre période de relevés ne sont pas encore vérifiés. Téléversez les mois manquants ci-dessous ; ils comptent dès qu’un Audit Partner les vérifie.',
    'business.apply.business.reason.STATEMENTS_OUT_OF_DATE':
        'Vos relevés vérifiés s’arrêtent en {through}, il y a maintenant plus de 45 jours. Téléversez vos relevés de {month} ci-dessous ; vous pourrez continuer dès qu’un Audit Partner les aura vérifiés.',
    'business.apply.business.reason.OBLIGATION_EVIDENCE_REQUIRED':
        'Vos prêts existants doivent avoir un échéancier couvrant les mois de cette levée. Il provient de l’examen de vos relevés par l’Audit Partner et de la consultation du bureau de crédit : il n’y a rien à téléverser. Rozine vous contactera si quelque chose est nécessaire.',
    'business.apply.business.reason.STATEMENT_REVIEW_PENDING':
        'Vos derniers relevés attendent l’examen d’un Audit Partner. Les mois déjà vérifiés restent comptés : seuls les nouveaux doivent être vérifiés. Rozine vous contactera si quelque chose est nécessaire.',
    'business.apply.statements.title': 'Relevés bancaires et Mobile Money',
    'business.apply.statements.body':
        "Téléversez le relevé original de chaque compte bancaire et Mobile Money de l'entreprise (PDF, ou export CSV ; 10 Mo maximum chacun). Rozine les lit, puis un Audit Partner les vérifie avant que vos chiffres et votre capacité n'apparaissent ici.",
    'business.apply.statements.empty': 'Aucun relevé reçu pour le moment.',
    'business.apply.statements.upload': 'Téléverser un relevé',
    'business.apply.statements.failed':
        "Nous n'avons pas pu conserver ce relevé. Réessayez.",
    'business.apply.statements.received': 'Reçu le {date}',
    'business.apply.statements.reading.reading': 'Lecture en cours',
    'business.apply.statements.reading.read': 'Lu · en attente de vérification',
    'business.apply.statements.reading.needs_review':
        'Notre équipe va le vérifier',
    'business.apply.statements.reading.verified': 'Vérifié',
    'business.apply.raise.target_required':
        'Indiquez le montant que vous souhaitez lever.',
    'business.apply.raise.resized_reason':
        '{capacity} est le maximum que vous pouvez lever actuellement : votre capacité d’emprunt fixe cette limite.',
    'business.apply.raise.resized':
        "Vous avez demandé {requested} · voici l'offre que vous acceptez en signant",
    'business.apply.raise.schedule': 'Échéancier de remboursement',
    'business.apply.raise.instalment': 'Échéance {n}',
    'business.apply.raise.instalment_final': 'Échéance {n} · dernière',
    'business.apply.review.your_offer': 'Votre offre',
    'business.apply.review.flat_rate': '{rate} % fixe',
    'business.apply.review.accept_offer':
        "J'accepte cette offre : {principal} sur {months} mois, remboursés selon l'échéancier ci-dessus.",
    'business.apply.review.no_offer':
        "Il n'y a pas encore d'offre à accepter. Revenez à votre levée pour obtenir une cotation.",
    'business.apply.review.signatories': 'Signataires',
    'business.apply.review.signatures_required':
        'Signatures exigées par le mandat de la société : {count}',
    'business.apply.review.signed_on': 'Signé · {date}',
    'business.apply.review.signer.signed': 'Signé',
    'business.apply.review.signer.pending': 'En attente',
    'business.apply.review.attestation':
        "Saisir votre nom confirme que vous signez vous-même. C'est votre compte vérifié, et non ce nom, qui signe.",
    'business.apply.review.waiting':
        'En attente de la signature de {names}. La demande est soumise dès que toutes les signatures requises sont réunies.',
    'business.apply.review.signed':
        'Toutes les signatures requises sont là : votre demande est soumise.',
    'business.apply.review.cannot_sign':
        'Seul un signataire du mandat vérifié de la société peut signer cette demande.',
    'business.apply.review.agreement_unavailable':
        "Le contrat n'est pas encore disponible.",
    'business.apply.review.agreement_unavailable_body':
        "Rozine n'a pas encore publié les conditions et les avertissements sur les risques approuvés pour cette demande : il n'y a donc rien à signer pour l'instant. Votre brouillon et votre offre restent enregistrés.",
    'business.apply.statements.transcribe':
        'Saisir les montants de vos relevés',
    'business.transcription.title': 'Saisir les montants de vos relevés',
    'business.transcription.intro':
        "Recopiez chaque mois à partir des relevés téléversés : le solde au début et à la fin, et chaque opération entre les deux. Un Audit Partner vérifie ensuite ces montants par rapport à vos relevés originaux. Un mois ne compte qu'une fois vérifié.",
    'business.transcription.saved':
        'Montants enregistrés · pas encore vérifiés',
    'business.transcription.saved_verified':
        'Montants enregistrés · vérifiés par votre Audit Partner',
    'business.transcription.verified.title': 'Vérifié par votre Audit Partner',
    'business.transcription.verified.none':
        'Aucun mois n’est encore vérifié. Un Audit Partner examine vos relevés une fois leurs chiffres enregistrés.',
    'business.transcription.verified.months':
        '{count} mois vérifiés, de {from} à {to}.',
    'business.transcription.verified.pending':
        'Les chiffres plus récents attendent l’examen de votre Audit Partner.',
    'business.transcription.verified.file': 'Vérifié',
    'business.transcription.verified.awaiting': 'En attente de vérification',
    'business.transcription.no_statements':
        "Téléversez d'abord au moins un relevé bancaire ou Mobile Money à l'étape 1. Revenez ensuite saisir ses montants.",
    'business.transcription.view_only':
        'Vous pouvez voir vos relevés, mais seule une personne pouvant enregistrer la demande peut saisir leurs montants.',
    'business.transcription.months.title': 'Mois couverts par vos relevés',
    'business.transcription.months.first': 'De',
    'business.transcription.months.last': 'À',
    'business.transcription.months.count': {
        one: '{count} mois ({max} au plus)',
        other: '{count} mois ({max} au plus)',
    },
    'business.transcription.accounts.title': 'Comptes',
    'business.transcription.accounts.hint':
        'Ajoutez chaque compte bancaire ou Mobile Money dont proviennent les relevés. Utilisez des lettres, des chiffres, - et _ dans le nom.',
    'business.transcription.account.unnamed': 'Compte {number}',
    'business.transcription.account.name': 'Nom du compte',
    'business.transcription.account.placeholder': 'ex. BK-courant ou MoMo-0788',
    'business.transcription.account.from': 'Ouvert en',
    'business.transcription.account.until': 'Fermé en',
    'business.transcription.account.open': 'Toujours ouvert',
    'business.transcription.account.remove': 'Retirer {account}',
    'business.transcription.account.add': 'Ajouter un compte',
    'business.transcription.figures.title': 'Montants mensuels',
    'business.transcription.figures.months': 'Choisir un mois',
    'business.transcription.figures.heading': '{account} · {month}',
    'business.transcription.figures.sources': 'Relevé source',
    'business.transcription.figures.opening': "Solde d'ouverture (RWF)",
    'business.transcription.figures.opening_fixed':
        "Reporté du mois précédent, ou 0 le mois d'ouverture du compte.",
    'business.transcription.figures.transactions': 'Opérations',
    'business.transcription.figures.none': 'Aucune opération ce mois-ci.',
    'business.transcription.figures.closing':
        'Solde de clôture sur le relevé (RWF)',
    'business.transcription.figures.computed':
        "Solde d'ouverture plus opérations : RWF {amount}",
    'business.transcription.row.label': 'Opération {number}',
    'business.transcription.row.date': 'Date',
    'business.transcription.row.direction': 'Sens',
    'business.transcription.row.in': 'Entrée',
    'business.transcription.row.out': 'Sortie',
    'business.transcription.row.amount': 'Montant (RWF)',
    'business.transcription.row.type': 'Nature',
    'business.transcription.row.choose': 'Choisir…',
    'business.transcription.row.link.transfer':
        'Le même virement sur votre autre compte',
    'business.transcription.row.link.owner_return':
        'Le retrait du propriétaire remboursé',
    'business.transcription.row.reference': 'Référence sur le relevé',
    'business.transcription.row.remove': 'Retirer {row}',
    'business.transcription.row.add': 'Ajouter une opération',
    'business.transcription.type.in.operating_inflow':
        "Ventes ou autres revenus d'activité",
    'business.transcription.type.in.financing': 'Prêt ou investissement reçu',
    'business.transcription.type.in.transfer':
        'Virement depuis votre autre compte',
    'business.transcription.type.in.owner_return':
        'Remboursement par le propriétaire',
    'business.transcription.type.out.operating_outflow': "Dépense d'activité",
    'business.transcription.type.out.debt_service': 'Remboursement de prêt',
    'business.transcription.type.out.owner_draw': 'Retrait du propriétaire',
    'business.transcription.type.out.transfer':
        'Virement vers votre autre compte',
    'business.transcription.problem.months':
        'Choisissez le premier et le dernier mois couverts par vos relevés.',
    'business.transcription.problem.too_many_months':
        'Choisissez {max} mois au plus.',
    'business.transcription.problem.no_accounts': 'Ajoutez au moins un compte.',
    'business.transcription.problem.account_name':
        'Nommez le compte avec des lettres, des chiffres, - et _.',
    'business.transcription.problem.account_duplicate':
        'Deux comptes portent le même nom.',
    'business.transcription.problem.account_dates':
        'Un compte ne peut pas fermer avant son ouverture.',
    'business.transcription.problem.sources':
        'Cochez le relevé dont proviennent ces montants.',
    'business.transcription.problem.balance':
        "Saisissez les soldes d'ouverture et de clôture en francs entiers.",
    'business.transcription.problem.row_amount':
        'Saisissez chaque montant en francs entiers.',
    'business.transcription.problem.row_date':
        'Chaque opération doit être datée de ce mois.',
    'business.transcription.problem.row_reference':
        'Chaque opération doit avoir sa propre référence.',
    'business.transcription.problem.row_type':
        'Indiquez la nature de chaque opération.',
    'business.transcription.problem.row_link':
        'Reliez chaque virement ou remboursement à sa contrepartie.',
    'business.transcription.problem.difference':
        "Ce mois ne tombe pas juste : le solde d'ouverture plus les opérations doit égaler le solde de clôture.",
    'business.transcription.problem.closed_balance':
        'Un compte doit finir à 0 le mois de sa fermeture.',
    'business.transcription.to_fix': {
        one: "{count} point à corriger avant d'enregistrer",
        other: "{count} points à corriger avant d'enregistrer",
    },
    'business.transcription.reviewed':
        "J'ai vérifié chaque montant par rapport à mes relevés originaux.",
    'business.transcription.save': 'Enregistrer les montants',
    'business.transcription.saving': 'Enregistrement…',
    'business.transcription.failed':
        "Nous n'avons pas pu enregistrer ces montants. Réessayez.",
    'business.apply.view_only':
        'Vous pouvez consulter cette demande, mais pas la modifier.',
    'business.apply.submitted.application_id': 'ID de la demande · {id}',
    'business.apply.outcome.checking.title': 'Vérification en cours',
    'business.apply.outcome.checking.body':
        'La connexion a été coupée avant la réponse du serveur. Nous vérifions si votre demande a été reçue.',
    'business.apply.outcome.unconfirmed.title':
        "Impossible de confirmer pour l'instant",
    'business.apply.outcome.unconfirmed.body':
        "Rien ne sera renvoyé tant que le serveur n'aura pas confirmé ce qu'il est advenu de votre demande.",
    'business.apply.outcome.pending.title': 'Traitement en cours',
    'business.apply.outcome.pending.body':
        'Le serveur a reçu votre demande et la traite encore.',
    'business.apply.outcome.not_recorded.title': 'Aucun résultat enregistré',
    'business.apply.outcome.not_recorded.body':
        "Le serveur n'a encore aucun résultat pour votre demande. Vous pouvez renvoyer exactement la même demande.",
    'business.apply.outcome.check_again': 'Vérifier à nouveau',
    'business.apply.outcome.try_again': 'Réessayer',
    'business.apply.outcome.refused.VERSION_CONFLICT':
        'Cette demande a changé depuis son ouverture. Nous avons chargé la dernière version — vérifiez-la et réessayez.',
    'business.apply.outcome.refused.IDEMPOTENCY_CONFLICT':
        "Cette demande a déjà été utilisée avec d'autres informations ; elle n'a donc pas été renvoyée. Nous avons chargé la dernière version.",
    'business.apply.outcome.refused.QUOTE_STALE':
        'Votre cotation a changé avant votre signature. Vérifiez la nouvelle offre et acceptez-la à nouveau.',
    'business.apply.outcome.refused.DOCUMENT_VERSION_STALE':
        'Un document ou une déclaration a changé avant votre signature. Lisez la nouvelle version et acceptez-la à nouveau.',
    'business.apply.outcome.refused.ACTION_FORBIDDEN':
        'Vous ne pouvez pas effectuer cette action pour cette entreprise.',
    'business.apply.outcome.refused.MANDATE_REQUIRED':
        'Votre mandat vérifié ne vous permet pas de signer pour cette entreprise.',
    'business.apply.outcome.refused.NOT_FOUND':
        'Cette demande ne vous est plus accessible.',
    'business.apply.outcome.refused.denied':
        'Votre accès a changé. Revenez à vos applications et réessayez.',
    'business.apply.outcome.refused.failed':
        "Le serveur n'a pas pu terminer cette action. Nous avons chargé la dernière version.",
    'business.publish.unavailable':
        "La publication s'ouvrira une fois votre demande approuvée et entièrement signée, et le processus de mise en ligne prêt.",

    'business.apply.outcome.refused.MANDATE_STALE':
        'Le mandat de signature de la société a changé avant votre signature. Vérifiez qui doit signer désormais, puis signez à nouveau.',

    'business.apply.review.document_summary': 'Résumé',
    'business.apply.outcome.refused.APPLICATION_PENDING_REVIEW':
        'Votre entreprise a déjà une demande en cours d’examen. Vous pourrez en déposer une nouvelle une fois la décision rendue.',
    'business.apply.outcome.refused.APPLICATION_STEP_INVALID':
        'Revenez à « Vérifier et signer » pour soumettre cette demande.',
    'business.apply.pending_review.link': 'Voir la demande en cours d’examen',
    'business.apply.review.document_full_text': 'Texte intégral',
    'business.apply.review.reduce.open': 'Prendre un montant inférieur',
    'business.apply.review.reduce.label': 'Montant souhaité (RWF)',
    'business.apply.review.reduce.help':
        "Jusqu'à l'offre, par multiples du montant minimum d'investissement de {unit}. Nous recalculons l'offre pour ce montant et vous l'acceptez à nouveau.",
    'business.apply.review.reduce.submit': 'Recalculer',
    'business.apply.review.reduce.cancel': "Garder l'offre",
    'business.apply.review.reduced':
        'Vous avez choisi {principal} sur les {offered} proposés.',
    'business.apply.review.use_full': "Reprendre l'offre complète",

    'business.apply.recalculating': 'Recalcul…',
    'auditor.capture.unavailable':
        "L'application de capture n'est pas encore disponible pour cette mission : les photos et l'arrivée sur site ne peuvent pas être prises. Il n'existe aucun moyen de les capturer sur le web.",
    'auditor.photos.add_unavailable': 'Capture indisponible',
    'auditor.checkin.position_unavailable': 'Position indisponible',
    'auditor.ledger.ingested': 'Reçu · pas encore examiné',
    'auditor.reason.label': 'Motif',
    'auditor.reason.explanation_required':
        'Explication factuelle (obligatoire)',
    'auditor.reason.explanation_optional': 'Explication (facultative)',
    'auditor.outcome.conflict.blocking.reassignment_pending':
        "Votre conflit a été enregistré. Le travail sur cette mission est arrêté pendant que les Opérations d'audit organisent la réattribution.",
    'auditor.outcome.conflict.blocking.reassigned':
        'Votre conflit a été enregistré et {business} a été réattribuée. Votre travail sur cette mission est arrêté.',
    'auditor.outcome.conflict.blocking.recorded':
        'Votre conflit a été enregistré. Le travail sur cette mission est arrêté.',
    'auditor.outcome.conflict.blocking.closed':
        "Votre conflit a été enregistré. Les Opérations d'audit ont clôturé cette mission et votre travail sur celle-ci est arrêté.",
    'auditor.seal.cites': 'Preuves : {ids}',
    'auditor.seal.evidence': 'Preuves scellées avec ce rapport',
    'auditor.seal.versions':
        'Procédure {procedure} · constats {findings} · preuves {evidence}',
    'auditor.seal.code_title': "Confirmez que c'est bien vous",
    'auditor.seal.code_lead':
        "Saisissez le code à six chiffres de votre application d'authentification pour sceller sous la licence {licence}.",
    'auditor.seal.code_label': "Code d'authentification à six chiffres",
    'auditor.seal.code_scope':
        "Ce code confirme seulement que c'est vous qui scellez. Il ne dit rien des téléphones ou appareils utilisés pour capturer les preuves.",
    'auditor.seal.code_wrong':
        'Ce code ne correspond pas. Saisissez le code actuel de votre authentificateur.',
    'auditor.seal.code_expired':
        "Votre confirmation a expiré avant l'apposition du sceau. Saisissez un nouveau code.",
    'auditor.seal.code_throttled':
        'Trop de tentatives. Vous pourrez saisir un nouveau code dans {wait}.',
    'auditor.seal.code_throttled_later':
        'Trop de tentatives. Patientez un instant, puis saisissez un nouveau code.',
    'auditor.seal.code_unreachable':
        "Impossible de joindre Rozine pour vérifier votre code. Rien n'a été scellé — saisissez un nouveau code pour réessayer.",
    'auditor.seal.sealing': 'Scellement…',
    'auditor.seal.mfa_title':
        "Activez l'authentification à deux facteurs pour sceller",
    'auditor.seal.mfa_body':
        "Le scellement demande un code d'une application d'authentification confirmée sur votre compte. Configurez-en une dans vos paramètres de sécurité, puis revenez sceller.",
    'auditor.seal.mfa_settings': 'Ouvrir les paramètres de sécurité',
    'auditor.sealed.report_id': 'Rapport',
    'auditor.sealed.signature_ref': 'Signature',
    'auditor.sealed.key_id': 'Clé',
    'auditor.sealed.amended_by':
        "Le rapport {report} modifie celui-ci ; ce rapport reste tel qu'il a été scellé.",
    'auditor.sealed.open_amendment': 'Ouvrir la modification',
    'auditor.sealed.verify': 'Vérifier le sceau',
    'auditor.audit.amends':
        'Ceci est une modification liée du rapport {report}. Ce rapport reste inchangé.',
    'auditor.audit.open_original': "Ouvrir l'original",
    'auditor.audit.guide.label': 'Comment faire cette étape',
    'auditor.audit.guide.how_to': 'Comment faire',
    'auditor.audit.guide.part.do': 'À faire',
    'auditor.audit.guide.part.enter': 'À saisir',
    'auditor.audit.guide.part.upload': 'À joindre',
    'auditor.audit.guide.part.done': 'Terminé quand',
    'auditor.audit.guide.uploads_rule':
        'Ne recueillez que ce qui prouve un montant : relevés, factures, reçus, contrats, contrats de prêt, certificats, procès-verbaux, rapports d’audit, et photos des locaux et des actifs. Ne recueillez jamais les noms ou données personnelles du personnel (seule la page de total RSSB, noms masqués), ni mots de passe ou codes PIN, ni dossiers médicaux, ni rien sur vos autres clients. Les fichiers sont chiffrés et visibles uniquement par vous, l’entreprise et Rozine.',
    'auditor.audit.guide.review.do':
        'Lisez le dossier de l’entreprise avant d’aller sur place.',
    'auditor.audit.guide.review.done':
        'Vous avez lu le dossier. Passez à l’enregistrement sur place.',
    'auditor.audit.guide.review.how':
        'Ouvrez chaque document du dossier et notez ce que vous devez voir sur place. Rien n’est enregistré à cette étape.',
    'auditor.audit.guide.check_in.do':
        'Enregistrez votre arrivée dans les locaux avec l’application de capture.',
    'auditor.audit.guide.check_in.enter':
        'Rien à saisir. Votre position et l’heure viennent de votre téléphone.',
    'auditor.audit.guide.check_in.done':
        'Votre arrivée est reçue et s’affiche ici.',
    'auditor.audit.guide.check_in.how':
        'Placez-vous dans les locaux, ouvrez l’application de capture, autorisez la localisation et enregistrez-vous. Une arrivée avec une localisation faible part en revue ; continuez.',
    'auditor.audit.guide.photos.do':
        'Prenez chaque photo requise en direct dans l’application de capture.',
    'auditor.audit.guide.photos.upload':
        'Photos en direct uniquement. Les imports depuis la galerie sont refusés.',
    'auditor.audit.guide.photos.done':
        'Chaque photo requise est reçue et porte un titre.',
    'auditor.audit.guide.photos.how':
        'Photographiez les locaux et le stock comme la liste le demande. Chaque photo porte sa propre heure et son lieu. N’ajoutez des photos que si elles prouvent un montant.',
    'auditor.audit.guide.ledger.do':
        'Comptez le stock et saisissez la valeur d’inventaire comptée.',
    'auditor.audit.guide.ledger.enter':
        'Valeur d’inventaire en francs entiers, par exemple 1250000.',
    'auditor.audit.guide.ledger.upload':
        'Le registre original en PDF ou CSV, jusqu’à 10 Mo.',
    'auditor.audit.guide.ledger.done':
        'Le registre est joint et l’écart avec le montant déclaré s’affiche.',
    'auditor.audit.guide.ledger.how':
        'Comptez ce qui est en rayon, calculez sa valeur et saisissez le total. Joignez ensuite le registre tenu par l’entreprise. Un scan sans texte est marqué pour revue manuelle.',
    'auditor.audit.guide.statements.do':
        'Lisez ce que les relevés bancaires, MoMo et TPE au dossier indiquent pour le mois.',
    'auditor.audit.guide.statements.done':
        'Vous avez lu les entrées, les sorties et le net du mois.',
    'auditor.audit.guide.statements.how':
        'Ouvrez chaque relevé pour voir d’où vient un montant. Rien n’est saisi ici ; les montants viennent des relevés.',
    'auditor.audit.guide.count.do':
        'Cochez les preuves que vous avez vues, puis saisissez ce que vous avez constaté.',
    'auditor.audit.guide.count.enter':
        'Espèces en caisse en francs entiers et unités de stock comptées. Par exemple 450000 et 120.',
    'auditor.audit.guide.count.done':
        'Chaque montant est saisi et chaque preuve listée est cochée.',
    'auditor.audit.guide.count.how':
        'Comptez vous-même les espèces et le stock. Chaque montant est comparé aux relevés au dossier ; rien ici ne vient de l’entreprise.',
    'auditor.audit.guide.cash_sales.do':
        'Notez les ventes en espèces du mois qui n’ont jamais été versées sur un compte bancaire ou mobile money.',
    'auditor.audit.guide.cash_sales.enter':
        'Un montant en francs entiers. Par exemple 15000. Saisissez 0 si toutes les ventes ont été versées.',
    'auditor.audit.guide.cash_sales.done':
        'Un montant est saisi, même s’il vaut 0.',
    'auditor.audit.guide.cash_sales.how':
        'Comparez le cahier des ventes et les reçus aux dépôts sur les relevés. Les espèces gardées pour la monnaie ou dépensées avant le dépôt comptent comme non versées.',
    'auditor.audit.guide.costs.do':
        'Classez les charges du mois dans les six catégories.',
    'auditor.audit.guide.costs.enter':
        'Un montant en francs entiers pour chaque catégorie : stock, personnel, locaux, transport, impôts et autres. Par exemple stock 400000. Saisissez 0 s’il n’y a pas eu de charge.',
    'auditor.audit.guide.costs.done':
        'Chaque catégorie a un montant, même s’il vaut 0.',
    'auditor.audit.guide.costs.how':
        'Utilisez les factures, les reçus et les paiements des relevés du mois. Placez chaque charge dans une seule catégorie ; ce qui n’entre dans aucune va dans Autres.',
    'auditor.audit.guide.history.do':
        'Comparez chaque mois de l’historique vérifié aux relevés de l’entreprise.',
    'auditor.audit.guide.history.done':
        'Vous avez coché que chaque mois correspond aux relevés.',
    'auditor.audit.guide.history.how':
        'Ouvrez les relevés d’un mois, vérifiez les entrées et sorties par rapport à la ligne, puis passez au suivant. Signalez tout écart à l’entreprise avant de cocher.',
    'auditor.audit.guide.premises.do':
        'Indiquez qui détient les locaux et listez les principaux actifs de l’entreprise.',
    'auditor.audit.guide.premises.enter':
        'Propriété, location ou partage, puis chaque actif principal avec une valeur estimée en francs entiers. Par exemple Moto de livraison, 1800000.',
    'auditor.audit.guide.premises.done':
        'Le statut des locaux est choisi. Les actifs sont facultatifs ; 10 au maximum.',
    'auditor.audit.guide.premises.how':
        'Demandez le titre de propriété ou le bail. Parcourez les locaux et ne listez que ce qui sert à l’activité, comme les véhicules, les machines et les chambres froides.',
    'auditor.audit.guide.people.do':
        'Vérifiez l’identité de chaque administrateur et propriétaire, et confirmez les profils de la direction.',
    'auditor.audit.guide.people.done': 'Les deux vérifications sont cochées.',
    'auditor.audit.guide.people.how':
        'Comparez la pièce d’identité de chaque personne à l’extrait du registre RDB. Confirmez que les profils de direction fournis correspondent aux personnes rencontrées.',
    'auditor.audit.guide.registration.do':
        'Vérifiez le certificat d’immatriculation et notez la date d’expiration de l’attestation fiscale.',
    'auditor.audit.guide.registration.enter':
        'La date d’expiration de l’attestation fiscale telle qu’écrite sur le certificat. Par exemple 31 mars 2027.',
    'auditor.audit.guide.registration.done':
        'Le certificat est coché comme vérifié et une date est saisie.',
    'auditor.audit.guide.registration.how':
        'Le nom et le code de la société sur le certificat RDB doivent correspondre au dossier. Lisez l’expiration sur l’attestation fiscale de la RRA.',
    'auditor.audit.guide.trading.do':
        'Notez le mois où l’entreprise a commencé son activité.',
    'auditor.audit.guide.trading.enter':
        'Un mois et une année. Par exemple juin 2021.',
    'auditor.audit.guide.trading.done': 'Un mois est saisi.',
    'auditor.audit.guide.trading.how':
        'Utilisez la facture, le relevé ou la licence commerciale la plus ancienne que vous voyez, pas la date d’immatriculation si l’activité a commencé plus tard.',
    'auditor.audit.guide.available.do':
        'Demandez à voir chaque caisse et chaque solde bancaire ou mobile money avec lesquels l’entreprise pourrait payer aujourd’hui.',
    'auditor.audit.guide.available.enter':
        'Le total disponible maintenant, en francs entiers.',
    'auditor.audit.guide.available.done':
        'Chaque justificatif vu est coché et le total est saisi.',
    'auditor.audit.guide.available.how':
        'Comptez l’espèce vous-même et lisez les soldes dans l’application ou sur un relevé du jour, pas sur une impression antérieure.',
    'auditor.audit.guide.reason.do':
        'Demandez pourquoi le remboursement est en retard et choisissez le motif qui convient le mieux.',
    'auditor.audit.guide.reason.enter':
        'Un motif de la liste, et une courte note s’il s’agit de Autre.',
    'auditor.audit.guide.reason.done': 'Un motif est choisi.',
    'auditor.audit.guide.reason.how':
        'Notez ce qu’on vous a dit et ce que vous avez vu. N’acceptez ni plan, ni nouvelle date, ni remise : rien ne se négocie lors de cette visite.',
    'auditor.audit.guide.drawings.do':
        'Notez ce que les propriétaires ont retiré de l’entreprise ce mois-ci.',
    'auditor.audit.guide.drawings.enter':
        'Un montant en francs entiers. Par exemple 150000. Saisissez 0 si rien n’a été retiré.',
    'auditor.audit.guide.drawings.done':
        'Un montant est saisi, même s’il vaut 0.',
    'auditor.audit.guide.drawings.how':
        'Cherchez les virements et les espèces pris par les propriétaires dans les relevés et le livre de caisse. Comptez les salaires des propriétaires seulement s’ils ne sont pas sur la paie.',
    'auditor.audit.guide.loans.do':
        'Listez chaque prêt que l’entreprise doit à quelqu’un d’autre que Rozine.',
    'auditor.audit.guide.loans.enter':
        'Pour chaque prêt : le prêteur, le montant restant dû et la mensualité, en francs entiers. Par exemple Bank of Kigali, 2400000 et 200000.',
    'auditor.audit.guide.loans.done':
        'Chaque prêt a un prêteur et un montant restant dû. Une entreprise sans autre prêt continue avec une liste vide.',
    'auditor.audit.guide.loans.how':
        'Interrogez le propriétaire et cherchez des remboursements réguliers dans les relevés. Lisez les montants dans le contrat de prêt ou le dernier relevé du prêteur.',
    'auditor.audit.guide.differences.do':
        'Attribuez un montant à chaque cause de l’écart d’espèces jusqu’à ce qu’il ne reste rien à expliquer.',
    'auditor.audit.guide.differences.enter':
        'Des francs entiers par cause. Par exemple 20000 pour des dépenses personnelles et 6000 pour une erreur de saisie.',
    'auditor.audit.guide.differences.done':
        'Les montants égalent l’écart entier, au franc près. Un mois sans écart n’a rien à expliquer.',
    'auditor.audit.guide.differences.how':
        'Interrogez le propriétaire sur chaque écart et vérifiez-le dans le registre ou les reçus. Utilisez seulement les causes listées ; les montants sont scellés avec le constat sur les espèces.',
    'auditor.differences.title': 'Expliquer l’écart',
    'auditor.differences.lead':
        'Répartissez l’écart entre les espèces comptées et les relevés selon ses causes, au franc près.',
    'auditor.differences.lead_none':
        'Les espèces comptées correspondent aux relevés : il n’y a rien à expliquer.',
    'auditor.differences.reported': 'Relevés',
    'auditor.differences.observed': 'Compté',
    'auditor.differences.difference': 'Écart',
    'auditor.differences.unavailable': 'Indisponible',
    'auditor.differences.lead_declared':
        'Répartissez les écarts de trésorerie, de charges et de prélèvements entre leurs causes, au franc près.',
    'auditor.differences.lead_none_declared':
        'La trésorerie, les charges et les prélèvements concordent : il n’y a rien à expliquer.',
    'auditor.differences.parts': 'À expliquer aussi',
    'auditor.differences.part.costs':
        'Charges : déclaré {declared}, vérifié {verified}',
    'auditor.differences.part.drawings':
        'Prélèvements des propriétaires : déclaré {declared}, vérifié {verified}',
    'auditor.differences.not_recorded': 'non saisi',
    'auditor.differences.total': 'Total à expliquer',
    'auditor.differences.causes': 'Causes',
    'auditor.differences.amount': 'Montant pour {cause}',
    'auditor.differences.balanced': 'L’écart entier est expliqué.',
    'auditor.differences.left': 'Reste {amount} à expliquer.',
    'auditor.differences.over':
        '{amount} de plus que l’écart. Réduisez un montant.',
    'auditor.differences.cause.unrecorded_sales': 'Ventes non enregistrées',
    'auditor.differences.cause.unproven_expense': 'Dépense sans justificatif',
    'auditor.differences.cause.personal_spending':
        'Dépenses personnelles sur l’entreprise',
    'auditor.differences.cause.wrong_month': 'Enregistré dans le mauvais mois',
    'auditor.differences.cause.entry_error': 'Erreur de saisie',
    'auditor.differences.cause.counted_twice': 'Compté deux fois',
    'auditor.cash_sales.title': 'Ventes en espèces non versées',
    'auditor.cash_sales.lead':
        'Les espèces encaissées ce mois-ci qui n’ont jamais atteint un compte bancaire ou mobile money, d’après le cahier des ventes et les reçus.',
    'auditor.cash_sales.amount': 'Non versé ce mois-ci',
    'auditor.cash_sales.hint':
        'Saisissez 0 si toutes les ventes en espèces ont été versées.',
    'auditor.costs.title': 'Charges',
    'auditor.costs.lead':
        'Les charges du mois dans les six catégories que l’entreprise utilise aussi pour ses chiffres mensuels.',
    'auditor.costs.category.stock': 'Stock et fournitures',
    'auditor.costs.category.staff': 'Personnel',
    'auditor.costs.category.premises': 'Locaux',
    'auditor.costs.category.transport': 'Transport',
    'auditor.costs.category.taxes': 'Impôts et frais',
    'auditor.costs.category.other': 'Autres',
    'auditor.costs.declared': 'Déclaré {amount}',
    'auditor.costs.declared_total': 'Déclaré par l’entreprise',
    'auditor.costs.verified_gap': 'Écart avec la déclaration',
    'auditor.costs.use_declared': 'Partir des chiffres déclarés',
    'auditor.costs.declared_hint':
        'L’entreprise a déclaré ces chiffres pour le mois. Vérifiez chacun avec les relevés et les reçus et corrigez-le ; tout écart s’explique à l’étape 9.',
    'auditor.costs.not_declared':
        'L’entreprise n’a pas envoyé ses chiffres pour ce mois, il n’y a donc rien à comparer.',
    'auditor.costs.total': 'Total des charges',
    'auditor.costs.hint':
        'Saisissez 0 pour une catégorie sans charge ce mois-ci.',
    'auditor.history.title': 'Historique d’activité',
    'auditor.history.lead':
        'Les entrées et sorties vérifiées des {count} derniers mois, du plus récent au plus ancien.',
    'auditor.history.none': 'Aucun historique vérifié n’est encore au dossier.',
    'auditor.history.month': 'Mois',
    'auditor.history.in': 'Entrées (RWF)',
    'auditor.history.out': 'Sorties (RWF)',
    'auditor.history.checked':
        'J’ai comparé chaque mois aux relevés et ils correspondent.',
    'auditor.premises.title': 'Locaux et actifs',
    'auditor.premises.lead':
        'Qui détient les locaux, et les principaux actifs utilisés pour l’activité.',
    'auditor.premises.tenure': 'Les locaux sont',
    'auditor.premises.tenure.owned': 'Propriété de l’entreprise',
    'auditor.premises.tenure.rented': 'Loués',
    'auditor.premises.tenure.shared': 'Partagés avec une autre entreprise',
    'auditor.premises.assets': 'Principaux actifs',
    'auditor.premises.none':
        'Aucun actif listé. Continuez si l’entreprise n’en utilise aucun.',
    'auditor.premises.item': 'Actif {number}',
    'auditor.premises.asset': 'Description',
    'auditor.premises.value': 'Valeur estimée (RWF)',
    'auditor.premises.remove': 'Retirer l’actif {number}',
    'auditor.premises.add': 'Ajouter un actif',
    'auditor.people.title': 'Administrateurs, propriétaires et direction',
    'auditor.people.lead':
        'Vérifiez qui possède et dirige l’entreprise avant sa première mise en ligne.',
    'auditor.people.owners_confirmed':
        'J’ai vérifié la pièce d’identité de chaque administrateur et propriétaire auprès du registre RDB.',
    'auditor.people.management_confirmed':
        'Les profils de direction correspondent aux personnes rencontrées.',
    'auditor.registration.title': 'Immatriculation et fiscalité',
    'auditor.registration.lead':
        'Le certificat RDB et l’attestation fiscale de la RRA, tels que vous les avez vus.',
    'auditor.registration.confirmed':
        'Le certificat RDB correspond au nom et au code de l’entreprise.',
    'auditor.registration.no_tax':
        'L’entreprise n’a pas d’attestation de régularité fiscale',
    'auditor.registration.tax': 'Expiration de l’attestation fiscale',
    'auditor.trading.title': 'Date de début d’activité',
    'auditor.trading.lead':
        'Le mois où l’entreprise a commencé son activité, d’après ses plus anciens documents.',
    'auditor.trading.since': 'En activité depuis',
    'auditor.available.title': 'Fonds disponibles maintenant',
    'auditor.available.lead':
        'Le remboursement a 7 jours de retard. Notez ce avec quoi l’entreprise pourrait payer aujourd’hui.',
    'auditor.available.proofs': 'Justificatifs vus',
    'auditor.available.amount': 'Disponible maintenant',
    'auditor.available.hint':
        'Espèces en caisse plus soldes bancaires et mobile money. Saisissez 0 s’il n’y en a pas.',
    'auditor.late_reason.title': 'Motif du retard',
    'auditor.late_reason.lead':
        'Choisissez le motif qui convient le mieux. Rien ne se négocie lors de cette visite.',
    'auditor.late_reason.option.sales_fell': 'Baisse des ventes',
    'auditor.late_reason.option.customers_owe': 'Des clients n’ont pas payé',
    'auditor.late_reason.option.unexpected_cost': 'Une dépense imprévue',
    'auditor.late_reason.option.stock_bought': 'Argent utilisé pour le stock',
    'auditor.late_reason.option.owner_away': 'Propriétaire absent ou malade',
    'auditor.late_reason.option.trading_stopped': 'L’activité s’est arrêtée',
    'auditor.late_reason.option.other': 'Autre',
    'auditor.late_reason.note': 'Note (facultative)',
    'auditor.late_reason.note_required': 'Dites ce qui s’est passé',
    'auditor.drawings.title': 'Prélèvements des propriétaires',
    'auditor.drawings.lead':
        'Ce que les propriétaires ont retiré de l’entreprise ce mois-ci, d’après les relevés et le livre de caisse.',
    'auditor.drawings.amount': 'Retiré par les propriétaires ce mois-ci',
    'auditor.drawings.declared':
        'L’entreprise a déclaré {amount} versés aux propriétaires.',
    'auditor.drawings.use_declared': 'Partir du chiffre déclaré',
    'auditor.drawings.declared_hint':
        'Vérifiez-le avec les relevés et le livre de caisse et corrigez-le ; tout écart s’explique à l’étape 9.',
    'auditor.drawings.not_declared':
        'L’entreprise n’a pas envoyé ses chiffres pour ce mois, il n’y a donc rien à comparer.',
    'auditor.drawings.hint':
        'Saisissez 0 si les propriétaires n’ont rien retiré.',
    'auditor.loans.title': 'Autres prêts',
    'auditor.loans.lead':
        'Chaque prêt que l’entreprise doit à quelqu’un d’autre que Rozine, d’après le contrat ou le relevé du prêteur.',
    'auditor.loans.none':
        'Aucun autre prêt noté. Continuez si l’entreprise ne doit rien à personne d’autre.',
    'auditor.loans.item': 'Prêt {number}',
    'auditor.loans.lender': 'Prêteur',
    'auditor.loans.outstanding': 'Restant dû (RWF)',
    'auditor.loans.monthly_payment': 'Mensualité (RWF)',
    'auditor.loans.remove': 'Retirer le prêt {number}',
    'auditor.loans.add': 'Ajouter un prêt',
    'auditor.audit.guide.staff.do':
        'Notez combien de personnes l’entreprise emploie, d’après la déclaration RSSB.',
    'auditor.audit.guide.staff.enter':
        'Un nombre entier. Par exemple 6. Saisissez 0 si personne n’est employé.',
    'auditor.audit.guide.staff.done':
        'Un nombre est saisi et la page de totaux RSSB est vérifiée.',
    'auditor.audit.guide.staff.how':
        'Demandez la dernière déclaration RSSB et lisez le total sur sa page récapitulative. Demandez au propriétaire de masquer les noms ; Rozine ne collecte jamais de données sur les employés.',
    'auditor.audit.guide.expiries.do':
        'Notez quand expirent les attestations de quitus fiscal et RSSB.',
    'auditor.audit.guide.expiries.enter':
        'Deux dates, telles qu’imprimées sur chaque attestation. Par exemple 31/03/2027.',
    'auditor.audit.guide.expiries.done':
        'Les deux dates sont saisies, même si l’une est déjà passée.',
    'auditor.audit.guide.expiries.how':
        'Lisez chaque date sur l’attestation elle-même, pas d’après le propriétaire. Une attestation expirée est notée telle que vous l’avez vue.',
    'auditor.audit.guide.loan_use.do':
        'Indiquez comment les fonds du prêt Rozine ont été utilisés ce mois-ci.',
    'auditor.audit.guide.loan_use.enter':
        'Choisissez comme prévu, en partie ou pas comme prévu. Sauf « comme prévu », ajoutez une ligne, par exemple : une partie a payé le loyer d’octobre.',
    'auditor.audit.guide.loan_use.done':
        'Une réponse est choisie, avec une ligne indiquant où sont allés les fonds s’ils n’ont pas servi comme prévu.',
    'auditor.audit.guide.loan_use.how':
        'Comparez ce que les fonds ont payé avec l’usage annoncé dans le prospectus. Vérifiez les reçus ou relevés des paiements les plus importants.',
    'auditor.audit.guide.changes.do':
        'Posez quatre questions sur les changements depuis la dernière visite.',
    'auditor.audit.guide.changes.enter':
        'Oui ou non pour chacun : un nouveau prêt, un changement de dirigeant, un changement de propriétaires, une action en justice.',
    'auditor.audit.guide.changes.done': 'Chaque question a un oui ou un non.',
    'auditor.audit.guide.changes.how':
        'Posez simplement chaque question au propriétaire et vérifiez l’extrait du registre ou les contrats de prêt quand c’est possible. Un oui est scellé avec le rapport.',
    'auditor.staff.title': 'Effectif',
    'auditor.staff.lead':
        'Combien de personnes l’entreprise emploie, d’après la page de totaux RSSB.',
    'auditor.staff.count': 'Personnes employées',
    'auditor.staff.rssb_checked':
        'J’ai vérifié ce nombre sur la page de totaux RSSB, noms masqués.',
    'auditor.expiries.title': 'Échéances fiscales et RSSB',
    'auditor.expiries.lead':
        'La date d’expiration imprimée sur chaque attestation.',
    'auditor.expiries.tax': 'Quitus fiscal expire le',
    'auditor.expiries.rssb': 'Attestation RSSB expire le',
    'auditor.loan_use.title': 'Usage des fonds du prêt',
    'auditor.loan_use.lead':
        'Les fonds du prêt Rozine ont-ils servi à ce que prévoyait le prospectus ?',
    'auditor.loan_use.option.as_planned': 'Comme prévu',
    'auditor.loan_use.option.partly': 'En partie comme prévu',
    'auditor.loan_use.option.not_as_planned': 'Pas comme prévu',
    'auditor.loan_use.note': 'Note (facultative)',
    'auditor.loan_use.note_required': 'Où sont allés les fonds ?',
    'auditor.changes.title': 'Changements',
    'auditor.changes.lead':
        'L’un de ces points a-t-il changé depuis la dernière visite ?',
    'auditor.changes.kind.new_debt': 'Un nouveau prêt ou une nouvelle dette',
    'auditor.changes.kind.director_change': 'Un changement de dirigeant',
    'auditor.changes.kind.ownership_change':
        'Un changement de propriétaires ou d’actionnaires',
    'auditor.changes.kind.legal_claim':
        'Une action en justice contre l’entreprise',
    'auditor.changes.yes': 'Oui',
    'auditor.changes.no': 'Non',
    'auditor.audit.guide.seal.do':
        'Vérifiez le résultat, puis scellez avec votre code d’authentification.',
    'auditor.audit.guide.seal.enter':
        'Le code à six chiffres de votre application d’authentification.',
    'auditor.audit.guide.seal.done':
        'Toutes les étapes précédentes sont terminées. Le scellement reste désactivé jusque-là.',
    'auditor.audit.guide.seal.how':
        'Relisez les constats. Une fois scellé, le rapport est figé sous votre licence et l’entreprise a 24 heures pour le contester.',
    'auditor.receipt.title': 'Conflit enregistré',
    'auditor.receipt.body.reassignment_pending':
        "Votre conflit a été enregistré. Le travail sur cette mission est arrêté pendant que les Opérations d'audit organisent la réattribution.",
    'auditor.receipt.body.reassigned':
        "Votre conflit a été enregistré et la mission a été réattribuée. Vous n'avez plus accès à son dossier.",
    'auditor.receipt.body.recorded':
        "Votre conflit a été enregistré. Le travail sur cette mission est arrêté et vous n'avez plus accès à son dossier.",
    'auditor.receipt.body.closed':
        "Votre conflit a été enregistré. Les Opérations d'audit ont clôturé cette mission et vous n'avez plus accès à son dossier.",
    'auditor.receipt.status': 'Mission',
    'auditor.receipt.state.reassignment_pending': 'Réattribution en attente',
    'auditor.receipt.state.reassigned': 'Réattribuée',
    'auditor.receipt.state.recorded': 'Enregistré',
    'auditor.receipt.state.closed': "Clôturée par les Opérations d'audit",
    'auditor.receipt.kind': "Type d'intérêt",
    'auditor.receipt.declared': 'Déclaré',
    'auditor.receipt.note': 'Votre explication',
    'auditor.evidence.title': 'Preuves',
    'auditor.evidence.captured': 'Capturé',
    'auditor.evidence.source': 'Source',
    'auditor.evidence.attestation': "Attestation de l'appareil",
    'auditor.evidence.position': 'Position',
    'auditor.evidence.accuracy': 'Précision',
    'auditor.evidence.metres': '±{metres} m',
    'auditor.evidence.unavailable': 'Indisponible',
    'auditor.evidence.digest': 'SHA-256 {digest}…',
    'auditor.evidence.source_companion_device': 'Application de capture',
    'auditor.evidence.source_web_upload': 'Téléversement web',
    'auditor.evidence.attestation_verified': 'Attestée',
    'auditor.evidence.attestation_unverified': 'Non attestée',
    'auditor.evidence.attestation_unavailable': 'Indisponible',
    'auditor.evidence.kind.photo': 'Photo du site',
    'auditor.evidence.kind.check_in': 'Arrivée sur site',
    'auditor.evidence.kind.ledger': 'Document de registre',
    'auditor.evidence.kind.statement': 'Relevé',
    'auditor.evidence.kind.licence_certificate': 'Certificat de licence',
    'auditor.command.checking.title': 'Vérification en cours',
    'auditor.command.checking.body':
        "La réponse à votre dernière action s'est perdue : Rozine vérifie si elle a été enregistrée. Rien n'est renvoyé entre-temps.",
    'auditor.command.unconfirmed.title':
        'Impossible de confirmer votre dernière action',
    'auditor.command.unconfirmed.body':
        'Impossible de joindre Rozine pour vérifier si elle a été enregistrée. Vérifiez à nouveau avant toute autre action — elle ne sera pas envoyée deux fois.',
    'auditor.command.pending.title': 'Enregistrée — traitement en cours',
    'auditor.command.pending.body':
        'Rozine a reçu votre dernière action et la traite encore. Vérifiez à nouveau dans un instant.',
    'auditor.command.not_recorded.title': 'Non enregistrée',
    'auditor.command.not_recorded.body':
        "Rozine n'a aucune trace de votre dernière action. Vous pouvez renvoyer la même demande ; elle ne peut pas être appliquée deux fois.",
    'auditor.command.check_again': 'Vérifier à nouveau',
    'auditor.command.try_again': 'Réessayer',
    'auditor.command.refused.VERSION_CONFLICT':
        'Cet enregistrement a changé depuis son ouverture. La page a été actualisée — vérifiez-la et réessayez.',
    'auditor.command.refused.IDEMPOTENCY_CONFLICT':
        'Cette demande a déjà servi à une autre action. Recommencez depuis la page actualisée.',
    'auditor.command.refused.DIGEST_STALE':
        'Les preuves ont changé après votre aperçu. Relisez le nouvel aperçu et confirmez avec un nouveau code.',
    'auditor.command.refused.EVIDENCE_VERSION_STALE':
        'Les preuves ont changé après votre aperçu. Relisez le nouvel aperçu et confirmez à nouveau.',
    'auditor.command.refused.FINDINGS_VERSION_STALE':
        'Les constats ont changé après votre aperçu. Relisez le nouvel aperçu et confirmez à nouveau.',
    'auditor.command.refused.PROCEDURE_VERSION_STALE':
        'La version de la procédure a changé. Relisez le nouvel aperçu et confirmez à nouveau.',
    'auditor.command.refused.MANDATE_STALE':
        'Les conditions de votre mission ont changé. Relisez la page actualisée et confirmez à nouveau.',
    'auditor.command.refused.ACTION_FORBIDDEN':
        'Vous ne pouvez plus effectuer cette action sur cette mission. Votre accès a changé.',
    'auditor.command.refused.NOT_FOUND':
        'Cet enregistrement ne vous est pas accessible.',
    'auditor.command.refused.STEP_UP_INVALID':
        "Cette confirmation n'a pas abouti. Saisissez un nouveau code de votre authentificateur.",
    'auditor.command.refused.STEP_UP_EXPIRED':
        'Cette confirmation a expiré avant le scellement. Saisissez un nouveau code de votre authentificateur.',
    'auditor.command.refused.denied':
        "Votre accès a changé : l'action n'a pas été effectuée.",
    'auditor.command.refused.failed':
        "L'action n'a pas pu être effectuée. Actualisez la page et réessayez.",
    'auditor.accreditation.badge.none': 'Non accrédité',
    'auditor.accreditation.badge.first_pending': "En cours d'examen",
    'auditor.accreditation.none_line': 'Aucune licence enregistrée',
    'auditor.accreditation.none_body':
        "Soumettez votre licence ICPAR pour examen. La soumission ne vous confère aucun statut : vous ne pourrez prendre de missions qu'après qu'un membre autorisé du personnel Rozine a enregistré le contrôle ICPAR et ses dates.",
    'auditor.accreditation.first_pending_title':
        "Première accréditation en cours d'examen",
    'auditor.accreditation.evidence_line':
        'Certificat {id} · SHA-256 {digest}…',
    'auditor.accreditation.expiry_label_first':
        "Date d'expiration de la licence",
    'auditor.accreditation.first_submit': 'Soumettre votre accréditation',

    'auditor.availability.locked':
        'Votre disponibilité ne peut pas être modifiée ici pour le moment.',
    'auditor.home.unavailable': 'Indisponible',

    'auditor.availability.home_paused_locked':
        "L'affectation ne vous propose pas de missions flash",

    'business.grow.starting': 'Démarrage…',

    'auditor.conflict.not_allowed':
        "Vous ne pouvez plus faire de déclaration sur ce dossier : votre déclaration n'a pas été envoyée.",

    'auditor.jobs.accept_due': 'Accepter · dû le {time}',
    'auditor.jobs.accept_plain': 'Accepter',
    'auditor.jobs.offer_open': "Offre ouverte jusqu'au {time} · encore {left}",
    'auditor.jobs.offer_label': 'Temps restant pour accepter cette offre',
    'auditor.jobs.offer_closed': 'Cette offre est close',
    'auditor.command.refused.ASSIGNMENT_ACCEPTANCE_EXPIRED':
        "Cette offre s'est close avant que votre acceptation n'arrive chez Rozine : elle n'a pas été acceptée. La page a été actualisée.",

    'auditor.standing.reason.ACCREDITATION_REQUIRED':
        "Vous n'avez pas encore d'accréditation approuvée.",
    'auditor.command.refused.ACCREDITATION_REQUIRED':
        "Vous n'avez pas encore d'accréditation approuvée. Aucune mission ne peut vous être proposée d'ici là : rien n'a été modifié.",
    'auditor.standing.reason.ACCREDITATION_EXPIRED':
        'Votre licence a expiré. Renouvelez-la pour recevoir à nouveau des missions.',
    'auditor.command.refused.ACCREDITATION_EXPIRED':
        "Votre licence a expiré. Renouvelez-la pour recevoir à nouveau des missions. Aucune mission ne peut vous être proposée d'ici là : rien n'a été modifié.",
    'auditor.standing.reason.ACCREDITATION_SUSPENDED':
        "Votre accréditation est suspendue par les Opérations d'audit.",
    'auditor.command.refused.ACCREDITATION_SUSPENDED':
        "Votre accréditation est suspendue par les Opérations d'audit. Aucune mission ne peut vous être proposée d'ici là : rien n'a été modifié.",
    'auditor.standing.reason.STANDING_CHECK_REQUIRED':
        "Un contrôle de statut par les Opérations d'audit est attendu.",
    'auditor.command.refused.STANDING_CHECK_REQUIRED':
        "Un contrôle de statut par les Opérations d'audit est attendu. Aucune mission ne peut vous être proposée d'ici là : rien n'a été modifié.",
    'auditor.standing.paused_until_restored':
        "L'affectation est suspendue jusqu'au rétablissement de votre statut. Votre choix d'accepter des audits est conservé.",
    'auditor.standing.turning_on':
        "L'activer n'apportera pas d'offres tant que votre statut n'est pas rétabli.",

    'auditor.accreditation.licence_title': "Licence d'exercice",
    'auditor.accreditation.view_certificate':
        'Télécharger le certificat enregistré',
    'auditor.accreditation.view_submitted': 'Télécharger le certificat soumis',

    'auditor.engagement.head_title': 'Conditions de mission',
    'auditor.engagement.title': 'Conditions de mission',
    'auditor.engagement.lead':
        'Lisez les deux documents en entier avant d’accepter. De nouvelles missions ne vous sont proposées que selon des conditions que vous avez acceptées.',
    'auditor.engagement.synthetic_title': 'Conditions de test synthétiques',
    'auditor.engagement.synthetic_body':
        'Ce sont des conditions de test, pas pour de vraies missions. Les accepter ne représente aucune mission professionnelle réelle.',
    'auditor.engagement.original_language':
        'Les conditions sont affichées dans leur langue d’origine.',
    'auditor.engagement.document.master_services': 'Contrat-cadre de services',
    'auditor.engagement.document.agreed_procedures': 'Procédures convenues',
    'auditor.engagement.document_meta': 'Version {version} · SHA-256 {hash}…',
    'auditor.engagement.open_document': 'Ouvrir le document complet : {title}',
    'auditor.engagement.platform_terms':
        'Ces conditions complètent les documents de Rozine que vous avez déjà acceptés :',
    'auditor.engagement.platform.terms': 'Conditions générales',
    'auditor.engagement.platform.privacy': 'Avis de confidentialité',
    'auditor.engagement.platform.disclaimers': 'Avertissements',
    'auditor.engagement.print': 'Imprimer ou enregistrer en PDF',
    'auditor.engagement.back': 'Retour aux conditions de mission',
    'auditor.engagement.back_to_accept': 'Retour pour accepter les conditions',
    'auditor.engagement.acceptance_title': 'Votre acceptation',
    'auditor.engagement.release_meta':
        'Version {version} · procédure {procedure}',
    'auditor.engagement.release_hash': 'SHA-256 de la publication {hash}…',
    'auditor.engagement.accept_label':
        'J’ai lu et j’accepte le Contrat-cadre de services et les Procédures convenues',
    'auditor.engagement.accept': 'Accepter les conditions',
    'auditor.engagement.accepting': 'Acceptation…',
    'auditor.engagement.acceptance_required':
        'Cochez la case pour confirmer que vous avez lu et acceptez les deux documents.',
    'auditor.engagement.accepted':
        'Vous avez accepté la version {version} le {date}',
    'auditor.engagement.accepted_receipt': 'SHA-256 du reçu {hash}…',
    'auditor.engagement.no_accept':
        'L’acceptation de ces conditions ne vous est pas proposée pour le moment.',
    'auditor.engagement.unavailable':
        'Aucune condition de mission n’est disponible pour le moment',
    'auditor.engagement.unavailable_body':
        'Les nouvelles missions sont suspendues jusqu’à ce que Rozine publie des conditions. Rien ne vous est demandé d’ici là.',
    'auditor.engagement.refused.AUDIT_ENGAGEMENT_VERSION_CONFLICT':
        'Les conditions ont changé avant que votre acceptation n’atteigne Rozine ; rien n’a été accepté. Lisez la version actuelle en entier avant d’accepter.',
    'auditor.engagement.refused.AUDIT_ENGAGEMENT_TERMS_REQUIRED':
        'Ces conditions ont été retirées avant que votre acceptation n’atteigne Rozine ; rien n’a été accepté.',
    'auditor.engagement.banner.required':
        'Lisez et acceptez les conditions de mission pour recevoir de nouvelles missions',
    'auditor.engagement.banner.unavailable':
        'Les conditions de mission ne sont pas disponibles ; les nouvelles missions sont suspendues',
    'auditor.command.refused.AUDIT_ENGAGEMENT_ACCEPTANCE_REQUIRED':
        'Acceptez les conditions de mission actuelles pour continuer.',
    'auditor.command.review_terms': 'Lire les conditions',
    'auditor.seal.save_note': 'Enregistrer la note',
    'auditor.seal.save_note_preview': 'Enregistrer la note pour prévisualiser',
    'auditor.seal.saving_note': 'Enregistrement de la note…',
    'auditor.seal.note_unsaved':
        "Enregistrez votre note avant l'aperçu. L'aperçu, votre code et le sceau portent tous sur la note enregistrée.",
    'auditor.ledger.reported_undeclared': 'Non déclaré',
    'auditor.ledger.reported_undeclared_note':
        "L'entreprise n'a pas déclaré de valeur de stock : il n'y a donc aucun chiffre déclaré auquel comparer votre comptage. Saisissez ce que vous avez compté.",
    'auditor.ledger.reconciles_undeclared':
        "Le rapprochement reste bloqué tant que l'entreprise n'a pas déclaré son stock.",

    'auditor.statements.cover_unavailable': 'Indisponible',
    'auditor.statements.documents': 'Documents sources',
    'auditor.statements.no_documents':
        "Aucun document source n'est enregistré pour ce mois.",
    'auditor.count.period_unavailable': 'Indisponible',

    'auditor.file.start': "Commencer l'audit",
    'auditor.file.starting': 'Démarrage…',
    'auditor.file.application_unavailable':
        "Aucune demande soumise n'est encore disponible pour l'audit.",
    'auditor.command.refused.APPLICATION_VERSION_CONFLICT':
        "La demande de l'entreprise a changé depuis l'ouverture de ce dossier. La page a été actualisée — vérifiez-la et recommencez.",
    'auditor.command.refused.APPLICATION_NOT_SUBMITTED':
        "Cette demande n'a pas été soumise : il n'y a donc encore rien à auditer. La page a été actualisée.",
    'auditor.command.refused.APPLICATION_NOT_FOUND':
        "Cette demande ne vous est plus accessible : rien n'a été commencé.",
    'auditor.command.refused.AUDIT_APPLICATION_BOUND':
        "Un rapport est déjà lié à cette demande : aucun nouveau n'a été commencé. La page a été actualisée — reprenez à partir de là.",
    'auditor.command.refused.AUDIT_REPORT_REASSIGNMENT_REQUIRED':
        "Ce rapport doit être réattribué avant que le travail puisse reprendre : rien n'a été commencé. La page a été actualisée.",

    'auditor.evidence.source_isolated_synthetic':
        'Preuve de test synthétique (isolée)',

    'auditor.ledger.file_type': 'Choisissez le registre au format PDF ou CSV.',
    'auditor.ledger.file_size':
        'Ce fichier dépasse 10 Mo. Téléversez un PDF ou un CSV de 10 Mo au plus.',

    'auditor.seal.note_unsaved_unsealable':
        "Votre note n'est pas encore enregistrée. Enregistrez-la maintenant ; le scellement s'ouvrira quand le rapport sera prêt.",
    'auditor.capture.synthetic':
        'Preuve de test synthétique (isolée) — pas une capture native.',

    'auditor.returned.title.changes_requested': 'Modifications demandées',
    'auditor.returned.title.rejected': 'Déclaration rejetée',
    'auditor.returned.lead.changes_requested':
        "Cette déclaration a été renvoyée à l'entreprise pour le motif ci-dessous. Le rapport est conservé tel qu'il a été renvoyé.",
    'auditor.returned.lead.rejected':
        "Cette version de la déclaration n'a pas pu être vérifiée, pour le motif ci-dessous. Cela concerne la déclaration, pas le crédit de l'entreprise. Le rapport est conservé tel qu'il a été rejeté.",
    'auditor.returned.reason': 'Motif',
    'auditor.returned.recorded': 'Enregistré',
    'auditor.returned.amend': 'Commencer une modification liée',
    'auditor.returned.amended_by':
        'Une modification {report} a été commencée à partir de ce rapport.',
    'auditor.returned.view_amendment': 'Voir la modification',

    'auditor.reason.count': '{count} / {max}',
    'auditor.command.refused.AUDIT_REPORT_DECISION_NOT_ALLOWED':
        "Ce rapport ne peut plus être renvoyé ni rejeté : rien n'a été enregistré. La page a été actualisée.",
    'auditor.command.refused.AUDIT_REPORT_NOT_AMENDABLE':
        "Ce rapport ne peut pas être modifié pour le moment : aucune modification n'a été commencée. La page a été actualisée.",
    'auditor.ledger.download': "Télécharger l'original",

    'auditor.sealed.body_undated':
        'Le rapport est scellé et ne peut plus être modifié. {party} doit encore le cosigner ; il est ensuite publié aux porteurs.',
    'auditor.sealed.unavailable':
        "Ce sceau ne peut pas être vérifié pour le moment — sa clé de signature n'est plus en vigueur. L'enregistrement scellé et son historique restent inchangés.",

    'auditor.sealed.body_published':
        'Scellé et cosigné ; publié aux porteurs le {date}.',
    'auditor.sealed.body_signed':
        "Le rapport est scellé et {party} l'a cosigné. Il sera ensuite publié aux porteurs.",
    'auditor.sealed.body_declined':
        "Le rapport est scellé. {party} l'a contesté au lieu de le cosigner : il n'est donc pas publié.",
    'auditor.sealed.body_overdue':
        "Le rapport est scellé, mais le délai de cosignature de {party} est passé. Il ne peut plus être cosigné et n'est pas publié ; rien n'est approuvé automatiquement.",

    'auditor.command.refused.AUDIT_PROCEDURE_SOURCE_CHANGED':
        'Une source a changé après votre aperçu. Revenez en arrière pour la vérifier, puis prévisualisez à nouveau avant de sceller.',

    'auditor.sealed.body_amended':
        'Vous avez modifié ce rapport : il ne sera ni cosigné ni publié. La modification le remplace.',

    'settlement.notice.checking.title': 'Vérification en cours',
    'settlement.notice.checking.body':
        "La réponse ne nous est pas parvenue : nous vérifions si la demande a été enregistrée. Rien n'est renvoyé entre-temps.",
    'settlement.notice.unconfirmed.title': 'Pas encore confirmé',
    'settlement.notice.unconfirmed.body':
        "Impossible de joindre le serveur pour le confirmer. Rien n'a été renvoyé. Vérifiez de nouveau une fois connecté.",
    'settlement.notice.pending.title': 'Enregistré, pas encore confirmé',
    'settlement.notice.pending.body':
        'Le serveur a enregistré cette demande et la traite encore. Cette page affichera le résultat une fois confirmé.',
    'settlement.notice.not_recorded.title': "Rien n'a été enregistré",
    'settlement.notice.not_recorded.body':
        "Le serveur n'a aucune trace de cette demande. Les informations ont été actualisées ; vous pouvez renvoyer la même demande.",
    'settlement.notice.check_again': 'Vérifier de nouveau',
    'settlement.notice.try_again': 'Renvoyer la même demande',
    'settlement.notice.no_longer_allowed':
        "Rien n'a été enregistré, et cette action n'est plus disponible avec les informations actuelles.",
    'settlement.poll.stopped':
        "Pas encore confirmé. La vérification automatique s'est arrêtée — actualisez pour voir le dernier état.",
    'settlement.poll.refresh': 'Actualiser',
    'settlement.refusal.other':
        'Cette demande a été refusée. Actualisez et réessayez.',
    'settlement.refusal.VALIDATION_FAILED':
        'Certaines informations doivent être corrigées avant de continuer.',
    'settlement.refusal.EXPOSURE_LIMIT':
        "Cela dépasserait l'une de vos limites d'investissement.",
    'settlement.refusal.INSUFFICIENT_AVAILABLE_FUNDS':
        'Votre solde disponible ne couvre pas ce montant.',
    'settlement.refusal.VERSION_CONFLICT':
        'Quelque chose a changé depuis le chargement de la page. Les informations ont été actualisées — vérifiez-les et réessayez.',
    'settlement.refusal.IDEMPOTENCY_CONFLICT':
        'Cette demande a déjà servi à autre chose. Recommencez à partir des informations actuelles.',
    'settlement.refusal.RESERVATION_EXPIRED':
        'Votre réservation de 5 minutes a expiré et le montant a été libéré. Réservez de nouveau pour continuer.',
    'settlement.refusal.CAMPAIGN_CLOSED': "Cette levée n'est plus ouverte.",
    'settlement.refusal.UNITS_UNAVAILABLE':
        "Ce montant n'est plus disponible. Choisissez un montant plus petit ou réessayez plus tard.",
    'settlement.refusal.COMMITMENT_LOCKED':
        'La levée est entièrement financée : cela ne peut plus être annulé.',
    'settlement.refusal.CAMPAIGN_SETTLEMENT_REQUIRED':
        "Des investisseurs se sont déjà engagés dans cette levée : elle ne peut donc pas être annulée ici. Leurs engagements doivent d'abord être réglés.",
    'settlement.refusal.CAMPAIGN_FUNDED':
        'Cette levée est financée et en attente de décaissement : elle ne peut pas être annulée.',
    'settlement.refusal.COMMITMENT_WITHDRAWN':
        'Vous avez déjà retiré cet engagement. Son montant est de nouveau disponible.',
    'settlement.refusal.NOTE_INELIGIBLE':
        "Ce billet de trésorerie n'est pas éligible pour le moment.",
    'settlement.refusal.DISCLOSURE_STALE':
        "L'information a changé. Lisez la version actuelle et confirmez-la de nouveau.",
    'settlement.refusal.POLICY_INPUT_REQUIRED':
        "Ce n'est pas encore disponible : une règle requise n'a pas été définie.",
    'settlement.refusal.DEPOSIT_METHOD_UNVERIFIED':
        "Ce compte n'est pas encore vérifié pour les dépôts.",
    'settlement.refusal.WITHDRAWAL_METHOD_UNVERIFIED':
        'Choisissez un compte vérifié pour le retrait.',
    'settlement.refusal.EXPOSURE_RESERVATION_REQUIRED':
        "Aucune réservation d'emprunt n'est enregistrée pour cette demande : elle ne peut pas être publiée.",
    'settlement.refusal.SIGNATURES_REQUIRED':
        "Tous les signataires requis n'ont pas signé à l'étape Revue.",
    'settlement.refusal.STAFF_RELEASE_REQUIRED':
        "L'équipe Rozine n'a pas encore autorisé cette demande.",
    'settlement.refusal.TERMS_CHANGED':
        'Les conditions ont changé depuis votre signature.',
    'settlement.refusal.FEE_DISCLOSURE_CHANGED':
        "L'information sur les frais de publication a changé. Lisez la version actuelle avant de publier.",
    'settlement.refusal.QUOTE_STALE': "Votre offre n'est plus à jour.",
    'settlement.refusal.APPLICATION_ALREADY_RELEASED':
        'Cette demande a déjà été autorisée.',
    'settlement.refusal.LISTING_ALREADY_PUBLISHED':
        'Cette offre est déjà publiée.',
    'settlement.refusal.NOTHING_DUE':
        "Rien n'est dû sur ce billet de trésorerie pour le moment. La page a été actualisée.",
    'settlement.refusal.NOTE_NOT_SERVICING':
        "Ce billet de trésorerie n'est pas en cours de remboursement ; il n'y a rien à payer.",
    'settlement.refusal.APPLICATION_NOT_RELEASED':
        "Cette demande n'a pas encore été autorisée à la publication.",
    'settlement.refusal.DISBURSEMENT_IN_FLIGHT':
        "L'intention de paiement est déjà enregistrée : elle ne peut plus être modifiée ainsi.",
    'settlement.refusal.PROVIDER_OUTCOME_UNRESOLVED':
        "Le résultat du prestataire n'est pas encore résolu : l'action est bloquée.",
    'settlement.refusal.ACTION_FORBIDDEN':
        'Vous ne pouvez pas faire cela avec votre accès actuel.',
    'settlement.refusal.IDENTITY_VERIFICATION_REQUIRED':
        'Vérifiez votre identité pour investir.',
    'settlement.refusal.RESTRICTION_ACTIVE':
        "Une restriction est en place : ce n'est pas disponible pour le moment.",
    'settlement.refusal.CONNECTED_PARTY':
        'Vous êtes lié à cette entreprise : vous ne pouvez pas participer.',
    'settlement.refusal.SELF_APPROVAL_FORBIDDEN':
        'Un autre membre du personnel doit le faire : vous ne pouvez pas valider votre propre action.',
    'settlement.refusal.STEP_UP_REQUIRED':
        "Une nouvelle confirmation renforcée est d'abord requise.",
    'settlement.refusal.STEP_UP_INVALID':
        "Cette confirmation n'a pas abouti. Saisissez un nouveau code de votre authentificateur.",
    'settlement.refusal.STEP_UP_EXPIRED':
        'Cette confirmation a expiré. Saisissez un nouveau code de votre authentificateur.',
    'settlement.refusal.MANDATE_REQUIRED':
        "Cela nécessite une personne habilitée par le mandat de l'entreprise.",
    'settlement.refusal.STAFF_ACCESS_REQUIRED':
        'Un accès personnel est requis.',
    'settlement.refusal.STAFF_PERMISSION_REQUIRED':
        'Vos autorisations ne couvrent pas cette action.',
    'settlement.refusal.STAFF_VERIFIED_EMAIL_AND_MFA_REQUIRED':
        "Vérifiez votre e-mail et activez l'authentification à deux facteurs pour continuer.",
    'settlement.refusal.MFA_REQUIRED':
        "L'authentification à deux facteurs est requise.",
    'settlement.refusal.NOT_FOUND':
        'Vous ne pouvez plus consulter cet enregistrement.',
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
        "Vous détenez déjà un montant dans l'une de ces offres. Confirmez ou libérez d'abord cette réservation.",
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
        'Les retraits sont suspendus sur Rozine pour le moment. Votre argent reste en sécurité dans votre portefeuille. Réessayez plus tard.',
    'settlement.refusal.RAISES_PAUSED':
        'Les nouvelles levées sont suspendues sur Rozine pour le moment. Votre demande approuvée garde sa place. Publiez-la à la réouverture.',
    'settlement.refusal.BUSINESS_PAUSED':
        'Les nouveaux investissements dans cette entreprise sont suspendus pour le moment. Les engagements déjà pris sont conservés.',
    'settlement.refusal.SANDBOX_PRINCIPAL_LIMIT':
        'Rozine a atteint sa limite de bac à sable pour le principal en cours, donc cette levée ne peut pas encore ouvrir. Votre demande approuvée garde sa place.',
    'settlement.refusal.ONE_OPEN_RAISE':
        'Pendant le test du bac à sable de la CMA, une seule levée peut être ouverte à la fois sur Rozine, et une autre levée est ouverte en ce moment. Votre demande approuvée garde sa place. Publiez-la dès que cette levée sera close.',
    'settlement.refusal.CART_EMPTY': 'Your cart is empty.',
    'settlement.refusal.RISK_ACKNOWLEDGEMENT_REQUIRED':
        'Confirm the risk statements before your first investment.',
    'investor.wallet.c3.available_balance': 'Solde disponible',
    'investor.wallet.c3.total': 'Total du portefeuille',
    'investor.wallet.c3.bucket.available': 'Disponible',
    'investor.wallet.c3.bucket.held': 'Réservé',
    'investor.wallet.c3.bucket.committed': 'Engagé',
    'investor.wallet.c3.spendable':
        "Seul le disponible peut être dépensé. Le réservé est dans un paiement en cours ; l'engagé attend l'émission.",
    'investor.wallet.c3.restricted':
        "Une restriction s'applique depuis le {date}. Les dépôts restent possibles.",
    'investor.wallet.c3.restricted_unavailable':
        "Une restriction s'applique depuis le {date}. Les dépôts ne sont pas disponibles pour le moment.",
    'investor.wallet.c3.no_pending': 'Disponible tout de suite pour investir',
    'investor.wallet.c3.pending_deposits':
        '{amount} pas encore confirmé — hors du total',
    'investor.wallet.c3.no_policy':
        "Les dépôts ne sont pas encore disponibles : aucune règle de dépôt n'a été définie.",
    'investor.wallet.c3.credited_on_success': 'Crédité une fois confirmé',
    'investor.wallet.c3.policy_minimum': 'Minimum {amount}',
    'investor.wallet.c3.policy_maximum': 'Maximum {amount}',
    'investor.wallet.c3.deposit_between':
        'Saisissez un montant entre {minimum} et {maximum}.',
    'investor.wallet.c3.deposit_at_least': 'Saisissez au moins {amount}.',
    'investor.wallet.c3.deposit_at_most': 'Saisissez au plus {amount}.',
    'investor.wallet.c3.deposit_unavailable':
        "Les dépôts ne sont pas encore ouverts sur ce compte. Rozine les active dès que le compte est autorisé à faire des mouvements d'argent.",
    'investor.wallet.c3.intent_only':
        "Cela enregistre votre demande de dépôt. Rien n'est crédité avant la confirmation du paiement.",
    'investor.wallet.c3.holds': 'Réservé pour un paiement',
    'investor.wallet.c3.hold_line': {
        one: '{name} · {count} × montant minimum',
        other: '{name} · {count} × montant minimum',
    },
    'investor.wallet.c3.hold_expires': 'Libéré dans {time} sauf confirmation',
    'investor.hold_float.label':
        'Réservé pour un paiement, {time} restant. Ouvrir le paiement',
    'investor.hold_float.continue': 'Continuer vers le paiement',
    'investor.hold_float.more': {
        one: '+{count} autre réservation dans votre portefeuille',
        other: '+{count} autres réservations dans votre portefeuille',
    },
    'investor.wallet.c3.deposits': 'Dépôts',
    'investor.wallet.c3.deposit_from': 'Dépôt · {method}',
    'investor.wallet.c3.intent.pending': 'Pas encore confirmé',
    'investor.wallet.c3.intent.unknown':
        'Pas encore confirmé — nous vérifions auprès du prestataire',
    'investor.wallet.c3.intent.succeeded': 'Crédité',
    'investor.wallet.c3.intent.failed': "Non abouti — rien n'a été crédité",
    'investor.wallet.c3.intent.failed_next':
        "Le prestataire l'a refusé et rien n'a été prélevé. Réessayez ou utilisez un autre moyen. Si l'échec persiste, contactez support@rozine.rw.",
    'investor.wallet.c3.entry.deposit_in': 'Dépôt · {counterparty}',
    'investor.wallet.c3.entry.deposit_out': 'Virement vers {counterparty}',
    'investor.wallet.c3.entry.hold': 'Réservé pour {name}',
    'investor.wallet.c3.entry.hold_release': 'Réservation libérée · {name}',
    'investor.wallet.c3.entry.commitment': 'Investissement · {name}',
    'investor.wallet.c3.entry.commitment_refund': 'Remboursement · {name}',
    'investor.wallet.c3.movement': 'Type de mouvement',
    'investor.wallet.c3.period': 'Période',
    'investor.wallet.c3.range.today': 'Aujourd’hui',
    'investor.wallet.c3.range.7d': '7 jours',
    'investor.wallet.c3.range.30d': '30 jours',
    'investor.wallet.c3.range.all': 'Depuis le début',
    'investor.wallet.c3.range.all_short': 'Tout',
    'investor.wallet.c3.filter.external': 'Entrées et sorties',
    'investor.wallet.c3.filter.internal': 'Réservations et engagements',
    'investor.wallet.c3.transfer': '{from} → {to}',
    'investor.wallet.c3.history_loading':
        'Chargement de l’historique des transactions…',
    'investor.wallet.c3.older': 'Afficher plus ancien',
    'investor.wallet.c3.receipt_policy': 'Version de la règle',
    'investor.wallet.c3.not_credited':
        "Enregistré, pas encore confirmé. Rien n'a été crédité ; ce ne sera fait qu'après confirmation du paiement.",
    'investor.wallet.c3.not_credited_failed':
        "Le paiement a été confirmé comme non effectué. Rien n'a été crédité.",
    'investor.wallet.c3.credit_receipt': 'Reçu de crédit',
    'investor.wallet.c3.funding': 'Mouvements de fonds',
    'investor.wallet.c3.withdraw_needs_account':
        "Les retraits ne sont pas encore ouverts : ce compte n'a pas de compte de versement vérifié. Liez-en un à votre nom ; Rozine ouvre ensuite les retraits dès que le compte est autorisé à faire des mouvements d'argent.",
    'investor.wallet.c3.withdraw_not_cleared':
        "Votre compte de versement est vérifié. Les retraits s'ouvrent dès que Rozine autorise ce compte à faire des mouvements d'argent ; vous n'avez rien d'autre à faire.",
    'investor.wallet.c3.withdraw_linking_closed':
        'Les retraits ne sont pas encore ouverts. Rozine n’a pas encore ouvert les comptes de versement pour ce portefeuille : il n’y a rien à lier ni à faire pour le moment. Votre solde reste ici en sécurité d’ici là.',
    'investor.wallet.c3.withdraw_not_allowed':
        "Votre compte de versement est vérifié, mais les retraits depuis ce portefeuille ne vous sont pas ouverts pour le moment. Contactez le support Rozine si vous devez retirer de l'argent.",
    'investor.wallet.c3.withdraw_link_account': 'Aller aux comptes liés',
    'investor.wallet.c3.withdraw_at_least': 'Minimum {amount}.',
    'investor.wallet.c3.withdraw_at_most': 'Maximum {amount} par retrait.',
    'investor.wallet.c3.withdraw_over_available':
        'Plus que votre disponible de {amount}.',
    'investor.wallet.c3.withdraw_available': 'Disponible au retrait : {amount}',
    'investor.wallet.c3.provider_charge': 'Frais du prestataire',
    'investor.wallet.c3.withdraw_terms':
        'Retirez entre {minimum} et {maximum} à la fois. Conditions {version}.',
    'investor.wallet.c3.withdraw_only_on_success':
        'Le montant quitte votre solde disponible maintenant et est versé dès que le prestataire confirme. Si le versement échoue, il revient dans votre portefeuille.',
    'investor.wallet.c3.withdrawals': 'Retraits',
    'investor.wallet.c3.withdrawal_to': 'Retrait · {method}',
    'investor.wallet.c3.withdrawal.pending': "En cours d'envoi",
    'investor.wallet.c3.withdrawal.unknown':
        "En cours d'envoi — nous vérifions auprès du prestataire",
    'investor.wallet.c3.withdrawal.succeeded': 'Versé',
    'investor.wallet.c3.withdrawal.failed':
        "N'a pas abouti — remboursé dans votre portefeuille",
    'investor.wallet.c3.withdrawal.failed_next':
        "Le prestataire n'a pas pu le verser : le montant est de nouveau disponible. Vérifiez votre compte de versement et réessayez, ou contactez support@rozine.rw.",
    'investor.wallet.c3.withdrawal_waiting':
        "Réservé pour ce retrait jusqu'à la confirmation du prestataire. Il reste hors de votre solde disponible en attendant.",
    'investor.wallet.c3.settled_receipt.WITHDRAWAL_PAID': 'Reçu de versement',
    'investor.wallet.c3.settled_receipt.WITHDRAWAL_RETURNED':
        'Reçu de remboursement',
    'investor.wallet.c3.entry.withdrawal_in': 'Retour de {counterparty}',
    'investor.wallet.c3.entry.withdrawal_out': 'Retrait · {counterparty}',
    'investor.wallet.c3.entry.resale_out':
        'Achat sur le marché · {counterparty}',
    'investor.wallet.c3.entry.resale_in':
        'Vente sur le marché · {counterparty}',
    'investor.wallet.c3.entry.repayment_in': 'Remboursement · {counterparty}',
    'business.publish.intro':
        "{title} sera visible des investisseurs dès que chaque étape ci-dessous sera remplie. La publication reprend les signatures données à la revue : il n'y a rien de plus à signer ici.",
    'business.publish.release.awaiting':
        "En attente de la revue du personnel Rozine. Le personnel ne libère une demande que si le moteur de notation, le pouvoir de signature et le rapport d'audit sont tous conformes.",
    'business.publish.release.released':
        'Libérée pour la mise en ligne par le personnel Rozine.',
    'business.publish.release.refused': 'Non libérée pour la mise en ligne',
    'business.publish.cause.ENGINE_GATE_FAILED':
        'Les critères de crédit du moteur de notation ne sont pas remplis.',
    'business.publish.cause.AUTHORITY_CHANGED':
        "Le pouvoir de signature de l'entreprise a changé depuis votre signature.",
    'business.publish.cause.REPORT_NOT_CURRENT':
        "Le rapport d'audit n'est plus à jour.",
    'business.publish.cause.EXPOSURE_RESERVATION_REQUIRED':
        "Aucune réservation d'emprunt n'est enregistrée pour cette demande : elle ne peut pas être publiée.",
    'business.publish.cause.SIGNATURES_REQUIRED':
        "Tous les signataires requis n'ont pas signé à l'étape Revue.",
    'business.publish.cause.STAFF_RELEASE_REQUIRED':
        "L'équipe Rozine n'a pas encore autorisé cette demande.",
    'business.publish.cause.TERMS_CHANGED':
        'Les conditions ont changé depuis votre signature.',
    'business.publish.cause.FEE_DISCLOSURE_CHANGED':
        "L'information sur les frais de publication a changé. Lisez la version actuelle avant de publier.",
    'business.publish.cause.QUOTE_STALE': "Votre offre n'est plus à jour.",
    'business.publish.cause.RESTRICTION_ACTIVE':
        "Une restriction s'applique à cette entreprise.",
    'business.publish.cause.RELEASE_CHECK_NOT_COMPLETED':
        "Une vérification d'autorisation n'a pas pu être menée à terme : la demande ne peut pas encore être autorisée.",
    'business.publish.cause.other':
        "Une vérification de libération n'a pas abouti.",
    'business.publish.prerequisites': 'Avant de publier',
    'business.publish.prerequisite.staff_release':
        'Libérée par le personnel Rozine après revue',
    'business.publish.prerequisite.signatures_retained':
        'Vos signatures de la revue sont enregistrées',
    'business.publish.prerequisite.quote_current':
        'Offre inchangée depuis votre signature',
    'business.publish.prerequisite.terms_current':
        'Conditions inchangées depuis votre signature',
    'business.publish.met': 'Fait',
    'business.publish.not_met': 'Pas encore',
    'business.publish.fee_label': 'Frais de mise en ligne',
    'business.publish.fee_waived': 'Supprimés pour le MVP',
    'business.publish.disclosure_title': 'Information sur les frais',
    'business.publish.disclosure_version': 'Information {version}',
    'business.publish.changed':
        "L'offre ou les conditions ont changé depuis votre signature. Relisez-les et signez à nouveau avant de publier.",
    'business.publish.review_again': 'Relire et signer à nouveau',
    'business.publish.blocked':
        "La publication s'ouvrira dès que chaque étape ci-dessus sera remplie.",
    'business.publish.published.title': 'En ligne pour les investisseurs',
    'business.publish.published.body':
        "{title} est en ligne sur le fil des investisseurs. Rien n'a été facturé.",
    'business.publish.published.receipt': 'Reçu de mise en ligne',
    'business.publish.published.reference': 'Référence',
    'business.publish.published.recorded': 'Enregistré',
    'business.publish.published.disclosure': 'Information sur les frais',
    'business.publish.published.campaign': 'Voir la campagne',
    'business.publish.published.home': "Retour à l'accueil",
    'business.publish.scheduled.title': 'Ouverture programmée',
    'business.publish.scheduled.body':
        '{title} s’ouvre aux investisseurs dès que l’argent de l’investissement automatique couvre {pct} % de son objectif. Les levées s’ouvrent dans l’ordre de leur approbation.',
    'business.publish.scheduled.refresh':
        'Votre levée attend depuis 14 jours. Téléversez votre dernier mois de relevés pour revérifier sa couverture. Aucune visite ni aucuns frais.',
    'business.publish.scheduled.ready': 'Argent des investisseurs prêt',
    'business.publish.scheduled.ready_of': '{ready} % sur {needed} % requis',
    'business.publish.scheduled.expected': 'Ouverture prévue',
    'business.publish.scheduled.expected_unknown': 'Pas encore connue',
    'business.publish.scheduled.position': 'Place dans la file',
    'business.publish.scheduled.since': 'Programmée',
    'business.publish.scheduled.note':
        'Une fois ouverte, votre levée dure 30 jours à partir de ce jour. Nous vérifions toutes les quelques minutes et mettons la date à jour chaque jour.',
    'business.campaign.investors.title': 'Investisseurs',
    'business.campaign.investors.all': 'Tout voir ({count}) ›',
    'business.campaign.investors.fewer': 'Voir moins',
    'business.campaign.investors.raised': 'Total levé',
    'business.campaign.investors.holders': 'Détenteurs',
    'business.campaign.investors.average': 'Ticket moyen',
    'business.campaign.investors.mix': 'Répartition',
    'business.campaign.investors.by_capital': 'par capital',
    'business.campaign.investors.kinds.person': 'Particuliers',
    'business.campaign.investors.kinds.organization': 'Institutions',
    'business.campaign.investors.kind.person': 'Investisseur particulier',
    'business.campaign.investors.kind.organization':
        'Investisseur institutionnel',
    'business.campaign.investors.notes': {
        one: '{count} × montant minimum',
        other: '{count} × montant minimum',
    },
    'business.campaign.investors.privacy':
        'Les investisseurs ne sont pas nommés ici : leur identité est protégée par la politique de confidentialité de Rozine.',
    'business.campaign.state.live': 'Active',
    'business.campaign.state.fully_reserved': 'Entièrement réservée',
    'business.campaign.state.funded': 'Financée',
    'business.campaign.state.funded_pending_disbursement':
        'Financée · décaissement en attente',
    'business.campaign.state.disbursing': 'Versement en cours',
    'business.campaign.state.issued': 'Billets de trésorerie émis',
    'business.campaign.state.expired': 'Non remplie',
    'business.campaign.state.cancelled': 'Annulée',
    'business.campaign.state.failed_closing': 'Clôturée et remboursée',
    'business.campaign.state.sold_out_pending_settlement':
        'Entièrement engagée',
    'business.campaign.state.inventory_unavailable': 'Rien de disponible',
    'business.campaign.state.closing_pending_settlement': 'Clôture en cours',
    'business.campaign.state.repaid': 'Entièrement remboursé',
    'business.campaign.state.unavailable': 'Statut indisponible',
    'business.campaign.lifecycle.live': 'Levée · en cours',
    'business.campaign.lifecycle.fully_reserved':
        'Levée · entièrement réservée',
    'business.campaign.lifecycle.sold_out_pending_settlement':
        'Entièrement engagée · règlement en attente',
    'business.campaign.lifecycle.inventory_unavailable':
        'Levée · rien de disponible',
    'business.campaign.lifecycle.closing_pending_settlement':
        'Échéance passée · clôture en cours',
    'business.campaign.restriction.RESTRICTION_ACTIVE':
        'Restreinte depuis le {date}. Les nouveaux engagements sont suspendus pendant la restriction ; ceux déjà pris restent.',
    'business.campaign.restriction.NOTE_INELIGIBLE':
        'Non éligible à de nouveaux engagements depuis le {date} ; ceux déjà pris restent.',
    'business.campaign.tile.committed': 'Engagé',
    'business.campaign.tile.of_target': "De l'objectif",
    'business.campaign.tile.refunded': 'Remboursé',
    'business.campaign.tracker.title': 'Suivi des engagements',
    'business.campaign.tracker.committed_pct': '{pct} % engagé',
    'business.campaign.not_yet_committed': 'Ni engagé ni réservé',
    'business.campaign.closing_now': 'Clôture en cours',
    'business.campaign.committed': 'Engagé',
    'business.campaign.reserved': 'Réservé',
    'business.campaign.reserved_note':
        "Montants bloqués dans le paiement d'un investisseur. Ils ne sont pas encore confirmés.",
    'business.campaign.units':
        '{committed} montants minimums engagés sur {total} · {reserved} réservés · {available} disponibles · {unavailable} indisponibles',
    'business.campaign.closes': 'Clôture le {date}',
    'business.campaign.fully_reserved':
        'Tout ce qui reste disponible est bloqué dans un paiement. Les nouveaux investisseurs ne peuvent pas réserver pour le moment.',
    'business.campaign.unavailable_note':
        'Les montants indisponibles étaient dans un paiement ou un engagement qui a pris fin. Ils ne sont pas en vente.',
    'business.campaign.sold_out':
        "Toute la levée est engagée : aucun nouvel investisseur ne peut participer. La levée n'est pas financée tant que Rozine n'a pas terminé le règlement.",
    'business.campaign.inventory_unavailable':
        "Rien n'est disponible à la réservation et rien n'est bloqué dans un paiement : les nouveaux investisseurs ne peuvent pas s'engager pour le moment.",
    'business.campaign.closing':
        "L'échéance est passée : les nouveaux investisseurs ne peuvent plus s'engager. Rozine clôture la levée et en affichera le résultat ici.",
    'business.campaign.progress_unavailable':
        'La progression de cette levée ne peut pas être affichée pour le moment. Actualisez la page pour réessayer.',
    'business.campaign.tile.deadline': 'Échéance',
    'business.campaign.deadline_passed': 'Échéance passée le {date}',
    'business.campaign.funded':
        'Entièrement financée le {date}. La levée ne peut plus être annulée.',
    'business.campaign.closing_title': 'Décaissement',
    'business.campaign.closing.awaiting.title': 'En attente de décaissement',
    'business.campaign.closing.awaiting.body':
        "Rozine prépare le paiement vers votre compte. Il s'affichera ici une fois envoyé et confirmé.",
    'business.campaign.closing.in_flight.title': 'Pas encore confirmé',
    'business.campaign.closing.in_flight.pending':
        "Le paiement vers votre compte est en cours. Le décaissement s'affichera ici une fois confirmé.",
    'business.campaign.closing.in_flight.unknown':
        "Le résultat du paiement n'est pas encore confirmé. Rien n'est définitif avant cela ; il s'affichera ici une fois confirmé.",
    'business.campaign.disbursed':
        '{amount} ont été décaissés vers {destination}.',
    'business.campaign.raised_gross': 'Levé',
    'business.campaign.platform_fee': 'Frais de plateforme',
    'business.campaign.disbursed_amount': 'Décaissé',
    'business.campaign.destination': 'Vers',
    'business.campaign.effective_at': 'Effectif',
    'business.campaign.effective_date': "Date de l'échéancier (Kigali)",
    'business.campaign.receipt.title': 'Reçu de décaissement',
    'business.campaign.receipt.amount': 'Montant',
    'business.campaign.receipt.reference': 'Référence',
    'business.campaign.receipt.recorded': 'Enregistré',
    'business.campaign.receipt.view': 'Voir le reçu',
    'business.campaign.closed.expired':
        "Cette levée s'est clôturée le {date} avant d'être entièrement financée. {amount} ont été intégralement rendus aux investisseurs, sans frais.",
    'business.campaign.closed.cancelled':
        'Cette levée a été annulée le {date}. {amount} ont été intégralement rendus aux investisseurs, sans frais.',
    'business.campaign.closed.failed_closing':
        "Cette levée s'est clôturée le {date} sans versement. {amount} ont été intégralement rendus aux investisseurs, sans frais.",
    'business.campaign.closed.expired_none':
        "Cette levée s'est clôturée le {date} avant tout engagement d'investisseur : il n'y avait rien à rembourser.",
    'business.campaign.closed.cancelled_none':
        "Cette levée a été annulée le {date} avant tout engagement d'investisseur : il n'y avait rien à rembourser.",
    'business.campaign.closed.failed_closing_none':
        "Cette levée s'est clôturée le {date} sans versement. Aucun investisseur ne s'était engagé : il n'y avait rien à rembourser.",
    'business.campaign.cancel.open': 'Annuler cette levée',
    'business.campaign.cancel.cancelling': 'Annulation…',
    'business.campaign.cancel.title': 'Annuler cette levée ?',
    'business.campaign.cancel.body':
        "La levée est définitivement close et n'accepte plus d'investisseurs. Cette action est irréversible.",
    'business.campaign.cancel.reason': 'Motif (facultatif)',
    'business.campaign.cancel.confirm': 'Annuler la levée',
    'business.campaign.cancel.keep': 'Continuer la levée',
    'admin.disbursements.col.provider': 'Prestataire',
    'admin.disbursements.state.queued': 'Intention enregistrée · en file',
    'admin.disbursements.state.succeeded': 'Payé · rapproché',
    'admin.disbursements.state.failed_closing': 'Clôture en échec · remboursé',
    'admin.disbursements.provider.none': 'Non envoyé',
    'admin.disbursements.provider.pending': 'En attente · pas encore confirmé',
    'admin.disbursements.provider.unknown': 'Inconnu · pas encore confirmé',
    'admin.disbursements.provider.succeeded': 'Réussi · vérifié',
    'admin.disbursements.provider.failed': 'Échoué · vérifié',
    'admin.disbursements.older': 'Décaissements plus anciens',
    'admin.disbursements.deadline': 'Échéance',
    'admin.disbursements.deadline_unavailable': 'Aucune échéance établie',
    'admin.disbursements.causes': 'Causes',
    'admin.disbursements.receipt.code': 'Reçu',
    'admin.disbursements.receipt.reference': 'Référence',
    'admin.disbursements.receipt.amount': 'Montant',
    'admin.disbursements.receipt.recorded_at': 'Enregistré le',
    'admin.disbursements.receipt.revision': 'Révision',
    'admin.disbursements.check.not_run': 'Pas encore exécuté',
    'admin.disbursements.check.passed': 'Réussi',
    'admin.disbursements.check.failed': 'Échoué',
    'admin.disbursements.precheck.title': 'Contrôle préalable',
    'admin.disbursements.checked_at': 'Contrôlé le',
    'admin.disbursements.policy_version': 'Version de la politique',
    'admin.disbursements.intent.title': 'Intention de paiement',
    'admin.disbursements.intent.not_payment':
        "Intention enregistrée — ce n'est pas un paiement. Le service de paiement ne l'envoie qu'après sa propre revérification.",
    'admin.disbursements.intent.not_sent':
        "Pas encore envoyé : le service n'a pas encore envoyé ce paiement.",
    'admin.disbursements.operation': 'Opération',
    'admin.disbursements.dispatch.title': 'Envoi',
    'admin.disbursements.dispatch.sent_at': 'Envoyé le',
    'admin.disbursements.dispatch.recheck': 'Revérification du service',
    'admin.disbursements.outcome.title': 'Résultat du prestataire',
    'admin.disbursements.outcome.pending':
        "En attente : le prestataire n'a pas confirmé de résultat. Ce n'est ni payé ni en échec.",
    'admin.disbursements.outcome.unknown':
        "Inconnu : le résultat du prestataire n'est pas confirmé. Ce n'est ni payé ni en échec.",
    'admin.disbursements.outcome.succeeded':
        'Réussi : le prestataire a vérifié le paiement.',
    'admin.disbursements.outcome.failed':
        'Échoué : le prestataire a vérifié un échec définitif.',
    'admin.disbursements.outcome.failed_unreconciled':
        "Pas encore rapproché : rien n'est clôturé ni remboursé tant que l'échec n'est pas rapproché.",
    'admin.disbursements.outcome.exception':
        "Exception de rapprochement : la réponse du prestataire est contradictoire ou ne peut être résolue. Ce décaissement reste bloqué et n'est pas rapproché.",
    'admin.disbursements.outcome.reference': 'Référence du prestataire',
    'admin.disbursements.outcome.error_code': "Code d'erreur",
    'admin.disbursements.outcome.observed_at': 'Observé le',
    'admin.disbursements.outcome.effective_at': 'Effectif le',
    'admin.disbursements.outcome.reconciliation': 'Rapprochement',
    'admin.disbursements.outcome.reconciled_at': 'Rapproché le',
    'admin.disbursements.outcome.requery_note':
        "Interroger à nouveau le prestataire porte sur cette même opération. Le paiement n'est jamais renvoyé. Un rapprochement planifié l'interroge aussi.",
    'admin.disbursements.reconciliation.unreconciled': 'Pas encore rapproché',
    'admin.disbursements.reconciliation.matched': 'Rapproché',
    'admin.disbursements.reconciliation.exception':
        'Exception · bloqué, non rapproché',
    'admin.disbursements.hold.title': 'Suspension',
    'admin.disbursements.hold.release_note':
        "Lever la suspension permet au paiement automatique de reprendre. Tout membre du personnel autorisé peut la lever, y compris celui qui l'a posée.",
    'admin.disbursements.issue.title': 'Émission',
    'admin.disbursements.issue.holdings': 'Titres émis',
    'admin.disbursements.issue.issued_at': 'Émis le',
    'admin.disbursements.issue.effective_date': "Date d'effet (Kigali)",
    'admin.disbursements.refund.title': 'Remboursements',
    'admin.disbursements.refund.commitments': 'Engagements remboursés',
    'admin.disbursements.refund.total': 'Total remboursé',
    'admin.disbursements.ledger': 'Ouvrir dans le grand livre',
    'admin.disbursements.attention_count': '{count} à examiner',
    'admin.disbursements.automation.title': 'Paiement automatique',
    'admin.disbursements.automation.payout': "L'entreprise reçoit",
    'admin.disbursements.automation.rule': 'Règle',
    'admin.disbursements.automation.waiting.verified_payout_destination':
        "En attente d'une destination de paiement vérifiée. Le paiement démarre automatiquement dès que la destination de l'entreprise est vérifiée.",
    'admin.disbursements.automation.waiting.next_run':
        'Le paiement démarre automatiquement au prochain passage.',
    'admin.disbursements.command.release_hold': 'Lever la suspension',
    'admin.disbursements.command.requery':
        'Interroger à nouveau le prestataire',
    'admin.disbursements.stage.release_hold.title': 'Lever cette suspension',
    'admin.disbursements.stage.release_hold.body':
        'Le paiement automatique reprend une fois la suspension levée. Il revient là où il en était avant la suspension.',
    'admin.disbursements.stage.release_hold.cta': 'Lever la suspension',
    'admin.disbursements.stage.release_hold.placeholder':
        "ex. L'entreprise a confirmé son nouveau numéro MoMo.",
    'admin.disbursements.stage.requery.title':
        'Interroger à nouveau le prestataire',
    'admin.disbursements.stage.requery.body':
        "Cela interroge le prestataire sur la même opération. Le paiement n'est jamais renvoyé, et rien n'est marqué comme rapproché : la réponse passe par le rapprochement comme toute autre.",
    'admin.disbursements.stage.requery.cta': 'Interroger le prestataire',
    'admin.disbursements.stage.requery.placeholder':
        "ex. La page d'état du prestataire indique que la panne est terminée.",
    'admin.applications.release.title': 'Libération pour la mise en ligne',
    'admin.applications.release.state.awaiting_staff_review':
        "En attente d'examen",
    'admin.applications.release.state.released': 'Libéré',
    'admin.applications.release.state.refused': 'Refusé',
    'admin.applications.release.explain':
        "La libération permet à l'entreprise de publier cette levée. Les contrôles du moteur, du mandat et du rapport doivent réussir, et elle ne peut pas passer outre un contrôle en échec.",
    'admin.applications.release.gates': 'Contrôles de libération',
    'admin.applications.release.gate.engine': "Moteur d'évaluation",
    'admin.applications.release.gate.authority': "Mandat de l'entreprise",
    'admin.applications.release.gate.report':
        "Rapport d'audit de mise en ligne",
    'admin.applications.release.gate_state.passed': 'Réussi',
    'admin.applications.release.gate_state.failed': 'Bloqué',
    'admin.applications.release.cause.ENGINE_GATE_FAILED':
        'Les critères de crédit du moteur de notation ne sont pas remplis.',
    'admin.applications.release.cause.AUTHORITY_CHANGED':
        "Le pouvoir de signature de l'entreprise a changé après sa signature.",
    'admin.applications.release.cause.MANDATE_UNVERIFIED':
        "Le mandat de signature de l'entreprise n'est pas vérifié.",
    'admin.applications.release.cause.REPORT_NOT_CURRENT':
        "Le rapport d'audit n'est plus à jour.",
    'admin.applications.release.cause.EXPOSURE_RESERVATION_REQUIRED':
        "Aucune réservation d'emprunt n'est enregistrée pour cette demande.",
    'admin.applications.release.cause.SIGNATURES_REQUIRED':
        "Tous les signataires requis n'ont pas signé à l'étape Revue.",
    'admin.applications.release.cause.STAFF_RELEASE_REQUIRED':
        "La validation enregistrée ne correspond plus à ce que l'entreprise a signé.",
    'admin.applications.release.cause.TERMS_CHANGED':
        "Les conditions ont changé après la signature de l'entreprise.",
    'admin.applications.release.cause.FEE_DISCLOSURE_CHANGED':
        "L'information sur les frais de cotation a changé.",
    'admin.applications.release.cause.QUOTE_STALE':
        "Le devis n'est plus à jour.",
    'admin.applications.release.cause.RESTRICTION_ACTIVE':
        "Une restriction s'applique à cette entreprise.",
    'admin.applications.release.cause.RELEASE_CHECK_NOT_COMPLETED':
        "Cette vérification n'a pas pu être effectuée.",
    'admin.applications.release.cause.other':
        "Cette vérification n'a pas réussi.",
    'admin.applications.release.gate_state.waiting': 'Non vérifié',
    'admin.applications.release.cause.waiting':
        "Non vérifié tant que le contrôle « {check} » n'a pas réussi.",
    'admin.applications.release.blocked_next':
        "L'entreprise voit le même motif sur sa page Publier. Une fois corrigé, les contrôles sont relancés et Libérer apparaît ici.",
    'admin.applications.release.next.ENGINE_GATE_FAILED':
        "Les derniers chiffres de l'entreprise ne justifient plus ce billet de trésorerie. L'entreprise obtient un nouveau devis et signe à nouveau.",
    'admin.applications.release.next.AUTHORITY_CHANGED':
        "L'entreprise signe à nouveau selon son mandat de signature actuel.",
    'admin.applications.release.next.MANDATE_UNVERIFIED':
        "Le mandat de signature de l'entreprise doit être vérifié. Consultez le profil de l'entreprise.",
    'admin.applications.release.next.REPORT_NOT_CURRENT':
        'Un nouvel audit de mise en vente doit être scellé avant la libération.',
    'admin.applications.release.next.EXPOSURE_RESERVATION_REQUIRED':
        "L'entreprise soumet à nouveau la demande, ce qui réserve son emprunt.",
    'admin.applications.release.next.SIGNATURES_REQUIRED':
        "Les signataires restants signent à l'étape Révision sur le compte de l'entreprise.",
    'admin.applications.release.next.STAFF_RELEASE_REQUIRED':
        "L'entreprise a signé à nouveau après la libération. Vérifiez les nouvelles conditions, puis libérez à nouveau.",
    'admin.applications.release.next.TERMS_CHANGED':
        "L'entreprise accepte les conditions actuelles et signe à nouveau.",
    'admin.applications.release.next.FEE_DISCLOSURE_CHANGED':
        "L'entreprise lit l'information actuelle sur les frais et signe à nouveau.",
    'admin.applications.release.next.QUOTE_STALE':
        "L'entreprise actualise son devis et signe à nouveau.",
    'admin.applications.release.next.RESTRICTION_ACTIVE':
        "Examinez la restriction sur le profil de l'entreprise. La libération attend sa levée.",
    'admin.applications.release.next.RELEASE_CHECK_NOT_COMPLETED':
        "Le contrôle s'est arrêté avant la fin. Rouvrez la demande pour le relancer et prévenez l'équipe technique s'il s'arrête encore.",
    'admin.applications.release.next.other':
        "Ouvrez le profil de l'entreprise pour voir ce qui a changé. Le code au survol aide l'équipe technique.",
    'admin.applications.release.blocked':
        'Un contrôle a échoué : cette demande ne peut pas être libérée. La libération ne passe jamais outre un contrôle en échec.',
    'admin.applications.release.receipt': 'Reçu de libération',
    'admin.applications.release.command': 'Libérer pour la mise en ligne',
    'admin.applications.release.stage.title': 'Libérer cette demande',
    'admin.applications.release.stage.body':
        "L'entreprise pourra alors publier sa levée. Rien n'est mis en ligne ni financé tant qu'elle ne l'a pas fait.",
    'admin.applications.release.stage.cta': 'Libérer',
    'admin.applications.release.stage.placeholder':
        'ex. Moteur, mandat et rapport scellé tous confirmés.',
    'investor.audit.tolerance': 'Tolérance encadrée',
    'investor.audit.reconciliation': 'DÉCLARATION DE RAPPROCHEMENT',
    'investor.deal.ebitda_unavailable': 'Indisponible',
    'investor.deal.ebitda_not_sourced': "Non établi en tant qu'EBITDA",
    'investor.deal.photos_none': "L'entreprise n'a publié aucune photo.",
    'investor.deal.photo_unavailable': 'Image indisponible',
    'investor.deal.restriction.NOTE_INELIGIBLE':
        "Investissement suspendu : ce billet de trésorerie n'est pas éligible pour le moment",
    'investor.deal.restriction.RESTRICTION_ACTIVE':
        "Investissement suspendu : une restriction s'applique",
    'investor.deal.restriction.body':
        "Depuis le {date}. La levée elle-même se poursuit en l'état ; les nouvelles réservations attendent la levée de la restriction.",
    'investor.deal.lifecycle.live': 'En cours',
    'investor.deal.lifecycle.fully_reserved': 'Entièrement réservé',
    'investor.deal.lifecycle.sold_out_pending_settlement':
        'Entièrement engagée',
    'investor.deal.lifecycle.inventory_unavailable': 'Rien de disponible',
    'investor.deal.lifecycle.closing_pending_settlement': 'Clôture en cours',
    'investor.deal.lifecycle.funded': 'Entièrement financé',
    'investor.deal.lifecycle.disbursing': 'Versement en cours',
    'investor.deal.lifecycle.issued': 'Billets de trésorerie émis',
    'investor.deal.lifecycle.expired': 'Non rempli',
    'investor.deal.lifecycle.cancelled': 'Annulé',
    'investor.deal.lifecycle.failed_closing': 'Clôturé et remboursé',
    'investor.deal.notice.fully_reserved.title':
        'Tout est réservé pour le moment',
    'investor.deal.notice.fully_reserved.body':
        "Tout ce qui reste disponible est réservé dans les paiements d'autres investisseurs. Revenez plus tard.",
    'investor.deal.notice.sold_out_pending_settlement.title':
        'La levée est entièrement engagée',
    'investor.deal.notice.sold_out_pending_settlement.body':
        "Les investisseurs se sont engagés sur toute la levée. Le règlement n'est pas encore enregistré ; les billets de trésorerie ne sont émis qu'après le versement des fonds à l'entreprise.",
    'investor.deal.notice.inventory_unavailable.title':
        "Rien n'est disponible pour le moment",
    'investor.deal.notice.inventory_unavailable.body':
        'Rien ne peut être réservé pour le moment. Revenez plus tard.',
    'investor.deal.notice.closing_pending_settlement.title':
        'Cette levée est close',
    'investor.deal.notice.closing_pending_settlement.body':
        "L'échéance est passée et la levée est en cours de clôture. Tout remboursement dû apparaît dans votre portefeuille dès qu'il est enregistré.",
    'investor.deal.notice.funded.title': 'Entièrement financé',
    'investor.deal.notice.funded.body':
        "Les engagements sont verrouillés pendant le versement à l'entreprise. Les billets de trésorerie sont émis une fois ce paiement confirmé.",
    'investor.deal.notice.disbursing.title':
        "Versement à l'entreprise en cours",
    'investor.deal.notice.disbursing.body':
        "Le paiement à l'entreprise n'est pas encore confirmé. Les billets de trésorerie ne sont émis qu'après confirmation.",
    'investor.deal.notice.issued.title': 'Cette levée est clôturée',
    'investor.deal.notice.issued.body':
        "L'entreprise a été payée et les billets de trésorerie ont été émis à ses investisseurs.",
    'investor.deal.notice.expired.title':
        "Cette levée n'a pas été remplie à temps",
    'investor.deal.notice.expired.body':
        'Chaque engagement a été remboursé intégralement, sans frais.',
    'investor.deal.notice.cancelled.title': "L'entreprise a annulé cette levée",
    'investor.deal.notice.cancelled.body':
        'Chaque engagement a été remboursé intégralement, sans frais.',
    'investor.deal.notice.failed_closing.title':
        "Cette levée s'est clôturée sans versement",
    'investor.deal.notice.failed_closing.body':
        "Le versement à l'entreprise n'a pas eu lieu : chaque engagement a été remboursé intégralement.",
    'investor.deals.paused': 'Suspendu',
    'investor.deal.cap.max': {
        one: "Jusqu'à {count} × le montant minimum d'investissement : {reason}.",
        other: "Jusqu'à {count} × le montant minimum d'investissement : {reason}.",
    },
    'investor.deal.cap.none': 'Vous ne pouvez plus investir ici : {reason}.',
    'investor.deal.cap.reason.raise_cap':
        'votre plafond par investisseur pour cette levée',
    'investor.deal.cap.reason.raise_cap_institution':
        'la limite de votre institution pour cette levée',
    'investor.deal.cap.reason.availability':
        "c'est tout ce qui reste disponible",
    'investor.deal.cap.reason.restriction': "une restriction s'applique",
    'investor.deal.cap.reason.connected_party':
        'vous êtes lié à cette entreprise',
    'investor.updates.published_photos': 'PHOTOS PUBLIÉES',
    'investor.checkout.c3.processing': 'Envoi…',
    'investor.checkout.c3.hold_ended':
        'Votre réservation est terminée — ce montant a peut-être été libéré',
    'investor.checkout.c3.hold_left':
        'Réservé pour vous · {time} pour confirmer',
    'investor.checkout.c3.committed': 'Engagé',
    'investor.checkout.c3.committed_body':
        "Engagé — vos billets de trésorerie sont émis après le paiement de l'entreprise. D'ici là, c'est un engagement, pas une détention.",
    'investor.checkout.c3.view_awaiting': "Voir dans « En attente d'émission »",
    'investor.checkout.c3.reserved_title': 'Confirmez votre investissement',
    'investor.checkout.c3.held_amount': 'Réservé sur le disponible',
    'investor.checkout.c3.release': 'Libérer ce montant',
    'investor.checkout.c3.confirm_fine_print':
        "Payer engage le montant réservé. Vous pouvez vous retirer, avec un remboursement complet, tant que la levée n'a pas atteint 100 %. Si la levée n'est pas complète, votre argent revient dans votre portefeuille.",
    'investor.checkout.c3.at_maturity': {
        one: 'Retour sur {count} mois',
        other: 'Retour sur {count} mois',
    },
    'investor.checkout.c3.indicative':
        "Indicatif jusqu'à la réservation : les droits exacts de vos billets de trésorerie sont fixés à la réservation.",
    'investor.checkout.c3.reserve': 'Réserver · {amount}',
    'investor.notices.title': 'Notifications',
    'investor.notices.unread_count': '{count} non lues',
    'investor.notices.ago.now': 'À l’instant',
    'investor.notices.ago.minutes': 'il y a {count} min',
    'investor.notices.ago.hour': 'il y a 1 heure',
    'investor.notices.ago.hours': 'il y a {count} heures',
    'investor.notices.ago.day': 'il y a 1 jour',
    'investor.notices.ago.days': 'il y a {count} jours',
    'investor.notices.unread': 'Non lue',
    'investor.notices.mark_all': 'Tout marquer comme lu',
    'investor.notices.close': 'Fermer les notifications',
    'investor.notices.loading': 'Chargement des notifications',
    'investor.notices.failed': "Vos notifications n'ont pas pu être chargées.",
    'investor.notices.retry': 'Réessayer',
    'investor.notices.empty': 'Aucune notification pour le moment.',
    'investor.notices.business.deposit_received.title': 'Dépôt reçu',
    'investor.notices.business.deposit_received.body':
        "{amount} est maintenant dans le portefeuille de l'entreprise.",
    'investor.notices.business.application_approved.title': 'Demande approuvée',
    'investor.notices.business.application_approved.body':
        '{title} est approuvée pour {amount} sur {months} mois. Relisez et signez pour publier la levée.',
    'investor.notices.business.application_closed.title': 'Demande clôturée',
    'investor.notices.business.application_closed.body':
        '{title} pour {amount} est clôturée car son offre ne peut plus être approuvée. Lancez une nouvelle demande pour obtenir une offre à jour.',
    'investor.notices.business.repayment_received.title': 'Remboursement reçu',
    'investor.notices.business.repayment_received.body':
        '{amount} a été payé depuis votre portefeuille pour {title}, échéance {instalments}.',
    'investor.notices.business.withdrawal_sent.title': 'Retrait envoyé',
    'investor.notices.business.withdrawal_sent.body':
        '{amount} a été envoyé vers {account}.',
    'investor.notices.business.withdrawal_returned.title': 'Retrait remboursé',
    'investor.notices.business.withdrawal_returned.body':
        "Le versement de {amount} vers {account} n'a pas abouti. Il est de retour dans le portefeuille de l'entreprise.",
    'investor.notices.auditor.accreditation_approved.title':
        'Accréditation active',
    'investor.notices.auditor.accreditation_approved.body':
        "La licence {licence} est vérifiée jusqu'au {date}. Vous pouvez maintenant accepter des missions d'audit.",
    'investor.notices.auditor.accreditation_rejected.title':
        'Votre accréditation doit être revue',
    'investor.notices.auditor.accreditation_rejected.body':
        '{reason} Téléversez un certificat corrigé depuis votre profil.',
    'investor.notices.auditor.accreditation_renewal_due.title':
        "Renouvellement de l'accréditation à prévoir",
    'investor.notices.auditor.accreditation_renewal_due.body':
        "La licence {licence} expire le {date}. Téléversez le renouvellement depuis votre profil pour continuer à accepter des missions d'audit.",
    'investor.notices.auditor.report_reminder.title':
        "Rappel de rapport d'audit",
    'investor.notices.auditor.report_reminder.body_monthly':
        "Rozine vous rappelle que l'audit de {month} pour {business} est attendu au plus tard le {date}.",
    'investor.notices.auditor.report_reminder.body_flash':
        "Rozine vous rappelle que l'audit flash pour {business} est attendu au plus tard le {date}.",
    'investor.notices.support.complaint_acknowledged.title':
        'Rozine a bien reçu votre réclamation',
    'investor.notices.support.complaint_acknowledged.body':
        'Nous avons bien reçu la réclamation {reference} et l’examinons. Nous visons à la résoudre sous 48 heures.',
    'investor.notices.support.complaint_answered.title':
        'Rozine a répondu à votre réclamation',
    'investor.notices.support.complaint_answered.body':
        'Une nouvelle réponse est disponible pour la réclamation {reference}.',
    'investor.notices.support.complaint_resolved.title': 'Réclamation résolue',
    'investor.notices.support.complaint_resolved.body':
        'La réclamation {reference} est résolue. Ouvrez-la pour lire la résolution.',
    'support.chat.title': 'Assistance Rozine',
    'support.chat.open': "Contacter l'assistance Rozine",
    'support.chat.clocks':
        'Accusé de réception sous 4 heures, résolution sous 48',
    'support.chat.reference': 'Référence {reference}',
    'support.chat.greeting':
        'Dites-nous ce qui ne va pas. Votre message ouvre une réclamation avec un numéro de référence. Nous en accusons réception sous 4 heures et la résolvons sous 48 heures, ou nous vous disons pourquoi et quand.',
    'support.chat.cma':
        'Vous pouvez saisir la Capital Market Authority à tout moment.',
    'support.chat.closed': 'Cette réclamation est résolue.',
    'support.chat.new': 'Nouveau message',
    'support.chat.message': 'Votre message',
    'support.chat.placeholder': 'Écrivez votre message…',
    'support.chat.send': 'Envoyer',
    'support.chat.list': 'Vos réclamations',
    'support.chat.opened': 'Ouverte le {at}',
    'support.chat.resolution': 'Résolution · {at}',
    'support.chat.status.awaiting': 'En attente de réponse',
    'support.chat.status.answered': 'Répondue',
    'support.chat.status.resolved': 'Résolue',
    'investor.notices.auditor.job_offered.title': "Nouvelle mission d'audit",
    'investor.notices.auditor.job_offered.body_flash':
        'Audit flash chez {business}, {location}. Acceptez avant {time}.',
    'investor.notices.auditor.job_offered.body_routine':
        'Audit de routine chez {business}, {location}. Acceptez avant {time}.',
    'investor.notices.auditor.job_offered.body_statement_review':
        'Revue des relevés pour {business}, {location}. Acceptez avant {time}.',
    'investor.notices.auditor.job_offered.type.flash': 'Audit flash',
    'investor.notices.auditor.job_offered.type.routine': 'Audit de routine',
    'investor.notices.auditor.job_offered.type.statement_review':
        'Revue des relevés',
    'investor.notices.auditor.job_offered.accepted':
        '{job} chez {business}, {location}. Vous l’avez acceptée.',
    'investor.notices.auditor.job_offered.declined':
        '{job} chez {business}, {location}. Vous l’avez refusée.',
    'investor.notices.auditor.job_offered.expired':
        '{job} chez {business}, {location}. L’offre a expiré.',
    'investor.notices.auditor.job_offered.withdrawn':
        '{job} chez {business}, {location}. L’offre a été retirée.',
    'investor.notices.business.report_sealed.title':
        "Rapport d'audit prêt à examiner",
    'investor.notices.business.report_sealed.body':
        "{auditor} a scellé votre rapport d'audit. Examinez-le et contestez-le en cas d'erreur.",
    'investor.notices.business.report_sealed.body_due':
        "{auditor} a scellé votre rapport d'audit. Contestez-le avant {time} en cas d'erreur.",
    'investor.notices.business.report_review_closing.title':
        'Fin du délai de revue',
    'investor.notices.business.report_review_closing.body':
        "Votre fenêtre pour contester le rapport d'audit se ferme à {time}. Sans action de votre part, il est publié tel que scellé.",
    'investor.notices.business.reporting_window_open.title':
        'Audit mensuel ouvert',
    'investor.notices.business.reporting_window_open.body':
        "Votre audit de {month} a commencé. Préparez les relevés et registres du mois pour que votre Audit Partner les vérifie et scelle le rapport d'audit avant le {date}. Vous l'examinez ensuite et pouvez le contester.",
    'investor.notices.business.readiness_stage_changed.title':
        'Étape de préparation modifiée',
    'investor.notices.business.readiness_stage_changed.body':
        'Votre rapport de {month} vous fait passer de {previous} à {stage}.',
    'investor.notices.business.readiness_requirement_due.title':
        'Nouvelle exigence',
    'investor.notices.business.readiness_requirement_due.body':
        '{requirement} s’applique désormais à votre entreprise. À remplir d’ici le {date}.',
    'investor.notices.business.readiness_requirement_closing.title':
        'Exigence bientôt due',
    'investor.notices.business.readiness_requirement_closing.body':
        '{requirement} est à remplir d’ici le {date}. Votre CPA la confirme lors de la prochaine visite.',
    'investor.notices.business.readiness_requirement_overdue.title':
        'Exigence en retard',
    'investor.notices.business.readiness_requirement_overdue.body':
        '{requirement} était due le {date}. Votre prochaine levée attend qu’elle soit remplie.',
    'investor.notices.business.visit_ready_open.title':
        'Préparez la visite de ce mois',
    'investor.notices.business.visit_ready_open.body':
        'Votre remboursement est dû le {date}. Votre Audit Partner demandera {items} éléments lors de la visite de ce mois ; la liste sur votre page Remboursements indique ce qu’est chacun et où l’obtenir.',
    'investor.notices.business.visit_ready_reminder.title':
        'Liste de visite incomplète',
    'investor.notices.business.visit_ready_reminder.body':
        '{open} éléments sur {items} ne sont pas encore cochés pour le remboursement dû le {date}. Cochez chacun dès qu’il est prêt pour la visite de votre Audit Partner.',
    'investor.notices.business.raise_expired.title':
        'Levée clôturée sans financement complet',
    'investor.notices.business.raise_expired.body':
        "{title} s'est clôturée à son échéance avec {committed} engagés sur {target}. Les investisseurs ont été remboursés et aucun frais n'a été prélevé.",
    'investor.notices.market.units_bought.title': 'Parts achetées',
    'investor.notices.market.units_bought.body': {
        one: 'Vous avez acheté {count} × le montant minimum de {title} sur le marché pour {amount}.',
        other: 'Vous avez acheté {count} × le montant minimum de {title} sur le marché pour {amount}.',
    },
    'investor.notices.market.units_sold.title': 'Parts vendues',
    'investor.notices.market.units_sold.body': {
        one: 'Vos {count} × montant minimum de {title} sont vendus. {amount} a été crédité sur votre portefeuille après {fee} de frais de revente.',
        other: 'Vos {count} × montant minimum de {title} sont vendus. {amount} a été crédité sur votre portefeuille après {fee} de frais de revente.',
    },
    'investor.notices.market.listing_cancelled.title': 'Annonce annulée',
    'investor.notices.market.listing_cancelled.body': {
        one: 'Rozine a annulé votre annonce de {count} × montant minimum de {title}. Motif : {reason}',
        other: 'Rozine a annulé votre annonce de {count} × montant minimum de {title}. Motif : {reason}',
    },
    'investor.notices.market.listing_cancelled.body_halt': {
        one: 'La revente de {title} est suspendue, votre annonce de {count} × montant minimum a donc été annulée. Motif : {reason}',
        other: 'La revente de {title} est suspendue, votre annonce de {count} × montant minimum a donc été annulée. Motif : {reason}',
    },
    'investor.notices.market.listing_cancelled.body_halt_market': {
        one: 'Le marché de revente est suspendu, votre annonce de {count} × montant minimum de {title} a donc été annulée. Motif : {reason}',
        other: 'Le marché de revente est suspendu, votre annonce de {count} × montant minimum de {title} a donc été annulée. Motif : {reason}',
    },
    'investor.notices.market.reservation_released.title': 'Réservation libérée',
    'investor.notices.market.reservation_released.body': {
        one: 'La revente de {title} est suspendue, votre réservation de {count} × montant minimum a donc pris fin. Les fonds sont de retour dans votre portefeuille. Motif : {reason}',
        other: 'La revente de {title} est suspendue, votre réservation de {count} × montant minimum a donc pris fin. Les fonds sont de retour dans votre portefeuille. Motif : {reason}',
    },
    'investor.notices.market.reservation_released.body_market': {
        one: 'Le marché de revente est suspendu, votre réservation de {count} × montant minimum de {title} a donc pris fin. Les fonds sont de retour dans votre portefeuille. Motif : {reason}',
        other: 'Le marché de revente est suspendu, votre réservation de {count} × montant minimum de {title} a donc pris fin. Les fonds sont de retour dans votre portefeuille. Motif : {reason}',
    },
    'investor.notices.market.resale_reopened.title': 'Revente rouverte',
    'investor.notices.market.resale_reopened.body':
        'La revente de {title} a rouvert. Motif : {reason}',
    'investor.notices.market.resale_reopened.body_market':
        'Le marché de revente a rouvert. Motif : {reason}',
    'investor.notices.wallet.payout_received.title': 'Paiement reçu',
    'investor.notices.wallet.payout_received.body':
        '{net} est arrivé dans votre portefeuille de {title}, échéance {instalments} : {gross} moins {fee} de frais sur les gains.',
    'investor.notices.wallet.deposit_received.title': 'Dépôt reçu',
    'investor.notices.wallet.deposit_received.body':
        '{amount} est maintenant dans votre portefeuille.',
    'investor.notices.wallet.deposit_failed.title': "Le dépôt n'a pas abouti",
    'investor.notices.wallet.deposit_failed.body':
        "Votre dépôt de {amount} n'a pas abouti : rien n'a été crédité ni prélevé. Réessayez ou utilisez un autre moyen. Si l'échec persiste, contactez support@rozine.rw.",
    'investor.notices.wallet.withdrawal_sent.title': 'Retrait envoyé',
    'investor.notices.wallet.withdrawal_sent.body':
        '{amount} a été envoyé vers {account}.',
    'investor.notices.wallet.withdrawal_returned.title': 'Retrait remboursé',
    'investor.notices.wallet.withdrawal_returned.body':
        "Le versement de {amount} vers {account} n'a pas abouti. Il est de retour dans votre portefeuille.",
    'investor.notices.primary.refunded.title': 'Levée remboursée',
    'investor.notices.primary.refunded.body':
        "La levée de {business} s'est terminée sans atteindre son objectif. {amount} est de retour dans votre portefeuille, sans frais.",
    'investor.notices.primary.raise_funded.title': 'Levée financée',
    'investor.notices.primary.raise_funded.body': {
        one: "La levée de {business} est entièrement financée. Vos {amount} ({count} × montant minimum d'investissement) sont réservés jusqu'à l'envoi des fonds.",
        other: "La levée de {business} est entièrement financée. Vos {amount} ({count} × montant minimum d'investissement) sont réservés jusqu'à l'envoi des fonds.",
    },
    'investor.notices.primary.commitment_confirmed.title': 'Achat confirmé',
    'investor.notices.primary.commitment_confirmed.body': {
        one: "Vous avez engagé {amount} dans {business} ({count} × montant minimum d'investissement), avec des frais sur gains de {rate} %. Référence {reference}.",
        other: "Vous avez engagé {amount} dans {business} ({count} × montant minimum d'investissement), avec des frais sur gains de {rate} %. Référence {reference}.",
    },
    'investor.notices.primary.automatic_commitment.title':
        'Engagement automatique',
    'investor.notices.primary.automatic_commitment.body': {
        one: "L'investissement automatique a engagé {amount} dans {business} ({label}, {term} mois, {rate} %) pour {count} × le montant minimum d'investissement. Vous pouvez le retirer sous 12 heures.",
        other: "L'investissement automatique a engagé {amount} dans {business} ({label}, {term} mois, {rate} %) pour {count} × le montant minimum d'investissement. Vous pouvez le retirer sous 12 heures.",
    },
    'investor.notices.primary.automatic_standby.title': 'En attente',
    'investor.notices.primary.automatic_standby.body': {
        one: "{business} est complète. L'investissement automatique a mis {amount} en attente ({count} × montant minimum d'investissement), utilisé seulement si un autre investisseur se retire. Vous pouvez l'annuler dans Investissement automatique.",
        other: "{business} est complète. L'investissement automatique a mis {amount} en attente ({count} × montant minimum d'investissement), utilisé seulement si un autre investisseur se retire. Vous pouvez l'annuler dans Investissement automatique.",
    },
    'investor.notices.wallet.budget_reminder.title': 'Complétez votre budget',
    'investor.notices.wallet.budget_reminder.body':
        'Ajoutez {gap} pour atteindre votre budget mensuel de {budget}.',
    'investor.notices.primary.holding_issued.title': 'Investissement confirmé',
    'investor.notices.primary.holding_issued.body': {
        one: "Votre billet de trésorerie de {business} est émis ({count} × montant minimum d'investissement) : {amount} investis, {maturity} attendus à l'échéance le {date}.",
        other: "Votre billet de trésorerie de {business} est émis ({count} × montant minimum d'investissement) : {amount} investis, {maturity} attendus à l'échéance le {date}.",
    },
    'investor.notices.business.raise_funded.title':
        'Levée entièrement financée',
    'investor.notices.business.raise_funded.body':
        '{title} a atteint son objectif de {principal}. Rozine prépare maintenant le versement sur votre compte.',
    'investor.notices.business.raise_cancelled_missed_final.title':
        'Levée annulée et remboursée',
    'investor.notices.business.waitlist_joined.title':
        'Vous êtes sur la liste d’attente',
    'investor.notices.business.waitlist_joined.body':
        'Les nouvelles entreprises entrent à tour de rôle pendant que les levées approuvées attendent l’argent des investisseurs. Votre début est prévu le {date}. Vous ne payez rien pendant l’attente.',
    'investor.notices.business.waitlist_rescheduled.title':
        'Votre date de début a changé',
    'investor.notices.business.waitlist_rescheduled.body':
        'Votre début est maintenant prévu le {date}.',
    'investor.notices.business.waitlist_released.title': 'Votre tour est venu',
    'investor.notices.business.waitlist_released.body':
        'Vous avez quitté la liste d’attente le {date}. La revue de vos relevés par votre partenaire d’audit est en cours de réservation.',
    'investor.notices.business.raise_cancelled_missed_final.body':
        '{title} a été annulée car la dernière échéance de votre billet de trésorerie en cours n’a pas été payée à sa date. Les investisseurs ont été remboursés de {committed} en totalité.',
    'investor.notices.business.raise_opened.title': 'Votre levée est ouverte',
    'investor.notices.business.raise_opened.body':
        '{title} est maintenant ouverte aux investisseurs pendant 30 jours. L’argent de l’investissement automatique était prêt.',
    'investor.notices.business.raise_refresh_due.title':
        'Téléversez vos derniers relevés',
    'investor.notices.business.raise_refresh_due.body':
        '{title} attend depuis 14 jours. Téléversez votre dernier mois de relevés pour revérifier sa couverture. Aucune visite ni aucuns frais.',
    'investor.notices.business.disbursement_sent.title': 'Fonds envoyés',
    'investor.notices.business.disbursement_sent.body':
        '{amount} pour {title} ont été envoyés vers {account}.',
    'investor.notices.business.disbursement_sent.body_fee':
        '{amount} pour {title} ont été envoyés vers {account} : les {principal} levés moins les frais de plateforme ({fee}).',
    'investor.notices.primary.flash_audit_red_flag.title': "Alerte d'audit",
    'investor.notices.primary.flash_audit_red_flag.body':
        "La visite sur place d'un Audit Partner chez {business} a révélé une situation non conforme. L'équipe Rozine examine le dossier.",
    'investor.notices.primary.flash_audit_red_flag.body_no_access':
        "Un Audit Partner n'a pas pu accéder à {business} pour son contrôle sur place. L'équipe Rozine fait le suivi.",
    'investor.notices.primary.report_published.title': 'Rapport mensuel publié',
    'investor.notices.primary.report_published.body':
        '{business} a publié son rapport de {month}, vérifié par {partner}.',
    'investor.notices.security.password_changed.title':
        'Votre mot de passe a été modifié',
    'investor.notices.security.password_changed.body':
        "Si ce n'était pas vous, réinitialisez votre mot de passe maintenant et contactez le support Rozine.",
    'investor.notices.security.new_device.title':
        'Connexion depuis un nouvel appareil',
    'investor.notices.security.new_device.body':
        "{device} s'est connecté à votre compte. Si ce n'était pas vous, réinitialisez votre mot de passe et contactez immédiatement le support Rozine.",
    'investor.notices.security.payout_account_linked.title':
        'Compte de versement lié',
    'investor.notices.security.payout_account_linked.body':
        "{account} est désormais lié pour les dépôts et les retraits. Si ce n'était pas vous, contactez immédiatement le support Rozine.",
    'investor.notices.security.payout_account_unlinked.title':
        'Compte de versement retiré',
    'investor.notices.security.payout_account_unlinked.body':
        "{account} n'est plus lié. Si ce n'était pas vous, contactez immédiatement le support Rozine.",
    'investor.notices.verification.approved.title': 'Vous êtes vérifié',
    'investor.notices.verification.approved.body':
        'Votre identité est vérifiée et votre portefeuille est prêt pour investir.',
    'investor.notices.verification.approved.body_business':
        'Votre identité est vérifiée. Vous pouvez maintenant demander une levée.',
    'investor.notices.verification.approved.body_auditor':
        "Votre identité est vérifiée. Vous pouvez maintenant accepter des missions d'audit.",
    'investor.notices.verification.rejected.title':
        "Vos informations d'identité doivent être revues",
    'investor.notices.verification.rejected.body':
        "La conformité n'a pas pu vérifier vos informations : {reason}",
    'investor.notices.verification.submitted.title':
        'Vérification d’identité reçue',
    'investor.notices.verification.submitted.body':
        'La Conformité a vos informations et décide en général sous 1 jour ouvré. Nous vous écrirons.',
    'investor.notices.role.application_submitted.title': 'Demande reçue',
    'investor.notices.role.application_submitted.body_business':
        'La Conformité a la demande pour {company}. Elle sera décidée une fois votre identité approuvée.',
    'investor.notices.role.application_submitted.body_auditor':
        'La Conformité a votre demande d’Auditeur. Elle sera décidée une fois votre identité approuvée.',
    'investor.notices.role.application_returned.title':
        'La Conformité demande des modifications',
    'investor.notices.role.application_returned.body':
        'Modifiez {items}, puis renvoyez votre demande.',
    'investor.notices.role.application_approved.title': 'Demande approuvée',
    'investor.notices.role.application_approved.body_business':
        '{company} est approuvée. Votre compte est désormais un compte Entreprise.',
    'investor.notices.role.application_approved.body_auditor':
        'Votre licence ICPAR est approuvée. Votre compte est désormais un compte Auditeur.',
    'investor.notices.role.application_submitted.body_institution':
        'La Conformité a reçu la demande pour {company}. Elle est décidée une fois votre identité approuvée.',
    'investor.notices.role.application_approved.body_institution':
        '{company} est approuvée. Vous investissez désormais pour elle.',
    'investor.notices.role.application_rejected.title': 'Demande non approuvée',
    'investor.notices.role.application_rejected.body':
        'La Conformité n’a pas pu l’approuver : {note}',
    'investor.checkout.risks.title': 'Avant d’investir',
    'investor.checkout.risks.lead':
        'Lisez ces six déclarations. Vous les confirmez une seule fois ; le paiement ne vous demandera rien de plus.',
    'investor.checkout.risks.understood': 'Je comprends tout ce qui précède',
    'investor.checkout.risks.accept': 'Continuer',
    'investor.checkout.risks.failed':
        "Nous n'avons pas pu enregistrer votre réponse. Réessayez.",
    'investor.risk_gate.later': 'Plus tard',
    'investor.risk_gate.later_wallet': 'Pas maintenant, retour au portefeuille',
    'investor.risk_gate.later_portfolio':
        'Plus tard, voir mes placements (Portefeuille)',
    'investor.risk_gate.deposit':
        "L'ajout d'argent à votre portefeuille s'ouvre une fois ces déclarations confirmées.",
    'investor.risk_gate.money_page':
        "L'ajout d'argent et le paiement s'ouvrent une fois ces déclarations confirmées.",
    'investor.checkout.c3.reserve_after_risks':
        'Confirmez d’abord les déclarations de risque pour réserver.',
    'investor.checkout.c3.reserve_unavailable':
        "La réservation n'est pas disponible pour le moment.",
    'investor.checkout.c3.reserve_fine_print':
        'Réserver bloque le montant pendant 5 minutes, le temps de confirmer.',
    'investor.primary.status.confirmed': 'Engagé — émis après le versement',
    'investor.primary.status.awaiting_disbursement':
        'Entièrement financé — versement en attente',
    'investor.primary.status.in_flight_pending':
        'Versement pas encore confirmé',
    'investor.primary.status.in_flight_unknown':
        'Versement pas encore confirmé — vérification',
    'investor.primary.status.issued': 'Émis',
    'investor.primary.status.cancelled': 'Annulé — remboursé',
    'investor.primary.status.expired': 'Non rempli — remboursé',
    'investor.primary.status.failed_closing': 'Clôturé — remboursé',
    'investor.primary.status_body.confirmed_cooling':
        'La levée est toujours ouverte. Vous pouvez retirer cet engagement avec un remboursement intégral jusqu’au {until}, fin de son délai de réflexion de 12 heures, puis tant que la levée n’a pas atteint 100 %. Si la levée n’aboutit pas, votre argent revient dans votre portefeuille.',
    'investor.primary.status_body.confirmed':
        'La levée est toujours ouverte. Vous pouvez retirer cet engagement avec un remboursement intégral tant que la levée n’a pas atteint 100 %. Si la levée n’aboutit pas, votre argent revient dans votre portefeuille.',
    'investor.primary.status_body.awaiting_disbursement':
        "La levée est entièrement financée : l'annulation est verrouillée. Les billets de trésorerie sont émis une fois le versement confirmé.",
    'investor.primary.status_body.in_flight_pending':
        "Le versement à l'entreprise a été envoyé et n'est pas encore confirmé. Rien n'est émis avant.",
    'investor.primary.status_body.in_flight_unknown':
        "Nous ne savons pas encore si le versement à l'entreprise a abouti et nous vérifions. Il n'est ni payé, ni échoué, ni remboursé ; rien n'est émis avant confirmation.",
    'investor.primary.status_body.issued':
        "L'entreprise a été payée et vos billets de trésorerie ont été émis.",
    'investor.primary.status_body.cancelled':
        'Annulé par {by}. Votre capital a été remboursé intégralement, sans frais.',
    'investor.primary.status_body.expired':
        "La levée n'a pas été remplie à temps. Votre capital a été remboursé intégralement, sans frais.",
    'investor.primary.status_body.failed_closing':
        "Le versement à l'entreprise n'a pas eu lieu. Votre capital a été remboursé intégralement, sans frais.",
    'investor.primary.cancelled_by.investor': 'vous',
    'investor.primary.cancelled_by.business': "l'entreprise",
    'investor.primary.cancelled_by.none': 'Rozine',
    'investor.primary.receipt.amount': 'Montant',
    'investor.primary.receipt.recorded': 'Enregistré',
    'investor.primary.receipt.reference': 'Référence',
    'investor.primary.receipt.confirmation': 'REÇU DE CONFIRMATION',
    'investor.primary.receipt.refund': 'REÇU DE REMBOURSEMENT',
    'investor.primary.units': 'Montant',
    'investor.primary.units_value': {
        one: '{count} × montant minimum · {ordinals}',
        other: '{count} × montant minimum · {ordinals}',
    },
    'investor.primary.units_short': {
        one: '{count} × montant minimum',
        other: '{count} × montant minimum',
    },
    'investor.primary.principal': 'Capital',
    'investor.primary.terms': 'Conditions',
    'investor.primary.maturity': "Date d'échéance",
    'investor.primary.maturity_at_issue':
        "Fixée à l'émission des billets de trésorerie",
    'investor.primary.disclosure': 'Document d’information',
    'investor.primary.disclosure_value': 'Version du {date}',
    'investor.primary.view_holding': 'Voir la détention',
    'investor.primary.awaiting_issue': "En attente d'émission",
    'investor.primary.awaiting_issue_note':
        'Engagements, pas encore des détentions',
    'investor.primary.rights.title': 'Droits de vos billets de trésorerie',
    'investor.primary.rights.instalment': 'Échéance',
    'investor.primary.rights.principal': 'Capital',
    'investor.primary.rights.return': 'Rendement',
    'investor.primary.rights.nth': 'N° {n}',
    'investor.primary.rights.total_return': 'Rendement total',
    'investor.primary.rights.undated':
        "Les échéances sont fixées à l'émission des billets de trésorerie : la première tombe un mois après la date d'effet du versement.",
    'investor.primary.commitment_title': 'Engagement',
    'investor.primary.back_to_portfolio': 'Retour au portefeuille',
    'investor.checkout.fee_about': 'environ {amount}',
    'investor.checkout.fee_estimate_note':
        'Le montant exact des frais est calculé à chaque remboursement une fois vos billets de trésorerie réservés ; il peut différer de quelques francs.',
    'investor.primary.cancel': "Retirer l'engagement",
    'investor.primary.cancel_title': 'Retirer cet engagement ?',
    'investor.primary.cancel_body':
        "Votre montant revient intégralement sur le disponible, tout de suite et sans frais. Vous pouvez vous retirer tant que la levée n'a pas atteint 100 %.",
    'investor.primary.cancel_confirm': 'Oui, retirer et rembourser',
    'investor.primary.cancel_keep': 'Le conserver',
    'investor.holding.issue.title': "Relevé d'émission",
    'investor.holding.issue.issued_at': 'Émis le',
    'investor.holding.issue.effective_at': 'Versement effectif',
    'investor.holding.issue.resold': 'Vendues sur le marché',
    'investor.holding.issue.resold_value': {
        one: '{count} × montant minimum · {held} encore détenus',
        other: '{count} × montant minimum · {held} encore détenus',
    },
    'investor.holding.issue.effective_date': "Date d'effet (Kigali)",
    'investor.holding.issue.paid_on': 'Payé le {date}',
    'investor.holding.issue.paid_early': 'Payé en avance le {date}',
    'investor.holding.issue.paid_net': '{amount} net',
    'investor.holding.issue.schedule': 'Échéancier',
    'investor.holding.issue.due': 'Échéance',
    'auth.two_factor.recovery_codes_remaining': {
        one: '{count} code de récupération restant',
        other: '{count} codes de récupération restants',
    },
    'business.audit_cosign.head_title': "Cosigner le rapport d'audit",
    'business.audit_cosign.head_title_review': "Examiner le rapport d'audit",
    'business.audit_cosign.title': "Cosigner le rapport d'audit",
    'business.audit_cosign.title_review': "Examiner le rapport d'audit",
    'business.audit_cosign.back': 'Retour',
    'business.audit_cosign.lead':
        "Votre expert-comptable a scellé ce rapport après l'audit sur place. Lisez les constats factuels avant de cosigner.",
    'business.audit_cosign.lead_review':
        "Votre expert-comptable a scellé ce rapport après l'audit sur place. Lisez les constats factuels. Vous n'avez pas à le signer.",
    'business.audit_cosign.kind.monthly': "Rapport d'audit mensuel",
    'business.audit_cosign.kind.flash': "Rapport d'audit flash",
    'business.audit_cosign.period': 'Période',
    'business.audit_cosign.auditor': "Partenaire d'audit",
    'business.audit_cosign.auditor_value': '{name} · licence {licence}',
    'business.audit_cosign.procedure': 'Procédure',
    'business.audit_cosign.digest': 'Empreinte du rapport',
    'business.audit_cosign.digest_short': '{digest}…',
    'business.audit_cosign.seal.title': 'Sceau',
    'business.audit_cosign.seal.valid': 'Sceau valide',
    'business.audit_cosign.seal.valid_at': 'Scellé le {date}',
    'business.audit_cosign.seal.verify': 'Vérifier le sceau',
    'business.audit_cosign.seal.unavailable':
        'Le sceau ne peut pas être vérifié pour le moment.',
    'business.audit_cosign.note_title': "Note du partenaire d'audit",
    'business.audit_cosign.findings': 'Constats factuels',
    'business.audit_cosign.findings_empty': "Aucun constat n'a été enregistré.",
    'business.audit_cosign.evidence': {
        one: '{count} élément de preuve',
        other: '{count} éléments de preuve',
    },
    'business.audit_cosign.sealed_note':
        'Ce rapport est scellé. Rien sur cette page ne le modifie.',
    'business.audit_cosign.status.title': 'Cosignatures',
    'business.audit_cosign.status.title_review': 'Examen',
    'business.audit_cosign.status.count':
        '{signed} signature(s) sur {required}',
    'business.audit_cosign.status.signers': 'Signataires',
    'business.audit_cosign.status.you': 'Vous',
    'business.audit_cosign.status.signed_on': 'Signé · {date}',
    'business.audit_cosign.status.signed': 'Signé',
    'business.audit_cosign.status.pending': 'En attente',
    'business.audit_cosign.status.not_signed': 'Non signé',
    'business.audit_cosign.due': 'À cosigner avant le {date}',
    'business.audit_cosign.overdue':
        'En retard — la cosignature était due avant le {date}',
    'business.audit_cosign.published': 'Publié le {date}',
    'business.audit_cosign.yours.title': 'Votre cosignature',
    'business.audit_cosign.yours.title_review': 'Votre réponse',
    'business.audit_cosign.yours.accept':
        "J'ai examiné les constats d'audit et je cosigne ce rapport.",
    'business.audit_cosign.yours.note': 'Votre résumé (facultatif)',
    'business.audit_cosign.yours.note_help':
        'Conservé avec votre signature. Il ne modifie pas le rapport scellé.',
    'business.audit_cosign.yours.identity':
        'Votre compte vérifié signe. Chaque signataire requis cosigne séparément.',
    'business.audit_cosign.yours.submit': 'Cosigner le rapport',
    'business.audit_cosign.yours.submitting': 'Cosignature…',
    'business.audit_cosign.yours.signed': 'Vous avez cosigné ce rapport.',
    'business.audit_cosign.yours.signed_on': 'Vous avez cosigné le {date}.',
    'business.audit_cosign.yours.waiting':
        'En attente de la cosignature de {names}. Le rapport est publié dès que toutes les signatures requises sont réunies.',
    'business.audit_cosign.yours.all_in':
        'Toutes les signatures requises sont réunies. Le rapport est publié dès que ses contrôles de publication sont validés.',
    'business.audit_cosign.yours.published':
        'Toutes les signatures requises sont réunies et le rapport est publié.',
    'business.audit_cosign.yours.unavailable':
        "Ce rapport n'est pas ouvert à la cosignature pour le moment.",
    'business.audit_cosign.yours.cannot':
        'Vous ne pouvez pas cosigner ce rapport.',
    'business.audit_cosign.yours.not_needed':
        "Rien à signer. Si vous êtes d'accord, vous n'avez rien à faire : le rapport est publié à la fin de la fenêtre de 24 heures. Si quelque chose est inexact, contestez-le avant.",
    'business.audit_cosign.refused.with_code': '{reason} ({code})',
    'business.audit_cosign.refused.VERSION_CONFLICT':
        'Les signatures de ce rapport ont changé pendant que vous y travailliez. Nous avons chargé la dernière version — vérifiez-la et réessayez.',
    'business.audit_cosign.refused.IDEMPOTENCY_CONFLICT':
        "Cette demande a déjà été utilisée avec d'autres informations ; elle n'a donc pas été renvoyée. Nous avons chargé la dernière version.",
    'business.audit_cosign.refused.DIGEST_STALE':
        "Le rapport que vous avez lu n'est plus la version en vigueur. Nous l'avons chargé — lisez-le et réessayez.",
    'business.audit_cosign.refused.MANDATE_STALE':
        'Le mandat de signature de la société a changé. Vérifiez qui peut signer désormais, puis réessayez.',
    'business.audit_cosign.refused.ACTION_FORBIDDEN':
        'Vous ne pouvez pas effectuer cette action pour cette entreprise.',
    'business.audit_cosign.refused.MANDATE_REQUIRED':
        'Votre mandat vérifié ne vous permet pas de signer pour cette entreprise.',
    'business.audit_cosign.refused.NOT_FOUND':
        'Ce rapport ne vous est plus accessible.',
    'business.audit_cosign.refused.denied':
        'Votre accès a changé. Revenez à vos applications et réessayez.',
    'business.audit_cosign.refused.failed':
        "Cette action n'a pas été enregistrée. Vérifiez le rapport tel qu'il est maintenant et réessayez.",
    'business.audit_prep.seal_by':
        'Votre expert-comptable scelle le rapport de {month} au plus tard le {seal}. Vous ne pouvez ni le lancer ni le modifier.',
    'business.audit_cosign.count': '{count}/{limit}',
    'business.audit_cosign.published_auto':
        'Publié automatiquement après le délai de 24 heures',
    'business.audit_cosign.dispute.open': 'Soumettre une contestation',
    'business.audit_cosign.dispute.submit': 'Soumettre la contestation',
    'business.audit_cosign.dispute.submitting': 'Envoi…',
    'business.audit_cosign.dispute.cancel': 'Annuler',
    'business.audit_cosign.dispute.files_add': 'Ajouter des fichiers',
    'business.audit_cosign.dispute.file_remove': 'Retirer {name}',
    'audit.verify_seal.head_title': "Vérifier le sceau d'audit",
    'audit.verify_seal.title': "Vérification du sceau d'audit",
    'audit.verify_seal.lead':
        "Vérifiez si un rapport d'audit Rozine porte un sceau valide.",
    'audit.verify_seal.valid': 'Sceau vérifié',
    'audit.verify_seal.valid_body':
        'Cette empreinte correspond au rapport scellé.',
    'audit.verify_seal.unavailable':
        'Ce sceau ne peut pas être vérifié pour le moment',
    'audit.verify_seal.unavailable_body': 'Réessayez plus tard.',
    'audit.verify_seal.report_id': 'Identifiant du rapport',
    'audit.verify_seal.digest': 'Empreinte du rapport',
    'audit.verify_seal.amends': 'Modifie le rapport {id}',
    'audit.verify_seal.amended_by': 'Modifié par le rapport {id}',
    'audit.verify_seal.scope':
        "Seuls l'identifiant du rapport, son empreinte et le résultat de la vérification du sceau sont affichés ici.",
    'business.audit_cosign.refused.AUDIT_REPORT_AMENDED':
        "L'auditeur a modifié ce rapport ; il ne peut donc plus être cosigné. Le rapport modifié vous sera soumis pour approbation une fois scellé.",
    'common.upload.sending': 'Envoi en cours…',
    'common.upload.percent': 'Envoi en cours… {percent} %',
    'common.upload.checking': 'Vérification du fichier…',
    'common.file_size.kb': '{size} Ko',
    'common.file_size.mb': '{size} Mo',
    'common.file_size.kind': '{kind} · {size}',
    'common.proof_file.download': 'Télécharger {name}',
    'common.proof_file.download_short': 'Télécharger',
    'business.audit_cosign.published_staff':
        'Publié par le personnel Rozine le {date}',
    'business.audit_cosign.yours.published_auto':
        "Publié à la fin de la fenêtre de 24 heures, sans contestation. Aucune signature n'est nécessaire.",
    'business.audit_cosign.yours.published_staff':
        "Le personnel Rozine a tranché la contestation et publié le rapport. Aucune signature n'a été enregistrée.",
    'business.audit_cosign.window.title': "Fenêtre d'examen de 24 heures",
    'business.audit_cosign.window.left': '{time} restantes',
    'business.audit_cosign.window.body':
        'Votre expert-comptable a scellé ce rapport. Vous ne le signez pas. Si quelque chose est inexact, contestez-le avec des justificatifs dans les 24 heures.',
    'business.audit_cosign.window.delivered':
        'Reçu dans votre application le {date}',
    'business.audit_cosign.window.due': 'Contestez avant le {date}',
    'business.audit_cosign.window.ended':
        'La fenêtre de 24 heures est terminée.',
    'business.audit_cosign.window.auto':
        'Sans contestation, le rapport est maintenu et publié à la fin de la fenêtre.',
    'business.audit_cosign.dispute.intro':
        "Indiquez ce que vous contestez dans les constats et vos justificatifs. Votre contestation ne modifie pas le rapport scellé et suspend la fenêtre de 24 heures pendant l'examen par le CPA.",
    'business.audit_cosign.dispute.proof_rule':
        'Ajoutez un texte justificatif, au moins un fichier, ou les deux.',
    'business.audit_cosign.dispute.supporting': 'Texte justificatif',
    'business.audit_cosign.dispute.supporting_help':
        "Texte simple, jusqu'à 1 000 caractères.",
    'business.audit_cosign.dispute.files': 'Fichiers justificatifs',
    'business.audit_cosign.dispute.files_help':
        "Jusqu'à {limit} fichiers : PDF, JPEG ou PNG, 10 Mo maximum chacun.",
    'business.audit_cosign.dispute.file_type':
        "{name} n'a pas été ajouté : seuls les fichiers PDF, JPEG ou PNG sont acceptés.",
    'business.audit_cosign.dispute.file_size':
        "{name} n'a pas été ajouté : chaque fichier est limité à 10 Mo.",
    'business.audit_cosign.dispute.file_limit':
        "{name} n'a pas été ajouté : une contestation compte au plus {limit} fichiers.",
    'business.audit_cosign.disputed.under_review.title':
        "Contestation en cours d'examen",
    'business.audit_cosign.disputed.under_review.body':
        'Le délai est suspendu. Le CPA examine vos justificatifs.',
    'business.audit_cosign.disputed.escalated.title':
        'Le personnel Rozine examine le dossier',
    'business.audit_cosign.disputed.escalated.body':
        "Le personnel Rozine examine votre contestation. Le délai reste suspendu et le rapport n'est pas publié entre-temps.",
    'business.audit_cosign.disputed.amendment_required.title':
        'Modification requise',
    'business.audit_cosign.disputed.amendment_required.body':
        "L'auditeur doit modifier le rapport ; vous aurez une nouvelle fenêtre de 24 heures. Le délai reste suspendu d'ici là.",
    'business.audit_cosign.disputed.amended.title': 'Rapport modifié',
    'business.audit_cosign.disputed.amended.body':
        "L'auditeur a modifié le rapport. Le rapport modifié a sa propre fenêtre de 24 heures.",
    'business.audit_cosign.disputed.upheld.title':
        'Publié par le personnel Rozine',
    'business.audit_cosign.disputed.upheld.body':
        "Le personnel Rozine a examiné votre contestation, maintenu les constats et publié le rapport. Aucune signature n'a été enregistrée.",
    'business.audit_cosign.disputed.resolved.title': 'Contestation close',
    'business.audit_cosign.disputed.resolved.body':
        'Cette contestation est close.',
    'business.audit_cosign.disputed.open_amendment':
        'Ouvrir le rapport modifié ({report})',
    'business.audit_cosign.disputed.record_title': 'Votre contestation',
    'business.audit_cosign.disputed.submitted': 'Soumise le {date}',
    'business.audit_cosign.disputed.supporting_text':
        'Votre texte justificatif',
    'business.audit_cosign.disputed.files': 'Vos fichiers justificatifs',
    'auditor.sealed.body_disputed':
        "Le rapport est scellé. {party} l'a contesté : sa fenêtre d'examen est suspendue et rien n'est publié tant que la contestation est ouverte.",
    'auditor.sealed.dispute.title': "Contestation de l'entreprise",
    'auditor.sealed.dispute.status.under_review': "En cours d'examen",
    'auditor.sealed.dispute.status.escalated': 'Auprès du personnel Rozine',
    'auditor.sealed.dispute.status.resolved': 'Résolue',
    'auditor.sealed.dispute.submitted': 'Soumise le {date} · {time}',
    'auditor.sealed.dispute.guide.under_review':
        "Examinez d'abord les justificatifs. Puis lancez une modification liée ou maintenez vos constats.",
    'auditor.sealed.dispute.guide.escalated':
        "Le personnel Rozine examine cette contestation. Sceller une modification ne la résout pas tant que le personnel n'a pas indiqué qu'une modification est requise.",
    'auditor.sealed.dispute.guide.amendment_required':
        "Le personnel Rozine exige une modification. Dès que vous scellez une modification liée, l'entreprise dispose d'une nouvelle fenêtre de 24 heures.",
    'auditor.sealed.dispute.supporting_text':
        "Texte justificatif de l'entreprise",
    'auditor.sealed.dispute.files': 'Fichiers justificatifs',
    'auditor.sealed.dispute.outcome.amendment_required':
        'Issue : modification requise',
    'auditor.sealed.dispute.outcome.amended': 'Issue : rapport modifié',
    'auditor.sealed.dispute.outcome.upheld': 'Issue : constats maintenus',
    'auditor.sealed.dispute.uphold': 'Maintenir les constats',
    'auditor.dispute_uphold.lead':
        'Votre motif est transmis au personnel Rozine, qui examine la contestation de {business}. Maintenir les constats ne publie pas le rapport.',
    'auditor.dispute_uphold.label': 'Votre motif (obligatoire)',
    'auditor.dispute_uphold.placeholder':
        "Indiquez, en faits, pourquoi les constats restent valables après l'examen des justificatifs.",
    'auditor.dispute_uphold.submit': 'Transmettre au personnel Rozine',
    'business.audit_cosign.refused.REPORT_WINDOW_CLOSED':
        "La fenêtre d'examen de 24 heures est close : ce rapport ne peut plus être approuvé ni contesté. Nous l'avons rechargé tel qu'il est maintenant.",
    'business.audit_cosign.refused.REPORT_REVIEW_CLOSED':
        "Ce rapport est déjà contesté, examiné par le personnel Rozine ou publié : il ne peut plus être approuvé ni contesté. Nous l'avons rechargé tel qu'il est maintenant.",
    'auditor.sealed.body_published_auto':
        'Publié après la fenêtre de 24 heures, sans contestation, le {date}.',
    'auditor.sealed.body_published_staff':
        'Publié par l’équipe Rozine le {date}.',
    'auditor.sealed.cosign.not_signed': 'Non cosigné',
    'business.audit_cosign.head_title_read': "Rapport d'audit",
    'business.audit_cosign.lead_read':
        "Votre expert-comptable a scellé ce rapport après l'audit sur place. Voici ses constats factuels.",
    'business.audit_cosign.heading.signed':
        "Rapport d'audit, cosigné et publié",
    'business.audit_cosign.heading.auto_approved':
        "Rapport d'audit, publié automatiquement après la fenêtre de 24 heures",
    'business.audit_cosign.heading.staff_resolved':
        "Rapport d'audit, publié par le personnel Rozine",
    'business.audit_cosign.heading.disputed':
        "Rapport d'audit, contestation en cours d'examen",
    'business.audit_cosign.heading.amended':
        "Rapport d'audit, modifié après votre contestation",
    'business.audit_cosign.heading.dispute_closed':
        "Rapport d'audit, contestation close",
    'business.audit_cosign.heading.unavailable': "Rapport d'audit",
    'business.audit_cosign.disputed.note.cpa': 'Motif du CPA',
    'business.audit_cosign.disputed.note.staff': 'Note du personnel Rozine',
    'business.audit_cosign.disputed.note.unknown': "Note d'examen",
    'auditor.sealed.dispute.note.cpa': 'Votre motif de maintien',
    'auditor.sealed.dispute.note.staff': 'Note du personnel Rozine',
    'auditor.sealed.dispute.note.unknown': "Note d'examen",
    'business.campaign.servicing.state.current': 'Remboursement · à jour',
    'business.campaign.servicing.state.due_today': "Paiement dû aujourd'hui",
    'business.campaign.servicing.state.overdue': 'Paiement en retard',
    'business.campaign.servicing.state.repaid': 'Entièrement remboursé',
    'business.campaign.servicing.state.defaulted': 'En défaut',
    'business.campaign.servicing.dpd': {
        one: '{count} jour de retard',
        other: '{count} jours de retard',
    },
    'business.campaign.servicing.restriction.ARREARS':
        "En arriéré depuis le {date}. La revente de ce billet de trésorerie est suspendue jusqu'à ce que le paiement en retard soit reçu et rapproché.",
    'business.campaign.servicing.restriction.RESTRICTION_ACTIVE':
        "Une restriction s'applique depuis le {date}. Les remboursements restent acceptés.",
    'business.campaign.servicing.payments': '{made} sur {total}',
    'business.campaign.servicing.total': 'Total à rembourser',
    'business.campaign.servicing.instalments_left': {
        one: '{count} échéance restante',
        other: '{count} échéances restantes',
    },
    'business.campaign.servicing.next_title': 'Prochaine échéance',
    'business.campaign.servicing.next_due': 'Échéance {index} · due le {date}',
    'business.campaign.servicing.principal': 'Capital',
    'business.campaign.servicing.return': 'Rendement',
    'business.campaign.servicing.next_total': 'Total dû',
    'business.campaign.servicing.open': 'Ouvrir les remboursements',
    'business.campaign.servicing.repaid':
        'Toutes les échéances sont payées : {amount} remboursés au {date}.',
    'investor.servicing.title': 'Remboursement',
    'investor.servicing.state.current': 'À jour',
    'investor.servicing.state.due_today': "Paiement dû aujourd'hui",
    'investor.servicing.state.overdue': 'Paiement en retard',
    'investor.servicing.state.repaid': 'Entièrement remboursé',
    'investor.servicing.state.defaulted': 'En défaut',
    'investor.servicing.dpd': {
        one: '{count} jour de retard',
        other: '{count} jours de retard',
    },
    'investor.servicing.restriction.ARREARS': 'En arriéré depuis le {date}',
    'investor.servicing.restriction.DEFAULT': 'En défaut depuis le {date}',
    'investor.servicing.restriction.DISPUTED': 'Contesté depuis le {date}',
    'investor.servicing.restriction.RESTRICTION_ACTIVE':
        'Restreint depuis le {date}',
    'investor.servicing.restriction.NOTE_INELIGIBLE':
        'Billet de trésorerie inéligible depuis le {date}',
    'investor.servicing.received.principal': 'Capital reçu',
    'investor.servicing.received.return': 'Rendement reçu',
    'investor.servicing.received.late_fees': 'Pénalités de retard reçues',
    'investor.servicing.received.fees': 'Frais Rozine',
    'investor.servicing.received.net': 'Net reçu',
    'investor.servicing.outstanding_principal': 'Capital restant dû',
    'investor.servicing.remaining_projected': 'Encore prévu',
    'investor.servicing.projection': 'Prévu, non garanti',
    'investor.servicing.next_payment': 'Prochain paiement',
    'investor.servicing.next_payment_value': '{amount} · {date}',
    'investor.servicing.basis': 'Base de calcul',
    'investor.servicing.basis_for': 'Base de calcul : {figure}',
    'investor.servicing.instalments': 'Échéances',
    'investor.servicing.instalment': 'Échéance {index} · due le {date}',
    'investor.servicing.instalment_status.upcoming': 'À venir',
    'investor.servicing.instalment_status.due': 'Dû',
    'investor.servicing.instalment_status.overdue': 'En retard',
    'investor.servicing.instalment_status.processing':
        'En traitement · pas encore versé',
    'investor.servicing.instalment_status.partially_paid': 'Payé en partie',
    'investor.servicing.instalment_status.paid': 'Payé',
    'investor.servicing.entitled':
        'Votre part : capital {principal} · rendement {return}',
    'investor.servicing.paid':
        'Versé : capital {principal} · rendement {return}',
    'investor.servicing.payout_net': 'Versement net {amount}',
    'investor.servicing.late_fees.title':
        'Pénalités de retard sur ce placement',
    'investor.servicing.late_fees.line': 'Échéance {index} · {step} · {rate} %',
    'investor.servicing.late_fees.step.due_date': "Date d'échéance",
    'investor.servicing.late_fees.step.day_7': 'Jour 7',
    'investor.servicing.late_fees.step.day_30': 'Jour 30',
    'investor.servicing.late_fees.status.projected': 'Prévu',
    'investor.servicing.late_fees.status.assessed': 'Facturée · non encaissée',
    'investor.servicing.late_fees.status.partially_collected':
        'Encaissée en partie',
    'investor.servicing.late_fees.status.collected': 'Encaissée',
    'investor.servicing.late_fees.status.waived': 'Annulée',
    'investor.servicing.late_fees.applies': "S'applique à partir du {date}",
    'investor.servicing.late_fees.assessed': 'Votre part',
    'investor.servicing.late_fees.collected': 'Encaissé',
    'investor.servicing.late_fees.outstanding': 'Pas encore encaissé',
    'investor.servicing.late_fees.terms': 'Conditions',
    'investor.servicing.late_fees.collection_only':
        'Payable seulement si encaissée',
    'investor.servicing.late_fees.not_guaranteed': 'Non garantie par Rozine',
    'investor.servicing.late_fees.payout': 'Voir le versement',
    'investor.servicing.late_fees.total.assessed': 'Votre part, toutes lignes',
    'investor.servicing.late_fees.total.collected': 'Encaissé',
    'investor.servicing.late_fees.total.outstanding': 'Pas encore encaissé',
    'investor.servicing.late_fees.disclosure':
        'Des pénalités de retard de 5 % du montant impayé s’ajoutent à l’échéance, au jour 7 et au jour 30, dans la limite de 15 % de l’échéance. Elles ne sont versées aux détenteurs de billets de trésorerie que lorsqu’elles sont effectivement recouvrées auprès de l’entreprise. Rozine ne garantit ni n’avance leur recouvrement. Mention {version}.',
    'investor.servicing.payouts.title': 'Versements',
    'investor.servicing.payouts.empty': 'Aucun versement pour le moment.',
    'investor.servicing.payouts.row': 'Échéance {index} · crédité le {date}',
    'investor.servicing.payouts.gross': 'Brut',
    'investor.servicing.payouts.fee': '{name} ({rate} %)',
    'investor.servicing.payouts.fee_code.INVESTOR_REPAYMENT_FEE':
        'Frais de remboursement',
    'investor.servicing.payouts.fee_code.PLUS_EARNINGS_FEE':
        'Frais sur les gains',
    'investor.servicing.payouts.net': 'Net sur votre portefeuille',
    'investor.servicing.payouts.receipt': 'Reçu {reference}',
    'investor.servicing.exit.title': 'Options de sortie',
    'investor.servicing.exit.unavailable':
        "La vente de ce placement n'est pas disponible.",
    'investor.servicing.exit.cause.FEATURE_DISABLED':
        "La revente n'est pas encore ouverte",
    'investor.servicing.exit.cause.MARKET_HALTED': 'Le marché est suspendu',
    'investor.servicing.exit.cause.NOTE_HALTED':
        'Ce billet de trésorerie est suspendu',
    'investor.servicing.exit.cause.ARREARS':
        "L'entreprise est en retard de paiement",
    'investor.servicing.exit.cause.DEFAULT':
        'Le billet de trésorerie est en défaut',
    'investor.servicing.exit.cause.DISPUTED':
        'Le billet de trésorerie est contesté',
    'investor.servicing.exit.cause.RESTRICTION_ACTIVE':
        "Une restriction s'applique",
    'investor.servicing.exit.cause.REPORT_STALE':
        "Le dernier rapport n'est plus à jour",
    'investor.servicing.exit.cause.NO_AVAILABLE_UNITS':
        'Aucune unité disponible à la vente',
    'investor.servicing.exit.cause.NOTE_INELIGIBLE':
        "Le billet de trésorerie n'est pas éligible",
    'investor.servicing.exit.record_date':
        "Prochaine date d'enregistrement {date}",
    'investor.earnings.title': 'Gains',
    'investor.earnings.invested': 'Investi',
    'investor.earnings.outstanding_principal': 'Capital restant dû',
    'investor.earnings.realised': 'Réalisé · versé sur votre portefeuille',
    'investor.earnings.principal_back': 'Capital remboursé',
    'investor.earnings.return': 'Rendement',
    'investor.earnings.late_fees': 'Pénalités de retard',
    'investor.earnings.fees': 'Frais Rozine',
    'investor.earnings.net_return': 'Rendement net',
    'investor.earnings.this_month': 'Ce mois-ci, net',
    'investor.earnings.avg_monthly': 'Moyenne mensuelle, nette',
    'investor.earnings.projected': 'Prévisionnel',
    'investor.earnings.remaining_return': 'Rendement encore prévu',
    'investor.earnings.next_3m': 'Les 3 prochains mois',
    'investor.earnings.next_payout': 'Prochain versement {amount} · {date}',
    'admin.nav.repayments': 'Remboursements',
    'admin.section.repayments.title': 'Remboursements',
    'admin.section.repayments.subtitle':
        'Encaissements sur les billets de trésorerie, rapprochés selon la tolérance de la politique et répartis par le système central. Les exceptions restent bloquées.',
    'admin.section.repayments.search':
        'Rechercher entreprise ou billet de trésorerie',
    'admin.repayments.title': 'Remboursements',
    'admin.repayments.table': 'Remboursements',
    'admin.repayments.older': 'Remboursements plus anciens',
    'admin.repayments.empty_title': 'Aucun remboursement pour le moment',
    'admin.repayments.empty_body':
        "Les encaissements sur les billets de trésorerie apparaissent ici dès qu'une entreprise paie.",
    'admin.repayments.count.due_today': {
        one: "{count} dû aujourd'hui",
        other: "{count} dus aujourd'hui",
    },
    'admin.repayments.count.overdue': {
        one: '{count} en retard',
        other: '{count} en retard',
    },
    'admin.repayments.count.exceptions': {
        one: '{count} exception',
        other: '{count} exceptions',
    },
    'admin.repayments.col.reference': 'Réf. remboursement',
    'admin.repayments.col.source': 'Source',
    'admin.repayments.dpd': 'JDR',
    'admin.repayments.received_at': 'Reçu',
    'admin.repayments.state.received': 'Reçu · répartition en cours',
    'admin.repayments.state.allocated': 'Réparti · rapproché',
    'admin.repayments.state.exception': 'Exception · bloqué',
    'admin.repayments.source.wallet': "Portefeuille de l'entreprise",
    'admin.repayments.source.inbound_receipt': 'Encaissement entrant',
    'admin.repayments.drawer_label': 'Remboursement {reference}',
    'admin.repayments.amount': 'Montant',
    'admin.repayments.dpd_at_receipt': "JDR à l'encaissement",
    'admin.repayments.source.title': 'Source',
    'admin.repayments.source.kind': 'Provenance',
    'admin.repayments.source.wallet_entry': 'Écriture du portefeuille',
    'admin.repayments.source.wallet_note':
        "Un mouvement interne au grand livre : aucun prestataire n'intervient et aucune action du personnel n'est requise.",
    'admin.repayments.source.receipt': 'Encaissement entrant',
    'admin.repayments.provider.state': 'Prestataire',
    'admin.repayments.provider.requery_note':
        "Interroger à nouveau le prestataire porte sur la même opération. Cela n'encaisse jamais l'argent une seconde fois. Un rapprochement programmé interroge aussi.",
    'admin.repayments.reconciliation.title': 'Rapprochement',
    'admin.repayments.reconciliation.unreconciled': 'Pas encore rapproché',
    'admin.repayments.reconciliation.matched': 'Concordant · rapproché',
    'admin.repayments.reconciliation.exception':
        'Exception · bloqué, non rapproché',
    'admin.repayments.reconciliation.expected': 'Attendu',
    'admin.repayments.reconciliation.observed': 'Constaté',
    'admin.repayments.reconciliation.difference': 'Écart',
    'admin.repayments.reconciliation.tolerance': 'Tolérance',
    'admin.repayments.reconciliation.checked_at': 'Vérifié le',
    'admin.repayments.reconciliation.policy': 'Politique',
    'admin.repayments.reconciliation.blocked':
        "Ce remboursement est bloqué : le rapprochement a relevé une exception. Rien n'est comptabilisé ni affiché comme rapproché, et sa résolution n'est pas encore disponible.",
    'admin.repayments.servicing.title': 'Service du billet de trésorerie',
    'admin.repayments.servicing.before': 'Avant cet encaissement',
    'admin.repayments.servicing.after': 'Après répartition',
    'admin.repayments.servicing.not_posted': 'Pas encore comptabilisé.',
    'admin.repayments.servicing.state': 'État',
    'admin.repayments.servicing.status.current': 'À jour',
    'admin.repayments.servicing.status.due_today': "Dû aujourd'hui",
    'admin.repayments.servicing.status.overdue': 'En retard',
    'admin.repayments.servicing.status.repaid': 'Remboursé',
    'admin.repayments.servicing.status.defaulted': 'En défaut',
    'admin.repayments.component.principal': 'Capital',
    'admin.repayments.component.return': 'Rendement',
    'admin.repayments.component.late_fees': 'Pénalités de retard',
    'admin.repayments.component.total': 'Restant dû',
    'admin.repayments.allocation.title': 'Répartition',
    'admin.repayments.allocation.pending':
        "Pas encore réparti : l'encaissement est enregistré et la répartition n'est pas comptabilisée.",
    'admin.repayments.allocation.balanced': 'Équilibré',
    'admin.repayments.allocation.unbalanced': 'Non équilibré',
    'admin.repayments.allocation.receipt': 'Encaissement {amount}',
    'admin.repayments.allocation.paid': "Ce que l'encaissement a payé",
    'admin.repayments.allocation.distributed': 'Où il est allé',
    'admin.repayments.allocation.col.kind': 'Ligne',
    'admin.repayments.allocation.col.account': 'Compte',
    'admin.repayments.allocation.col.amount': 'Montant',
    'admin.repayments.allocation.kind.principal': 'Capital',
    'admin.repayments.allocation.kind.return': 'Rendement',
    'admin.repayments.allocation.kind.late_fee': 'Pénalité de retard',
    'admin.repayments.allocation.kind.investor_gross': 'Investisseurs, brut',
    'admin.repayments.allocation.kind.investor_fee': 'Frais investisseur',
    'admin.repayments.allocation.kind.investor_net': 'Investisseurs, net',
    'admin.repayments.allocation.kind.investor_late_fee':
        'Investisseurs, pénalités',
    'admin.repayments.allocation.kind.psp_fee': 'Frais PSP',
    'admin.repayments.allocation.kind.unapplied': 'Non affecté',
    'admin.repayments.allocation.instalment': '· échéance {index}',
    'admin.repayments.allocation.holders': {
        one: '· {count} placement',
        other: '· {count} placements',
    },
    'admin.repayments.allocation.entitlements': {
        one: "Réparti sur {count} placement au plus fort reste, date d'enregistrement {date}.",
        other: "Réparti sur {count} placements au plus fort reste, date d'enregistrement {date}.",
    },
    'admin.repayments.allocation.posted_at': 'Comptabilisé le {at}',
    'admin.repayments.allocation.ledger': 'Ouvrir les écritures',
    'admin.repayments.receipts': 'Reçus',
    'admin.repayments.business': "Ouvrir l'entreprise",
    'admin.repayments.trail': 'Historique du remboursement',
    'admin.repayments.requery_body':
        "Cela interroge le prestataire sur le même encaissement entrant. Cela n'encaisse jamais l'argent une seconde fois.",
    'admin.nav.book': 'Portefeuille',
    'admin.nav.exceptions': 'Exceptions',
    'admin.section.book.title': 'Portefeuille',
    'admin.section.book.subtitle':
        'Chaque billet de trésorerie en cours et sa santé, tels que le système central enregistre leur service. Lecture seule.',
    'admin.section.book.search':
        'Rechercher par entreprise ou billet de trésorerie…',
    'admin.section.exceptions.title': 'Centre des risques',
    'admin.section.exceptions.subtitle':
        "Arriérés, suspensions et écarts, chacun daté et attribué jusqu'à sa résolution. Lecture seule.",
    'admin.section.exceptions.search':
        'Rechercher par entreprise ou référence…',
    'admin.book.title': 'Billets de trésorerie en cours',
    'admin.book.caption':
        'État du service et jours de retard tels que le système central les enregistre. Rien ici ne modifie un billet de trésorerie.',
    'admin.book.table': 'Billets de trésorerie en cours',
    'admin.book.filter': 'Filtrer par état du service',
    'admin.book.stats.live_notes': 'Billets de trésorerie en cours',
    'admin.book.stats.principal_outstanding': 'Capital restant dû',
    'admin.book.stats.due_today': "Dus aujourd'hui",
    'admin.book.stats.overdue': 'En retard',
    'admin.book.chip.all': 'Tous',
    'admin.book.col.note_id': 'ID du billet de trésorerie',
    'admin.book.col.note': 'Entreprise · billet de trésorerie',
    'admin.book.col.principal': 'Capital restant dû',
    'admin.book.col.next_due': 'Prochaine échéance',
    'admin.book.col.dpd': 'Jours de retard',
    'admin.book.col.health': 'Santé',
    'admin.book.nothing_due': 'Aucune échéance',
    'admin.book.open_named': 'Ouvrir {note}',
    'admin.book.more': 'Plus de billets de trésorerie',
    'admin.book.empty_title': 'Aucun billet de trésorerie en cours',
    'admin.book.empty_body':
        'Un billet de trésorerie apparaît ici dès que sa levée est versée et que le service commence.',
    'admin.book.filtered_title':
        'Aucun billet de trésorerie ne correspond à ce filtre',
    'admin.book.filtered_body':
        'Choisissez Tous pour voir tout le portefeuille.',
    'admin.exceptions.title': 'Exceptions ouvertes',
    'admin.exceptions.caption':
        'Chaque exception reste ici, datée, jusqu’à sa résolution. Attribuez un responsable, escaladez avec un motif et résolvez avec une résolution écrite.',
    'admin.exceptions.table': 'Exceptions ouvertes',
    'admin.exceptions.owner_filter': 'Filtrer par responsable',
    'admin.exceptions.owner.all': 'Tout le monde',
    'admin.exceptions.owner.mine': 'Les miennes',
    'admin.exceptions.owner.unassigned': 'Non attribuées',
    'admin.exceptions.filter': 'Filtrer par type',
    'admin.exceptions.count.open': {
        one: '{count} ouverte',
        other: '{count} ouvertes',
    },
    'admin.exceptions.count.unassigned': {
        one: '{count} non attribuée',
        other: '{count} non attribuées',
    },
    'admin.exceptions.chip.all': 'Toutes',
    'admin.exceptions.kind.arrears': 'Arriérés',
    'admin.exceptions.kind.halt': 'Suspension',
    'admin.exceptions.kind.variance': 'Écart',
    'admin.exceptions.kind.audit': 'Audit éclair en retard',
    'admin.exceptions.kind.complaint': 'Réclamation',
    'admin.exceptions.kind.cart_release': 'Libération de panier',
    'admin.exceptions.kind.disbursement': 'Levée non versée',
    'admin.exceptions.kind.screening': 'Correspondance de filtrage',
    'admin.exceptions.handle': 'Traiter',
    'admin.exceptions.handle_named': 'Traiter {reference}',
    'admin.exceptions.due': 'Échéance {time}',
    'admin.exceptions.overdue_since': 'En retard depuis {time}',
    'admin.exceptions.funded_on': 'Financé le {time}',
    'admin.exceptions.escalated': 'Escaladée par {name}',
    'admin.exceptions.assign.label': 'Responsable',
    'admin.exceptions.assign.choose': 'Choisir un responsable',
    'admin.exceptions.assign.send': 'Attribuer',
    'admin.exceptions.escalate.open': 'Escalader',
    'admin.exceptions.escalate.title': 'Escalader {reference}',
    'admin.exceptions.escalate.body':
        'Dites pourquoi elle demande une attention plus élevée. Le motif est enregistré avec votre nom et affiché sur la ligne.',
    'admin.exceptions.escalate.cta': 'Escalader',
    'admin.exceptions.escalate.placeholder': 'Pourquoi elle est escaladée',
    'admin.exceptions.resolve.open': 'Résoudre',
    'admin.exceptions.resolve.title': 'Résoudre {reference}',
    'admin.exceptions.resolve.body':
        'Écrivez ce qui a été constaté et fait. La résolution est enregistrée avec votre nom et l’exception est close définitivement.',
    'admin.exceptions.resolve.cta': 'Résoudre et clore',
    'admin.exceptions.resolve.placeholder': 'Ce qui a été constaté et fait',
    'admin.exceptions.resolve.elsewhere.complaint':
        'Une réclamation se résout dans Réclamations.',
    'admin.exceptions.resolve.elsewhere.cart_release':
        'Une libération de panier se résout en la relançant.',
    'admin.exceptions.clear.open': 'Écarter comme faux positif',
    'admin.exceptions.clear.title': 'Écarter {reference} comme faux positif',
    'admin.exceptions.clear.body':
        'Écrivez pourquoi cette personne n’est pas l’entrée listée, par exemple une date de naissance ou une nationalité différente. Le motif est enregistré avec votre nom, la correspondance est close définitivement et la personne peut être approuvée.',
    'admin.exceptions.clear.cta': 'Écarter la correspondance',
    'admin.exceptions.clear.placeholder':
        'Pourquoi ce n’est pas la personne listée',
    'admin.exceptions.confirm.open': 'Confirmer la correspondance',
    'admin.exceptions.confirm.title':
        'Confirmer {reference} comme vraie correspondance',
    'admin.exceptions.confirm.body':
        'Écrivez pourquoi cette personne est l’entrée listée. Le motif est enregistré avec votre nom, le compte est gelé et l’approbation d’identité reste bloquée.',
    'admin.exceptions.confirm.cta': 'Confirmer et geler',
    'admin.exceptions.confirm.placeholder': 'Pourquoi c’est la personne listée',
    'admin.exceptions.retry': 'Relancer la libération',
    'admin.exceptions.retry_named': 'Relancer la libération de {reference}',
    'admin.exceptions.retrying': 'Libération…',
    'admin.exceptions.col.reference': 'Référence',
    'admin.exceptions.col.kind': 'Type',
    'admin.exceptions.col.subject': 'Exception',
    'admin.exceptions.col.amount': 'Montant',
    'admin.exceptions.col.owner': 'Âge · responsable',
    'admin.exceptions.col.open': 'Dossier',
    'admin.exceptions.age': {
        one: 'Ouverte depuis {count} jour',
        other: 'Ouverte depuis {count} jours',
    },
    'admin.exceptions.dpd': '{count} j de retard',
    'admin.exceptions.open_named': 'Ouvrir {reference}',
    'admin.exceptions.more': 'Exceptions plus anciennes',
    'admin.exceptions.empty_title': 'Aucune exception ouverte',
    'admin.exceptions.empty_body':
        'Les arriérés, suspensions et écarts apparaissent ici quand le système central en ouvre un.',
    'admin.exceptions.filtered_title': 'Aucune exception de ce type',
    'admin.exceptions.filtered_body':
        'Choisissez Toutes pour voir chaque exception ouverte.',
    'admin.notes.tabs': 'Billets de trésorerie par état',
    'admin.notes.sort_label': 'Trier les billets de trésorerie',
    'admin.notes.sort.newest': 'Tri : plus récentes',
    'admin.notes.sort.raised': 'Tri : capital levé',
    'admin.notes.sort.yield': 'Tri : rendement',
    'admin.notes.sort.funded': 'Tri : % financé',
    'admin.notes.sort.investors': 'Tri : investisseurs',
    'admin.notes.sort.term': 'Tri : durée',
    'admin.notes.state.live': 'En cours',
    'admin.notes.state.funded': 'Financée',
    'admin.notes.state.repaying': 'En remboursement',
    'admin.notes.state.failed': 'Échouée',
    'admin.notes.state.matured': 'Échue',
    'admin.notes.more': 'Plus de billets de trésorerie',
    'admin.notes.open_named': 'Ouvrir {business}',
    'admin.notes.drawer_label': 'Détenteurs du billet de trésorerie {business}',
    'admin.notes.holders': 'Détenteurs actuels',
    'admin.notes.holders_none': "Rien d'émis pour le moment.",
    'admin.notes.register_download':
        'Télécharger le registre des détenteurs (CSV)',
    'admin.notes.register_hint':
        "Chaque détenteur actuel et chaque changement : émission, remboursement d'une levée échouée, revente et paiements, avec dates et montants en RWF.",
    'admin.notes.holder_issued': 'Détention émise',
    'admin.notes.holder_bought': 'Achetée sur le marché',
    'admin.notes.holder_units': {
        one: '{count} × montant minimum',
        other: '{count} × montant minimum',
    },
    'admin.primary.title': 'Levées en cours',
    'admin.primary.caption':
        'Chaque levée encore ouverte, la plus récente d’abord. Une levée se remplit ou échoue selon son propre délai, il n’y a donc pas de modération ici.',
    'admin.primary.col.raise': 'Levée',
    'admin.primary.col.funded': 'Financé',
    'admin.primary.col.progress': 'Progression',
    'admin.primary.col.closes': 'Clôture',
    'admin.primary.yield': 'Rendement {rate} %',
    'admin.primary.term': {
        one: '{count} mois',
        other: '{count} mois',
    },
    'admin.primary.funded': '{pct} %',
    'admin.primary.raised_of': '{raised} sur {target}',
    'admin.payments.title': 'Paiements en cours',
    'admin.payments.caption':
        'Retraits dont les fonds sont bloqués pendant que le prestataire confirme le paiement. Chacun est versé, ou revient au portefeuille, selon le résultat vérifié.',
    'admin.payments.kpi.count': {
        one: '{count} opération · 14 derniers jours',
        other: '{count} opérations · 14 derniers jours',
    },
    'admin.payments.kpi.disbursed_count': {
        one: '{count} versement aux entreprises · 14 derniers jours',
        other: '{count} versements aux entreprises · 14 derniers jours',
    },
    'admin.payments.kpi.in_flight': 'Paiements en cours',
    'admin.payments.kpi.in_flight.sub': 'En attente du prestataire',
    'admin.payments.col.reference': 'Réf.',
    'admin.payments.col.who': 'Utilisateur',
    'admin.payments.col.type': 'Type',
    'admin.payments.col.amount': 'Montant',
    'admin.payments.col.account': 'Vers le compte',
    'admin.payments.col.state': 'Statut',
    'admin.payments.owner.investor': 'Retrait investisseur',
    'admin.payments.owner.business': 'Retrait entreprise',
    'admin.payments.state.pending': 'En attente du prestataire',
    'admin.payments.state.unknown': 'Non confirmé, nouvelle requête',
    'admin.payments.unnamed': 'Compte sans nom',
    'admin.payments.empty_title': 'Aucun paiement en cours',
    'admin.payments.empty_body': 'Chaque retrait a été versé ou retourné.',
    'admin.payments.more': 'Afficher tous les paiements',
    'admin.primary.investors': {
        one: '{count} investisseur',
        other: '{count} investisseurs',
    },
    'admin.primary.days_left': {
        one: '{count} jour restant',
        other: '{count} jours restants',
    },
    'admin.primary.closes_today': 'Clôture en cours',
    'admin.primary.lifecycle.fully_reserved': 'Entièrement réservée',
    'admin.primary.lifecycle.inventory_unavailable': 'Indisponible',
    'admin.primary.lifecycle.sold_out_pending_settlement': 'Épuisée',
    'admin.primary.lifecycle.closing_pending_settlement': 'Clôture en cours',
    'admin.primary.trend.last_14': '14 derniers jours',
    'admin.primary.more': 'Plus de levées en cours',
    'admin.adoption.title': "Adoption de l'investissement automatique",
    'admin.adoption.caption':
        "Comment les investisseurs configurent l'investissement automatique, lu en direct. Agrégats uniquement : tout groupe de moins de {count} investisseurs est masqué.",
    'admin.adoption.groups': "Groupe d'investisseurs",
    'admin.adoption.group.all': 'Tous',
    'admin.adoption.group.retail': 'Particuliers',
    'admin.adoption.group.institution': 'Institutions',
    'admin.adoption.hidden':
        'Moins de {count} investisseurs dans ce groupe : ses chiffres sont masqués.',
    'admin.adoption.settings_hidden':
        "Moins de {count} investisseurs l'ont activé : leurs réglages sont masqués.",
    'admin.adoption.status_title':
        "{count} investisseurs · {enabled} l'ont activé",
    'admin.adoption.status.on': 'Activé',
    'admin.adoption.status.switched_off': 'Désactivé',
    'admin.adoption.status.opted_out': 'Jamais activé',
    'admin.adoption.styles_title': "Style d'investissement",
    'admin.adoption.style.steady': 'Prudent',
    'admin.adoption.style.balanced': 'Équilibré',
    'admin.adoption.style.ambitious': 'Ambitieux',
    'admin.adoption.budgets_title': 'Budget mensuel',
    'admin.adoption.budget.under_50k': 'Moins de 50 000 RWF',
    'admin.adoption.budget.50k_200k': '50 000 à 200 000 RWF',
    'admin.adoption.budget.200k_1m': '200 000 RWF à 1 M',
    'admin.adoption.budget.1m_30m': '1 M à 30 M RWF',
    'admin.adoption.budget.30m_up': '30 M RWF et plus',
    'admin.adoption.excluded_title': 'Secteurs exclus',
    'admin.adoption.none': 'Aucun pour le moment.',
    'admin.adoption.reinvest':
        "« Réinvestir le solde » est activé pour {pct} % d'entre eux.",
    'admin.adoption.reached':
        "{pct} % des investisseurs l'ayant activé ont atteint leur budget mensuel en {month}.",
    'admin.adoption.reached_hidden':
        "Trop peu d'investisseurs l'avaient activé en {month} pour indiquer qui a atteint son budget.",
    'admin.adoption.weekly': "Part l'ayant activé, par semaine",
    'admin.adoption.to_date': '{month} (à ce jour)',
    'admin.adoption.dash':
        '— moins de {count} investisseurs à ce moment, donc masqué.',
    'admin.adoption.trend_hidden':
        "Moins de {count} investisseurs pour l'instant, donc pas encore de tendance à afficher.",
    'admin.adoption.trend_empty': "Personne ne l'a encore activé.",
    'admin.adoption.monthly': "Part l'ayant activé, par mois",
    'admin.primary.empty_title': 'Aucune levée en cours',
    'admin.primary.empty_body':
        'Une levée apparaît ici dès que sa publication est notée et ouverte.',
    'admin.nav.reconciliation': 'Rapprochement',
    'admin.nav.coverage': 'Couverture des partenaires',
    'admin.nav.users': 'Utilisateurs',
    'admin.section.users.title': 'Utilisateurs',
    'admin.section.users.subtitle':
        'Tous les comptes Rozine, avec leurs rôles et leur KYC',
    'admin.section.users.search': 'Rechercher par nom ou e-mail…',
    'admin.users.stats.total_users': 'Utilisateurs',
    'admin.users.stats.new_this_week': 'Inscrits cette semaine',
    'admin.users.stats.kyc_verified': 'KYC vérifié',
    'admin.users.stats.awaiting_kyc': 'KYC en attente d’examen',
    'admin.users.filter': 'Filtrer les utilisateurs par rôle',
    'admin.users.tabs': 'Statut du compte',
    'admin.users.tab.active': 'Comptes actifs',
    'admin.users.tab.deleted': 'Comptes supprimés',
    'admin.users.col.closed': 'Fermé',
    'admin.users.closed_on': 'Fermé le {date}',
    'admin.users.closed_reason': 'Raison donnée : {reason}',
    'admin.users.closed_no_reason': 'Aucune raison donnée.',
    'admin.users.empty_deleted':
        'Aucun compte supprimé ne correspond à ces filtres',
    'admin.users.action.account.close': 'A fermé son compte',
    'admin.users.action.account.two_factor_reset':
        'Double authentification réinitialisée par l’équipe',
    'admin.users.action.account.email_change':
        'E-mail de connexion modifié par l’équipe',
    'admin.users.recover.title': 'Récupérer le compte',
    'admin.users.recover.explain':
        'Pour une personne bloquée hors de son compte. Chaque changement la déconnecte partout, lui envoie un e-mail et est enregistré avec votre nom et votre motif.',
    'admin.users.recover.reset_open':
        'Réinitialiser la double authentification',
    'admin.users.recover.reset_title':
        'Réinitialiser la double authentification',
    'admin.users.recover.reset_body':
        '{name} sera déconnecté partout et devra configurer à nouveau la double authentification. Vérifiez son identité avant de le faire.',
    'admin.users.recover.reset_cta': 'Réinitialiser',
    'admin.users.recover.email_open': 'Changer l’e-mail de connexion',
    'admin.users.recover.email_title': 'Changer l’e-mail de connexion',
    'admin.users.recover.email_explain':
        'Le compte se connecte aujourd’hui avec {email}. Saisissez l’adresse que la personne peut joindre maintenant.',
    'admin.users.recover.email_label': 'Nouvelle adresse e-mail',
    'admin.users.recover.email_body':
        '{name} se connectera désormais avec {email} et devra la confirmer avec un code. Les deux adresses reçoivent un e-mail. Vérifiez son identité avant de le faire.',
    'admin.users.recover.email_cta': 'Changer l’e-mail',
    'admin.users.recover.placeholder':
        'Comment avez-vous vérifié son identité ? Par exemple : appel au numéro enregistré et pièce d’identité vérifiée.',
    'admin.users.recover.cancel': 'Annuler',
    'admin.users.recover.continue': 'Continuer',
    'admin.users.chip.all': 'Tous',
    'admin.users.chip.investor': 'Investisseurs',
    'admin.users.chip.business': 'Entreprises',
    'admin.users.chip.auditor': 'Auditeurs',
    'admin.users.chip.staff': 'Personnel',
    'admin.users.chip.no_role': 'Sans rôle',
    'admin.users.chip.institution': 'Institutions',
    'admin.nav.institutions': 'Institutions',
    'admin.section.institutions.title': 'Institutions',
    'admin.section.institutions.subtitle':
        'Fonds de pension, fonds de capital-risque et autres institutions qui investissent via Rozine',
    'admin.section.institutions.search':
        'Rechercher par nom, code RDB ou e-mail…',
    'admin.institutions.stats.approved_only': 'Institutions approuvées',
    'admin.institutions.stats.institutions': 'Institutions',
    'admin.institutions.stats.awaiting_review': 'En attente d’examen',
    'admin.institutions.stats.committed_monthly': 'Engagé chaque mois',
    'admin.institutions.stats.invested': 'Investi',
    'admin.institutions.filter': 'Filtrer les institutions par statut',
    'admin.institutions.chip.all': 'Toutes',
    'admin.institutions.chip.approved': 'Approuvées',
    'admin.institutions.chip.submitted': 'En examen',
    'admin.institutions.chip.changes_requested': 'Renvoyées',
    'admin.institutions.chip.draft': 'Brouillon',
    'admin.institutions.chip.rejected': 'Rejetées',
    'admin.institutions.status.approved': 'Approuvée',
    'admin.institutions.status.submitted': 'En examen',
    'admin.institutions.status.changes_requested': 'Renvoyée',
    'admin.institutions.status.draft': 'Brouillon',
    'admin.institutions.status.rejected': 'Rejetée',
    'admin.institutions.showing': '{shown} institutions affichées sur {total}',
    'admin.institutions.count': {
        one: '{count} institution',
        other: '{count} institutions',
    },
    'admin.institutions.table': 'Institutions',
    'admin.institutions.empty':
        'Aucune institution ne correspond à ces filtres',
    'admin.institutions.col.institution': 'Institution',
    'admin.institutions.col.representative': 'Représentant',
    'admin.institutions.col.status': 'Statut',
    'admin.institutions.col.commitment': 'Engagement mensuel',
    'admin.institutions.col.invested': 'Investi',
    'admin.institutions.col.wallet': 'Portefeuille',
    'admin.institutions.name_pending': 'Nom pas encore indiqué',
    'admin.institutions.rdb': 'RDB {code}',
    'admin.institutions.drawer_label': '{name}, institution',
    'admin.institutions.review': 'Examiner la demande',
    'admin.institutions.open_application': 'Ouvrir la demande',
    'admin.institutions.open_user': 'Compte utilisateur →',
    'admin.institutions.open_investor': 'Vue 360 investisseur →',
    'admin.institutions.overview': 'Aperçu',
    'admin.institutions.fact.commitment': 'Engagement mensuel',
    'admin.institutions.fact.invested': 'Investi',
    'admin.institutions.fact.wallet': 'Portefeuille',
    'admin.institutions.fact.committed': 'Engagé, non émis',
    'admin.institutions.fact.holdings': 'Billets de trésorerie détenus',
    'admin.institutions.fact.cap': 'Plafond par levée',
    'admin.institutions.fact.submitted': 'Soumise',
    'admin.institutions.fact.approved': 'Approuvée',
    'admin.institutions.cap_value': '{percent} % d’une levée',
    'admin.institutions.not_yet': 'Pas encore',
    'admin.institutions.approved_by': '{date} par {name}',
    'admin.institutions.auto_deploy': 'Auto-Deploy',
    'admin.institutions.auto_deploy_on': 'Auto-Deploy est activé',
    'admin.institutions.auto_deploy_paused': 'Auto-Deploy est désactivé',
    'admin.institutions.auto_deploy_off':
        "Auto-Deploy n'est pas encore configuré",
    'admin.institutions.auto_deploy_body':
        "L'institution s'est engagée à {amount} par mois lors du KYB. Auto-Deploy place l'argent de son portefeuille principal selon les règles publiées de Rozine, identiques pour tous.",
    'admin.institutions.auto_deploy_settings':
        'Budget {budget} par mois · {style} · {reinvest} · Exclus : {excluded}',
    'admin.institutions.auto_deploy_reinvest_on': 'réinvestit les versements',
    'admin.institutions.auto_deploy_reinvest_off':
        'garde les versements dans le portefeuille',
    'admin.institutions.raises': 'Part de chaque levée',
    'admin.institutions.raises_empty':
        'Aucun engagement ni position dans une levée pour l’instant.',
    'admin.institutions.share_of_cap':
        '{share} % de la levée · plafond {cap} %',
    'admin.institutions.raise_amounts': '{amount} sur {total}',
    'admin.institutions.investments': 'Investissements',
    'admin.institutions.holdings_empty':
        'Aucune position émise pour l’instant.',
    'admin.institutions.holding': {
        one: '{amount} · {count} × montant minimum',
        other: '{amount} · {count} × montant minimum',
    },
    'admin.institutions.company': 'Société et compte',
    'admin.institutions.company_empty':
        'Le demandeur n’a pas encore donné les informations de la société.',
    'admin.institutions.fact.tin': 'NIF',
    'admin.institutions.fact.sector': 'Secteur',
    'admin.institutions.fact.incorporated': 'Constituée le',
    'admin.institutions.fact.address': 'Adresse enregistrée',
    'admin.institutions.fact.phone': 'Téléphone',
    'admin.institutions.fact.bank': 'Compte bancaire',
    'admin.institutions.people': 'Administrateurs et propriétaires',
    'admin.institutions.director': 'Administrateur',
    'admin.institutions.owner': 'Propriétaire · {percent} %',
    'admin.institutions.pep': 'Personne politiquement exposée',
    'admin.institutions.people_empty':
        'Aucune personne indiquée pour l’instant.',
    'admin.institutions.representative': 'Représentant',
    'admin.institutions.fact.name': 'Nom',
    'admin.institutions.fact.email': 'E-mail',
    'admin.institutions.fact.title': 'Fonction',
    'admin.institutions.fact.kyc': 'KYC personnel',
    'admin.institutions.fact.two_factor': 'Connexion à deux facteurs',
    'admin.institutions.kyc.approved': 'Approuvé',
    'admin.institutions.kyc.submitted': 'En examen',
    'admin.institutions.kyc.rejected': 'Renvoyé',
    'admin.institutions.kyc.draft': 'En cours',
    'admin.institutions.kyc.none': 'Pas commencé',
    'admin.institutions.documents': 'Documents',
    'admin.institutions.documents_empty':
        'Aucun document téléversé pour l’instant.',
    'admin.institutions.history': 'Historique',
    'admin.institutions.saves': {
        one: '· {count} enregistrement',
        other: '· {count} enregistrements',
    },
    'admin.institutions.then_saves': {
        one: '· puis {count} enregistrement par le demandeur',
        other: '· puis {count} enregistrements par le demandeur',
    },
    'admin.institutions.history_empty': 'Pas encore d’historique.',
    'admin.users.select.kyc': 'Filtrer par KYC',
    'admin.users.select.sort': 'Trier les utilisateurs',
    'admin.users.kyc_filter.any': 'KYC : Tous',
    'admin.users.kyc_filter.verified': 'KYC : Vérifié',
    'admin.users.kyc_filter.in_review': 'KYC : En examen',
    'admin.users.kyc_filter.in_progress': 'KYC : En cours',
    'admin.users.kyc_filter.rejected': 'KYC : Renvoyé',
    'admin.users.kyc_filter.not_started': 'KYC : Non commencé',
    'admin.users.sort.newest': 'Tri : Plus récents',
    'admin.users.sort.oldest': 'Tri : Plus anciens',
    'admin.users.sort.name': 'Tri : Nom (A–Z)',
    'admin.users.showing': '{shown} sur {total} utilisateurs',
    'admin.users.count': '{count} utilisateurs',
    'admin.users.table': 'Utilisateurs',
    'admin.users.empty': 'Aucun utilisateur ne correspond à ces filtres',
    'admin.users.col.user': 'Utilisateur',
    'admin.users.col.roles': 'Rôles',
    'admin.users.col.kyc': 'KYC',
    'admin.users.col.signed_up': 'Inscription',
    'admin.users.col.last_seen': 'Dernière activité',
    'admin.users.role.investor': 'Investisseur',
    'admin.users.role.business': 'Entreprise',
    'admin.users.role.auditor': 'Auditeur',
    'admin.users.role.staff': 'Personnel',
    'admin.users.role_with_status': '{role} · {status}',
    'admin.users.membership.pending': 'En attente',
    'admin.users.membership.active': 'Actif',
    'admin.users.membership.suspended': 'Suspendu',
    'admin.users.membership.revoked': 'Révoqué',
    'admin.users.staff_roles': 'Personnel : {roles}',
    'admin.users.institution_applying': 'Institution (demande en cours)',
    'admin.users.invests_for': 'Investisseur pour {name}',
    'admin.users.requested': '{role} demandé',
    'admin.users.no_role': 'Aucun rôle pour l’instant',
    'admin.users.kyc.verified': 'Vérifié',
    'admin.users.kyc.in_review': 'En examen',
    'admin.users.kyc.in_progress': 'En cours',
    'admin.users.kyc.rejected': 'Renvoyé',
    'admin.users.kyc.not_started': 'Non commencé',
    'admin.users.badge.restricted': 'Restreint',
    'admin.users.email_unverified': 'E-mail non vérifié',
    'admin.users.email_verified_on': 'Vérifié le {date}',
    'admin.users.never': 'Jamais',
    'admin.users.drawer_label': '{name}, compte utilisateur',
    'admin.users.roles_title': 'Rôles',
    'admin.users.since': 'Depuis le {date}',
    'admin.users.staff_disabled': 'Ce compte du personnel est désactivé.',
    'admin.users.account_title': 'Compte',
    'admin.users.fact.kyc': 'KYC',
    'admin.users.fact.signed_up': 'Inscription',
    'admin.users.fact.last_seen': 'Dernière activité',
    'admin.users.fact.email': 'E-mail',
    'admin.users.fact.two_factor': 'Connexion à deux facteurs',
    'admin.users.fact.passkeys': 'Clés d’accès',
    'admin.users.fact.kyc_submitted': 'KYC soumis',
    'admin.users.fact.user_id': 'ID utilisateur',
    'admin.users.on': 'Activée',
    'admin.users.off': 'Désactivée',
    'admin.users.requests_title': 'Accès demandés',
    'admin.users.open_title': 'Ouvrir dans',
    'admin.users.open.investor': 'Annuaire des investisseurs →',
    'admin.users.open.business': 'Annuaire des entreprises →',
    'admin.users.open.auditor': 'Réseau d’auditeurs →',
    'admin.users.open.staff': 'Personnel et rôles →',
    'admin.users.open.access_requests': 'Demandes d’accès →',
    'admin.users.history_title': 'Historique d’identité',
    'admin.users.actor_system': 'Système',
    'admin.users.action.investor.self_grant': 'A pris le rôle d’investisseur',
    'admin.users.action.membership.mandate_grant': 'Rôle attribué',
    'admin.users.action.membership.change': 'Statut d’un rôle modifié',
    'admin.users.action.role.select': 'A changé d’application',
    'admin.users.action.staff.configure': 'Accès du personnel modifié',
    'admin.users.action.staff.superadmin.request': 'Accès super-admin demandé',
    'admin.users.action.staff.person.record':
        'Identité du personnel enregistrée',
    'admin.users.action.operator.configure': 'Accès opérateur configuré',
    'admin.users.action.organization.resolve': 'Organisation vérifiée',
    'admin.users.action.signed_up': 'Inscription',
    'admin.nav.access_requests': 'Demandes d’accès',
    'admin.section.access_requests.title': 'Demandes d’accès',
    'admin.section.access_requests.subtitle':
        'Accès Entreprise et Auditeur demandés depuis le lanceur',
    'admin.section.access_requests.search': 'Rechercher…',
    'admin.access_requests.title': 'Demandes d’accès',
    'admin.access_requests.caption':
        'Personnes ayant demandé l’accès Entreprise ou Auditeur, les plus récentes d’abord. Accordez le rôle via l’intégration d’entreprise ou dans le Réseau des auditeurs.',
    'admin.access_requests.table': 'Demandes d’accès',
    'admin.access_requests.empty_title': 'Aucune demande d’accès ouverte',
    'admin.access_requests.empty_body':
        'Les demandes envoyées depuis le lanceur apparaissent ici jusqu’à ce que la personne détienne le rôle ou que l’équipe les refuse.',
    'admin.access_requests.col.person': 'Personne',
    'admin.access_requests.col.role': 'Accès',
    'admin.access_requests.col.details': 'Détails',
    'admin.access_requests.col.sent': 'Envoyée',
    'admin.access_requests.col.action': 'Accorder ou refuser',
    'admin.access_requests.col.outcome': 'Adhésion',
    'admin.access_requests.handled_title': 'Traitées',
    'admin.access_requests.handled_caption':
        'Demandes dont la personne détient désormais une adhésion à ce rôle, avec son statut, et demandes refusées par l’équipe, avec le motif.',
    'admin.access_requests.handled_table': 'Demandes d’accès traitées',
    'admin.access_requests.outcome.pending': 'En attente',
    'admin.access_requests.outcome.active': 'Active',
    'admin.access_requests.outcome.suspended': 'Suspendue',
    'admin.access_requests.outcome.revoked': 'Révoquée',
    'admin.access_requests.outcome.declined': 'Refusée',
    'admin.access_requests.declined_at': 'Refusée le {time} CAT',
    'admin.access_requests.declined_reason': 'Motif : {reason} ({name})',
    'admin.access_requests.decline.start': 'Refuser',
    'admin.access_requests.decline.title': 'Refuser la demande de {name}',
    'admin.access_requests.decline.body':
        'Dites-lui pourquoi. Ce motif lui est envoyé dans l’application et par e-mail, et la personne peut corriger ses informations puis refaire sa demande depuis son tableau de bord.',
    'admin.access_requests.decline.confirm': 'Refuser la demande',
    'admin.access_requests.decline.placeholder':
        'Par exemple : le code RDB ne correspond à aucune entreprise enregistrée.',
    'admin.access_requests.reference.business': 'Code RDB {reference}',
    'admin.access_requests.reference.auditor': 'Licence ICPAR {reference}',
    'admin.access_requests.grant.business': 'Intégrer cette entreprise →',
    'admin.access_requests.grant.auditor': "Accorder l'accès Auditeur",
    'admin.access_requests.identity.verified': 'Identité vérifiée',
    'admin.access_requests.identity.unverified': 'Identité non vérifiée',
    'admin.access_requests.time': '{time} CAT',
    'admin.access_requests.handled_at': 'Rôle mis à jour le {time} CAT',
    'admin.access_requests.handled_empty_title':
        'Rien de traité pour l’instant',
    'admin.access_requests.handled_empty_body':
        'Dès que la personne détient le rôle demandé, ou que l’équipe refuse la demande, celle-ci passe ici avec le statut de cette adhésion ou le motif.',
    'admin.nav.reports': 'Rapports',
    'admin.section.reconciliation.title': 'Rapprochement',
    'admin.section.reconciliation.subtitle':
        'Le grand livre, le relevé et l’écart de chaque compte côte à côte, et chaque écart non expliqué jusqu’à son explication. Lecture seule.',
    'admin.section.reconciliation.search':
        'Rechercher par compte ou référence…',
    'admin.section.coverage.title': 'Couverture des partenaires',
    'admin.section.coverage.subtitle':
        'Partenaires d’audit et audits ouverts dans chaque district, et si le district est couvert. Lecture seule.',
    'admin.section.coverage.search': 'Rechercher par district ou province…',
    'admin.section.reports.title': "Rapports d'audit",
    'admin.section.reports.subtitle':
        'Rapports de performance des entreprises publiés pour les investisseurs',
    'admin.section.reports.search': 'Rechercher…',
    'admin.reconciliation.day_close.label': 'Clôture de la journée',
    'admin.reconciliation.day_close.title': 'Clôture de la journée · {date}',
    'admin.reconciliation.day_close.state.reconciled': 'Rapprochée',
    'admin.reconciliation.day_close.state.open_break': 'Écart ouvert',
    'admin.reconciliation.day_close.state.not_reconciled':
        'Pas encore rapprochée',
    'admin.reconciliation.day_close.body.reconciled':
        'Chaque compte est rapproché ; la journée a été clôturée le {time}.',
    'admin.reconciliation.day_close.body.open_break':
        'La journée ne peut pas être clôturée tant qu’un écart n’est pas expliqué. Chaque écart reste ci-dessous, daté, jusqu’à son explication.',
    'admin.reconciliation.day_close.body.not_reconciled':
        'Le système central n’a pas encore rapproché cette journée ; elle ne peut donc pas être clôturée.',
    'admin.reconciliation.accounts.title': 'Soldes',
    'admin.reconciliation.accounts.caption':
        'Grand livre, relevé et écart de chaque compte, tels que le système central les établit.',
    'admin.reconciliation.accounts.table': 'Soldes des comptes',
    'admin.reconciliation.accounts.empty_title': 'Aucun compte signalé',
    'admin.reconciliation.accounts.empty_body':
        'Un compte apparaît ici dès que le système central le rapproche.',
    'admin.reconciliation.col.account': 'Compte',
    'admin.reconciliation.col.ledger': 'Grand livre',
    'admin.reconciliation.col.statement': 'Relevé',
    'admin.reconciliation.col.difference': 'Écart',
    'admin.reconciliation.col.feed': 'Flux du relevé',
    'admin.reconciliation.col.reference': 'Référence',
    'admin.reconciliation.col.break': 'Écart',
    'admin.reconciliation.col.gap': 'Montant',
    'admin.reconciliation.col.owner': 'Âge · responsable',
    'admin.reconciliation.col.record': 'Dossier',
    'admin.reconciliation.as_of': 'Au {time}',
    'admin.reconciliation.no_statement': 'Aucun relevé',
    'admin.reconciliation.feed.available': 'Reçu',
    'admin.reconciliation.feed.unavailable': 'Indisponible',
    'admin.reconciliation.feed.since': 'Depuis le {time}',
    'admin.reconciliation.breaks.title': 'Écarts ouverts',
    'admin.reconciliation.breaks.caption':
        'Chaque écart reste ici, daté, jusqu’à son explication. Traitez-le ici ou dans le Centre des risques, sous Écart : attribuez-le, escaladez-le ou résolvez-le avec une résolution écrite.',
    'admin.reconciliation.breaks.table': 'Écarts ouverts',
    'admin.reconciliation.breaks.empty_title': 'Aucun écart ouvert',
    'admin.reconciliation.breaks.empty_body':
        'Un écart apparaît ici quand un relevé et le grand livre ne concordent pas.',
    'admin.reconciliation.open_named': 'Ouvrir {reference}',
    'admin.reports.title': 'Dossiers',
    'admin.reports.caption':
        'Chaque dossier pour sa période, et à quel point ses chiffres sont définitifs. Rien ici ne modifie un chiffre.',
    'admin.reports.table': 'Dossiers de rapports',
    'admin.reports.col.pack': 'Dossier',
    'admin.reports.col.period': 'Période',
    'admin.reports.col.status': 'Statut',
    'admin.reports.col.as_of': 'Au',
    'admin.reports.col.download': 'Téléchargement',
    'admin.reports.kind.regulator': 'Régulateur',
    'admin.reports.kind.board': 'Conseil',
    'admin.reports.kind.export': 'Export',
    'admin.reports.status.complete': 'Complet',
    'admin.reports.status.incomplete': 'Période non clôturée',
    'admin.reports.status.moving': 'Chiffres en mouvement',
    'admin.reports.period': '{start} – {end}',
    'admin.reports.snapshot': 'Instantané',
    'admin.reports.pending': 'En attente :',
    'admin.reports.not_ready': 'À la clôture de la période',
    'admin.reports.unavailable': 'Téléchargement indisponible',
    'admin.reports.download': 'Télécharger',
    'admin.reports.download_snapshot': 'Télécharger l’instantané',
    'admin.reports.download_named': 'Télécharger {label}',
    'admin.reports.empty_title': 'Aucun dossier pour l’instant',
    'admin.reports.empty_body':
        'Un dossier apparaît ici dès que sa période commence.',
    'admin.coverage.title': 'Districts',
    'admin.coverage.caption':
        'Un district est couvert quand au moins un partenaire d’audit qui l’accepte peut prendre un audit maintenant : licence à jour, disponible, conditions d’engagement acceptées, moins de 3 audits en cours et sous sa limite hebdomadaire.',
    'admin.coverage.table': 'Couverture par district',
    'admin.coverage.stats.districts': 'Districts',
    'admin.coverage.stats.uncovered': 'Non couverts',
    'admin.coverage.stats.audits_open': 'Audits ouverts',
    'admin.coverage.col.district': 'District',
    'admin.coverage.col.partners': 'Partenaires disponibles',
    'admin.coverage.col.audits': 'Audits ouverts',
    'admin.coverage.col.capacity': 'Couverture',
    'admin.coverage.col.open': 'Partenaires',
    'admin.coverage.capacity.covered': 'Couvert',
    'admin.coverage.capacity.uncovered': 'Non couvert',
    'admin.coverage.open': 'Voir',
    'admin.coverage.open_named': 'Partenaires d’audit à {district}',
    'admin.coverage.accepting': 'Accepté par {count}',
    'admin.coverage.detail.title':
        'Partenaires d’audit qui acceptent {district}',
    'admin.coverage.detail.caption':
        'Toutes les personnes qui indiquent ce district, et si un audit peut leur être confié maintenant.',
    'admin.coverage.detail.close': 'Fermer',
    'admin.coverage.detail.empty':
        'Aucun partenaire d’audit n’indique encore ce district.',
    'admin.coverage.detail.unnamed': 'Partenaire sans nom',
    'admin.coverage.detail.open': 'Ouvrir',
    'admin.coverage.detail.open_named': 'Ouvrir {name}',
    'admin.coverage.status.ready': 'Peut prendre un audit maintenant',
    'admin.coverage.status.paused': 'N’accepte pas de travail',
    'admin.coverage.status.terms':
        'N’a pas accepté les conditions d’engagement',
    'admin.coverage.status.full': 'A 3 audits en cours',
    'admin.coverage.status.weekly': 'A atteint sa limite hebdomadaire',
    'admin.coverage.status.standing': 'Licence ou statut non à jour',
    'admin.servicing.title': 'Billets de trésorerie en remboursement',
    'admin.nav.tasks': 'Tâches',
    'admin.section.tasks.title': 'Tâches',
    'admin.section.tasks.subtitle':
        'Ce qui est attendu de vous, de chaque rôle et de chaque personne. Une tâche disparaît une fois traitée sur sa propre page.',
    'admin.section.tasks.search': 'Rechercher une tâche ou une personne…',
    'admin.tasks.scope': 'Tâches de qui',
    'admin.tasks.scope.me': 'Attendu de moi',
    'admin.tasks.scope.all': 'Tout le monde',
    'admin.tasks.by_role': 'Par rôle',
    'admin.tasks.by_person': 'Par personne',
    'admin.tasks.visible':
        'Cette page montre et compte seulement les espaces que votre rôle peut ouvrir.',
    'admin.tasks.table': 'Tâches',
    'admin.tasks.col.task': 'Tâche',
    'admin.tasks.col.needed': 'Attendu de',
    'admin.tasks.col.when': 'Quand',
    'admin.tasks.col.open': 'Action',
    'admin.tasks.policy': '{name} : {from} → {to}',
    'admin.tasks.more': '{count} de plus dans cette file',
    'admin.tasks.assigned': 'Attribué à {name}',
    'admin.tasks.any_of': 'L’un de ces rôles : {roles}',
    'admin.tasks.nobody': 'Personne ne peut encore le faire',
    'admin.tasks.nobody_hint':
        'Une autre personne doit avoir ce rôle : {roles}',
    'admin.tasks.overdue': 'En retard depuis le {time}',
    'admin.tasks.due': 'À faire avant le {time}',
    'admin.tasks.since': 'En attente depuis le {time}',
    'admin.tasks.open': 'Ouvrir',
    'admin.tasks.open_named': 'Ouvrir : {task}',
    'admin.tasks.show_more': 'Afficher toutes les tâches',
    'admin.tasks.empty_me_title': 'Rien ne vous attend',
    'admin.tasks.empty_me_body':
        'Les nouvelles tâches apparaissent ici dès que votre rôle est sollicité.',
    'admin.tasks.empty_title': 'Rien en attente ici',
    'admin.tasks.empty_body':
        'Aucune tâche ouverte pour ce choix en ce moment.',
    'admin.tasks.see_all': 'Voir les tâches de tout le monde',
    'admin.tasks.kind.policy_change': 'Décider d’un changement de politique',
    'admin.tasks.kind.staff_access': 'Approuver un accès du personnel',
    'admin.tasks.kind.application': 'Examiner une demande de levée',
    'admin.tasks.kind.identity': 'Vérifier l’identité d’une personne (KYC)',
    'admin.tasks.kind.business_application': 'Examiner une entreprise (KYB)',
    'admin.tasks.kind.institution_application':
        'Examiner une institution (KYB)',
    'admin.tasks.kind.auditor_application':
        'Examiner la candidature d’un auditeur',
    'admin.tasks.kind.auditor_licence': 'Vérifier la licence d’un auditeur',
    'admin.tasks.kind.complaint_acknowledge':
        'Accuser réception d’une réclamation',
    'admin.tasks.kind.complaint_resolve': 'Résoudre une réclamation',
    'admin.tasks.kind.personal_data_export':
        'Répondre à une demande de copie de données personnelles',
    'admin.tasks.kind.personal_data_erasure':
        'Répondre à une demande de suppression de données personnelles',
    'admin.tasks.kind.audit_partner': 'Trouver un partenaire d’audit',
    'admin.tasks.kind.audit_overdue': 'Relancer un audit en retard',
    'admin.tasks.kind.audit_dispute': 'Trancher un rapport d’audit contesté',
    'admin.tasks.kind.exception_variance': 'Résoudre un écart de rapprochement',
    'admin.tasks.kind.exception_halt': 'Examiner le blocage d’un compte',
    'admin.tasks.kind.exception_cart_release': 'Libérer un panier bloqué',
    'admin.tasks.kind.exception_disbursement':
        'Régler une levée financée non versée',
    'admin.tasks.kind.exception_screening':
        'Lever ou confirmer une correspondance de filtrage',
    'admin.tasks.kind.legal_consent':
        'Publier les Conditions et la Notice de confidentialité mises à jour',
    'admin.tasks.kind.legal_auditor_terms':
        'Publier les conditions des partenaires d’audit mises à jour',
    'admin.nav.audits': 'Opérations d’audit',
    'admin.section.audits.title': 'Opérations d’audit',
    'admin.section.audits.subtitle':
        'Tous les audits en cours, de l’envoi à la contre-signature. Ouvrez-en un pour agir depuis la page de l’entreprise.',
    'admin.section.audits.search': 'Rechercher…',
    'admin.audits.caption':
        'Les audits en retard et ceux qu’aucun partenaire ne peut prendre passent en premier sous À traiter. Chaque décision se prend sur la page de l’entreprise.',
    'admin.audits.reports_link': 'Suivi des rapports',
    'admin.audits.stats.needs_action': 'À traiter',
    'admin.audits.stats.flash': 'Audits Flash ouverts',
    'admin.audits.stats.dispatching': 'En attente d’un partenaire',
    'admin.audits.stats.cosign': 'Scellés, pas encore publiés',
    'admin.audits.filter': 'Étape de l’audit',
    'admin.audits.tab.needs_action': 'À traiter',
    'admin.audits.tab.flash': 'Flash 24 h',
    'admin.audits.tab.dispatching': 'Attribution',
    'admin.audits.tab.fieldwork': 'Terrain',
    'admin.audits.tab.cosign': 'Contre-signature',
    'admin.audits.tab.sealed': 'Publiés',
    'admin.audits.tab.all': 'Tous',
    'admin.audits.table': 'Audits',
    'admin.audits.col.business': 'Entreprise',
    'admin.audits.col.stage': 'Étape',
    'admin.audits.col.partner': 'Partenaire d’audit',
    'admin.audits.col.clock': 'Délai',
    'admin.audits.col.action': 'Action',
    'admin.audits.stage.waiting': 'En attente d’offre',
    'admin.audits.stage.offered': 'Proposé',
    'admin.audits.stage.verified': 'Relevés vérifiés',
    'admin.audits.stage.needs_partner': 'Aucun partenaire disponible',
    'admin.audits.accept_by': 'À accepter avant {date}',
    'admin.audits.late': 'En retard',
    'admin.audits.left': 'Travail dû dans {time}',
    'admin.audits.overdue_by': 'Travail en retard de {time}',
    'admin.audits.statement_review': 'Revue des relevés',
    'admin.audits.open': 'Ouvrir',
    'admin.audits.open_named': 'Ouvrir {business}',
    'admin.audits.empty_title': 'Rien ici',
    'admin.audits.empty_body':
        'Aucun audit n’est à cette étape pour le moment.',
    'admin.nav.arrears': 'Impayés',
    'admin.section.arrears.title': 'Impayés et défauts',
    'admin.section.arrears.subtitle':
        'Les billets de trésorerie en retard avec l’étape de recouvrement due, le PAR30 face à son seuil de 1,5 % et la PD.',
    'admin.section.arrears.search':
        'Rechercher entreprise ou billet de trésorerie',
    'admin.servicing.arrears.title': 'Billets de trésorerie en retard',
    'admin.servicing.arrears.table': 'Billets de trésorerie en retard',
    'admin.servicing.arrears.caption':
        'Les plus en retard d’abord. En retard dès l’échéance, escalade au jour 7, mise en demeure au jour 30, défaut au jour 31 sauf régularisation. Rien ici ne facture, n’escalade ni ne met un billet de trésorerie en défaut.',
    'admin.servicing.arrears.empty_title':
        'Aucun billet de trésorerie en retard',
    'admin.servicing.arrears.empty_body':
        'Un billet de trésorerie apparaît ici dès le premier jour de retard d’une échéance.',
    'admin.servicing.arrears.stats.late': 'Billets de trésorerie en retard',
    'admin.servicing.arrears.stats.pd': 'PD : non calibrée',
    'admin.servicing.arrears.stats.partial': 'Au moins {count}',
    'admin.servicing.arrears.stats.unread': {
        one: '{count} billet de trésorerie illisible : décompte partiel',
        other: '{count} billets de trésorerie illisibles : décompte partiel',
    },
    'admin.servicing.table': 'Billets de trésorerie en remboursement',
    'admin.servicing.caption':
        'Les plus en retard d’abord. Les chiffres viennent du suivi des remboursements ; rien ici ne prélève, ne facture ni n’escalade.',
    'admin.servicing.caption_incomplete':
        'Certains billets de trésorerie n’ont pas pu être lus : les chiffres du portefeuille sont donc indisponibles plutôt qu’à zéro.',
    'admin.servicing.mode.simulation': 'Simulé en préproduction',
    'admin.servicing.mode.unavailable': 'Suivi non connecté',
    'admin.servicing.unavailable': 'Indisponible',
    'admin.servicing.untitled': 'Billet de trésorerie {id}',
    'admin.servicing.reason.outside_simulation_coverage':
        'Hors de la simulation de préproduction',
    'admin.servicing.reason.servicing_unavailable':
        'Le suivi n’a pas pu être lu',
    'admin.servicing.state.current': 'À jour',
    'admin.servicing.state.due_today': 'Échéance aujourd’hui',
    'admin.servicing.state.overdue': 'En retard',
    'admin.servicing.state.repaid': 'Remboursée',
    'admin.servicing.state.unavailable': 'Indisponible',
    'admin.servicing.stage.late': 'En retard',
    'admin.servicing.stage.escalation': 'Escalade due',
    'admin.servicing.stage.legal_demand': 'Mise en demeure due',
    'admin.servicing.stage.default': 'Défaut',
    'admin.servicing.paid_of': '{made} sur {total} payées',
    'admin.servicing.open': 'Entreprise',
    'admin.servicing.open_named': 'Ouvrir l’entreprise de {title}',
    'admin.servicing.col.note': 'Billet de trésorerie',
    'admin.servicing.col.state': 'État',
    'admin.servicing.col.dpd': 'JDR',
    'admin.servicing.col.next': 'Prochaine échéance',
    'admin.servicing.col.outstanding': 'Capital dû',
    'admin.servicing.col.payments': 'Paiements',
    'admin.servicing.col.stage': 'Étape de la politique',
    'admin.servicing.col.open': 'Ouvrir',
    'admin.servicing.stats.notes': 'Billets de trésorerie émis',
    'admin.servicing.stats.par30': 'PAR30',
    'admin.servicing.stats.outstanding': 'Capital restant dû',
    'admin.servicing.stats.at_risk': 'Plus de 30 jours de retard',
    'admin.servicing.par30.threshold':
        'Alerte à {threshold} % · objectif sous {target} %',
    'admin.servicing.par30.none_owed': 'Rien de dû',
    'admin.servicing.par30.exceeded':
        'Le PAR30 a atteint l’alerte interne de {threshold} %. Chaque utilisateur de la console reçoit un e-mail par jour jusqu’à ce qu’il repasse en dessous. L’objectif du bac à sable est sous {target} %.',
    'admin.servicing.empty_title':
        'Aucun billet de trésorerie en remboursement',
    'admin.servicing.empty_body':
        'Les billets de trésorerie apparaissent ici dès qu’une levée est décaissée et que les remboursements commencent.',
    'admin.servicing.footnote':
        'La PD n’est pas encore calibrée. Pénalités de retard, actions de recouvrement et prélèvement automatique ne sont pas disponibles.',
    'admin.servicing.stats.readable': {
        one: '{count} lisible',
        other: '{count} lisibles',
    },
    'admin.coverage.empty_title': 'Aucun district signalé',
    'admin.coverage.empty_body':
        'Les districts apparaissent ici dès que le système central suit la couverture des partenaires d’audit.',
    'admin.nav.complaints': 'Réclamations',
    'admin.section.complaints.title': 'Réclamations',
    'admin.section.complaints.subtitle':
        "Chaque réclamation avec sa référence, ses délais d'accusé de réception de 4 heures et de résolution de 48 heures, et sa conversation.",
    'admin.section.complaints.search': 'Rechercher par référence ou client…',
    'admin.kyc.complaints_link': 'Réclamations',
    'admin.health.status.critical': 'Critique',
    'admin.health.status.watch': 'À surveiller',
    'admin.health.status.healthy': 'Sain',
    'admin.health.status.untracked': 'Non suivi',
    'admin.health.overall.critical': 'Intervention requise',
    'admin.health.overall.watch': 'Fonctionne avec des alertes',
    'admin.health.overall.healthy': 'Tous les systèmes sont sains',
    'admin.health.overall.critical.sub':
        '{critical} critiques, {watch} à surveiller',
    'admin.health.overall.watch.sub': {
        one: '{count} signal à examiner',
        other: '{count} signaux à examiner',
    },
    'admin.health.overall.healthy.sub':
        'Chaque signal suivi est dans la tolérance',
    'admin.health.not_tracked': 'Pas encore suivi',
    'admin.health.ledger.label': 'Intégrité du grand livre',
    'admin.health.ledger.value.healthy': 'Équilibré',
    'admin.health.ledger.value.critical': 'Déséquilibré',
    'admin.health.ledger.value.watch': {
        one: '{count} écart ouvert',
        other: '{count} écarts ouverts',
    },
    'admin.health.ledger.detail': {
        one: '{count} compte prestataire rapproché',
        other: '{count} comptes prestataire rapprochés',
    },
    'admin.health.ledger.rec.healthy':
        'Tous les mouvements sont rapprochés. Aucune correction manuelle nécessaire.',
    'admin.health.ledger.rec.watch':
        'Un résultat du prestataire que le grand livre n’a pas pu suivre est ouvert. Examinez-le dans le Rapprochement.',
    'admin.health.ledger.rec.critical':
        'Un compte de compensation ne correspond plus au prestataire. Examinez-le dans le Rapprochement.',
    'admin.health.ledger.action': 'Ouvrir le Rapprochement',
    'admin.health.capital.label': 'Capitaux en transit',
    'admin.health.capital.detail': {
        one: '{count} levée en cours ou en attente de décaissement',
        other: '{count} levées en cours ou en attente de décaissement',
    },
    'admin.health.capital.rec':
        'Les liquidités circulent. Gardez la file des décaissements à jour.',
    'admin.health.queue.label': 'File de souscription',
    'admin.health.queue.detail': 'demandes en attente d’examen',
    'admin.health.queue.rec.watch':
        'Un retard s’accumule. Affectez un analyste.',
    'admin.health.queue.rec.healthy': 'La file est vide.',
    'admin.health.queue.rec.within':
        'Dans la tolérance. Aucun retard ne s’accumule.',
    'admin.health.queue.action': 'Ouvrir la file',
    'admin.health.events.label': 'Débit des événements',
    'admin.health.events.value': '{count}/h',
    'admin.health.events.detail': {
        one: '{count} action enregistrée au total',
        other: '{count} actions enregistrées au total',
    },
    'admin.health.events.rec.healthy':
        'Les actions sont enregistrées et propagées.',
    'admin.health.events.rec.watch':
        'Aucune action enregistrée au cours de la dernière heure.',
    'admin.health.default_rate.label': 'Taux de défaut',
    'admin.health.default_rate.detail':
        'Commence avec le service des remboursements',
    'admin.health.arrears.label': 'Taux d’arriérés',
    'admin.health.arrears.detail':
        'Commence avec le service des remboursements',
    'admin.health.outstanding.label': 'Remboursements restants',
    'admin.health.outstanding.detail':
        'Commence avec le service des remboursements',
    'admin.health.treasury.label': 'Position de trésorerie',
    'admin.health.treasury.detail':
        'Aucun solde de trésorerie n’est encore enregistré',
    'admin.health.frozen.label': 'Comptes gelés',
    'admin.health.frozen.detail': "comptes dont l'accès est suspendu",
    'admin.health.frozen.rec.healthy': {
        one: "Aucun compte opérateur n'est actuellement restreint.",
        other: "Aucun compte opérateur n'est actuellement restreint.",
    },
    'admin.health.frozen.rec.watch': {
        one: '{count} compte opérateur est gelé. Vérifiez-le dans Personnel et rôles.',
        other: '{count} comptes opérateurs sont gelés. Vérifiez-les dans Personnel et rôles.',
    },
    'admin.health.frozen.action': 'Ouvrir Personnel et rôles',
    'admin.complaints.title': 'Réclamations',
    'admin.complaints.caption':
        'Accuser réception sous 4 heures et résoudre sous 48, ou expliquer au client pourquoi et quand. Escalader au responsable de la conformité, puis au conseil (BRS CMP-R03).',
    'admin.complaints.table': 'Réclamations',
    'admin.complaints.stats.unresolved': 'Non résolues',
    'admin.complaints.stats.awaiting': "En attente d'accusé",
    'admin.complaints.stats.late': 'Délai dépassé',
    'admin.complaints.col.reference': 'Référence',
    'admin.complaints.col.status': 'Statut',
    'admin.complaints.col.clock': 'Prochain délai',
    'admin.complaints.col.open': 'Conversation',
    'admin.complaints.status.awaiting': 'En attente',
    'admin.complaints.status.acknowledged': 'Accusé de réception',
    'admin.complaints.status.answered': 'Répondue',
    'admin.complaints.status.resolved': 'Résolue',
    'admin.complaints.late.acknowledge':
        'Pas d’accusé de réception sous 4 heures',
    'admin.complaints.late.resolve': 'Non résolue sous 48 heures',
    'admin.complaints.role.investor': 'Investisseur',
    'admin.complaints.role.business': 'Entreprise',
    'admin.complaints.acknowledge_by': 'Accuser réception avant {time}',
    'admin.complaints.resolve_by': 'Résoudre avant {time}',
    'admin.complaints.done': 'Close',
    'admin.complaints.open': 'Ouvrir',
    'admin.complaints.open_named': 'Ouvrir la réclamation {reference}',
    'admin.complaints.empty_title': 'Aucune réclamation',
    'admin.complaints.empty_body':
        "Une réclamation apparaît ici dès qu'un client l'envoie depuis l'application.",
    'admin.complaints.drawer': 'Réclamation {reference}',
    'admin.complaints.from.customer': 'Client · {time}',
    'admin.complaints.from.staff': 'Rozine · {time}',
    'admin.complaints.from.resolution': 'Résolution · {time}',
    'admin.complaints.answer.label': 'Votre réponse',
    'admin.complaints.answer.placeholder': 'Écrivez au client…',
    'admin.complaints.answer.resolves': 'Cette réponse résout la réclamation',
    'admin.complaints.answer.send': 'Envoyer la réponse',
    'admin.complaints.answer.hint':
        "Le client la lit dans l'application et reçoit une notification. Une résolution clôt la réclamation.",
    'admin.complaints.level.compliance_officer': 'Responsable de la conformité',
    'admin.complaints.level.board': 'Conseil',
    'admin.complaints.escalated_to': 'Escaladée : {level}',
    'admin.complaints.acknowledge.send': 'Accuser réception',
    'admin.complaints.acknowledge.hint':
        'Informe le client que sa réclamation est reçue et arrête le délai de 4 heures.',
    'admin.complaints.acknowledged_at': 'Réception accusée {time}',
    'admin.complaints.escalate.title': 'Escalader',
    'admin.complaints.escalate.level': 'Escalader à',
    'admin.complaints.escalate.reason': 'Motif',
    'admin.complaints.escalate.placeholder':
        'Ce qui demande leur décision, et pourquoi maintenant',
    'admin.complaints.escalate.send': 'Envoyer l’escalade',
    'admin.complaints.escalate.hint':
        'Enregistré avec votre nom. Les responsables des réclamations reçoivent un e-mail.',
    'admin.complaints.escalations': 'Escalades',
    'admin.complaints.escalation': '{actor} a escaladé : {level} · {time}',
    'admin.complaints.closed':
        'Cette réclamation est résolue. Rien ne peut plus y être ajouté.',
    'auditor.academy.title': 'Académie de l’auditeur',
    'auditor.academy.intro':
        'De courtes leçons sur la vérification, les rapports scellés et votre rémunération sur Rozine selon les règles actuelles. Votre progression est enregistrée sur cet appareil uniquement.',
    'auditor.academy.summary_start':
        'Découvrez le fonctionnement de la vérification sur Rozine',
    'auditor.academy.resume': 'Reprendre : {lesson}',
    'auditor.academy.review': 'Revoir l’Académie',
    'auditor.academy.browse': 'Voir toutes les leçons',
    'auditor.academy.group.role': 'Votre rôle',
    'auditor.academy.group.assignments': 'Comment le travail vous parvient',
    'auditor.academy.group.verification': 'Vérifier une entreprise',
    'auditor.academy.group.monthly': 'Chaque mois',
    'auditor.academy.group.visits': 'Audits éclair et visites d’arriérés',
    'auditor.academy.group.pay': 'Votre rémunération',
    'auditor.academy.lesson.role.title': 'Qui vous êtes',
    'auditor.academy.lesson.role.sub': 'Le contrôle agréé et indépendant',
    'auditor.academy.lesson.role.topic1.title':
        'Un expert-comptable indépendant',
    'auditor.academy.lesson.role.topic1.body':
        'Vous êtes un Partenaire d’audit : un expert-comptable certifié indépendant, agréé par l’ICPAR et sous contrat avec Rozine. Vous vérifiez sur place ce que les relevés seuls ne peuvent prouver, avant qu’une entreprise ne lève des fonds et chaque mois tant que son billet de trésorerie est en cours.',
    'auditor.academy.lesson.role.topic1.q':
        'Qui peut vérifier les entreprises sur Rozine ?',
    'auditor.academy.lesson.role.topic1.option1':
        'Uniquement des experts-comptables agréés et indépendants',
    'auditor.academy.lesson.role.topic1.option2':
        'Tout membre du personnel de Rozine',
    'auditor.academy.lesson.role.topic1.option3':
        'Le comptable de l’entreprise',
    'auditor.academy.lesson.role.topic2.title': 'Votre agrément',
    'auditor.academy.lesson.role.topic2.body':
        'Votre agrément ICPAR est contrôlé lors de votre accréditation, puis avant chaque mission. Un agrément expiré bloque toute nouvelle mission le jour même.',
    'auditor.academy.lesson.role.topic2.q':
        'Votre agrément expire aujourd’hui. Que se passe-t-il ?',
    'auditor.academy.lesson.role.topic2.option1':
        'Vous gardez un mois de délai de grâce',
    'auditor.academy.lesson.role.topic2.option2':
        'Vous ne recevez plus de nouvelle mission dès aujourd’hui',
    'auditor.academy.lesson.role.topic2.option3':
        'Rien avant la fin de votre prochain audit',
    'auditor.academy.lesson.independence.title': 'Indépendance',
    'auditor.academy.lesson.independence.sub':
        'Conflits et informations privilégiées',
    'auditor.academy.lesson.independence.topic1.title':
        'Déclarez chaque conflit',
    'auditor.academy.lesson.independence.topic1.body':
        'Vous déclarez tout conflit d’intérêts. Vous n’êtes jamais affecté à une entreprise avec laquelle vous ou votre cabinet avez une relation.',
    'auditor.academy.lesson.independence.topic1.q':
        'Votre cabinet tient la comptabilité d’une entreprise. Pouvez-vous la vérifier ?',
    'auditor.academy.lesson.independence.topic1.option1':
        'Oui, si vous le mentionnez dans le rapport',
    'auditor.academy.lesson.independence.topic1.option2':
        'Seulement pour un audit éclair',
    'auditor.academy.lesson.independence.topic1.option3':
        'Non, elle ne peut pas vous être confiée',
    'auditor.academy.lesson.independence.topic2.title':
        'Ne négociez jamais sur ce que vous savez',
    'auditor.academy.lesson.independence.topic2.body':
        'Un rapport, une note interne ou des arriérés ne sont publics qu’une fois publiés par Rozine. Acheter un billet de trésorerie que vous vérifiez entre le scellement de son rapport et sa publication ouvre un dossier de surveillance.',
    'auditor.academy.lesson.independence.topic2.q':
        'Vous avez scellé un bon rapport aujourd’hui, publié demain. Pouvez-vous acheter le billet de trésorerie aujourd’hui ?',
    'auditor.academy.lesson.independence.topic2.option1':
        'Non, cela ouvre un dossier de surveillance',
    'auditor.academy.lesson.independence.topic2.option2':
        'Oui, le rapport est déjà scellé',
    'auditor.academy.lesson.independence.topic2.option3':
        'Oui, si le montant est faible',
    'auditor.academy.lesson.dispatch.title': 'Missions',
    'auditor.academy.lesson.dispatch.sub':
        'Un CPA éligible dans le district de l’entreprise',
    'auditor.academy.lesson.dispatch.topic1.title': 'Vos districts',
    'auditor.academy.lesson.dispatch.topic1.body':
        'Le travail va à un CPA éligible qui accepte le district de l’entreprise, dans la limite de son plafond hebdomadaire. Éligible signifie une licence en cours, aucun conflit déclaré et une rotation qui le permet. Vous choisissez vos districts dans Disponibilité et couverture.',
    'auditor.academy.lesson.dispatch.topic1.q':
        'Une entreprise se trouve dans un district que vous n’acceptez pas. Que se passe-t-il ?',
    'auditor.academy.lesson.dispatch.topic1.option1':
        'Il vous est proposé si personne d’autre n’est disponible',
    'auditor.academy.lesson.dispatch.topic1.option2':
        'Elle ne vous est jamais proposée',
    'auditor.academy.lesson.dispatch.topic1.option3':
        'Vous pouvez la réclamer dans la liste',
    'auditor.academy.lesson.dispatch.topic2.title': 'Rotation',
    'auditor.academy.lesson.dispatch.topic2.body':
        'Les experts-comptables tournent entre les entreprises, pour qu’aucun ne vérifie indéfiniment la même. Rozine fixe le nombre de mois consécutifs pendant lesquels un expert peut vérifier une entreprise.',
    'auditor.academy.lesson.dispatch.topic2.q':
        'Pourquoi les experts-comptables tournent-ils ?',
    'auditor.academy.lesson.dispatch.topic2.option1':
        'Pour répartir la rémunération également',
    'auditor.academy.lesson.dispatch.topic2.option2':
        'Parce que les agréments expirent chaque mois',
    'auditor.academy.lesson.dispatch.topic2.option3':
        'Pour qu’aucun expert ne vérifie indéfiniment la même entreprise',
    'auditor.academy.lesson.baseline.title': 'Le rapport initial',
    'auditor.academy.lesson.baseline.sub':
        'Aucun billet de trésorerie n’est publié sans lui',
    'auditor.academy.lesson.baseline.topic1.title': 'Avant toute publication',
    'auditor.academy.lesson.baseline.topic1.body':
        'Aucun billet de trésorerie n’est publié avant que vous ayez visité l’entreprise et scellé un rapport initial. Vous appliquez sur place des procédures convenues selon la norme ISRS 4400, et le rapport scellé est publié avec l’offre.',
    'auditor.academy.lesson.baseline.topic1.q':
        'Une levée peut-elle s’ouvrir avant le scellement de son rapport initial ?',
    'auditor.academy.lesson.baseline.topic1.option1': 'Non, jamais',
    'auditor.academy.lesson.baseline.topic1.option2':
        'Oui, avec un avertissement aux investisseurs',
    'auditor.academy.lesson.baseline.topic1.option3':
        'Oui, pour les petites levées',
    'auditor.academy.lesson.baseline.topic2.title': 'Règles de preuve',
    'auditor.academy.lesson.baseline.topic2.body':
        'Les photos proviennent uniquement de l’appareil photo de l’application, avec la position en direct. Les imports depuis la galerie sont bloqués.',
    'auditor.academy.lesson.baseline.topic2.q':
        'Vous avez pris une photo hier avec l’appareil photo de votre téléphone. Pouvez-vous l’importer ?',
    'auditor.academy.lesson.baseline.topic2.option1':
        'Oui, depuis votre galerie',
    'auditor.academy.lesson.baseline.topic2.option2':
        'Non, seules les photos prises en direct dans l’application comptent',
    'auditor.academy.lesson.baseline.topic2.option3':
        'Oui, si vous ajoutez une note',
    'auditor.academy.lesson.differences.title': 'Écarts et scellement',
    'auditor.academy.lesson.differences.sub':
        'Ce qui bloque le scellement et ce qu’il garantit',
    'auditor.academy.lesson.differences.topic1.title': 'Expliquez chaque écart',
    'auditor.academy.lesson.differences.topic1.body':
        'Tout écart inexpliqué entre les registres de l’entreprise et ce que vous constatez sur place bloque le scellement. Expliquez chaque écart dans le rapport, sinon il ne peut pas être scellé.',
    'auditor.academy.lesson.differences.topic1.q':
        'Vous comptez moins de stock que ne l’indiquent les registres et ne pouvez l’expliquer. Pouvez-vous sceller ?',
    'auditor.academy.lesson.differences.topic1.option1':
        'Oui, si l’écart est faible',
    'auditor.academy.lesson.differences.topic1.option2':
        'Oui, avec un commentaire',
    'auditor.academy.lesson.differences.topic1.option3':
        'Non, le scellement est bloqué',
    'auditor.academy.lesson.differences.topic2.title':
        'Ce que garantit le scellement',
    'auditor.academy.lesson.differences.topic2.body':
        'Un rapport scellé est verrouillé par un sceau SHA-256 qui lie votre identité, votre agrément, son contenu et l’heure. Une fois scellé, rien ne peut y être modifié.',
    'auditor.academy.lesson.differences.topic2.q': 'Que lie le sceau ?',
    'auditor.academy.lesson.differences.topic2.option1':
        'Votre identité, votre agrément, le contenu et l’heure',
    'auditor.academy.lesson.differences.topic2.option2':
        'Seulement le nom de l’entreprise',
    'auditor.academy.lesson.differences.topic2.option3':
        'Les investisseurs qui détiennent le billet de trésorerie',
    'auditor.academy.lesson.numbers.title': 'Les chiffres derrière une offre',
    'auditor.academy.lesson.numbers.sub': 'Ce que vos contrôles confirment',
    'auditor.academy.lesson.numbers.topic1.title': 'CFADS',
    'auditor.academy.lesson.numbers.topic1.body':
        'Le flux de trésorerie disponible pour le service de la dette correspond aux encaissements mensuels vérifiés, moins les charges d’exploitation, les prélèvements du propriétaire et les remboursements de dettes existantes. 4 200 000 RWF après charges, moins 600 000 de prélèvements et un remboursement de prêt de 400 000, donnent 3 200 000.',
    'auditor.academy.lesson.numbers.topic1.q':
        'Encaissements après charges : 5 000 000 RWF, prélèvements : 1 000 000, remboursement de prêt existant : 500 000. Quel est le CFADS ?',
    'auditor.academy.lesson.numbers.topic1.option1': '3 500 000 RWF',
    'auditor.academy.lesson.numbers.topic1.option2': '4 000 000 RWF',
    'auditor.academy.lesson.numbers.topic1.option3': '5 500 000 RWF',
    'auditor.academy.lesson.numbers.topic2.title': 'Couverture et offre',
    'auditor.academy.lesson.numbers.topic2.body':
        'La couverture est le CFADS divisé par l’échéance proposée. L’offre est la plus basse entre la demande, le montant à une couverture de 1,50, 35 % du chiffre d’affaires annuel vérifié et 100 000 000 RWF. Vos contrôles sur place confirment les registres sur lesquels reposent ces chiffres.',
    'auditor.academy.lesson.numbers.topic2.q':
        'À quelle couverture Rozine calcule-t-elle une offre ?',
    'auditor.academy.lesson.numbers.topic2.option1': '1,00',
    'auditor.academy.lesson.numbers.topic2.option2': '1,50',
    'auditor.academy.lesson.numbers.topic2.option3': '1,25',
    'auditor.academy.lesson.cycle.title': 'Le cycle mensuel',
    'auditor.academy.lesson.cycle.sub': 'La fenêtre calendaire actuelle',
    'auditor.academy.lesson.cycle.topic1.title':
        'Au plus tard le 7, heure de Kigali',
    'auditor.academy.lesson.cycle.topic1.body':
        'Dans l’application actuelle, scellez le rapport de chaque mois audité au plus tard à la fin du 7 du mois suivant (heure de Kigali). Suivez l’échéance affichée sur le rapport ; elle ne se déplace pas avec le jour de paiement d’un billet de trésorerie.',
    'auditor.academy.lesson.cycle.topic1.q':
        'Dans l’application actuelle, avant quelle date faut-il sceller l’audit mensuel de septembre ?',
    'auditor.academy.lesson.cycle.topic1.option1': 'Le 7 octobre',
    'auditor.academy.lesson.cycle.topic1.option2': 'Le 15 octobre',
    'auditor.academy.lesson.cycle.topic1.option3': 'Le 18 octobre',
    'auditor.academy.lesson.cycle.topic2.title': 'Quand un audit est en retard',
    'auditor.academy.lesson.cycle.topic2.body':
        'L’application actuelle marque un audit mensuel non scellé en retard après la fermeture de cette fenêtre et utilise la même échéance pour votre taux de ponctualité. Un rapport manquant ne met pas à lui seul le billet de trésorerie en défaut.',
    'auditor.academy.lesson.cycle.topic2.q':
        'L’échéance mensuelle de scellement passe avant que vous scelliez. Qu’est-ce qui change ?',
    'auditor.academy.lesson.cycle.topic2.option1':
        'Le billet de trésorerie est automatiquement en défaut',
    'auditor.academy.lesson.cycle.topic2.option2':
        'L’audit est en retard et un scellement ultérieur compte comme tardif',
    'auditor.academy.lesson.cycle.topic2.option3':
        'L’échéance suit plutôt le jour du paiement',
    'auditor.academy.lesson.disputes.title': 'Approbations et contestations',
    'auditor.academy.lesson.disputes.sub': 'Ce qui suit le scellement',
    'auditor.academy.lesson.disputes.topic1.title': '24 heures pour répondre',
    'auditor.academy.lesson.disputes.topic1.body':
        'Après le scellement, le représentant de l’entreprise dispose de 24 heures pour approuver ou contester votre rapport.',
    'auditor.academy.lesson.disputes.topic1.q':
        'De combien de temps l’entreprise dispose-t-elle pour contester un rapport scellé ?',
    'auditor.academy.lesson.disputes.topic1.option1':
        'Jusqu’au jour du paiement',
    'auditor.academy.lesson.disputes.topic1.option2': 'Sept jours',
    'auditor.academy.lesson.disputes.topic1.option3': '24 heures',
    'auditor.academy.lesson.disputes.topic2.title': 'Revue documentaire',
    'auditor.academy.lesson.disputes.topic2.body':
        'Une contestation envoie le rapport en revue documentaire auprès du responsable Finance et réseau d’auditeurs. Pendant la contestation, le billet de trésorerie ne peut pas être négocié ; la décision et son motif sont publiés avec le rapport.',
    'auditor.academy.lesson.disputes.topic2.q':
        'Qu’advient-il du billet de trésorerie pendant la contestation de son rapport ?',
    'auditor.academy.lesson.disputes.topic2.option1':
        'Elle ne peut pas être négociée',
    'auditor.academy.lesson.disputes.topic2.option2': 'Elle est en défaut',
    'auditor.academy.lesson.disputes.topic2.option3': 'Rien ne change',
    'auditor.academy.lesson.flash.title': 'Audits éclair',
    'auditor.academy.lesson.flash.sub': 'Inopinés, sous 24 heures',
    'auditor.academy.lesson.flash.topic1.title': 'Sous 24 heures',
    'auditor.academy.lesson.flash.topic1.body':
        'Rozine peut vous envoyer chez une entreprise sans prévenir. Un audit éclair doit être terminé dans les 24 heures suivant la mission, avec les mêmes règles de preuve qu’un rapport initial.',
    'auditor.academy.lesson.flash.topic1.q':
        'De combien de temps disposez-vous pour terminer un audit éclair ?',
    'auditor.academy.lesson.flash.topic1.option1':
        '24 heures à compter de la mission',
    'auditor.academy.lesson.flash.topic1.option2':
        '24 heures à compter de votre arrivée',
    'auditor.academy.lesson.flash.topic1.option3': 'Trois jours',
    'auditor.academy.lesson.flash.topic2.title': 'Quand le délai expire',
    'auditor.academy.lesson.flash.topic2.body':
        'Un audit éclair inachevé au bout de 24 heures déclenche une alerte, et un délai manqué par un expert-comptable alerte la CMA. N’acceptez que ce que vous pouvez terminer à temps.',
    'auditor.academy.lesson.flash.topic2.q':
        'Que se passe-t-il quand un audit éclair est inachevé au bout de 24 heures ?',
    'auditor.academy.lesson.flash.topic2.option1':
        'Le délai se prolonge automatiquement',
    'auditor.academy.lesson.flash.topic2.option2': 'Une alerte est déclenchée',
    'auditor.academy.lesson.flash.topic2.option3': 'L’entreprise est refusée',
    'auditor.academy.lesson.arrears.title': 'Visites d’arriérés',
    'auditor.academy.lesson.arrears.sub':
        'Quand une entreprise a une semaine de retard',
    'auditor.academy.lesson.arrears.topic1.title': 'Septième jour d’arriérés',
    'auditor.academy.lesson.arrears.topic1.body':
        'Quand une entreprise que vous vérifiez a sept jours de retard, une tâche de visite vous est attribuée. Vous vous y rendez aussitôt pour contrôler le stock, la trésorerie et l’activité.',
    'auditor.academy.lesson.arrears.topic1.q':
        'Quand une visite d’arriérés est-elle déclenchée ?',
    'auditor.academy.lesson.arrears.topic1.option1':
        'Au premier jour de retard',
    'auditor.academy.lesson.arrears.topic1.option2': 'Au 30ᵉ jour d’arriérés',
    'auditor.academy.lesson.arrears.topic1.option3': 'Au 7ᵉ jour d’arriérés',
    'auditor.academy.lesson.arrears.topic2.title':
        'Une note scellée aux détenteurs',
    'auditor.academy.lesson.arrears.topic2.body':
        'Après la visite, vous déposez une note scellée à l’intention des détenteurs : les investisseurs apprennent ce que vous avez constaté de la personne qui a vérifié.',
    'auditor.academy.lesson.arrears.topic2.q':
        'Que déposez-vous après une visite d’arriérés ?',
    'auditor.academy.lesson.arrears.topic2.option1':
        'Une note scellée aux détenteurs',
    'auditor.academy.lesson.arrears.topic2.option2':
        'Une nouvelle offre pour l’entreprise',
    'auditor.academy.lesson.arrears.topic2.option3':
        'Rien, Rozine écrit aux détenteurs',
    'auditor.academy.lesson.earnings.title': 'Vos revenus',
    'auditor.academy.lesson.earnings.sub':
        'Une part de ce que Rozine gagne sur vos billets de trésorerie',
    'auditor.academy.lesson.earnings.topic1.title':
        '40 % des frais de plateforme',
    'auditor.academy.lesson.earnings.topic1.body':
        'L’entreprise paie des frais de plateforme de 2 % du principal au décaissement. 40 % de ces frais vous sont crédités, en tant que Partenaire d’audit ayant vérifié le billet de trésorerie, au décaissement. Sur une levée de 12 000 000 RWF, les frais sont de 240 000 et votre part de 96 000.',
    'auditor.academy.lesson.earnings.topic1.q':
        'Une levée de 10 000 000 RWF est décaissée. Quelle est votre part des frais de plateforme ?',
    'auditor.academy.lesson.earnings.topic1.option1': '200 000 RWF',
    'auditor.academy.lesson.earnings.topic1.option2': '40 000 RWF',
    'auditor.academy.lesson.earnings.topic1.option3': '80 000 RWF',
    'auditor.academy.lesson.earnings.topic2.title': '25 % de l’écart',
    'auditor.academy.lesson.earnings.topic2.body':
        'Les billets de trésorerie émis avant le 14 décembre 2026 comportent un écart : l’entreprise paie son taux et les investisseurs perçoivent 2 % de moins, par exemple 14,5 % et 12,5 %. 25 % de cet écart vous sont crédités à chaque remboursement des billets de trésorerie que vous vérifiez ; Rozine garde les 75 % restants. Ceux émis depuis ne comportent pas d’écart : votre rémunération sur eux vient de votre part des frais de plateforme.',
    'auditor.academy.lesson.earnings.topic2.q':
        'Quand votre part de 25 % de l’écart est-elle créditée ?',
    'auditor.academy.lesson.earnings.topic2.option1':
        'À chaque remboursement mensuel des billets de trésorerie que vous vérifiez',
    'auditor.academy.lesson.earnings.topic2.option2':
        'Une fois par audit terminé',
    'auditor.academy.lesson.earnings.topic2.option3':
        'Seulement à l’échéance du billet de trésorerie',
    'auditor.outcome.verified.title': 'Relevés vérifiés',
    'auditor.outcome.verified.body':
        'Les relevés et les chiffres mensuels de {business} sont maintenant enregistrés comme vérifiés. Ils comptent pour sa demande une fois toutes les autres conditions remplies.',
    'auditor.verify.title': 'Vérifier les relevés',
    'auditor.verify.lead':
        "Ouvrez chaque relevé, comparez-le aux chiffres enregistrés par l'entreprise et indiquez ce que vous avez vérifié. C'est un examen factuel, pas une décision de crédit.",
    'auditor.verify.waiting_for_figures':
        "L'entreprise n'a pas encore enregistré ses chiffres mensuels. Vous pourrez vérifier les relevés ensuite.",
    'auditor.verify.statements': 'Relevés au dossier',
    'auditor.verify.open': 'Ouvrir',
    'auditor.verify.reference': "Où vous l'avez vérifié (page, ligne ou note)",
    'auditor.verify.figures': "Chiffres mensuels de l'entreprise",
    'auditor.verify.month': 'Mois',
    'auditor.verify.inflow': 'Entrées',
    'auditor.verify.outflow': 'Sorties',
    'auditor.verify.owner_draw': 'Prélèvement du propriétaire',
    'auditor.verify.debt_service': 'Remboursements de dettes',
    'auditor.verify.checks': 'Contrôles',
    'auditor.verify.check.complete_rail_inventory':
        "Tous les comptes et portefeuilles utilisés par l'entreprise sont listés",
    'auditor.verify.check.originals_authentic':
        'Les relevés sont des originaux authentiques',
    'auditor.verify.check.balances_and_transactions':
        'Les soldes et les opérations correspondent aux chiffres',
    'auditor.verify.check.duplicates_and_classification':
        'Aucun doublon, et les entrées et sorties sont bien classées',
    'auditor.verify.check.debt_schedules':
        'Les dettes et leurs échéanciers sont pris en compte',
    'auditor.verify.check.baseline_and_gaps':
        'Les mois sont complets et les lacunes expliquées',
    'auditor.verify.check.draws_returns_and_exceptions':
        'Les prélèvements, remboursements et éléments inhabituels sont expliqués',
    'auditor.verify.inventory':
        'Où la liste complète des comptes est consignée',
    'auditor.verify.debts': 'Dettes',
    'auditor.verify.no_debts':
        "Aucune dette déclarée. Ajoutez tout prêt ou crédit trouvé ; n'en indiquer aucun signifie que l'entreprise n'en a pas.",
    'auditor.verify.debt': 'Dette {number}',
    'auditor.verify.debt_name': 'Prêteur et prêt',
    'auditor.verify.debt_principal': 'Montant restant dû (RWF)',
    'auditor.verify.debt_service_in': 'Payé en {month} (RWF)',
    'auditor.verify.debt_scheduled':
        'Paiement mensuel prévu à partir de {month} (RWF)',
    'auditor.verify.debt_last_payment': 'Dernier paiement prévu',
    'auditor.verify.debt_last_payment_pick': 'Choisissez un mois',
    'auditor.verify.debt_beyond': 'Après {month}',
    'auditor.verify.debt_schedule_hint':
        'Chaque mois à venir est rempli à partir du paiement ci-dessus. Modifiez tout mois différent, comme un paiement progressif ou un paiement final ballon.',
    'auditor.verify.debt_due_in': 'Dû en {month} (RWF)',
    'auditor.verify.debt_sources': 'Relevés montrant cette dette',
    'auditor.verify.add_debt': 'Ajouter une dette',
    'auditor.verify.remove_debt': 'Retirer cette dette',
    'auditor.verify.owner': 'Prélèvement du propriétaire et constats',
    'auditor.verify.owner_draw_amount':
        'Prélèvement mensuel habituel du propriétaire (RWF)',
    'auditor.verify.owner_draw_reference': "Où vous l'avez constaté",
    'auditor.verify.findings': 'Vos constats',
    'auditor.verify.balances': 'Soldes d’ouverture et de clôture',
    'auditor.verify.account': 'Compte',
    'auditor.verify.opening_balance': 'Ouverture',
    'auditor.verify.closing_balance': 'Clôture',
    'auditor.verify.amount_hint': 'RWF entiers, ex. 150000',
    'auditor.verify.done.title': 'Vérification enregistrée',
    'auditor.verify.done.body':
        'Les relevés de {business} sont désormais enregistrés comme vérifiés. Rien de plus ne vous est demandé pour cette revue.',
    'auditor.verify.done.jobs': 'Retour aux missions',
    'auditor.verify.incomplete':
        'Cochez chaque contrôle et remplissez chaque champ pour vérifier. Les montants sont en RWF entiers.',
    'auditor.verify.submit': 'Vérifier les relevés',
    'auditor.verify.sending': 'Vérification…',
    'auditor.verify.refused.STATEMENT_REVIEW_INCOMPLETE':
        'Chaque contrôle doit être coché avant de vérifier les relevés.',
    'auditor.verify.refused.STATEMENT_SOURCE_REVIEW_REQUIRED':
        "Un relevé du dossier a changé ou n'a pas été examiné. Rechargez le dossier et vérifiez de nouveau chaque relevé.",
    'auditor.verify.refused.STATEMENT_REVIEW_REFERENCE_REQUIRED':
        'Chaque note doit être un texte simple de 2 000 caractères au plus.',
    'auditor.verify.refused.STATEMENT_DEBT_EVIDENCE_REQUIRED':
        'Chaque dette doit avoir un nom unique, ses relevés et un paiement pour chaque mois.',
    'auditor.verify.refused.STATEMENT_REVIEW_AMOUNT_INVALID':
        'Les montants doivent être en RWF entiers, sans séparateurs.',
    'auditor.verify.refused.STATEMENT_COMPLETE_MONTH_REQUIRED':
        "Les chiffres incluent le mois en cours, qui ne peut être vérifié qu'à sa fin. Demandez à l'entreprise de n'enregistrer que des mois terminés.",
    'auditor.verify.refused.STATEMENT_RECONCILIATION_REQUIRED':
        "Les chiffres de l'entreprise ne concordent plus avec ses relevés. L'entreprise doit les enregistrer de nouveau.",
    'auditor.verify.refused.STATEMENT_TRANSCRIPTION_STALE':
        "L'entreprise a enregistré de nouveaux chiffres depuis l'ouverture du dossier. Rechargez-le et examinez-les.",
    'business.prospectus.title': 'Créateur d’annonce',
    'business.prospectus.back': 'Retour à l’accueil',
    'business.prospectus.draft': 'Brouillon · version {version}',
    'business.prospectus.signed': 'Signé · version {version}',
    'business.prospectus.locked':
        'Signé le {date} et verrouillé. Empreinte {fingerprint}…',
    'business.prospectus.unavailable':
        'Nous ne pouvons pas vérifier votre prospectus par rapport à vos conditions approuvées pour le moment. Vos brouillons restent enregistrés.',
    'business.prospectus.unavailable.not_accepted':
        'Nous vérifions votre prospectus par rapport à vos conditions approuvées une fois votre offre acceptée. Vos brouillons restent enregistrés.',
    'business.prospectus.unavailable.quote_stale':
        'Votre offre doit être actualisée avant que nous puissions vérifier votre prospectus. Vos brouillons restent enregistrés.',
    'business.prospectus.unavailable.terms_changed':
        'Vos conditions approuvées ont changé. Revoyez votre offre, puis nous vérifions votre prospectus. Vos brouillons restent enregistrés.',
    'business.prospectus.unavailable.authority_changed':
        'Les signataires de votre entreprise ont changé. Une fois le nouveau mandat confirmé, nous vérifions votre prospectus. Vos brouillons restent enregistrés.',
    'business.prospectus.unavailable.report':
        'Votre rapport d’audit n’est pas à jour : nous ne pouvons pas encore vérifier votre prospectus. Vos brouillons restent enregistrés.',
    'business.prospectus.unavailable.restricted':
        'Les levées sont suspendues pour votre entreprise : nous ne pouvons pas vérifier votre prospectus maintenant. Vos brouillons restent enregistrés.',
    'business.prospectus.facts.title': 'Vos conditions approuvées',
    'business.prospectus.facts.note':
        'Elles proviennent de votre offre acceptée et de vos relevés vérifiés. Vous ne pouvez pas les modifier ici.',
    'business.prospectus.facts.principal': 'Montant levé',
    'business.prospectus.facts.fee': 'Frais de plateforme',
    'business.prospectus.facts.net': 'À dépenser pour votre projet',
    'business.prospectus.facts.term': 'Durée',
    'business.prospectus.facts.instalment': 'Mensualité',
    'business.prospectus.facts.revenue': 'Revenu mensuel moyen vérifié',
    'business.prospectus.checks.title':
        'Contrôles · {passed} sur {total} réussis',
    'business.prospectus.checks.passed': 'Réussi',
    'business.prospectus.purpose.title': 'Objet et utilisation des fonds',
    'business.prospectus.purpose.label': 'À quoi servira l’argent',
    'business.prospectus.funds.title': 'Utilisation des fonds',
    'business.prospectus.funds.label': 'Poste',
    'business.prospectus.funds.amount': 'Montant (RWF)',
    'business.prospectus.funds.quote': 'Devis ou facture (RWF)',
    'business.prospectus.funds.add': 'Ajouter une ligne',
    'business.prospectus.remove': 'Retirer',
    'business.prospectus.funds.quote_document': 'Document du devis',
    'business.prospectus.evidence.title': 'Devis et contrats',
    'business.prospectus.evidence.note':
        'Téléversez le devis ou la facture du fournisseur pour chaque ligne de 20 % ou plus du principal, et le contrat signé pour tout mois à plus de 25 % de votre revenu vérifié. Choisissez ensuite chaque document à côté de sa ligne ou de son mois. PDF, PNG ou JPEG, 10 Mio au plus. Un document téléversé ne peut pas être modifié.',
    'business.prospectus.evidence.empty':
        'Aucun document téléversé pour l’instant.',
    'business.prospectus.evidence.none': 'Aucun document',
    'business.prospectus.evidence.kind': 'Type de document',
    'business.prospectus.evidence.kind_quote': 'Devis ou facture',
    'business.prospectus.evidence.kind_contract': 'Contrat signé',
    'business.prospectus.evidence.file': 'Fichier',
    'business.prospectus.evidence.upload': 'Téléverser',
    'business.prospectus.evidence.uploading': 'Téléversement…',
    'business.prospectus.forecast.title': 'Prévisions',
    'business.prospectus.forecast.revenue': 'Revenu en {month} (RWF)',
    'business.prospectus.forecast.costs': 'Charges en {month} (RWF)',
    'business.prospectus.forecast.contract': 'Contrat signé pour {month}',
    'business.prospectus.forecast.assumptions': 'Hypothèses',
    'business.prospectus.forecast.downside': 'Si les ventes baissent',
    'business.prospectus.management.title': 'Direction',
    'business.prospectus.management.name': 'Nom tel qu’enregistré',
    'business.prospectus.management.role': 'Rôle',
    'business.prospectus.management.text': 'À propos de {name}',
    'business.prospectus.management.add': 'Ajouter une personne',
    'business.prospectus.management.roles.representative':
        'Représentant officiel',
    'business.prospectus.management.roles.director': 'Administrateur',
    'business.prospectus.management.roles.owner': 'Propriétaire (10 % ou plus)',
    'business.prospectus.risks.title': 'Facteurs de risque',
    'business.prospectus.risks.share':
        'Part du plus gros client dans le revenu (%)',
    'business.prospectus.risks.text': 'Risque {number}',
    'business.prospectus.risks.concentration': 'Concentration client',
    'business.prospectus.risks.add': 'Ajouter un risque',
    'business.prospectus.save': 'Enregistrer le brouillon',
    'business.prospectus.saving': 'Enregistrement…',
    'business.prospectus.declaration.title': 'Déclaration',
    'business.prospectus.declaration.text':
        'Je confirme que ce prospectus est exact et complet, et que les investisseurs peuvent s’y fier. Une fois signé, il est verrouillé et publié tel quel.',
    'business.prospectus.declaration.ready':
        'Tous les contrôles sont réussis. Le représentant officiel peut signer.',
    'business.prospectus.declaration.save_first':
        'Enregistrez vos modifications avant de signer.',
    'business.prospectus.declaration.waiting':
        'La signature s’ouvre au représentant officiel une fois tous les contrôles réussis.',
    'business.prospectus.sign': 'Signer et verrouiller',
    'business.prospectus.signing': 'Signature…',
    'business.prospectus.facts.months': {
        one: '{count} mois',
        other: '{count} mois',
    },
    'auditor.jobs.district': 'District',
    'auditor.coverage.count_one': '1 district',
    'auditor.coverage.count_other': '{count} districts',
    'auditor.jobs.coverage_title': 'Districts que vous acceptez',
    'auditor.jobs.coverage_badge': '{districts} · {count} ouvertes',
    'auditor.jobs.coverage_badge_page': '{districts} · {count} sur cette page',
    'auditor.jobs.coverage_none':
        "Vous n'avez encore choisi aucun district : aucun audit ne peut vous être proposé. Choisissez-les dans Disponibilité et couverture.",
    'auditor.jobs.coverage_paused':
        'Vous êtes en pause : aucun nouvel audit ne vous est proposé tant que vous ne réactivez pas Accepter des audits.',
    'auditor.jobs.coverage_weekly': "Jusqu'à {max} missions par semaine",
    'auditor.jobs.coverage_edit': 'Modifier la couverture',
    'auditor.availability.weekly_title': 'Missions max par semaine',
    'auditor.availability.weekly_sub':
        'Le moteur cesse de vous proposer du travail au-delà.',
    'auditor.availability.weekly_less': 'Une mission de moins par semaine',
    'auditor.availability.weekly_more': 'Une mission de plus par semaine',
    'auditor.availability.districts_title': 'Districts que vous acceptez',
    'auditor.availability.districts_count': '{count} districts sur {total}',
    'auditor.availability.saving': 'Enregistrement…',
    'auditor.availability.save_failed':
        "Votre couverture n'a pas été enregistrée. Vérifiez votre connexion et réessayez.",
    'auditor.availability.districts_none':
        "Choisissez au moins un district. D'ici là, aucun audit ne peut vous être proposé.",
    'auditor.profile.contact.add_address': 'Ajouter votre adresse enregistrée',
    'auditor.profile.contact.edit_address': "Modifier l'adresse enregistrée",
    'auditor.profile.contact.save': "Enregistrer l'adresse",
    'auditor.profile.contact.saving': 'Enregistrement…',
    'auditor.profile.contact.cancel': 'Annuler',
    'role.apply.address.province': 'Province',
    'role.apply.address.select_district': 'Choisir le district',
    'role.apply.address.sector': 'Secteur',
    'role.apply.address.sector_placeholder': 'Nom du secteur',
    'role.apply.address.cell': 'Cellule',
    'role.apply.address.cell_placeholder': 'Nom de la cellule',
    'role.apply.address.street': 'Rue',
    'role.apply.address.street_placeholder': 'KG 5 Ave',
    'role.apply.address.street_hint':
        'Pas de nom de rue ? Indiquez la route la plus proche ou un point de repère.',
    'admin.parties.audit.reason.AUDIT_DISTRICT_MISSING':
        'Aucun district enregistré n’est connu pour cette entreprise : l’affectation ne peut pas la rapprocher d’un partenaire. Demandez à l’entreprise de compléter son adresse enregistrée. Tentatives d’affectation utilisées : {attempts} sur 3.',
    'admin.parties.audit.reason.AUDIT_NO_PARTNER_IN_DISTRICT':
        'Aucun partenaire d’audit n’accepte d’audits dans le district de cette entreprise. Approuvez un partenaire qui le couvre, ou demandez à un partenaire de l’ajouter à ses districts. Tentatives d’affectation utilisées : {attempts} sur 3.',
    'admin.parties.coverage.title': 'Couverture d’affectation',
    'admin.independence.title': 'Déclarations d’indépendance',
    'admin.independence.hint':
        'Ce que ce partenaire a déclaré pour chaque entreprise qu’il audite, chaque version, et les décisions de la conformité. Excluez-le d’une entreprise, levez une exclusion ou signalez une déclaration comme fausse.',
    'admin.independence.empty':
        'Ce partenaire n’a encore rien déclaré. Il déclare avant sa première mission dans chaque entreprise.',
    'admin.independence.question.financial_interest':
        'Intérêt financier dans l’entreprise',
    'admin.independence.question.role_tie':
        'Une fonction dans l’entreprise, actuelle ou dans les 24 derniers mois',
    'admin.independence.question.family_or_business':
        'Liens familiaux ou d’affaires avec ses propriétaires ou dirigeants',
    'admin.independence.question.other': 'Tout autre conflit',
    'admin.independence.short.financial_interest': 'intérêt financier',
    'admin.independence.short.role_tie': 'fonction',
    'admin.independence.short.family_or_business':
        'lien familial ou d’affaires',
    'admin.independence.short.other': 'autre conflit',
    'admin.independence.yes': 'Oui',
    'admin.independence.no': 'Non',
    'admin.independence.conflict': 'Conflit déclaré',
    'admin.independence.clear': 'Aucun conflit',
    'admin.independence.stale': 'Propriétaires ou dirigeants modifiés depuis',
    'admin.independence.blocked': 'Exclu ici',
    'admin.independence.flagged': 'Signalée fausse',
    'admin.independence.history': {
        one: '{count} version',
        other: '{count} versions',
    },
    'admin.independence.version': 'Version {revision}',
    'admin.independence.none': 'Aucun lien déclaré',
    'admin.independence.kind.declared': 'Déclarée',
    'admin.independence.kind.confirmed': 'Rien n’a changé, confirmé',
    'admin.independence.kind.conflict': 'Conflit déclaré sur une offre',
    'admin.independence.kind.reviewed': 'Revue du personnel',
    'admin.independence.ruling.block': 'Exclu',
    'admin.independence.ruling.unblock': 'Exclusion levée',
    'admin.independence.ruling.false_declaration': 'Signalée comme fausse',
    'admin.independence.audit_title': 'Déclaration d’indépendance de {name}',
    'admin.independence.reason': 'Motif',
    'admin.independence.unnamed_business': 'Entreprise',
    'admin.independence.not_declared':
        'Pas encore de déclaration ; seulement des décisions de la conformité.',
    'admin.independence.rule.block.form': 'Exclure de {business}',
    'admin.independence.rule.block.body':
        'Les audits de cette entreprise ne lui seront plus proposés. Un audit qu’il détient ici passe au partenaire suivant.',
    'admin.independence.rule.block.cta': 'Exclure',
    'admin.independence.rule.block.open': 'Exclure de cette entreprise',
    'admin.independence.rule.unblock.form': 'Lever l’exclusion pour {business}',
    'admin.independence.rule.unblock.body':
        'Les audits de cette entreprise pourront de nouveau lui être proposés.',
    'admin.independence.rule.unblock.cta': 'Lever l’exclusion',
    'admin.independence.rule.unblock.open': 'Lever l’exclusion',
    'admin.independence.rule.false_declaration.form':
        'Signaler la déclaration pour {business} comme fausse',
    'admin.independence.rule.false_declaration.body':
        'Cela figure à son dossier et l’exclut ici. Un audit qu’il détient ici passe au partenaire suivant.',
    'admin.independence.rule.false_declaration.cta': 'Signaler comme fausse',
    'admin.independence.rule.false_declaration.open': 'Signaler comme fausse',
    'admin.parties.coverage.status': 'Statut',
    'admin.parties.coverage.accepting': 'Accepte des audits',
    'admin.parties.coverage.paused': 'En pause',
    'admin.parties.coverage.districts': 'Districts acceptés',
    'admin.parties.coverage.none': 'Aucun choisi pour l’instant',
    'admin.parties.coverage.weekly': 'Missions max par semaine',
    'admin.parties.coverage.address': 'Adresse enregistrée',
    'admin.parties.coverage.no_address': 'Pas encore fournie',
    'admin.workspace.breadcrumb': "Fil d'Ariane",
    'admin.workspace.quick_look':
        'Ceci est un aperçu. Les vérifications, décisions et contrôles du compte sont sur la page complète.',
    'admin.workspace.open': 'Ouvrir la page complète',
    'admin.nav.personal_data': 'Données personnelles',
    'admin.section.personal_data.title': 'Données personnelles',
    'admin.section.personal_data.subtitle':
        'Demandes de copie ou de suppression des données personnelles, et ce que Rozine conserve',
    'admin.section.personal_data.search':
        'Rechercher par référence, nom ou e-mail…',
    'admin.permission.personal_data.handle':
        'Traiter les demandes sur les données personnelles',
    'admin.permission_detail.personal_data.handle':
        'Remettre une copie des données d’une personne, les supprimer lorsque la conservation le permet, ou refuser avec un motif.',
    'admin.personal_data.kind.export': 'Copie des données',
    'admin.personal_data.kind.erasure': 'Suppression',
    'admin.personal_data.status.received': 'En attente',
    'admin.personal_data.status.ready': 'Copie remise',
    'admin.personal_data.status.erased': 'Supprimées',
    'admin.personal_data.status.refused': 'Refusée',
    'admin.personal_data.due': 'Répondre avant le {time}',
    'admin.personal_data.overdue': 'En retard depuis le {time}',
    'admin.personal_data.answered': 'Traitée',
    'admin.personal_data.open': 'Ouvrir',
    'admin.personal_data.open_named': 'Ouvrir la demande {reference}',
    'admin.personal_data.log.title':
        'Enregistrer une demande faite hors de l’application',
    'admin.personal_data.log.hint':
        'Quand une personne demande par e-mail, téléphone ou courrier, enregistrez-la ici pour lancer le délai de 30 jours. Vérifiez d’abord son identité.',
    'admin.personal_data.log.email': 'E-mail de connexion',
    'admin.personal_data.log.kind': 'Elle demande',
    'admin.personal_data.log.note': 'Note (facultatif)',
    'admin.personal_data.log.note_placeholder':
        'Comment et quand elle a demandé, avec ses mots…',
    'admin.personal_data.log.send': 'Enregistrer la demande',
    'admin.personal_data.release.start': 'Remettre la copie',
    'admin.personal_data.release.title': 'Remettre cette copie à la personne ?',
    'admin.personal_data.release.body':
        'Téléchargez-la et vérifiez-la d’abord. Une fois remise, la personne peut la télécharger depuis ses paramètres de profil pendant 7 jours, et nous lui envoyons un e-mail.',
    'admin.personal_data.release.confirm': 'Remettre la copie',
    'admin.personal_data.erase.start': 'Supprimer ses données',
    'admin.personal_data.erase.title':
        'Supprimer les données de cette personne ?',
    'admin.personal_data.erase.body':
        'Le compte est fermé et son nom, ses identifiants de connexion, ses appareils, ses préférences et ses inscriptions à la liste d’attente sont effacés. C’est irréversible. Les dossiers d’identité, d’argent, d’investissement, de consentement et de réclamation restent verrouillés jusqu’à la fin de leur conservation.',
    'admin.personal_data.erase.confirm': 'Supprimer les données',
    'admin.personal_data.refuse.start': 'Refuser avec un motif',
    'admin.personal_data.refuse.title': 'Refuser cette demande',
    'admin.personal_data.refuse.body':
        'Ce motif est envoyé par e-mail à la personne ; écrivez-le à son intention.',
    'admin.personal_data.refuse.placeholder':
        'Pourquoi ce n’est pas possible, et ce qu’elle peut faire ensuite…',
    'admin.personal_data.refuse.confirm': 'Refuser la demande',
    'admin.personal_data.outcome': 'Réponse',
    'admin.personal_data.answered_by': 'Traitée par {actor} · {time}',
    'admin.personal_data.erased_list': 'Effacé : {categories}.',
    'admin.personal_data.kept_list': 'Conservé jusqu’au {time} : {categories}.',
    'admin.personal_data.drawer':
        'Demande sur les données personnelles {reference}',
    'admin.personal_data.closed': 'Compte fermé',
    'admin.personal_data.logged_by': 'Enregistrée par {actor} · {time}',
    'admin.personal_data.received_in_app':
        'Demandée dans l’application · {time}',
    'admin.personal_data.copy': 'Télécharger la copie (JSON)',
    'admin.personal_data.blockers':
        'La suppression attend que ces points soient réglés (tels que la personne les voit) :',
    'admin.personal_data.stats.open': 'En attente',
    'admin.personal_data.stats.overdue': 'Au-delà de 30 jours',
    'admin.personal_data.stats.answered': 'Traitées',
    'admin.personal_data.title': 'Demandes',
    'admin.personal_data.caption':
        'La loi N° 058/2021 donne à chacun le droit d’obtenir une copie de ses données et leur suppression. Répondez à chaque demande sous {days} jours.',
    'admin.personal_data.table': 'Demandes sur les données personnelles',
    'admin.personal_data.empty_title': 'Aucune demande',
    'admin.personal_data.empty_body':
        'Les demandes envoyées depuis les paramètres de profil, et celles que vous enregistrez, apparaissent ici.',
    'admin.personal_data.col.reference': 'Référence',
    'admin.personal_data.col.kind': 'Demande',
    'admin.personal_data.col.status': 'Statut',
    'admin.personal_data.col.clock': 'Délai',
    'admin.personal_data.col.open': 'Demande',
    'admin.personal_data.inventory.title': 'Inventaire des données',
    'admin.personal_data.inventory.caption':
        'Ce que Rozine conserve sur une personne, où, pourquoi et combien de temps. Les dossiers conservés restent {years} ans après la fermeture du compte (proposition ; la Conformité confirme avec un juriste).',
    'admin.personal_data.inventory.what': 'Quoi et où',
    'admin.personal_data.inventory.why': 'Pourquoi nous les conservons',
    'admin.personal_data.inventory.how_long': 'À la suppression',
    'admin.personal_data.retention.erase': 'Effacé',
    'admin.personal_data.retention.keep':
        'Conservé {years} ans après la fermeture',
    'admin.personal_data.category.account': 'Profil du compte',
    'admin.personal_data.category.security': 'Connexion et appareils',
    'admin.personal_data.category.preferences': 'Préférences',
    'admin.personal_data.category.waitlist':
        'Inscriptions à la liste d’attente',
    'admin.personal_data.category.identity': 'Vérifications d’identité',
    'admin.personal_data.category.money': 'Portefeuille et paiements',
    'admin.personal_data.category.investments': 'Investissements',
    'admin.personal_data.category.roles': 'Rôles et candidatures',
    'admin.personal_data.category.consents': 'Consentements et accusés',
    'admin.personal_data.category.messages': 'Réclamations et avis',
    'admin.personal_data.category.activity': 'Activité du compte',
    'admin.personal_data.category_why.account':
        'Nom et e-mail pour gérer le compte et contacter la personne.',
    'admin.personal_data.category_why.security':
        'Sessions, appareils, clés d’accès et jetons qui sécurisent la connexion.',
    'admin.personal_data.category_why.preferences':
        'Pages enregistrées dans l’application et choix des alertes de proximité.',
    'admin.personal_data.category_why.waitlist':
        'Intérêt enregistré par la personne avant le lancement.',
    'admin.personal_data.category_why.identity':
        'Réponses KYC, pièces d’identité et filtrage des listes exigés par les règles anti-blanchiment.',
    'admin.personal_data.category_why.money':
        'Portefeuille, moyens de paiement, dépôts et grand livre : dossiers financiers exigés par la loi.',
    'admin.personal_data.category_why.investments':
        'Engagements, billets de trésorerie détenus et investissement automatique : dossiers du marché des capitaux.',
    'admin.personal_data.category_why.roles':
        'Rôles d’investisseur, d’entreprise et d’Audit Partner, candidatures et licences.',
    'admin.personal_data.category_why.consents':
        'Preuve des conditions, avertissements de risque et alertes acceptés.',
    'admin.personal_data.category_why.messages':
        'Réclamations et messages envoyés à la personne, que la CMA peut demander à voir.',
    'admin.personal_data.category_why.activity':
        'La piste d’audit des changements du compte.',
    'settings.personal_data.title': 'Vos données personnelles',
    'settings.personal_data.description':
        'Demandez une copie de tout ce que Rozine conserve sur vous, ou sa suppression. Nous répondons sous 30 jours.',
    'settings.personal_data.export': 'Demander une copie de mes données',
    'settings.personal_data.download': 'Télécharger mes données',
    'settings.personal_data.erasure': 'Demander la suppression de mes données',
    'settings.personal_data.erasure_title':
        'Nous demander de supprimer vos données ?',
    'settings.personal_data.erasure_description':
        'La Conformité ferme votre compte et supprime votre nom, vos identifiants, vos appareils et vos préférences dès que plus rien n’y est en cours. La loi nous oblige à conserver les dossiers d’identité, d’argent et d’investissement, les consentements et les réclamations 10 ans après la fermeture. Saisissez votre mot de passe pour envoyer la demande.',
    'settings.personal_data.erasure_submit':
        'Envoyer la demande de suppression',
    'settings.personal_data.list': 'Vos demandes',
    'settings.personal_data.kind.export': 'Copie de vos données',
    'settings.personal_data.kind.erasure': 'Suppression de vos données',
    'settings.personal_data.status.received':
        'Reçue. Nous répondrons avant le {date}.',
    'settings.personal_data.status.ready':
        'Prête. Téléchargez-la jusqu’au {date}.',
    'settings.personal_data.status.erased':
        'Fait. Les dossiers exigés par la loi sont conservés jusqu’au {date}.',
    'settings.personal_data.status.refused':
        'Nous n’avons pas pu traiter cette demande :',
};

export default fr;
