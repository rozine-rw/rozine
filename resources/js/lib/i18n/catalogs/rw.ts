/**
 * Kinyarwanda catalog.
 *
 * REVIEW REQUIRED. Structurally complete against `en`, but this copy is engineering-supplied and has
 * NOT been verified by a native Kinyarwanda speaker. It exists so the catalog shape, the missing-key
 * lint, and the plural machinery are exercised against a third locale. No locale may be activated
 * under D-07 until a named reviewer signs this file off.
 */
import type { Catalog } from '@/lib/i18n/types';

const rw: Catalog = {
    'legal.back_home': 'Subira kuri Rozine',
    'legal.nav_label': 'Inyandiko z’amategeko',
    'legal.fingerprint': 'Verisiyo {version} · Igikumwe (SHA-256) {hash}',
    'legal.review_banner':
        'Izi nyandiko ni nshya cyangwa zarahindutse. Emera verisiyo ziriho kugira ngo ukomeze gukoresha Rozine.',
    'legal.review_banner_cta': 'Soma kandi wemere',
    'legal.review.head_title': 'Emera kugira ngo ukomeze',
    'legal.review.title': 'Banza usome kandi wemere mbere yo gukomeza',
    'legal.review.lead':
        'Amabwiriza yacu, Itangazo ry’ibanga n’Imiburo ni bishya cyangwa byarahindutse. Fungura buri kimwe, hanyuma ushyireho akamenyetso wemera. Tubika verisiyo wemeye n’igihe wayemereye.',
    'legal.review.submit': 'Emera ukomeze',
    'legal.review.processing': 'Birimo kubikwa…',
    'legal.consent.legend': 'Amabwiriza, ibanga n’imiburo',
    'legal.consent.terms_before': 'Nasomye kandi nemera',
    'legal.consent.privacy_before': 'Nasomye kandi nemera',
    'legal.consent.disclaimers_before': 'Nasomye kandi nsobanukiwe',
    'legal.consent.terms_title': 'Amategeko n’amabwiriza',
    'legal.consent.privacy_title': 'Itangazo ry’ibanga',
    'legal.consent.disclaimers_title': 'Imiburo',
    'legal.risk_warning':
        'Gushora imari bigira ingaruka, harimo no guhomba amafaranga washoye. Inyungu ntizemewe ku buryo budasubirwaho, kandi Rozine ntiyishingira ko amafaranga azishyurwa.',
    'legal.risk_warning_link': 'Soma imiburo',
    'suite.sign_out': 'Sohoka',
    'site.app_entry.label': 'Porogaramu za Rozine',
    'site.app_entry.sign_in': 'Injira',
    'site.app_entry.create_account': 'Fungura konti',
    'site.app_entry.open_app': 'Fungura porogaramu',
    'suite.preview': 'Igerageza rikoresha amakuru y’icyitegererezo',
    'suite.mfa_required':
        'Shyiraho kwemeza kwinjira mu buryo bubiri kugira ngo ufungure porogaramu y’umugenzuzi.',
    'suite.mfa_setup': 'Shyiraho kwemeza kwinjira mu buryo bubiri',
    'suite.network_error':
        'Ntitwashoboye kwemeza guhindura inshingano. Reba umurongo wa interineti wongere ugerageze.',
    'suite.command_conflict':
        'Ubu busabe ntibushobora kongera gukoreshwa. Ongera ugenzure uburenganzira bwawe mbere yo guhitamo porogaramu.',
    'suite.access_changed':
        'Uburenganzira bwawe cyangwa porogaramu ukoresha byahindutse. Ongera ubigenzure, hanyuma uhitemo porogaramu.',
    'suite.retry': 'Ongera uhindure inshingano',
    'suite.refresh_access': 'Ongera ugenzure uburenganzira',
    'suite.admin': 'Fungura ahagenewe abakozi',
    'suite.opening': 'Gufungura porogaramu yawe…',
    'identity.home.back': 'Hitamo porogaramu',
    'identity.denied.title': 'Uburenganzira bugomba kugenzurwa',
    'identity.denied.body':
        'Konti yawe nticyemerewe gufungura uru rupapuro mu nshingano wahisemo. Hitamo porogaramu wongere kugenzura uburenganzira bwawe.',
    'identity.denied.role_not_available.title':
        'Iyi porogaramu ntiri kuri konti yawe',
    'identity.denied.role_not_available.body':
        'Iyi porogaramu ni iy’uruhare konti yawe idafite. Konti igira uruhare rumwe gusa icyarimwe, hitamo imwe mu porogaramu zawe.',
    'identity.denied.staff_only.title': 'Iyi paji ni iy’abakozi ba Rozine',
    'identity.denied.staff_only.body':
        'Abakozi ba Rozine ni bo bonyine bafungura iyi paji. Hitamo porogaramu kugira ngo usubire ku kazi kawe.',
    'identity.denied.verification_pending.title':
        "Igenzura ry'umwirondoro wawe riracyasuzumwa",
    'identity.denied.verification_pending.body':
        'Itsinda ryacu rishinzwe kubahiriza amategeko rirasuzuma amakuru wohereje. Uru rupapuro ruzafunguka umwirondoro wawe nimara kwemezwa.',
    'identity.denied.verification_required.title':
        'Igenzura ry’umwirondoro rirakenewe',
    'identity.denied.verification_required.body':
        'Umwirondoro wawe ugomba kugenzurwa mbere yo gufungura uru rupapuro. Hitamo porogaramu kugira ngo ukomeze.',
    'identity.denied.verification_required.action': 'Emeza umwirondoro wawe',
    'identity.denied.expired_offer.title': 'Iki cyifuzo cyarafunzwe',
    'identity.denied.expired_offer.body':
        'Igihe cyo kwemera uyu murimo cyarangiye, ntukiwufunguriwe. Hitamo porogaramu urebe imirimo yawe iriho.',
    'identity.denied.withdrawn_audit.title': 'Iri genzura ryakuweho na Rozine',
    'identity.denied.withdrawn_audit.body':
        'Ishami rishinzwe igenzura ryakuyeho iri genzura, ntirikiri iryawe kandi nta kindi usabwa. Indi mirimo yawe iri muri Imirimo.',
    'identity.denied.withdrawn_audit.action': 'Jya ku Mirimo',
    'identity.denied.completed_review.title': 'Wemeje izi nyandiko',
    'identity.denied.completed_review.body':
        'Isuzuma ry’izi nyandiko ryarangiye. Icyemezo cyawe cyabitswe kandi nta kindi ukeneweho. Indi mirimo yawe iri mu Mirimo.',
    'errors.not_found.head_title': 'Ntibibonetse',
    'errors.not_found.title': 'Ntitwabonye uru rupapuro',
    'errors.not_found.body':
        'Birashoboka ko ihuza ryanditswe nabi, cyangwa icyo ryerekezagaho kitakiboneka. Reba ihuza, cyangwa wongere utangirire kuri Rozine.',
    'errors.not_found.home': 'Jya ku rupapuro rw’ibanze rwa Rozine',
    'errors.unavailable.head_title': 'Ntibiboneka by’agateganyo',
    'errors.unavailable.title': 'Rozine ntiyashoboye gufungura iyi paji',
    'errors.unavailable.body':
        'Habaye ikibazo ku ruhande rwacu. Ibyo wamaze kohereza ntibyagizweho ingaruka. Tegereza gato, hanyuma wongere ugerageze.',
    'errors.unavailable.retry': 'Ongera ugerageze',
    'environment.demo': 'Demo — si urubuga nyarwo',
    'environment.uat': 'UAT — si urubuga nyarwo',
    'environment.synthetic_only':
        'Koresha amakuru y’impimbano gusa. Nta guhererekanya amafaranga nyayo.',
    'common.brand.name': 'Rozine',
    'common.action.log_in': 'Injira',
    'common.action.sign_up': 'Iyandikishe',

    'auth.login.head_title': 'Injira',
    'auth.login.layout_title': 'Murakaza neza nanone',
    'auth.login.layout_description': 'Injira muri konti yawe ya Rozine.',
    'auth.login.email_label': 'Aderesi imeyili',
    'auth.login.email_placeholder': 'imeyili@urugero.com',
    'auth.login.password_label': 'Ijambobanga',
    'auth.login.password_placeholder': 'Ijambobanga',
    'auth.login.forgot_password': 'Wibagiwe ijambobanga?',
    'auth.login.remember_me': 'Unyibuke',
    'auth.login.no_account': 'Uri mushya kuri Rozine?',

    'auth.forgot_password.head_title': 'Wibagiwe ijambobanga',
    'auth.forgot_password.layout_title': 'Wibagiwe ijambobanga',
    'auth.forgot_password.layout_description':
        'Andika imeyili yawe kugira ngo woherezwe umurongo wo guhindura ijambobanga',
    'auth.forgot_password.email_label': 'Aderesi imeyili',
    'auth.forgot_password.email_placeholder': 'imeyili@urugero.com',
    'auth.forgot_password.submit': 'Ohereza umurongo wo guhindura ijambobanga',
    'auth.forgot_password.return_prefix': 'Cyangwa subira kuri',
    'auth.forgot_password.return_link': 'kwinjira',
    'auth.login.create_account': 'Fungura konti',
    'auth.register.head_title': 'Iyandikishe',
    'auth.register.layout_title': 'Fungura konti yawe',
    'auth.register.layout_description':
        'Andika amakuru yawe hepfo kugira ngo ufungure konti.',
    'auth.register.name_label': 'Amazina',
    'auth.register.name_placeholder': 'Amazina yose',
    'auth.register.email_label': 'Aderesi imeyili',
    'auth.register.email_placeholder': 'wowe@urugero.rw',
    'auth.register.password_label': 'Ijambobanga',
    'auth.register.password_placeholder': 'Ijambobanga',
    'auth.register.confirm_label': 'Emeza ijambobanga',
    'auth.register.confirm_placeholder': 'Emeza ijambobanga',
    'auth.register.submit': 'Fungura konti',
    'auth.register.paused.title': 'Kwiyandikisha byahagaritswe by’agateganyo',
    'auth.register.paused.body':
        'Rozine yahagaritse kwiyandikisha gushya by’agateganyo. Ongera ugerageze nyuma. Niba usanzwe ufite konti, injira nk’uko bisanzwe.',
    'auth.register.paused.login': 'Injira',
    'auth.register.sandbox.title': 'Mbere yo kwiyandikisha',
    'auth.register.sandbox.acknowledge': 'Ndabyumvise, komeza',
    'auth.register.have_account': 'Usanzwe ufite konti?',
    'auth.register.log_in': 'Injira',
    'auth.brand.wordmark': 'rozine',
    'auth.brand.secure': 'Bitekanye',
    'auth.brand.business.have_account': 'Waramaze kwiyandikisha?',
    'auth.brand.business.eyebrow': 'Ku bigo by’ubucuruzi',
    'auth.brand.business.login_description':
        'Injira mu mbonerahamwe y’ikigo cyawe.',
    'auth.brand.business.email_label': 'Imeyili y’akazi',
    'auth.brand.business.email_placeholder': 'wowe@ikigo.rw',
    'auth.brand.business.register_cta': 'Andikisha ikigo',
    'auth.brand.business.register_title': 'Andikisha ikigo cyawe',
    'auth.brand.business.register_description':
        'Fungura konti ikigo cyawe kizakoresha gusaba no gukusanya amafaranga.',
    'auth.brand.investor.login_description': 'Injira ucunge ishoramari ryawe.',
    'auth.brand.investor.register_description':
        'Tangira gushora imari mu bigo byagenzuwe mu Rwanda hose.',
    'auth.brand.auditor.eyebrow': 'Ku bafatanyabikorwa b’igenzura',
    'auth.brand.auditor.login_description': 'Injira mu biro byawe by’igenzura.',
    'auth.brand.auditor.register_description':
        'Fungura konti uzakoresha wakira imirimo y’igenzura.',
    'auth.reset_password.head_title': 'Hindura ijambobanga',
    'auth.reset_password.layout_title': 'Hindura ijambobanga',
    'auth.reset_password.layout_description':
        'Hitamo ijambobanga rishya rya konti yawe.',
    'auth.reset_password.email_label': 'Imeyili',
    'auth.reset_password.password_label': 'Ijambobanga',
    'auth.reset_password.password_placeholder': 'Ijambobanga',
    'auth.reset_password.confirm_label': 'Emeza ijambobanga',
    'auth.reset_password.confirm_placeholder': 'Emeza ijambobanga',
    'auth.reset_password.submit': 'Hindura ijambobanga',
    'auth.verify_email.head_title': 'Kwemeza imeyili',
    'auth.verify_email.layout_title': 'Emeza imeyili yawe',
    'auth.verify_email.layout_description':
        'Andika kode y’imibare 6 twakoherereje kuri imeyili. Irangira mu minota 10.',
    'auth.verify_email.resent':
        'Kode nshya yoherejwe kuri imeyili wiyandikishijeho. Kode za mbere ntizigikora.',
    'auth.verify_email.submit': 'Emeza imeyili',
    'auth.verify_email.resend': 'Ohereza kode nshya',
    'auth.verify_email.log_out': 'Sohoka',
    'auth.confirm_password.cancel': 'Hagarika usubire ku igenamiterere',
    'auth.confirm_password.head_title': 'Emeza ijambobanga',
    'auth.confirm_password.layout_title': 'Emeza ijambobanga',
    'auth.confirm_password.layout_description':
        'Aha ni ahantu harinzwe. Emeza ijambobanga ryawe mbere yo gukomeza.',
    'auth.confirm_password.passkey': 'Emeza ukoresheje passkey',
    'auth.confirm_password.passkey_loading': 'Biremezwa…',
    'auth.confirm_password.separator': 'Cyangwa wemeze ukoresheje ijambobanga',
    'auth.confirm_password.password_label': 'Ijambobanga',
    'auth.confirm_password.password_placeholder': 'Ijambobanga',
    'auth.confirm_password.submit': 'Emeza ijambobanga',
    'auth.two_factor_challenge.head_title': 'Kwemeza mu byiciro bibiri',
    'auth.two_factor_challenge.code_title': 'Kode yo kwemeza',
    'auth.two_factor_challenge.code_description':
        'Andika kode yatanzwe na porogaramu yawe yo kwemeza.',
    'auth.two_factor_challenge.recovery_title': 'Kode yo kugarura',
    'auth.two_factor_challenge.recovery_description':
        'Emeza ko ufite uburenganzira kuri konti yawe wandika imwe muri kode zawe zo kugarura.',
    'auth.two_factor_challenge.recovery_placeholder': 'Andika kode yo kugarura',
    'auth.two_factor_challenge.submit': 'Komeza',
    'auth.two_factor_challenge.toggle_prefix': 'cyangwa ushobora',
    'auth.two_factor_challenge.use_recovery':
        'kwinjira ukoresheje kode yo kugarura',
    'auth.two_factor_challenge.use_code': 'kwinjira ukoresheje kode yo kwemeza',

    'suite.head_title': 'Porogaramu zawe',
    'suite.tagline':
        "Urwego rw'amasoko y'imari y'abantu bose ku bukungu buri kuzamuka",
    'suite.motto': 'Intangiriro imwe · ahantu hose',
    'suite.section.apps': 'Porogaramu zawe',
    'suite.header.updates': 'Amakuru, {count} atarasomwa',
    'suite.header.profile': 'Umwirondoro wawe',
    'suite.hub.live': 'Bihita ako kanya',
    'suite.hub.greeting': 'Muraho, {name}',
    'suite.hub.greeting_plain': 'Murakaza neza',
    'suite.hub.summary':
        'Murangije intambwe {done} kuri {total} zo gutunganya konti yanyu.',
    'suite.hub.summary_complete': 'Konti yanyu iriteguye.',
    'suite.hub.needs_one': 'Hari ikintu 1 kibakeneye ubu.',
    'suite.hub.needs_many': 'Hari ibintu {count} bibakeneye ubu.',
    'suite.hub.setup.title': 'Gutunganya konti yanyu',
    'suite.hub.setup.percent': '{percent}% byarangiye',
    'suite.hub.step.account': 'Konti yafunguwe',
    'suite.hub.step.email': 'Imeyili yemejwe',
    'suite.hub.step.kyc': 'Igenzura ry’umwirondoro',
    'suite.hub.step.role_business': 'Igenzura ry’ikigo',
    'suite.hub.step.role_auditor': 'Igenzura ry’uruhushya rw’umugenzuzi',
    'suite.hub.step.open_investor': 'Tangira gushora imari',
    'suite.hub.step.open_business': 'Fungura Ikigo',
    'suite.hub.step.open_auditor': 'Fungura Umugenzuzi',
    'suite.hub.state.done': 'Byarangiye',
    'suite.hub.state.attention': 'Hasabwe impinduka',
    'suite.hub.state.rejected': 'Ntibyemewe',
    'suite.hub.state.review': 'Biri kwa Compliance',
    'suite.hub.state.current': 'Ibyo gukora',
    'suite.hub.state.upcoming': 'Nyuma yo kwemezwa',
    'suite.hub.needs.title': 'Ibibakeneye ubu',
    'suite.hub.needs.empty':
        'Nta kibakeneye ubu. Tuzabibamenyesha hano no kuri imeyili.',
    'suite.hub.tag.urgent': 'Byihutirwa · biturutse kwa Compliance',
    'suite.hub.tag.todo': 'Ibyo gukora',
    'suite.hub.tag.recommended': 'Birasabwa',
    'suite.hub.items_label': 'Ibyo guhindura',
    'suite.hub.action.kyc_changes.title':
        'Compliance irasaba impinduka ku igenzura ry’umwirondoro wanyu',
    'suite.hub.action.kyc_changes.body':
        'Hindura ibiri hasi, hanyuma wongere ubyohereze.',
    'suite.hub.action.role_changes_business.title':
        'Compliance irasaba impinduka ku busabe bw’ikigo cyanyu',
    'suite.hub.action.role_changes_auditor.title':
        'Compliance irasaba impinduka ku busabe bwanyu bw’umugenzuzi',
    'suite.hub.action.role_changes.body':
        'Hindura ibiri hasi, hanyuma wongere ubyohereze. Ushobora no guhindura ibindi bisubizo.',
    'suite.hub.action.role_rejected_business.title':
        'Ubusabe bw’ikigo cyanyu ntibwemewe',
    'suite.hub.action.role_rejected_auditor.title':
        'Ubusabe bwanyu bw’umugenzuzi ntibwemewe',
    'suite.hub.action.role_rejected.body':
        'Konti yanyu y’Umushoramari ntiyahindutse. Mushobora gukosora amakuru mukongera gusaba.',
    'suite.hub.action.kyc_start.title': 'Emeza umwirondoro wawe',
    'suite.hub.action.kyc_start.body':
        'Konti zose zitangirira hano. Bifata iminota 5 ufite indangamuntu n’ifoto yawe.',
    'suite.hub.action.kyc_continue.title':
        'Rangiza igenzura ry’umwirondoro wawe',
    'suite.hub.action.kyc_continue.body':
        'Mwarabitangiye. Mukomereze aho mwari mugeze.',
    'suite.hub.action.role_continue_business.title':
        'Rangiza ubusabe bw’ikigo cyawe',
    'suite.hub.action.role_continue_auditor.title':
        'Rangiza ubusabe bwawe bw’umugenzuzi',
    'suite.hub.action.role_continue.body':
        'Bwohereze kwa Compliance mumaze gushyiramo ibisubizo n’inyandiko.',
    'suite.hub.action.two_factor.title': 'Fungura kwinjira mu ntambwe ebyiri',
    'suite.hub.action.two_factor.body':
        'Birinda konti n’ikofi yawe. Bifata iminota 2 ukoresheje porogaramu y’ibanga.',
    'suite.hub.action.two_factor.body_auditor':
        'Abagenzuzi barabikenera mbere yo gufungura porogaramu y’Umugenzuzi. Bifata iminota 2.',
    'suite.hub.button.fix': 'Kosora ubu',
    'suite.hub.button.reapply': 'Subiramo wongere usabe',
    'suite.hub.button.start': 'Tangira',
    'suite.hub.button.continue': 'Komeza',
    'suite.hub.button.setup': 'Tunganya',
    'suite.hub.next.title': 'Ibikurikiraho',
    'suite.hub.your_business': 'Ikigo cyanyu',
    'suite.hub.next.kyc_send.title': 'Ohereza igenzura ry’umwirondoro wawe',
    'suite.hub.next.kyc_send.body':
        'Compliance irabisuzuma, akenshi mu munsi 1 w’akazi.',
    'suite.hub.next.kyc_resend.title':
        'Compliance yongera kugenzura umwirondoro wawe',
    'suite.hub.next.kyc_resend.body':
        'Akenshi mu munsi 1 w’akazi mumaze kohereza ibikosowe. Tuzabandikira uko byagenda kose.',
    'suite.hub.next.kyc_review.title': 'Compliance irasuzuma umwirondoro wawe',
    'suite.hub.next.kyc_review.body':
        'Akenshi mu munsi 1 w’akazi. Tuzabandikira bikimara gufatirwa umwanzuro.',
    'suite.hub.next.role_send_business.title': 'Ohereza ubusabe bw’ikigo cyawe',
    'suite.hub.next.role_send_auditor.title':
        'Ohereza ubusabe bwawe bw’umugenzuzi',
    'suite.hub.next.role_send_business.body':
        'Compliance irabusuzuma umwirondoro wawe umaze kwemezwa.',
    'suite.hub.next.role_send_auditor.body':
        'Compliance isuzuma uruhushya rwawe rwa ICPAR umwirondoro wawe umaze kwemezwa.',
    'suite.hub.next.role_resend.title': 'Ongera wohereze ubusabe bwawe',
    'suite.hub.next.role_resend.body':
        'Hindura ibyo Compliance yavuze, hanyuma ubyohereze. Ushobora no guhindura ibindi bisubizo.',
    'suite.hub.next.role_review_business.title': '{company} irasuzumwa',
    'suite.hub.next.role_review_auditor.title':
        'Uruhushya rwawe rwa ICPAR rurasuzumwa',
    'suite.hub.next.role_review_business.body':
        'Compliance irabisuzuma umwirondoro wawe umaze kwemezwa. Tuzabandikira bikimara gufatirwa umwanzuro.',
    'suite.hub.next.role_review_auditor.body':
        'Compliance irabisuzuma umwirondoro wawe umaze kwemezwa. Tuzabandikira bikimara gufatirwa umwanzuro.',
    'suite.hub.next.role_send_business.body_approved':
        'Umwirondoro wawe wemejwe, Compliance izabisuzuma ukimara kubyohereza.',
    'suite.hub.next.role_send_auditor.body_approved':
        'Umwirondoro wawe wemejwe, Compliance izasuzuma uruhushya rwawe rwa ICPAR ukimara kurwohereza.',
    'suite.hub.next.role_review_business.body_approved':
        'Compliance irimo gusuzuma ikigo cyawe. Tuzabandikira bikimara gufatirwa umwanzuro.',
    'suite.hub.next.role_review_auditor.body_approved':
        'Compliance irimo gusuzuma uruhushya rwawe rwa ICPAR. Tuzabandikira bikimara gufatirwa umwanzuro.',
    'suite.hub.next.role_reapply.title': 'Ongera usabe igihe witeguye',
    'suite.hub.next.role_reapply.body':
        'Kosora amakuru yawe wohereze ubusabe bushya.',
    'suite.hub.next.role_switch_business.title': 'Konti yawe ihinduka iy’Ikigo',
    'suite.hub.next.role_switch_business.body':
        'Ubwo uzashobora gusaba inkunga. Tegura raporo za banki z’amezi 12 kugira ngo wihute.',
    'suite.hub.next.role_switch_auditor.title':
        'Konti yawe ihinduka iy’Umugenzuzi',
    'suite.hub.next.role_switch_auditor.body':
        'Ubwo uzashobora guhabwa akazi ko kugenzura mu turere uhitamo.',
    'suite.hub.next.investor_ready.title': 'Reba amahirwe yo gushora ari ho',
    'suite.hub.next.investor_ready.body':
        'Konti yawe iriteguye. Fungura Umushoramari urebe ibigo birimo gushaka imari.',
    'suite.hub.next.business_ready.title': 'Fungura Ikigo',
    'suite.hub.next.business_ready.body':
        'Ikigo cyawe cyemejwe. Fungura Ikigo usabe inkunga.',
    'suite.hub.next.auditor_ready.title': 'Fungura Umugenzuzi',
    'suite.hub.next.auditor_ready.body':
        'Uri Umufatanyabikorwa w’igenzura ukora. Fungura Umugenzuzi urebe akazi kawe.',
    'suite.hub.done.title': 'Ibyarangiye',
    'suite.hub.done.account': 'Konti yafunguwe',
    'suite.hub.done.email': 'Imeyili yemejwe',
    'suite.hub.done.two_factor': 'Kwinjira mu ntambwe ebyiri birakora',
    'suite.hub.done.kyc_sent': 'Igenzura ry’umwirondoro ryoherejwe',
    'suite.hub.done.kyc_approved': 'Umwirondoro wemejwe',
    'suite.hub.done.role_sent_business': 'Ubusabe bw’ikigo bwoherejwe',
    'suite.hub.done.role_sent_auditor': 'Ubusabe bw’umugenzuzi bwoherejwe',
    'suite.hub.done.role_approved_business': 'Ikigo cyemejwe',
    'suite.hub.done.role_approved_auditor': 'Uruhushya rwa ICPAR rwemejwe',
    'suite.hub.step.role_institution': 'Igenzura ry’ikigo',
    'suite.hub.step.open_institution': 'Shora mu izina ry’ikigo',
    'suite.hub.action.role_changes_institution.title':
        'Hakenewe impinduka ku busabe bw’ikigo',
    'suite.hub.action.role_rejected_institution.title':
        'Ubusabe bw’ikigo ntibwemejwe',
    'suite.hub.action.role_continue_institution.title':
        'Rangiza ubusabe bw’ikigo',
    'suite.hub.next.role_send_institution.title': 'Ohereza ubusabe bw’ikigo',
    'suite.hub.next.role_send_institution.body':
        'Burasuzumwa umwirondoro wawe numara kwemezwa.',
    'suite.hub.next.role_send_institution.body_approved':
        'Umwirondoro wawe warememejwe, bityo burasuzumwa ukimara kubwohereza.',
    'suite.hub.next.role_review_institution.title': '{company} kiri gusuzumwa',
    'suite.hub.next.role_review_institution.body':
        'Burasuzumwa umwirondoro wawe numara kwemezwa. Tuzakwandikira icyemezo nikimara gufatwa.',
    'suite.hub.next.role_review_institution.body_approved':
        'Ikigo kiri gusuzumwa ubu. Tuzakwandikira icyemezo nikimara gufatwa.',
    'suite.hub.next.role_switch_institution.title': 'Ushora mu izina ry’ikigo',
    'suite.hub.next.role_switch_institution.body':
        'Hanyuma ufungura Umushoramari ugashyira amafaranga mu gikapu cy’ikigo ugashora mu izina ryacyo.',
    'suite.hub.next.institution_ready.title': 'Shora mu izina ry’ikigo',
    'suite.hub.next.institution_ready.body':
        'Ikigo cyemejwe. Fungura Umushoramari ushyire amafaranga ku gikapu cyacyo kandi ushore.',
    'suite.hub.done.role_sent_institution': 'Ubusabe bw’ikigo bwoherejwe',
    'suite.hub.done.role_approved_institution': 'Ikigo cyemejwe',
    'suite.hub.flash.role_title_institution':
        'Ubusabe bw’ikigo bukeneye impinduka',
    'suite.hub.recent.title': 'Amakuru mashya',
    'suite.hub.recent.empty': 'Amakuru ava kwa Compliance agaragara hano.',
    'suite.hub.recent.emailed': 'Byoherejwe kuri imeyili',
    'suite.hub.help.title': 'Mukeneye ubufasha?',
    'suite.hub.help.body': 'Itsinda ryacu risubiza mu munsi 1 w’akazi.',
    'suite.hub.help.contact': 'Vugana n’ubufasha',
    'suite.hub.flash.label': 'Byihutirwa',
    'suite.hub.flash.source': 'Compliance · {time}',
    'suite.hub.flash.position': '{index} kuri {total}',
    'suite.hub.flash.previous': 'Ibibanza',
    'suite.hub.flash.next': 'Ibikurikira',
    'suite.hub.flash.later': 'Nyuma',
    'suite.hub.flash.details': 'Reba ibisobanuro',
    'suite.hub.flash.kyc_title':
        'Igenzura ry’umwirondoro wawe rikeneye impinduka',
    'suite.hub.flash.role_title_business':
        'Ubusabe bw’ikigo cyawe bukeneye impinduka',
    'suite.hub.flash.role_title_auditor':
        'Ubusabe bwawe bw’umugenzuzi bukeneye impinduka',
    'suite.hub.flash.body_items':
        'Compliance yagaragaje: {items}. Bikosore kugira ngo isuzuma rirangire.',
    'suite.hub.flash.body':
        'Compliance yabigaruye. Bikosore kugira ngo isuzuma rirangire.',
    'suite.app.open': 'Fungura porogaramu →',
    'suite.app.browse': 'Reba amahirwe →',
    'suite.app.request_access': 'Saba uburenganzira →',
    'suite.app.add_access': 'Tangira gushora →',
    'suite.app.request_sent': 'Ubusabe bwoherejwe ✓',
    'suite.app.request_sent_summary':
        'Abakozi ba Rozine bakiriye ubusabe bwawe kandi bazakuvugisha.',
    'suite.app.verify_first': 'Banza wemeze umwirondoro wawe →',
    'suite.app.unavailable_reason.business_on_record':
        'Uburenganzira bwawe bwa Sosiyete busanzwe bwanditswe muri Rozine. Vugana n’ubufasha bwa Rozine kugira ngo buhindurwe.',
    'suite.app.unavailable_reason.auditor_account':
        'Abagenzuzi ntibashobora kugira urundi ruhare muri Rozine, bityo iyi konti y’Umugenzuzi ntishobora gusaba uburenganzira bwa Sosiyete.',
    'suite.app.unavailable_reason.auditor_on_record':
        'Uburenganzira bwawe bw’Umugenzuzi busanzwe bwanditswe muri Rozine. Vugana n’ubufasha bwa Rozine kugira ngo buhindurwe.',
    'suite.app.unavailable_reason.auditor_only_role':
        'Abagenzuzi ntibashobora kugira urundi ruhare muri Rozine, bityo iyi konti ntishobora gusaba uburenganzira bw’Umugenzuzi.',
    'suite.app.unavailable': 'Ntibishoboka n’uburenganzira ufite ubu',
    'admin.kyc.checks.blocked.IDENTITY_VERIFIED_FOR_ANOTHER_PERSON':
        'Nomero y’indangamuntu yemejwe ku wundi muntu',
    'admin.kyc.blocked.IDENTITY_VERIFIED_FOR_ANOTHER_PERSON':
        'Iyi nomero y’indangamuntu yamaze kwemezwa ku wundi muntu, ntishobora kwemezwa. Subiza igenzura kugira ngo nyirayo agenzure indangamuntu yatanze.',
    'admin.kyc.blocked.IDENTITY_VERIFIED_FOR_ANOTHER_PERSON_reason':
        'Nomero y’indangamuntu watanze yamaze kwemezwa kuri konti indi. Yigenzure maze wongere wohereze.',
    'admin.kyc.checks.blocked.SCREENING_MATCH':
        "Izina rishobora kuba riri ku rutonde rw'ibihano cyangwa urw'abanyapolitiki",
    'admin.kyc.blocked.SCREENING_MATCH':
        "Izina rishobora kuba riri ku rutonde rw'ibihano cyangwa urw'abanyapolitiki ryahagaritse iri genzura. Ishami rya Compliance ribanza kurikuraho muri Exceptions mbere yo kwemeza; niba ari ukuri, subiza iri genzura.",
    'admin.kyc.screening.title': 'Igenzura ry’ibihano na PEP',
    'admin.kyc.screening.match': '{list}: {entry}',
    'admin.kyc.screening.list.UN': 'Urutonde rw’ibihano rwa ONU',
    'admin.kyc.screening.list.OFAC': 'Urutonde rw’ibihano rwa OFAC',
    'admin.kyc.screening.list.EU': 'Urutonde rw’ibihano rwa EU',
    'admin.kyc.screening.list.PEP':
        'Urutonde rw’abantu bafite imyanya ya politiki',
    'admin.kyc.screening.status.open': 'Riri muri Exceptions',
    'admin.kyc.screening.status.confirmed': 'Ihuriro ryemejwe',
    'role.apply.people.share_number':
        'Andika umugabane mu mibare, nka 25 cyangwa 25.5.',
    'suite.app.switch.kyc_fix_summary':
        'Dosiye yawe iri kwa Compliance. Bashobora kuyemeza nimara gukosora ibyo bagusabye ku igenzura ry’umwirondoro wawe.',
    'suite.app.switch.kyc_fix': 'Kosora igenzura ry’umwirondoro →',
    'admin.role_applications.status.resubmitted':
        'Yongeye koherezwa ngo isuzumwe',
    'role.apply.people.pick_director':
        'Hari umuyobozi na we ufite imigabane? Muhitemo:',
    'role.apply.people.add_other_owner':
        '+ Ongeraho nyir’imigabane utari umuyobozi',
    'role.apply.people.director_badge': 'Umuyobozi',
    'role.apply.people.total': 'Imigabane yanditswe: {total}% kuri 100%',
    'role.apply.people.total_over': 'Imigabane irenze 100%. Gabanya umugabane.',
    'role.apply.people.full':
        'Imigabane igeze kuri 100%, nta wundi ushobora kongerwaho.',
    'role.apply.people.share_range':
        'Andika umugabane uri hagati ya 25 na 100.',
    'admin.role_applications.kyc_first':
        'Banza wemeze KYC y’usaba (ku rupapuro rw’Abakoresha). Hanyuma wemeze iyi dosiye.',
    'admin.role_applications.declared_yes': 'byemejwe',
    'admin.role_applications.declared_no': 'ntibyemejwe',
    'kyc.rail.steps': 'Intambwe',
    'kyc.rail.step_of': 'Intambwe ya {current} kuri {total}',
    'kyc.rail.privacy_title': 'Inyandiko zawe zigumana ibanga',
    'kyc.rail.privacy_body':
        'Inyandiko wohereje zibikwa mu ibanga, kandi ni Ishami rishinzwe kubahiriza amategeko rya Rozine gusa rishobora kuzifungura.',
    'kyc.rail.next_title': 'Ibikurikiraho',
    'kyc.rail.next_body':
        'Ishami rishinzwe kubahiriza amategeko risuzuma ibyo wohereje. Niba hari icyo gukosora, ryerekana neza icyo ari cyo, ugakosora icyo gusa.',
    'admin.role_applications.resent_title':
        'Yongeye koherezwa nyuma yo gusaba impinduka',
    'admin.role_applications.resent_body': 'Wabisabye ku wa {date}:',
    'admin.role_applications.item_changed': 'Byahinduwe',
    'admin.role_applications.item_unchanged': 'Ntibyahinduwe',
    'admin.role_applications.business.confirm_title':
        'Kwemeza no kwinjiza {name}?',
    'admin.role_applications.business.confirm_body':
        'Ibi bishyiraho ikigo {name} akaba ari we ugihagarariye; ruba uruhare rwe rwonyine, rusimbura urw’Umushoramari niba arufite. Andika impamvu mu nyandiko.',
    'admin.role_applications.auditor.confirm_title':
        'Kwemeza {name} nk’Umugenzuzi?',
    'admin.role_applications.auditor.confirm_body':
        'Ibi byemeza {name} nk’Umugenzuzi; ruba uruhare rwe rwonyine, rusimbura urw’Umushoramari niba arufite. Andika impamvu mu nyandiko.',
    'admin.role_applications.confirm_unchanged':
        'Ibintu {count} wasabye guhindura ntibyahinduwe.',
    'admin.role_applications.confirm_unchanged_one':
        'Ikintu 1 wasabye guhindura nticyahinduwe.',
    'admin.role_applications.confirm_note':
        'Andika inyandiko hejuru kugira ngo wemeze.',
    'admin.role_applications.company': 'Ikigo',
    'admin.role_applications.rep_name': 'Uhagarariye',
    'admin.role_applications.rep_title': 'Inshingano mu kigo',
    'admin.role_applications.rep_phone': 'Telefoni y’uhagarariye',
    'admin.role_applications.pep_title':
        'Hari umuntu ufite aho ahuriye na politiki wavuzwe',
    'admin.role_applications.pep_body':
        'Banza ugenzure byimbitse mbere yo kwemeza: genzura inkomoko y’amafaranga n’umutungo, wandike ibyo wagenzuye mu nyandiko.',
    'admin.role_applications.pep_confirm': 'Nagenzuye byimbitse uyu muntu.',
    'admin.role_applications.saves_one': ', hanyuma usaba abika inshuro 1',
    'admin.role_applications.saves': ', hanyuma usaba abika inshuro {count}',
    'role.apply.review.unchanged_title': 'Ibi ntabwo urabihindura',
    'role.apply.review.unchanged_body':
        'Abashinzwe kubahiriza amategeko bagusabye kubihindura. Ohereza bundi bushya gusa niba ari byo.',
    'role.apply.document.resolution_needed':
        "Irakenewe: ntabwo uri ku rutonde rw'abayobozi.",
    'admin.kyc.checks.title': 'Igenzura ryikora',
    'admin.kyc.check.id_birth_year':
        'Umwaka w’amavuko uri mu nomero y’indangamuntu uhura n’itariki y’amavuko',
    'admin.kyc.check.passport_format':
        'Nomero ya pasiporo ifite inyuguti cyangwa imibare 6 kugeza kuri 12',
    'admin.kyc.check.passed': 'Byemejwe',
    'admin.kyc.check.flagged': 'Bigenzure',
    'admin.kyc.fact.age': 'Imyaka',
    'admin.kyc.fact.age_value': 'Imyaka {age}',
    'admin.kyc.decide_in_users':
        'KYC yemezwa cyangwa yangwa ku rupapuro rw’Abakoresha.',
    'admin.kyc.open_in_users': 'Fungura mu Bakoresha',
    'admin.role_applications.business.title': 'Dosiye z’ubucuruzi (KYB)',
    'admin.role_applications.business.caption':
        'Abashoramari basaba guhindukira abahagarariye ubucuruzi cyangwa gushora mu izina ry’ikigo. Suzuma ikigo, abantu bacyo n’inyandiko, hanyuma ufate icyemezo hano.',
    'admin.role_applications.business.kicker': 'Dosiye y’ubucuruzi',
    'admin.role_applications.business.approve': 'Emeza kandi winjize',
    'admin.role_applications.auditor.title': 'Dosiye z’abagenzuzi',
    'admin.role_applications.auditor.caption':
        'Abashoramari basaba guhindukira abagenzuzi. Genzura icyemezo cya ICPAR mu gitabo, hanyuma ufate icyemezo hano.',
    'admin.role_applications.auditor.kicker': 'Dosiye y’umugenzuzi',
    'admin.role_applications.auditor.approve': 'Emeza kandi wemerere',
    'admin.role_applications.institution.confirm_title':
        'Wemerera {person} gushora mu izina rya {name}?',
    'admin.role_applications.institution.confirm_body':
        '{name} akomeza kuba Umushoramari kandi guhera ubu ashora mu izina ry’ikigo, akurikije ibyo cyiyemeje buri kwezi. Andika ibyo wagenzuye.',
    'admin.role_applications.institution.title':
        'Ubusabe bw’abashoramari b’ibigo',
    'admin.role_applications.institution.caption':
        'Abashoramari basaba gushora mu izina ry’ikigo.',
    'admin.role_applications.institution.kicker':
        'Ubusabe bw’umushoramari w’ikigo',
    'admin.role_applications.institution.approve': 'Emeza ikigo',
    'admin.role_applications.institution.badge': 'Umushoramari w’ikigo',
    'admin.role_applications.institution.name_differs':
        'Byanditse bitandukanye n’izina ryanditswe, {name}.',
    'admin.role_applications.institution.declared':
        'Ikoresha Auto-Deploy ku mategeko yacyo',
    'admin.role_applications.institution.not_declared': 'Ntibyemejwe',
    'admin.role_applications.tabs': 'Aho dosiye zigeze',
    'admin.role_applications.tab.submitted': 'Zitegereje',
    'admin.role_applications.tab.changes_requested': 'Zasubijwe',
    'admin.role_applications.tab.approved': 'Zemejwe',
    'admin.role_applications.tab.rejected': 'Zanze',
    'admin.role_applications.empty.submitted':
        'Nta dosiye itegereje gusuzumwa.',
    'admin.role_applications.empty.changes_requested': 'Nta dosiye yasubijwe.',
    'admin.role_applications.empty.approved': 'Nta dosiye iremezwa.',
    'admin.role_applications.empty.rejected': 'Nta dosiye yanzwe.',
    'admin.role_applications.kyc_approved': 'KYC yemejwe',
    'admin.role_applications.kyc_pending': 'KYC itegereje',
    'admin.role_applications.review': 'Suzuma',
    'admin.role_applications.sent_on': 'Yoherejwe {date}',
    'admin.role_applications.drawer_label': 'Dosiye ya {name}',
    'admin.role_applications.status.draft': 'Igitabo',
    'admin.role_applications.status.submitted': 'Itegereje gusuzumwa',
    'admin.role_applications.status.changes_requested':
        'Yasubijwe ngo ikosorwe',
    'admin.role_applications.status.approved': 'Yemejwe',
    'admin.role_applications.status.rejected': 'Yanzwe',
    'admin.role_applications.identity': 'KYC y’usaba',
    'admin.role_applications.kyc.none': 'Ntiyatangiye',
    'admin.role_applications.kyc.draft': 'Yatangiye, ntiyoherejwe',
    'admin.role_applications.kyc.submitted': 'Yoherejwe, itegereje kwemezwa',
    'admin.role_applications.kyc.approved': 'Yemejwe',
    'admin.role_applications.kyc.rejected': 'Yasubijwe',
    'admin.role_applications.open_kyc': 'Fungura muri Abakoresha →',
    'admin.role_applications.two_factor_on':
        'Kwemeza mu byiciro bibiri birakora.',
    'admin.role_applications.two_factor_off':
        'Kwemeza mu byiciro bibiri ntibikora.',
    'admin.role_applications.representative':
        '{name} asaba nka {title} ({phone}).',
    'admin.role_applications.before_approval': 'Mbere yo kwemeza',
    'admin.role_applications.incomplete':
        'Ibibura cyangwa bitari byo: {fields}',
    'admin.role_applications.decision': 'Icyemezo',
    'admin.role_applications.note': 'Ubutumwa ku usaba',
    'admin.role_applications.note_hint':
        'Kwanga bisaba ubusobanuro. Kugira ngo usubize, hitamo ibyo guhindura; ubusobanuro si ngombwa. Kwemeza bituma uru ruba uruhare rwonyine rw’usaba, rusimbura urw’Umushoramari niba arufite.',
    'admin.role_applications.note_hint_institution':
        'Kwanga bisaba ubusobanuro. Kugira ngo usubize, hitamo ibyo guhindura; ubusobanuro si ngombwa. Kwemeza bituma usaba agumana uruhare rw’Umushoramari, ashorera ikigo.',
    'admin.role_applications.reject': 'Anga',
    'admin.role_applications.more': 'Saba ibindi',
    'admin.revision.legend': 'Ni iki usaba agomba guhindura?',
    'admin.revision.group.details': 'Amakuru bwite n’amafoto',
    'admin.revision.group.company': 'Ikigo',
    'admin.revision.group.people': 'Abantu',
    'admin.revision.group.licence': 'Uruhushya rwa ICPAR',
    'admin.revision.group.coverage': 'Aho akorera',
    'admin.revision.group.institution': 'Ibyo wiyemeje na konti',
    'admin.revision.group.documents': 'Inyandiko',
    'admin.revision.note_label': 'Icyo gukosora kuri {item}',
    'admin.revision.note_placeholder': 'Icyo gukosora (si ngombwa)',
    'admin.revision.ask_title': 'Saba impinduka',
    'admin.revision.ask_body':
        'Hitamo buri kintu usaba agomba guhindura. Arabibona byagaragajwe ku ifishi ye, kandi abona imeyili n’ubutumwa muri porogaramu.',
    'admin.revision.send_one': 'Subiza ufite ikintu 1',
    'admin.revision.send_many': 'Subiza ufite ibintu {count}',
    'admin.role_applications.approving': 'Biremezwa…',
    'admin.role_applications.history': 'Amateka',
    'suite.app.business.switch':
        'Shakira ikigo cyawe igishoro. Ongeraho amakuru n’inyandiko by’ikigo (KYB) kugira ngo uhindukire Ubucuruzi.',
    'suite.app.auditor.switch':
        'Genzura ubucuruzi buri ku rubuga. Ongeraho uruhushya rwa ICPAR n’uturere ukoreramo kugira ngo uhindukire Umugenzuzi.',
    'suite.app.switch.one_role':
        'Konti igira uruhare rumwe gusa icyarimwe. Indi dosiye yawe iri kwa Compliance.',
    'suite.app.switch.held_business':
        'Konti igira uruhare rumwe icyarimwe, urwawe ni Ubucuruzi.',
    'suite.app.switch.held_institution':
        'Konti igira uruhare rumwe icyarimwe, iyawe ishora mu izina ry’ikigo.',
    'suite.institution.prompt':
        'Ushora mu izina ry’ikigega cy’izabukuru, ikigo cy’ishoramari, ikigo cy’ubwishingizi cyangwa ikindi kigo?',
    'suite.institution.apply': 'Saba kuba umushoramari w’ikigo →',
    'suite.institution.under_review':
        'Ubusabe bwawe bwo kuba umushoramari w’ikigo burimo gusuzumwa n’ishami rishinzwe kubahiriza amategeko.',
    'suite.app.switch.held_auditor':
        'Konti igira uruhare rumwe icyarimwe, urwawe ni Umugenzuzi.',
    'suite.app.switch.under_review_summary':
        'Dosiye yawe iri ku itsinda rya Compliance. Tuzakubwira nimara gusuzumwa.',
    'suite.app.switch.asked_summary':
        'Compliance yasabye impinduka nkeya. Fungura dosiye yawe urebe ibyo gukosora.',
    'suite.app.switch.start': 'Hindukira uru ruhare →',
    'suite.app.switch.continue': 'Komeza dosiye yawe →',
    'suite.app.switch.fix': 'Kosora wongere wohereze →',
    'suite.app.switch.under_review': 'Birasuzumwa',
    'role.choice.title': 'Hitamo uruhare rwawe',
    'role.choice.kicker': 'Uruhare rwawe',
    'role.choice.subtitle':
        'Buri wese atangira ari Umushoramari. Ushobora guhindukira urundi ruhare rumwe. Konti igira uruhare rumwe gusa icyarimwe.',
    'role.choice.current': 'Ubu',
    'role.choice.investor_approved': 'Isuzuma ry’umwirondoro wawe ryemejwe.',
    'role.choice.investor_pending':
        'Isuzuma ry’umwirondoro wawe ryoherejwe kandi riri gusuzumwa.',
    'role.choice.business.title': 'Uhagarariye ubucuruzi',
    'role.choice.business.body':
        'Shakira igishoro ikigo uhagarariye. Wongeraho kwiyandikisha kw’ikigo, abantu bacyo n’inyandiko (KYB).',
    'role.choice.business.start': 'Saba nk’ubucuruzi',
    'role.choice.auditor.title': 'Umugenzuzi',
    'role.choice.auditor.body':
        'Genzura buri kwezi ubucuruzi buri ku rubuga. Wongeraho icyemezo cya ICPAR n’uturere ukoreramo.',
    'role.choice.auditor.start': 'Saba nk’umugenzuzi',
    'role.choice.kyc_note':
        'Ushobora kohereza dosiye yawe ubu. Compliance iyemeza isuzuma ry’umwirondoro wawe rimaze kwemezwa.',
    'role.choice.kyc_link': 'Reba isuzuma ry’umwirondoro wawe',
    'role.apply.kicker_business': 'Dosiye y’ubucuruzi',
    'role.apply.kicker_auditor': 'Dosiye y’umugenzuzi',
    'role.apply.progress': 'Aho dosiye igeze',
    'role.apply.step.company.title': 'Ikigo cyawe',
    'role.apply.step.company.subtitle':
        'Nk’uko cyanditswe muri RDB. Tugenzura aya makuru mu gitabo cya RDB.',
    'role.apply.step.people.title': 'Abantu',
    'role.apply.step.people.subtitle':
        'Wowe, abayobozi n’umuntu wese ufite 25% cyangwa arenga.',
    'role.apply.step.documents.title': 'Inyandiko',
    'role.apply.step.documents.subtitle':
        'Kopi zisomeka z’inyandiko z’ikigo n’indangamuntu ya buri muntu.',
    'role.apply.step.licence.title': 'Uruhushya rwa ICPAR',
    'role.apply.step.licence.subtitle':
        'Ubunyamuryango bwawe muri ICPAR n’icyemezo cyo gukora kigezweho.',
    'role.apply.step.coverage.title': 'Uturere n’inyungu zivuguruzanya',
    'role.apply.step.coverage.subtitle':
        'Aho ushobora kugenzura, n’ubwigenge bwawe.',
    'role.apply.step.review.title': 'Genzura wohereze',
    'role.apply.step.review.subtitle':
        'Genzura ibisubizo byawe, hanyuma ubyoherereze itsinda rya Compliance.',
    'role.apply.company.rdb_code': 'Kode y’ikigo muri RDB',
    'role.apply.company.rdb_code_hint': 'Imibare 9, iri ku cyemezo cya RDB',
    'role.apply.company.legal_name': 'Izina ryanditswe',
    'role.apply.company.tin': 'TIN',
    'role.apply.company.tin_hint': 'Imibare 9, ya RRA',
    'role.apply.company.company_type': 'Ubwoko bw’ikigo',
    'role.apply.company_type.private_limited': 'Ikigo cyigenga',
    'role.apply.company_type.public_limited': 'Ikigo rusange',
    'role.apply.company_type.cooperative': 'Koperative',
    'role.apply.company_type.partnership': 'Ubufatanye',
    'role.apply.company_type.other': 'Ikindi',
    'role.apply.company.incorporated': 'Itariki cyandikiweho',
    'role.apply.company.district': 'Akarere',
    'role.apply.company.sector': 'Urwego',
    'role.apply.company.address': 'Aderesi yanditswe',
    'role.apply.company.phone': 'Telefoni y’ikigo',
    'role.apply.people.your_title': 'Umwanya wawe mu kigo',
    'role.apply.people.your_phone': 'Telefoni yawe',
    'role.apply.people.authorised':
        'Mfite uburenganzira bwo guhagararira iki kigo kuri Rozine.',
    'role.apply.people.directors': 'Abayobozi',
    'role.apply.people.no_major_owner':
        'Nta muntu ufite cyangwa ugenzura 25% cyangwa irenga by’iki kigo (urugero ikigega cy’izabukuru, ikigo cy’ubwishingizi cyangwa banki iri ku isoko ry’imari). Abayobozi bacyo ni bo bakigenzura.',
    'role.apply.people.owners': 'Ba nyir’imigabane ya 25% cyangwa irenga',
    'role.apply.people.full_name': 'Amazina yose',
    'role.apply.people.national_id': 'Indangamuntu',
    'role.apply.people.passport': 'Pasiporo',
    'role.apply.people.id_number': 'Nimero y’indangamuntu',
    'role.apply.people.nationality': 'Ubwenegihugu',
    'role.apply.people.share': 'Imigabane (%)',
    'role.apply.people.pep':
        'Afite cyangwa yigeze kugira umwanya ukomeye wa leta (PEP)',
    'role.apply.people.remove': 'Kuraho',
    'role.apply.people.add_director': '+ Ongeraho umuyobozi',
    'role.apply.people.add_owner': '+ Ongeraho nyir’imigabane',
    'role.apply.document.rdb_certificate':
        'Icyemezo cyo kwiyandikisha muri RDB',
    'role.apply.document.tin_certificate': 'Icyemezo cya TIN (RRA)',
    'role.apply.document.articles': 'Amategeko shingiro',
    'role.apply.document.shareholder_register': 'Igitabo cy’abanyamigabane',
    'role.apply.document.board_resolution':
        'Icyemezo cy’inama y’ubuyobozi kigushyiraho',
    'role.apply.document.practising_certificate':
        'Icyemezo cyo gukora cya ICPAR',
    'role.apply.document.person_id': 'Indangamuntu ya {name}',
    'role.apply.document.optional':
        'Si ngombwa. Irakenewe niba utari umuyobozi.',
    'role.apply.document.staff_only':
        'Itsinda rya Compliance ni ryo ryonyine rizireba.',
    'role.apply.document.formats':
        'PDF, JPG cyangwa PNG, kugeza kuri MB 10 buri imwe.',
    'role.apply.document.replace': 'Simbuza',
    'role.apply.document.tap': 'Kanda wohereze',
    'role.apply.document.view': 'Reba',
    'role.apply.licence.membership': 'Nimero y’ubunyamuryango muri ICPAR',
    'role.apply.licence.certificate': 'Nimero y’icyemezo cyo gukora',
    'role.apply.licence.valid_until': 'Kizarangira ku wa',
    'role.apply.licence.firm': 'Ikigo cy’ubugenzuzi (si ngombwa)',
    'role.apply.coverage.districts': 'Uturere ushobora gukoreramo',
    'role.apply.coverage.conflicts': 'Ubwigenge',
    'role.apply.coverage.no_conflicts':
        'Nta nyungu y’amafaranga cyangwa y’umuryango mfite mu bucuruzi buri kuri Rozine.',
    'role.apply.coverage.will_declare':
        'Nzatangaza inyungu zivuguruzanya zose mbere yo kwemera igenzura.',
    'role.apply.coverage.ethics':
        'Nkurikiza amategeko ngengamyitwarire ya ICPAR.',
    'role.apply.review.kyc_pending_title':
        'Isuzuma ry’umwirondoro wawe riracyakorwa',
    'role.apply.review.kyc_pending_body':
        'Ushobora kohereza ubu. Compliance izabyemeza umwirondoro wawe umaze kwemezwa.',
    'role.apply.review.uploaded': 'Byoherejwe',
    'role.apply.review.declare_business':
        'Ndemeza ko aya makuru ari ukuri kandi yuzuye, kandi ko nemerewe guhagararira iki kigo.',
    'role.apply.review.declare_auditor':
        'Ndemeza ko aya makuru ari ukuri kandi ko uruhushya rwanjye rukiri gukoreshwa.',
    'role.apply.blockers.title':
        'Mbere y’uko Compliance ihindura uruhare rwawe',
    'role.apply.blocker.INVESTOR_WALLET_BALANCE':
        'Kura amafaranga ari mu gikapu cyawe cy’Umushoramari.',
    'role.apply.blocker.INVESTOR_MONEY_MOVING':
        'Tegereza ko kubitsa no kubikuza birangira.',
    'role.apply.blocker.INVESTOR_COMMITMENTS':
        'Ishoramari ryawe rifunguye rigomba kubanza gusozwa.',
    'role.apply.blocker.INVESTOR_HOLDINGS':
        'Uracyafite ishoramari. Rigomba kubanza kwishyurwa cyangwa kugurishwa.',
    'role.apply.blocker.INVESTOR_MARKET_ORDERS':
        'Hagarika amabwiriza y’isoko afunguye.',
    'role.apply.two_factor.title': 'Fungura kwemeza mu byiciro bibiri',
    'role.apply.two_factor.body':
        'Abagenzuzi bagomba kurinda konti zabo bakoresheje kwemeza mu byiciro bibiri mbere yo kohereza dosiye.',
    'role.apply.two_factor.action': 'Fungura igenamiterere ry’umutekano',
    'role.apply.asked_for_more': 'Compliance yasabye impinduka',
    'role.apply.flag.change': 'Compliance irabasaba guhindura iki.',
    'role.apply.flag.note': 'Compliance: {note}',
    'role.apply.flag.list_title': 'Hindura ibi, hanyuma wongere wohereze:',
    'role.apply.flag.still_editable':
        'Ushobora no guhindura ikindi gisubizo mbere yo kongera kohereza.',
    'role.apply.rejected': 'Dosiye yawe iheruka ntiyemejwe',
    'role.apply.send': 'Ohereza kwa Compliance',
    'role.apply.sending': 'Birimo koherezwa…',
    'role.apply.continue': 'Bika ukomeze',
    'role.apply.saving': 'Birimo kubikwa…',
    'role.apply.waiting_uploads': 'Dutegereje ko kohereza birangira…',
    'role.apply.choose': 'Hitamo…',
    'role.apply.edit': 'Hindura',
    'role.apply.back_home': 'Subira ahabanza',
    'role.apply.review_state.title': 'Dosiye yoherejwe',
    'role.apply.review_state.business':
        'Itsinda rya Compliance riri kugenzura ikigo cyawe. Ukomeza kuba Umushoramari kugeza cyemejwe.',
    'role.apply.review_state.auditor':
        'Itsinda rya Compliance riri kugenzura uruhushya rwawe. Ukomeza kuba Umushoramari kugeza rwemejwe.',
    'role.choice.institution.title': 'Umushoramari w’ikigo',
    'role.choice.institution.body':
        'Shora mu izina ry’ikigega cy’ubwiteganyirize, ikigega cy’ishoramari, banki cyangwa ikindi kigo. Wongeraho iyandikwa ryacyo, abayobozi, konti ya banki n’amafaranga uzashora buri kwezi angana nibura na RWF 30M.',
    'role.choice.institution.start': 'Saba mu izina ry’ikigo',
    'role.apply.kicker_institution': 'Dosiye y’umushoramari w’ikigo',
    'role.apply.step.institution.title': 'Ibyo wiyemeje na konti',
    'role.apply.step.institution.subtitle':
        'Ayo ikigo kizashora buri kwezi, na konti ya banki iri mu izina ryacyo.',
    'role.apply.institution.type': 'Ubwoko bw’ikigo',
    'role.apply.institution.type.pension_fund': 'Ikigega cy’ubwiteganyirize',
    'role.apply.institution.type.venture_capital': 'Ikigega cy’ishoramari (VC)',
    'role.apply.institution.type.asset_manager': 'Ucunga umutungo',
    'role.apply.institution.type.insurer': 'Ikigo cy’ubwishingizi',
    'role.apply.institution.type.bank': 'Banki',
    'role.apply.institution.type.corporate_treasury':
        'Imari y’ikigo cy’ubucuruzi',
    'role.apply.institution.type.other': 'Ikindi',
    'role.apply.institution.monthly_commitment':
        'Ayo muzashora buri kwezi (RWF)',
    'role.apply.institution.monthly_commitment_hint':
        'Nibura RWF {amount} buri kwezi',
    'role.apply.institution.month': 'ukwezi',
    'role.apply.institution.account': 'Konti ya banki y’ikigo',
    'role.apply.institution.bank_name': 'Banki',
    'role.apply.institution.account_number': 'Nimero ya konti',
    'role.apply.institution.account_name': 'Izina rya konti',
    'role.apply.institution.account_name_hint':
        'Rigomba kuba izina ryanditswe: {name}',
    'role.apply.institution.declarations': 'Uko ikigo gishora',
    'role.apply.institution.automates':
        'Ikigo kizashora RWF {amount} buri kwezi binyuze kuri Auto-Deploy, kandi kizajya cyongera amafaranga kuri konti buri kwezi.',
    'role.apply.institution.own_rules':
        'Ikigo gishyiraho amategeko yacyo n’imbibi z’ishoramari. Rozine ntigira ubucuruzi isaba gushoramo.',
    'role.apply.document.authorisation_letter':
        'Ibaruwa cyangwa icyemezo cy’inama y’ubuyobozi bikwemerera guhagararira ikigo',
    'role.apply.document.bank_letter':
        'Ibaruwa ya banki yemeza ko konti iri mu izina ry’ikigo',
    'role.apply.review.declare_institution':
        'Nemeza ko aya makuru ari ukuri kandi yuzuye, kandi ko nemerewe guhagararira iki kigo.',
    'role.apply.review_state.institution':
        'Itsinda ryacu rishinzwe kubahiriza amategeko riri kugenzura ikigo. Ukomeza kuba Umushoramari, kandi uzashora mu izina ryacyo nikimara kwemezwa.',
    'role.apply.review_state.sent': 'Dosiye yoherejwe',
    'role.apply.review_state.kyc': 'Isuzuma ry’umwirondoro ryemejwe',
    'role.apply.review_state.compliance': 'Icyemezo cya Compliance',
    'suite.request_access.business.title': 'Saba uburenganzira bwa Sosiyete',
    'suite.request_access.business.body':
        'Tubwire sosiyete ushaka gushakira igishoro. Abakozi ba Rozine bagenzura sosiyete nawe nk’uyihagarariye mbere yo gufungura uburenganzira bwa Sosiyete.',
    'suite.request_access.business.organization': 'Izina rya sosiyete',
    'suite.request_access.business.reference':
        'Kode ya RDB ya sosiyete (si ngombwa)',
    'suite.request_access.auditor.title': 'Saba uburenganzira bw’Umugenzuzi',
    'suite.request_access.auditor.body':
        'Abafatanyabikorwa b’igenzura ni abacungamari bafite uruhushya. Abakozi ba Rozine bagenzura uruhushya rwawe rwa ICPAR mbere yo gufungura uburenganzira bw’Umugenzuzi. Konti y’Umugenzuzi ntishobora no gushora cyangwa gushaka igishoro.',
    'suite.request_access.auditor.organization':
        'Ikigo cy’igenzura (si ngombwa)',
    'suite.request_access.auditor.reference': 'Nimero y’uruhushya rwa ICPAR',
    'suite.request_access.phone': 'Nimero ya telefoni (si ngombwa)',
    'suite.request_access.note': 'Icyo abakozi bakwiye kumenya (si ngombwa)',
    'suite.request_access.submit': 'Ohereza ubusabe',
    'suite.request_access.sending': 'Birimo koherezwa…',
    'suite.request_access.cancel': 'Hagarika',
    'suite.app.investor.add':
        "Ongeraho uburenganzira bw'Umushoramari ku mwirondoro wawe wemejwe. Nta kongera kugenzura umwirondoro.",
    'suite.add_investor.title': "Ongeraho uburenganzira bw'Umushoramari",
    'suite.add_investor.body':
        "Umwirondoro wawe wamaze kwemezwa kuri konti yawe y'Ubucuruzi, ntuzongera kuwusabwa. Soma kandi wemere amabwiriza y'Umushoramari kugira ngo utangire gushora.",
    'suite.add_investor.accept':
        "Gukomeza bisobanura ko wemera aya mabwiriza y'Umushoramari.",
    'suite.add_investor.confirm': "Ongeraho uburenganzira bw'Umushoramari",
    'suite.add_investor.cancel': 'Hagarika',
    'suite.add_investor.network_error':
        "Ntitwashoboye kongeraho uburenganzira bw'Umushoramari. Reba interineti yawe wongere ugerageze.",
    'suite.add_investor.terms_changed':
        "Amabwiriza y'Umushoramari yarahindutse. Vugurura uburenganzira bwawe wongere uyasome.",
    'suite.add_investor.unavailable':
        "Uburenganzira bw'Umushoramari ntibushobora kongerwa kuri iyi konti hano. Vugurura uburenganzira bwawe, cyangwa uvugane na Rozine.",
    'suite.app.investor.preview':
        'Reba amahirwe afunguye ubu. Uzashobora gushora umwirondoro wawe umaze kwemezwa.',
    'suite.app.investor.title': 'Umushoramari',
    'suite.app.investor.description':
        'Menya ubucuruzi bwagenzuwe, shora imari, ukurikirane inyungu.',
    'suite.app.business.title': 'Ubucuruzi',
    'suite.app.business.description':
        'Shaka igishoro, uhe abashoramari raporo buri kwezi.',
    'suite.app.auditor.title': 'Umugenzuzi',
    'suite.app.auditor.description':
        'Genzura aho ubucuruzi bukorera, genzura raporo, ubone inyungu.',
    'suite.blocker.action.verify_email': 'Emeza imeyili yawe →',
    'suite.blocker.action.verify_identity': 'Emeza umwirondoro wawe →',
    'suite.blocker.action.contact': "Vugana n'ubufasha bwa Rozine →",
    'suite.blocker.EMAIL_VERIFICATION_REQUIRED.title':
        'Banza wemeze imeyili yawe',
    'suite.blocker.EMAIL_VERIFICATION_REQUIRED.body':
        'Kanda ku murongo twakoherereje, hanyuma porogaramu zawe zigaragare hano.',
    'suite.blocker.IDENTITY_NOT_LINKED.title':
        'Umwirondoro wawe ntabwo urategurwa',
    'suite.blocker.IDENTITY_NOT_LINKED.body':
        "Konti yawe ntirahuzwa n'umwirondoro wagenzuwe, bityo nta porogaramu irafunguka.",
    'suite.blocker.IDENTITY_VERIFICATION_PENDING.body':
        "Igenzura ry'umwirondoro wawe riri mu itsinda ryacu rishinzwe kubahiriza amategeko. Uzashobora gushora imari nirimara kwemezwa.",
    'suite.blocker.IDENTITY_VERIFICATION_REQUIRED.title':
        'Witeguye gushora imari?',
    'suite.blocker.PARTY_AUTHORITY_REQUIRED.title':
        'Hakenewe ububasha bwo gusinya',
    'suite.blocker.PARTY_AUTHORITY_REQUIRED.body':
        "Iyi konti y'ikigo ikeneye umusinyi wagenzuwe mbere y'uko porogaramu ifunguka.",
    'suite.blocker.ROLE_MEMBERSHIP_INVALID.title':
        'Konti yawe ikeneye kwitabwaho',
    'suite.blocker.ROLE_MEMBERSHIP_INVALID.body':
        'Kimwe mu byo wiyandikishijemo nticyasomwe. Ubufasha bushobora kubikosora.',
    'suite.blocker.ROLE_MEMBERSHIP_CONFLICT.title':
        'Izi porogaramu ntizishobora guhurizwa hamwe',
    'suite.blocker.ROLE_MEMBERSHIP_CONFLICT.body':
        'Umufatanyabikorwa mu igenzura ntashobora no gushora cyangwa gushaka igishoro kuri Rozine. Ubufasha buzagufasha guhitamo.',

    'business.auth.wordmark': 'rozine',
    'business.auth.for_business': 'Ku bucuruzi',
    'business.auth.rdb_verified': 'Byemejwe na RDB',
    'business.auth.secure': 'Bifite umutekano',
    'business.auth.please_wait': 'Tegereza gato…',
    'business.auth.login.head_title': "Kwinjira k'ubucuruzi",
    'business.auth.login.title': 'Murakaza neza nanone',
    'business.auth.login.subtitle':
        "Injira mu kibaho cyawe cy'utanga impapuro.",
    'business.auth.login.email_label': "Imeyili y'akazi",
    'business.auth.login.email_placeholder': 'wowe@ikigo.rw',
    'business.auth.login.password_label': 'Ijambobanga',
    'business.auth.login.password_placeholder': '••••••••',
    'business.auth.login.submit': 'Injira',
    'business.auth.login.switch_prompt': 'Uri mushya kuri Rozine?',
    'business.auth.login.switch_action': 'Andikisha ubucuruzi',
    'business.auth.register.head_title': 'Andikisha ubucuruzi bwawe',
    'business.auth.register.title': 'Andikisha ubucuruzi bwawe',
    'business.auth.register.subtitle':
        'Emeza ikigo cyawe binyuze ku Rwanda Development Board.',
    'business.auth.register.code_label': "Kode y'ikigo ya RDB",
    'business.auth.register.code_placeholder': '102938475',
    'business.auth.register.rdb_note':
        'Twemeza ikigo cyawe mu buryo butaziguye kuri Rwanda Development Board — nta kwinjira kwawe bwite bisaba.',
    'business.auth.register.matched': '✓ Ikigo cyabonetse muri RDB',
    'business.auth.register.name_label': "Izina ry'ubucuruzi ryanditswe",
    'business.auth.register.name_placeholder': 'urugero: Karongi Freight Ltd',
    'business.auth.register.code_sent':
        "Andika kode y'imibare 6 yoherejwe kuri telefone na imeyili byanditswe kuri ubu bucuruzi muri RDB.",
    'business.auth.register.otp_label': 'Kode ikoreshwa rimwe',
    'business.auth.register.otp_placeholder': "Kode y'imibare 6",
    'business.auth.register.resend': 'Ohereza kode nanone',
    'business.auth.register.verify_company': "Emeza kode y'ikigo",
    'business.auth.register.verifying_company': 'Birimo kwemezwa na RDB…',
    'business.auth.register.verify_code': 'Emeza ukomeze',
    'business.auth.register.verifying_code': 'Kode irimo kwemezwa…',
    'business.auth.register.switch_prompt': 'Wamaze kwiyandikisha?',
    'business.auth.register.switch_action': 'Injira',

    'common.currency.rwf': 'RWF',
    'app.nav.label': 'Kugenda muri porogaramu',
    'app.nav.launcher': 'Aho porogaramu ziri',
    'app.nav.off': 'Byahagaritswe',
    'app.read_failure.server':
        'Rozine ntiyashoboye gufungura iyi paji ubu. Ibyo wamaze kohereza ntibyagizweho ingaruka.',
    'app.read_failure.network':
        'Ntibyashobotse kugera kuri Rozine. Reba umurandasi wawe, hanyuma wongere ugerageze.',
    'app.read_failure.retry': 'Ongera ugerageze',
    'app.connectivity.offline':
        'Nta murandasi ufite. Ibyo ubona bishobora kuba bitagezweho, kandi nta kintu gishobora koherezwa kugeza ongeye kubona umurandasi.',
    'business.nav.home': 'Ahabanza',
    'business.nav.reports': 'Raporo',
    'business.nav.readiness': 'Kwitegura',
    'business.nav.market': 'Isoko',
    'business.nav.profile': 'Umwirondoro',
    'business.readiness.title': 'Kwitegura',
    'business.readiness.subtitle':
        'Uko ubucuruzi bwawe butera imbere bugana ku isoko ry’imari n’imigabane, bijyanye n’ingano yabwo. Ni wowe wenyine ubona uru rupapuro.',
    'business.readiness.stage.0': 'Munsi y’Umusingi',
    'business.readiness.stage.1': 'Icyiciro cya 1 · Umusingi',
    'business.readiness.stage.2': 'Icyiciro cya 2 · Gukura',
    'business.readiness.stage.3': 'Icyiciro cya 3 · Kwaguka',
    'business.readiness.stage.4': 'Icyiciro cya 4 · Isoko',
    'business.readiness.stage_pending': 'Icyiciro ntikiragenwa',
    'business.readiness.status.building': 'Biracyubakwa',
    'business.readiness.status.ready': 'Biteguye',
    'business.readiness.vmr': 'Amafaranga yinjira buri kwezi yemejwe',
    'business.readiness.vmr_basis':
        'Impuzandengo ya raporo zawe 3 za buri kwezi ziheruka gutangazwa.',
    'business.readiness.reports_needed': {
        one: 'Icyiciro cyawe kigenwa raporo 3 za buri kwezi zimaze gutangazwa. Hasigaye {count}.',
        other: 'Icyiciro cyawe kigenwa raporo 3 za buri kwezi zimaze gutangazwa. Hasigaye {count}.',
    },
    'business.readiness.pending.up': {
        one: 'Igipimo {count} kimaze kugaragaza {stage}. Icyiciro kizamuka nyuma y’ibipimo {needed} bikurikiranye, kandi amezi 2 muri 3 aheruka nayo ari kuri urwo rwego.',
        other: 'Ibipimo byawe {count} biheruka bigaragaza {stage}. Icyiciro kizamuka nyuma y’ibipimo {needed} bikurikiranye, kandi amezi 2 muri 3 aheruka nayo ari kuri urwo rwego.',
    },
    'business.readiness.pending.down': {
        one: 'Igipimo {count} kimaze kugaragaza {stage}. Icyiciro kimanuka gusa nyuma y’ibipimo {needed} bikurikiranye, kandi amezi 2 muri 3 aheruka nayo ari kuri urwo rwego.',
        other: 'Ibipimo byawe {count} biheruka bigaragaza {stage}. Icyiciro kimanuka gusa nyuma y’ibipimo {needed} bikurikiranye, kandi amezi 2 muri 3 aheruka nayo ari kuri urwo rwego.',
    },
    'business.readiness.next':
        '{stage} gitangirira kuri {threshold} ku kwezi: hasigaye {gap}.',
    'business.readiness.next_reached':
        '{stage} gitangirira kuri {threshold} ku kwezi. Impuzandengo yawe irahageze: yigumane mu bipimo {needed} bikurikiranye.',
    'business.readiness.top': 'Uri mu cyiciro cyo hejuru.',
    'business.readiness.ready_rule':
        'Uba witeguye iyo buri gisabwa kigeze cyujujwe, ibimenyetso byawe bitatu bikaguma ku ntego muri raporo 3 zikurikiranye, kandi ugatsinda amasomo y’ibanze y’Ishuri y’icyiciro cyawe.',
    'business.readiness.guidance.title': 'Inama z’ukwezi',
    'business.readiness.guidance.rule':
        'Nyuma ya buri raporo itangajwe, buri kipimo kigereranywa n’intego y’icyiciro cyawe, hamwe n’igikorwa kimwe.',
    'business.readiness.guidance.empty':
        'Inama zawe zitangira ukwezi wohereje imibare yako kumaze kugenzurwa muri raporo yatangajwe.',
    'business.readiness.guidance.record_gap': 'Itandukaniro ry’inyandiko',
    'business.readiness.guidance.forecast_error': 'Ikosa ry’iteganyamibare',
    'business.readiness.guidance.on_target': 'Biri ku ntego',
    'business.readiness.guidance.off_target': 'Ntibiri ku ntego',
    'business.readiness.guidance.value': {
        one: '{value}% mu kwezi {count} gushize. Intego: {target}% cyangwa munsi.',
        other: '{value}% mu mezi {count} ashize. Intego: {target}% cyangwa munsi.',
    },
    'business.readiness.guidance.bias.over':
        'Ibyo wateganyije byarenze amafaranga yinjiye.',
    'business.readiness.guidance.bias.under':
        'Ibyo wateganyije byari munsi y’amafaranga yinjiye.',
    'business.readiness.guidance.record_gap.keep':
        'Komeza kwandika buri igurisha na buri yishyurwa mu bitabo byawe ku munsi bibereyeho.',
    'business.readiness.guidance.record_gap.fix':
        'Andika buri igurisha ry’amafaranga mu ntoki na buri yishyurwa mu bitabo byawe uwo munsi, kandi ubike buri nyemezabwishyu.',
    'business.readiness.guidance.forecast_error.keep':
        'Komeza guhera ku mpuzandengo yawe yagenzuwe n’ibyo wasabwe mu nyandiko.',
    'business.readiness.guidance.forecast_error.fix':
        'Teganya ukwezi gutaha uhereye ku mpuzandengo yawe yagenzuwe, wongereho gusa ibyo wasabwe mu nyandiko.',
    'business.academy.title': 'Ishuri',
    'business.academy.intro':
        'Amasomo magufi y’icyiciro cyawe. Buri somo ni amakarita, hanyuma ikizamini cy’ibibazo {questions}. Ibisubizo {pass} by’ukuri birahagije.',
    'business.academy.core_title': 'Amasomo y’ibanze ya {stage}',
    'business.academy.preview_title': 'Icyerekezo cya {stage}',
    'business.academy.preview_body':
        'Amakarita gusa. Ikizamini gifunguka ugeze kuri iki cyiciro.',
    'business.academy.cards': {
        one: 'Ikarita {count}',
        other: 'Amakarita {count}',
    },
    'business.academy.state.open': 'Ikizamini kirafunguye',
    'business.academy.state.passed': 'Watsinze',
    'business.academy.state.waiting': 'Wongera guhera ku wa {date}',
    'business.academy.state.preview': 'Icyerekezo',
    'business.academy.best': 'Amanota meza: {score} kuri {total}',
    'business.academy.syllabus':
        'Ishuri: amasomo y’ibanze {passed} kuri {total} yatsinzwe mu cyiciro cyawe.',
    'business.academy.open': 'Fungura Ishuri',
    'business.academy.back': 'Subira inyuma',
    'business.academy.flashcards': 'Amakarita',
    'business.academy.card_progress': 'Ikarita {current} kuri {total}',
    'business.academy.show_back': 'Reba igisubizo',
    'business.academy.previous': 'Ibanziriza',
    'business.academy.start_test': 'Tangira ikizamini',
    'business.academy.stars': {
        one: 'Inyenyeri {count}',
        other: 'Inyenyeri {count}',
    },
    'business.academy.progress': 'Aho ugeze',
    'business.academy.term': 'Ikarita',
    'business.academy.flip_hint': 'Kanda ku ikarita kugira ngo uyihindure.',
    'business.academy.still_learning': 'Ndacyiga',
    'business.academy.got_it': 'Ndabyumva',
    'business.academy.feedback.known': 'Ni byiza! +1 inyenyeri',
    'business.academy.feedback.learning':
        'Nta kibazo. Iyi karita izagaruka ku iherezo.',
    'business.academy.practice_round': {
        one: 'Subiramo: hasigaye ikarita {count}',
        other: 'Subiramo: hasigaye amakarita {count}',
    },
    'business.academy.skip_to_test': 'Jya ku kizamini',
    'business.academy.deck_done_title': 'Warangije amakarita!',
    'business.academy.deck_done_body':
        'Wari uzi amakarita {known} kuri {total} ubwa mbere.',
    'business.academy.deck_done_ready':
        'Witeguye ikizamini: ibibazo {count}, ibisubizo {pass} by’ukuri birahagije.',
    'business.academy.deck_done_revise':
        'Garuka kuri aya makarita igihe cyose ushaka gusubiramo.',
    'business.academy.restart_cards': 'Ongera usubiremo amakarita',
    'business.academy.back_to_academy': 'Subira ku Ishuri',
    'business.academy.back_to_cards': 'Subira ku makarita',
    'business.academy.go_to_question': 'Jya ku kibazo {current}',
    'business.academy.next_question': 'Ikibazo gikurikira',
    'business.academy.review_answers': 'Reba ibisubizo',
    'business.academy.review_title': 'Genzura ibisubizo byawe',
    'business.academy.unanswered': 'Ntikirasubizwa',
    'business.academy.change': 'Hindura',
    'business.academy.change_answer': 'Hindura igisubizo {current}',
    'business.academy.ready_to_send':
        'Byose byasubijwe. Ohereza igihe witeguye.',
    'business.academy.test_title': 'Ikizamini',
    'business.academy.test_intro':
        'Subiza ibibazo byose {count}. Ibisubizo {pass} by’ukuri birahagije.',
    'business.academy.question': 'Ikibazo {current} kuri {total}',
    'business.academy.left': {
        one: 'Hasigaye ikibazo {count} cyo gusubiza.',
        other: 'Hasigaye ibibazo {count} byo gusubiza.',
    },
    'business.academy.send': 'Ohereza ibisubizo',
    'business.academy.sending': 'Birimo koherezwa…',
    'business.academy.result.passed':
        'Watsinze n’amanota {score} kuri {total}.',
    'business.academy.result.waiting':
        'Ntiwatsinze: {score} kuri {total}. Ikizamini kizongera gufunguka ku wa {date} CAT gifite ibibazo bishya.',
    'business.academy.missed.title': {
        one: 'Wibeshye ku kibazo {count}. Gisubiremo mbere yo kongera kugerageza:',
        other: 'Wibeshye ku bibazo {count}. Bisubiremo mbere yo kongera kugerageza:',
    },
    'business.academy.missed.help':
        'Ibisubizo biri mu makarita ari hasi. Ikizamini gikurikira kizongera gutoranya ibibazo.',
    'business.academy.result.open':
        'Ntiwatsinze: {score} kuri {total}. Ikizamini gikurikira kiri hepfo.',
    'business.academy.note.passed':
        'Watsinze iri somo. Amakarita yaryo aguma hano kugira ngo usubiremo.',
    'business.academy.note.preview':
        'Iri somo ni iry’icyiciro gikurikira. Ikizamini cyaryo gifunguka ugeze kuri icyo cyiciro.',
    'business.readiness.milestones.title': 'Intambwe zigana ku isoko ry’imari',
    'business.readiness.milestones.rule':
        'Buri ntambwe igerwaho ubwayo iyo ibisabwa byose byujujwe. Ibyo Rozine itarabasha gupima bigaragazwa nk’ibitegereje.',
    'business.readiness.milestones.bond.title':
        'Inzira y’impapuro mpeshwamwenda',
    'business.readiness.milestones.bond.summary':
        'Uzuza ibisabwa byose, Rozine igutegurire dosiye yo kwitegura impapuro mpeshwamwenda.',
    'business.readiness.milestones.bond.reached':
        'Ibisabwa byose byujujwe. Rozine igutegurira dosiye yo kwitegura impapuro mpeshwamwenda.',
    'business.readiness.milestones.clinic.title':
        'Kohererezwa Investment Clinic ya RSE',
    'business.readiness.milestones.clinic.summary':
        'Uzuza ibisabwa byose, Rozine ishobora kukohereza muri Investment Clinic y’Isoko ry’Imari n’Imigabane ry’u Rwanda, ubyemeye. Kohereza bizatangira amasezerano ya Rozine na RSE amaze gusinywa.',
    'business.readiness.milestones.clinic.reached':
        'Ibisabwa byose byujujwe. Rozine izakohereza ubyemeye, amasezerano yayo na RSE amaze gusinywa.',
    'business.readiness.milestones.condition.stage': 'Icyiciro cya 3 cyangwa 4',
    'business.readiness.milestones.condition.ready_6_months':
        'Witeguye amezi 6 akurikirana',
    'business.readiness.milestones.condition.ready_12_months':
        'Witeguye amezi 12 akurikirana',
    'business.readiness.milestones.condition.notes_on_time':
        "Inyandiko z'umwenda za Rozine 3 cyangwa zirenga, buri cyiciro cyishyurwa ku munsi wacyo",
    'business.readiness.milestones.condition.audited_statements':
        'Raporo z’imari z’umwaka zagenzuwe zashyizweho',
    'business.readiness.milestones.condition.limited_company':
        'Sosiyete ifite uburyozwe buhinitse',
    'business.readiness.milestones.condition.trading_3_years':
        'Imyaka 3 cyangwa irenga ukora ubucuruzi',
    'business.readiness.milestones.condition.no_proceedings':
        'Nta manza zikomeye',
    'business.readiness.milestones.state.met': 'Byujujwe',
    'business.readiness.milestones.state.not_met': 'Ntibyujujwe',
    'business.readiness.milestones.state.pending': 'Bitegereje',
    'business.readiness.stages': 'Ibyiciro bine',
    'business.readiness.stage_from': 'Guhera kuri {amount} ku kwezi',
    'business.readiness.current': 'Icy’ubu',
    'business.readiness.months': 'Amezi abarwa',
    'business.readiness.months_empty': 'Nta raporo ya buri kwezi iratangazwa.',
    'business.readiness.requirements': 'Ibisabwa',
    'business.readiness.requirements_rule':
        'Ingano y’ubucuruzi bwawe ni yo igena ibi bisabwa. CPA wawe yemeza buri kimwe mu isura ya buri kwezi.',
    'business.readiness.requirement.status.not_triggered': 'Ntibirasabwa',
    'business.readiness.requirement.status.due': 'Birasabwa',
    'business.readiness.requirement.status.overdue': 'Byarengeje igihe',
    'business.readiness.requirement.status.met': 'Byujujwe',
    'business.readiness.requirement.status.lapsed': 'Byataye agaciro',
    'business.readiness.requirement.due_by': {
        one: 'Bigomba kuzuzwa bitarenze {date} · hasigaye umunsi {count}',
        other: 'Bigomba kuzuzwa bitarenze {date} · hasigaye iminsi {count}',
    },
    'business.readiness.requirement.lapsed_by': {
        one: 'Bigomba kongera kuzuzwa bitarenze {date} · hasigaye umunsi {count}',
        other: 'Bigomba kongera kuzuzwa bitarenze {date} · hasigaye iminsi {count}',
    },
    'business.readiness.requirement.overdue_line':
        'Byarengeje igihe kuva {date}. Ubusabe bwawe bukurikira butegereza ko byuzuzwa.',
    'business.readiness.requirement.met_on': 'Byemejwe ku wa {date}',
    'business.readiness.requirement.met_entry':
        'Byagenzuwe igihe winjiraga kuri Rozine',
    'business.readiness.requirement.applies_entry':
        'Bitangira gusabwa igenzura ryawe ryo kwinjira rimaze gutangazwa',
    'business.readiness.requirement.applies_stage':
        'Bitangira gusabwa kuva {stage}',
    'business.readiness.requirement.applies_headcount':
        'Bitangira gusabwa kuva ku bakozi {count}',
    'business.readiness.requirement.C1.title':
        'Imisoro na RSSB bitarimo ibirarane',
    'business.readiness.requirement.C1.detail':
        'Icyemezo cy’imisoro n’imisanzu ya RSSB byishyuwe ku gihe.',
    'business.readiness.requirement.F1.title':
        'Amafaranga y’ubucuruzi kuri konti zabwo',
    'business.readiness.requirement.F1.detail':
        'Amafaranga yose y’ubucuruzi anyura kuri konti ziri mu izina ryabwo, kandi nibura 90% by’amafaranga yinjira yemejwe agaragara kuri zo.',
    'business.readiness.requirement.F2.title': 'Umucungamari wabigize umwuga',
    'business.readiness.requirement.F2.detail':
        'Umucungamari wabigize umwuga, ukoreshwa cyangwa ufite amasezerano, na porogaramu y’ibaruramari ikoreshwa.',
    'business.readiness.requirement.F3.title': 'Umuyobozi w’imari',
    'business.readiness.requirement.F3.detail':
        'Umuyobozi w’imari wabigize umwuga ukora igihe cyose (CPA, ACCA cyangwa bihwanye, nibura imyaka 3) na raporo z’imicungire za buri kwezi.',
    'business.readiness.requirement.F4.title': 'Igenzura ryo hanze',
    'business.readiness.requirement.F4.detail':
        'Igenzura rya buri mwaka rikurikije IFRS for SMEs rikozwe n’umugenzuzi wa ICPAR utari CPA wawe wa Rozine, kandi kwishyura bitegurwa kandi byemezwa n’abantu batandukanye.',
    'business.readiness.requirement.P1.title': 'Amasezerano kuri buri mukozi',
    'business.readiness.requirement.P1.detail':
        'Amasezerano yanditse no kwandikishwa muri RSSB kuri buri mukozi.',
    'business.readiness.requirement.P2.title': 'Ushinzwe abakozi na politiki',
    'business.readiness.requirement.P2.detail':
        'Ushinzwe abakozi uzwi cyangwa utanga serivisi z’abakozi ufite amasezerano, na politiki y’abakozi yanditse.',
    'business.readiness.requirement.G1.title': 'Inama y’ubuyobozi',
    'business.readiness.requirement.G1.detail':
        'Inama y’ubuyobozi y’abayobozi nibura 2 iterana buri gihembwe ifite inyandiko-mvugo, n’uburenganzira bwo kwishyura bwanditse.',
    'business.readiness.requirement.G2.title': 'Umuyobozi wigenga',
    'business.readiness.requirement.G2.detail':
        'Nibura umuyobozi umwe wigenga, amategeko agenga imiyoborere n’igitabo cy’abafitanye isano.',
    'business.market.title': "Incamake y'isoko",
    'business.market.subtitle':
        "Uko inyandiko zawe z'umwenda zihagaze ku isoko rya kabiri.",
    'business.market.tile.demand': 'UBUSHAKE',
    'business.market.tile.price': "IGICIRO CY'IMPUZANDENGO",
    'business.market.tile.volume': 'INGANO (IMINSI 7)',
    'business.market.tile.liquidity': "AMANOTA Y'UBWINSHI BW'AMAFARANGA",
    'business.market.chart': 'Igiciro ku isoko rya kabiri',
    'business.market.range': "Igihe cy'igiciro",
    'business.market.range_7d': 'IM 7',
    'business.market.range_14d': 'IM 14',
    'business.market.range_30d': 'IM 30',
    'business.market.chart_empty':
        'Nta bucuruzi bwo ku isoko rya kabiri burabaho.',
    'business.market.high': 'HEJURU CYANE',
    'business.market.low': 'HASI CYANE',
    'business.market.notes': "Inyandiko zawe z'umwenda ku isoko",
    'business.market.notes_empty_title':
        "Nta nyandiko yawe y'umwenda iracuruzwa",
    'business.market.notes_empty_body':
        "Inyandiko z'umwenda abashoramari bagurisha mbere y'igihe zizagaragara hano n'igiciro cyazo.",
    'business.home.head_title': 'Ahabanza',
    'business.home.wallet_balance': 'Amafaranga ari mu gikapu',
    'business.home.deposit': 'Shyiramo',
    'business.home.withdraw': 'Bikuza',
    'business.home.notifications': 'Ubutumwa',
    'business.home.notifications_unread': 'Ubutumwa, {count} butarasomwa',
    'business.home.company_code': 'RDB {code}',
    'business.home.rozine_rating': "Amanota y'imbere ya Rozine",
    'business.rating.pending': 'Igenzura ritegerejwe',
    'business.rating.pending_hint':
        "Amanota azaboneka nyuma y'ukwezi kwa mbere kugenzuwe",
    'business.rating.pending_next':
        "Amanota yawe y'imbere azagaragara raporo yawe ya mbere y'ukwezi imaze kugenzurwa. Tuzakumenyesha igenzura ryawe nirifungura, kugira ngo utegure inyandiko z'ukwezi.",
    'business.rating.band.strong': 'Ikomeye',
    'business.rating.band.stable': 'Ihamye',
    'business.rating.band.weak': 'Idakomeye',
    'business.rating.band.distressed': 'Iri mu bibazo',
    'business.home.raising_now': 'Irimo gushakirwa igishoro',
    'business.waitlist.kicker': 'Ku rutonde rw’abategereje',
    'business.waitlist.title':
        'Nimero {position} · biteganyijwe gutangira {date}',
    'business.waitlist.body':
        'Amafaranga y’abashoramari arimo gutera inkunga ikusanya ryemejwe mbere, bityo ubucuruzi bushya bwinjira ku murongo. Uruzinduko rw’umugenzuzi wawe ruteganywa igihe cyawe kigeze. Nta kintu wishyura mu gihe utegereje.',
    'business.waitlist.leave': 'Va ku rutonde rw’abategereje',
    'business.home.funded_progress': 'Aho ishoramari rya {title} rigeze',
    'business.home.raised_of': '{raised} kuri {target}',
    'business.home.investors_link': 'Abashoramari {count} ›',
    'business.today.title': 'Uyu munsi',
    'business.today.subtitle': 'Ibikeneye ko ubyitaho ubu.',
    'business.today.approved.kicker': 'Ubusabe bwemejwe',
    'business.today.approved.sub':
        "Ishyura amafaranga y'ubusabe {fee} kugira ngo bugezwe ku bashoramari.",
    'business.today.approved.cta': 'Ishyura utangaze',
    'business.today.approved.sub_free':
        'Yitangaze ku bashoramari. Nta mafaranga yo gutangaza asabwa.',
    'business.today.approved.cta_free': 'Tangaza',
    'business.today.scheduled.kicker': 'Ikusanya ryateganyijwe',
    'business.today.scheduled.sub': 'Rizafunguka ku wa {date}',
    'business.today.scheduled.sub_unknown':
        'Ritegereje amafaranga y’abashoramari · {pct}% arahari',
    'business.today.scheduled.cta': 'Reba',
    'business.today.cosign.kicker': 'Raporo y’igenzura yiteguye',
    'business.today.cosign.sub':
        'CPA wawe yarayifunze. Soma ibyabonetse. Nta mukono ukenewe.',
    'business.today.cosign.cta': 'Suzuma raporo',
    'business.today.cosign.sign_sub':
        'CPA wawe yayifunze. Soma ibyabonetse mbere yo gushyiraho umukono.',
    'business.today.cosign.sign_cta': 'Yisuzume kandi uyishyireho umukono',
    'business.today.cosign.due':
        'Jurira bitarenze {date} · hasigaye amasaha {hours}',
    'business.today.signature.kicker': 'Umukono wawe urakenewe',
    'business.today.signature.sub':
        'Umukono wawe urakenewe mbere y’uko iyi dosiye yoherezwa.',
    'business.today.signature.cta': 'Suzuma kandi usinye',
    'business.today.awaiting.kicker': 'Itegereje imikono',
    'business.today.awaiting.sub': 'Turategereje ko {names} asinya.',
    'business.today.awaiting.cta': 'Fungura dosiye',
    'business.today.declined.kicker': 'Ubusabe bwanzwe',
    'business.today.declined.sub':
        'Birenze ubushobozi bwawe bwemejwe — tuvugishe mbere yo kongera gusaba.',
    'business.today.declined.cta': 'Reba impamvu',
    'business.today.disbursement.kicker': 'Igishoro cyuzuye',
    'business.today.disbursement.cta': 'Emeza kohereza amafaranga',
    'business.today.audit.kicker': "Igihe cy'igenzura",
    'business.today.audit.title': 'Igenzura rya {month}',
    'business.today.audit.sub_open':
        'CPA wawe azaza ukwezi kurangiye · rizashyirwaho kashe bitarenze {sealed}',
    'business.today.audit.sub_closing':
        'Ukwezi kurarangira mu minsi {days} · rizashyirwaho kashe bitarenze {sealed}',
    'business.today.audit.cta': 'Itegure',
    'business.today.repayment.kicker': 'Kwishyura gutaha',
    'business.today.repayment.sub': '{note} · Bigomba kwishyurwa ku wa {date}',
    'business.today.repayment.cta': 'Fungura Kwishyura',
    'business.today.visit_ready.kicker': 'Itegure uruzinduko rw’uku kwezi',
    'business.today.visit_ready.sub':
        'CPA wawe azaza hagati ya {from} na {by}.',
    'business.today.visit_ready.cta': 'Fungura urutonde',
    'business.today.blocked.kicker': 'Ubusabe bwahagaze',
    'business.today.blocked.untitled': 'Ubusabe bwawe',
    'business.today.blocked.sub.UNDERWRITING_EVIDENCE_REQUIRED':
        'Raporo zawe zigomba kugenzurwa na Audit Partner mbere yo gukomeza.',
    'business.today.blocked.sub.VERIFIED_HISTORY_INSUFFICIENT':
        'Hakenewe amezi menshi ya raporo zagenzuwe mbere yo gukomeza.',
    'business.today.blocked.sub.STATEMENTS_OUT_OF_DATE':
        'Raporo zawe za vuba zagenzuwe zimaze iminsi irenga 45. Ohereza raporo z’ukwezi gushize kugira ngo ukomeze.',
    'business.today.blocked.sub.OBLIGATION_EVIDENCE_REQUIRED':
        'Rozine irimo kugenzura gahunda yo kwishyura inguzanyo zawe. Nta cyo usabwa ubu.',
    'business.today.blocked.sub.STATEMENT_REVIEW_PENDING':
        'Audit Partner arimo gusuzuma raporo zawe nshya. Nta cyo usabwa ubu.',
    'business.today.blocked.sub.POLICY_INPUT_REQUIRED':
        'Rozine igomba kubanza kugenzura amateka yawe y’inguzanyo n’inguzanyo ufite. Nta cyo ukeneweho.',
    'business.today.blocked.sub.RESTRICTION_ACTIVE':
        'Hari ikumira kuri konti yawe rihagaritse ubu busabe ubu.',
    'business.today.blocked.sub.other':
        'Hari ikintu gikeneye kwitabwaho mbere yo gukomeza.',
    'business.today.blocked.cta': 'Reba ibikenewe',
    'business.today.caught_up.title': 'Byose biri ku gihe',
    'business.today.caught_up.body':
        'Nta kwishyura cyangwa igikorwa gitegerejwe. Tuzakumenyesha ikintu nigikenera kwitabwaho.',
    'business.capital.title': 'Igishoro cyawe',
    'business.capital.subtitle': 'Amateka yawe yose, ku mpapuro zawe zose.',
    'business.capital.active_notes': '{count} zikora',
    'business.capital.active_and_repaying':
        '{active} zikora · {repaying} ziri kwishyurwa',
    'business.capital.repaying_notes': '{count} ziri kwishyurwa',
    'business.capital.about': 'Ibyerekeye {label}',
    'business.capital.close': 'Funga',
    'business.capital.raised.label': 'Byakusanyijwe',
    'business.capital.raised.about':
        'Igishoro cyose wakuye ku bashoramari ku mpapuro zose watanze kuri Rozine.',
    'business.capital.investors.label': 'Abashoramari',
    'business.capital.investors.about':
        'Abashoramari batandukanye bashyigikiye impapuro zawe. Uwashoye muri nyinshi abarwa rimwe.',
    'business.capital.repaid.label': 'Byishyuwe',
    'business.capital.repaid.about':
        'Igishoro n’inyungu wishyuye abashoramari ku mpapuro zawe zose kugeza ubu.',
    'business.capital.on_time.label': 'Ku gihe',
    'business.capital.on_time.about':
        "Igipimo cy'ubwishyu bwakozwe ku gihe cyangwa mbere yacyo, kuva watangira.",
    'business.note.title': 'Impapuro zawe',
    'business.note.filter_label': 'Tondeka impapuro ukurikije uko zihagaze',
    'business.note.filter.draft': 'Umushinga',
    'business.note.filter.active': 'Irakora',
    'business.note.filter.repaying': 'Irishyurwa',
    'business.note.filter.failed': 'Yananiranye',
    'business.note.filter.archived': 'Yabitswe',
    'business.note.status.draft': 'Umushinga',
    'business.note.status.active': 'Irakora',
    'business.note.status.funded': 'Yuzuye',
    'business.note.status.repaying': 'Irishyurwa',
    'business.note.status.completed': 'Yishyuwe',
    'business.note.status.failed': 'Yananiranye',
    'business.note.funded': 'byakusanyijwe',
    'business.note.investors': 'Abashoramari {count}',
    'business.note.continue_application': 'Komeza ubusabe',
    'business.note.empty.title': 'Nta rupapuro ruri muri iki cyiciro',
    'business.note.empty.body': "Tangira gushaka igishoro cy'ubucuruzi bwawe.",
    'business.grow.title': 'Kwaguka',
    'business.grow.subtitle': 'Shaka igishoro kinini igihe witeguye.',
    'business.grow.headroom': 'Ubushobozi busigaye',
    'business.grow.headroom_body':
        'Ushobora gushaka aya mafaranga yiyongera ubu.',
    'business.grow.headroom_body_none':
        'Nta gishoro gishya gishoboka ubu: ayasigaye ari munsi y’igishoro gito cyemewe.',
    'business.grow.headroom_body_waiting':
        'Ayo ushobora gushaka menshi mu gishoro gikurikira, nikimara gufungura.',
    'business.grow.apply': 'Saba igishoro',

    'business.apply.head_title': 'Saba igishoro',
    'business.apply.label': "Ubusabe bw'igishoro",
    'business.apply.close': 'Funga',
    'business.apply.back': 'Subira inyuma',
    'business.apply.progress': 'Aho ubusabe bugeze',
    'business.apply.step_of': 'Intambwe ya {step} kuri {total}',
    'business.apply.continue': 'Komeza',
    'business.apply.saving': 'Birabikwa…',
    'business.apply.submit': 'Sinya ubusabe',
    'business.apply.submitting': 'Birimo gusinywa…',
    'business.apply.incomplete': 'Banza urangize iyi ntambwe',
    'business.apply.business.title': "Ubucuruzi n'imari",
    'business.apply.business.subtitle':
        "Bivuye ku cyemezo cyawe cya RDB n'inyandiko za banki na mobile money zagenzuwe. Bisuzume — niba ari byo, komeza.",
    'business.apply.business.rdb_verified': '✓ Byemejwe na RDB',
    'business.apply.business.statements_verified': '✓ Inyandiko zemejwe',
    'business.apply.business.policy_check_next':
        'Ubukurikira, Rozine igomba kugenzura amateka yawe y’inguzanyo n’inguzanyo ufite ubu. Nta cyo ugomba gukora, kandi iyi paji ihinduka bikimara kurangira.',
    'business.apply.business.active': '● Irakora',
    'business.apply.business.established': 'Yashinzwe {year}',
    'business.apply.business.standing': 'Uko imari ihagaze',
    'business.apply.business.statements_badge': 'Inyandiko zemejwe',
    'business.apply.business.period': {
        one: '{from} – {through} · ukwezi {count}',
        other: '{from} – {through} · amezi {count}',
    },
    'business.apply.business.partial_year': {
        one: '{year} · ukwezi {count}',
        other: '{year} · amezi {count}',
    },
    'business.apply.business.revenue': 'Amafaranga yinjiye',
    'business.apply.business.costs': 'Ibyakoreshejwe',
    'business.apply.business.net_profit': 'Amafaranga asigara mu bikorwa',
    'business.apply.business.existing_debt': 'Umwenda usanzwe',
    'business.apply.business.crb_verified': '✓ Byemejwe na CRB',
    'business.apply.business.year_by_year': 'Umwaka ku wundi',
    'business.apply.business.capacity': 'Ubushobozi bwemejwe',
    'business.apply.business.capacity_basis': '· amafaranga × ububiko',
    'business.apply.business.capacity_pending': 'Igenzura ritegerejwe',
    'business.apply.business.capacity_body':
        'Igishoro kinini amafaranga ubucuruzi bwawe bwinjiza ashobora kwishyura hakurikijwe ububiko bwagenzuwe. Buri cyifuzo gihabwa agaciro kari muri iyi mbibi.',
    'business.apply.raise.title': 'Igishoro cyawe',
    'business.apply.raise.subtitle':
        'Shyiraho amasezerano yawe kandi wibwire abashoramari.',
    'business.apply.raise.fundraise': '1 · Gushaka igishoro',
    'business.apply.raise.note_title':
        "Umutwe w'inyandiko y'umwenda · icyo igishoro kigenewe",
    'business.apply.raise.note_title_placeholder':
        'urugero: Ububiko bukonje, Kongera imodoka…',
    'business.apply.raise.note_title_help':
        "Vuga umushinga nyir'izina abashoramari bateramo inkunga.",
    'business.apply.raise.target': "Intego y'igishoro (RWF)",
    'business.apply.raise.term': 'Igihe',
    'business.apply.raise.term_months': 'Amezi {months}',
    'business.apply.raise.rate': 'Igipimo',
    'business.apply.raise.rate_info': 'Uko iyi nyungu ibarwa',
    'business.apply.raise.rate_how': 'Uko igipimo cyawe gishyirwaho',
    'business.apply.raise.rate_one_charge':
        'Inyungu ntizihinduka mu gihe cyose cy’umwenda. Icyifuzo cyerekana amafaranga ya platifomu niba ahari n’ayo uzahabwa.',
    'business.apply.raise.rate_yours': "Amanota yawe y'imbere",
    'business.apply.raise.rate_rated': 'Ku rwego rwa {band}',
    'business.apply.raise.rate_best': 'Amanota yo hejuru, amezi 3',
    'business.apply.raise.rate_best_detail': 'Igipimo cyiza kuri Rozine',
    'business.apply.raise.rate_term_detail':
        'Abashoramari babona {rate}%, igipimo cyawe gukuyemo amanota 2',
    'business.apply.raise.rate_term_detail_same':
        'Abashoramari babona igipimo kimwe cya {rate}%',
    'business.apply.raise.rate_cap': 'Ntirenga {cap}%',
    'business.apply.raise.quote_pending':
        "Andika intego n'igihe kugira ngo ubone ibiciro.",
    'business.apply.raise.notes': "Inyandiko z'umwenda",
    'business.apply.raise.notes_info':
        "Ibyerekeye inyandiko z'umwenda za Rozine",
    'business.apply.raise.note_unit':
        'Amafaranga make ashobora gushorwa ni {price}.',
    'business.apply.raise.term_label': 'Igihe · amezi yo kwishyura',
    'business.apply.raise.term_any': '· hagati ya {min} na {max}',
    'business.apply.raise.amount_raised': 'Igishoro gishakwa',
    'business.apply.raise.fee_at_payout':
        'Amafaranga ya serivisi akurwaho iyo amafaranga akugezeho. Wishyura igishoro cyose cyabonetse.',
    'business.apply.raise.interest': '+ Inyungu',
    'business.apply.raise.interest_basis': '({rate}% · amezi {months})',
    'business.apply.raise.fee_at_payout_amount':
        'Amafaranga ya serivisi angana na {fee} akurwaho igihe amafaranga akugezeho, bityo uhabwa {payout}. Wishyura amafaranga yose yakusanyijwe.',
    'business.apply.raise.fee_waived':
        'Nta mafaranga ya serivisi kuri iki gikorwa: uhabwa {payout} yose igihe amafaranga akugezeho. Wishyura amafaranga yose yakusanyijwe.',
    'business.apply.raise.interest_split':
        'Abashoramari babona {investors}. Inyungu ya Rozine y’amanota {points}, ingana na {spread}, iri muri buri cyiciro cyo kwishyura.',
    'business.apply.raise.you_repay': 'Wishyura',
    'business.apply.raise.per_month': '{amount} / ukwezi',
    'business.apply.raise.first_payment':
        'Bitangira ukwezi kumwe nyuma yo kubona amafaranga',
    'business.apply.raise.reserve': 'Ikigega cyo kurinda abashoramari',
    'business.apply.raise.reserve_detail':
        'Ikurwa mu kiguzi · nta kindi wishyura',
    'business.apply.raise.use_of_funds': 'Icyo amafaranga azakoreshwa',
    'business.apply.raise.use.inventory': 'Ibicuruzwa',
    'business.apply.raise.use.expansion': 'Kwaguka',
    'business.apply.raise.use.equipment': 'Ibikoresho',
    'business.apply.raise.use.hiring': 'Gutanga akazi',
    'business.apply.raise.use.working_capital': 'Igishoro cyo gukora',
    'business.apply.raise.use.other': 'Ibindi',
    'business.apply.raise.show_investors': '2 · Wereke abashoramari uwo uri we',
    'business.apply.raise.logo': 'Ikirango',
    'business.apply.raise.photos_help':
        "Shyiraho ikirango cyawe n'amafoto agera kuri 7 — ibicuruzwa, aho ukorera, abakozi n'imikorere.",
    'business.apply.raise.slot.products': 'Ibicuruzwa',
    'business.apply.raise.slot.facilities': 'Aho ukorera',
    'business.apply.raise.slot.team': 'Abakozi',
    'business.apply.raise.slot.operations': 'Imikorere',
    'business.apply.raise.slot.customers': 'Abakiriya',
    'business.apply.raise.slot.impact': 'Ingaruka nziza',
    'business.apply.raise.slot.brand': 'Ikirango',
    'business.apply.raise.story': '3 · Inkuru yawe',
    'business.apply.raise.story_prompt':
        'Kuki abashoramari bakwizera ubucuruzi bwawe?',
    'business.apply.raise.story_placeholder':
        "Sebeya Logistics imaze imyaka 8 itwara ibicuruzwa muri Afurika y'Iburasirazuba...",
    'business.apply.raise.story_count': 'Amagambo {count} / 100',
    'business.apply.review.title': 'Suzuma usinye',
    'business.apply.review.subtitle':
        'Emera ingaruka, wemere amasezerano, usinye kugira ngo wohereze.',
    'business.apply.review.risk_disclosures': "Itangazwa ry'ingaruka",
    'business.apply.review.agreements': 'Amasezerano',
    'business.apply.review.agree_terms_prefix': 'Nemeye',
    'business.apply.review.agree_privacy_prefix': 'Nasomye',
    'business.apply.review.document.terms': "Amabwiriza n'amasezerano",
    'business.apply.review.document.privacy': "Itangazo ry'ibanga",
    'business.apply.review.read': 'Soma',
    'business.apply.review.document_intro':
        "Rozine · Repubulika y'u Rwanda · verisiyo {version}. Incamake y'ingingo z'ingenzi, hanyuma inyandiko yuzuye wemera.",
    'business.apply.review.got_it': 'Nabyumvise',
    'business.apply.review.sign_submit': 'Sinya wohereze',
    'business.apply.review.full_name': 'Amazina yawe yose',
    'business.apply.review.full_name_placeholder': 'Robert Mugisha',
    'business.apply.review.signature': "Umukono w'ikoranabuhanga",
    'business.apply.review.sign_here': 'Sinya hano',
    'business.apply.review.due_on_approval': 'Bishyurwa nibyemezwa',
    'business.apply.review.application_fee': "Amafaranga y'ubusabe",
    'business.apply.review.application_fee_when':
        'Rimwe gusa, yishyurwa nibyemezwa.',
    'business.apply.review.application_fee_free': 'Nta kiguzi cyo gusaba.',
    'business.apply.review.binding':
        "Umukono wawe utegeka ubucuruzi mu mategeko kubahiriza inshingano zatangajwe. Nimero y'ubusabe itangwa iyo bwoherejwe.",
    'business.apply.approved.title': 'Ubusabe bwawe bwemejwe',
    'business.apply.approved.body':
        "Bushyire ku rutonde rw'abashoramari kugira ngo utangire gukusanya. Nta mafaranga yo gushyira ku rutonde.",
    'business.apply.approved.publish': "Shyira ku rutonde rw'abashoramari",
    'business.apply.published.title': 'Ikusanya ryawe ryashyizwe ahagaragara',
    'business.apply.published.body':
        'Abashoramari barayibona ku rutonde kandi bashobora gushora ubu.',
    'business.apply.submitted.title': 'Ubusabe bwawe bwoherejwe',
    'business.apply.submitted.body':
        'Ubusabe bwawe burimo gusuzumwa. Uzamenyeshwa buri ntambwe.',
    'business.apply.submitted.note_id': "Nimero y'inyandiko y'umwenda · {id}",
    'business.apply.submitted.funded_title': 'Nirimara kuzura',
    'business.apply.submitted.funded_body':
        "Amafaranga agera kuri konti ya banki y'ubucuruzi mu masaha 24 nyuma yo gufunga. Uwo munsi uba itariki yo kwishyura buri kwezi kugeza byose byishyuwe.",
    'business.apply.offer.title': 'Icyo wahawe',
    'business.apply.offer.principal': 'Igishoro',
    'business.apply.offer.instalment': 'Kwishyura buri kwezi',
    'business.apply.offer.instalment_value': '{amount} × amezi {count}',
    'business.apply.offer.return': 'Inyungu y’abashoramari',
    'business.apply.offer.return_value': '{amount} ({rate}% idahinduka)',
    'business.apply.offer.interest': 'Inyungu wishyura',
    'business.apply.offer.spread': 'Inyungu ya Rozine',
    'business.apply.offer.spread_value': '{amount} (amanota {points})',
    'business.apply.offer.waived': 'Amafaranga ya platifomu yasonewe',
    'admin.disbursements.waived':
        'Amafaranga ya platifomu yasonewe. Ikigo cyakira {payout}.',
    'business.apply.offer.fee': 'Amafaranga ya platifomu',
    'business.apply.offer.payout': 'Uhabwa',
    'business.apply.offer.total': 'Igiteranyo cyo kwishyura',
    'business.apply.offer.sized.requested':
        'Urimo gukusanya {requested} yose wasabye: ihuye n’amafaranga yinjira, 35% by’ibyo winjiza ku mwaka ukuyemo ibyo ugifitiye Rozine, n’ntarengwa ya RWF 100M.',
    'business.apply.offer.sized.requested_repeat':
        "Urimo gukusanya {requested} yose wasabye: ihuye n’amafaranga yinjira, 35% by’ibyo winjiza ku mwaka ukuyemo ibyo ugifitiye Rozine, {limit} (inshuro 1.5 z’inyandiko y'umwenda iheruka wishyuye yose), n’ntarengwa ya RWF 100M.",
    'business.apply.offer.sized.capacity':
        'Yagenwe ku bushobozi bw’ubucuruzi bwawe (wasabye {requested}).',
    'business.apply.offer.sized.chosen':
        'Wahisemo gukusanya munsi y’ayo wahawe.',
    'business.apply.offer.sized.EXPOSURE_CAPPED':
        'Ntirenga 35% by’ibyo winjiza ku mwaka ukuyemo igishoro cya Rozine ukibereyemo (wasabye {requested}).',
    'business.apply.offer.sized.DSCR_SCALED':
        'Yagenwe ku buryo amafaranga yinjira yishyura buri gice inshuro 1.5 (wasabye {requested}).',
    'business.apply.offer.sized.REPEAT_MONTHLY_DSCR_SCALED':
        'Yagenwe ku buryo amafaranga ya buri kwezi yishyura ibyo kwezi (wasabye {requested}).',
    'business.apply.offer.sized.REPEAT_GROWTH_CAPPED':
        "Ntirenga inshuro 1.5 z’inyandiko y'umwenda wishyuye yose ubushize (wasabye {requested}).",
    'business.apply.offer.sized.PRINCIPAL_MAX_CAPPED':
        "Ntirenga RWF 100M kuri buri nyandiko y'umwenda (wasabye {requested}).",
    'auditor.sealed.cosign.published': 'Yatangajwe',
    'business.audit_cosign.simulated_title':
        'Raporo y’igenzura yatangajwe mu buryo bwikora',
    'business.audit_cosign.simulated':
        'Iyi raporo y’igerageza yahise itangazwa. Igihe cyanditswe ni iherezo ry’igihe cy’igerageza cyo kuyisuzuma. Nta mukono ukenewe.',
    'business.tracker.details': 'Reba ibisabwa kugira ngo bitangazwe',
    'business.tracker.step.review': 'Isuzuma',
    'business.tracker.step.listing': 'Itangazwa',
    'business.tracker.step.funding': 'Gushaka amafaranga',
    'business.tracker.step.settlement': 'Kwemeza ishoramari',
    'business.tracker.step.disbursement': 'Kohereza amafaranga',
    'business.tracker.step.repayment': 'Kwishyura',
    'business.tracker.next.audit':
        'Abakozi ba Rozine bakeneye raporo y’igenzura igezweho kugira ngo bemeze ubu busabe.',
    'business.tracker.next.checks':
        'Hari ibisabwa bitaruzuzwa. Reba ibisabwa kugira ngo umenye icyo gukosora.',
    'business.tracker.next.staff':
        'Isuzuma ryagenze neza. Hasigaye ko abakozi ba Rozine bemeza ubusabe.',
    'business.tracker.next.map':
        'Ikigo cyanyu kigomba guhitamo uko kigaragara ku ikarita mbere yo gutangaza.',
    'business.tracker.next.signatory':
        'Uwemerewe gusinyira ikigo cyanyu ni we ugomba gutangaza ubusabe.',
    'business.tracker.next.publish':
        'Abakozi bemeje ubusabe. Ubu ushobora kubutangariza abashoramari.',
    'business.tracker.next.scheduled':
        'Rozine yashyize ubusabe ku murongo. Reba ingengabihe yo gufungura mbere yo gukomeza.',
    'business.tracker.next.paused':
        'Kongera ishoramari byahagaritswe by’agateganyo. Reba imbogamizi kuri ubu busabe.',
    'business.tracker.next.live':
        'Abashoramari bashobora gushora amafaranga. Reba asigaye ngo yuzure.',
    'business.tracker.next.reserved':
        'Abashoramari bafashe imigabane yose ihari. Baracyakeneye kwemeza ibyo basabye.',
    'business.tracker.next.waiting':
        'Nta migabane ihari. Rozine iragenzura ubusabe butaremezwa.',
    'business.tracker.next.closing':
        'Igihe cyo gushaka amafaranga cyarangiye. Rozine iragenzura ishoramari ryemejwe.',
    'business.tracker.next.committed':
        'Abashoramari bemeje amafaranga yose. Rozine itegereza ko igihe cyo kwisubiraho kirangira kuri bose ikagenzura ubwishyu mbere yo kohereza amafaranga.',
    'business.tracker.next.funded':
        'Amafaranga yemejwe. Rozine igomba kurangiza igenzura mbere yo kuyohereza.',
    'business.tracker.next.sending':
        'Utanga serivisi yo kwishyura arimo kohereza amafaranga ku kigo cyanyu.',
    'business.tracker.next.issued':
        'Ikigo cyanyu cyakiriye amafaranga. Kurikiza ingengabihe yo kwishyura iyi nyandiko.',
    'business.tracker.next.repaid':
        'Ikigo cyanyu cyishyuye iyi nyandiko yose. Ubwishyu bw’abashoramari bwandikwa ukwabwo.',
    'business.tracker.next.closed':
        'Ubu busabe bwarangiye amafaranga atoherejwe. Reba amakuru y’uko bwarangiye.',
    'business.apply.submitted.timeline': 'Aho ubusabe bugeze',
    'business.apply.submitted.stage.submitted': 'Yoherejwe',
    'business.apply.submitted.stage.under_review': 'Irasuzumwa',
    'business.apply.submitted.stage.approved': 'Yemejwe',
    'business.apply.submitted.stage.published': 'Yatangajwe',
    'business.apply.submitted.back_home': 'Subira Ahabanza',

    'app.skip_to_content': 'Jya ku bikubiyemo',
    'app.sheet.close': 'Funga',
    'business.publish.title': "Tangaza ku rubuga rw'abashoramari",
    'business.publish.body_fee':
        "{title} yatsinze isuzuma. Ishyura amafaranga y'ubusabe rimwe kugira ngo igaragare ku bashoramari.",
    'business.publish.body_free':
        "{title} yatsinze isuzuma. Nta mafaranga y'ubusabe yo kwishyura — yitangaze kugira ngo igaragare ku bashoramari.",
    'business.publish.target': "Intego y'igishoro",
    'business.publish.fee': "Amafaranga y'ubusabe",
    'business.publish.pay_with': 'Ishyura ukoresheje',
    'business.publish.source.wallet': 'Igikapu',
    'business.publish.source.mtn': 'MTN MoMo',
    'business.publish.source.airtel': 'Airtel',
    'business.publish.source.card': 'Ikarita',
    'business.publish.pay_and_publish': 'Ishyura utangaze',
    'business.publish.publish': 'Tangaza',
    'business.publish.publishing': 'Biratangazwa…',
    'business.publish.not_yet': 'Si ubu',

    'business.onboarding.back': 'Subira inyuma',
    'business.onboarding.progress': 'Aho kwiyandikisha bigeze',
    'business.onboarding.step_label.confirm': 'INTAMBWE YA 1 KURI 4 · RDB',
    'business.onboarding.step_label.documents': 'INTAMBWE YA 2 KURI 4',
    'business.onboarding.step_label.bank': 'INTAMBWE YA 3 KURI 4',
    'business.onboarding.step_label.finish': 'INTAMBWE YA 4 KURI 4',
    'business.onboarding.cta.confirm': 'Emeza ukomeze',
    'business.onboarding.cta.documents': 'Komeza',
    'business.onboarding.cta.bank': 'Komeza',
    'business.onboarding.cta.finish': 'Soza kwiyandikisha',
    'business.onboarding.error.certificate':
        'Ohereza kandi wemeze icyemezo cya RDB kugira ngo ukomeze — nta kigo gishyirwa ku rutonde kitagifite',
    'business.onboarding.error.bank':
        "Huza konti ya banki y'ikigo yemejwe kugira ngo ukomeze",
    'business.onboarding.confirm.title': 'Emeza ikigo cyawe',
    'business.onboarding.confirm.subtitle':
        "Byavanywe mu Rwego rw'Igihugu rw'Iterambere (RDB). Bisuzume wemeze ko ari byo.",
    'business.onboarding.confirm.name': 'Izina ryanditswe',
    'business.onboarding.confirm.company_code': "Nomero y'ikigo",
    'business.onboarding.confirm.legal_form': "Ubwoko bw'ikigo",
    'business.onboarding.confirm.registered': 'Cyanditswe',
    'business.onboarding.confirm.status': 'Uko gihagaze',
    'business.onboarding.confirm.status_active': 'Gikora',
    'business.onboarding.confirm.status_dormant': 'Cyasinziriye',
    'business.onboarding.confirm.status_deregistered': 'Cyavanywe ku rutonde',
    'business.onboarding.confirm.staff': 'Abakozi',
    'business.onboarding.confirm.staff_count': 'Abakozi {count}',
    'business.onboarding.confirm.address': 'Aderesi yanditswe',
    'business.onboarding.confirm.industry': "Urwego rw'ubucuruzi",
    'business.onboarding.confirm.auto_detected': '✓ Byabonetse muri RDB',
    'business.onboarding.confirm.industry_help':
        'Twabibonye mu iyandikwa ryawe muri RDB ({category}). Bihindure niba bidahuye.',
    'business.onboarding.confirm.management': 'Ubuyobozi',
    'business.onboarding.confirm.shareholders': 'Abanyamigabane',
    'business.onboarding.documents.title':
        "Icyemezo cya RDB, ikirango n'amafoto",
    'business.onboarding.documents.subtitle':
        'Icyemezo cyo kwandikwa ni itegeko — nta kintu gishyirwa ku rutonde kitagifite. Hanyuma werekane abashoramari uwo uri we.',
    'business.onboarding.documents.certificate':
        'Icyemezo cyo kwandikwa muri RDB',
    'business.onboarding.documents.certificate_required': 'Birakenewe',
    'business.onboarding.documents.certificate_uploaded': 'Cyoherejwe',
    'business.onboarding.documents.certificate_verified': 'Cyemejwe',
    'business.onboarding.documents.certificate_drop':
        'Shyiraho icyemezo cya RDB (PDF cyangwa ifoto)',
    'business.onboarding.documents.certificate_number': "Nomero y'icyemezo",
    'business.onboarding.documents.certificate_placeholder': 'RDB/2019/123456',
    'business.onboarding.documents.verify_certificate': 'Emeza icyemezo',
    'business.onboarding.documents.verifying': 'Biri kwemezwa…',
    'business.onboarding.documents.certificate_on_file': 'Icyemezo cyabitswe',
    'business.onboarding.documents.logo': 'Ikirango',
    'business.onboarding.documents.logo_set': 'Ikirango cyashyizweho',
    'business.onboarding.documents.logo_label': 'Ohereza ikirango cyawe',
    'business.onboarding.documents.logo_help':
        'Ikirango gisobanutse gituma abashoramari bakugirira icyizere ako kanya.',
    'business.onboarding.documents.photos': "Amafoto y'ibimenyetso",
    'business.onboarding.documents.uploaded': 'Yoherejwe',
    'business.onboarding.bank.title': "Konti ya banki y'ikigo",
    'business.onboarding.bank.subtitle':
        "Aho uzakira amafaranga ukusanyije. Igomba kuba konti y'ikigo yo mu Rwanda iri ku izina ry'ikigo cyawe, ifite nibura abashyira umukono {count}.",
    'business.onboarding.bank.bank': 'Banki',
    'business.onboarding.bank.select': 'Hitamo banki yawe…',
    'business.onboarding.bank.business_account_prefix': 'Iyi ni',
    'business.onboarding.bank.business_account': "konti y'ikigo",
    'business.onboarding.bank.business_account_suffix':
        ' yanditswe, si konti bwite.',
    'business.onboarding.bank.account_name': 'Izina rya konti',
    'business.onboarding.bank.use_company_name': "Koresha izina ry'ikigo",
    'business.onboarding.bank.account_number': 'Nomero ya konti',
    'business.onboarding.bank.account_number_placeholder': '00012345678',
    'business.onboarding.bank.signatories': 'Abashyira umukono',
    'business.onboarding.bank.signatories_count':
        '{selected} batoranyijwe · hakenewe {required}+',
    'business.onboarding.bank.link': "Huza konti y'ikigo",
    'business.onboarding.bank.linking': 'Birahuzwa…',
    'business.onboarding.bank.linked': "✓ Konti ya banki y'ikigo yahujwe",
    'business.onboarding.bank.locked':
        "Ushobora guhuza konti imwe gusa yo kwakiriraho amafaranga. Kugira ngo uyihindure nyuma, vugana n'ubufasha bwa Rozine — ibi birinda amafaranga yawe koherezwa ahandi nta burenganzira.",
    'business.onboarding.finish.title': 'Byose biteguye',
    'business.onboarding.finish.subtitle':
        'Aho ukorera harateguye. Bisuzume mbere yo gusoza.',
    'business.onboarding.finish.company': 'Ikigo',
    'business.onboarding.finish.rdb': '✓ RDB',
    'business.onboarding.finish.contact': 'Aho uboneka',
    'business.onboarding.finish.payout': 'Konti yakiriraho',
    'business.onboarding.finish.setting_up': 'Turimo gutegura aho ukorera…',

    'business.note.close': 'Subira ku Ahabanza',
    'business.note.back': 'Subira inyuma',
    'business.note.tile.outstanding': 'Ibisigaye kwishyurwa',
    'business.note.tile.payments_made': 'Ubwishyu bwakozwe',
    'business.note.tile.investors': 'Abashoramari',
    'business.note.tile.health': 'Uko kwishyura bihagaze',
    'business.note.tile.raised': 'Byakusanyijwe',
    'business.note.tile.funded': 'Byatewe inkunga',
    'business.note.tile.closes_in': 'Birangira mu',
    'business.note.payments_made': '{made} / {total}',
    'business.note.health.on_time': 'Ku gihe',
    'business.note.health.late': 'Byatinze',
    'business.note.pct': '{pct}%',
    'business.note.day': 'Umunsi {count}',
    'business.note.days': 'Iminsi {count}',
    'business.note.tracker.repayment': "Ikurikirana ry'ubwishyu",
    'business.note.tracker.funding': "Ikurikirana ry'inkunga",
    'business.note.tracker.repaid_pct': '{pct}% byishyuwe',
    'business.note.tracker.funded_pct': '{pct}% byatewe inkunga',
    'business.note.tracker.repaid': 'Byishyuwe',
    'business.note.tracker.left_to_pay': 'Ibisigaye kwishyura',
    'business.note.tracker.over_month': 'mu kwezi {count}',
    'business.note.tracker.over_months': 'mu mezi {count}',
    'business.note.tracker.fully_repaid': 'Byishyuwe byose',
    'business.note.tracker.raised': 'Byakusanyijwe',
    'business.note.tracker.left_to_raise': 'Ibisigaye gukusanywa',
    'business.note.tracker.closes': 'birangira ku wa {date}',
    'business.note.upcoming': 'Ubwishyu butaha',
    'business.note.due_in_day':
        'Bigomba kwishyurwa ku wa {date} · mu munsi {count}',
    'business.note.due_in_days':
        'Bigomba kwishyurwa ku wa {date} · mu minsi {count}',
    'business.note.pay': 'Ishyura',
    'business.note.funded_notice':
        "Byatewe inkunga yose ku wa {date}. Rozine irimo gutegura kohereza amafaranga — kwishyura buri kwezi bitangira iminsi 30 nyuma y'uko amafaranga agera kuri banki yawe.",
    'business.note.expired_notice':
        'Iki gikorwa cyo gukusanya cyarangiye ku wa {date} kitageze kuri {target}. Buri mushoramari yasubijwe amafaranga ye yose, nta kiguzi.',
    'business.note.photos': 'Amafoto',
    'business.note.reported_by_business': "Byatanzwe n'ikigo",
    'business.note.close_photo': 'Funga ifoto',
    'business.note.previous_photo': 'Ifoto ibanza',
    'business.note.next_photo': 'Ifoto ikurikira',
    'business.note.trend.title': 'Uko ibikorwa byagenze',
    'business.note.trend.caption':
        'Amafaranga yinjiye buri kwezi · uko kwishyura bihagaze',
    'business.note.trend.range': 'Igihe',
    'business.note.trend.six_months': 'Amezi 6',
    'business.note.trend.twelve_months': 'Amezi 12',
    'business.note.trend.hint': 'Kanda ku murongo urebe uko kwezi',
    'business.note.trend.month_on_time':
        '{month} · yinjije {revenue} · yishyuye ku gihe',
    'business.note.trend.month_late':
        '{month} · yinjije {revenue} · yishyuye atinze',
    'business.note.trend.high': 'Ahari hejuru',
    'business.note.trend.low': 'Ahari hasi',
    'business.note.investors.title': 'Abashoramari baheruka',
    'business.note.investors.view_all': 'Reba bose {count} ›',
    'business.note.investors.kind.individual': 'Umuntu ku giti cye',
    'business.note.investors.kind.institution': 'Ikigo',
    'business.note.investors.kind.sacco': 'SACCO',

    'common.ordinal.zero': '{n}',
    'common.ordinal.one': '{n}',
    'common.ordinal.two': '{n}',
    'common.ordinal.few': '{n}',
    'common.ordinal.many': '{n}',
    'common.ordinal.other': '{n}',
    'business.reports.title': 'Raporo',
    'business.reports.subtitle':
        'Buri genzura ritunguranye n’irya buri kwezi umugenzuzi wawe afunga, bigenzurwa aho ukorera.',
    'business.reports.guide.title': 'Uko igenzura rikorwa',
    'business.reports.guide.flash.title':
        'Igenzura rya Flash, iyo Rozine irisabye',
    'business.reports.guide.flash.body':
        "Mbere yo gushaka igishoro, cyangwa igihe cyose Rozine ikeneye isuzuma rishya, Audit Partner aza atabanje kumenyesha agafunga raporo ya Flash mu masaha 24. Uyisuzuma nk'uko usuzuma raporo y'ukwezi.",
    'business.reports.guide.opens.title': 'Buri kwezi, kusanya inyandiko zawe',
    'business.reports.guide.opens.body':
        "Hagati ya tariki ya 20 n'impera z'ukwezi, kusanya inyandiko zose z'imari, izo ku mpapuro n'iz'ikoranabuhanga, witegura igenzura CPA wawe azakorera aho ukorera.",
    'business.reports.guide.visit.title': "Itegure uruzinduko rw'umugenzuzi",
    'business.reports.guide.visit.body_before':
        "CPA wagenewe asura aho ukorera agasuzuma inyandiko, agahuza amafaranga yinjira n'asohoka, hanyuma agafunga raporo mbere ya tariki ya",
    'business.reports.guide.visit.body_after': '.',
    'business.reports.guide.cosign.title': 'Suzuma, cyangwa ujurire',
    'business.reports.guide.cosign.body':
        "Iyo igenzura rimaze gufungwa, ufite amasaha 24 yo kurisuzuma, kandi niba hari ikitari cyo, ugatanga ubujurire n'ibimenyetso bivuguruza. Ntuyishyiraho umukono: iyo nta bujurire, raporo iremerwa. Kubera ko utigera ukora ku mibare, raporo iba yigenga — ari na cyo abashoramari bishyurira.",
    'business.reports.guide.visit.body_undated':
        "CPA wagenewe asura aho ukorera agasuzuma inyandiko, agahuza amafaranga yinjira n'asohoka, hanyuma agafunga raporo.",
    'business.reports.tabs': 'Uko raporo zihagaze',
    'business.reports.tab.verified': 'Zatangajwe',
    'business.reports.tab.in_audit': 'Birimo kugenzurwa',
    'business.reports.tab.in_audit_cosign': {
        one: 'Mu igenzura · {count} yo gusuzuma',
        other: 'Mu igenzura · {count} zo gusuzuma',
    },
    'business.reports.tab.archived': 'Zabitswe',
    'business.reports.status.verified': 'Byemejwe',
    'business.reports.status.in_audit': 'Birimo kugenzurwa',
    'business.reports.status.awaiting': 'Suzuma nonaha',
    'business.reports.status.archived': 'Byabitswe',
    'business.reports.health.healthy': 'Bimeze neza',
    'business.reports.health.watch': 'Bikurikiranwe',
    'business.reports.health.at_risk': 'Biri mu kaga',
    'business.reports.row.filed':
        'Ayinjiye {inflow} · {health} · yagenzuwe na {auditor}',
    'business.reports.row.in_audit':
        'Biri kwa {auditor} · bifungwa bitarenze {date}',
    'business.reports.row.awaiting': 'Yiteguye ko uyisuzuma',
    'business.reports.row.hours_left': {
        one: '{date} · hasigaye isaha {count}',
        other: '{date} · hasigaye amasaha {count}',
    },
    'business.reports.row.awaiting_by': 'Jurira bitarenze {date}',
    'business.reports.row.annual': "Incamake y'umwaka wose",
    'business.reports.annual': "Raporo y'umwaka {year}",
    'business.reports.empty': 'Nta raporo irahari.',
    'business.reports.empty_body':
        'Buri raporo y’igenzura ritunguranye cyangwa iya buri kwezi igaragara hano iyo umugenzuzi wawe amaze kuyifunga.',
    'business.reports.percent': '{value}%',
    'business.reports.count_of': '{count} kuri {of}',
    'business.reports.sheet.live': 'Abashoramari bawe barayibona',
    'business.reports.sheet.archived': 'Raporo yabitswe',
    'business.reports.sheet.published':
        "Yatangajwe ku wa {date} · yabonywe n'abashoramari {count}",
    'business.reports.sheet.filed': 'Yatanzwe ku wa {date} · yarabitswe',
    'business.reports.sheet.inflow': 'Ayinjiye',
    'business.reports.sheet.outflow': 'Ayasohotse',
    'business.reports.sheet.health': 'Uko bimeze',
    'business.reports.sheet.recap': 'Ibyo abashoramari basoma',
    'business.reports.sheet.figures': 'Imibare yatanzwe',
    'business.reports.sheet.audited_by': 'Yagenzuwe na {name}',
    'business.reports.sheet.disclosure_live':
        'Ibi ni byo byose abashoramari bawe babona kuri uku kwezi. Nta kindi ku kigo cyawe gitangazwa.',
    'business.reports.sheet.disclosure_archived':
        "Raporo zabitswe ziguma mu mateka yawe ariko ntizikigaragara ku rupapuro rw'abashoramari.",
    'business.reports.figure.cash_inflow': 'Amafaranga yinjiye',
    'business.reports.figure.cash_outflow': 'Amafaranga yasohotse',
    'business.reports.figure.net_position': 'Igisigaye',
    'business.reports.figure.net_margin': 'Inyungu nyayo',
    'business.reports.figure.days_cash_on_hand':
        'Iminsi amafaranga ahari yamara',
    'business.reports.figure.quarters_above_floor':
        'Ibihembwe byarenze igipimo cya {floor}%',

    'business.profile.title': 'Umwirondoro',
    'business.profile.verified': '✓ Cyemejwe',
    'business.profile.score': 'Amanota {score}',
    'business.profile.menu': 'Ibikubiye mu mwirondoro',
    'business.profile.section.company': "Amakuru y'ikigo",
    'business.profile.section.linked': 'Konti zihujwe',
    'business.profile.section.terms': "Amategeko n'amabwiriza",
    'business.profile.section.privacy': "Itangazo ku ibanga ry'amakuru",
    'business.profile.section.disclaimers': 'Imiburo',
    'business.profile.section.security': 'Umutekano wa konti',
    'business.profile.section.permissions': "Uburenganzira n'inshingano",
    'business.profile.section.support': 'Ubufasha',
    'business.profile.security.two_factor': 'Kwinjira mu byiciro bibiri',
    'business.profile.security.two_factor_on':
        'Birakora · kode ya porogaramu yemeza iyo winjira',
    'business.profile.security.login_alerts': 'Imenyesha ryo kwinjira',
    'business.profile.security.login_alerts_hint':
        'Imeri igihe igikoresho gishya cyinjiye',
    'business.profile.security.two_factor_off':
        'Ntibikora · ongeraho kode ya porogaramu yemeza iyo winjira',
    'business.profile.security.password': 'Hindura ijambobanga',
    'business.profile.permissions.none': 'Nta burenganzira kuri iki kigo',
    'business.profile.permissions.business.view': 'Kureba ikigo',
    'business.profile.permissions.application.create':
        'Gutangiza ubusabe bwo gukusanya',
    'business.profile.permissions.application.save': 'Guhindura ubusabe',
    'business.profile.permissions.application.evaluate':
        'Kugenzura niba byemewe',
    'business.profile.permissions.application.sign': 'Gusinya ubusabe',
    'business.profile.permissions.report.cosign': 'Gusinyana raporo',
    'business.profile.permissions.business.wallet.deposit':
        'Kongera amafaranga mu ikofi',
    'business.profile.permissions.business.wallet.withdraw':
        'Kubikuza mu gikapu',
    'business.profile.permissions.repayment.pay': 'Kwishyura',
    'business.profile.permissions.business.profile.update':
        "Guhindura amakuru y'ikigo",
    'business.profile.pending.linked_title':
        'Nta konti yo kwakiriraho iracyahari',
    'business.profile.pending.linked_body':
        'Konti zo kwakiriraho zihujwe n’iki kigo zizagaragara hano.',
    'business.help.intro':
        "Ibisubizo by'ibibazo ubucuruzi bubaza kenshi. Kanda ku ikarita usome igisubizo cyose.",
    'business.help.group.start': 'Gutangira',
    'business.help.group.capacity': "Ubushobozi n'ibiciro",
    'business.help.group.raise': "Gukusanya inyandiko y'umwenda",
    'business.help.group.repay': 'Kwishyura',
    'business.help.group.reports': "Raporo n'amanota yawe y'imbere",
    'business.help.group.fees': "Amafaranga ya serivisi n'igishoro",
    'business.help.group.investors': "Abashoramari n'isoko rya kabiri",
    'business.help.group.account': "Konti n'ubufasha",
    'business.help.group.problems': 'Iyo hari ikitagenze neza',
    'business.help.start.what.q':
        'Rozine ni iki kandi ifasha ubucuruzi bwanjye gute?',
    'business.help.start.what.a':
        "Rozine ifasha ubucuruzi bwo mu Rwanda bwagenzuwe kuguza abashoramari benshi binyuze mu nyandiko y'umwenda. Ukusanya RWF 3,000,000 kugeza kuri 100,000,000 mu mezi 3 kugeza kuri 6 kandi ukishyura mu byiciro bingana buri kwezi by'igishoro n'inyungu idahinduka.\n\nNta mugabane w'ubucuruzi bwawe utanga. Buri mushoramari yishyurwa hakurikijwe ibyo afite.",
    'business.help.start.eligible.q': 'Ni ubuhe bucuruzi bushobora gukusanya?',
    'business.help.start.eligible.a':
        "Ubucuruzi bwanditse mu Rwanda bufite amafaranga yinjiye ku mwaka yagenzuwe angana nibura na RWF 30,000,000 n'inyandiko za banki na mobile money z'amezi 36. Ubucuruzi bwongera gukusanya bwishyuye ku gihe inyandiko yabwo y'umwenda iheruka bukenera amezi 12.\n\nUbucuruzi bufite icyiciro icyo ari cyo cyose cy'amanota bushobora gukusanya. Umufatanyabikorwa w'igenzura agomba gusura aho ukorera agashyira umukono kuri raporo y'ibanze mbere y'uko ikusanya ryawe rishyirwa ku isoko.",
    'business.help.start.documents.q': 'Nkeneye iki kugira ngo nsabe?',
    'business.help.start.documents.a':
        "Amakuru y'iyandikwa ry'ubucuruzi bwawe n'inyandiko za banki na mobile money, wohereza muri porogaramu. Porogaramu ikumenyesha niba hari ikindi gikenewe.\n\nNta mafaranga yo gusaba yishyurwa muri iki gihe cy'igerageza.",
    'business.help.capacity.how.q':
        "Ingano y'inyandiko yanjye y'umwenda igenwa gute?",
    'business.help.capacity.how.a':
        "Rozine ibara amafaranga ubucuruzi bwawe busigarana buri kwezi nyuma y'ibikorwa, ibyo nyirabwo afata n'indi myenda yishyurwa, ikagena ingano y'inyandiko y'umwenda ku buryo ayo mafaranga angana nibura n'inshuro 1.5 z'icyiciro cya buri kwezi. Niba amafaranga usabye yaba munsi y'izo nshuro, uhabwa ingano ituma bigumaho inshuro 1.5, ukihitiramo kubyemera cyangwa kutabyemera.\n\nInyandiko y'umwenda ntirenga 35% by'amafaranga yinjiye ku mwaka yagenzuwe, kandi iri hagati ya RWF 3,000,000 na 100,000,000.",
    'business.help.capacity.rate.q': 'Nzishyura inyungu ingana iki?',
    'business.help.capacity.rate.a':
        "Inyungu yose iri hagati ya 11% na 14% by'igishoro mu gihe cyose, igenwa n'amanota yawe y'imbere n'igihe mu mbonerahamwe yatangajwe. Igenwa igihe ikusanya rifunguwe.\n\nAbashoramari babona icyo gipimo nyine: nta kinyuranyo gihari. Ihinduka ry'amanota yawe nyuma ntirihindura amasezerano y'inyandiko y'umwenda yamaze gutangwa.",
    'business.help.capacity.more.q':
        'Nashobora gukusanya ibirenze ibyo nahawe?',
    'business.help.capacity.more.a':
        "Oya. Ikusanya ntirishobora kurenga ingano Rozine ibara ihereye ku mibare yawe yagenzuwe, kandi ikusanya rikurikira ntirirenga inshuro 1.5 z'inyandiko yawe y'umwenda iriho.\n\nNiba warishyuye buri cyiciro ku itariki yacyo, ikusanya ryawe rikurikira rishobora gufungurwa mu kwezi kwa nyuma kw'inyandiko yawe y'umwenda iriho. Niba hari icyiciro cyatinze, rishobora gufungurwa iminsi 30 nyuma yo kwishyura byose.",
    'business.help.raise.time.q':
        'Ikusanya rimara igihe kingana iki rifunguye?',
    'business.help.raise.time.a':
        "Ikusanya rifungurirwa abashoramari iminsi 30, cyangwa kugeza ryuzuye. Abashoramari bashora uhereye ku mafaranga make ashobora gushorwa ya RWF 5,000, kandi nta mushoramari ushobora gutunga ibirenze igice cyagenwe cy'ikusanya ryawe, bityo ryuzuzwa n'abashoramari benshi.\n\nBuri mushoramari afite amasaha 12 yo gukuramo ubwiyemeze bwe. Ushobora gukurikirana amafaranga yiyemejwe muri porogaramu igihe icyo ari cyo cyose.",
    'business.help.raise.unfunded.q':
        'Bigenda bite, intambwe ku yindi, iyo ikusanya ryanjye ritujuje?',
    'business.help.raise.unfunded.a':
        "1. Ikusanya ryawe rifungurirwa abashoramari iminsi 30, kandi ushobora gukurikirana amafaranga yiyemejwe muri porogaramu.\n2. Niba ritageze ku 100% ku munsi wa 30, rirafunga. Nta kintu wishyurwa, kandi nta mwenda ufite.\n3. Amafaranga y'abashoramari yari afashwe gusa mu dusanduku twabo, ntiyigeze akoherezwa. Buri bwiyemeze burekurwa bwose, kandi nta kiguzi gicibwa wowe cyangwa bo.\n4. Umenyeshwa ko ikusanya ryafunze.\n5. Ushobora kongera gusaba nyuma y'iminsi 60.",
    'business.help.raise.schedule.q':
        "Menya ryari ingengabihe yanjye y'ubwishyu?",
    'business.help.raise.schedule.a':
        "Mbere y'uko hagira uwiyemeza. Icyiciro ni igishoro wongeyeho inyungu yose, ugabanyije umubare w'amezi. Icyiciro cya mbere kigomba kwishyurwa ukwezi kumwe nyuma yo guhabwa amafaranga, ibindi bikishyurwa ku munsi nk'uwo w'ukwezi gukurikiyeho.\n\nUrugero, RWF 12,000,000 ku bucuruzi Bukomeye mu mezi 6 ni ku gipimo cya 14.5%, ni ukuvuga 13,740,000 yose, cyangwa 2,290,000 buri kwezi.",
    'business.help.repay.how.q': 'Nishyura nte?',
    'business.help.repay.how.a':
        "Shyira amafaranga y'icyiciro mu gasanduku k'ubucuruzi bwawe kuri Rozine. Saa 23:59 ku itariki y'ubwishyu arafatwa akagabanywa abafite inyandiko y'umwenda mu buryo bwikora.\n\nShyira amafaranga mu gasanduku uyakuye kuri konti ya banki cyangwa mobile money iri mu izina ry'ubucuruzi bwawe.",
    'business.help.repay.early.q': "Nashobora kwishyura mbere y'igihe?",
    'business.help.repay.early.a':
        "Yego. Ushobora kwishyura umwenda wose usigaye igihe icyo ari cyo cyose, maze inyandiko y'umwenda ikarangira.\n\nInyungu mwumvikanyeho ntigabanuka: abashoramari bahabwa neza amafaranga yari asigaye ateganyijwe.",
    'business.help.repay.late.q':
        'Bigenda bite, intambwe ku yindi, iyo ntashoboye kwishyura icyiciro?',
    'business.help.repay.late.a':
        "1. Tumenyeshe ako kanya ubonye ko hari ikibazo kizaza, uhereye muri iki gice cy'ubufasha.\n2. Ku itariki y'ubwishyu: saa 23:59 ibiri mu gasanduku kawe birafatwa. Ibitishyuwe biba ibirarane, hakongerwaho igihano cy'ubukererwe cya 5% by'amafaranga atishyuwe, kandi abashoramari bawe barabimenyeshwa.\n3. Guhera ku munsi wa 1: wohererezwa ibibutsa buri munsi, kandi amafaranga yose wongeyemo afatwa ako kanya.\n4. Umunsi wa 7: Rozine ivugana nawe ubwayo kandi Audit Partner wawe arakusura. Hakongerwaho igihano cya kabiri cya 5%.\n5. Umunsi wa 30: wohererezwa integuza yemewe n'amategeko, hakongerwaho igihano cya gatatu cya 5%. Ibihano by'ubukererwe ntibirenga 15% by'icyiciro, kandi byose bihabwa abashoramari bawe.\n6. Niwishyura ibyo ufitiye byose mbere y'umunsi wa 31, inyandiko yawe y'umwenda yongera kuba nzima ako kanya.\n7. Umunsi wa 31: niba hakiri ibirarane, inyandiko yawe y'umwenda iba yananiwe kwishyurwa, abashoramari bawe barabimenyeshwa, kandi kugaruza binyuze mu nkiko bigatangira hakurikijwe amategeko y'ubucuruzi y'u Rwanda. Gufata amafaranga mu gasanduku kawe birakomeza.\n\nAmatariki n'amafaranga ntibihinduka: nta kwigiza inyuma igihe cyo kwishyura kubaho.",
    'business.help.reports.monthly.q': 'Igenzura rya buri kwezi rikora gute?',
    'business.help.reports.monthly.a':
        "Buri kwezi igihe inyandiko yawe y'umwenda ikiriho, utanga inyandiko z'imari n'iz'ibikorwa by'ukwezi, Umufatanyabikorwa wawe w'igenzura akazigenzura aje aho ukorera, agashyira umukono kuri raporo itangazwa ku bashoramari bawe mbere y'umunsi w'ubwishyu.\n\nUmenyeshwa igihe raporo ifite umukono igutegereje.",
    'business.help.reports.rating.q':
        "Amanota yanjye y'imbere ya Rozine agenwa gute?",
    'business.help.reports.rating.a':
        "Ni amanota y'imbere ya Rozine ubwayo, si igipimo cy'ubushobozi bwo kwishyura gitangwa n'ikigo cyemewe gitanga ibipimo nk'ibyo. Ubucuruzi bwawe buhabwa kimwe mu byiciro bitatu: Ikomeye, Ihamye cyangwa Iri mu bibazo. Kigenwa n'uburyo bwatangajwe bukoresha amakuru yagenzuwe: igihe bumaze bukora, inyungu, ihame ry'inyungu n'ingano. Cyongera kubarwa kuri buri raporo y'ukwezi ifite umukono kandi kigatangazwa ku bafite inyandiko yawe.\n\nIcyiciro icyo ari cyo cyose gishobora gukusanya, kandi igipimo cyawe gikurikira icyiciro cyawe. Icyiciro gishya ntigihindura amasezerano y'inyandiko y'umwenda yamaze gutangwa.",
    'business.help.reports.dispute.q': 'Bigenda bite ntemeranya na raporo?',
    'business.help.reports.dispute.a':
        "Ufite amasaha 24 uhereye igihe wayihawe kugira ngo ujurire raporo ifite umukono, utanga ibisobanuro cyangwa inyandiko z'ibimenyetso zigera kuri eshanu. Igihe ubujurire bugisuzumwa, inyandiko yawe y'umwenda ihagarikwa ku isoko.\n\nNiba utajuriye ku gihe, raporo iratangazwa.",
    'business.help.fees.fees.q':
        'Ni ayahe mafaranga ya serivisi Rozine yishyuza?',
    'business.help.fees.fees.a':
        "Amafaranga ya serivisi ku gishoro cyakusanyijwe, akurwa ku mafaranga uhabwa (2% ubu, kandi ntiyishyurwa mu gihe cy'igerageza rya CMA). Nta kindi cyongerwa ku byiciro byawe: buri faranga ry'inyungu rijya ku bashoramari bawe. Iyo ikusanya rituzuye, nta cyo wishyura.\n\nBuri mafaranga agaragazwa mu RWF mbere yo kwemeza. Kubikuza nta mafaranga ya Rozine bisaba; ikiguzi cy'utanga serivisi kigaragazwa mbere.",
    'business.help.fees.funds.q': 'Mbona ryari amafaranga yakusanyijwe?',
    'business.help.fees.funds.a':
        "Iyo ikusanya ryawe rigeze ku 100% kandi amasaha 12 yo kwisubiraho ya buri mushoramari yarangiye, amafaranga, havuyemo 2% ya serivisi, yoherezwa ku bucuruzi bwawe kandi ingengabihe yawe y'ubwishyu igatangira.\n\nUmenyeshwa igihe amafaranga yoherejwe, kandi ushobora kuyabikuza kuri konti yagenzuwe iri mu izina ry'ubucuruzi bwawe.",
    'business.help.investors.who.q': 'Ni nde utera inkunga ikusanya ryanjye?',
    'business.help.investors.who.a':
        "Abashoramari bagenzuwe kuri Rozine, buri wese afite igice cy'inyandiko yawe y'umwenda, uhereye ku mafaranga make ashobora gushorwa ya RWF 5,000.\n\nNtukorana na buri umwe ukwe: Rozine igabanya buri bwishyu hagati yabo kandi ikabatangariza raporo zawe zifite umukono.",
    'business.help.investors.secondary.q': 'Isoko rya kabiri rindeba?',
    'business.help.investors.secondary.a':
        "Abashoramari bashobora kugurishanya ibyo bafite mu nyandiko yawe y'umwenda ku isoko ryo kongera kugurisha. Ibyo ntibihindura na rimwe ibyo urimo cyangwa igihe ubyishyura.\n\nIgihe inyandiko yawe y'umwenda yatinze, yananiwe kwishyurwa cyangwa iri mu mpaka, imigabane yayo ntishobora gucuruzwa.",
    'business.help.account.team.q':
        "Ni nde ushobora gukora mu izina ry'ubucuruzi bwanjye?",
    'business.help.account.team.a':
        "Umwirondoro > Uburenganzira n'inshingano bugaragaza buri muntu uri kuri konti yawe n'ibyo yemerewe gukora.\n\nOngeraho porogaramu yo kwemeza muri Umutekano wa konti kugira ngo buri kwinjira gusabe kode.",
    'business.help.account.complain.q':
        'Ikirego gikurikiranwa gute, intambwe ku yindi?',
    'business.help.account.complain.a':
        "1. Twandikire uhereye muri iki gice cy'ubufasha. Vuga ibyabaye kandi, niba bifasha, inyandiko y'umwenda, raporo cyangwa ubwishyu bireba.\n2. Ikirego cyawe gihita gihabwa nimero yacyo, kandi ushobora kugikurikirana hano.\n3. Twemeza ko twakiriye mu masaha 4.\n4. Duharanira kugikemura mu masaha 48. Niba bidashobotse, tukubwira impamvu n'igihe uzaboneraho igisubizo.\n5. Niba igisubizo cyacu kitakunyuze, saba ko ikirego cyoherezwa ku Ushinzwe kubahiriza amategeko, hanyuma ku Nama y'ubutegetsi ya Rozine.\n6. Ushobora kugeza ikirego ku Kigo gishinzwe isoko ry'imari n'imigabane (CMA) igihe icyo ari cyo cyose.",
    'business.profile.pending.terms_title': 'Biraza vuba muri porogaramu',
    'business.profile.pending.terms_body':
        "Amategeko n'amabwiriza bizasomerwa hano nibimara gutangazwa.",
    'business.profile.pending.privacy_title': 'Biraza vuba muri porogaramu',
    'business.profile.pending.privacy_body':
        "Itangazo ku ibanga ry'amakuru rizasomerwa hano nirimara gutangazwa.",
    'business.profile.sign_out': 'Sohoka',
    'business.profile.back': 'Subira ku mwirondoro',
    'business.profile.company.name': "Izina ry'ikigo",
    'business.profile.company.email': "Imeli y'ikigo",
    'business.profile.company.phone': "Telefoni y'ikigo",
    'business.profile.company.phone_placeholder': '07XX XXX XXX',
    'business.profile.company.email_hint':
        "Aho Rozine yohereza inyemezabwishyu, amatangazo n'imbonerahamwe by'ikigo.",
    'business.profile.company.address': 'Aderesi yanditswe',
    'business.profile.company.province': 'Intara',
    'business.profile.company.district': 'Akarere',
    'business.profile.company.sector': 'Umurenge',
    'business.profile.company.cell': 'Akagari',
    'business.profile.company.street': 'Umuhanda',
    'business.profile.company.choose': 'Hitamo…',
    'business.profile.company.sector_placeholder': "Izina ry'umurenge",
    'business.profile.company.cell_placeholder': "Izina ry'akagari",
    'business.profile.company.save': 'Bika impinduka',
    'business.profile.company.saving': 'Birabikwa…',
    'business.profile.company.saved': "Amakuru y'ikigo yabitswe",
    'business.profile.records.certificate': 'Icyemezo cya RDB',
    'business.profile.records.expired_notice':
        'Icyemezo cya RDB cyarangiye. Ohereza igishya kugira ngo ukomeze gukusanya.',
    'business.profile.records.number': "Nomero y'icyemezo",
    'business.profile.records.status': 'Uko gihagaze',
    'business.profile.records.status_verified': 'Cyemejwe',
    'business.profile.records.status_expired': 'Cyarangiye',
    'business.profile.records.expires': 'Kizarangira',
    'business.profile.records.no_expiry': 'Nta gihe kirangirira',
    'business.profile.records.signatories': 'Abashyira umukono',
    'business.profile.records.mandate':
        '{count} ku bubasha · hakenewe {required}+',
    'business.profile.registration.title': 'Ibyanditswe',
    'business.profile.registration.established': 'Cyashinzwe',
    'business.profile.registration.note':
        "Bivuye ku iyandikwa n'ububasha byawe byemejwe. Bihinduka gusa iyo Rozine yemeje inyandiko nshya.",
    'business.profile.registration.people': 'Abari ku bubasha',
    'business.profile.registration.required': 'Agomba gushyiraho umukono',
    'business.profile.registration.role.owner': "Nyir'ikigo",
    'business.profile.registration.role.beneficial_owner': "Nyir'inyungu",
    'business.profile.registration.role.controller': 'Ugenzura',
    'business.profile.registration.role.director': 'Umuyobozi',
    'business.profile.registration.role.signatory': 'Ushyiraho umukono',
    'business.profile.registration.role.representative': 'Uhagarariye',
    'business.profile.linked.unlink': 'Kuraho',
    'business.profile.linked.unlink_named': 'Kuraho {name}',
    'business.profile.linked.add': '+ Huza konti yakiriraho',
    'business.profile.linked.none':
        'Nta konti irahuzwa. Huza imwe kugira ngo ushyireho kandi ubikuze amafaranga.',
    'business.profile.linked.closed':
        'Nta konti irahuzwa. Rozine ntirafungura konti zo kwakiriraho amafaranga ku bigo, bityo nta cyo usabwa gukora ubu. Amafaranga yawe aguma mu gikapu cyawe mu mutekano, kandi uzashobora guhuza hano konti iri mu izina ry’ikigo nibimara gufungurwa.',
    'business.profile.linked.not_permitted':
        'Nta konti irahuzwa. Umusinyi ufite uburenganzira bwo kubikuza ku kigo ni we wenyine ushobora guhuza konti yo kwakiriraho amafaranga. Saba umwe muri bo ayihuze hano.',
    'business.profile.linked.ask_support':
        'Ufite ikibazo? Baza ubufasha bwa Rozine.',
    'business.profile.linked.footnote':
        "Hahuzwa gusa konti iri mu izina ryanditswe ry'ubucuruzi. Amafaranga abikujwe ajya gusa kuri konti ihujwe.",

    'admin.auth.head_title': 'Injira',
    'admin.auth.title': 'Injira',
    'admin.auth.subtitle':
        "Ni iby'abakozi gusa. Buri gikorwa cyandikwa mu bubiko bw'igenzura.",
    'admin.auth.email_label': "Imeli y'akazi",
    'admin.auth.email_placeholder': 'wowe@rozine.com',
    'admin.auth.password_label': "Ijambo ry'ibanga",
    'admin.auth.password_placeholder': '••••••••',
    'admin.auth.submit': 'Injira muri konsole',
    'admin.auth.submitting': 'Birimo kwinjira…',
    'admin.auth.back': '← Subira kuri porogaramu zose',
    'admin.nav.label': 'Kugenda muri konsole',
    'admin.nav.related': 'Amapaji ari munsi ya {title}',
    'admin.market.title': "Igenzura ry'igurisha rya kabiri",
    'admin.market.state.open':
        'Igurisha rya kabiri rirafunguye. Guhagarika bihagarika amatangazo yose afunguye kandi birekura ibyafashwe. Impamvu irabikwa kandi ikerekwa abo bireba.',
    'admin.market.state.halted':
        'Isoko ryose ryahagaritswe. Nta kigurishwa kugeza ihagarikwa rikuweho.',
    'admin.market.state.off':
        'Igurisha rya kabiri ntirikora. Guhagarika no guhagarika amatangazo biranga kugeza rifunguwe.',
    'admin.market.halt_market': 'Hagarika isoko ryose',
    'admin.market.halt_note': "Hagarika inyandiko y'umwenda",
    'admin.market.halt_note_label': 'Hagarika igurisha rya {note}',
    'admin.market.lift': 'Kuraho ihagarikwa',
    'admin.market.lift_label': 'Kuraho ihagarikwa kuri {scope}',
    'admin.market.cancel': 'Hagarika itangazo',
    'admin.market.cancel_label': 'Hagarika itangazo kuri {note}',
    'admin.market.whole_market': 'Isoko ryose',
    'admin.market.halts.title': 'Ihagarikwa riri mu bikorwa',
    'admin.market.halts.table': 'Ihagarikwa riri mu bikorwa',
    'admin.market.halts.empty': 'Nta hagarikwa riri mu bikorwa.',
    'admin.market.listings.title': 'Amatangazo afunguye',
    'admin.market.listings.table': "Amatangazo y'igurisha afunguye",
    'admin.market.listings.empty': 'Nta tangazo rifunguye.',
    'admin.market.state.simulated':
        "Igurisha rya kabiri rikorera mu igerageza ry'amafaranga rya staging. Guhagarika bihagarika amatangazo yose afunguye bireba kandi bikarekura ibyafashwe. Abo bireba babwirwa impamvu muri porogaramu no kuri imeri.",
    'admin.market.notes.title': "Inyandiko z'umwenda zatanzwe",
    'admin.market.notes.table': "Inyandiko z'umwenda zatanzwe",
    'admin.market.notes.explain':
        "Hagarika igurisha ry'inyandiko y'umwenda imwe, yaba ifite itangazo rifunguye cyangwa itarifite.",
    'admin.market.notes.empty': "Nta nyandiko y'umwenda yari yatangwa.",
    'admin.market.notes.halted': 'Byahagaritswe',
    'admin.market.activity.label': "Ibikorwa by'igurisha ku munsi",
    'admin.market.activity.day': {
        one: '{day}: igurisha {count} rifite agaciro ka {value}',
        other: '{day}: amagurisha {count} afite agaciro ka {value}',
    },
    'admin.market.trades.title': 'Ubucuruzi buheruka',
    'admin.market.trades.table': 'Ubucuruzi buheruka',
    'admin.market.trades.summary': {
        one: 'Ubucuruzi {count} kugeza ubu. Ugurisha yishyuye {fees} by’amafaranga yo kongera kugurisha, ari yo Imari yerekana.',
        other: 'Ubucuruzi {count} kugeza ubu. Abagurisha bishyuye {fees} by’amafaranga yo kongera kugurisha, ari yo Imari yerekana.',
    },
    'admin.market.trades.empty':
        'Nta bucuruzi bwo kongera kugurisha burarangira.',
    'admin.market.col.units_traded': 'Imigabane',
    'admin.market.col.gross': 'Agaciro',
    'admin.market.col.seller_fee': 'Amafaranga y’ugurisha',
    'admin.market.col.settled_at': 'Byarangiye',
    'admin.market.col.scope': 'Bireba',
    'admin.market.col.reason': 'Impamvu',
    'admin.market.col.halted_at': 'Byahagaritswe',
    'admin.market.col.note': "Inyandiko y'umwenda",
    'admin.market.col.units': 'Ibice bisigaye',
    'admin.market.col.price': 'Igiciro ku gice',
    'admin.market.col.expires_at': 'Birangira',
    'admin.market.col.actions': 'Ibikorwa',
    'admin.market.stage.placeholder':
        'Kubera iki? Birabikwa kandi bikerekwa abo bireba.',
    'admin.market.stage.halt_market.title': "Hagarika isoko ryose ry'igurisha",
    'admin.market.stage.halt_market.body':
        'Amatangazo yose afunguye arahagarikwa burundu kandi ibyafashwe byose birarekurwa. Nta kigaruka iyo ihagarikwa rikuweho.',
    'admin.market.stage.halt_market.cta': 'Hagarika isoko',
    'admin.market.stage.halt_note.title': 'Hagarika igurisha rya {note}',
    'admin.market.stage.halt_note.body':
        "Amatangazo yose afunguye kuri iyi nyandiko y'umwenda arahagarikwa burundu kandi ibyayo byafashwe birarekurwa. Isoko risigaye rirakomeza.",
    'admin.market.stage.halt_note.cta': "Hagarika inyandiko y'umwenda",
    'admin.market.stage.lift.title': 'Kuraho ihagarikwa kuri {scope}',
    'admin.market.stage.lift.body':
        'Igurisha rishobora kongera gutangira. Amatangazo yahagaritswe aguma ahagaritswe.',
    'admin.market.stage.lift.cta': 'Kuraho ihagarikwa',
    'admin.market.stage.cancel.title': 'Hagarika itangazo kuri {note}',
    'admin.market.stage.cancel.body':
        "Ugurisha abona impamvu yawe. Itangazo rifite ibyafashwe n'umuguzi ntirishobora guhagarikwa kugeza birangiye.",
    'admin.market.stage.cancel.cta': 'Hagarika itangazo',
    'admin.nav.open_menu': 'Fungura urutonde',
    'admin.nav.close_menu': 'Funga urutonde',
    'admin.nav.all_apps': '← Porogaramu zose',
    'admin.nav.group.operations': 'Ibikorwa',
    'admin.nav.group.people': 'Abantu',
    'admin.nav.group.money': 'Amafaranga n’amasoko',
    'admin.nav.group.platform': 'Urubuga',
    'admin.nav.notes': "Inyandiko z'umwenda",
    'admin.section.notes.title': "Inyandiko z'umwenda",
    'admin.section.notes.subtitle':
        "Inyandiko z'umwenda zose zatanzwe kuri Rozine",
    'admin.section.notes.search':
        "Shakisha inyandiko y'umwenda ukoresheje ikigo cyangwa nimero yayo…",
    'admin.nav.market_balance': "Iringaniza ry'isoko",
    'admin.section.market_balance.title': "Iringaniza ry'isoko",
    'admin.section.market_balance.subtitle':
        "Niba amafaranga y'abashoramari n'ubusabe bw'ubucuruzi biringaniye, n'icyo gukora. Bibarwa buri munsi saa 06:00 z'i Kigali.",
    'admin.section.market_balance.search': 'Shakisha',
    'admin.market_balance.empty':
        "Iringaniza rya mbere ribarwa saa 06:00 z'i Kigali.",
    'admin.market_balance.calculated': 'Byabazwe {when}',
    'admin.market_balance.balance': "Iringaniza ry'isoko",
    'admin.market_balance.no_raises': 'Nta busabe buteganyijwe',
    'admin.market_balance.usable':
        "{usable} akoreshwa ku {approved} by'ubusabe bwemejwe butarafungurwa (ibyifuzo bitegereje gutangazwa n'ubusabe buteganyijwe, mu minsi 30 iri imbere)",
    'admin.market_balance.means.not_enough':
        "Amafaranga y'abashoramari ntahagije. Ongera amafaranga abikwa; ubusabe buteganyirizwa igihe; kwakira ubucuruzi bikurikiza igihe cyo gutegereza.",
    'admin.market_balance.means.tight':
        'Amafaranga ari make. Gabanya umuvuduko wo kwakira ubucuruzi, ushishikarize abashoramari kubitsa.',
    'admin.market_balance.means.healthy':
        'Biri neza: amafaranga aruta gato ubusabe. Imikorere isanzwe, aho tugamije.',
    'admin.market_balance.means.waiting':
        'Amafaranga ategereje. Ihutisha kwakira ubucuruzi, ugabanye kwamamaza ku bashoramari.',
    'admin.market_balance.means.too_much':
        "Amafaranga menshi ategereje. Nk'umuhondo, wongeyeho isuzuma ry'ubuyobozi mu masaha 48. Amategeko y'inguzanyo ntoroshywa.",
    'admin.market_balance.means.nothing':
        "Nta mafaranga y'abashoramari ateguye kandi nta busabe buteganyijwe.",
    'admin.market_balance.queue_wait': 'Igihe cyo gutegereza',
    'admin.market_balance.queue_days': {
        one: 'Umunsi {count}',
        other: 'Iminsi {count}',
    },
    'admin.market_balance.queue_unknown': 'Ntikiramenyekana',
    'admin.market_balance.queue.green':
        'Kwakira bikomeje: ubusabe buheruka kwemezwa bufungurwa mu minsi 2.',
    'admin.market_balance.queue.amber':
        "Hagati y'iminsi 2 na 5: kwakira bikomeje, ubucuruzi bwahagaritswe bukomeza guhagarara.",
    'admin.market_balance.queue.red':
        "Hejuru y'iminsi 5: kwakira birahagarara, ubucuruzi bushya bujya ku rutonde rwo gutegereza.",
    'admin.market_balance.queue.none':
        'Itariki yo gufungura ubusabe buheruka kwemezwa ntiramenyekana.',
    'admin.market_balance.idle': 'Amafaranga adakora',
    'admin.market_balance.idle_days':
        'Iminsi {average} ugereranyije · {p90} kuri 90%',
    'admin.market_balance.idle_none': 'Nta mafaranga ategereje',
    'admin.market_balance.idle.green':
        'Amafaranga ashorwa mu minsi 7 tugamije ugereranyije.',
    'admin.market_balance.idle.amber':
        'Amafaranga ategereza kurenza iminsi 7 tugamije.',
    'admin.market_balance.idle.red':
        'Amafaranga ategereza inshuro zirenze ebyiri iminsi 7 tugamije.',
    'admin.market_balance.idle.none':
        'Nta mafaranga yo gushora mu buryo bwikora ategereje.',
    'admin.market_balance.distressed': 'Umwanya wa Distressed',
    'admin.market_balance.distressed_value':
        '{room} umwanya · {scheduled} biteganyijwe',
    'admin.market_balance.distressed.green':
        'Ubusabe bwa Distressed bujya neza mu byo abashoramari bashobora gufata.',
    'admin.market_balance.distressed.amber':
        'Ubusabe bwa Distressed bukoresha umwanya munini.',
    'admin.market_balance.distressed.red':
        'Ubusabe bwa Distressed burenze ibyo abashoramari bashobora gufata: ntuteganye ubundi.',
    'admin.market_balance.distressed.none':
        'Nta mwanya wa Distressed kandi nta na kimwe giteganyijwe.',
    'admin.market_balance.status.red': 'Umutuku',
    'admin.market_balance.status.amber': 'Umuhondo',
    'admin.market_balance.status.green': 'Icyatsi',
    'admin.market_balance.status.none': 'Nta gipimo',
    'admin.market_balance.fact.counted': {
        one: 'Umushoramari {count} ufite amafaranga yikora abarwa',
        other: 'Abashoramari {count} bafite amafaranga yikora abarwa',
    },
    'admin.market_balance.fact.switched_on': {
        one: '{count} ufite ishoramari ryikora',
        other: '{count} bafite ishoramari ryikora',
    },
    'admin.market_balance.fact.ready': '{ready} biteguye',
    'admin.market_balance.fact.released': {
        one: 'Icyifuzo {count} gitegereje gutangazwa',
        other: 'Ibyifuzo {count} bitegereje gutangazwa',
    },
    'admin.market_balance.fact.scheduled': {
        one: 'Ubusabe {count} buteganyijwe',
        other: 'Ubusabe {count} buteganyijwe',
    },
    'admin.market_balance.left_out': 'Basigaye inyuma: {reasons}',
    'admin.market_balance.left_out.frozen': {
        one: '{count} wahagaritswe',
        other: '{count} bahagaritswe',
    },
    'admin.market_balance.left_out.unacknowledged': {
        one: '{count} utaremeje ingaruka vuba',
        other: '{count} bataremeje ingaruka vuba',
    },
    'admin.market_balance.left_out.wallet_inactive': {
        one: '{count} ufite konti idakora',
        other: '{count} bafite konti idakora',
    },
    'admin.market_balance.breakdown': "Ukurikije ikirango n'igihe",
    'admin.market_balance.col.group': 'Ubusabe',
    'admin.market_balance.col.usable': 'Amafaranga akoreshwa',
    'admin.market_balance.col.approved': 'Ubusabe bwemejwe',
    'admin.market_balance.col.balance': 'Iringaniza',
    'admin.market_balance.label.strong': 'Strong',
    'admin.market_balance.label.stable': 'Stable',
    'admin.market_balance.label.distressed': 'Distressed',
    'admin.market_balance.term': 'Amezi {months}',
    'admin.market_balance.trend': 'Ibyumweru 12 bishize',
    'admin.market_balance.col.week': 'Icyumweru cya',
    'admin.market_balance.col.queue_wait': 'Gutegereza (iminsi)',
    'admin.market_balance.col.idle': 'Amafaranga adakora (iminsi)',
    'admin.market_balance.col.distressed_room': 'Umwanya wa Distressed',
    'admin.market_balance.not_measured': '—',
    'admin.nav.primary_market': "Isoko ry'ibanze",
    'admin.section.primary_market.title': "Igenzura ry'isoko ry'ibanze",
    'admin.section.primary_market.subtitle':
        "Kugenzura ikusanya ry'amafaranga rikomeje",
    'admin.section.primary_market.search':
        "Shakisha ishoramari ukoresheje ikigo cyangwa inyandiko y'umwenda…",
    'admin.nav.secondary_market': 'Isoko rya kabiri',
    'admin.section.secondary_market.title': "Igenzura ry'isoko rya kabiri",
    'admin.section.secondary_market.subtitle': 'Kugenzura ubucuruzi',
    'admin.section.secondary_market.search':
        "Shakisha itegeko ukoresheje inyandiko y'umwenda cyangwa umushoramari…",
    'admin.nav.risk': "Ikigo cy'ingaruka",
    'admin.section.risk.title': "Ikigo cy'ingaruka",
    'admin.section.risk.subtitle': 'Gucunga ingaruka ku rubuga rwose',
    'admin.section.risk.search':
        "Shakisha inyandiko z'umwenda ziri mu kaga ukoresheje ikigo…",
    'admin.nav.compliance': 'Kubahiriza amategeko',
    'admin.section.compliance.title': 'Ikibaho cyo kubahiriza amategeko',
    'admin.section.compliance.subtitle': "Igenzura rya KYC, AML n'amabwiriza",
    'admin.section.compliance.search':
        'Shakisha dosiye ukoresheje izina cyangwa nimero…',
    'admin.nav.payments': 'Ubwishyu',
    'admin.section.payments.title': "Ikigo cy'ubwishyu",
    'admin.section.payments.subtitle': 'Uko amafaranga agenda ku rubuga',
    'admin.section.payments.search': 'Shakisha ubwishyu…',
    'admin.nav.ratings': 'Amanota',
    'admin.section.ratings.title': 'Amanota',
    'admin.section.ratings.subtitle':
        "Ibyiciro biriho, ibyabihinduye n'uburemere bubiri inyuma",
    'admin.section.ratings.search': 'Shakisha ibigo…',
    'admin.nav.deferrals': 'Gusubika',
    'admin.section.deferrals.title': 'Gusubika',
    'admin.section.deferrals.subtitle':
        'Ubusabe bwo kwimura itariki yo kwishyura',
    'admin.section.deferrals.search':
        "Shakisha ubusabe ukoresheje ikigo cyangwa inyandiko y'umwenda…",
    'admin.nav.plus': 'Rozine Plus',
    'admin.section.plus.title': 'Rozine Plus',
    'admin.section.plus.subtitle':
        "Kwiyandikisha n'amabwiriza ahoraho bikoresha",
    'admin.section.plus.search': 'Shakisha umunyamuryango ukoresheje izina…',
    'admin.nav.finance': 'Imari',
    'admin.section.finance.title': "Ikibaho cy'imari",
    'admin.section.finance.subtitle':
        "Buri nkomoko y'amafaranga n'igitabo cy'imari",
    'admin.section.finance.search':
        "Shakisha mu gitabo cy'imari ukoresheje ubwoko, uruhande, nimero…",
    'admin.nav.messaging': 'Ubutumwa',
    'admin.section.messaging.title': "Ubutumwa n'ibikora ubwabyo",
    'admin.section.messaging.subtitle':
        "Amategeko agena igihe, impamvu n'uburyo buri butumwa bwoherezwa",
    'admin.section.messaging.search': 'Shakisha ubutumwa…',
    'admin.nav.academies': 'Amasomo',
    'admin.section.academies.title': 'Amasomo',
    'admin.section.academies.subtitle':
        "Amasomo n'amanota by'amashuri y'abashoramari, ibigo n'abagenzuzi",
    'admin.section.academies.search': 'Shakisha isomo…',
    'admin.nav.app_control': 'Igenzura rya porogaramu',
    'admin.section.app_control.title': 'Igenzura rya porogaramu',
    'admin.section.app_control.subtitle':
        "Ibiri muri porogaramu z'abashoramari, ibigo n'abagenzuzi byose",
    'admin.section.app_control.search':
        'Shakisha ibigo ukoresheje izina cyangwa ubwoko…',
    'admin.nav.policies': 'Politiki',
    'admin.section.policies.title': "Politiki n'amategeko",
    'admin.section.policies.subtitle': 'Amategeko yose agenga urusobe',
    'admin.section.policies.search':
        'Shakisha amategeko ukoresheje izina cyangwa ibisobanuro…',
    'admin.nav.map_perks': 'Ikarita, imenyesha n’inyungu',
    'admin.section.map_perks.title': 'Ikarita, imenyesha n’inyungu',
    'admin.section.map_perks.subtitle':
        'Niba ikarita, imenyesha ry’aho uri hafi n’inyungu bigarura abashoramari. Imibare rusange gusa; nta hantu umushoramari ari habikwa.',
    'admin.section.map_perks.search': 'Shakisha',
    'admin.map_perks.weeks': 'Ibyumweru 8 bishize',
    'admin.map_perks.col.week': 'Icyumweru cyo ku',
    'admin.map_perks.col.map_users': 'Abakoresheje ikarita',
    'admin.map_perks.col.raising': 'Bakoresheje “Birakusanya”',
    'admin.map_perks.col.map_investments': 'Ishoramari ryavuye ku ikarita',
    'admin.map_perks.col.alerts_sent': 'Imenyesha ryoherejwe',
    'admin.map_perks.col.alerts_opened': 'Imenyesha ryafunguwe',
    'admin.map_perks.col.perk_after_alert':
        'Inyungu zakoreshejwe mu masaha 2 nyuma y’imenyesha',
    'admin.map_perks.alerts_on': 'Abashoramari bafunguye imenyesha',
    'admin.map_perks.alerts_on_sub':
        "{on} muri {investors} bafite inyandiko y'umwenda",
    'admin.map_perks.offering': 'Ubucuruzi butanga inyungu',
    'admin.map_perks.paused': 'Inyungu zahagaritswe uku kwezi',
    'admin.map_perks.ended': 'Inyungu zarangiye',
    'admin.map_perks.months': 'Ikoreshwa n’ibirego by’inyungu',
    'admin.map_perks.col.month': 'Ukwezi',
    'admin.map_perks.col.uses': 'Ikoreshwa',
    'admin.map_perks.col.claims': 'Ibirego',
    'admin.map_perks.col.upheld': 'Byemejwe',
    'admin.map_perks.upheld_share':
        '{upheld} muri {decided} byafashweho icyemezo',
    'admin.map_perks.costs':
        'Igiciro cy’inyungu uku kwezi ugereranyije n’urugero',
    'admin.map_perks.col.business': 'Ubucuruzi',
    'admin.map_perks.col.cost': 'Igiciro ntarengwa',
    'admin.map_perks.col.limit': 'Urugero rushoboka',
    'admin.map_perks.over': 'Byarenze urugero',
    'admin.map_perks.within': 'Biri mu rugero',
    'admin.map_perks.costs_empty': 'Nta bucuruzi buratanga inyungu ikora.',
    'admin.map_perks.privacy':
        'Nta paji y’ubuyobozi yerekana aho umushoramari ari. Imenyesha ribika gusa ubucuruzi n’igihe.',
    'admin.nav.raise_flow': 'Imigendekere y’ubukusanya',
    'admin.section.raise_flow.title': 'Imigendekere y’ubukusanya',
    'admin.section.raise_flow.subtitle':
        'Uko ubukusanya bwuzura vuba n’uko amafaranga atangwa, n’aho bitinda',
    'admin.section.raise_flow.search': 'Shakisha',
    'admin.raise_flow.window':
        'Ubukusanya bwashyizwe ahagaragara mu byumweru {weeks} bishize. Buri mubare ukomoka ku bukusanya buri hepfo.',
    'admin.raise_flow.none': '—',
    'admin.raise_flow.hours': 'amasaha {hours}',
    'admin.raise_flow.days': 'iminsi {days}',
    'admin.raise_flow.to_disbursement':
        'Kuva bushyizwe ahagaragara kugeza amafaranga atanzwe, hagati',
    'admin.raise_flow.to_disbursement_sub':
        'Ijanisha rya 90: {p90} · intego amasaha {target}',
    'admin.raise_flow.at_once': 'Bwafunguwe ako kanya',
    'admin.raise_flow.at_once_sub':
        'Bwateganyijwe {scheduled} · gutinda hagati {delay}',
    'admin.raise_flow.at_once_sub_none_scheduled':
        'Bwateganyijwe {scheduled} · nta busabe bwategereje',
    'admin.raise_flow.automatic': 'Bwuzujwe n’ishoramari ryikora',
    'admin.raise_flow.automatic_sub':
        'Intoki {manual} · abashoramari b’intoki bafashe {taken} by’igice basigiwe',
    'admin.raise_flow.automatic_sub_manual_only':
        'Intoki {manual} · nta gushora kwikora kurabaho muri ubu busabe',
    'admin.raise_flow.oldest': 'Amafaranga amaze igihe kirekire ku murongo',
    'admin.raise_flow.oldest_sub': 'Igihe amaze ategereje gushorwa',
    'admin.raise_flow.standby': 'Ubukusanya bwakoresheje ububiko',
    'admin.raise_flow.standby_sub':
        'Ubukusanya {raises} bufite ububiko · inshuro {rounds} zo kuzuza · bwabitswe {held} ugereranyije',
    'admin.raise_flow.cancelled':
        'Ibyemezo byikora byahagaritswe mu gihe cyo gutekereza',
    'admin.raise_flow.cancelled_sub':
        '{automatic} byikora · intoki {manual} ({manual_count})',
    'admin.raise_flow.unfilled': 'Ubukusanya butuzuye nyuma y’umunsi wa 30',
    'admin.raise_flow.unfilled_sub': 'Intego: nta na bumwe',
    'admin.raise_flow.waitlist': 'Urutonde rw’ubucuruzi rutegereje',
    'admin.raise_flow.waitlist_empty': 'Nta bucuruzi butegereje',
    'admin.raise_flow.waitlist_sub':
        'Igihe kirekire cyo gutegereza iminsi {days} · abazarekurwa ku wa {dates}',
    'admin.raise_flow.raises': 'Ubukusanya bwavuyemo imibare',
    'admin.raise_flow.empty':
        'Nta bukusanya bwashyizwe ahagaragara muri iki gihe.',
    'admin.raise_flow.col.business': 'Ubucuruzi',
    'admin.raise_flow.col.listed': 'Bwashyizwe ahagaragara',
    'admin.raise_flow.col.opening': 'Igenzura ryo gufungura',
    'admin.raise_flow.col.to_disbursement': 'Kugeza amafaranga atanzwe',
    'admin.raise_flow.col.automatic': 'Byikora',
    'admin.raise_flow.col.manual': 'Intoki',
    'admin.raise_flow.col.taken': 'Umugabane w’intoki wafashwe',
    'admin.raise_flow.col.standby': 'Kuzuza n’ububiko',
    'admin.raise_flow.col.cancelled': 'Byahagaritswe mu gutekereza',
    'admin.raise_flow.cancelled_of': '{cancelled} kuri {commitments}',
    'admin.raise_flow.opened_at_once': 'Bwafunguwe ako kanya',
    'admin.raise_flow.scheduled_after':
        'Bwateganyijwe, bufungurwa nyuma ya {delay}',
    'admin.raise_flow.past_day_limit': 'Nyuma y’umunsi wa 30',
    'admin.raise_flow.not_disbursed': 'Ntarahabwa amafaranga',
    'admin.nav.sandbox_measures': 'Ibipimo bya sandbox',
    'admin.section.sandbox_measures.title': 'Ibipimo bya sandbox',
    'admin.section.sandbox_measures.subtitle':
        'Buri gipimo cyasezeranyijwe CMA, n’intego yacyo n’uko gihinduka',
    'admin.section.sandbox_measures.search': 'Shakisha',
    'admin.cma_alerts.title': 'Imenyesha rijya kuri CMA',
    'admin.cma_alerts.caption':
        "Rizamurwa ubwaryo iyo igihe cy'umugenzuzi kirenze, habonetse icyuho mu ihuza ry'amafaranga cyangwa isoko rihagaritswe. Ibirarane bijya kuri CMA muri raporo za buri kwezi n'iza buri gihembwe.",
    'admin.cma_alerts.empty': 'Nta menyesha ryazamuwe',
    'admin.cma_alerts.col.trigger': 'Icyabiteye',
    'admin.cma_alerts.col.summary': 'Ibyabaye',
    'admin.cma_alerts.col.raised': 'Igihe ryazamuriwe',
    'admin.cma_alerts.col.delivery': 'Kohereza',
    'admin.cma_alerts.trigger.cpa_deadline_missed':
        "Igihe cy'umugenzuzi cyarenze",
    'admin.cma_alerts.trigger.reconciliation_break': 'Icyuho mu ihuza',
    'admin.cma_alerts.trigger.market_halted': 'Isoko ryahagaritswe',
    'admin.cma_alerts.outbox': 'Ritegereje koherezwa',
    'admin.cma_alerts.delivered': 'Ryoherejwe {time}',
    'admin.sandbox_measures.week':
        'Icyumweru cyo ku wa {week}, bibarwa buri munsi saa 06:00 z’i Kigali. Buri gipimo kigaragaza igihe kireba. Raporo ya buri kwezi ya CMA ikoresha iyi mibare.',
    'admin.sandbox_measures.not_yet':
        'Ntibirapimwa. Ibarura rya mbere ni saa 06:00 z’i Kigali.',
    'admin.sandbox_measures.table': 'Ibipimo byasezeranyijwe CMA',
    'admin.sandbox_measures.col.measure': 'Igipimo',
    'admin.sandbox_measures.col.target': 'Intego',
    'admin.sandbox_measures.col.value': 'Ubu',
    'admin.sandbox_measures.col.trend': 'Ibyumweru 12',
    'admin.sandbox_measures.none': '—',
    'admin.sandbox_measures.unit.hours': 'amasaha {value}',
    'admin.sandbox_measures.unit.percent': '{value}%',
    'admin.sandbox_measures.unit.points': {
        one: 'inota {value}',
        other: 'amanota {value}',
    },
    'admin.sandbox_measures.unit.count': '{value}',
    'admin.sandbox_measures.compare.at_most': '{target} cyangwa munsi',
    'admin.sandbox_measures.compare.at_least': 'Nibura {target}',
    'admin.sandbox_measures.compare.below': 'Munsi ya {target}',
    'admin.sandbox_measures.compare.above': 'Hejuru ya {target}',
    'admin.sandbox_measures.compare.exactly': '{target}',
    'admin.sandbox_measures.status.green': 'Intego yagezweho',
    'admin.sandbox_measures.status.red': 'Intego ntiyagezweho',
    'admin.sandbox_measures.trend_label': '{measure}, ibyumweru 12 bishize',
    'admin.sandbox_measures.measure.listing_to_disbursement':
        'Igihe cyo hagati kuva gushyirwa ahagaragara kugeza amafaranga atanzwe',
    'admin.sandbox_measures.measure.repeat_after_on_time':
        'Ubucuruzi bwishyura ku gihe bwongera gukusanya',
    'admin.sandbox_measures.measure.small_first_investment':
        'Abashoramari bashoye bwa mbere RWF 50,000 cyangwa munsi',
    'admin.sandbox_measures.measure.automatic_money_share':
        'Amafaranga yakusanyijwe n’ishoramari ryikora',
    'admin.sandbox_measures.measure.automatic_kept_on':
        'Abashoramari bagifite ishoramari ryikora nyuma y’amezi 3',
    'admin.sandbox_measures.measure.par30': 'PAR30',
    'admin.sandbox_measures.measure.return_vs_table':
        'Inyungu yakiriwe ugereranyije n’igipimo cy’imbonerahamwe',
    'admin.sandbox_measures.measure.withdrawal_complaints_upheld':
        'Ibirego byemejwe: icyemezo kitashoboraga gukurwaho ku gihe',
    'admin.sandbox_measures.measure.resale_fill':
        "Igihe cyo hagati cyo kugurisha, inyandiko z'umwenda Strong na Stable",
    'admin.sandbox_measures.measure.prospectus_corrections':
        'Prospectus zakeneye gukosora imibare y’umwimerere',
    'admin.sandbox_measures.measure.retail_concentration':
        'Abashoramari bato bafite nibura 25% mu bucuruzi bumwe nyuma y’amezi 6',
    'admin.sandbox_measures.measure.label_kept':
        'Ubucuruzi bugumana cyangwa buzamura ikirango cyabwo',
    'admin.sandbox_measures.measure.above_capacity':
        "Inyandiko z'umwenda zatanzwe hejuru y’ubushobozi bwemejwe",
    'admin.sandbox_measures.measure.cpa_on_time':
        'Igenzura rya buri kwezi rya CPA ku gihe',
    'admin.sandbox_measures.measure.reconciliation_variance':
        'Itandukaniro rikomeye mu guhuza konti buri munsi, iminsi 30 ishize',
    'admin.sandbox_measures.measure.complaints_48h':
        'Ibirego byakemuwe mu masaha 48',
    'admin.sandbox_measures.reason.no_completed_payouts':
        "Bizapimwa iyishyurwa ry’abashoramari nirimara kwandikwa ku nyandiko z'umwenda zarangiye.",
    'admin.sandbox_measures.reason.complaints_have_no_topic':
        'Ibirego ntibirandika ingingo, bityo ntibishobora kubarwa.',
    'admin.sandbox_measures.reason.no_label_history':
        'Bizapimwa ubucuruzi nibumara kugira isuzuma rya kabiri ryo kugereranya.',
    'admin.sandbox_measures.reason.checked_at_signing':
        "Gusinya byanga inyandiko y'umwenda irenze ubushobozi bwemejwe; ntibirabarwa ukwabyo.",
    'admin.sandbox_measures.reason.no_monthly_due_dates':
        'Amatariki y’igenzura rya buri kwezi ntaranditswe.',
    'admin.sandbox_measures.trend_first': 'Icyumweru cya mbere',
    'admin.sandbox_measures.window.weeks_12': 'Ibyumweru 12 bishize',
    'admin.sandbox_measures.window.all_time': 'Kuva mu ntangiriro',
    'admin.sandbox_measures.window.now': 'Kugeza uyu munsi',
    'admin.sandbox_measures.window.days_30': 'Iminsi 30 ishize',
    'admin.sandbox_measures.reason.no_disbursement':
        'Nta bushorabikorwa bwatanzwe mu byumweru 12 bishize.',
    'admin.sandbox_measures.reason.no_on_time_note':
        "Nta bucuruzi buraishyura inyandiko y'umwenda ku gihe.",
    'admin.sandbox_measures.reason.no_investment':
        'Nta mushoramari urashora bwa mbere.',
    'admin.sandbox_measures.reason.no_commitment':
        'Nta busezerano bwemejwe mu byumweru 12 bishize.',
    'admin.sandbox_measures.reason.no_investor_3_months':
        'Nta mushoramari umaze amezi 3 akoresha ishoramari ryikora.',
    'admin.sandbox_measures.reason.no_loan_book':
        "Nta nyandiko y'umwenda iratangira kwishyurwa.",
    'admin.sandbox_measures.reason.no_resale':
        'Nta guhererekanya kwa Strong cyangwa Stable kwagurishijwe mu byumweru 12 bishize.',
    'admin.sandbox_measures.reason.no_signed_prospectus':
        'Nta prospectus irashyirwaho umukono.',
    'admin.sandbox_measures.reason.no_investor_6_months':
        "Nta mushoramari usanzwe umaze amezi 6 afite inyandiko z'umwenda.",
    'admin.sandbox_measures.reason.no_reconciled_day':
        'Nta munsi urahuzwa: konti ntiziratangazwa.',
    'admin.sandbox_measures.reason.no_complaint_due':
        'Nta kirego cyo mu byumweru 12 bishize kiragera ku masaha 48 cyangwa ngo gikemurwe.',
    'admin.nav.system_health': 'Ubuzima bwa sisitemu',
    'admin.section.system_health.title': 'Ubuzima bwa sisitemu',
    'admin.section.system_health.subtitle':
        "Kugenzura ibimenyetso by'urusobe, hamwe n'inama",
    'admin.section.system_health.search':
        'Shakisha ikimenyetso ukoresheje izina cyangwa uko gihagaze…',
    'admin.nav.engines': 'Moteri',
    'admin.section.engines.title': 'Moteri',
    'admin.section.engines.subtitle':
        "Uko urubuga rufata ibyemezo: ingano, kongera gutera inkunga, umurongo, imbibi z'abafatanyabikorwa, igabana rya CPA n'imirongo y'igihombo",
    'admin.section.engines.search': 'Shakisha ibyinjizwa…',
    'admin.design.tabs': 'Ibice bya {section}',
    'admin.design.col.note': "Inyandiko y'umwenda",
    'admin.design.col.issuer': 'Uwayitanze',
    'admin.design.col.state': 'Imiterere',
    'admin.design.col.yield': 'Inyungu',
    'admin.design.col.term': 'Igihe',
    'admin.design.col.funded': 'Ayabonetse',
    'admin.design.col.raised': 'Ayakusanyijwe',
    'admin.design.col.raise': 'Ikusanya',
    'admin.design.col.progress': 'Aho bigeze',
    'admin.design.col.closes': 'Irangira',
    'admin.design.col.orders': 'Ibisabwa',
    'admin.design.col.avg_ask': 'Igiciro gisabwa ugereranyije',
    'admin.design.col.spread': 'Ikinyuranyo',
    'admin.design.col.volume_30d': "Ingano y'iminsi 30",
    'admin.design.col.trades': 'Ubucuruzi',
    'admin.design.col.business': 'Ikigo',
    'admin.design.col.outstanding': 'Ibisigaye kwishyurwa',
    'admin.design.col.days_late': "Iminsi y'ubukererwe",
    'admin.design.col.risk': 'Ingaruka',
    'admin.design.col.default_probability': 'Amahirwe yo kunanirwa',
    'admin.design.col.applicant': 'Usaba',
    'admin.design.col.document': 'Inyandiko',
    'admin.design.col.checks': 'Igenzura ryikora',
    'admin.design.col.decision': 'Icyemezo',
    'admin.design.col.reference': 'Indango',
    'admin.design.col.user': 'Ukoresha',
    'admin.design.col.type': 'Ubwoko',
    'admin.design.col.amount': 'Amafaranga',
    'admin.design.col.compliance': 'Kubahiriza amategeko',
    'admin.design.col.sector': 'Urwego',
    'admin.design.col.band': 'Icyiciro',
    'admin.design.col.change': 'Impinduka',
    'admin.design.col.reason': 'Impamvu',
    'admin.design.col.why': 'Impamvu',
    'admin.design.col.ask': 'Icyo basaba',
    'admin.design.col.deferred': 'Ayasubitswe',
    'admin.design.col.opened': 'Byafunguwe',
    'admin.design.col.plan': 'Gahunda',
    'admin.design.col.due': 'Itariki yo kwishyura',
    'admin.design.col.decided': 'Byafashweho icyemezo',
    'admin.design.col.investor': 'Umushoramari',
    'admin.design.col.tier': "Urwego rw'abanyamuryango",
    'admin.design.col.monthly': 'Buri kwezi',
    'admin.design.col.min_interest': 'Inyungu ntoya',
    'admin.design.col.bands': 'Ibyiciro',
    'admin.design.col.filled_mtd': 'Ibyuzuye uku kwezi',
    'admin.design.col.stream': "Inkomoko y'amafaranga",
    'admin.design.col.limit': 'Imbibi',
    'admin.design.col.used': 'Byakoreshejwe',
    'admin.design.col.cap': 'Igisenge',
    'admin.design.col.share': 'Igice cyakoreshejwe',
    'admin.design.col.rate': 'Igipimo',
    'admin.design.col.paid_by': 'Byishyurwa na',
    'admin.design.col.collected': 'Ayakiriwe',
    'admin.design.col.earned': 'Byinjijwe',
    'admin.design.col.swept': 'Byimuwe',
    'admin.design.col.awaiting': 'Bitegereje kwimurwa',
    'admin.design.col.partner': 'Umugenzuzi',
    'admin.design.col.credits': 'Inshuro',
    'admin.design.col.owed': 'Abereyemo',
    'admin.design.col.paid_out': 'Byishyuwe',
    'admin.design.col.position': 'Umwanya',
    'admin.design.col.updated': 'Byavuguruwe',
    'admin.design.col.entry': "Inyandiko y'ibaruramari",
    'admin.design.col.account': 'Konti',
    'admin.design.col.debit': 'Ayasohotse',
    'admin.design.col.credit': 'Ayinjiye',
    'admin.design.col.posted': 'Byanditswe',
    'admin.design.col.rule': 'Itegeko',
    'admin.design.col.fires_when': 'Rikora iyo',
    'admin.design.col.timing': "Igihe n'inzira",
    'admin.design.col.template': 'Icyitegererezo',
    'admin.design.col.channel': 'Inzira',
    'admin.design.col.campaign': 'Ubukangurambaga',
    'admin.design.col.audience': 'Abagenewe',
    'admin.design.col.sent': 'Byoherejwe',
    'admin.design.col.message': 'Ubutumwa',
    'admin.design.col.recipient': 'Uwakiriye',
    'admin.design.col.lesson': 'Isomo',
    'admin.design.col.app': 'Porogaramu',
    'admin.design.col.status': 'Uko bihagaze',
    'admin.design.col.assigned_cpa': 'CPA wahawe',
    'admin.design.col.variance': 'V_total / D',
    'admin.design.col.signed': 'Umukono',
    'admin.design.col.period': 'Igihe',
    'admin.design.col.audit_partner': 'Umufatanyabikorwa mu igenzura',
    'admin.design.col.features': 'Ibiranga',
    'admin.design.col.entity': 'Ikintu',
    'admin.design.col.input': 'Icyinjizwa',
    'admin.design.col.value': 'Agaciro',
    'admin.design.col.source': 'Aho biva',
    'admin.design.col.signal': 'Ikimenyetso',
    'admin.design.col.reading': 'Igipimo',
    'admin.design.col.recommendation': 'Inama',
    'admin.design.notes.kpi.total': "Inyandiko z'umwenda zose",
    'admin.design.notes.kpi.live': 'Ikusanya rikomeje',
    'admin.design.notes.kpi.repaying': 'Iziri kwishyurwa',
    'admin.design.notes.kpi.raised': 'Imari yatanzwe mu nyandiko',
    'admin.design.notes.tab.all': 'Zose',
    'admin.design.notes.tab.live': 'Zikomeje',
    'admin.design.notes.tab.repaying': 'Ziri kwishyurwa',
    'admin.design.notes.tab.matured': 'Zarangiye',
    'admin.design.notes.tab.failed': 'Zananiwe',
    'admin.design.notes.notes.title': "Inyandiko z'umwenda",
    'admin.design.notes.notes.empty':
        "Nta nyandiko z'umwenda zo kwerekana ubu.",
    'admin.design.primary_market.kpi.active': 'Ikusanya rikora',
    'admin.design.primary_market.kpi.active.sub': 'Ubu riri gukora',
    'admin.design.primary_market.kpi.in_flight':
        'Ayakusanyijwe mu bikorwa bifunguye',
    'admin.design.primary_market.kpi.in_flight.sub':
        'Ayemewe mu bikorwa bikiri kuzura',
    'admin.design.primary_market.kpi.fill': 'Ikigereranyo cyo kuzura',
    'admin.design.primary_market.kpi.fill.sub': "By'intego",
    'admin.design.primary_market.kpi.completion': 'Igipimo cyo kurangiza',
    'admin.design.primary_market.kpi.completion.sub': 'Bigera ku ntego',
    'admin.design.primary_market.trend.title': 'Uko inkunga yiyongera',
    'admin.design.primary_market.trend.empty': 'Nta nkunga yo kugaragaza ubu.',
    'admin.design.primary_market.raises.title': 'Ikusanya rikomeje',
    'admin.design.primary_market.raises.empty':
        'Nta kusanya rikomeje ryo kwerekana ubu.',
    'admin.design.secondary_market.kpi.volume': "Ingano y'uyu munsi",
    'admin.design.secondary_market.kpi.orders': 'Ibisabwa bifunguye',
    'admin.design.secondary_market.kpi.orders.sub': 'Biri ku isoko',
    'admin.design.secondary_market.kpi.trades': 'Ubucuruzi bwose',
    'admin.design.secondary_market.kpi.trades.sub': 'Kuva mu ntangiriro',
    'admin.design.secondary_market.kpi.tradable':
        "Inyandiko z'umwenda zatanzwe",
    'admin.design.secondary_market.kpi.tradable.sub':
        'Zahawe abashoramari, uko zaba zimeze kose',
    'admin.design.secondary_market.activity.title': "Ibikorwa by'ubucuruzi",
    'admin.design.secondary_market.activity.empty':
        'Nta bucuruzi bwo kugaragaza ubu.',
    'admin.design.secondary_market.market.title':
        "Isoko kuri buri nyandiko y'umwenda",
    'admin.design.secondary_market.market.sub':
        "Ibisabwa byo kugurisha bifunguye, igiciro gisabwa ugereranyije n'agaciro fatizo, n'ingano y'iminsi 30.",
    'admin.design.secondary_market.market.empty':
        'Nta bisabwa bifunguye byo kwerekana ubu.',
    'admin.design.risk.kpi.exposure': "Ingano y'ingaruka",
    'admin.design.risk.kpi.late': 'Ubwishyu bwakerewe',
    'admin.design.risk.kpi.distressed': "Inyandiko z'umwenda ziri mu kaga",
    'admin.design.risk.kpi.default_probability':
        "Ikigereranyo cy'amahirwe yo kunanirwa",
    'admin.design.risk.distressed.title':
        "Inyandiko z'umwenda ziri mu kaga · imburira y'ibanze",
    'admin.design.risk.distressed.empty':
        "Nta nyandiko z'umwenda ziri mu kaga zo kwerekana ubu.",
    'admin.design.reports.kpi.published': 'Byagenzuwe kandi byatangajwe',
    'admin.design.reports.kpi.awaiting': 'Bitegereje igenzura',
    'admin.design.reports.kpi.breached': 'SLA yarenze',
    'admin.design.reports.kpi.on_time': "Igipimo cy'igenzura ku gihe",
    'admin.design.reports.field.title': 'Igenzura ryihuse ku butaka',
    'admin.design.reports.field.sub':
        "Buri gusura ku butaka n'umugenzuzi wabyo (CPA), ikinyuranyo, igihe byemejwe n'ibyagaragaye byasinywe.",
    'admin.design.reports.field.empty':
        'Nta gikorwa cya ISRS 4400 kiranditswe.',
    'admin.design.reports.monthly.title':
        "Ikurikirana ry'igenzura rya buri kwezi",
    'admin.design.reports.monthly.sub':
        "Raporo z'imari buri kwezi, zigenzurirwa aho ubucuruzi bukorera bitarenze ku itariki ya 7.",
    'admin.design.reports.monthly.empty': 'Nta kiri muri iki gice.',
    'admin.design.compliance.kpi.kyc_completion': 'KYC yarangiye',
    'admin.design.compliance.kpi.aml_alerts': 'Imburira za AML',
    'admin.design.compliance.kpi.sanctions': "Abahuye n'ibihano",
    'admin.design.compliance.kpi.pending': 'Isuzuma ritegerejwe',
    'admin.design.compliance.queue.title': "Umurongo w'isuzuma rya KYC",
    'admin.design.compliance.queue.empty':
        'Nta suzuma rya KYC ryo kwerekana ubu.',
    'admin.design.payments.kpi.deposits': 'Amafaranga yashyizwe',
    'admin.design.payments.kpi.withdrawals': 'Amafaranga yabikujwe',
    'admin.design.payments.kpi.disbursed': 'Ayatanzwe',
    'admin.design.payments.kpi.disbursed.sub': 'Ku bigo',
    'admin.design.payments.kpi.awaiting': 'Bitegereje kwemezwa',
    'admin.design.payments.kpi.awaiting.sub': 'Biri ku murongo',
    'admin.design.payments.movement.title': 'Uko amafaranga agenda',
    'admin.design.payments.movement.empty':
        'Nta mafaranga yagiye yo kugaragaza ubu.',
    'admin.design.payments.approvals.title': 'Umurongo wo kwemeza',
    'admin.design.payments.approvals.empty':
        'Nta kintu gitegereje kwemezwa cyo kwerekana ubu.',
    'admin.design.ratings.kpi.rated': 'Amanota yatangajwe',
    'admin.design.ratings.kpi.changed': 'Icyiciro cyahindutse',
    'admin.design.ratings.kpi.trending_down': 'Biri kumanuka',
    'admin.design.ratings.kpi.pinned': "Byashyizweho n'abakozi",
    'admin.design.ratings.tab.changed': 'Icyiciro cyahindutse',
    'admin.design.ratings.tab.trending_down': 'Biri kumanuka',
    'admin.design.ratings.tab.all': 'Ibigo byose',
    'admin.design.ratings.book.title': "Igitabo cy'amanota",
    'admin.design.ratings.book.sub':
        "Ibigo amanota yabyo yatangajwe hamwe n'igikorwa cyo gukusanya. Amanota y'ubusabe bukisuzumwa ni ay'agateganyo kandi agaragara ku rutonde rw'ubusabe.",
    'admin.design.ratings.book.empty': 'Nta manota yo kwerekana ubu.',
    'admin.design.deferrals.kpi.this_month': 'Gusubika uku kwezi',
    'admin.design.deferrals.kpi.live': 'Birakomeje',
    'admin.design.deferrals.kpi.deferred': 'Ayasubitswe',
    'admin.design.deferrals.kpi.extra_paid': 'Inyongera yahawe abashoramari',
    'admin.design.deferrals.awaiting.title': 'Bitegereje icyemezo cyawe',
    'admin.design.deferrals.awaiting.empty':
        'Nta gahunda itegereje icyemezo yo kwerekana ubu.',
    'admin.design.deferrals.live_plans.title': 'Gahunda zikomeje',
    'admin.design.deferrals.live_plans.sub': 'Zemejwe kandi zirakomeje.',
    'admin.design.deferrals.live_plans.empty':
        'Nta gahunda zikomeje zo kwerekana ubu.',
    'admin.design.deferrals.decided.title': 'Byafashweho icyemezo',
    'admin.design.deferrals.decided.empty': 'Nta byemezo byo kwerekana ubu.',
    'admin.design.plus.tab.tiers': 'Inzego za Plus',
    'admin.design.plus.tab.institutions': 'Ibigo',
    'admin.design.plus.tab.all': 'Abashoramari bose',
    'admin.design.plus.subscribers.title': 'Abiyandikishije kuri Rozine Plus',
    'admin.design.plus.subscribers.empty':
        'Nta biyandikishije bo kwerekana ubu.',
    'admin.design.plus.orders.title': 'Amabwiriza ahoraho',
    'admin.design.plus.orders.sub': 'Kugura kwikora kwa konti za Plus.',
    'admin.design.plus.orders.empty': 'Nta mabwiriza ahoraho yo kwerekana ubu.',
    'admin.design.finance.kpi.revenue': 'Amafaranga yinjiye yose',
    'admin.design.finance.kpi.primary': "Isoko ry'ibanze",
    'admin.design.finance.kpi.investor_fees': "Amafaranga y'abashoramari",
    'admin.design.finance.kpi.secondary': 'Isoko rya kabiri',
    'admin.design.finance.kpi.revenue.sub': 'Inzira zose, kuva mu ntangiriro',
    'admin.design.finance.kpi.revenue.sub_period': 'Inzira zose, muri iki gihe',
    'admin.finance.period.showing': 'Birerekana',
    'admin.finance.period.hint': 'Bihindura imibare yose iri kuri uru rupapuro',
    'admin.finance.period.days': {
        one: 'Umunsi {count}',
        other: 'Iminsi {count}',
    },
    'admin.finance.period.year': 'Umwaka 1',
    'admin.finance.period.to': 'kugeza',
    'admin.finance.period.since': 'Kuva {from}',
    'admin.finance.period.until': 'Kugeza {to}',
    'admin.design.finance.kpi.primary.sub':
        "Amafaranga y'urubuga n'ikinyuranyo, umugabane wa Rozine",
    'admin.design.finance.kpi.investor_fees.sub':
        "Amafaranga ku nyungu z'abashoramari",
    'admin.design.finance.kpi.secondary.sub': 'Amafaranga yo kongera kugurisha',
    'admin.design.finance.tab.streams': "Inkomoko z'amafaranga",
    'admin.design.finance.raise.title': "Isoko ry'ibanze",
    'admin.design.finance.raise.sub':
        'Icyo ibigo byishyura kugira ngo bishake imari',
    'admin.design.finance.raise.empty':
        'Nta mafaranga yo gushaka imari yo kwerekana ubu.',
    'admin.design.finance.earnings.title': "Amafaranga y'abashoramari",
    'admin.design.finance.earnings.sub':
        'Icyo abashoramari bishyura ku nyungu zabo',
    'admin.design.finance.earnings.empty':
        'Nta mafaranga ku nyungu yo kwerekana ubu.',
    'admin.design.finance.trades.title': 'Isoko rya kabiri',
    'admin.design.finance.trades.sub': "Icyo kuva kare n'ubucuruzi byishyura",
    'admin.design.finance.trades.empty':
        "Nta mafaranga y'ubucuruzi yo kwerekana ubu.",
    'admin.design.finance.residual.title': "Kugaruza ikiguzi n'ibisigaye",
    'admin.design.finance.residual.sub':
        'Imirongo mito. Ntugire icyo uteganya kuri yo.',
    'admin.design.finance.residual.empty':
        'Nta mirongo isigaye yo kwerekana ubu.',
    'admin.design.finance.tab.sweep': "Kwimura amafaranga y'serivisi",
    'admin.design.finance.tab.partner_pay': "Igihembo cy'abagenzuzi",
    'admin.design.finance.sweep.title': "Kwimura amafaranga y'serivisi",
    'admin.design.finance.sweep.sub':
        "Amafaranga Rozine yinjije yimurirwa kuri konti yayo y'imikorere n'itegeko rya sisitemu gusa, ahujwe n'inyandiko z'amafaranga. Nta konti y'imikorere irahuzwa, bityo nta kirimurwa. Kuva mu ntangiriro.",
    'admin.design.finance.sweep.empty': 'Nta mafaranga arinjizwa.',
    'admin.design.finance.partner_pay.title': "Igihembo cy'abagenzuzi",
    'admin.design.finance.partner_pay.sub':
        "Buri mugenzuzi ahabwa umugabane w'amafaranga y'urubuga ku nyandiko z'umwenda agenzura, ku gipimo cyakoreshwaga igihe zahabwaga amafaranga, na 25% by'ikinyuranyo ku nyandiko za kera. Kwishyura ntikuratangira, bityo ibyo yahawe byose aracyabibereyemo. Guhagarika bigumana igihembo cy'umugenzuzi kugeza Ishami ry'Imari rikuyeho ihagarikwa.",
    'admin.design.finance.partner_pay.empty':
        'Nta mugenzuzi urahabwa igihembo.',
    'admin.design.messaging.tab.automations': 'Ibikora ubwabyo',
    'admin.design.messaging.tab.templates': 'Ibyitegererezo',
    'admin.design.messaging.tab.campaigns': 'Ubukangurambaga',
    'admin.design.messaging.tab.history': 'Amateka',
    'admin.design.messaging.automations.title': 'Ibikora ubwabyo',
    'admin.design.messaging.automations.empty':
        'Nta bikora ubwabyo byo kwerekana ubu.',
    'admin.design.messaging.templates.title': 'Ibyitegererezo',
    'admin.design.messaging.templates.empty':
        'Nta byitegererezo byo kwerekana ubu.',
    'admin.design.messaging.campaigns.title': 'Ubukangurambaga',
    'admin.design.messaging.campaigns.empty':
        'Nta bukangurambaga bwo kwerekana ubu.',
    'admin.messaging.broadcast.open': 'Ubutumwa rusange bushya',
    'admin.messaging.broadcast.title': 'Ohereza ubutumwa rusange',
    'admin.messaging.broadcast.explain':
        'Ku ihagarikwa ry’isoko, isozwa ry’ibikorwa cyangwa ikindi buri konti igomba kumenya. Buri muntu abubona muri porogaramu no kuri imeyili.',
    'admin.messaging.broadcast.audience': 'Ababuhabwa',
    'admin.messaging.broadcast.subject': 'Umutwe',
    'admin.messaging.broadcast.body': 'Ubutumwa',
    'admin.messaging.broadcast.cancel': 'Hagarika',
    'admin.messaging.broadcast.continue': 'Komeza',
    'admin.messaging.broadcast.stage_title': 'Ohereza ubu butumwa rusange',
    'admin.messaging.broadcast.stage_body':
        '“{subject}” bwoherezwa kuri {audience} muri porogaramu no kuri imeyili. Ntibushobora kugarurwa bumaze koherezwa.',
    'admin.messaging.broadcast.cta': 'Ohereza ubutumwa',
    'admin.messaging.broadcast.placeholder':
        'Kuki wohereza ubu butumwa? Urugero: isoko ryahagaritswe hakurikijwe SEC-R08 mu gihe tugenzura.',
    'admin.messaging.broadcast.sent': '{delivered} kuri {recipients} · {date}',
    'admin.messaging.broadcast.recipient': 'Imeri ya konti',
    'admin.messaging.broadcast.preview': 'Ibizoherezwa',
    'admin.messaging.broadcast.reach': {
        one: 'Bizagera kuri konti {count}',
        other: 'Bizagera kuri konti {count}',
    },
    'admin.messaging.broadcast.reach_account': 'Bizagera kuri {email} gusa',
    'admin.messaging.broadcast.to_account': 'Konti imwe · {name}',
    'admin.messaging.trigger.platform.announcement':
        'Iyo Ubugenzuzi cyangwa Super-admin yohereje ubutumwa rusange',
    'admin.messaging.template.account.platform_announcement':
        'Ubutumwa buvuye kuri Rozine',
    'investor.notices.platform.announcement.title':
        'Ubutumwa buvuye kuri Rozine',
    'admin.design.messaging.history.title': 'Amateka',
    'admin.design.messaging.history.empty': 'Nta butumwa bwo kwerekana ubu.',
    'admin.messaging.col.recipient': 'Uwakiriye',
    'admin.messaging.col.message': 'Ubutumwa',
    'admin.messaging.col.category': 'Icyiciro',
    'admin.messaging.col.why': 'Impamvu bwoherejwe',
    'admin.messaging.col.via': 'Binyuze',
    'admin.messaging.col.when': 'Igihe',
    'admin.messaging.source.automation': 'Byikora',
    'admin.messaging.status.delivered': 'Mu butumwa bwa porogaramu',
    'admin.messaging.status.sent': 'Imeri yoherejwe',
    'admin.messaging.status.failed': 'Imeri yanze',
    'admin.messaging.channel.in_app': 'Muri porogaramu',
    'admin.messaging.channel.mail': 'Imeri',
    'admin.messaging.category.onboarding': 'Kwiyandikisha',
    'admin.messaging.category.wallet': 'Ikofi',
    'admin.messaging.category.fundraising': 'Gukusanya imari',
    'admin.messaging.category.portfolio': 'Ishoramari',
    'admin.messaging.category.reporting': 'Raporo',
    'admin.messaging.category.security': 'Umutekano',
    'admin.messaging.category.underwriting': 'Isesengura',
    'admin.messaging.category.payments': 'Kwishyura',
    'admin.messaging.category.audits': 'Igenzura',
    'admin.messaging.category.support': 'Ubufasha',
    'admin.messaging.category.general': 'Rusange',
    'admin.messaging.audience.investor': 'Abashoramari',
    'admin.messaging.audience.business': 'Ibigo',
    'admin.messaging.audience.auditor': 'Abafatanyabikorwa mu igenzura',
    'admin.messaging.audience.everyone': 'Abafite konti bose',
    'admin.messaging.audience.account': 'Konti imwe (kugerageza ubutumwa)',
    'admin.messaging.audience.staff': 'Abakozi ba Rozine',
    'admin.messaging.trigger.verification.approved':
        'Ishami ry’iyubahirizwa ryemeje igenzura ry’umwirondoro',
    'admin.messaging.trigger.verification.rejected':
        'Ishami ry’iyubahirizwa risubije igenzura ry’umwirondoro',
    'admin.messaging.trigger.verification.submitted':
        'Umuntu yohereje igenzura ry’umwirondoro we',
    'admin.messaging.trigger.role.application_submitted':
        'Umuntu yohereje ubusabe bw’Ikigo cyangwa bw’Umugenzuzi',
    'admin.messaging.trigger.role.application_returned':
        'Compliance isubiza ubusabe bw’Ikigo cyangwa bw’Umugenzuzi',
    'admin.messaging.trigger.role.application_approved':
        'Compliance yemeje ubusabe bw’Ikigo cyangwa bw’Umugenzuzi',
    'admin.messaging.trigger.role.application_rejected':
        'Compliance yanze ubusabe bw’Ikigo cyangwa bw’Umugenzuzi',
    'admin.messaging.trigger.market.units_bought':
        'Kugura ku isoko rya kabiri birangiye',
    'admin.messaging.trigger.market.units_sold':
        'Imigabane umuntu yashyize ku isoko igurishijwe',
    'admin.messaging.trigger.market.listing_cancelled':
        "Compliance cyangwa ihagarikwa bikuraho itangazo ry'umuntu",
    'admin.messaging.trigger.market.reservation_released':
        'Ihagarikwa rirekura ibyo umuguzi yafashe',
    'admin.messaging.trigger.market.resale_reopened':
        "Ihagarikwa ryahagaritse itegeko ry'umuntu rivanweho",
    'admin.messaging.trigger.wallet.payout_received':
        'Serivisi yishyura nyir’impapuro umugabane we w’ubwishyu',
    'admin.messaging.trigger.wallet.deposit_received':
        'Utanga serivisi yemeje kubitsa',
    'admin.messaging.trigger.wallet.deposit_failed': 'Kubitsa ntibigenze',
    'admin.messaging.trigger.wallet.withdrawal_sent':
        'Amafaranga yabikujwe yoherejwe',
    'admin.messaging.trigger.wallet.withdrawal_returned':
        'Amafaranga yabikujwe agarutse mu gikapu',
    'admin.messaging.trigger.primary.refunded':
        'Ikusanya rirangiye ritageze ku ntego',
    'admin.messaging.trigger.primary.flash_audit_red_flag':
        'Igenzura ritunguranye ryatsinzwe cyangwa umugenzuzi ntiyinjiye',
    'admin.messaging.trigger.primary.report_published':
        'Raporo y’ukwezi y’ikigo ufitemo imigabane ifunzwe',
    'admin.messaging.trigger.primary.raise_funded':
        'Ikusanya umushoramari yiyemeje ryuzuye',
    'admin.messaging.trigger.primary.automatic_commitment':
        "Gushora mu buryo bwikora byashoye amafaranga y'umushoramari",
    'admin.messaging.trigger.primary.automatic_standby':
        'Gushora mu buryo bwikora bishyira umushoramari ku mwanya utegereje mu ikusanya ryuzuye',
    'admin.messaging.trigger.wallet.budget_reminder':
        "Umushoramari ntaragera ku ngengo y'imari ye ya buri kwezi",
    'admin.messaging.trigger.primary.commitment_confirmed':
        'Umushoramari yemeje kugura',
    'admin.messaging.trigger.primary.holding_issued':
        'Impapuro z’umwenda zihawe umushoramari',
    'admin.messaging.trigger.security.password_changed':
        'Ijambo ry’ibanga rihinduwe',
    'admin.messaging.trigger.security.payout_account_linked':
        'Konti yo kwakiriraho ihujwe',
    'admin.messaging.trigger.security.payout_account_unlinked':
        'Konti yo kwakiriraho ikuweho',
    'admin.messaging.trigger.security.new_device': 'Igikoresho gishya cyinjiye',
    'admin.messaging.trigger.business.deposit_received':
        'Utanga serivisi yemeje kubitsa kw’ikigo',
    'admin.messaging.trigger.business.application_approved':
        "Ubusabe bw’inyandiko y'umwenda bwemejwe",
    'admin.messaging.trigger.business.application_closed':
        'Ubusabe bwatanzwe ntibugishobora kwemezwa bugafungwa',
    'admin.messaging.trigger.business.raise_expired':
        'Ikusanya rirangiye ritageze ku ntego',
    'admin.messaging.trigger.business.raise_funded':
        'Ikusanya rigeze ku ntego yaryo',
    'admin.messaging.trigger.business.raise_opened':
        'Ikusanya ryateganyijwe rirafunguka',
    'admin.messaging.trigger.business.waitlist_joined':
        'Ubucuruzi bushya bwinjiye ku rutonde rw’abategereje',
    'admin.messaging.trigger.business.waitlist_rescheduled':
        'Itariki yo gutangira y’ubucuruzi butegereje yahindutse',
    'admin.messaging.trigger.business.waitlist_released':
        'Ubucuruzi butegereje bwarekuwe kandi uruzinduko rurateganywa',
    'admin.messaging.trigger.business.raise_cancelled_missed_final':
        'Ikusanya rishya rihagaritswe nyuma yo kutishyura icyiciro cya nyuma',
    'admin.messaging.trigger.business.raise_refresh_due':
        'Ikusanya ryateganyijwe rimaze iminsi 14 ritegereje',
    'admin.messaging.trigger.business.disbursement_sent':
        'Amafaranga yoherejwe mu ikofi y’ikigo',
    'admin.messaging.trigger.business.repayment_received':
        'Ikigo cyishyura inguzanyo kivuye mu gikapu cyacyo',
    'admin.messaging.trigger.business.withdrawal_sent':
        'Amafaranga ikigo cyabikuje yoherejwe',
    'admin.messaging.trigger.business.withdrawal_returned':
        'Amafaranga ikigo cyabikuje agarutse',
    'admin.messaging.trigger.business.report_sealed':
        'Umugenzuzi afunze raporo y’ukwezi',
    'admin.messaging.trigger.business.report_review_closing':
        'Igihe cyo kujuririra raporo kiri hafi kurangira',
    'admin.messaging.trigger.business.reporting_window_open':
        "Igenzura ry’ukwezi ritangiye ku kigo gifite inyandiko y'umwenda ikora",
    'admin.messaging.trigger.business.readiness_stage_changed':
        'Ubucuruzi bwimukiye mu kindi cyiciro cyo kwitegura',
    'admin.messaging.trigger.business.readiness_requirement_due':
        'Igisabwa cyo kwitegura gitangiye gusabwa',
    'admin.messaging.trigger.business.readiness_requirement_closing':
        'Igisabwa cyo kwitegura gisigaje iminsi 14',
    'admin.messaging.trigger.business.readiness_requirement_overdue':
        'Igisabwa cyo kwitegura cyarengeje igihe',
    'admin.messaging.trigger.business.visit_ready_open':
        'Urutonde rwo kwitegura isura rufunguka iminsi 14 mbere y’igice cyo kwishyura',
    'admin.messaging.trigger.business.visit_ready_reminder':
        'Ibintu by’urutonde bitarashyirwaho akamenyetso iminsi 11 mbere y’igice cyo kwishyura',
    'admin.messaging.trigger.auditor.accreditation_approved':
        'Uruhushya rwemejwe',
    'admin.messaging.trigger.auditor.accreditation_rejected':
        'Uruhushya ruhakanywe',
    'admin.messaging.trigger.auditor.job_offered': 'Akazi k’igenzura gatanzwe',
    'admin.messaging.trigger.auditor.report_reminder':
        'Abakozi bibutsa umugenzuzi raporo',
    'admin.messaging.trigger.auditor.accreditation_renewal_due':
        'Igihe cyo kuvugurura uruhushya kirageze',
    'admin.messaging.trigger.support.complaint_acknowledged':
        'Ubufasha bwakiriye ikirego',
    'admin.messaging.trigger.support.complaint_answered':
        'Ubufasha busubije ikirego',
    'admin.messaging.trigger.support.complaint_resolved': 'Ikirego gikemutse',
    'admin.messaging.automations.live': 'Automatisation {count} zikora',
    'admin.messaging.automations.fire':
        'Buri imwe yikora iyo icyayitera kibaye',
    'admin.messaging.automations.group': 'Automatisation · {audience}',
    'admin.design.col.on': 'Irakora',
    'admin.messaging.timing': 'Ako kanya · {channels}',
    'admin.messaging.state.live': 'Irakora',
    'admin.messaging.automations.sub':
        'Buri butumwa bwoherezwa ubwabwo iyo igikorwa cyabwo cyanditswe. Ntibirahindurwa muri konsole.',
    'admin.messaging.templates.sub':
        'Imeyili Rozine yohereza. Ntizirahindurwa muri konsole.',
    'admin.messaging.rule.funds_disbursed': 'Amafaranga yatanzwe',
    'admin.messaging.rule.verification_approved': 'Kwemezwa byemejwe',
    'admin.messaging.rule.raise_fully_funded': 'Ubukusanyamari bwuzuye',
    'admin.messaging.template.account.new_device_sign_in':
        'Kwinjira hakoreshejwe igikoresho gishya',
    'admin.messaging.template.account.onboarding_update':
        'Amakuru ku iyandikisha',
    'admin.messaging.template.account.one_time_code': 'Kode y’igihe kimwe',
    'admin.messaging.template.account.reset_password':
        'Guhindura ijambo ry’ibanga',
    'admin.messaging.template.account.verify_email':
        'Kwemeza aderesi ya imeyili',
    'admin.messaging.template.account.account_recovered':
        'Konti yagaruwe n’abakozi',
    'admin.messaging.template.auditor.accreditation_decided':
        'Icyemezo ku kwemererwa',
    'admin.messaging.template.auditor.job_offered': 'Akazi k’igenzura katanzwe',
    'admin.messaging.template.business.application_decided':
        'Icyemezo ku busabe',
    'admin.messaging.template.business.disbursement_sent':
        'Amafaranga yatanzwe',
    'admin.messaging.template.business.raise_expired':
        'Igihe cyo gukusanya cyarangiye',
    'admin.messaging.template.business.repayment_reminder':
        'Kwibutsa kwishyura',
    'admin.messaging.template.business.reporting_window_open':
        'Kwibutsa raporo y’ukwezi',
    'admin.messaging.template.investor.investment_confirmed':
        'Ishoramari ryemejwe',
    'admin.messaging.template.investor.payment_delayed': 'Kwishyura byatinze',
    'admin.messaging.template.investor.payout_received': 'Amafaranga yakiriwe',
    'admin.messaging.template.investor.purchase_confirmed': 'Kugura byemejwe',
    'admin.messaging.template.investor.raise_expired':
        'Igihe cyo gukusanya cyarangiye',
    'admin.messaging.template.investor.report_published': 'Raporo yasohotse',
    'admin.messaging.template.investor.verification_decided':
        'Icyemezo ku igenzura ry’umwirondoro',
    'admin.messaging.template.investor.wallet_transfer_completed':
        'Kohereza mu ikofi byarangiye',
    'admin.messaging.no_match': 'Nta butumwa buhuye n’ibyo washakishije.',
    'admin.messaging.older': 'Ubutumwa bwa kera',
    'admin.messaging.newest': 'Ubutumwa bushya',
    'admin.design.academies.kpi.completed': 'Amasomo yarangiye',
    'admin.design.academies.kpi.live': 'Amasomo ari ku murongo',
    'admin.design.col.track': 'Icyiciro',
    'admin.design.col.topics': 'Ingingo',
    'admin.design.academies.kpi.tracks': 'Ibyiciro',
    'admin.design.academies.kpi.checks': 'Ibibazo byihuse',
    'admin.design.academies.kpi.completed.sub': 'Bibikwa ku gikoresho cy’uwiga',
    'admin.design.academies.lessons.sub':
        'Buri ngingo irangizwa n’ikibazo kimwe cyihuse. Aho umuntu ageze bibikwa ku gikoresho cye, bityo amasomo yarangiye n’amanota ntibigaragara hano.',
    'admin.design.academies.tab.investor': "Ishuri ry'abashoramari",
    'admin.design.academies.tab.business': "Ishuri ry'ibigo",
    'admin.design.academies.tab.auditor': "Ishuri ry'abagenzuzi",
    'admin.design.academies.tab.all': 'Byose',
    'admin.design.academies.lessons.live': '{count} zikora',
    'admin.design.academies.lessons.live_in': '{count} zikora muri {app}',
    'admin.design.academies.app.investor': 'porogaramu y’Abashoramari',
    'admin.design.academies.app.business': 'porogaramu y’Ibigo',
    'admin.design.academies.app.auditor': 'porogaramu y’Abagenzuzi',
    'admin.design.academies.state.live': 'Irakora',
    'admin.design.academies.lessons.title': 'Amasomo',
    'admin.design.academies.lessons.empty': 'Nta masomo yo kwerekana ubu.',
    'admin.design.app_control.tab.pauses': 'Guhagarika',
    'admin.design.app_control.tab.sandbox': 'Sandbox',
    'admin.design.app_control.tab.apps': 'Porogaramu n’ibirimo',
    'admin.design.app_control.tab.legal': 'Inyandiko z’amategeko',
    'admin.design.app_control.apps.title': 'Porogaramu',
    'admin.design.app_control.apps.sub':
        "Porogaramu z'abashoramari, ibigo n'abagenzuzi n'ibiziranga.",
    'admin.design.app_control.apps.empty':
        'Nta igenamiterere rya porogaramu ryo kwerekana ubu.',
    'admin.design.app_control.app.investor': "Porogaramu y'Abashoramari",
    'admin.design.app_control.app.business': "Porogaramu y'Ubucuruzi",
    'admin.design.app_control.app.auditor': "Porogaramu y'Abagenzuzi",
    'admin.design.app_control.online': 'Irakora',
    'admin.design.app_control.feature.sign_ups': 'Kwiyandikisha gushya',
    'admin.design.app_control.feature.secondary_market': 'Isoko rya kabiri',
    'admin.design.app_control.feature.academy': "Ishuri ry'Abashoramari",
    'admin.design.app_control.feature.note_creation': 'Gukora RNP',
    'admin.design.app_control.feature.monthly_reports': 'Raporo za buri kwezi',
    'admin.design.app_control.feature.auditor_sign_ups':
        "Kwiyandikisha kw'abagenzuzi",
    'admin.design.app_control.feature.auto_dispatch':
        'Kohereza byikora hakurikijwe akarere',
    'admin.design.app_control.feature.flash_audits':
        'Igenzura ryihuse (amasaha 24)',
    'admin.design.app_control.state.live': 'Irakora',
    'admin.design.app_control.state.not_built': 'Ntirarakorwa',
    'admin.design.app_control.sandbox.title': 'Imbibi za sandbox',
    'admin.design.app_control.sandbox.sub':
        'Igice cyakoreshejwe cya buri mbibi za sandbox ya CMA. Nta kirenze imbibi cyemerwa.',
    'admin.design.app_control.sandbox.empty': 'Nta mikoreshereze irerekanwa.',
    'admin.design.app_control.sandbox.businesses': 'Ibigo bifite manda ikora',
    'admin.design.app_control.sandbox.investors': 'Abashoramari bemejwe',
    'admin.design.app_control.sandbox.principal': 'Igishoro gisigaye',
    'admin.design.app_control.content.title': 'Ibikubiyemo',
    'admin.design.app_control.content.sub':
        "Ibiri muri porogaramu z'abashoramari, ibigo n'abagenzuzi.",
    'admin.design.app_control.content.empty':
        'Nta bikubiyemo byo kwerekana ubu.',
    'admin.design.app_control.type.business': 'Ubucuruzi',
    'admin.design.app_control.unrated': 'Ntirahabwa amanota',
    'admin.design.app_control.content_state.active': 'Irakora',
    'admin.design.app_control.content_state.pending': 'Bitegereje kwemezwa',
    'admin.design.engines.tab.sizing': 'Ingano',
    'admin.design.engines.tab.refinance': 'Kongera gutera inkunga',
    'admin.design.engines.tab.queue': 'Umurongo',
    'admin.design.engines.tab.floors': "Imbibi z'abafatanyabikorwa",
    'admin.design.engines.tab.cpa': 'Igabana rya CPA',
    'admin.design.engines.tab.loss': "Imirongo y'igihombo",
    'admin.design.engines.sizing.title': 'Ingano',
    'admin.design.engines.sizing.empty':
        "Nta byinjizwa by'ingano byo kwerekana ubu.",
    'admin.design.engines.refinance.title': 'Kongera gutera inkunga',
    'admin.design.engines.refinance.empty':
        'Nta byinjizwa byo kongera gutera inkunga byo kwerekana ubu.',
    'admin.design.engines.queue.title': 'Umurongo',
    'admin.design.engines.queue.empty':
        "Nta byinjizwa by'umurongo byo kwerekana ubu.",
    'admin.design.engines.floors.title': "Imbibi z'abafatanyabikorwa",
    'admin.design.engines.floors.empty':
        "Nta mbibi z'abafatanyabikorwa zo kwerekana ubu.",
    'admin.design.engines.cpa.title': 'Igabana rya CPA',
    'admin.design.engines.cpa.empty':
        "Nta byinjizwa by'igabana rya CPA byo kwerekana ubu.",
    'admin.design.engines.loss.title': "Imirongo y'igihombo",
    'admin.design.engines.loss.empty':
        "Nta mirongo y'igihombo yo kwerekana ubu.",
    'admin.design.policies.tab.fees': 'Amafaranga',
    'admin.design.policies.tab.underwriting': "Isuzuma ry'inguzanyo",
    'admin.design.policies.tab.business': 'Ibisabwa ku bigo',
    'admin.design.policies.tab.investor': 'Ibisabwa ku bashoramari',
    'admin.design.policies.tab.kyc': 'Ibisabwa bya KYC',
    'admin.design.policies.tab.penalties': "Kubahiriza n'ibihano",
    'admin.design.policies.tab.limits': 'Imbibi',
    'admin.design.policies.fees.sub':
        "Icyo buri ruhande yishyura Rozine, n'umugabane ujya ku mugenzuzi w'ikigo.",
    'admin.design.policies.underwriting.sub':
        "Amategeko agena niba ishakishwa ry'imari ryemewe n'ingingo zaryo.",
    'admin.design.policies.business.sub':
        'Abemerewe gushaka imari kuri Rozine.',
    'admin.design.policies.investor.sub':
        'Abemerewe gushora imari kuri Rozine.',
    'admin.design.policies.kyc.sub':
        'Icyo buri ruhande rugomba gutanga. Igisabwa kibuza ibikorwa kugeza gitanzwe; igitakusanywa ntikigeze gisabwa.',
    'admin.design.policies.penalties.sub':
        "Uko Rozine ifata ibibazo, kunanirwa kwishyura n'amakosa.",
    'admin.design.policies.limits.sub':
        "Imbibi z'ibikorwa muri porogaramu zombi.",
    'admin.design.policies.rules.empty': 'Nta mategeko yo kwerekana ubu.',
    'admin.design.system_health.signals.title': 'Ibimenyetso',
    'admin.design.system_health.signals.empty':
        'Nta bimenyetso byo kwerekana ubu.',
    'admin.pending.title': 'Nta kintu kirahari',
    'admin.pending.body':
        "Iki gice cya konsole ntikirahuzwa. Kizerekana amakuru akimara kwandikwa n'urubuga.",
    'admin.nav.today': 'Imbonerahamwe',
    'admin.nav.businesses': 'Ibigo',
    'admin.nav.investors': 'Abashoramari',
    'admin.nav.auditors': 'Abagenzuzi',
    'admin.nav.applications': 'Ubusabe',
    'admin.nav.disbursements': 'Kwishyura',
    'admin.nav.ledger': "Igitabo cy'imari",
    'admin.nav.staff': "Abakozi n'inshingano",
    'admin.nav.events': "Ibikorwa n'igenzura",
    'admin.section.about': 'Ibyerekeye {title}',
    'admin.section.today.title': "Ikigo cy'ibikorwa bya Rozine",
    'admin.section.today.subtitle': 'Uko urubuga rumeze mu ncamake',
    'admin.section.today.search':
        "Shakisha ibigo, inyandiko z'umwenda, abashoramari…",
    'admin.section.applications.title': "Umurongo w'ubusabe",
    'admin.section.applications.subtitle':
        'Suzuma kandi wemeze ubusabe bushya bwa RNP',
    'admin.section.applications.search': 'Shakisha ikigo cyangwa nimero…',
    'admin.section.disbursements.title': 'Kwishyura',
    'admin.section.disbursements.subtitle':
        "Amafaranga yemejwe ategereje kwishyurwa. Hejuru y'urugero, abantu babiri batandukanye bagomba kwemeza buri kwishyura.",
    'admin.section.disbursements.search':
        "Shakisha ukoresheje ikigo, inyandiko y'umwenda cyangwa indango…",
    'admin.section.businesses.title': "Urutonde rw'ibigo",
    'admin.section.businesses.subtitle': 'Ibigo byose byemejwe biri ku rubuga',
    'admin.section.businesses.search': 'Shakisha ibigo…',
    'admin.section.investors.title': "Urutonde rw'abashoramari",
    'admin.section.investors.subtitle': "Gucunga konti z'abashoramari na KYC",
    'admin.section.investors.search':
        'Shakisha abashoramari ukoresheje izina cyangwa KYC…',
    'admin.section.auditors.title': "Urusobe rw'abagenzuzi",
    'admin.section.auditors.subtitle':
        "Abafatanyabikorwa ba ICPAR, impushya zabo n'uko bahagaze",
    'admin.section.auditors.search':
        'Shakisha ukoresheje izina, ikigo cyangwa akarere…',
    'admin.section.staff.title': "Abakozi n'inshingano",
    'admin.section.staff.subtitle':
        "Konti z'abakozi, inshingano zabo n'uko konti zimeze",
    'admin.section.staff.search':
        'Shakisha abakozi ukoresheje izina cyangwa imeli…',
    'admin.section.ledger.title': "Igitabo cy'imari",
    'admin.section.ledger.subtitle':
        "Buri rujya n'uruza rw'amafaranga, uhereye ku rushya. Fungura kimwe urebe ibyanditswe.",
    'admin.section.ledger.search':
        'Shakisha mu gitabo ukoresheje ubwoko, uruhande, indango…',
    'admin.section.events.title': "Ibikorwa n'igenzura",
    'admin.section.events.subtitle':
        'Inyandiko idahinduka ya buri gikorwa — tondeka ukoresheje uwakoze, igikorwa cyangwa ikintu',
    'admin.section.events.search': 'Shakisha mu byakozwe…',
    'admin.command.open': 'Shakisha',
    'admin.command.title': 'Shakisha muri konsole',
    'admin.command.placeholder':
        'Shakisha impapuro, igenamiterere, abantu, nimero…',
    'admin.command.clear': 'Siba',
    'admin.command.close': 'Funga ishakisha',
    'admin.command.cancel': 'Hagarika',
    'admin.command.scopes': 'Erekana',
    'admin.command.results': 'Ibyabonetse',
    'admin.command.scope.all': 'Byose',
    'admin.command.scope.pages': 'Impapuro',
    'admin.command.scope.settings': 'Igenamiterere',
    'admin.command.scope.people': 'Abantu',
    'admin.command.scope.businesses': 'Ibigo',
    'admin.command.scope.raises': 'Gukusanya inkunga',
    'admin.command.scope.money': 'Amafaranga',
    'admin.command.scope.cases': 'Igenzura n’ibibazo',
    'admin.command.recent': 'Ibiheruka',
    'admin.command.go_to': 'Jya kuri',
    'admin.command.best': 'Ibihuye neza',
    'admin.command.show_all': 'Erekana byose ({count})',
    'admin.command.corrected': 'Ibyabonetse kuri {words}',
    'admin.command.searching': 'Birashakishwa…',
    'admin.command.failed': 'Bimwe mu bisubizo ntibyashoboye kuboneka ubu.',
    'admin.command.retry': 'Ongera ugerageze',
    'admin.command.none': 'Nta cyabonetse kuri “{term}”',
    'admin.command.none_hint':
        'Reba imyandikire, cyangwa ugerageze izina, nimero cyangwa igenamiterere. Ishakisha rigera gusa ku byo uruhare rwawe rwemerewe gufungura.',
    'admin.command.elsewhere': {
        one: 'Hari igisubizo {count} hanze ya {scope}.',
        other: 'Hari ibisubizo {count} hanze ya {scope}.',
    },
    'admin.command.everything': 'Shakisha byose',
    'admin.command.main_menu': 'Urutonde nyamukuru',
    'admin.command.browse': 'Andika ushakishe muri {scope}.',
    'admin.command.key.move': 'himuka',
    'admin.command.key.open': 'fungura',
    'admin.command.key.new_tab': 'urupapuro rushya',
    'admin.command.role': 'Byerekana gusa ibyo wemerewe gufungura',
    'admin.command.state.active': 'Arakora',
    'admin.command.state.frozen': 'Yarafunzwe',
    'admin.command.state.deleted': 'Yarasibwe',
    'admin.command.state.offered': 'Yatanzwe',
    'admin.command.state.accepted': 'Yemewe',
    'admin.command.state.with_rozine': 'Iri kuri Rozine',
    'admin.command.state.completed': 'Yarangiye',
    'admin.command.state.withdrawn': 'Yakuweho',
    'admin.search.label': 'Shakisha muri iki gice',
    'admin.search.empty_title': 'Nta bihuye',
    'admin.search.clear': 'Siba ibyo washakishije',
    'admin.search.empty_body':
        'Nta kintu muri {section} gihuye na “{term}”. Gerageza ijambo rigufi cyangwa irindi.',
    'admin.account.open': 'Konti, {name}',
    'settings.back_to_console': 'Subira kuri konsole y’ubuyobozi',
    'settings.close.title': 'Gusiba konti',
    'settings.close.description': 'Funga burundu konti yawe ya Rozine',
    'settings.close.danger_zone': 'Ahantu h’akaga',
    'settings.close.ready_hint':
        'Gufunga konti yawe ntibishobora gusubizwa inyuma muri porogaramu.',
    'settings.close.blocked_hint':
        'Hari ibikiri bifunguye. Banza ubirangize mbere yo gufunga konti yawe.',
    'settings.close.blocked_title': 'Mbere y’uko usiba konti yawe',
    'settings.close.blocked_description':
        'Konti yawe iguma ifunguye kugeza buri kimwe muri ibi kirangiye.',
    'settings.close.settle': 'Jyayo',
    'settings.close.keep': 'Gumana konti yanjye',
    'settings.close.confirm_title': 'Gusiba konti yawe?',
    'settings.close.confirm_description':
        'Ibi bifunga konti yawe ya Rozine ku nshingano zose ifite.',
    'settings.close.consequence.sign_in':
        'Ntuzongera kwinjira, kandi konti zawe zihuje zo kwakiriraho amafaranga ntizizongera gukoreshwa.',
    'settings.close.consequence.records':
        'Rozine ibika inyandiko zawe mu gihe amategeko y’u Rwanda agenga imari n’imisoro ateganya, hanyuma ikazisiba.',
    'settings.close.consequence.reopen':
        'Kugira ngo uzayifungure nyuma, andikira info@rozine.rw.',
    'settings.close.warning':
        'Gusiba ntibikuraho amafaranga ayo ari yo yose ubereyemo cyangwa ubereyemo abandi. Rozine ishobora kubika inyandiko zisabwa n’amategeko, imisoro no kurwanya iyezandonke hakurikijwe Amabwiriza yacu.',
    'settings.close.reason': 'Kuki ugiye? (si ngombwa)',
    'settings.close.password': 'Ijambo ry’ibanga',
    'settings.close.type_delete': 'Andika DELETE kugira ngo wemeze',
    'settings.close.submit': 'Siba konti burundu',
    'settings.close.processing': 'Birimo gusibwa…',
    'settings.close.role.investor': 'Umushoramari',
    'settings.close.role.business': 'Ubucuruzi',
    'settings.close.role.auditor': 'Umugenzuzi',
    'settings.close.role.staff': 'Abakozi',
    'settings.close.blocker.STAFF_ACCOUNT':
        'Konti z’abakozi zifungwa n’umuyobozi, si muri igenamiterere.',
    'settings.close.blocker.INVESTOR_WALLET_BALANCE':
        'Ikotomoni yawe iracyafite amafaranga. Banza uyakure uyashyire kuri konti yawe.',
    'settings.close.blocker.INVESTOR_MONEY_MOVING':
        'Hari amafaranga yoherejwe ataragera. Tegereza agere, hanyuma uyakure.',
    'settings.close.blocker.INVESTOR_COMMITMENTS':
        'Ufite amafaranga wiyemeje gushora mu bukangurambaga butararangira.',
    'settings.close.blocker.INVESTOR_HOLDINGS':
        'Uracyafite inyandiko z’umwenda zikiri kwishyurwa. Zigurishe ku isoko cyangwa utegereze zishyurwe.',
    'settings.close.blocker.INVESTOR_MARKET_ORDERS':
        'Ufite igicuruzwa cyangwa igura bifunguye ku isoko. Banza ubihagarike cyangwa ubirangize.',
    'settings.close.blocker.BUSINESS_LIVE_RAISE':
        'Ubucuruzi bwawe bufite ubukangurambaga bukiri gukorwa cyangwa butaratangwa.',
    'settings.close.blocker.BUSINESS_APPLICATION_IN_REVIEW':
        'Ubucuruzi bwawe bufite ubusabe buri gusuzumwa.',
    'settings.close.blocker.BUSINESS_REPAYMENTS_OWED':
        'Ubucuruzi bwawe buracyafitiye abashoramari amafaranga yo kwishyura.',
    'settings.close.blocker.BUSINESS_WALLET_BALANCE':
        'Ikotomoni y’ubucuruzi bwawe iracyafite amafaranga. Banza uyakure.',
    'settings.close.blocker.BUSINESS_MONEY_MOVING':
        'Hari amafaranga yoherejwe ku ikotomoni y’ubucuruzi ataragera.',
    'settings.close.blocker.AUDITOR_OPEN_AUDITS':
        'Ufite igenzura wahawe cyangwa urimo gukorwa. Banza urirangize cyangwa uryange.',
    'settings.close.blocker.AUDITOR_REPORTS_PENDING':
        'Ufite raporo itararangira. Banza uyirangize.',
    'admin.account.close': 'Funga urutonde rwa konti',
    'admin.account.sign_out': 'Sohoka',
    'admin.role.analyst': 'Umusesenguzi',
    'admin.role.approver': 'Uwemeza',
    'admin.role.superadmin': 'Umuyobozi mukuru',
    'admin.role.access.analyst': 'Uburenganzira bwo gutondeka',
    'admin.role.access.approver': 'Uburenganzira bwo kwemeza',
    'admin.role.access.superadmin': 'Uburenganzira bwose',
    'admin.role.compliance': 'Kubahiriza amategeko',
    'admin.role.access.compliance': 'Uburenganzira bwo kubahiriza amategeko',
    'admin.role.treasury': 'Imari',
    'admin.policy.investor_cap_percent':
        'Igice kinini umuntu ku giti cye ashobora kugira mu bukusanyamari',
    'admin.policy.institution_cap_percent':
        'Igice kinini ikigo gishobora kugira mu bukusanyamari',
    'admin.policy.institution_min_commitment':
        'Ibyo ikigo kiyemeza byibuze · buri kwezi',
    'admin.policy.institution_reminder_day':
        "Kwibutsa kongeramo amafaranga bitangira · umunsi w'ukwezi",
    'admin.policy.raise_open_percent':
        "Ikusanya rifunguka · amafaranga y'ishoramari ryikora ahari",
    'admin.policy.hint.investor_cap_percent':
        'Igipimo umushoramari ku giti cye ashobora kugira mu bukusanyamari bumwe. Abashinze bemeza impinduka.',
    'admin.policy.hint.institution_cap_percent':
        "Igipimo umushoramari w'ikigo ashobora kugira mu bukusanyamari bumwe. Abashinze bemeza impinduka.",
    'admin.policy.hint.institution_min_commitment':
        'Amafaranga make ikigo kiyemeza gushora buri kwezi binyuze kuri Auto-Deploy.',
    'admin.policy.hint.institution_reminder_day':
        "Umunsi ibigo bitangira kwibutswa kongeramo amafaranga y'ukwezi gutaha.",
    'admin.policy.hint.raise_open_percent':
        "Igice cy'ikusanya ishoramari ryikora rigomba kubasha kugura mbere y'uko rifunguka. 0% rifungura buri kusanya ako kanya. Abashinze bemeza impinduka.",
    'admin.role.founder': 'Uwashinze',
    'admin.role.access.founder': "Yemeza impinduka z'amategeko",
    'admin.role.supervisor': 'Umugenzuzi wa CMA',
    'admin.role.access.supervisor': 'Areba byose, nta cyo ahindura',
    'admin.policy_changes.title': 'Amategeko abashinze bemeza',
    'admin.policy_changes.intro': {
        one: 'Impinduka ikurikizwa ari uko uwashinze {count} ayemeje.',
        other: 'Impinduka ikurikizwa ari uko abashinze bombi bayemeje (byemezo {count}), buri wese ukwe. Kwanga kumwe kurayihagarika.',
    },
    'admin.policy_changes.waiting': 'Bitegereje · {done} kuri {count} byemejwe',
    'admin.policy_changes.proposed': '{from} → {to}, byasabwe na {name}',
    'admin.policy_changes.approved_by': 'Byemejwe na {name}',
    'admin.policy_changes.you_decided':
        'Wafashe icyemezo. Undi washinze ni we ukurikiyeho.',
    'admin.policy_changes.approve': 'Emeza',
    'admin.policy_changes.reject': 'Anga',
    'admin.policy_changes.change': 'Saba impinduka',
    'admin.policy_changes.new_value': 'Agaciro gashya ka {name}',
    'admin.policy_changes.range': 'Kuva kuri {min} kugeza kuri {max}',
    'admin.policy_changes.next': 'Komeza',
    'admin.policy_changes.cancel': 'Reka',
    'admin.policy_changes.day': 'Umunsi wa {day}',
    'admin.policy_changes.unit.years': {
        one: 'Umwaka {count}',
        other: 'Imyaka {count}',
    },
    'admin.policy_changes.unit.hours': {
        one: 'Isaha {count}',
        other: 'Amasaha {count}',
    },
    'admin.policy_changes.unit.days': {
        one: 'Umunsi {count}',
        other: 'Iminsi {count}',
    },
    'admin.policy_changes.unit.months': {
        one: 'Ukwezi {count}',
        other: 'Amezi {count}',
    },
    'admin.policy_changes.unit.minutes': {
        one: 'Umunota {count}',
        other: 'Iminota {count}',
    },
    'admin.policy_changes.step': 'Ku ntambwe za {step}',
    'admin.policy.affects.investor_cap_percent':
        'Bikurikizwa ku bigurwa no gushora byikora guhera ubu. Imigabane abashoramari basanganywe iragumaho.',
    'admin.policy.affects.institution_cap_percent':
        'Bikurikizwa ku bigurwa n’ibigo guhera ubu. Imigabane basanganywe iragumaho.',
    'admin.policy.affects.institution_min_commitment':
        'Bikurikizwa ku bigo bisaba cyangwa bihindura ubwitange guhera ubu. Ubwitange bwari busanzweho bugumana amafaranga yabwo.',
    'admin.policy.affects.institution_reminder_day':
        'Bikurikizwa ku bibutsa bikurikira. Ibyibutsa byoherejwe ntibihinduka.',
    'admin.policy.affects.raise_open_percent':
        'Bikurikizwa ku bukusanyirizo butarafungurwa. Ubwafunguwe bukomeza gufunguye.',
    'admin.policy.affects.sandbox_businesses':
        'Bikurikizwa ku byemezo guhera ubu. Nta bucuruzi busanzwe bukora bukurwamo.',
    'admin.policy.affects.sandbox_investors':
        'Bikurikizwa ku byemezo by’umwirondoro guhera ubu. Nta mushoramari wemejwe ukurwamo.',
    'admin.policy.affects.sandbox_principal':
        'Bikurikizwa ku bukusanyirizo bufungurwa guhera ubu. Impapuro zamaze gukusanywa zigumana igishoro cyazo.',
    'admin.policy.affects.target_dscr':
        'Bigena ingano y’ibitekerezo bishya. Ibyamaze gukorwa, ibyasinywe n’impapuro zikora bigumana ubwishingizi byagenweho.',
    'admin.policy.affects.unit_price':
        'Bikurikizwa ku bitekerezo bikozwe guhera ubu. Ibyegeranywa kugeza ubu: {count}. Buri kimwe kigumana igiciro cy’igice cyacyo, kimwe n’ishoramari, ibyo bafite n’ibyishyurwa byacyo. Inyandiko nto n’inini zigomba kuba ibice byuzuye.',
    'admin.policy.affects.min_principal':
        'Bikurikizwa ku bitekerezo bishya. Ibyamaze gukorwa n’impapuro zikora bigumana imbibi byagenweho.',
    'admin.policy.affects.max_principal':
        'Bikurikizwa ku bitekerezo bishya no ku nguzanyo nini ubucuruzi bumwe bwemerewe. Ibyamaze gukorwa n’impapuro zikora bigumana ibyabyo.',
    'admin.policy.affects.revenue_cap':
        'Bikurikizwa ku bitekerezo bishya. Ibyamaze gukorwa n’impapuro zikora bigumana igipimo byagenweho.',
    'admin.policy.affects.minimum_age':
        'Bikurikizwa ku igenzura ry’umwirondoro ritanzwe guhera ubu. Abashoramari bemejwe bakomeza kwemezwa.',
    'admin.policy.affects.complaint_acknowledge':
        'Bikurikizwa ku bibazo bitanzwe guhera ubu. Ibibazo bifunguye ubu: {count}. Bigumana igihe ntarengwa cyabyo.',
    'admin.policy.affects.complaint_resolve':
        'Bikurikizwa ku bibazo bitanzwe guhera ubu. Ibibazo bifunguye ubu: {count}. Bigumana igihe ntarengwa cyabyo.',
    'admin.policy.affects.withdrawal_min':
        'Bikurikizwa ku bikurwa bisabwe guhera ubu. Buri kubikuza kwabaye kugumana imbibi kwakozweho.',
    'admin.policy.affects.withdrawal_max':
        'Bikurikizwa ku bikurwa bisabwe guhera ubu. Buri kubikuza kwabaye kugumana imbibi kwakozweho.',
    'admin.policy.affects.resale_listing_days':
        'Bikurikizwa ku bicuruzwa byongera kugurishwa bishyizweho guhera ubu. Ibifunguye ubu: {count}. Bigumana igihe birangirira.',
    'admin.policy.affects.resale_reservation_minutes':
        'Bikurikizwa ku bifatwa guhera ubu. Ibisanzwe bifashwe bigumana igihe birangirira.',
    'admin.policy.affects.cpa_weekly_limit':
        'Bikurikizwa ku bafatanyabikorwa b’igenzura binjira guhera ubu. Abasanzwe: {count}. Bagumana imbibi zabo.',
    'admin.policy.affects.platform_fee':
        'Bikurikizwa ku nguzanyo zishyurwa guhera ubu. Izamaze kwishyurwa: {count}. Buri imwe igumana amafaranga y’serivisi yishyuweho.',
    'admin.policy.affects.cpa_share':
        'Bikurikizwa ku nguzanyo zishyurwa guhera ubu. Izamaze kwishyurwa: {count}. Buri imwe igumana umugabane w’umugenzuzi yishyuweho.',
    'admin.policy.affects.resale_fee':
        'Bikurikizwa ku byamamazwa byo kongera kugurisha bishyirwaho guhera ubu. Ibifunguye ubu: {count}. Buri igurishwa ribikomokaho rigumana amafaranga yabyo.',
    'admin.policy.affects.cooling_off_hours':
        'Bikurikizwa ku mashoramari akozwe guhera ubu. Ubukangurambaga bufunguye ubu: {count}. Buri shoramari rigumana igihe cyo kwisubiraho ryakoreweho.',
    'admin.policy.affects.withdrawal_fee':
        "Bireba amafaranga asabwe kubikuzwa guhera ubu. Ayabikujwe kugeza ubu: {count}. Buri kubikuza kugumana amafaranga yaciwe; ukubikuza kunaniranye gusubiza amafaranga yose, harimo n'ayo yaciwe.",
    'admin.policy.affects.repayment_fee':
        'Bireba ubwishyu bukozwe guhera ubu. Ubwishyu bwakozwe kugeza ubu: {count}. Buri bwishyu bugumana amafaranga bwaciwe; ayo mafaranga yongerwa ku byiciro kandi ntagera ku bashoramari.',
    'investor.wallet.rozine_fee': 'Amafaranga ya Rozine',
    'admin.policy_changes.stage.propose.body_founder':
        "Nta kirahinduka. Icyifuzo cyawe gifatwa nk'icyemezo cyawe; undi washinze agomba na we kucyemeza mbere y'uko gikurikizwa.",
    'admin.today.attention.policy_decisions':
        "Impinduka z'amategeko zigutegereje",
    'admin.policy.affects.listing_fee':
        'Bikurikizwa ku nguzanyo zishyurwa guhera ubu, no ku mafaranga buri cyifuzo gishya cyerekana. Izamaze kwishyurwa: {count}. Buri imwe igumana amafaranga yishyuweho.',
    'admin.policy.affects.application_fee':
        'Bikurikizwa ku nguzanyo zishyurwa guhera ubu, no ku mafaranga buri cyifuzo gishya cyerekana. Izamaze kwishyurwa: {count}. Buri imwe igumana amafaranga yishyuweho.',
    'admin.policy.option.min_rating.none':
        'Nta na kimwe · amanota yose yemerewe gushaka igishoro',
    'admin.policy.option.min_rating.distressed': 'Ufite ibibazo cyangwa hejuru',
    'admin.policy.option.min_rating.stable': 'Uhamye cyangwa hejuru',
    'admin.policy.option.min_rating.strong': 'Ukomeye gusa',
    'admin.policy.term.distressed': 'Ufite ibibazo cyangwa hejuru',
    'admin.policy.term.stable': 'Uhamye cyangwa hejuru',
    'admin.policy.term.strong': 'Ukomeye gusa',
    'admin.policy.affects.min_revenue':
        'Bikurikizwa ku biciro bikozwe guhera ubu. Ibiciro byakozwe: {count}. Buri giciro kigumana urugero fatizo cyabazweho.',
    'admin.policy.affects.min_rating':
        'Bikurikizwa ku biciro bikozwe guhera ubu. Ibiciro byakozwe: {count}. Buri giciro kigumana amanota make cyabazweho.',
    'admin.policy.affects.max_notes':
        'Bikurikizwa ku bukangurambaga bufunguwe guhera ubu. Ubukangurambaga butarafungwa: {count}. Buri bukangurambaga bugumana umubare wemewe igihe bwafungurwaga.',
    'admin.policy.affects.withdrawal_daily_cap':
        'Bikurikizwa ku kubikuza gusabwe guhera ubu. Ibikuzwa byakozwe: {count}. Buri kimwe kigumana igisenge cyagenzuweho.',
    'admin.policy.affects.raise_days':
        'Bikurikizwa ku bukangurambaga bufungurwa guhera ubu. Ubufunguye ubu: {count}. Buri bumwe bugumana itariki yabwo ntarengwa.',
    'admin.policy.affects.first_issue_months':
        'Bikurikizwa ku bipimo bikozwe guhera ubu ku bukangurambaga bwa mbere. Igipimo cyamaze gukorwa, n’impapuro zose zatanzwe, bigumana igihe byapimiweho.',
    'admin.policy.affects.rate_strong':
        'Bikurikizwa ku bipimo bikozwe guhera ubu. Igipimo cyamaze gukorwa, n’impapuro zose zatanzwe, bigumana inyungu byagenwe.',
    'admin.policy.affects.rate_stable':
        'Bikurikizwa ku bipimo bikozwe guhera ubu. Igipimo cyamaze gukorwa, n’impapuro zose zatanzwe, bigumana inyungu byagenwe.',
    'admin.policy.affects.rate_distressed':
        'Bikurikizwa ku bipimo bikozwe guhera ubu. Igipimo cyamaze gukorwa, n’impapuro zose zatanzwe, bigumana inyungu byagenwe.',
    'admin.policy.affects.rate_month_step':
        'Bikurikizwa ku bipimo bikozwe guhera ubu. Igipimo cyamaze gukorwa, n’impapuro zose zatanzwe, bigumana inyungu byagenwe.',
    'admin.policy.affects.min_term':
        'Bikurikizwa ku bipimo bikozwe guhera ubu no ku gihe ubucuruzi bushobora guhitamo. Igipimo cyamaze gukorwa, n’impapuro zose zatanzwe, bigumana igihe n’inyungu byabyo.',
    'admin.policy.affects.max_term':
        'Bikurikizwa ku bipimo bikozwe guhera ubu no ku gihe ubucuruzi bushobora guhitamo. Igipimo cyamaze gukorwa, n’impapuro zose zatanzwe, bigumana igihe n’inyungu byabyo.',
    'admin.policy.affects.repeat_issue_months':
        'Bikurikizwa ku bipimo bikozwe guhera ubu ku bukangurambaga busubiwemo. Igipimo cyamaze gukorwa, n’impapuro zose zatanzwe, bigumana igihe byapimiweho.',
    'admin.policy_changes.history': 'Ibyemezo biheruka',
    'admin.policy_changes.history_row': '{name}: {from} → {to} · {by}',
    'admin.policy_changes.status.applied': 'Birakurikizwa',
    'admin.policy_changes.status.rejected': 'Byanzwe',
    'admin.policy_changes.status.pending': 'Bitegereje',
    'admin.policy_changes.stage.propose.title':
        'Guhindura {name} kuva kuri {from} ujya kuri {to}?',
    'admin.policy_changes.stage.propose.body':
        "Nta kirahinduka. Abashinze bombi bagomba kubyemeza, buri wese ukwe, mbere y'uko bikurikizwa.",
    'admin.policy_changes.stage.propose.cta': 'Saba impinduka',
    'admin.policy_changes.stage.propose.placeholder':
        'Kuki iyi mpinduka? Abashinze barabisoma mbere yo gufata icyemezo.',
    'admin.policy_changes.stage.approve.title':
        'Kwemeza {name}: {from} → {to}?',
    'admin.policy_changes.stage.approve.body':
        'Icyemezo cyawe kibikwa mu izina ryawe. Impinduka ikurikizwa iyo abashinze bose bayemeje.',
    'admin.policy_changes.stage.approve.cta': 'Emeza impinduka',
    'admin.policy_changes.stage.approve.placeholder': 'Impamvu wemeje.',
    'admin.policy_changes.stage.reject.title': 'Kwanga {name}: {from} → {to}?',
    'admin.policy_changes.stage.reject.body':
        'Kwanga bihagarika iyi mpinduka. Agaciro gakurikizwa ntikazahinduka.',
    'admin.policy_changes.stage.reject.cta': 'Anga impinduka',
    'admin.policy_changes.stage.reject.placeholder': 'Impamvu wanze.',
    'admin.role.access.treasury': "Uburenganzira bw'imari",
    'admin.kyc.intro':
        'Igenzura ry’umwirondoro ry’abantu bashaka gushora imari. Fungura rimwe usome inyandiko zaryo n’igenzura ryikora. Ufatira icyemezo ku rupapuro rw’Abakoresha, aho KYC ya buri muntu yemezwa, isubizwa cyangwa yangwa.',
    'admin.kyc.tabs': "Imiterere y'igenzura",
    'admin.kyc.tab.submitted': 'Bitegereje gusuzumwa',
    'admin.kyc.tab.decided': 'Byafatiwe icyemezo',
    'admin.kyc.table': 'Ibisabwa byo kugenzura umwirondoro',
    'admin.kyc.queue': "Urutonde rw'isuzuma rya KYC",
    'admin.kyc.col.document': 'Inyandiko',
    'admin.kyc.col.applicant': 'Usaba',
    'admin.kyc.col.checks': 'Igenzura ryikora',
    'admin.kyc.submitted_ago': 'Byoherejwe {ago}',
    'admin.kyc.checks.passed': 'Igenzura rya KYC ryikora ryose ryatsinze',
    'admin.kyc.checks.screening':
        "Imyaka, nimero y'indangamuntu, inyandiko, ifoto · ibihano na PEP bigenzurwa buri saha na mbere yo kwemeza",
    'admin.kyc.check.age': 'Imyaka 18 cyangwa irenga',
    'admin.kyc.check.id_number': "Imiterere ya nimero y'indangamuntu",
    'admin.kyc.check.documents': "Amafoto y'inyandiko yoherejwe",
    'admin.kyc.check.selfie': 'Ifoto yafashwe',
    'admin.kyc.stats.aml': "Imenyesha ry'iyezandonke",
    'admin.kyc.stats.sanctions': "Abahuye n'ibihano",
    'admin.kyc.stats.not_connected': 'Ntibihujwe',
    'admin.kyc.stats.aml_sub':
        "Igenzura ry'ibikorwa by'amafaranga ntiriratangira",
    'admin.kyc.stats.sanctions_sub':
        "Abahuye n'ibihano cyangwa PEP bategereje, bakemurirwa muri Exceptions",
    'admin.kyc.col.status': 'Uko bihagaze',
    'admin.kyc.col.decision': 'Icyemezo',
    'admin.kyc.review': 'Gusuzuma',
    'admin.kyc.review_named': 'Gusuzuma {name}',
    'admin.kyc.stats.completion': 'Dosiye za KYC zemejwe',
    'admin.kyc.stats.completion_sub':
        '{verified} kuri {total} zatanzwe muri porogaramu',
    'admin.kyc.stats.percent': '{value}%',
    'admin.kyc.stats.pending': 'Ibitegereje isuzuma',
    'admin.kyc.stats.turnaround': 'Igihe kigereranyo amasaha {hours}',
    'admin.kyc.stats.turnaround_none': 'Nta cyemezo mu minsi 30',
    'admin.kyc.id_type.national_id': 'Indangamuntu',
    'admin.kyc.id_type.passport': 'Pasiporo',
    'admin.kyc.id_type.drivers_license': 'Uruhushya rwo gutwara',
    'admin.kyc.status.draft': 'Byongeye gufungurwa',
    'admin.kyc.status.submitted': 'Bitegereje',
    'admin.kyc.status.approved': 'Byemejwe',
    'admin.kyc.licence.title': 'Uruhushya rwa ICPAR',
    'admin.kyc.licence.number': 'Uruhushya {number}',
    'admin.kyc.licence.expires': 'Ruzarangira {date}',
    'admin.kyc.slot.certificate': 'Icyemezo cya ICPAR',
    'admin.kyc.purpose.business':
        "Ku bwinjiriro bwa Ubucuruzi · nta bwinjiriro bw'Umushoramari nyuma yo kwemezwa",
    'admin.kyc.purpose.auditor':
        "Ku bwinjiriro bw'Umugenzuzi · kwemeza bigenzura n'uruhushya rwa ICPAR bikamugira Umugenzuzi",
    'admin.kyc.status.rejected': 'Byasubijwe',
    'admin.kyc.empty.submitted': 'Nta bisabwa bitegereje gusuzumwa.',
    'admin.kyc.empty.decided': 'Nta cyemezo kirafatwa.',
    'admin.kyc.more': 'Erekana ibindi',
    'admin.kyc.drawer': 'Igisabwa cyo kugenzura umwirondoro',
    'admin.kyc.facts': 'Amakuru yoherejwe',
    'admin.kyc.fact.date_of_birth': "Itariki y'amavuko",
    'admin.kyc.fact.id_type': 'Inyandiko',
    'admin.kyc.fact.id_number': "Nimero y'inyandiko",
    'admin.kyc.fact.submitted_at': 'Byoherejwe',
    'admin.kyc.documents': 'Inyandiko',
    'admin.kyc.slot.front': "Imbere h'indangamuntu",
    'admin.kyc.slot.back': "Inyuma h'indangamuntu",
    'admin.kyc.slot.selfie': 'Ifoto yawe',
    'admin.kyc.slot.passport': "Urupapuro rw'ifoto rwa pasiporo",
    'admin.kyc.document.replaced': 'Ifayili yasimbuwe',
    'admin.kyc.document.meta': '{name} · {size} KB',
    'admin.kyc.document.open': 'Kuramo {name}',
    'admin.kyc.document.download': 'Kuramo',
    'admin.kyc.document.current': "Inyandiko z'ubu",
    'admin.kyc.document.earlier': 'Izoherejwe mbere',
    'admin.kyc.document.earlier_hint':
        "Amafayili umuntu yasimbuje ayo yohereje nyuma. Abikwa nk'amateka kandi ntiyitirirwa ubwoko bw'inyandiko, kuko ibiyagaragaraho bitagenzuwe.",
    'admin.kyc.document.view': 'Reba {slot}',
    'admin.kyc.document.show': 'Reba',
    'admin.kyc.document.view_file': 'Reba {name}',
    'admin.kyc.document.pdf': 'PDF',
    'admin.kyc.viewer.position': '{index} kuri {total}',
    'admin.kyc.viewer.new_tab': 'Fungura mu idirishya rishya',
    'admin.kyc.viewer.close': 'Funga aho kureba',
    'admin.kyc.viewer.previous': 'Inyandiko ibanza',
    'admin.kyc.viewer.next': 'Inyandiko ikurikira',
    'admin.kyc.decision': 'Icyemezo',
    'admin.kyc.history': 'Amateka',
    'admin.kyc.command.verification.save': 'Intambwe yabitswe',
    'admin.kyc.command.verification.upload': 'Inyandiko yashyizweho',
    'admin.kyc.command.verification.submit': 'Byoherejwe gusuzumwa',
    'admin.kyc.command.verification.approve':
        "Byemejwe n'ushinzwe kubahiriza amategeko",
    'admin.kyc.command.verification.reject':
        "Byasubijwe n'ushinzwe kubahiriza amategeko",
    'admin.kyc.approve': 'Emeza',
    'admin.kyc.reject': 'Subiza',
    'admin.kyc.stage.approve.title': 'Emeza uyu mwirondoro',
    'admin.kyc.stage.approve.body':
        'Ibi byemeza uyu muntu kandi bimufungurira kuba Umushoramari. Vuga ibyo wagenzuye.',
    'admin.kyc.stage.approve.cta': 'Emeza umwirondoro',
    'admin.kyc.stage.approve.placeholder':
        "urugero: Ifoto, nimero n'ifoto ye bihuye na nyir'konti",
    'admin.kyc.stage.reject.title': 'Subiza iri genzura kugira ngo rikosorwe',
    'admin.kyc.stage.reject.body':
        'Hitamo ibyo uyu muntu agomba guhindura kandi uvuge impamvu. Arabimenyeshwa kuri imeyili kandi akabona buri kintu cyagaragajwe ku ifishi ye.',
    'admin.kyc.stage.reject.cta': 'Subiza ngo bikosorwe',
    'admin.kyc.stage.reject.placeholder':
        "urugero: Ifoto y'indangamuntu ntigaragara neza. Ohereza indi isobanutse.",
    'admin.nav.mail_testers': 'Abagerageza imeyili z’igerageza',
    'admin.section.mail_testers.title': 'Abagerageza imeyili z’igerageza',
    'admin.section.mail_testers.subtitle':
        'Abo urubuga rw’igerageza rushobora koherereza imeyili nyazo. Ku rubuga rw’igerageza gusa.',
    'admin.section.mail_testers.search':
        'Shakisha ugerageza ukoresheje imeyili…',
    'admin.mail_testers.intro':
        'Urubuga rw’igerageza rwohereza imeyili nyazo ku bagerageza bemewe gusa; izindi zirahagarikwa. Ongeraho hano aderesi nyayo y’ugerageza, ugaragaze impamvu. Buri gihinduka kibikwa mu izina ryawe.',
    'admin.mail_testers.server.title': 'Bemewe buri gihe kuri iyi seriveri',
    'admin.mail_testers.server.body':
        'Byashyizwe kuri seriveri y’igerageza. Bihindurirwe aho, si hano.',
    'admin.mail_testers.add.label': 'Ongeraho ugerageza',
    'admin.mail_testers.add.email': 'Aderesi ya imeyili y’ugerageza',
    'admin.mail_testers.add.placeholder': 'izina@urugero.com',
    'admin.mail_testers.add.cta': 'Ongeraho ugerageza',
    'admin.mail_testers.table': 'Abagerageza bavuzwe mu mazina',
    'admin.mail_testers.col.email': 'Imeyili',
    'admin.mail_testers.col.added_by': 'Yongeweho na',
    'admin.mail_testers.col.added_at': 'Yongeweho',
    'admin.mail_testers.col.actions': 'Ibikorwa',
    'admin.mail_testers.remove': 'Kuraho',
    'admin.mail_testers.remove_label': 'Kuraho {email}',
    'admin.mail_testers.empty': 'Nta bagerageza bavuzwe mu mazina barahari.',
    'admin.mail_testers.stage.add.title': 'Ongeraho {email} nk’ugerageza',
    'admin.mail_testers.stage.add.body':
        'Urubuga rw’igerageza ruzashobora koherereza iyi aderesi imeyili nyazo, harimo ubutumwa bwo kwiyandikisha n’ubwo guhindura ijambobanga.',
    'admin.mail_testers.stage.add.cta': 'Ongeraho ugerageza',
    'admin.mail_testers.stage.add.placeholder':
        'Kuki uyu muntu akeneye imeyili z’igerageza?',
    'admin.mail_testers.stage.remove.title': 'Kuraho {email}',
    'admin.mail_testers.stage.remove.body':
        'Urubuga rw’igerageza ruzahita ruhagarika kohereza imeyili kuri iyi aderesi.',
    'admin.mail_testers.stage.remove.cta': 'Kuraho ugerageza',
    'admin.mail_testers.stage.remove.placeholder':
        'Kuki uyu ugerageza akuweho?',
    'admin.drawer.close': 'Funga',
    'admin.stage.reason_label': 'Impamvu yandikwa',
    'admin.stage.logged_as':
        "Byandikwa mu bubiko bw'igenzura nka {name} · {role}",
    'admin.stage.cancel': 'Reka',
    'admin.rating.pending': 'Ntiragenerwa amanota',
    'admin.rating.of_five': '{band} {score} / 5',
    'admin.rating.band.strong': 'Ikomeye',
    'admin.rating.band.stable': 'Ihamye',
    'admin.rating.band.weak': 'Intege nke',
    'admin.rating.band.distressed': 'Iri mu bibazo',
    'admin.design.ratings.weights.title': 'Uko amanota abarwa',
    'admin.design.ratings.weights.sub':
        "Buri gipimo gishyirwa hagati ya 0 na 100, kigahabwa uburemere, bigateranywa; amanota agabanyijwe na 20 ni amanota kuri 5. Imipaka y'imyitwarire ikurikizwa nyuma.",
    'admin.design.ratings.weights.empty':
        "Abasesenguzi b'inguzanyo bonyine ni bo babona uru rutonde.",
    'admin.design.ratings.bands.title': 'Ibyiciro',
    'admin.design.ratings.bands.empty':
        "Abasesenguzi b'inguzanyo bonyine ni bo babona ibyiciro.",
    'admin.engine.target_dscr': 'DSCR igamijwe',
    'admin.engine.minimum_dscr': 'DSCR ntoya',
    'admin.engine.repeat_monthly_dscr': 'DSCR ya buri kwezi · indi nshuro',
    'admin.engine.min_principal': 'Ubusabe buto',
    'admin.engine.max_principal': 'Ubusabe bunini',
    'admin.engine.issuance_unit': 'Ubusabe buzengurutswa kuri',
    'admin.engine.first_issue_months': 'Amezi agenzuwe · bwa mbere',
    'admin.engine.repeat_issue_months': 'Amezi agenzuwe · indi nshuro',
    'admin.engine.tenors': 'Igihe · amezi',
    'admin.engine.rate_band': "Urwego rw'inyungu · ihamye",
    'admin.engine.platform_fee': "Amafaranga y'urubuga · igihe cyo gutanga",
    'admin.engine.cpa_share': "Umugabane w'umugenzuzi",
    'admin.engine.coverage': 'Ubushobozi bwo kwishyura umwenda',
    'admin.engine.cfads_margin': 'Amafaranga aboneka / amafaranga yinjiye',
    'admin.engine.nocf_stability': "Ugutekana kw'amafaranga y'ibikorwa",
    'admin.engine.positive_months': 'Amezi afite amafaranga asigaye',
    'admin.engine.history_depth': "Amezi y'amateka",
    'admin.engine.conduct': 'Imyitwarire yo kwishyura no gutanga raporo',
    'admin.engine.adverse_conduct_cap':
        'Umupaka · raporo zakererewe cyangwa zabuze',
    'admin.engine.default_cap': 'Umupaka · kunanirwa kwishyura',
    'admin.engine.strong': 'Bikomeye',
    'admin.engine.stable': 'Bihamye',
    'admin.engine.weak': 'Bidakomeye',
    'admin.engine.distressed': 'Mu bibazo',
    'admin.design.engines.sizing.sub':
        "Imipaka ine yose irakurikizwa, iya hasi ni yo ikurikizwa: ubushobozi kuri DSCR igamijwe, amafaranga yasabwe, ubusabe bunini n'umwanya usigaye. Ubusabe buri munsi y'ubuto bwemewe buranga. Nyuma amafaranga aragabanywa kugeza DSCR igamijwe yubahirijwe, akazengurutswa ku rugero rwo gutanga.",
    'admin.design.ratings.movers.title': 'Ibihindura amanota',
    'admin.design.ratings.movers.sub':
        "Buri raporo y'imari yemejwe isubiramo ibipimo by'imari, bityo kuzamuka cyangwa kugabanuka kw'amafaranga yinjiye bihindura amanota. Kwishyura na raporo za buri kwezi bihindura imyitwarire, kandi imipaka igumisha amanota hasi igihe hari ibirarane, kutubahiriza raporo cyangwa kunanirwa kwishyura. Nta mukozi ushobora kubihindura.",
    'admin.design.ratings.movers.empty':
        "Abasesenguzi b'inguzanyo bonyine ni bo babona ibihindura amanota.",
    'admin.engine.new_issuer_conduct':
        'Imyitwarire mbere yo kwishyura · kuri 100',
    'admin.engine.instalment_conduct':
        "Ibyishyuwe ku gihe · umugabane w'imyitwarire",
    'admin.engine.report_conduct':
        "Raporo za buri kwezi ku gihe · umugabane w'imyitwarire",
    'admin.policy.eyebrow': 'Byashyizweho mu mabwiriza',
    'admin.policy.open': 'Politiki',
    'admin.policy.strip.audit_routing': 'Urwego rwo kohereza igenzura',
    'admin.policy.strip.min_statement_years': "Imyaka y'inyandiko ntoya",
    'admin.policy.strip.kyc_reverify': 'Kongera kugenzura KYC',
    'admin.policy.target_dscr': 'DSCR igamijwe',
    'admin.policy.listing_audit': 'Igenzura ryo gushyirwa ku isoko',
    'admin.policy.audit_routing': 'Urugero rwo kohereza mu igenzura',
    'admin.policy.rate_band': "Urugero rw'inyungu · rimwe, byose hamwe",
    'admin.policy.min_revenue': 'Amafaranga yinjira ku mwaka make',
    'admin.policy.min_statement_years': "Imyaka mike y'inyandiko z'imari",
    'admin.policy.rdb_certificate': 'Icyemezo cya RDB',
    'admin.policy.max_notes': "Inyandiko z'umwenda nyinshi zikora / ikigo",
    'admin.policy.platform_fee': 'Amafaranga ya platform · igihe cyo kwishyura',
    'admin.policy.cpa_share': 'Umugabane wa CPA — Kigali',
    'admin.policy.listing_fee': 'Amafaranga yo gushyira ku isoko',
    'admin.policy.repayment_fee': 'Amafaranga yo kwishyura',
    'admin.payments.policy_title': 'Ibiciro bikurikizwa',
    'admin.policy.minimum_age': "Imyaka mike y'umushoramari",
    'admin.policy.identity_evidence': "Inyandiko z'umwirondoro kuri dosiye",
    'admin.policy.complaint_acknowledge': 'Ikirego cyakirwa mu',
    'admin.policy.complaint_resolve': 'Ikirego gikemurwa mu',
    'admin.kyc.policy_title': 'Amategeko yo kubahiriza akurikizwa',
    'admin.policy.min_principal': 'Ubusabe buto',
    'admin.policy.max_principal': 'Ubusabe bunini',
    'admin.policy.first_issue_months': 'Amezi yagenzuwe · bwa mbere',
    'admin.policy.repeat_issue_months': 'Amezi yagenzuwe · gusubiramo',
    'admin.policy.withdrawal_min': 'Kubikuza guto',
    'admin.policy.withdrawal_max': 'Kubikuza kunini',
    'admin.policy.cpa_share_upcountry': 'Umugabane wa CPA — mu ntara',
    'admin.policy.resale_fee': 'Amafaranga yo kugurisha · ugurisha',
    'admin.policy.earnings_fee':
        "Amafaranga ku nyungu z'abashoramari · yavanyweho",
    'admin.policy.cpa_earnings_share':
        'Umugabane wa CPA ku kinyuranyo · ibya kera',
    'admin.policy.application_fee': 'Amafaranga yo gusaba',
    'admin.policy.withdrawal_fee': 'Amafaranga yo kubikuza',
    'admin.policy.min_rating': 'Amanota make yo gukusanya',
    'admin.policy.revenue_cap': 'Ubukusanyamari bunini · ku byinjira',
    'admin.policy.kyc_reverify': 'Kongera kugenzura KYC',
    'admin.policy.late_charge': "Amande y'ubukererwe",
    'admin.policy.miss_grace': "Igihe cy'imbabazi",
    'admin.policy.default_at': 'Kunanirwa kwishyura',
    'admin.policy.auto_freeze': 'Guhagarika byikora iyo hananiwe',
    'admin.policy.min_investment': 'Amafaranga make ashobora gushorwa',
    'admin.policy.cooling_off_hours': 'Igihe cyo kwisubiraho · amasaha',
    'admin.policy.raise_days': 'Igihe cyo gukusanya · iminsi',
    'admin.policy.resale_listing_days':
        'Igihe itangazo ryo kugurisha rimara · iminsi',
    'admin.policy.resale_reservation_minutes': 'Gufatira igicuruzwa · iminota',
    'admin.policy.cpa_dispatch': 'Kohereza CPA',
    'admin.policy.cpa_weekly_limit':
        'Imirimo CPA ihabwa buri cyumweru (bisanzwe)',
    'admin.policy.sandbox_businesses': 'Imbibi za sandbox · ibigo',
    'admin.policy.sandbox_investors': 'Imbibi za sandbox · abashoramari',
    'admin.policy.sandbox_principal': 'Imbibi za sandbox · igishoro gisigaye',
    'admin.policy.residency': 'Aho atuye',
    'admin.policy.risk_statements':
        "Amatangazo y'ingaruka mbere y'ishoramari rya mbere",
    'admin.policy.bank_signatories': 'Umubare muto w’abasinya kuri konti',
    'admin.policy.recovery_rate': 'Igipimo cy’ibigaruzwa iyo umwenda utishyuwe',
    'admin.policy.withdrawal_daily_cap':
        'Igipimo ntarengwa cyo kubikuza ku munsi',
    'admin.policy.hint.bank_signatories':
        "Uhagarariye ubucuruzi umwe ni we usinya. Gusaba abarenze umwe bikenera intambwe yo gusinyira hamwe porogaramu y'ubucuruzi itarabona; kugeza icyo gihe, umubare munini wabuza ubucuruzi bwose gusaba.",
    'admin.policy.hint.recovery_rate':
        "Umugabane w'ideni usigaye uhabwa abafite inyandiko z'umwenda iyo hatishyuwe.",
    'admin.policy.hint.withdrawal_daily_cap':
        'Amafaranga menshi konti imwe ishobora kubikuza ku munsi, ibikuzwa byose hamwe. 0 bivuga ko nta gisenge.',
    'admin.policy.term.pro_rata':
        "Byose, bigabanywa abafite inyandiko z'umwenda ku kigereranyo",
    'admin.policy.term.district_match': "Akarere k'ubucuruzi gahuye",
    'admin.policy.hint.platform_fee':
        'Bikurwa ku mafaranga yakusanyijwe igihe ahabwa ikigo.',
    'admin.policy.hint.cpa_share':
        "Umugabane w'amafaranga y'urubuga uhabwa umugenzuzi ku masezerano y'i Kigali.",
    'admin.policy.hint.cpa_share_upcountry':
        'Bikurikira “Umugabane wa CPA — Kigali” hejuru: FEE-R02 ishyiraho umugabane umwe hose.',
    'admin.policy.hint.earnings_fee':
        "Byavanyweho na BRS v4.1. Abashoramari ntibishyura amafaranga. Kuva ku wa 14 Ukuboza 2026, inyandiko z'umwenda nshya nta kinyuranyo zifite: Rozine ibona amafaranga ya serivisi gusa.",
    'admin.policy.hint.cpa_earnings_share':
        "Ibya kera: bireba gusa inyandiko z'umwenda zashyizweho igiciro mbere ya 14 Ukuboza 2026, zigifite ikinyuranyo cy'amanota 2. Inshya nta kinyuranyo zifite, nta cyo guhindura.",
    'admin.policy.hint.resale_fee':
        "Yishyurwa n'ugurisha iyo inyandiko y'umwenda igurishijwe mbere y'igihe cyayo.",
    'admin.policy.hint.listing_fee':
        'Igice cy’inguzanyo Rozine ifata iyo yishyuwe, hiyongereyeho amafaranga y’urubuga. Byose ni ibya Rozine. Ni 0 muri BRS (FEE-R01).',
    'admin.policy.hint.repayment_fee':
        "Igipimo cya Rozine ku byiciro bya buri bwishyu, cyishyurwa n'ikigo hejuru yabyo. 0% bivuze ntayo (FEE-R01 ubu). Yishyurwa gusa iyo amafaranga ya serivisi yafunguwe muri App Control.",
    'admin.policy.hint.application_fee':
        'Amafaranga angana Rozine ifata ku nguzanyo iyo yishyuwe, bityo ikigo cyanzwe cyangwa kitabonye imari nta cyo cyishyura. 0 bivuze nta na kimwe.',
    'admin.policy.hint.withdrawal_fee':
        'Amafaranga Rozine ifata kuri buri kubikuza kwishyuwe, hiyongereyeho ayo umutanga serivisi aca. 0 bivuze ntayo (LED-R04 ubu). Acibwa gusa igihe amafaranga ya platform afunguye muri App Control.',
    'admin.policy.hint.target_dscr':
        'Ishakishwa rinini rigarukira aho amafaranga yinjira yishyura ku kigero iki.',
    'admin.policy.hint.listing_audit':
        "CPA agenzura buri bukangurambaga mbere y'uko bushyirwa ahagaragara. Ntibihinduka: buri giciro, amanota n'inyandiko isobanura bikorwa hashingiwe ku igenzura ryashyizweho umukono (AUD-R03), bityo ubukangurambaga ntibushobora gushyirwa ahagaragara ritabayeho.",
    'admin.policy.hint.audit_routing':
        'DSCR ntoya yemewe. Munsi yayo, ubusabe buranswe.',
    'admin.policy.hint.min_rate':
        "Inyungu ntoya inyandiko y'umwenda ishobora kugira, byose hamwe. Igenwa n'imbonerahamwe y'inyungu iri hejuru.",
    'admin.policy.hint.max_rate':
        "Inyungu nini inyandiko y'umwenda ishobora kugira, byose hamwe. Igenwa n'imbonerahamwe y'inyungu iri hejuru.",
    'admin.policy.hint.unit_price':
        'Igiciro cy’igice kimwe cy’inyandiko, bityo n’ishoramari rito rishoboka. Buri kegeranya kagumana igiciro cy’igice cyo ku gitekerezo cyako.',
    'admin.policy.hint.min_term': "Igihe gito cyemewe cy'inyandiko y'umwenda.",
    'admin.policy.hint.max_term':
        "Igihe kinini cyemewe cy'inyandiko y'umwenda.",
    'admin.policy.hint.min_principal':
        'Ishakishwa rito ikigo gishobora gusaba.',
    'admin.policy.hint.max_principal':
        'Ishakishwa rinini ikigo gishobora gusaba.',
    'admin.policy.hint.min_rating': 'Amanota make yemerewe gushaka igishoro.',
    'admin.policy.hint.revenue_cap':
        "Ishakishwa rinini, nk'umugabane w'amafaranga ikigo cyinjiza.",
    'admin.policy.hint.registration_countries':
        'Ni u Rwanda gusa: KYC-R03 isaba kwandikwa muri RDB, kandi sandbox ikorera ibigo byo mu Rwanda gusa. Bizafungurwa CMA niyagura sandbox.',
    'admin.policy.hint.min_statement_years':
        'Bigenwa na “Amezi agenzurwa · bwa mbere” hejuru.',
    'admin.policy.hint.min_revenue':
        'Amafaranga yinjiye yagenzuwe mu mezi 12 ashize, ubucuruzi bukeneye ngo buhabwe icyifuzo. 0 bivuga ko nta rugero fatizo.',
    'admin.policy.hint.rate_strong':
        'Inyungu idahinduka ubucuruzi Bukomeye bwishyura, n’abashoramari babwo babona, ku mpapuro ngufi.',
    'admin.policy.hint.rate_stable':
        'Inyungu idahinduka ubucuruzi Buhamye bwishyura, n’abashoramari babwo babona, ku mpapuro ngufi.',
    'admin.policy.hint.rate_distressed':
        'Inyungu idahinduka ubucuruzi Bufite intege nke cyangwa Buri mu bibazo bwishyura, n’abashoramari babwo babona, ku mpapuro ngufi.',
    'admin.policy.hint.rate_month_step':
        'Yongerwa ku nyungu ya buri cyiciro kuri buri kwezi impapuro zirenza igihe gito.',
    'admin.policy.hint.first_issue_months':
        "Amezi y'inyandiko agenzurwa mbere y'ishakishwa rya mbere.",
    'admin.policy.hint.repeat_issue_months':
        'Amezi agenzurwa mbere ya buri shakishwa rikurikiraho.',
    'admin.policy.hint.rdb_certificate':
        'Ntibihinduka: KYC-R03 isaba kwandikwa muri RDB, bityo buri kigo cyohereza icyemezo cyacyo.',
    'admin.policy.hint.max_notes':
        "Inyandiko z'umwenda zikora cyangwa zishyurwa ikigo gishobora kugira icyarimwe.",
    'admin.policy.hint.residency':
        'Ni u Rwanda gusa: KYC-R02 yemerera gushora abatuye mu Rwanda gusa mu gihe cya sandbox. Bizafungurwa CMA niyagura sandbox.',
    'admin.policy.hint.minimum_age':
        'Imyaka mike umushoramari ashobora kugira.',
    'admin.policy.hint.min_investment':
        "Igice kimwe: bikurikira igiciro cy'igice.",
    'admin.policy.hint.risk_statements':
        'Ibyo umushoramari yemera mbere yo gushora bwa mbere. Bikurikira uko byanditse, bihinduka mu isohoka rishya.',
    'admin.policy.hint.kyc_investor_id':
        'Imbere n’inyuma h’indangamuntu. Ntibihinduka: KYC-R02 isaba NID cyangwa pasiporo yemejwe.',
    'admin.policy.hint.kyc_investor_selfie':
        'Ifoto ifashwe ako kanya igereranywa n’indangamuntu. Ntibihinduka: ni yo yemeza ko NID cyangwa pasiporo ari iby’ushoramari (KYC-R02).',
    'admin.policy.hint.kyc_investor_dob':
        'Igaragaza ko ushoramari agejeje imyaka. Ntibihinduka: imyaka ntoya yavuzwe hejuru igenzurwa hakoreshejwe yo.',
    'admin.policy.hint.kyc_investor_address': 'Kwiyandikisha ntibibisaba.',
    'admin.policy.hint.kyc_business_rdb':
        'Igenzurwa mbere y’uko ikigo gisaba. Ntibihinduka: KYC-R03 irabisaba.',
    'admin.policy.hint.identity_evidence':
        "Amafoto ya buri dosiye y'umwirondoro: imbere, inyuma na selfie. Bikurikira inyandiko KYC y'umushoramari isaba.",
    'admin.policy.hint.kyc_reverify':
        "Amezi mbere y'uko umukoresha yongera kugenzura KYC ye.",
    'admin.policy.hint.late_charge': 'Yongerwa ku bwishyu bwakererewe.',
    'admin.policy.hint.miss_grace':
        "Iminsi mbere y'uko ubwishyu butatanzwe bugaragazwa.",
    'admin.policy.hint.default_at':
        'Igihe ubwishyu butatanzwe buhinduka kunanirwa kwishyura.',
    'admin.policy.hint.auto_freeze':
        'Guhagarika ikigo mu buryo bwikora iyo kinaniwe kwishyura.',
    'admin.policy.hint.complaint_acknowledge':
        'Igihe cyo kwemeza ko ikirego cyakiriwe.',
    'admin.policy.hint.complaint_resolve': 'Igihe cyo gukemura ikirego.',
    'admin.policy.hint.cooling_off_hours':
        'Igihe umushoramari ashobora kwisubiraho ku ishoramari agasubizwa amafaranga yose.',
    'admin.policy.hint.raise_days':
        "Igihe ishakishwa ry'imari rimara rifunguye.",
    'admin.policy.hint.withdrawal_min': 'Kubikuza guto mu gikapu.',
    'admin.policy.hint.withdrawal_max': 'Kubikuza kunini kwemewe.',
    'admin.policy.hint.resale_listing_days':
        'Igihe itangazo ryo kongera kugurisha rimara.',
    'admin.policy.hint.resale_reservation_minutes':
        'Igihe umuguzi afata igice mbere yo kwishyura.',
    'admin.policy.hint.cpa_dispatch':
        "Ntibihinduka: itegeko rya km 30 ryavanyweho ku wa 24 Ugushyingo 2026, akarere k'ubucuruzi ni ko konyine gakoreshwa mu guhitamo CPA.",
    'admin.policy.hint.cpa_weekly_limit':
        'Igenzura ryinshi CPA ihabwa buri cyumweru, keretse ayihinduye.',
    'admin.policy.hint.sandbox_businesses':
        "Umubare ntarengwa w'ibigo bikora mu igerageza rya CMA. Ibyemezo birenze bitegereza ku murongo. Ugabanywa gusa CMA ibyemeye; abashinze barabyemeza.",
    'admin.policy.hint.sandbox_investors':
        "Umubare ntarengwa w'abashoramari bemejwe mu igerageza. Ibyemezo bya KYC birenze bitegereza ku murongo. Ugabanywa gusa CMA ibyemeye; abashinze barabyemeza.",
    'admin.policy.hint.sandbox_principal':
        "Igiteranyo ntarengwa cy'inguzanyo itarishyurwa mu igerageza. Gukusanya imari kwarenga ntigushobora gufungurwa. Kugabanywa gusa CMA ibyemeye; abashinze barabyemeza.",
    'admin.policy.hint.rate_band':
        "Urugero rw'inyungu ihamye y'inyandiko y'umwenda, byose hamwe.",
    'admin.policy.hint.dual_control_threshold':
        'Guhera kuri aya mafaranga, hakenewe undi wemeza.',
    'admin.policy.rate_strong': 'Inyungu · Bikomeye, amezi 3',
    'admin.policy.rate_stable': 'Inyungu · Bihamye, amezi 3',
    'admin.policy.rate_distressed': 'Inyungu · Biri mu bibazo, amezi 3',
    'admin.policy.rate_month_step': 'Inyungu yongerwa buri kwezi',
    'admin.policy.min_rate': 'Inyungu nto · ihamye',
    'admin.policy.max_rate': 'Inyungu nini · ihamye',
    'admin.policy.unit_price': 'Igiciro cy’igice',
    'admin.policy.min_term': 'Igihe gito · amezi',
    'admin.policy.max_term': 'Igihe kinini · amezi',
    'admin.policy.registration_countries': 'Ibihugu byemewe byo kwandikwamo',
    'admin.policy.kyc_investor_id': 'Umushoramari · Indangamuntu / pasiporo',
    'admin.policy.kyc_investor_selfie':
        'Umushoramari · Ifoto yo kwemeza ko ari muzima',
    'admin.policy.kyc_investor_dob': "Umushoramari · Itariki y'amavuko",
    'admin.policy.kyc_investor_address': "Umushoramari · Icyemezo cy'aho atuye",
    'admin.policy.kyc_business_rdb': 'Ikigo · Icyemezo cya RDB',
    'admin.policy.term.rwanda': 'u Rwanda',
    'admin.policy.term.not_collected': 'Ntibikusanywa',
    'admin.policy.term.resident_rwanda': 'Utuye mu Rwanda',
    'admin.policy.term.every_deal': 'Bisabwa kuri buri bukusanyamari',
    'admin.policy.term.required': 'Birasabwa',
    'admin.policy.term.not_set': 'Ntibirashyirwaho',
    'admin.policy.term.none': 'Nta na kimwe',
    'admin.policy.term.late_from_due':
        'Nta na kimwe · bikererwa guhera ku itariki',
    'admin.policy.term.day_31': 'Umunsi wa 31 utishyuwe',
    'admin.policy.term.late_schedule':
        "5% kuri D, umunsi wa 7 n'uwa 30 · ntirenga 15%",
    'admin.design.col.rate_charged': 'Igipimo cyakoreshejwe',
    'admin.design.col.rate_now': 'Igipimo cy’ubu',
    'admin.design.col.charged_on': 'Cyabariwe kuri',
    'admin.design.col.fee': 'Amafaranga ya serivisi',
    'admin.design.col.rozine_keeps': 'Ibyo Rozine isigarana',
    'admin.design.col.month': 'Ukwezi',
    'admin.design.col.platform_fee': "Amafaranga y'urubuga",
    'admin.design.col.earnings_fee': 'Amafaranga ku nyungu',
    'admin.design.col.resale_fee': 'Amafaranga yo kugurisha',
    'admin.design.col.other_fees': 'Andi mafaranga',
    'admin.design.col.total': 'Igiteranyo',
    'admin.design.finance.tab.charges': 'Amafaranga yose yakaswe',
    'admin.design.finance.tab.months': 'Ku kwezi',
    'admin.design.finance.tab.businesses': 'Ku kigo',
    'admin.design.finance.charges.title': 'Amafaranga yose yakaswe',
    'admin.design.finance.charges.sub':
        "Buri mafaranga nk'uko yakaswe, ayaheruka abanza. Igipimo ni icyakoreshwaga igihe igikorwa cyabaga; guhindura amabwiriza nyuma ntibigihindura. Fungura itariki urebe inyandiko y'ibaruramari.",
    'admin.design.finance.charges.empty':
        'Nta mafaranga yakaswe muri iki gihe.',
    'admin.design.finance.trend.title': 'Ayinjijwe buri kwezi',
    'admin.design.finance.trend.empty': 'Nta mafaranga yinjijwe muri iki gihe.',
    'admin.design.finance.months.title': 'Ukwezi ku kundi',
    'admin.design.finance.months.sub':
        "Ibyo Rozine yasigaranye, havuyemo umugabane w'abagenzuzi. Herekanwa amezi 12 aheruka y'iki gihe. Andi mafaranga ni ayo kubitsa, kubikuza no kwishyura.",
    'admin.design.finance.months.empty':
        'Nta mafaranga yinjijwe muri iki gihe.',
    'admin.design.finance.businesses.title': 'Ikigo ku kindi',
    'admin.design.finance.businesses.sub':
        "Ibyo Rozine yasigaranye ku nyandiko z'umwenda za buri kigo, havuyemo umugabane w'abagenzuzi, uhereye ku byinshi. Herekanwa ibigo bitarenze 50.",
    'admin.design.finance.businesses.empty':
        'Nta mafaranga yinjijwe muri iki gihe.',
    'admin.design.col.raises': 'Ubukusanya',
    'admin.design.finance.money_raised.title': 'Amafaranga yakusanyijwe',
    'admin.design.finance.money_raised.sub':
        'Ubukusanya bwose bwishyuwe ikigo, hakurikijwe amafaranga ya platform yakurikizwaga icyo gihe. N’ubutarishyuye amafaranga burimo. Buri bukusanya bubarwa ku munsi ubwishyu bwabwo bwanditsweho, nk’andi mafaranga yose hano.',
    'admin.design.finance.money_raised.empty':
        'Nta bukusanya bwishyuwe muri iki gihe.',
    'admin.finance.raised.no_fee': 'Nta mafaranga',
    'admin.finance.raised.switched_off':
        'Bwishyuwe igihe amafaranga ya Rozine yari yazimijwe',
    'admin.finance.raised.before_fees':
        'Bwishyuwe mbere y’uko amafaranga ya platform atangira',
    'admin.finance.raised.partner_share': '{rate} by’amafaranga ya platform',
    'admin.finance.raised.free': '{amount} muri yo ntiyishyuye amafaranga',
    'admin.finance.charged_on.platform_fee': 'Amafaranga ya platform yose',
    'admin.finance.charged_on.spread': 'Ikinyuranyo cyose',
    'admin.finance.charged_on.unrecorded': 'Nta mubare wanditswe',
    'admin.finance.charged_on.at': '{amount} kuri {rate}',
    'admin.finance.charged_on.unrated': '{amount} nta gipimo cyanditswe',
    'admin.finance.charged_on.rest':
        'Nta mubare wanditswe ku mafaranga {amount}',
    'admin.finance.stream.spread': 'Ikinyuranyo · umugabane wa Rozine',
    'admin.finance.stream.spread.hint':
        'Inyandiko za kera gusa. Izashyiriweho igiciro kuva ku wa 14 Ukuboza 2026 nta kinyuranyo zigira.',
    'admin.finance.stream.audit_partner_spread_share':
        "Ikinyuranyo · umugabane w'Audit Partner (ugomba kwishyurwa)",
    'admin.finance.charge.platform_fee': "Amafaranga y'urubuga",
    'admin.finance.charge.spread': 'Ikinyuranyo',
    'admin.finance.charge.deposit_fees': 'Amafaranga yo kubitsa',
    'admin.finance.charge.earnings_fee': 'Amafaranga ku nyungu',
    'admin.finance.charge.resale_fee': 'Amafaranga yo kugurisha',
    'admin.finance.charge.withdrawal_fee': 'Amafaranga yo kubikuza',
    'admin.finance.charge.repayment_fee': 'Amafaranga yo kwishyura',
    'admin.finance.charges.shown': 'Herekanwa {shown} kuri {total}',
    'admin.finance.charges.newest': 'Subira ku biheruka',
    'admin.finance.charges.older': 'Ibya kera',
    'admin.finance.charges.on': 'Kuri {business}',
    'admin.finance.charges.partner_share': "{rate} by'aya mafaranga",
    'admin.finance.rate.points': {
        one: 'inota {count}',
        other: 'amanota {count}',
    },
    'admin.finance.rate.flat': '{amount} kuri buri gikorwa',
    'admin.finance.rate.listing': "{rate} y'amafaranga yo gutangaza",
    'admin.finance.rate.application': "{amount} y'amafaranga y'ubusabe",
    'admin.finance.rate.unrecorded': 'Igipimo nticyanditswe',
    'admin.finance.rate.off': 'Byazimijwe',
    'admin.finance.rate.once_on': '{rate} nibyongera gufungurwa',
    'admin.finance.trend.month': '{month}: {value}',
    'admin.finance.businesses.investors': "Kubitsa no kubikuza by'abashoramari",
    'admin.finance.stream.platform_fee':
        'Amafaranga ya platform · umugabane wa Rozine',
    'admin.finance.stream.audit_partner_share':
        "Amafaranga ya platform · umugabane w'Audit Partner (ugomba kwishyurwa)",
    'admin.finance.stream.deposit_fees': 'Amafaranga yo kubitsa',
    'admin.finance.collected_untracked': 'Ntibirakurikiranwa',
    'admin.finance.paid_by.business': 'Ibigo',
    'admin.finance.paid_by.investor': 'Abashoramari',
    'admin.finance.paid_by.seller': 'Ugurisha',
    'admin.finance.stream.earnings_fee': 'Amafaranga ku nyungu',
    'admin.finance.stream.resale_fee': 'Amafaranga yo kugurisha',
    'admin.finance.stream.withdrawal_fee': 'Amafaranga yo kubikuza',
    'admin.finance.stream.repayment_fee': 'Amafaranga yo kwishyura',
    'admin.finance.sweep.total': 'Igiteranyo',
    'admin.finance.sweep.next':
        "Byimurwa buri munsi nyuma yo guhuza konti, konti y'imikorere imaze guhuzwa",
    'admin.finance.partner_pay.actions': 'Ibikorwa',
    'admin.finance.partner_pay.owed': 'Arabereyemo',
    'admin.finance.partner_pay.held': 'Byahagaritswe',
    'admin.finance.partner_pay.held_by': 'Byahagaritswe na {actor} ku wa {at}',
    'admin.finance.partner_pay.hold': 'Hagarika igihembo',
    'admin.finance.partner_pay.release': 'Kuraho ihagarikwa',
    'admin.finance.partner_pay.hold_label': 'Hagarika igihembo cya {name}',
    'admin.finance.partner_pay.release_label':
        'Kuraho ihagarikwa ku gihembo cya {name}',
    'admin.finance.partner_pay.stage.hold.title':
        'Hagarika igihembo cya {name}',
    'admin.finance.partner_pay.stage.hold.body':
        "Igihembo cye kiguma muri Rozine kugeza Ishami ry'Imari rigikuyeho. Akomeza guhabwa inshuro. Impamvu yawe yandikwa n'izina ryawe.",
    'admin.finance.partner_pay.stage.hold.cta': 'Hagarika igihembo',
    'admin.finance.partner_pay.stage.release.title':
        'Kuraho ihagarikwa ku gihembo cya {name}',
    'admin.finance.partner_pay.stage.release.body':
        "Igihembo cye kizajyana n'ubwishyu bukurikira. Impamvu yawe yandikwa n'izina ryawe.",
    'admin.finance.partner_pay.stage.release.cta': 'Kuraho ihagarikwa',
    'admin.finance.partner_pay.stage.placeholder':
        'Kubera iki? Urugero: uruhushya rurimo gusuzumwa, cyangwa konti yo kwishyurirwaho irimo kugenzurwa.',
    'admin.policy.dual_control_threshold': 'Abemeza babiri guhera kuri',
    'admin.time.now': 'ubu nyine',
    'admin.time.minutes': 'hashize iminota {count}',
    'admin.time.hours': 'hashize amasaha {count}',
    'admin.time.days': 'hashize iminsi {count}',
    'admin.ledger.kind.investment': 'Ishoramari',
    'admin.ledger.kind.disbursement': 'Kwishyura ikigo',
    'admin.ledger.kind.repayment': 'Kwishyura inguzanyo',
    'admin.ledger.kind.platform_fee': 'Amafaranga ya platifomu',
    'admin.ledger.kind.repayment_fee': 'Amafaranga yo kwishyura',
    'admin.ledger.kind.auditor_share': "Umugabane w'umugenzuzi",
    'admin.ledger.kind.distribution': 'Kwishyura abashoramari',
    'admin.ledger.kind.recovery': 'Kwishyura ibyagarujwe',
    'admin.ledger.kind.deposit': 'Kubitsa mu gikapu',
    'admin.ledger.kind.withdrawal': 'Kubikuza',
    'admin.ledger.kind.secondary': 'Igurisha rya kabiri',
    'admin.ledger.kind.secondary_fee': "Amafaranga y'igurisha rya kabiri",
    'admin.ledger.kind.contra': 'Ikosora',
    'admin.today.commands': 'Amabwiriza yihuse',
    'admin.today.command.review_queue': 'Umurongo wo gusuzuma',
    'admin.today.command.audit_desk': "Ibiro by'igenzura",
    'admin.today.command.policies': 'Amabwiriza',
    'admin.today.kpi.capital_raised': 'Imari yatanzwe mu nyandiko',
    'admin.today.kpi.capital_raised_trend':
        "Inyandiko z'umwenda zishyuwe gusa, hatarimo ubukangurambaga bwuzuye butegereje kwishyurwa",
    'admin.today.kpi.active_businesses': 'Ibigo bikora',
    'admin.today.kpi.active_businesses_trend': 'Ku rubuga',
    'admin.today.kpi.verified_investors': 'Abashoramari bemejwe',
    'admin.today.kpi.verified_investors_trend': 'KYC yemejwe',
    'admin.today.kpi.outstanding_notes': "Inyandiko z'umwenda zifunguye",
    'admin.today.kpi.outstanding_notes_trend':
        'Biri ku isoko · gukusanya · kwishyura',
    'admin.today.kpi.treasury_position': "Uko ububiko bw'imari buhagaze",
    'admin.today.kpi.treasury_positive':
        'Amafaranga yinjiye, ukuyemo ayishyuwe',
    'admin.today.kpi.treasury_negative': 'Hishyuwe menshi kuruta ayinjiye',
    'admin.today.kpi.default_rate': 'Igipimo cyo kunanirwa kwishyura',
    'admin.today.kpi.default_rate_trend':
        "{failed} muri {total} z'inyandiko z'umwenda",
    'admin.today.kpi.secondary_volume':
        "Ingano y'igurisha rya kabiri uyu munsi",
    'admin.today.kpi.secondary_volume_trend': "Hagati y'abashoramari",
    'admin.today.kpi.not_tracked': 'Ntibirakurikiranwa',
    'admin.today.attention.applications_pending': 'Ubusabe butegereje',
    'admin.today.attention.kyc_awaiting': 'KYC itegereje gusuzumwa',
    'admin.today.attention.notes_late':
        "Inyandiko z'umwenda zatinze kwishyurwa",
    'admin.today.attention.notes_default_risk':
        "Inyandiko z'umwenda zishobora kunanirwa",
    'admin.today.attention.frozen_accounts': 'Konti zahagaritswe',
    'admin.today.par30_alert':
        'PAR30 ni {percent}%, igeze cyangwa irenze iburira ry’imbere rya {threshold}%. Buri mukoresha wa konsole yohererezwa imeyili rimwe ku munsi kugeza igabanutse. Intego ya sandbox ni munsi ya {target}%.',
    'admin.today.par30_open': 'Fungura ibirarane n’ibyananiranye',
    'admin.today.attention.complaints_late': 'Ibirego byarengeje igihe',
    'admin.today.breaks.title': 'Ibitandukanye mu guhuza konti',
    'admin.today.breaks.caption':
        'Buri kinyuranyo kiguma hano, kibarwa iminsi, kugeza gisobanuwe. Gihe ugikurikirana cyangwa ukizamure.',
    'admin.today.breaks.ledger': "Fungura igitabo cy'imari",
    'admin.today.breaks.empty_title': "Igitabo cy'imari gihuye neza",
    'admin.today.breaks.empty_body': 'Nta kinyuranyo gifunguye.',
    'admin.today.breaks.untracked_title': 'Ihuza rya konti ntirirakurikiranwa',
    'admin.today.breaks.untracked_body':
        "Ibinyuranyo bizagaragara hano ihuza ry'inyandiko za banki nirimara guhuzwa.",
    'admin.today.breaks.age': 'Kimaze iminsi {days}',
    'admin.today.breaks.unassigned': 'Nta ugikurikirana',
    'admin.today.breaks.owner': 'Ugikurikirana: {name}',
    'admin.today.breaks.assign': 'Mpa jye',
    'admin.today.breaks.escalate': 'Zamura',
    'admin.today.breaks.assign_title': 'Fata inshingano za {reference}',
    'admin.today.breaks.assign_body':
        'Uba ukurikirana iki kinyuranyo kugeza gisobanuwe. Vuga uko uzagikurikirana.',
    'admin.today.breaks.assign_cta': 'Fata inshingano',
    'admin.today.breaks.assign_placeholder':
        "urugero: Guhuza n'inyandiko yo kwishyura ya MoMo yo ku wa 22 Nzeri.",
    'admin.today.breaks.escalate_title': 'Zamura {reference}',
    'admin.today.breaks.escalate_body':
        "Ikinyuranyo kijya ku buyobozi bw'imari. Vuga icyo wabonye n'impamvu bakenewe.",
    'admin.today.breaks.escalate_cta': 'Zamura',
    'admin.today.breaks.escalate_placeholder':
        "urugero: Inyandiko y'utanga serivisi ntihura n'iyacu; birakenera banki.",
    'admin.today.capital.title': 'Imari yakusanyijwe',
    'admin.today.capital.from': 'Kuva',
    'admin.today.capital.to': 'Kugeza',
    'admin.today.capital.from_date': 'Itariki yo gutangira',
    'admin.today.capital.from_time': 'Isaha yo gutangira',
    'admin.today.capital.to_date': 'Itariki yo kurangiza',
    'admin.today.capital.to_time': 'Isaha yo kurangiza',
    'admin.today.capital.clear': 'Siba',
    'admin.trend.refused':
        "Hitamo itariki yo kurangiza ingana cyangwa iri nyuma y'itariki yo gutangira.",
    'admin.today.capital.all_time': 'Ibihe byose',
    'admin.today.capital.range': '{from} → {to}',
    'admin.today.capital.caption': '{range} · bishyizwe hamwe ku {grain}',
    'admin.today.capital.grain.year': 'mwaka',
    'admin.today.capital.grain.month': 'kwezi',
    'admin.today.capital.grain.day': 'munsi',
    'admin.today.capital.grain.hour': 'saha',
    'admin.today.health.title': 'Uko inyandiko zimeze',
    'admin.today.health.caption':
        "Inyandiko z'umwenda {count} zasohotse, hakurikijwe raporo y'ukwezi iheruka",
    'admin.today.health.donut': "{pct}% by'inyandiko z'umwenda bimeze neza",
    'admin.today.health.healthy_caption': 'bimeze neza',
    'admin.today.health.healthy': 'Bimeze neza',
    'admin.today.health.watch': 'Bikurikiranwa',
    'admin.today.health.distressed': 'Biri mu bibazo',
    'admin.today.health.untracked': 'Ntibirakurikiranwa',
    'admin.today.activity.title': 'Ibikorwa biri kuba',
    'admin.today.activity.caption': 'Mu rusobe rwose',
    'admin.today.activity.empty': 'Nta mafaranga arahinduranya.',
    'admin.today.activity.loading': 'Ibikorwa birimo gutegurwa',
    'admin.today.activity.failed': 'Ibikorwa ntibyabashije kuboneka.',
    'admin.today.activity.retry': 'Ongera ugerageze',
    'admin.today.untracked': 'Ntibirakurikiranwa muri konsole.',
    'admin.today.capital.empty': 'Nta gishoro cyakusanyijwe muri iki gihe.',
    'admin.today.activity.see_all': "Reba ibikorwa byose mu gitabo cy'imari",
    'admin.today.lifecycle.title': "Urugendo rw'inyandiko z'umwenda",
    'admin.today.lifecycle.caption': "Aho buri nyandiko y'umwenda iri ubu",
    'admin.today.lifecycle.submitted': 'Byoherejwe',
    'admin.today.lifecycle.live': 'Biri ku isoko',
    'admin.today.lifecycle.funded': 'Byakusanyijwe',
    'admin.today.lifecycle.repaying': 'Birishyurwa',
    'admin.today.lifecycle.matured': 'Byarangiye',
    'admin.today.lifecycle.failed': 'Byananiranye',
    'admin.today.pending.title': 'Ubusabe butegereje',
    'admin.today.pending.empty': 'Nta busabe butegereje.',
    'admin.today.pending.restricted':
        'Ntabwo ufite uburenganzira bwo kureba ubusabe butegereje.',
    'admin.today.pending.review': 'Suzuma',
    'admin.today.pending.review_named': 'Suzuma {name}',
    'admin.today.sectors.title': 'Imari muri buri rwego',
    'admin.today.sectors.about': 'Ibyerekeye imari muri buri rwego',
    'admin.today.sectors.tip':
        "Imari iri mu nyandiko z'umwenda zifunguye muri buri rwego: ubukangurambaga burimo gukorwa (ayamaze kwemezwa), ubwuzuye n’inyandiko ziri kwishyurwa. Umutuku bivuze ko hari nibura inyandiko imwe ikurikiranwa cyangwa iri mu bibazo.",
    'admin.today.sectors.notes': {
        one: "Inyandiko z'umwenda {count}",
        other: "Inyandiko z'umwenda {count}",
    },
    'admin.today.sectors.empty': "Nta nyandiko y'umwenda ifunguye ubu.",
    'admin.today.health.empty': "Nta nyandiko y'umwenda iri kwishyurwa ubu.",
    'admin.today.treasury.title': "Incamake y'ububiko bw'imari",
    'admin.today.treasury.invested': 'Imari yashowe (isoko rya mbere)',
    'admin.today.treasury.disbursed': 'Yishyuwe ibigo',
    'admin.today.treasury.platform_net': 'Uko urubuga ruhagaze',
    'admin.today.treasury.paid_to_investors': 'Yishyuwe abashoramari',
    'admin.today.collections.title': 'Ibyishyurwa',
    'admin.today.collections.caption':
        "Inyandiko z'umwenda {count} ziri kwishyurwa",
    'admin.today.collections.outstanding': 'Bitararangira',
    'admin.today.collections.next_due': 'Ibyishyurwa bikurikira',
    'admin.today.collections.on_track': 'Biri ku gihe',
    'admin.today.collections.late': 'Byatinze',
    'admin.today.collections.default_risk': 'Bishobora kunanirwa',
    'admin.trail.by': 'na {actor}',
    'admin.trail.reason': 'Impamvu: {reason}',
    'admin.applications.policy_title': 'Amabwiriza yo kwemeza akurikizwa',
    'admin.applications.tabs': "Imiterere y'ubusabe",
    'admin.applications.tab.pending': 'Bitegereje',
    'admin.applications.tab.under_review': 'Birasuzumwa',
    'admin.applications.tab.escalated': 'Byazamuwe',
    'admin.applications.tab.approved': 'Byemejwe',
    'admin.applications.tab.rejected': 'Byanzwe',
    'admin.applications.tab.closed': 'Byafunzwe',
    'admin.applications.table': 'Ubusabe',
    'admin.applications.col.business': "Ikigo · Inyandiko y'umwenda",
    'admin.applications.col.sector': 'Urwego',
    'admin.applications.col.requested': 'Ayasabwe',
    'admin.applications.col.capacity': 'Ubushobozi bwakoreshejwe',
    'admin.applications.col.rating': 'Amanota ya moteri',
    'admin.applications.col.submitted': 'Byoherejwe',
    'admin.applications.col.decision': 'Icyemezo · Ibikorwa',
    'admin.applications.terms': 'Amezi {term} · {rate}% rimwe',
    'admin.applications.capacity_used': 'Ubushobozi bwakoreshejwe',
    'admin.applications.capacity_unavailable': 'Ntibiboneka',
    'admin.applications.older': 'Ubusabe bwa kera',
    'admin.decision.reason_code.CURRENT_RELEASE_REVIEW_REQUIRED':
        'Hakenewe isuzuma ryo kurekura riri gukorwa: igiciro cyabitswe si icyemezo kiriho. Reba amagenzura yo kurekura ari hepfo.',
    'admin.decision.reason_code.DSCR_BELOW_CUTOFF':
        'Ubwishingizi buri munsi ya 1,25: amafaranga yinjira ntashobora kwishyura igice.',
    'admin.decision.reason_code.RESTRICTION_ACTIVE':
        "Inzitizi y'inguzanyo iriho ibuza kongera kuguza.",
    'admin.decision.reason_code.QUOTE_STALE':
        "Byafunze ubwabyo: imibare itanga byashingiyeho yarahindutse, bityo itanga ntikiri iy'ubu.",
    'admin.decision.reason_code.AUTHORITY_CHANGED':
        'Byafunze ubwabyo: abasinyira ikigo barahindutse nyuma yo gusinya.',
    'admin.decision.reason_code.TERMS_CHANGED':
        'Byafunze ubwabyo: amabwiriza ya Rozine yarahindutse nyuma yo gusinya.',
    'admin.decision.reason_code.ENGINE_GATE_FAILED':
        'Byafunze ubwabyo: itanga ntirikinyura mu igenzura ryatangajwe.',
    'admin.decision.reason_code.SIGNATURES_REQUIRED':
        'Byafunze ubwabyo: imikono yabyo ntikigaragaza itanga.',
    'admin.applications.term_only': 'Amezi {term}',
    'admin.applications.decision.approve': 'Kwemeza byikora',
    'admin.applications.decision.reject': 'Ikimenyetso: kwanga',
    'admin.applications.decision.audit': 'Ohereza mu igenzura',
    'admin.applications.decision.review': 'Bikeneye isuzuma',
    'admin.applications.review': 'Suzuma',
    'admin.applications.review_named': 'Suzuma {name}',
    'admin.applications.approve': 'Emeza',
    'admin.applications.approve_named': 'Emeza {name}',
    'admin.applications.empty': 'Nta busabe buri muri uyu murongo.',
    'admin.applications.state.submitted': 'Bitegereje',
    'admin.applications.state.under_review': 'Birasuzumwa',
    'admin.applications.state.info_requested': 'Amakuru yasabwe',
    'admin.applications.state.escalated': 'Byazamuwe',
    'admin.applications.state.approved': 'Byemejwe',
    'admin.applications.state.rejected': 'Byanzwe',
    'admin.applications.state.closed': 'Byafunzwe',
    'admin.review.label': 'Isuzuma ryo kwemeza, {business}',
    'admin.review.eyebrow': 'Isuzuma ryo kwemeza',
    'admin.review.recommend.approve': 'Inama: Emeza',
    'admin.review.recommend.reject': 'Inama: Anga',
    'admin.review.recommend.audit': 'Inama: Ohereza mu igenzura',
    'admin.review.recommend.review': "Inama: Isuzuma ry'intoki",
    'admin.review.audit.missing_title':
        'Igenzura ryo gushyirwa ku isoko ntiriraboneka',
    'admin.review.audit.missing_body':
        "Kwemeza birahagaritswe kugeza umugenzuzi yemeje igenzura ry'iki kigo. Risabe ikigo, cyangwa uzamure.",
    'admin.review.audit.pending_title':
        'Igenzura ryo gushyirwa ku isoko rirakorwa',
    'admin.review.audit.pending_body':
        "Kwemeza bizashoboka umugenzuzi namara kwemeza igenzura. Nta kintu gishyirwa ku isoko mbere y'aho.",
    'admin.review.requested': 'Ayasabwe',
    'admin.review.rating': "Amanota y'imbere ya Rozine",
    'admin.review.rating_score': '· {score} / 5',
    'admin.review.term': 'Igihe',
    'admin.review.term_months': 'Amezi {count}',
    'admin.review.yield': "Igipimo cy'ubucuruzi",
    'admin.review.yield_value': '{rate}% rimwe',
    'admin.review.split.title': 'Uko igipimo kigabanywa',
    'admin.review.split.interest': 'Inyungu ubucuruzi bwishyura',
    'admin.review.split.investor_return': "Inyungu y'umushoramari",
    'admin.review.split.spread': 'Inyungu ya Rozine',
    'admin.review.split.platform_fee': 'Amafaranga ya platifomu',
    'admin.review.split.payout': 'Ubucuruzi buhabwa',
    'admin.review.split.rate_value': '{amount} ({rate}% rimwe)',
    'admin.review.split.spread_value': '{amount} (amanota {points})',
    'admin.review.capacity_title': "Ubushobozi bukoreshwa n'uku gukusanya",
    'admin.review.capacity_approved': 'Ubushobozi bwemejwe {amount}',
    'admin.review.capacity_other': '{amount} z’izindi nguzanyo',
    'admin.review.capacity_existing':
        "Inyandiko z'umwenda {count} zikora · {amount} bitararangira",
    'admin.review.factors_title': 'Ibigize amanota',
    'admin.review.factors_caption': 'Biva kuri moteri yo kwemeza · gusoma gusa',
    'admin.review.factor.repayment_history': 'Amateka yo kwishyura',
    'admin.review.factor.revenue_consistency': "Guhoraho kw'amafaranga yinjira",
    'admin.review.factor.statement_record': "Amateka y'inyandiko z'imari",
    'admin.review.factor.capacity_headroom': 'Ubushobozi busigaye',
    'admin.review.factor.sector_risk': "Ibyago by'urwego",
    'admin.review.use_of_funds': 'Icyo amafaranga azakoreshwa',
    'admin.review.submitted': 'Byoherejwe {date}',
    'admin.review.reviewer': 'Usuzuma: {name}',
    'admin.review.unassigned': 'Nta wahawe',
    'admin.review.business_profile': "Reba umwirondoro wose w'ikigo →",
    'admin.review.trail': "Amateka y'ibyemezo",
    'admin.review.trail_empty': 'Nta cyemezo kiranditswe.',
    'admin.review.approve': "Emeza ukore inyandiko y'umwenda",
    'admin.review.reject': 'Anga',
    'admin.review.take': 'Fata usuzume',
    'admin.review.info': 'Saba amakuru',
    'admin.review.escalate': 'Zamura',
    'admin.review.stage.approve.title': "Emeza ukore inyandiko y'umwenda",
    'admin.review.stage.approve.body':
        "Ibi bikora inyandiko y'umwenda ya {amount} ku {rate}% rimwe mu mezi {term} kandi iyitangaza ku bashoramari. Ikigo kizamenyeshwa.",
    'admin.review.stage.approve.cta': 'Emeza kwemeza',
    'admin.review.stage.approve.placeholder':
        "urugero: Ibimenyetso byuzuye; DSCR n'ubushobozi biri mu mabwiriza.",
    'admin.review.stage.reject.title': 'Anga ubusabe',
    'admin.review.stage.reject.body':
        'Ikigo kizamenyeshwa. Shyiramo impamvu isobanutse kugira ngo cyumve kandi gishobore kongera gusaba.',
    'admin.review.stage.reject.cta': 'Emeza kwanga',
    'admin.review.stage.reject.placeholder':
        'urugero: Amafaranga yasabwe arenze ubushobozi bwemejwe; gabanya wongere wohereze.',
    'admin.review.stage.info.title': 'Saba andi makuru',
    'admin.review.stage.info.body':
        'Bwira ikigo neza icyo gitanga. Kizabona ubutumwa burimo icyo usaba.',
    'admin.review.stage.info.cta': 'Ohereza icyifuzo',
    'admin.review.stage.info.placeholder':
        "urugero: Ohereza inyandiko za banki na mobile money z'amezi 6 ashize.",
    'admin.review.stage.escalate.title': "Zamurira komite y'inguzanyo",
    'admin.review.stage.escalate.body':
        "Ibi byohereza ubusabe mu isuzuma ry'abayobozi. Ongeraho ibisobanuro kuri komite.",
    'admin.review.stage.escalate.cta': 'Zamura',
    'admin.review.stage.escalate.placeholder':
        'urugero: Ibimenyetso biri ku mupaka ariko amateka yo kwishyura ni meza — bikeneye komite.',
    'admin.review.stage.take.title': 'Fata usuzume',
    'admin.review.stage.take.body':
        'Ubusabe bujya mu isuzuma, wowe ukaba ari wowe ubusuzuma.',
    'admin.review.stage.take.cta': 'Fata usuzume',
    'admin.review.stage.take.placeholder':
        "urugero: Ndabufata mu nama y'inguzanyo y'uyu munsi.",
    'admin.maker_checker.by': '{actor} · {at}',
    'admin.disbursements.policy_title': 'Amabwiriza yo kwishyura akurikizwa',
    'admin.disbursements.title': 'Kwishyura',
    'admin.disbursements.table': 'Kwishyura',
    'admin.disbursements.col.reference': 'Indango yo kwishyura',
    'admin.disbursements.col.note': "Inyandiko y'umwenda",
    'admin.disbursements.col.recipient': 'Uwishyurwa',
    'admin.disbursements.col.amount': 'Amafaranga',
    'admin.disbursements.net': '{amount} bihabwa ikigo',
    'admin.disbursements.col.due': 'Igihe',
    'admin.disbursements.col.actions': 'Imiterere · Ibikorwa',
    'admin.disbursements.state.ready': 'Bitegereje kwishyurwa byikora',
    'admin.disbursements.state.awaiting_second_approver':
        'Bitegereje uwemeza wa kabiri',
    'admin.disbursements.state.on_hold': 'Byahagaritswe',
    'admin.disbursements.state.dispatched': 'Byoherejwe ku utanga serivisi',
    'admin.disbursements.state.paid': 'Byishyuwe',
    'admin.disbursements.state.failed': 'Kwishyura byananiranye',
    'admin.disbursements.action.release': 'Ishyura',
    'admin.disbursements.action.check': 'Genzura',
    'admin.disbursements.action.open': 'Fungura',
    'admin.disbursements.action.inspect': 'Suzuma',
    'admin.disbursements.open_named': 'Fungura {reference}',
    'admin.disbursements.today': 'Uyu munsi',
    'admin.disbursements.tomorrow': 'Ejo',
    'admin.disbursements.in_days': 'Mu minsi {count}',
    'admin.disbursements.overdue': 'Byarengeje iminsi {count}',
    'admin.disbursements.empty_title': 'Kwishyura kose kwarangiye',
    'admin.disbursements.empty_body': 'Nta kwishyura gutegerejwe ubu.',
    'admin.disbursements.drawer_label': 'Kwishyura {reference}',
    'admin.disbursements.amount': 'Amafaranga',
    'admin.disbursements.platform_fee':
        'Amafaranga ya platifomu {fee}, muri yo {share} ajya ku mugenzuzi. Ikigo cyakira {payout}.',
    'admin.disbursements.destination': 'Aho yoherezwa',
    'admin.disbursements.due': 'Igihe',
    'admin.disbursements.rule_dual':
        'Guhera kuri {threshold}, kwishyura bikenera abantu babiri batandukanye: umwe aremera, undi akemeza. Nta wemeza ibyo yemereye.',
    'admin.disbursements.rule_single':
        'Munsi ya {threshold}, uwemeza umwe ubifitiye uburenganzira arishyura.',
    'admin.disbursements.failure_title': 'Kwishyura byananiranye',
    'admin.disbursements.failure_code': 'Kode',
    'admin.disbursements.failure_provider': "Indango y'utanga serivisi",
    'admin.disbursements.failure_at': 'Byananiranye ku',
    'admin.disbursements.failure_attempts': 'Inshuro zagerageje',
    'admin.disbursements.failure_inspect':
        'Suzuma mbere yo kongera kugerageza: emeza ku utanga serivisi ko nta mafaranga yasohotse, kugira ngo kwishyura kumwe kutoherezwa kabiri.',
    'admin.disbursements.trail': 'Amateka yo kwishyura',
    'admin.disbursements.trail_empty': 'Nta kiranditswe.',
    'admin.disbursements.command.hold': 'Hagarika',
    'admin.disbursements.command.retry': 'Ongera ugerageze kwishyura',
    'admin.disbursements.stage.hold.title': 'Hagarika uku kwishyura',
    'admin.disbursements.stage.hold.body':
        'Nta kwishyura mu gihe bihagaritswe. Vuga impamvu, kugira ngo ukurikira amenye icyo akuraho.',
    'admin.disbursements.stage.hold.cta': 'Hagarika',
    'admin.disbursements.stage.hold.placeholder':
        'urugero: Dutegereje ko ikigo cyemeza nimero nshya ya MoMo.',
    'admin.disbursements.stage.retry.title': 'Ongera ugerageze uku kwishyura',
    'admin.disbursements.stage.retry.body':
        'Ongera ugerageze gusa utanga serivisi amaze kwemeza ko igerageza ryananiranye ritimuye amafaranga. {amount} izongera yoherezwe kuri {business}.',
    'admin.disbursements.stage.retry.cta': 'Ongera ugerageze',
    'admin.disbursements.stage.retry.placeholder':
        'urugero: MTN yemeje ko MM-88213 yasubijwe yose; aho yoherezwa hongeye kugenzurwa.',
    'admin.parties.policy_title': "Amabwiriza yo kwemererwa kw'ibigo",
    'admin.parties.filter': 'Tondeka ukurikije imiterere',
    'admin.audit_reports.title': "Ikurikirana rya raporo z'igenzura",
    'admin.audit_reports.caption':
        "Igenzura ryose n'uko raporo yaryo ihagaze. Igenzura ry'ukwezi rikorerwa aho bakorera mbere y'itariki 7; ubucuruzi buhabwa amasaha 24 yo kujurira.",
    'admin.audit_reports.field.title': "Ibikorwa by'igenzura ryihuse ku butaka",
    'admin.audit_reports.field.caption':
        'Buri genzura ryo ku kibanza ryerekana CPA n’uruhushya rwe, uko raporo ihagaze n’ikinyuranyo kigereranyijwe hakurikijwe amafaranga, hamwe n’ikimenyetso cy’ifungwa ryabitswe na raporo ya PDF iyo bihari.',
    'admin.audit_reports.field.table': 'Igenzura ryihuse ku butaka',
    'admin.audit_reports.field.empty': 'Nta gikorwa cya ISRS 4400 kiranditswe.',
    'admin.audit_reports.feed.title': 'Ibyagenzuwe vuba bigatangazwa',
    'admin.audit_reports.feed.audited':
        '✓ Byagenzuwe aho bikorera na {auditor} · {licence}',
    'admin.audit_reports.feed.empty': 'Nta raporo ya buri kwezi iragenzurwa.',
    'admin.audit_reports.filter': "Uko raporo z'igenzura zigaragara",
    'admin.audit_reports.table': "Raporo z'igenzura",
    'admin.audit_reports.empty_title': 'Nta kintu kiri hano.',
    'admin.audit_reports.empty_body':
        'Igenzura rigaragara hano iyo umugenzuzi aryemeye.',
    'admin.audit_reports.monthly': 'Igenzura rya buri kwezi',
    'admin.audit_reports.flash': 'Igenzura ryihuse',
    'admin.audit_reports.due': 'Bigomba kurangira {date}',
    'admin.audit_reports.sealed_on': 'Byashyizweho kashe {date}',
    'admin.audit_reports.period_flash': 'Bisabwe',
    'admin.audit_reports.cosign_by': 'Igihe cyo kujurira kirangira {date}',
    'admin.audit_reports.remind': 'Ibutsa',
    'admin.audit_reports.remind_auditor': 'Ibutsa umugenzuzi ibya {business}',
    'admin.audit_reports.remind_business': 'Ibutsa {business} gusuzuma raporo',
    'admin.audit_reports.reminded': 'Yibukijwe {date}',
    'admin.audit_reports.act': 'Suzuma ufate icyemezo',
    'admin.audit_reports.act_named': 'Suzuma ufate icyemezo kuri {business}',
    'admin.audit_reports.pdf': 'Kora PDF',
    'admin.audit_reports.pdf_named':
        'Kuramo raporo yashyizweho kashe ya {business} (PDF)',
    'admin.audit_reports.stats.published': 'Byagenzuwe kandi byatangajwe',
    'admin.audit_reports.stats.awaiting_cosign': 'Mu gihe cyo kujurira',
    'admin.audit_reports.stats.overdue': 'Raporo zatinze',
    'admin.audit_reports.stats.on_time': 'Igipimo cyo kurangiza ku gihe',
    'admin.audit_reports.chip.all': 'Byose',
    'admin.audit_reports.chip.owed': 'Bitegereje umugenzuzi',
    'admin.audit_reports.chip.awaiting_cosign': 'Mu gihe cyo kujurira',
    'admin.audit_reports.chip.published': 'Byatangajwe',
    'admin.audit_reports.chip.disputed': 'Byajuririwe',
    'admin.audit_reports.col.business': 'Ubucuruzi',
    'admin.audit_reports.col.period': 'Igihe',
    'admin.audit_reports.col.partner': 'Umugenzuzi',
    'admin.audit_reports.col.status': 'Uko bihagaze',
    'admin.audit_reports.col.variance': 'Ikinyuranyo',
    'admin.audit_reports.col.action': 'Igikorwa',
    'admin.audit_reports.status.not_started': 'Igenzura ntirirafungurwa',
    'admin.audit_reports.status.in_progress': 'Birakomeje',
    'admin.audit_reports.status.overdue': 'Byatinze',
    'admin.audit_reports.status.returned': 'Byagaruwe',
    'admin.audit_reports.status.sealed': 'Byashyizweho kashe',
    'admin.audit_reports.status.awaiting_cosign': 'Mu gihe cyo kujurira',
    'admin.audit_reports.status.published': 'Byatangajwe',
    'admin.audit_reports.status.disputed': 'Byajuririwe',
    'admin.audit_reports.status.escalated': 'Byazamuwe',
    'admin.audit_reports.status.amended': 'Byahinduwe',
    'admin.audit_reports.status.withdrawn': 'Byakuweho',
    'admin.parties.coverage_link': 'Aho abafatanyabikorwa bagera',
    'admin.parties.registry.title': 'Urutonde rwa CPA',
    'admin.parties.registry.caption':
        "Buri CPA ufite uruhushya, n'uruhushya rwe, uko ahagaze n'igenzura arimo gukora. Fungura umurongo ubone umwirondoro wose.",
    'admin.parties.queue.requests.title': "Ibisabwa n'abafatanyabikorwa",
    'admin.parties.queue.requests.caption':
        'Kongerera igihe impushya bitegereje gusuzumwa. Umufatanyabikorwa abona ko bigitegereje kugeza ufashe icyemezo.',
    'admin.parties.queue.requests.empty':
        'Nta busabe bw’abafatanyabikorwa butegereje. Kongerera igihe impushya biva muri porogaramu y’Abagenzuzi bigera hano.',
    'admin.parties.queue.requests.chip': 'KONGERERA IGIHE',
    'admin.parties.queue.desk.title': 'Ibiro byo kugenzura ICPAR',
    'admin.parties.queue.desk.caption':
        'Emeza uruhushya mu gitabo cya ICPAR, hanyuma wemeze kugira ngo umufatanyabikorwa ashobore gufata igenzura.',
    'admin.parties.queue.desk.empty':
        "Nta busabe bw'abagenzuzi butegereje kugenzurwa.",
    'admin.parties.queue.desk.chip': 'BITEGEREJE KUGENZURWA',
    'admin.parties.queue.approve': 'Emeza',
    'admin.parties.queue.reject': 'Wanga',
    'admin.parties.queue.review': 'Suzuma',
    'admin.parties.queue.field.licence': 'Uruhushya',
    'admin.parties.queue.field.expires_on': 'Uruhushya rurangira',
    'admin.parties.queue.field.submitted_at': 'Byoherejwe',
    'admin.parties.chip.all': 'Byose',
    'admin.parties.chip.healthy': 'Bimeze neza',
    'admin.parties.chip.watch': 'Bikurikiranwa',
    'admin.parties.chip.distressed': 'Biri mu bibazo',
    'admin.parties.chip.frozen': 'Byahagaritswe',
    'admin.parties.chip.verified': 'Byemejwe',
    'admin.parties.chip.pending': 'Bitegereje',
    'admin.parties.chip.kyc_overdue': 'KYC yarengeje igihe',
    'admin.parties.chip.restricted': 'Bifite imbogamizi',
    'admin.parties.chip.active': 'Bikora',
    'admin.parties.chip.licence_expired': 'Uruhushya rwarangiye',
    'admin.parties.chip.suspended': "Byahagaritswe by'agateganyo",
    'admin.parties.select.sector': 'Urwego',
    'admin.parties.select.country': 'Igihugu',
    'admin.parties.select.sort': 'Tondeka',
    'admin.parties.stats.total_businesses': 'Ibigo byose',
    'admin.parties.stats.avg_rating': 'Amanota ugereranyije',
    'admin.parties.stats.active_notes': "Inyandiko z'umwenda zikora",
    'admin.parties.stats.capital_raised': 'Imari yatewe inkunga',
    'admin.parties.stats.total_investors': 'Abashoramari bose',
    'admin.parties.stats.kyc_verified': 'KYC yemejwe',
    'admin.parties.stats.awaiting_kyc': 'Bategereje KYC',
    'admin.parties.stats.total_aum': 'Imari yose icungwa',
    'admin.parties.stats.active_audits': 'Igenzura riri gukorwa',
    'admin.parties.stats.active_partners': 'Abafatanyabikorwa bakora',
    'admin.parties.stats.pending_partners': 'ICPAR itegerejwe',
    'admin.parties.stats.licences_expiring': 'Impushya zirangira ≤ iminsi 30',
    'admin.parties.stats.operators': 'Abakozi',
    'admin.parties.stats.approvers': 'Abemeza',
    'admin.parties.stats.frozen_accounts': 'Byahagaritswe',
    'admin.parties.count.business': 'Ibigo {count}',
    'admin.parties.count.investor': 'Abashoramari {count}',
    'admin.parties.count.auditor': 'Abagenzuzi {count}',
    'admin.parties.count.staff': 'Abakozi {count}',
    'admin.parties.showing.business':
        "Herekanwa {shown} bya mbere muri {total} by'ibigo",
    'admin.parties.showing.investor':
        "Herekanwa {shown} ba mbere muri {total} b'abashoramari",
    'admin.parties.showing.auditor':
        "Herekanwa {shown} ba mbere muri {total} b'abagenzuzi",
    'admin.parties.showing.staff':
        "Herekanwa {shown} ba mbere muri {total} b'abakozi",
    'admin.parties.table.business': 'Ibigo',
    'admin.parties.table.investor': 'Abashoramari',
    'admin.parties.table.auditor': 'Abagenzuzi',
    'admin.parties.table.staff': 'Abakozi',
    'admin.parties.empty.business': "Nta kigo gihuye n'ibi byatoranyijwe.",
    'admin.parties.empty.investor':
        "Nta mushoramari uhuye n'ibi byatoranyijwe.",
    'admin.parties.empty.auditor': "Nta mugenzuzi uhuye n'ibi byatoranyijwe.",
    'admin.parties.empty.staff': "Nta mukozi uhuye n'ibi byatoranyijwe.",
    'admin.parties.col.business': 'Ikigo',
    'admin.parties.col.rating': 'Amanota',
    'admin.parties.name_pending': 'Izina ritaraboneka',
    'admin.parties.col.active_notes': "Inyandiko z'umwenda zikora",
    'admin.parties.col.investors': 'Abateye inkunga mbere',
    'admin.parties.col.raised': 'Byatewe inkunga',
    'admin.parties.col.capacity': 'Ubushobozi bwakoreshejwe',
    'admin.parties.col.status': 'Imiterere',
    'admin.parties.col.investor': 'Umushoramari',
    'admin.parties.col.kyc': 'KYC',
    'admin.parties.col.portfolio': 'Byashowe + byemewe',
    'admin.parties.col.wallet': 'Igikapu',
    'admin.parties.col.holdings': 'Imigabane',
    'admin.parties.col.businesses': 'Ibigo',
    'admin.parties.col.partner': 'Umufatanyabikorwa',
    'admin.parties.col.district': 'Akarere',
    'admin.parties.col.engagements': 'Imirimo',
    'admin.parties.col.on_time': 'Ku gihe',
    'admin.parties.col.share_mtd': "Umugabane w'uku kwezi",
    'admin.parties.col.operator': 'Umukozi',
    'admin.parties.col.role': 'Inshingano',
    'admin.parties.badge.frozen': 'Yahagaritswe',
    'admin.parties.badge.red_flag': 'Ikimenyetso gitukura cy’igenzura',
    'admin.parties.badge.kyc_overdue': 'KYC yarengeje igihe',
    'admin.parties.badge.restricted': 'Ifite imbogamizi',
    'admin.parties.health.healthy': 'Bimeze neza',
    'admin.parties.health.watch': 'Bikurikiranwa',
    'admin.parties.health.distressed': 'Biri mu bibazo',
    'admin.parties.health.active': 'Irakora',
    'admin.parties.health.kyc_pending': 'KYC itegerejwe',
    'admin.parties.health.licence_pending': 'Uruhushya rutegerejwe',
    'admin.parties.health.frozen': 'Byahagaritswe',
    'admin.parties.health.not_tracked': 'Ntibikurikiranwa',
    'admin.parties.health.kyb_pending': 'Iri kugenzurwa',
    'admin.parties.health.not_applied': 'Ntirasaba',
    'admin.parties.health.applying': 'Ubusabe buri gutegurwa',
    'admin.parties.health.applied': 'Ubusabe bwatanzwe',
    'admin.parties.health.auditing': 'Igenzura riri gukorwa',
    'admin.parties.health.listed': 'Yashyizwe ku isoko',
    'admin.parties.kyc.verified': 'Byemejwe',
    'admin.parties.kyc.pending': 'Bitegereje',
    'admin.parties.kyc.overdue': 'Byarengeje igihe',
    'admin.parties.kyc.rejected': 'Byasubijwe',
    'admin.parties.status.frozen': 'Yahagaritswe',
    'admin.parties.status.suspended': 'Yahagaritswe',
    'admin.parties.status.restricted': 'Ifite imbogamizi',
    'admin.parties.status.verified': 'Yemejwe',
    'admin.parties.status.pending': 'Itegereje',
    'admin.parties.status.active': 'Irakora',
    'admin.parties.standing.active': 'Arakora',
    'admin.parties.standing.pending': 'Ategereje kwemezwa',
    'admin.parties.standing.licence_expired': 'Uruhushya rwarangiye',
    'admin.parties.standing.suspended': "Yahagaritswe by'agateganyo",
    'admin.matrix.title': "Uburenganzira bw'inshingano",
    'admin.matrix.info':
        'Icyo buri rwego rwemerewe gukora. Inzego zo hasi zibuzwa ibikorwa byangiza, ntizihishwa gusa.',
    'admin.matrix.col.capability': 'Ubushobozi',
    'admin.matrix.col.detail': 'Icyo bwemerera',
    'admin.matrix.granted': 'Byemewe',
    'admin.matrix.withheld': 'Ntibyemewe',
    'admin.permission.admin.open': 'Gufungura konsole',
    'admin.permission_detail.admin.open':
        "Kwinjira muri konsole y'abakozi, imbonerahamwe yayo n'Abakozi n'inshingano.",
    'admin.permission.businesses.view': 'Kureba ibigo',
    'admin.permission_detail.businesses.view':
        "Gusoma urutonde rw'ibigo n'amakuru yose ya buri kigo.",
    'admin.permission.businesses.verify': 'Kugenzura ibigo',
    'admin.permission_detail.businesses.verify':
        "Gufata icyemezo ku igenzura ry'ibigo, handitswe impamvu.",
    'admin.permission.investors.verify': 'Kugenzura abashoramari',
    'admin.permission_detail.investors.verify':
        "Gufata icyemezo ku igenzura ry'umwirondoro w'abashoramari no gusoma Ibikorwa n'igenzura.",
    'admin.permission.applications.review': 'Gusuzuma ubusabe',
    'admin.permission_detail.applications.review':
        'Gusuzuma ubusabe bwo gukusanya imari no kubwemerera gutangazwa.',
    'admin.permission.audit.partners.verify':
        'Kugenzura abafatanyabikorwa mu igenzura',
    'admin.permission_detail.audit.partners.verify':
        'Kwemeza ibigo bya CPA no kureba aho abafatanyabikorwa bakorera.',
    'admin.permission.audit.assignments.manage': 'Gutanga igenzura',
    'admin.permission_detail.audit.assignments.manage':
        'Kohereza no kwimurira igenzura ku bafatanyabikorwa mu igenzura.',
    'admin.permission.audit.reports.view': "Gusoma raporo z'igenzura",
    'admin.permission_detail.audit.reports.view':
        "Gufungura raporo z'igenzura zafunzwe n'ibimenyetso byazo.",
    'admin.permission.consent.documents.record':
        "Kwandika inyandiko z'amategeko",
    'admin.permission_detail.consent.documents.record':
        "Kwandika verisiyo nshya z'Amabwiriza n'Itangazo ry'ibanga.",
    'admin.permission.ledger.view': "Kureba igitabo cy'imari",
    'admin.permission_detail.ledger.view':
        "Gusoma ibyanditswe mu gitabo cy'imari n'amafaranga asigaye.",
    'admin.permission.disbursements.view': 'Kureba kwishyura',
    'admin.permission_detail.disbursements.view':
        "Kureba urutonde rw'ibyishyurwa na buri kurekurwa.",
    'admin.permission.disbursements.hold': 'Guhagarika kwishyura',
    'admin.permission_detail.disbursements.hold':
        'Guhagarika ubwishyu mbere y’uko burekurwa.',
    'admin.permission.disbursements.requery': 'Kongera kubaza ku bwishyu',
    'admin.permission_detail.disbursements.requery':
        "Kubaza utanga serivisi z'ubwishyu uko ubwishyu buhagaze ubu.",
    'admin.permission.staging.mail.testers.manage': 'Gucunga abagerageza imeri',
    'admin.permission_detail.staging.mail.testers.manage':
        'Guhitamo abakira imeri kuri staging.',
    'admin.permission.staff.manage': 'Gucunga abakozi',
    'admin.permission_detail.staff.manage':
        "Kongeramo umukozi, cyangwa guhagarika cyangwa gusubizaho uburenganzira bw'undi mukozi, hatanzwe impamvu.",
    'admin.permission.platform.pause':
        'Guhagarika gukusanya imari, kwiyandikisha, kubikuza cyangwa ikigo',
    'admin.permission_detail.platform.pause':
        'Guhagarika gukusanya imari gushya, kwiyandikisha gushya, kubikuza cyangwa ikigo kimwe kuri App Control, ufite impamvu yanditse.',
    'admin.permission.legal.texts.edit': 'Guhindura inyandiko z’amategeko',
    'admin.permission_detail.legal.texts.edit':
        'Soma kandi uhindure Amabwiriza, Politiki y’ibanga, Imenyesha n’amasezerano y’abagenzuzi muri App Control. Buri kubika ni verisiyo nshya; gutangaza ni intambwe yihariye.',
    'admin.pauses.title': 'Uburyo bwo guhagarika',
    'admin.pauses.explain':
        'Hagarika igice kimwe cya Rozine utahagaritse byose. Guhagarika bihagarika ibishya gusa: gukusanya imari kwahagaritswe kugumana ibyo abantu biyemeje n’iminsi 30 yako, kandi kubikuza kwamaze gusabwa kurishyurwa. Buri guhagarika no kongera gufungura byandikwa n’izina ryawe n’impamvu.',
    'admin.pauses.switch.new_raises': 'Gukusanya imari gushya',
    'admin.pauses.switch.sign_ups': 'Kwiyandikisha gushya',
    'admin.pauses.switch.withdrawals': 'Kubikuza',
    'admin.pauses.switch.business': 'Ikigo kimwe',
    'admin.pauses.effect.new_raises':
        'Nta kigo gishobora gutangaza gukusanya imari gushya, kandi ibitegereje ntibifungurwa. Ibifunguye birakomeza.',
    'admin.pauses.effect.sign_ups':
        'Nta muntu mushya ushobora gufungura konti. Abasanzwe bazifite bakomeza gukoresha Rozine.',
    'admin.pauses.effect.withdrawals':
        'Nta mushoramari cyangwa ikigo gishobora gusaba kubikuza gushya. Ibyamaze gusabwa birishyurwa.',
    'admin.pauses.effect.business':
        'Iki kigo ntigishobora gutangaza cyangwa gufungura gukusanya imari gushya, kandi nta muntu ushobora gushora imari nshya mu cyo gifite gifunguye. Ibyo abantu biyemeje n’iminsi 30 biragumaho.',
    'admin.pauses.state.running': 'Birakora',
    'admin.pauses.state.paused': 'Byahagaritswe',
    'admin.pauses.paused_by': 'Byahagaritswe na {name} ku wa {date}: {reason}',
    'admin.pauses.pause': 'Hagarika',
    'admin.pauses.resume': 'Ongera ufungure',
    'admin.pauses.pause_label': 'Hagarika: {scope}',
    'admin.pauses.resume_label': 'Ongera ufungure: {scope}',
    'admin.pauses.business.choose': 'Hagarika ikigo kimwe',
    'admin.pauses.business.placeholder': 'Hitamo ikigo',
    'admin.pauses.business.pause': 'Hagarika ikigo',
    'admin.pauses.businesses.title': 'Ibigo byahagaritswe',
    'admin.pauses.businesses.table': 'Ibigo byahagaritswe',
    'admin.pauses.businesses.empty': 'Nta kigo cyahagaritswe.',
    'admin.pauses.history.title': 'Ibyongeye gufungurwa vuba',
    'admin.pauses.history.table': 'Ibyahagaritswe byongeye gufungurwa vuba',
    'admin.pauses.history.empty': 'Nta na kimwe kirongera gufungurwa.',
    'admin.pauses.col.business': 'Ikigo',
    'admin.pauses.col.scope': 'Uburyo cyangwa ikigo',
    'admin.pauses.col.reason': 'Impamvu',
    'admin.pauses.col.resume_reason': 'Impamvu byongeye gufungurwa',
    'admin.pauses.col.paused_at': 'Byahagaritswe ku wa',
    'admin.pauses.col.resumed_at': 'Byongeye gufungurwa ku wa',
    'admin.pauses.col.actions': 'Ibikorwa',
    'admin.pauses.stage.pause.title': 'Guhagarika {scope}?',
    'admin.pauses.stage.pause.cta': 'Hagarika',
    'admin.pauses.stage.resume.title': 'Kongera gufungura {scope}?',
    'admin.pauses.stage.resume.body':
        'Ibyo byose byari byahagaritswe birongera gukora ako kanya.',
    'admin.pauses.stage.resume.cta': 'Ongera ufungure',
    'admin.pauses.stage.placeholder': 'Kubera iki? Byandikwa n’izina ryawe.',
    'admin.features.title':
        'Uburyo bwo gufungura no gufunga serivisi mu igeragezwa',
    'admin.features.explain':
        "CMA yakuye izi serivisi mu igeragezwa rya mbere. Buri imwe itangira ifunze. Yifungure ari uko CMA ibyemeye gusa. Buri mpinduka isaba impamvu, yandikwa hamwe n'izina ryawe, kandi gufunga serivisi bihagarika imirimo mishya gusa.",
    'admin.features.name.platform_fee': 'Amafaranga ya serivisi ya Rozine',
    'admin.features.name.resale_market': 'Isoko ryo kongera kugurisha',
    'admin.features.name.automatic_investing':
        'Gushora mu buryo bwikora na Auto-Deploy',
    'admin.features.name.concurrent_raises':
        'Gahunda zirenze imwe zifunguye icyarimwe',
    'admin.features.name.final_month_raise':
        "Gahunda nshya mu kwezi kwa nyuma kw'inyandiko y'umwenda",
    'admin.features.on.platform_fee':
        'Imari yakusanyijwe yoherezwa havuyemo amafaranga ya serivisi ya 2%, 40% byayo bihabwa Audit Partner.',
    'admin.features.off.platform_fee':
        'Imari yakusanyijwe yoherezwa nta mafaranga ya serivisi avuyemo: ikigo cyakira amafaranga yose yakusanyijwe, kandi kubikuza no kwishyura nta mafaranga ya Rozine bicibwa.',
    'admin.features.on.resale_market':
        "Abashoramari bashobora gushyira ku isoko no kugura inyandiko z'umwenda ku isoko ryo kongera kugurisha.",
    'admin.features.off.resale_market':
        "Nta kugurisha cyangwa kugura ku isoko ryo kongera kugurisha, harimo no mu igerageza ry'amafaranga kuri staging.",
    'admin.features.on.automatic_investing':
        'Uburyo bwikora bushora amafaranga kandi bwohereza ibyibutsa bya bije, kandi gahunda nshya ziyitegereza mbere yo gufungurirwa bose.',
    'admin.features.off.automatic_investing':
        "Uburyo bwikora n'ibyibutsa byabwo birahagarara, kandi gahunda nshya zifungurirwa abashoramari bose ako kanya.",
    'admin.features.on.concurrent_raises':
        'Gahunda nyinshi zishobora gufungurwa icyarimwe kuri Rozine.',
    'admin.features.off.concurrent_raises':
        'Gahunda ntishobora gushyirwa ahagaragara mu gihe indi kuri Rozine ikiri kwakira ishoramari.',
    'admin.features.on.final_month_raise':
        "Ikigo cyishyuye ku gihe gishobora gutangira gahunda ikurikira mu kwezi kwa nyuma kw'inyandiko yacyo y'umwenda.",
    'admin.features.off.final_month_raise':
        "Ikigo gitegereza ko inyandiko y'umwenda yabanje yishyurwa yose mbere yo gutangira gahunda nshya.",
    'admin.features.state.on': 'Irafunguye',
    'admin.features.state.off': 'Irafunze',
    'admin.features.changed_by': 'Byahinduwe na {name} ku wa {date}: {reason}',
    'admin.features.turn_on': 'Fungura',
    'admin.features.turn_off': 'Funga',
    'admin.features.turn_on_label': 'Fungura {name}',
    'admin.features.turn_off_label': 'Funga {name}',
    'admin.features.stage.on.title': 'Gufungura {name}?',
    'admin.features.stage.off.title': 'Gufunga {name}?',
    'admin.features.history.title': 'Impinduka ziheruka',
    'admin.features.history.table':
        "Impinduka ziheruka z'uburyo bwo gufungura no gufunga serivisi",
    'admin.features.history.empty':
        'Nta serivisi irahindurwa. Serivisi zose zirafunze.',
    'admin.features.col.feature': 'Serivisi',
    'admin.features.col.change': 'Yashyizwe kuri',
    'admin.features.col.changed_at': 'Yahinduwe',
    'admin.legal.title': 'Inyandiko z’amategeko',
    'admin.legal.explain':
        'Soma hano buri nyandiko y’amategeko yose. Super-admin ashobora guhindura inyandiko: buri kubika ni verisiyo nshya, ibikwa n’uwayanditse n’icyitonderwa. Nta gihinduka ku bakoresha kugeza icyiciro gitangajwe, izina ryawe n’impamvu bibitswe. Bikora kimwe kuri staging no kuri production.',
    'admin.legal.name.consent':
        'Amabwiriza, Itangazo ry’ibanga n’imiburo y’ingaruka z’ubukusanyamari',
    'admin.legal.name.auditor_terms': 'Amasezerano y’akazi y’abagenzuzi',
    'admin.legal.kind.terms': 'Amabwiriza',
    'admin.legal.kind.privacy': 'Itangazo ry’ibanga',
    'admin.legal.kind.disclosures': 'Imiburo y’ingaruka',
    'admin.legal.kind.engagement_terms': 'Amasezerano y’akazi',
    'admin.legal.state.pending': 'Byiteguye gutangazwa',
    'admin.legal.state.live': 'Bigezweho',
    'admin.legal.in_release': 'Iheruka: {versions}',
    'admin.legal.live': 'Ibiri ku rubuga ubu: {versions}',
    'admin.legal.live_none': 'Ibiri ku rubuga ubu: nta na kimwe cyatangajwe',
    'admin.legal.publish': 'Tangaza',
    'admin.legal.publish_label': 'Tangaza {name}',
    'admin.legal.stage.title': 'Gutangaza {name}?',
    'admin.legal.stage.body.consent':
        'Buri mukoresha azasabwa gusoma no kwemera izi verisiyo mbere yo gukomeza: {versions}.',
    'admin.legal.stage.body.auditor_terms':
        'Buri mugenzuzi azasabwa kwemera aya masezerano mbere y’akazi gakurikira: {versions}.',
    'admin.legal.stage.placeholder':
        'Kubera iki ubu, kandi ni nde wemeje amagambo',
    'admin.legal.doc.version': 'Verisiyo {version}',
    'admin.legal.doc.unpublished': 'Yabitswe, ntiratangazwa',
    'admin.legal.read': 'Soma',
    'admin.legal.read_label': 'Soma {title}',
    'admin.legal.edit': 'Hindura',
    'admin.legal.edit_label': 'Hindura {title}',
    'admin.legal.versions': 'Verisiyo ({count})',
    'admin.legal.versions_label': 'Verisiyo za {title}',
    'admin.legal.close': 'Funga',
    'admin.legal.editor.label': 'Amagambo ya {title} (Markdown)',
    'admin.legal.editor.hint':
        'Gumana umurongo wa Version munsi y’umutwe: kubika byandikamo izina rishya rya verisiyo. Koresha ## ku mitwe na - ku ntonde.',
    'admin.legal.editor.save': 'Bika nka verisiyo nshya',
    'admin.legal.editor.cancel': 'Hagarika',
    'admin.legal.save.title': 'Bika {title} nka verisiyo nshya?',
    'admin.legal.save.body':
        'Verisiyo zose zabanje zirabikwa. Nta gihinduka ku bakoresha kugeza utangaje urutonde rwose.',
    'admin.legal.save.placeholder': 'Icyahindutse, n’impamvu',
    'admin.legal.history.empty':
        'Nta byahinduwe biraba. Inyandiko ni verisiyo izanye n’iri vugurura.',
    'admin.legal.history.entry': '{version} · {by} · {at}',
    'admin.legal.history.published': 'Yatangajwe {at}',
    'admin.legal.history.draft': 'Ntiratangazwa',
    'admin.legal.history.show': 'Erekana inyandiko',
    'admin.legal.history.hide': 'Hisha inyandiko',
    'admin.permission.accounts.freeze': 'Guhagarika konti',
    'admin.permission_detail.accounts.freeze':
        "Guhagarika by'agateganyo uburenganzira bw'umushoramari cyangwa ubucuruzi kuri porogaramu yabo.",
    'admin.permission.partners.pay.hold': "Guhagarika igihembo cy'abagenzuzi",
    'admin.permission_detail.partners.pay.hold':
        "Guhagarika igihembo cy'umugenzuzi ufite impamvu, no kugikuraho.",
    'admin.permission.accounts.recover': 'Kugarura konti',
    'admin.permission_detail.accounts.recover':
        'Gusubizaho kwinjira mu ntambwe ebyiri k’umuntu utagishobora kwinjira cyangwa guhindura imeyili ye yo kwinjira, hamwe n’impamvu.',
    'admin.permission.activity.view': 'Kureba ibyakozwe',
    'admin.permission_detail.activity.view':
        "Kureba no gukuramo buri gikorwa cy'abakozi n'icya sisitemu muri Ibikorwa n'Igenzura.",
    'admin.permission.messaging.broadcast': 'Kohereza amatangazo',
    'admin.permission_detail.messaging.broadcast':
        'Kohereza ubutumwa muri porogaramu no kuri imeri ku bantu bahisemo, ufite impamvu.',
    'admin.permission.capacity.adjust': 'Guhindura ubushobozi',
    'admin.permission_detail.capacity.adjust':
        'Guhindura umubare ubucuruzi bushobora gukusanya.',
    'admin.permission.records.edit': 'Guhindura amakuru',
    'admin.permission_detail.records.edit':
        'Guhindura amakuru yabitswe ku nyandiko iyo ari yo yose.',
    'admin.permission.ledger.correct': 'Gukosora ibyakozwe',
    'admin.permission_detail.ledger.correct':
        'Gukosora igikorwa cyarangiye hakoreshejwe igikorwa gishya gihujwe nacyo, hatanzwe impamvu.',
    'admin.permission.policies.change': 'Amategeko',
    'admin.permission_detail.policies.change':
        "Gusaba agaciro gashya k'itegeko abashinze bemeza.",
    'admin.permission.policies.approve': "Kwemeza impinduka z'amategeko",
    'admin.permission_detail.policies.approve':
        "Kwemeza cyangwa kwanga impinduka y'itegeko yasabwe. Ikurikizwa iyo abashinze bombi bayemeje.",
    'admin.permission.records.delete': 'Gusiba',
    'admin.permission_detail.records.delete':
        'Gukura burundu inyandiko kuri platform.',
    'admin.matrix.withheld.not_built': 'Nta ruhare kugeza ubu: ntikirubakwa',
    'admin.matrix.withheld.by_rule':
        "Nta ruhare, ku itegeko: ibyanditswe mu gitabo cy'imari n'igenzura ntibisibwa",
    'admin.action_log.title': "Igitabo cy'ibikorwa by'ubuyobozi",
    'admin.staff.approvals.title': 'Gutegereza kwemezwa n’undi muyobozi mukuru',
    'admin.staff.approvals.body':
        'Uburenganzira bw’umuyobozi mukuru ntibuhinduka kugeza bwemejwe n’undi muyobozi mukuru ubufitiye uburenganzira. Uwasabye n’uwasabiriwe ntibashobora kwemeza.',
    'admin.staff.approvals.grant':
        '{requester} yasabye uburenganzira bw’umuyobozi mukuru.',
    'admin.staff.approvals.reactivate':
        '{requester} yasabye kongera gufungura uburenganzira bw’umuyobozi mukuru.',
    'admin.staff.approvals.form': 'Emeza uburenganzira bwa {recipient}',
    'admin.staff.approvals.submit': 'Emeza uburenganzira bw’umuyobozi mukuru',
    'admin.staff.approvals.waiting':
        'Gutegereza ko undi muyobozi mukuru abyemeza.',
    'admin.staff.invite.open': '+ Tumira umukozi',
    'admin.staff.invite.title': 'Tumira umukozi',
    'admin.staff.invite.body':
        "Ha konti isanzweho uburenganzira bwo kwinjira muri console n'uruhare rumwe. Umukozi abanza kwiyandikisha kuri konti ye yihariye no gufungura kwinjira mu ntambwe ebyiri. Impinduka yandikwa n'izina ryawe n'impamvu.",
    'admin.staff.invite.email': 'Imeli ya konti',
    'admin.staff.invite.role': 'Uruhare',
    'admin.staff.invite.cancel': 'Hagarika',
    'admin.staff.invite.submit': 'Tanga uburenganzira',
    'admin.businesses.onboard.open': '+ Andika ubucuruzi',
    'admin.businesses.onboard.title': 'Andika ubucuruzi',
    'admin.businesses.onboard.body':
        'Andika sosiyete ukoresheje kode yayo ya RDB, cyangwa umucuruzi ku giti cye, hamwe n’uhagarariye ubucuruzi ku mugaragaro. Uhagarariye agomba kuba asanzwe afite konti ya Rozine yemejwe umwirondoro. Ahabwa inshingano n’uburenganzira byose kuri manda ya mbere. Iri hinduka ryandikwa n’izina ryawe n’impamvu.',
    'admin.businesses.onboard.prefilled':
        'Byujujwe hakurikijwe ubusabe bwo kwinjira. Genzura buri gice kandi wuzuze ibisigaye mbere yo kwandika.',
    'admin.businesses.onboard.request_closed':
        'Ubwo busabe bwo kwinjira bwamaze gukorwaho cyangwa ntibukiri bufunguye, nta kintu cyujujwe.',
    'admin.businesses.onboard.field.kind': 'Ubwoko bw’ubucuruzi',
    'admin.businesses.onboard.kind.organization': 'Sosiyete',
    'admin.businesses.onboard.kind.person': 'Umucuruzi ku giti cye',
    'admin.businesses.onboard.field.rdb_code': 'Kode ya sosiyete ya RDB',
    'admin.businesses.onboard.field.name': 'Izina ry’ubucuruzi',
    'admin.businesses.onboard.field.industry': 'Urwego',
    'admin.businesses.onboard.field.district': 'Akarere',
    'admin.businesses.onboard.field.established_year':
        'Umwaka bwatangiriyeho (si ngombwa)',
    'admin.businesses.onboard.field.representative_email':
        'Imeli ya konti y’uhagarariye',
    'admin.businesses.onboard.field.evidence_reference':
        'Ibimenyetso byagenzuwe',
    'admin.businesses.onboard.placeholder.rdb_code': 'Imibare 9',
    'admin.businesses.onboard.placeholder.name':
        'Nk’uko kiri ku cyemezo cya RDB',
    'admin.businesses.onboard.placeholder.industry': 'Hitamo urwego',
    'admin.businesses.onboard.placeholder.district': 'Hitamo akarere',
    'admin.businesses.onboard.placeholder.established_year': 'urugero: 2019',
    'admin.businesses.onboard.placeholder.representative_email':
        'izina@urugero.com',
    'admin.businesses.onboard.placeholder.evidence_reference':
        'urugero: Icyemezo cya RDB n’indangamuntu byagenzuwe',
    'admin.businesses.onboard.attest':
        'Uhagarariye wanditswe hano ni we wenyine ufite ububasha kuri ubu bucuruzi uyu munsi.',
    'admin.businesses.onboard.hint.rdb_code':
        'Andika kode ya RDB y’ikigo igizwe n’imibare 9.',
    'admin.businesses.onboard.hint.established_year':
        'Andika umwaka uri hagati ya 1900 na {year}.',
    'admin.businesses.onboard.hint.attest':
        'Kanda aka kazu wemeze mbere yo kwandika ubucuruzi.',
    'admin.businesses.onboard.submit': 'Andika ubucuruzi',
    'admin.businesses.onboarded.title': 'Ubucuruzi bwanditswe',
    'admin.businesses.onboarded.ready':
        '{name} ashobora kubufungura muri porogaramu y’Ubucuruzi ubu.',
    'admin.businesses.onboarded.access_needed':
        '{name} akeneye uburenganzira bw’Ubucuruzi buhabwa n’ushinzwe imyirondoro mbere yo kubufungura muri porogaramu y’Ubucuruzi.',
    'admin.staff.signed_in_as': 'Winjiye nka',
    'admin.staff.access_full': 'Uburenganzira bwose',
    'admin.staff.access_count': 'Ubushobozi {granted} kuri {total}',
    'admin.action_log.info':
        "Impinduka ziheruka ku burenganzira bw'abakozi, izigezweho mbere: uwazikoze, uwo zahinduriye uburenganzira n'impamvu.",
    'admin.action_log.empty': "Nta gikorwa cy'ubuyobozi kiranditswe.",
    'admin.action_log.col.action': 'Igikorwa',
    'admin.action_log.col.by': 'Na',
    'admin.action_log.col.target': 'Uwo bireba',
    'admin.action_log.col.reason': 'Impamvu',
    'admin.action_log.col.when': 'Ryari',
    'admin.action_log.action.staff_suspended': 'Uburenganzira bwahagaritswe',
    'admin.action_log.action.staff_enabled': 'Uburenganzira bwemejwe',
    'admin.action_log.action.staff_granted': 'Yongewemo nka {role}',
    'admin.permission.reconciliation.view': 'Kureba guhuza konti',
    'admin.permission_detail.reconciliation.view':
        "Kugereranya igitabo cy'imari n'imbonerahamwe z'abatanga serivisi.",
    'admin.permission.exceptions.view': 'Kureba ibidasanzwe',
    'admin.permission_detail.exceptions.view':
        "Kureba ibidasanzwe bifunguye mu Kigo cy'ingaruka.",
    'admin.permission.messaging.view': 'Kureba ubutumwa',
    'admin.permission_detail.messaging.view': "Gusoma amateka y'ubutumwa.",
    'admin.permission.primary.view': "Kureba isoko ry'ibanze",
    'admin.permission_detail.primary.view':
        "Gukurikirana ikusanyamari riri gukorwa n'urutonde rw'inyandiko z'umwenda.",
    'admin.permission.payments.view': 'Kureba ubwishyu',
    'admin.permission_detail.payments.view': "Gufungura Ikigo cy'ubwishyu.",
    'admin.permission.complaints.answer': 'Gusubiza ibirego',
    'admin.permission_detail.complaints.answer':
        "Gusubiza no gufunga ibirego by'abitabiriye.",
    'admin.permission.health.view': 'Kureba ubuzima bwa sisitemu',
    'admin.permission_detail.health.view':
        "Kureba imirongo y'ibitegereje, imirimo n'uko serivisi zihagaze.",
    'admin.permission.cart.releases.resolve':
        'Kongera kurekura ibyo mu gakapu byahagamye',
    'admin.permission_detail.cart.releases.resolve':
        'Kurekura ibyafashwe byose byo mu gakapu igihe kurangira kwabyo kwanze, imirongo yose icyarimwe.',
    'admin.permission.secondary.halt': 'Guhagarika isoko ryo kongera kugurisha',
    'admin.permission_detail.secondary.halt':
        "Guhagarika cyangwa gufungura isoko ryo kongera kugurisha cyangwa inyandiko y'umwenda imwe, hatanzwe impamvu yanditswe.",
    'admin.permission.secondary.listings.cancel':
        'Guhagarika ibyashyizwe ku isoko',
    'admin.permission_detail.secondary.listings.cancel':
        'Guhagarika ikintu kimwe cyashyizwe ku isoko ryo kongera kugurisha, hatanzwe impamvu igaragarira ugurisha.',
    'admin.permission.screening.clear': "Gukuraho amazina ahuye n'urutonde",
    'admin.permission_detail.screening.clear':
        "Gukuraho izina rishobora kuba riri ku rutonde rw'ibihano cyangwa urw'abanyapolitiki, hamwe n'impamvu yanditswe.",
    'admin.parties.you': 'Wowe',
    'admin.parties.drawer_label': "{name}, amakuru y'uruhande",
    'admin.parties.type.business': 'Ikigo',
    'admin.parties.type.investor': 'Umushoramari',
    'admin.parties.type.auditor': 'Umugenzuzi',
    'admin.parties.type.staff': 'Umukozi',
    'admin.parties.app.business': 'Ikigo',
    'admin.parties.app.investor': 'Umushoramari',
    'admin.parties.app.auditor': 'Umugenzuzi',
    'admin.parties.app.staff': 'Ubuyobozi',
    'admin.parties.tabs': "Amakuru y'uruhande",
    'admin.parties.tab.overview': 'Incamake',
    'admin.parties.tab.activity': 'Ibikorwa',
    'admin.parties.tab.controls': 'Igenzura',
    'admin.parties.frozen_note':
        'Yahagaritswe na {actor} ku {at}. Reba Igenzura urebe impamvu no kuyifungura.',
    'admin.parties.kyc_overdue_note':
        'Kongera kwemeza KYC byarengeje igihe kuva {date}.',
    'admin.parties.stat.active_notes': "Inyandiko z'umwenda zikora",
    'admin.parties.stat.investors': 'Abateye inkunga mbere',
    'admin.parties.stat.raised': 'Byatewe inkunga',
    'admin.parties.stat.rating': "Amanota y'imbere ya Rozine",
    'admin.parties.stat.capacity': 'Ubushobozi',
    'admin.parties.stat.capacity_used': 'Ubushobozi bwakoreshejwe',
    'admin.parties.stat.portfolio': 'Byashowe + byemewe',
    'admin.parties.stat.wallet': 'Igikapu',
    'admin.parties.stat.holdings': 'Imigabane',
    'admin.parties.stat.businesses': 'Ibigo',
    'admin.parties.stat.kyc_due': 'Igihe cya KYC',
    'admin.parties.stat.engagements': 'Imirimo',
    'admin.parties.stat.on_time': 'Ku gihe',
    'admin.parties.stat.share_mtd': "Umugabane w'uku kwezi",
    'admin.parties.stat.role': 'Inshingano',
    'admin.parties.stat.last_sign_in': 'Aheruka kwinjira',
    'admin.parties.list.active_notes': "Inyandiko z'umwenda zikora",
    'admin.parties.list.holdings': 'Imigabane',
    'admin.parties.list.engagements': 'Imirimo',
    'admin.parties.committed_note':
        "{amount} byemewe mu bikorwa inyandiko z'umwenda zabyo zitaratangwa. Bibarwa mu ishoramari; byinjira mu Migabane inyandiko zimaze gutangwa.",
    'admin.parties.list_empty': 'Nta kintu kirimo.',
    'admin.parties.holding_detail': {
        one: '{amount} · {count} × amafaranga make',
        other: '{amount} · {count} × amafaranga make',
    },
    'admin.parties.note_status.draft': 'Umushinga',
    'admin.parties.note_status.active': 'Iri ku isoko',
    'admin.parties.note_status.funded': 'Yakusanyijwe',
    'admin.parties.note_status.repaying': 'Irishyurwa',
    'admin.parties.note_status.completed': 'Yarangiye',
    'admin.parties.note_status.failed': 'Yananiranye',
    'admin.parties.history': 'Ibikorwa',
    'admin.parties.history_empty': 'Nta gikorwa kiranditswe.',
    'admin.parties.kyc_title': 'KYC no kwemeza',
    'admin.parties.kyc_current': 'Uko bimeze ubu',
    'admin.parties.kyc_due': 'Kongera kwemeza bigomba kuba {date}',
    'admin.parties.verify_kyc': '✓ Emeza KYC',
    'admin.parties.verify_licence': '✓ Emeza uruhushya',
    'admin.parties.reject': 'Anga',
    'admin.parties.licence_title': 'Uruhushya rwa ICPAR no kwemeza',
    'admin.parties.audit.visit.stock':
        'byabaruwe {counted}, byatangajwe {declared}, ikinyuranyo {difference}',
    'admin.parties.audit.escalated.title':
        'Ikimenyetso gitukura cy’igenzura rya Flash',
    'admin.parties.audit.escalated.chip': 'Byazamuwe · bikeneye igikorwa',
    'admin.parties.audit.escalated.fail':
        'Audit Partner yafunze uru ruzinduko nk’urutatsinze. Nta genzura rifunguye ubu, ariko ibyabonetse bikeneye icyemezo.',
    'admin.parties.audit.escalated.no_access':
        'Audit Partner ntiyashoboye kwinjira mu kigo, nta cyagenzuwe. Nta genzura rifunguye ubu, ariko bikeneye icyemezo.',
    'admin.parties.audit.escalated.next': 'Igikurikiraho',
    'admin.parties.audit.escalated.step_review':
        'Suzuma ibyabonetse n’amafoto y’uruzinduko biri hepfo.',
    'admin.parties.audit.escalated.step_contact':
        'Vugana n’uhagarariye ikigo ku byabonetse.',
    'admin.parties.audit.escalated.step_restrict':
        'Niba ibyabonetse bibisaba, hagarika konti muri Imiterere ya konti, kugira ngo nta bushoramari bushya bukomeza.',
    'admin.parties.audit.escalated.step_again':
        'Ikigo nikimara gusubiza, saba irindi genzura rya Flash.',
    'admin.parties.audit.visit.earlier': 'Inzinduko zabanje ({count})',
    'admin.parties.audit.visit.earlier_title': 'Uruzinduko rwabanje ku kibanza',
    'admin.parties.audit.escalated.no_access_review':
        'Soma icyo umufatanyabikorwa yanditse ku mpamvu atashoboye kwinjira, n’igihe byabereye.',
    'admin.parties.audit.escalated.no_access_contact':
        'Vugana n’uhagarariye ikigo wemeze aderesi n’amasaha gikora.',
    'admin.parties.audit.escalated.no_access_again':
        'Saba irindi genzura rya Flash mu gihe ikigo gifunguye.',
    'admin.parties.audit.escalated.no_access_restrict':
        'Niba ikigo kitabonetse cyangwa cyongeye kwanga ko binjira, hagarika konti muri Imiterere ya konti.',
    'admin.parties.audit.visit.title': 'Uruzinduko ku kibanza',
    'admin.parties.audit.visit.event.checked_in': 'Yageze {date}',
    'admin.parties.audit.visit.event.fieldwork': 'Igenzura ryarangiye {date}',
    'admin.parties.audit.visit.event.findings': 'Ibyavuyemo byanditswe {date}',
    'admin.parties.audit.visit.event.no_access': 'Ntiyashoboye kwinjira {date}',
    'admin.parties.audit.visit.event.sealed': 'Byafunzwe {date}',
    'admin.parties.audit.title': 'Igenzura',
    'admin.parties.audit.none': 'Nta genzura rifunguye kuri ubu bucuruzi.',
    'admin.parties.audit.closed_last':
        'Ibikorwa by’igenzura byafunze igenzura riheruka ry’ubu bucuruzi, bityo ntibuzongera kugenzurwa: nta genzura ritunguranye cyangwa isuzuma ry’imbonerahamwe rishobora gusabwa hano.',
    'admin.parties.audit.kind.flash': 'Igenzura ritunguranye · amasaha 24',
    'admin.parties.audit.kind.routine': 'Igenzura rya buri kwezi',
    'admin.parties.audit.kind.statement_review': "Isuzuma ry'imibare y'imari",
    'admin.parties.audit.status.operations': 'Riri mu Bikorwa by’igenzura',
    'admin.parties.audit.status.offered': 'Ryahawe umugenzuzi',
    'admin.parties.audit.status.accepted': 'Ryemewe n’umugenzuzi',
    'admin.parties.audit.status.overdue': 'Ryarengeje igihe',
    'admin.parties.audit.overdue':
        'Amasaha 24 yarangiye ku wa {date} nta raporo ifunze. Igenzura ritunguranye rigomba kurangira mu masaha 24, bityo iri ryarenze ku itegeko. Riri mu bidasanzwe bifunguye kugira ngo Ibikorwa by’igenzura birikurikirane.',
    'admin.parties.audit.reason.AUDIT_ALL_ELIGIBLE_OFFERED':
        'Abafatanyabikorwa bose bujuje ibisabwa ubu bamaze guhabwa iri genzura (inshuro {attempts} muri 3). Kugira ngo wongere uryohereze hakenewe undi wujuje ibisabwa. Kugira ngo urisimbuze, rikureho usabe irindi. Kurifunga bibuza andi magenzura.',
    'admin.parties.audit.reason.AUDIT_NO_ELIGIBLE_PARTNER':
        'Hari abagenzuzi bemera akarere k’ubu bucuruzi, ariko nta n’umwe ushobora gufata iri genzura ubu. Buri mugenzuzi uri hasi agaragaza impamvu. Inshuro zo kohereza zakoreshejwe: {attempts} kuri 3. Ryohereze undi nibamara kuboneka.',
    'admin.parties.audit.reason.AUDIT_DISPATCH_EXHAUSTED':
        'Inshuro zose zo kurioherereza zarakoreshejwe cyangwa igihe cyararenze, ntirishobora koherezwa ukundi.',
    'admin.parties.audit.remedy': 'Fungura Abagenzuzi',
    'admin.parties.audit.field.reason': 'Impamvu',
    'admin.parties.audit.flash.open': 'Saba igenzura ritunguranye',
    'admin.parties.audit.flash.form': 'Saba igenzura ritunguranye',
    'admin.parties.audit.flash.form_body':
        'Igenzura rihabwa umugenzuzi ukurikiraho wemewe wemera akarere k’ubu bucuruzi, kandi rigomba gukorwa mu masaha 24. Ubucuruzi ntibumenyeshwa mbere.',
    'admin.parties.audit.flash.placeholder':
        'urugero: Imikoreshereze idasanzwe kuri konti y’amafaranga yinjiye muri iki cyumweru.',
    'admin.parties.audit.flash.cta': 'Saba igenzura ritunguranye',
    'admin.parties.audit.flash.done': 'Igenzura rya Flash ryasabwe.',
    'admin.parties.audit.redispatch.open': 'Ohereza ukundi',
    'admin.parties.audit.redispatch.form': 'Ohereza iri genzura ukundi',
    'admin.parties.audit.redispatch.form_body':
        'Igenzura rihabwa umugenzuzi ukurikira wemerewe ritarahabwa. Igihe ntarengwa cyaryo ntigihinduka.',
    'admin.parties.audit.redispatch.placeholder':
        'urugero: Umugenzuzi mushya ukorera mu karere k’ubu bucuruzi yemejwe.',
    'admin.parties.audit.redispatch.cta': 'Ohereza ukundi',
    'admin.parties.audit.redispatch.done': 'Igenzura ryasubijwe mu itangwa.',
    'admin.parties.audit.close.open': 'Funga burundu',
    'admin.parties.audit.close.hint':
        'Gufunga ni burundu: birangiza iri genzura kandi iki kigo ntikizongera kugenzurwa. Kugira ngo urangize iri genzura gusa, rikureho.',
    'admin.parties.audit.close.done':
        'Igenzura ryafunzwe. Iki kigo ntikigishobora kugenzurwa.',
    'admin.parties.audit.close.form': 'Funga iri genzura',
    'admin.parties.audit.close.form_body':
        'Gufunga birangiza iri genzura nta raporo, kandi ntibisubirwaho. Ubu bucuruzi ntibuzongera kugenzurwa: nta genzura ritunguranye cyangwa isuzuma ry’imbonerahamwe rizongera gusabwa.',
    'admin.parties.audit.close.placeholder':
        'urugero: Ubucuruzi bwahagaritse imirimo mbere y’uko umugenzuzi ahagera.',
    'admin.parties.audit.close.cta': 'Funga igenzura',
    'admin.parties.audit.withdraw.open': 'Kuraho',
    'admin.parties.audit.withdraw.form': 'Kuraho iri genzura',
    'admin.parties.audit.withdraw.form_body':
        'Gukuraho birangiza iri genzura nta raporo kandi bikarivana ku mufatanyabikorwa waryo, hamwe n’umushinga wa raporo utarashyirwaho kashe. Iri genzura ryonyine ni ryo rirangira: nyuma yaho ikigo gishobora gusabirwa irindi genzura rya Flash cyangwa isuzuma ry’inyandiko za konti.',
    'admin.parties.audit.withdraw.placeholder':
        'urugero: Umufatanyabikorwa ntiyashyize kashe kuri raporo mbere y’igihe ntarengwa.',
    'admin.parties.audit.withdraw.cta': 'Kuraho igenzura',
    'admin.parties.audit.withdraw.done':
        'Igenzura ryakuweho. Ushobora gusaba irindi.',
    'admin.parties.audit.reason.AUDIT_PARTNER_AVAILABLE':
        'Umugenzuzi wemera akarere k’ubu bucuruzi ashobora gufata iri genzura ubu. Ryohereze kugira ngo arihabwe. Inshuro zo kohereza zakoreshejwe: {attempts} kuri 3.',
    'admin.parties.audit.reason.AUDIT_INDEPENDENCE_REVIEW_REQUIRED':
        'Hari abagenzuzi bemera akarere k’ubu bucuruzi, ariko nta n’umwe wasuzumwe ko yigenga kuri ubu bucuruzi muri manda yabwo y’ubu, bityo ntibashobora kurihabwa. Andika isuzuma ry’ubwigenge ry’umugenzuzi uri hasi. Inshuro zo kohereza zakoreshejwe: {attempts} kuri 3.',
    'admin.parties.audit.partners.title': 'Abagenzuzi bo muri aka karere',
    'admin.parties.audit.partners.counts':
        '{can} bashobora kuyifata · {cannot} ntibabishobora',
    'admin.parties.audit.partners.reasons': 'Impamvu bamwe batabishobora',
    'admin.parties.audit.partners.search':
        'Shakisha umugenzuzi ukoresheje izina',
    'admin.parties.audit.partners.find': 'Shakisha',
    'admin.parties.audit.partners.clear': 'Siba',
    'admin.parties.audit.partners.matched':
        'Herekanwa {shown} muri {count} bahuye n’ishakisha.',
    'admin.parties.audit.partners.showing_can':
        'Herekanwa {shown} muri {count} bashobora kuyifata. Hitamo impamvu hejuru cyangwa ushakishe kugira ngo ubone abandi.',
    'admin.parties.audit.partners.pick_reason':
        'Nta mugenzuzi ushobora kuyifata ubu. Hitamo impamvu hejuru, cyangwa ushakishe ukoresheje izina, urebe abatabishobora.',
    'admin.parties.audit.partners.declared':
        'Yamaze kumenyekanisha ubwigenge bwe hano',
    'admin.parties.audit.partners.first_time':
        'Azamenyekanisha ubwigenge bwe yemera akazi',
    'admin.parties.audit.next.title': 'Ibikurikiraho',
    'admin.parties.audit.step.requested': 'Ryasabwe {date}',
    'admin.parties.audit.step.waiting':
        'Ritegereje Ibikorwa by’Igenzura: nta mugenzuzi urashobora kurifata. Buri mugenzuzi uri hasi agaragaza impamvu.',
    'admin.parties.audit.step.offered':
        'Ryahawe {name}, wohererejwe imeri kandi aribona ku Ahabanza he h’Umugenzuzi. Agomba kuryemera bitarenze {date}, bitabaye ibyo rihabwa undi mugenzuzi.',
    'admin.parties.audit.step.accept_pending': 'Umugenzuzi araryemera',
    'admin.parties.audit.step.accepted':
        'Ryemewe na {name} ku wa {date}. Asura ubucuruzi kandi agafunga raporo.',
    'admin.parties.audit.step.report_due': 'Raporo ifungwa bitarenze {date}',
    'admin.parties.audit.step.report': 'Umugenzuzi afunga raporo',
    'admin.parties.audit.clock.left':
        'Hasigaye amasaha {hours} n’iminota {minutes} ku isaha y’amasaha 24',
    'admin.parties.audit.clock.passed': 'Igihe cy’amasaha 24 cyarangiye',
    'admin.parties.audit.offered_count': {
        one: 'Rimaze guhabwa umugenzuzi {count}.',
        other: 'Rimaze guhabwa abagenzuzi {count}.',
    },
    'admin.parties.audit.partners.can_take': 'Arashobora kurifata',
    'admin.parties.audit.partners.cannot_take': 'Ntashobora kurifata ubu',
    'admin.parties.audit.blocker.AUDITOR_ROLE_INACTIVE':
        'Uruhare rwe rw’umugenzuzi ntirukora cyangwa ntirwemejwe.',
    'admin.parties.audit.blocker.ACCREDITATION_SUSPENDED':
        'Uburenganzira bwe bwahagaritswe.',
    'admin.parties.audit.blocker.ACCREDITATION_REQUIRED':
        'Ntaremererwa gukora.',
    'admin.parties.audit.blocker.ACCREDITATION_EXPIRED':
        'Uruhushya rwe rwa ICPAR rwarangiye.',
    'admin.parties.audit.blocker.STANDING_CHECK_REQUIRED':
        'Uruhushya rwe rugomba kongera kugenzurwa.',
    'admin.parties.audit.blocker.AUDITOR_FACTS_INVALID':
        'Amakuru ye yo kohereza agomba kugenzurwa.',
    'admin.parties.audit.blocker.AUDITOR_UNAVAILABLE':
        'Yahagaritse “Kwakira igenzura”.',
    'admin.parties.audit.blocker.AUDIT_ENGAGEMENT_ACCEPTANCE_REQUIRED':
        'Ntaremera amasezerano y’ubu y’abagenzuzi.',
    'admin.parties.audit.blocker.AUDITOR_CAPACITY_REACHED':
        'Asanzwe afite igenzura 3 rifunguye.',
    'admin.parties.audit.blocker.AUDITOR_WEEKLY_LIMIT_REACHED':
        'Yageze ku mubare ntarengwa w’akazi k’icyumweru.',
    'admin.parties.audit.blocker.AUDITOR_ROTATION_REQUIRED':
        'Gusimburana: yafunze raporo 3 ziheruka z’ubu bucuruzi.',
    'admin.parties.audit.blocker.AUDITOR_CONFLICT':
        'Hari amakimbirane y’inyungu yanditswe n’ubu bucuruzi.',
    'admin.parties.audit.blocker.AUDITOR_BLOCKED':
        'Ishami ry’iyubahirizwa ry’amategeko ryamubujije gukorera iki kigo.',
    'admin.parties.audit.blocker.AUDITOR_ALREADY_OFFERED':
        'Iri genzura ryamaze kumuhabwa.',
    'admin.parties.audit.blocker.AUDITOR_OUTSIDE_COVERAGE':
        'Ntiyemera akarere k’ubu bucuruzi.',
    'admin.parties.audit.review.title': 'Isuzuma ry’inyandiko za konti',
    'admin.parties.audit.review.months': {
        one: 'Ukwezi {count} kwanditswe, kuva {first} kugeza {last}.',
        other: 'Amezi {count} yanditswe, kuva {first} kugeza {last}.',
    },
    'admin.parties.audit.review.no_months':
        'Nta kwezi kw’inyandiko za konti kuranditswa.',
    'admin.parties.audit.review.verified': 'Byemejwe n’Umugenzuzi',
    'admin.parties.audit.review.unverified': 'Ntibiremezwa',
    'admin.parties.audit.review.ready':
        'Inyandiko za konti zoherejwe ziteguye kugenzurwa n’Umugenzuzi. Mbere y’uko zemezwa, ubucuruzi ntibushobora gukomeza ubusabe bwabwo.',
    'admin.parties.audit.review.blocked.BUSINESS_VERIFICATION_REQUIRED':
        'Iyandikwa ry’ubucuruzi cyangwa uwuhagarariye ntibyemejwe ubu.',
    'admin.parties.audit.review.blocked.STATEMENT_ORIGINAL_REQUIRED':
        'Ubucuruzi ntiburohereza inyandiko za konti.',
    'admin.parties.audit.review.blocked.STATEMENT_RECONCILIATION_REQUIRED':
        'Inyandiko za konti zoherejwe ntiziranditswa mu mibare ya buri kwezi.',
    'admin.parties.audit.review.blocked.STATEMENT_TRANSCRIPTION_STALE':
        'Hoherejwe inyandiko nshya nyuma y’iyandikwa riheruka, rigomba kongera gukorwa mbere.',
    'admin.parties.audit.review.blocked.STATEMENT_ALREADY_VERIFIED':
        'Umugenzuzi yamaze kwemeza izi nyandiko za konti.',
    'admin.parties.audit.review.blocked.AUDIT_STATEMENT_REVIEW_OPEN':
        'Isuzuma ry’inyandiko za konti rirakomeje.',
    'admin.parties.audit.review.blocked.AUDIT_ENGAGEMENT_OPEN':
        'Hari irindi genzura rifunguye kuri ubu bucuruzi. Saba isuzuma rirangiye.',
    'admin.parties.audit.review.blocked.AUDIT_ENGAGEMENT_OVERDUE':
        'Irindi genzura kuri ubu bucuruzi ryarenze igihe ntiryakirwa n’Audit Partner, bityo ribuza iri suzuma. Rikureho muri Audit operations, hanyuma usabe isuzuma.',
    'admin.parties.audit.review.blocked.AUDIT_ENGAGEMENT_CLOSED':
        'Audit Operations yafunze igenzura riheruka ry’ubu bucuruzi, bityo isuzuma ntirishobora gusabirwa hano.',
    'admin.parties.audit.review.open': 'Saba isuzuma ry’inyandiko za konti',
    'admin.parties.audit.review.form': 'Saba isuzuma ry’inyandiko za konti',
    'admin.parties.audit.review.form_body':
        'Umugenzuzi wemera akarere k’ubu bucuruzi agenzura raporo za konti zashyizweho azigereranya n’umwimerere. Isaba rireba raporo zigaragara hano; nizihinduka mbere, uzasabwa kongera kuzisuzuma.',
    'admin.parties.audit.review.placeholder':
        'urugero: Isuzuma rya mbere ry’inyandiko zoherejwe hamwe n’ubusabe.',
    'admin.parties.audit.review.cta': 'Saba isuzuma',
    'admin.parties.audit.review.done': "Isuzuma ry'inyandiko ryasabwe.",
    'admin.parties.licence_status': 'Uko kwemeza bimeze',
    'admin.parties.licence.verified': 'Rwemejwe',
    'admin.parties.licence.pending': 'Rutegereje',
    'admin.parties.licence.expired': 'Rwarangiye',
    'admin.parties.licence_field.member_id': 'Nimero ya ICPAR',
    'admin.parties.licence_field.licence': 'Uruhushya rwa PPC',
    'admin.parties.licence_field.expires_on': 'Rurangira',
    'admin.parties.licence_field.district': 'Akarere',
    'admin.parties.account_state': 'Uko konti imeze',
    'admin.parties.monitors.title':
        'Impamvu ikusanya rifunguye cyangwa ridafunguye',
    'admin.parties.monitors.prospectus': "Igenzura ry'inyandiko y'ishoramari",
    'admin.parties.monitors.prospectus_none':
        "Nta busabe bwoherejwe bufite inyandiko y'ishoramari.",
    'admin.parties.monitors.prospectus_unavailable':
        '{title}: igenzura ntirirashoboka.',
    'admin.parties.monitors.prospectus_quote_stale':
        '{title}: icyifuzo cyayo nticyakiri gishya, bityo ibisabwa ku prospectus ntibisuzumwa. Nta cyo bisaba keretse ubucuruzi busabye ubundi.',
    'admin.parties.monitors.prospectus_gates':
        '{title}, verisiyo {version}: igenzura {passed} kuri {total} ryatsinze. Ikigo ni cyo cyonyine gishobora gukosora igenzura ryatsinzwe.',
    'admin.parties.monitors.prospectus_signed':
        '{title}, verisiyo {version}: yasinywe kandi irafunze. Igenzura {passed} kuri {total} ryatsinze.',
    'admin.parties.monitors.gate_passed': 'Byatsinze',
    'admin.parties.monitors.pass': 'Byatsinze',
    'admin.parties.monitors.fail': 'Bikeneye gukosorwa',
    'admin.parties.monitors.raise': 'Ikusanya',
    'admin.parties.monitors.raise_none': 'Nta kusanya rifunguye.',
    'admin.parties.monitors.raise_open': 'Rirafunguye',
    'admin.parties.monitors.raise_paused':
        'Ryahagaritswe: nta shoramari rishya',
    'admin.parties.monitors.closes': 'Igihe kirangira {time}',
    'admin.parties.monitors.refusal.RAISES_PAUSED':
        'Ikusanya rishya ryahagaritswe kuri Rozine, nta kusanya rishya rishobora gufungura.',
    'admin.parties.monitors.refusal.BUSINESS_PAUSED':
        'Iki kigo cyahagaritswe, nta kusanya rishya rishobora gufungura.',
    'admin.parties.monitors.repeat': 'Ikusanya rikurikira',
    'admin.parties.monitors.repeat_none':
        'Nta gutegereza: ikusanya rishya rishobora gutangira uyu munsi.',
    'admin.parties.monitors.wait.REPEAT_NOTE_OUTSTANDING':
        "Inyandiko y'umwenda iracyishyurwa. Ikusanya rikurikira rishobora gutangira mu kwezi kwayo kwa nyuma, guhera ku wa {date}.",
    'admin.parties.monitors.wait.REPEAT_WAIT_LATE_REPAYMENT':
        "Inyandiko y'umwenda iheruka yagize igice cyishyuwe gitinze. Ikusanya rikurikira rishobora gutangira guhera ku wa {date}.",
    'admin.parties.monitors.wait.REPEAT_WAIT_FAILED_RAISE':
        'Ikusanya riheruka ntiryuzuye. Ikusanya rikurikira rishobora gutangira guhera ku wa {date}.',
    'admin.parties.monitors.wait_open_ended':
        "Inyandiko y'umwenda iracyishyurwa kandi hari igice cyishyuwe gitinze, ikusanya rikurikira rizategereza ko yishyurwa yose.",
    'admin.parties.monitors.wait_until_repaid':
        'Impapuro z’ubucuruzi ziracyishyurwa, ku gihe kugeza ubu. Igishoro gikurikira gitegereje ko zishyurwa zose.',
    'admin.parties.readiness.title': 'Ibisabwa byo kwitegura',
    'admin.parties.readiness.empty': 'Nta gisabwa cyo kwitegura kiratangira.',
    'admin.parties.frozen_by': 'Yahagaritswe na {actor} · {at}',
    'admin.parties.legal_hold':
        "Icyemezo cy'amategeko gituma iyi konti ikomeza guhagarikwa. Ubwubahirize cyangwa Amategeko gusa ni bo bashobora kuyifungura.",
    'admin.parties.freeze': 'Hagarika konti',
    'admin.parties.release': 'Ongera ukoreshe konti',
    'admin.parties.freeze_unavailable':
        'Guhagarika iyi konti ntibirashoboka muri konsole, ni yo mpamvu nta buto bwo Guhagarika buri hano.',
    'admin.table.scroll_hint': 'Nyerera ku ruhande urebe inkingi zose.',
    'admin.parties.freeze_caption':
        "Guhagarika bikuraho ako kanya uburenganzira bwa konti muri porogaramu ya {app}. Bishobora gusubizwa igihe icyo ari cyo cyose; guhagarika no gufungura byombi bigira impamvu n'izina.",
    'admin.parties.restrictions': 'Amateka yo guhagarika',
    'admin.parties.restrictions_empty': 'Iyi konti ntiyigeze ihagarikwa.',
    'admin.parties.stage.freeze.title': 'Hagarika {name}',
    'admin.parties.stage.freeze.body':
        'Kwinjira muri porogaramu ya {app} bihita bihagarara. Vuga impamvu, kugira ngo gufungura bizasuzumwe hashingiwe kuri yo.',
    'admin.parties.stage.freeze.cta': 'Hagarika konti',
    'admin.parties.stage.freeze.placeholder':
        "urugero: Ubutumwa bw'uburiganya FA-2291 ku aho amafaranga yoherezwa.",
    'admin.parties.stage.release.title': 'Ongera ukoreshe {name}',
    'admin.parties.stage.release.body':
        'Kwinjira muri porogaramu ya {app} bihita bigaruka. Vuga icyakuyeho impamvu yo guhagarika.',
    'admin.parties.stage.release.cta': 'Ongera ukoreshe konti',
    'admin.parties.stage.release.placeholder':
        "urugero: Utanga serivisi yafunze FA-2291 nk'ikosa; aho yoherezwa hongeye kugenzurwa.",
    'admin.parties.stage.verify_kyc.title': 'Emeza KYC ya {name}',
    'admin.parties.stage.verify_kyc.body':
        "Iyo byemejwe, konti ishobora gukora muri porogaramu ya {app} mu mbibi z'amabwiriza.",
    'admin.parties.stage.verify_kyc.cta': 'Emeza KYC',
    'admin.parties.stage.verify_kyc.placeholder':
        "urugero: Indangamuntu n'ifoto bihuye; aderesi yemejwe n'inyemezabwishyu.",
    'admin.parties.stage.reject_kyc.title': 'Anga KYC ya {name}',
    'admin.parties.stage.reject_kyc.body':
        'Konti ikomeza kutabasha gukora muri porogaramu ya {app}. Vuga icyananiranye kugira ngo bagikosore.',
    'admin.parties.stage.reject_kyc.cta': 'Anga KYC',
    'admin.parties.stage.reject_kyc.placeholder':
        "urugero: Ifoto y'indangamuntu ntisomeka; saba indi.",
    'admin.parties.stage.verify_licence.title': 'Emeza uruhushya rwa {name}',
    'admin.parties.stage.verify_licence.body':
        "Umufatanyabikorwa yinjira mu itsinda ry'akarere ke muri porogaramu ya {app}.",
    'admin.parties.stage.verify_licence.cta': 'Emeza uruhushya',
    'admin.parties.stage.verify_licence.placeholder':
        'urugero: Urutonde rwa ICPAR rwagenzuwe uyu munsi; icyemezo gifite agaciro kugeza 2027.',
    'admin.parties.stage.reject_licence.title': 'Anga uruhushya rwa {name}',
    'admin.parties.stage.reject_licence.body':
        'Umufatanyabikorwa ntahabwa akazi muri porogaramu ya {app} kugeza uruhushya rwemewe rwemejwe.',
    'admin.parties.stage.reject_licence.cta': 'Anga uruhushya',
    'admin.parties.stage.reject_licence.placeholder':
        "urugero: Nimero y'umunyamuryango ntiri ku rutonde rwa ICPAR.",
    'admin.ledger.title': "Igitabo cy'imari",
    'admin.ledger.caption':
        "Buri rujya n'uruza rw'amafaranga, uhereye ku rushya.",
    'admin.ledger.count': 'Ibyanditswe {count}',
    'admin.ledger.table': "Igitabo cy'imari",
    'admin.ledger.search_label': "Shakisha mu gitabo cy'imari",
    'admin.ledger.search_placeholder':
        'Shakisha ubwoko, uruhande cyangwa indango…',
    'admin.ledger.col.time': 'Igihe',
    'admin.ledger.col.type': 'Ubwoko',
    'admin.ledger.col.from_to': 'Kuva → Kuri',
    'admin.ledger.col.reference': 'Indango',
    'admin.ledger.col.amount': 'Amafaranga',
    'admin.ledger.col.account': 'Konti',
    'admin.ledger.col.debit': 'Ibisohoka',
    'admin.ledger.col.credit': 'Ibyinjira',
    'admin.ledger.open_named': 'Fungura icyanditswe {id}',
    'admin.ledger.see_all': 'Erekana ibindi kuri uru rupapuro ({count} byose)',
    'admin.ledger.older': 'Urupapuro rukurikira: ibyanditswe bya kera',
    'admin.ledger.newer': 'Urupapuro rubanza: ibyanditswe bishya',
    'admin.ledger.newest': 'Subira ku bishya',
    'admin.ledger.empty': 'Nta cyanditswe muri iki gihe.',
    'admin.ledger.drawer_label': 'Icyanditswe {id}',
    'admin.ledger.fact.from': 'Kuva',
    'admin.ledger.fact.to': 'Kuri',
    'admin.ledger.fact.reference': 'Indango',
    'admin.ledger.fact.operation': 'Igikorwa',
    'admin.ledger.posted_by': 'Byanditswe na {actor} · {at}',
    'admin.ledger.origin':
        'Byatangijwe na {actor} · {at}. Ibikurikiyeho muri uru rugendo bigumana iyi nkomoko.',
    'admin.ledger.origin_none':
        'Nta gikorwa cyatangije iki cyanditswe kibitswe.',
    'admin.ledger.postings': 'Ibyanditswe',
    'admin.ledger.total': 'Igiteranyo',
    'admin.ledger.balanced': 'Biringaniye',
    'admin.ledger.unbalanced': 'Ntibiringaniye',
    'admin.ledger.contra_of': 'Iri kosora rirebana na',
    'admin.ledger.contra_by': "Byakosowe n'icyanditswe",
    'admin.ledger.immutable':
        'Ibyanditswe mu gitabo ntibihindurwa. Ikosora ni icyanditswe cyaryo kinyuranye, gihuzwa hano.',
    'admin.ledger.open_events': "Reba iki cyanditswe mu bubiko bw'ibikorwa →",
    'admin.ledger.correct.open': 'Kosora iki cyanditswe',
    'admin.ledger.correct.title': 'Kosora icyanditswe {id}',
    'admin.ledger.correct.explain':
        'Ikosora ni icyanditswe gishya gihujwe n’iki. Iki cyanditswe ntigihinduka.',
    'admin.ledger.correct.direction': 'Amafaranga ajya he?',
    'admin.ledger.correct.credit':
        'Kwishyura umukiriya mu mafaranga ya Rozine ubwayo',
    'admin.ledger.correct.debit': 'Gusubiza amafaranga yashyizweho ku makosa',
    'admin.ledger.correct.amount': 'Amafaranga (RWF)',
    'admin.ledger.correct.amount_hint': 'RWF zuzuye, imibare 12 ntarengwa.',
    'admin.ledger.correct.continue': 'Komeza',
    'admin.ledger.correct.cancel': 'Hagarika',
    'admin.ledger.correct.stage_title': 'Shyiraho ikosora',
    'admin.ledger.correct.stage_body_credit':
        'Ishyira {amount} ku mafaranga aboneka mu gikapu, avuye mu mafaranga ya Rozine, bihujwe n’icyanditswe {id}.',
    'admin.ledger.correct.stage_body_debit':
        'Ikura {amount} ku mafaranga aboneka mu gikapu, bihujwe n’icyanditswe {id}.',
    'admin.ledger.correct.cta': 'Shyiraho ikosora',
    'admin.ledger.correct.placeholder':
        'Kuki iki cyanditswe gikosorwa? urugero: Kubitsa kwanditswe kabiri, itike T-1042.',
    'admin.events.immutable':
        "Inyandiko z'igenzura ntizihinduka. Nta kintu kuri iyi paji gishobora guhindurwa cyangwa gusibwa.",
    'admin.events.title': "Ububiko bw'igenzura",
    'admin.events.table': "Ububiko bw'igenzura",
    'admin.events.count': 'Ibyanditswe {count}',
    'admin.events.search_label': "Shakisha mu bubiko bw'igenzura",
    'admin.events.search_placeholder':
        'Shakisha ukoresha, igikorwa cyangwa ikintu…',
    'admin.events.preset.today': 'Uyu munsi',
    'admin.events.preset.7d': 'Iminsi 7',
    'admin.events.preset.30d': 'Iminsi 30',
    'admin.events.from': 'Itariki yo gutangira',
    'admin.events.to': 'Itariki yo kurangiza',
    'admin.events.to_word': 'kugeza',
    'admin.events.clear': 'Siba',
    'admin.events.clear_filters': 'Siba ibyatoranyijwe',
    'admin.events.filtered_empty':
        "Nta kintu mu bubiko gihuye n'ibi byatoranyijwe.",
    'admin.events.load_more': 'Reba ibindi',
    'admin.events.loading_more': 'Birimo gukururwa…',
    'admin.events.load_failed':
        'Ntibyashobotse gukurura ibindi bikorwa. Ongera ugerageze.',
    'admin.events.retry_more': 'Ongera ugerageze',
    'admin.events.access_revoked':
        'Uburenganzira bwawe bwo kureba ibikorwa bwahindutse.',
    'admin.events.empty': 'Nta gikorwa kiranditswe.',
    'admin.events.col.when': 'Ryari',
    'admin.events.col.who': 'Nde',
    'admin.events.col.action': 'Igikorwa',
    'admin.events.col.object': 'Ikintu',
    'admin.events.col.source': 'Inkomoko',
    'admin.events.no_reason': 'Nta mpamvu yanditswe kuri iki gikorwa.',
    'admin.events.field': 'Umwanya',
    'admin.events.before': 'Mbere',
    'admin.events.after': 'Nyuma',
    'admin.events.no_changes': 'Nta gaciro kahindutse.',
    'admin.events.see_all': 'Reba ibyanditswe byose {count}',
    'admin.events.export': 'Kohereza hanze',
    'admin.events.export_running': 'Kohereza hanze birakorwa · {actor} · {at}',
    'admin.events.export_download': 'Kuramo ibyoherejwe',
    'admin.events.export_title': 'Ohereza ubu bubiko hanze',
    'admin.events.export_body':
        'Ibyoherezwa bikurikiza ibyatoranyijwe bigaragara kandi nabyo byandikwa mu bubiko. Vuga uwo bigenewe.',
    'admin.events.export_cta': 'Tangira kohereza',
    'admin.events.export_placeholder':
        'urugero: Icyifuzo cya RCMA 2026-114, ibikorwa bya Nzeri.',

    'business.wallet.title': 'Ikofi',
    'business.wallet.back': 'Subira ku Ahabanza',
    'business.wallet.available': 'Amafaranga ahari',
    'business.wallet.brand': 'Ikofi ya Rozine',
    'business.wallet.range.label': 'Igihe',
    'business.wallet.range.all': 'Igihe cyose',
    'business.wallet.range.start': 'Intangiriro',
    'business.wallet.range.now': 'Ubu',
    'business.wallet.range.from': 'Kuva',
    'business.wallet.range.to': 'Kugeza',
    'business.wallet.range.apply': 'Emeza',
    'business.wallet.range.clear': 'Igihe cyose',
    'business.wallet.export.label': 'Kuramo raporo y’ikofi',
    'business.wallet.export.pdf': 'Kuramo PDF',
    'business.wallet.export.csv': 'Kuramo CSV',
    'business.wallet.caption': 'Amafaranga yashyizwemo n’ayishyuwe anyura hano',
    'business.wallet.deposit.button': 'Shyiramo',
    'business.wallet.withdraw.button': 'Bikuza',
    'business.wallet.processing': 'Birimo gukorwa…',
    'business.wallet.history': "Amateka y'ibikorwa",
    'business.wallet.detail.when': "Itariki n'isaha",
    'business.wallet.detail.reference': 'Indanganturo',
    'business.wallet.detail.done': 'Birarangiye',

    'business.servicing.wallet.status.active': 'Birakora',
    'business.servicing.wallet.status.not_open': 'Ntiburafungurwa',
    'business.servicing.wallet.status.restricted': 'Byabujijwe',
    'business.servicing.wallet.restricted':
        'Byabujijwe kuva ku wa {date}. Kubitsa no kwishyura biracyakunda.',
    'business.servicing.wallet.pending': '{amount} bitegereje kwemezwa',
    'business.servicing.wallet.to_repayments': 'Jya ku kwishyura',
    'business.servicing.wallet.movement': "Ubwoko bw'igikorwa",
    'business.servicing.wallet.filter.all': 'Byose',
    'business.servicing.wallet.filter.external': 'Ibyabikijwe',
    'business.servicing.wallet.filter.internal': 'Ibyishyuwe',
    'business.servicing.wallet.entry.deposit': 'Kubitsa · {counterparty}',
    'business.servicing.wallet.entry.repayment': 'Kwishyura · {note}',
    'business.servicing.wallet.instalments': {
        one: 'Igice {list}',
        other: 'Ibice {list}',
    },
    'business.servicing.wallet.empty': 'Nta kirimo kugeza ubu.',
    'business.servicing.wallet.older': 'Erekana ibya kera',
    'business.servicing.wallet.receipt.label': "Inyemezabwishyu y'igikorwa",
    'business.servicing.wallet.receipt.psp_fee': "Amafaranga y'utanga serivisi",
    'business.servicing.wallet.receipt.policy': "Verisiyo y'amabwiriza",
    'auditor.nav.home': 'Ahabanza',
    'auditor.nav.jobs': 'Imirimo',
    'auditor.nav.portfolio': 'Ibyo ushinzwe',
    'auditor.nav.profile': 'Umwirondoro',
    'auditor.nav.conflicts': 'Inyungu wagaragaje',
    'auditor.nav.jobs_badge': 'Imirimo {count} ifunguye',
    'auditor.clock.label': 'Igihe gisigaye kuri uyu murimo',
    'auditor.clock.time_left': 'Igihe gisigaye',
    'auditor.clock.overdue': 'Ryarengeje igihe',
    'auditor.clock.overdue_label': 'Igihe ntarengwa cy’aka kazi cyarenze',
    'auditor.time.minutes_ago': 'hashize iminota {count}',
    'auditor.time.hours_ago': 'hashize amasaha {count}',
    'auditor.time.days_ago': 'hashize iminsi {count}',
    'auditor.home.head_title': 'Ahabanza',
    'auditor.home.wallet_owed': 'Ayo ugomba guhabwa',
    'auditor.home.withdraw': 'Bikuza',
    'auditor.home.statement': "Inyandiko y'ibyakozwe",
    'auditor.home.notifications': 'Ubutumwa',
    'auditor.home.notifications_unread': 'Ubutumwa, {count} butarasomwa',
    'auditor.home.greeting.morning': 'Mwaramutse,',
    'auditor.home.greeting.afternoon': 'Mwiriwe,',
    'auditor.home.greeting.evening': 'Muraho,',
    'auditor.home.tile.yield': 'Amafaranga · {month}',
    'auditor.home.tile.deals': 'Akazi',
    'auditor.home.tile.licence': 'Uruhushya',
    'auditor.rating.word': 'Amanota',
    'auditor.rating.label': "Amanota y'umufatanyabikorwa {score} kuri 100",
    'auditor.availability.accepting': 'Ndakira amagenzura',
    'auditor.availability.paused': 'Byahagaritswe',
    'auditor.availability.home_sub':
        '{districts} · imirimo {max} ntarengwa ku cyumweru',
    'auditor.availability.home_paused':
        'Kanda wongere wakire amagenzura yihuse',
    'auditor.availability.toggle': 'Kwakira amagenzura',
    'auditor.home.nearby_one': 'Igenzura 1 mu turere twawe',
    'auditor.home.nearby_other': 'Amagenzura {count} mu turere twawe',
    'auditor.home.nearby_sub': 'Muri {districts} · uwemeye mbere afata dosiye',
    'auditor.home.in_progress': 'Birakorwa',
    'auditor.job.step_of': 'Intambwe {step} kuri {steps}',
    'auditor.job.status.overdue': 'Yarenze igihe',
    'auditor.job.status.awaiting_cosign': 'Mu gihe cyo kujurira',
    'auditor.job.reassigned': 'Wahawe uyu murimo',
    'auditor.standing.title': 'Uko uhagaze',
    'auditor.standing.on_time': 'Gusoza ku gihe',
    'auditor.standing.avg_variance': 'Ikinyuranyo mpuzandengo',
    'auditor.standing.jobs_done': 'Imirimo yakozwe',
    'auditor.standing.clock_expiries': 'Igihe cyarenze',
    'auditor.activity.title': 'Ibiheruka kuba',
    'auditor.activity.empty': 'Nta kirakorwa kuri dosiye zawe.',
    'auditor.activity.filed': 'Byatanzwe · {business}',
    'auditor.activity.filed_sub': '{when} · ikinyuranyo cya {variance}%',
    'auditor.activity.visit_sealed': 'Uruzinduko rwafunzwe · {business}',
    'auditor.activity.published': 'Raporo ya {month} yemejwe',
    'auditor.activity.repayment': 'Ubwishyu bwakiriwe',
    'auditor.activity.missed': 'Ubwishyu butatanzwe · {business}',
    'auditor.activity.missed_sub': '{when} · umugabane wawe urahagarara',
    'auditor.activity.deferred': 'Ubwishyu bwimuwe · {business}',
    'auditor.activity.payout': "Kwishyurwa umugabane w'inyungu",
    'auditor.sector.agriculture': 'Ubuhinzi',
    'auditor.sector.logistics': 'Ubwikorezi',
    'auditor.sector.manufacturing': 'Inganda',
    'auditor.sector.retail': 'Ubucuruzi buciriritse',
    'auditor.sector.energy': 'Ingufu',
    'auditor.sector.technology': 'Ikoranabuhanga',
    'auditor.sector.services': 'Serivisi',
    'auditor.jobs.head_title': 'Imirimo',
    'auditor.jobs.title': "Imirimo y'igenzura",
    'auditor.jobs.lead':
        'Igenzura ryo ku butaka riri mu turere wemera. Uwemeye mbere afata dosiye. Buri genzura ryihuse rigomba gukorwa mu masaha {hours} nyuma yo koherezwa.',
    'auditor.jobs.assigned': 'Birakorwa',
    'auditor.jobs.sector_unavailable': 'Urwego ntirubonetse',
    'auditor.jobs.kind_monthly': 'Isura rya buri kwezi',
    'auditor.jobs.kind_flash': 'Igenzura ryihuse',
    'auditor.jobs.kind_statement_review': 'Isuzuma ry’inyandiko',
    'auditor.jobs.statement_review_sub':
        'Gereranya inyandiko z’ubucuruzi n’ibitabo byabwo. Nta gusura aho bukorera.',
    'auditor.jobs.show_more': 'Erekana ibindi',
    'auditor.jobs.conflicts_link': 'Inyungu wagaragaje →',
    'auditor.jobs.page_empty':
        'Nta kigaragara kuri uru rupapuro. Imirimo ya mbere ishobora gukurikiraho.',
    'auditor.jobs.assigned_empty': 'Nta murimo wemeye uri ku isaha ubu.',
    'auditor.jobs.assigned_page_empty':
        'Nta murimo ushinzwe kuri uru rupapuro.',
    'auditor.jobs.requested': 'Ayasabwe',
    'auditor.jobs.dscr': 'DSCR',
    'auditor.jobs.term': 'Igihe',
    'auditor.jobs.term_months': 'amezi {months}',
    'auditor.jobs.view_file': 'Reba ubusabe bwose →',
    'auditor.jobs.decline': 'Anga',
    'auditor.jobs.declare_conflict': 'Tangaza inyungu bwite',
    'auditor.jobs.empty':
        'Nta murimo ufunguye mu turere twawe. Tuzakumenyesha ako kanya ubucuruzi bwo muri kimwe muri two bukeneye igenzura ryo ku butaka.',
    'auditor.monthly.title': 'Raporo za buri kwezi',
    'auditor.monthly.lead':
        "Buri kwezi ufungura dosiye y'igenzura y'ubucuruzi ukurikirana. Genzura aho bakorera kandi ufunge mbere y'itariki 7 — ubucuruzi buhabwa amasaha 24 yo kujurira.",
    'auditor.monthly.to_open': 'Amagenzura yo gufungura',
    'auditor.monthly.waiting': '{count} bitegereje',
    'auditor.monthly.not_opened': "{month} · dosiye y'igenzura ntirafungurwa",
    'auditor.monthly.not_opened_undated': "Dosiye y'igenzura ntirafungurwa",
    'auditor.desk_review.eyebrow': 'Isuzuma ry’impapuro · {month}',
    'auditor.desk_review.eyebrow_undated': 'Isuzuma ry’impapuro',
    'auditor.desk_review.status.disputed': 'Riri gusuzumwa',
    'auditor.desk_review.status.escalated': 'Ryoherejwe hejuru',
    'auditor.desk_review.note':
        "Ntibishobora guhindurwa kugeza ubuyobozi bwa Rozine bukemuye ikibazo. Kuvugana mu buryo butaziguye n'uyu mucuruzi byahagaritswe.",
    'auditor.desk_review.proofs': 'Ibimenyetso byatanzwe',
    'auditor.desk_review.proofs_value': {
        one: 'Ikimenyetso {count}',
        other: 'Ibimenyetso {count}',
    },
    'auditor.desk_review.variance': 'Ikinyuranyo cyawe kiremereye',
    'auditor.desk_review.view': 'Reba raporo →',
    'auditor.monthly.open': 'Fungura igenzura',
    'auditor.monthly.show_all': 'Erekana amadirishya {count} yose afunguye',
    'auditor.monthly.show_fewer': 'Erekana bike · {shown} kuri {count}',
    'auditor.monthly.due_line': '{note} · Bigomba {date}',
    'auditor.monthly.status.in_progress': 'Birakorwa',
    'auditor.monthly.status.overdue': 'Byarenze igihe',
    'auditor.monthly.status.changes_requested': 'Byasubijwe',
    'auditor.monthly.status.awaiting_cosign': 'Mu gihe cyo kujurira',
    'auditor.monthly.inflow': 'Ayinjiye',
    'auditor.monthly.outflow': 'Ayasohotse',
    'auditor.monthly.cover': 'Ubwishingizi',
    'auditor.monthly.review': 'Suzuma wemeze ku kibanza →',
    'auditor.monthly.empty':
        'Nta raporo ya buri kwezi itegereje igenzura ryawe ubu.',
    'auditor.sheet.close': 'Funga',
    'auditor.sheet.cancel': 'Reka',
    'auditor.decline.title': 'Anga {business}',
    'auditor.decline.lead':
        "Umurimo usubizwa mu kugabanywa. Hitamo impamvu; izandikwa hamwe n'uko wanze.",
    'auditor.decline.placeholder': 'Ikikubuza gufata uyu murimo',
    'auditor.decline.submit': 'Anga umurimo',
    'auditor.conflict.sheet_title': 'Tangaza inyungu ufite muri {business}',
    'auditor.conflict.body':
        "Niba hari inyungu ufite mu kigo ushinzwe kugenzura, bivuge. Itangazo ryandikwa, kandi inyungu ibuza akazi ihita ihagarika akazi kawe kuri dosiye mu gihe Ishami ry'Igenzura ritegura kuyiha undi. Ntuzigera usabwa kugenzura dosiye wazanye — Rozine irabibuza burundu.",
    'auditor.conflict.kind_label': 'Ni iyihe nyungu',
    'auditor.conflict.kind.financial_interest': "Inyungu y'amafaranga",
    'auditor.conflict.kind.role_tie':
        'Nyirayo, umuyobozi, umukozi cyangwa umujyanama',
    'auditor.conflict.kind.family_or_business':
        "Isano ry'umuryango cyangwa ubucuruzi",
    'auditor.conflict.kind.other': 'Ibindi',
    'auditor.conflict.note_label':
        'Ibisobanuro bishingiye ku byabaye (ni ngombwa)',
    'auditor.conflict.note_placeholder': 'Iyo nyungu ni iyihe kandi kuva ryari',
    'auditor.conflict.submit': 'Tangaza inyungu',
    'auditor.outcome.done': 'Birangiye',
    'auditor.outcome.conflict.title': 'Inyungu yatangajwe',
    'auditor.outcome.conflict.recorded':
        'Itangazo ryawe kuri {business} ryanditswe. Ntirihagarika akazi kawe kuri uyu murimo.',
    'auditor.outcome.declined.title': 'Umurimo wanzwe',
    'auditor.outcome.declined.body':
        '{business} yasubijwe mu kugabanywa kandi impamvu yawe yanditswe.',
    'auditor.outcome.sealed.title': 'Igenzura ryashyizweho kashe riratangwa',
    'auditor.outcome.sealed.flash':
        "Raporo y'aho bakorera ya {business} yafunzwe. {business} ishobora kuyijuririra kugeza {date}; sisitemu ishyira amanota ku bucuruzi ishingiye ku byo wabonye.",
    'auditor.outcome.sealed.monthly':
        "Raporo ya {month} ya {business} — inyandiko zashyizweho n'ibyo wabonye — yafunzwe. {business} ishobora kuyijuririra kugeza {date}.",
    'auditor.outcome.suggested.title': 'Impinduka zasabwe',
    'auditor.outcome.suggested.body':
        "Ikigo cyabonye impamvu yawe n'ibisobanuro, kandi gishobora kongera kohereza inyandiko ngo uyigenzure.",
    'auditor.outcome.rejected.title': 'Inyandiko yanzwe',
    'auditor.outcome.rejected.body':
        "Iyi verisiyo y'inyandiko ntishobora kugenzurwa kandi yafunzwe impamvu yawe yanditswe. Si icyemezo ku nguzanyo, kandi ibimenyetso n'amateka ya raporo birabikwa.",
    'auditor.sheet.back': 'Subira inyuma',
    'auditor.file.head_title': '{business} · dosiye',
    'auditor.file.label': "Dosiye y'ikigo {business}",
    'auditor.file.eyebrow_preview': "Incamake y'ubusabe",
    'auditor.file.eyebrow_file': "Dosiye y'ikigo",
    'auditor.file.continue': 'Komeza igenzura',
    'auditor.file.title': 'Suzuma ubusabe',
    'auditor.file.lead':
        'Ibyo {business} yatanze byose, byagenzuwe hakurikijwe imbibi za Rozine. Igenzura ryawe ku kibanza rikemura ibyo moteri idashobora kwemeza iri kure.',
    'auditor.file.lead_provisional': 'Ubusabe bwa {business} uko buhagaze ubu.',
    'auditor.file.lead_no_prescreen':
        'Nta isuzuma ryikora ry’ibanze ryanditswe.',
    'auditor.file.lead_field_check':
        'Igenzura ryawe ku kibanza ryemeza ibidashobora kugenzurwa uri kure.',
    'auditor.file.reassigned_title': 'Wahawe iyi dosiye',
    'auditor.file.reassigned_body':
        'Igihe cya mbere kiracyakurikizwa — kwimurwa ntibisubiramo isaha. Ibimenyetso byari kuri dosiye bigumaho.',
    'auditor.file.raise': 'Igishoro gisabwa',
    'auditor.file.term_months': 'Amezi {months}',
    'auditor.file.return': 'Inyungu yose',
    'auditor.file.return_value': '{pct}% yose hamwe',
    'auditor.file.use_of_funds': 'Icyo amafaranga azakoreshwa',
    'auditor.file.documents': 'Inyandiko zatanzwe',
    'auditor.file.no_documents':
        'Nta nyandiko zatanzwe ziranditswe kuri iyi dosiye.',
    'auditor.file.doc_status.parsed': '✓ OCR',
    'auditor.file.doc_status.present': '✓ Birahari',
    'auditor.file.prescreen': "Isuzuma ry'ibanze ryikora",
    'auditor.file.no_prescreen':
        "Nta gisubizo cy'isuzuma ry'ibanze ryikora kiratangazwa kuri iyi dosiye.",
    'auditor.file.check.met': 'Byujujwe',
    'auditor.file.check.flag': 'Ikimenyetso',
    'auditor.file.document.pdf': 'Raporo ya konti (PDF)',
    'auditor.file.document.csv': 'Raporo ya konti (CSV)',
    'auditor.file.document.received': 'Yakiriwe {date}',
    'auditor.file.document.received_records': {
        one: 'Yakiriwe {date} · inyandiko {count}',
        other: 'Yakiriwe {date} · inyandiko {count}',
    },
    'auditor.file.title_flash': 'Sura ubucuruzi',
    'auditor.file.no_raise':
        "Ubucuruzi ntiburatanga ubusabe bw'amafaranga. Ushobora gusura ukemeza ubucuruzi, ububiko bwabwo n'ibitabo byabwo.",
    'auditor.file.viewer.open': 'Fungura {name}',
    'auditor.file.viewer.view': 'Reba',
    'auditor.file.viewer.download': 'Kuramo',
    'auditor.file.viewer.close': 'Funga',
    'auditor.file.viewer.loading': 'Inyandiko irafunguka…',
    'auditor.file.viewer.failed':
        'Iyi nyandiko ntiyafungutse. Gerageza Kuramo.',
    'auditor.visit.steps': 'Aho uruzinduko rugeze',
    'auditor.visit.step.accepted': 'Byemewe',
    'auditor.visit.step.checked_in': 'Wageze',
    'auditor.visit.step.fieldwork': 'Igenzura',
    'auditor.visit.step.findings': 'Ibyavuyemo',
    'auditor.visit.step.sealed': 'Byafunzwe',
    'auditor.visit.primary.check_in': 'Iyandikishe ko wageze',
    'auditor.visit.primary.fieldwork': 'Rangiza igenzura',
    'auditor.visit.primary.findings': 'Andika ibyavuyemo',
    'auditor.visit.primary.seal': 'Funga uruzinduko',
    'auditor.visit.primary.no_access': 'Menyesha ko utinjiye',
    'auditor.visit.locating': 'Turimo gushaka aho uri…',
    'auditor.visit.primary.working': 'Birakorwa…',
    'auditor.visit.no_access.open': 'Ntiwashoboye kwinjira mu bucuruzi?',
    'auditor.visit.no_access.cancel': 'Hagarika, nashoboye kwinjira',
    'auditor.visit.no_access.title': 'Ntiwashoboye kwinjira mu bucuruzi',
    'auditor.visit.no_access.lead':
        "Vuga ibyabaye. Aho uri ako kanya harandikwa. Uruzinduko rufungwa nk'ikimenyetso cy'akaga: itsinda rya Rozine n'abashoramari b'ubucuruzi baramenyeshwa.",
    'auditor.visit.no_access.closed': 'Aho bakorera hari hafunze',
    'auditor.visit.no_access.refused': 'Banyangiye kwinjira',
    'auditor.visit.no_access.not_found': 'Ubucuruzi ntibuba kuri iyi aderesi',
    'auditor.visit.no_access.note': 'Ibyabaye (birakenewe)',
    'auditor.sites.title': 'Aho ubucuruzi buherereye ku ikarita',
    'auditor.sites.desk_note':
        'Iri ni isuzuma ry’inyandiko. Shyira ahantu ku ikarita gusa niba ugiyeyo: bikoresha aho telefone iri.',
    'auditor.sites.intro':
        'Shyira ikimenyetso kuri buri hantu uhari. Gikoresha GPS ya telefoni iyi ako kanya kandi nticyimurwa nyuma; abashoramari babona gusa ibyo ubucuruzi buhisemo.',
    'auditor.sites.none':
        'Nta hantu harashyirwaho ikimenyetso. Hashyireho muri uru ruzinduko.',
    'auditor.sites.accuracy': 'GPS kugeza kuri m {metres}',
    'auditor.sites.sells_direct.yes':
        'Igurisha abantu hano mu buryo butaziguye',
    'auditor.sites.sells_direct.no':
        'Ntigurisha abantu hano mu buryo butaziguye',
    'auditor.sites.move': 'Aho hantu harimutse: shyira ikimenyetso ahashya',
    'auditor.sites.close': 'Aho hantu harafunze',
    'auditor.sites.pin_first': 'Shyira ikimenyetso aha hantu',
    'auditor.sites.pin_another': 'Shyira ikimenyetso ahandi hantu',
    'auditor.sites.form.new': 'Shyira ikimenyetso aho uhagaze',
    'auditor.sites.form.moved':
        '{site} harimutse. Shyira ikimenyetso ahashya uhagaze.',
    'auditor.sites.form.label': 'Izina ry’aho hantu',
    'auditor.sites.form.street': 'Aderesi y’umuhanda',
    'auditor.sites.form.district': 'Akarere',
    'auditor.sites.form.choose': 'Hitamo akarere',
    'auditor.sites.form.sells_direct':
        'Ubucuruzi bugurisha abantu hano mu buryo butaziguye?',
    'auditor.sites.form.yes': 'Yego',
    'auditor.sites.form.no': 'Oya',
    'auditor.sites.form.sells_direct_hint':
        'Yego ku maduka, resitora, salo, amavuriro na farumasi. Oya ku bigurisha cyane cyane ibindi bigo cyangwa kuri interineti gusa. Ahavuzwe Yego honyine ni ho hashobora gutanga inyungu y’umushoramari.',
    'auditor.sites.form.locating': 'Turimo gusoma aho uri…',
    'auditor.sites.form.submit': 'Shyira ikimenyetso aho ndi',
    'auditor.sites.form.cancel': 'Hagarika',
    'auditor.sites.form.privacy':
        'Ikimenyetso gikoreshwa gusa mu kwerekana aho hantu nyirizina, kugenzura iscan y’inyungu kuri kaisse no ku butumwa bwo hafi.',
    'auditor.sites.refused':
        'Ntitwashoboye kubika ikimenyetso. Ongera ufungure urupapuro wongere ugerageze.',
    'auditor.sites.position.unsupported':
        'Iyi mushakisha ntishobora gusoma aho uri. Fungura akazi muri mushakisha ya telefoni yawe.',
    'auditor.sites.position.denied':
        'Aho uri harabujijwe. Emerera Rozine kubona aho uri mu igenamiterere rya telefoni, wongere ugerageze.',
    'auditor.sites.position.unavailable':
        'Aho uri ntihashoboye gusomwa. Sohoka hanze, utegereze gato wongere ugerageze.',
    'business.map.title': 'Ubucuruzi bwawe ku ikarita y’abashoramari',
    'business.map.intro':
        'Umugenzuzi wawe ashyira ikimenyetso kuri buri hantu hawe mu ruzinduko. Uhitamo ibyo abashoramari babona, kandi ushobora kubihindura igihe icyo ari cyo cyose.',
    'business.map.no_sites':
        'Nta hantu harashyirwaho ikimenyetso. Umugenzuzi wawe azagishyiraho mu ruzinduko rutaha.',
    'business.map.question': 'Ibyo abashoramari babona ku ikarita',
    'business.map.choice.exact': 'Aho hantu nyirizina',
    'business.map.choice.exact.hint':
        "Ikimenyetso kuri buri hantu. Abafite inyandiko zawe z'umwenda babona inzira n’ubutumwa iyo bari hafi.",
    'business.map.choice.district': 'Akarere gusa',
    'business.map.choice.district.hint':
        'Uruziga ku karere kawe n’izina ryawe. Aho uri ntihigera herekanwa.',
    'business.map.choice.hidden': 'Bihishe',
    'business.map.choice.hidden.hint':
        'Ubucuruzi bwawe ntibugaragara ku ikarita.',
    'business.map.save': 'Bika igenamiterere ry’ikarita',
    'business.map.saving': 'Turimo kubika…',
    'business.map.saved': 'Igenamiterere ry’ikarita ryabitswe.',
    'business.map.privacy':
        'Icyo uhitamo cyose, Rozine ibika aho hantu hemejwe kugira ngo igenzure inyungu kuri kaisse. Ntihigera herekanwa keretse uhisemo Aho hantu nyirizina.',
    'business.publish.map_required':
        'Hitamo ibyo abashoramari babona ku ikarita hejuru mbere yo gutangaza ubusabe bwawe bwa mbere.',
    'auditor.visit.site.title': 'Aho ujya',
    'auditor.visit.site.map': 'Fungura ku ikarita',
    'auditor.visit.site.call': 'Hamagara {phone}',
    'auditor.visit.site.partial':
        'Kuri iki kigo hazwi akarere gusa. Mbere yo kugenda, baza ikigo aderesi nyayo, cyangwa wandikire Rozine kuri',
    'auditor.visit.site.unannounced':
        'Igenzura ritunguranye ntirimenyeshwa mbere. Hamagara gusa niba utabonye aho bakorera.',
    'auditor.visit.photos.title': 'Amafoto',
    'auditor.visit.photos.lead':
        "Zifate ukoresheje kamera ya porogaramu uri ku bucuruzi. Buri foto yandikwa hamwe n'aho uri ako kanya. Gushyiraho amafoto yo muri telefoni birabujijwe.",
    'auditor.visit.photos.required': '(birakenewe)',
    'auditor.visit.photos.alt': 'Ifoto ya {label} yafashwe saa {time}',
    'auditor.visit.photo.premises': 'Aho bakorera',
    'auditor.visit.photo.stock': 'Ububiko',
    'auditor.visit.photo.records': 'Ibitabo',
    'auditor.visit.photo.other': 'Ibindi',
    'auditor.visit.camera.title': 'Ifoto: {label}',
    'auditor.visit.camera.close': 'Funga',
    'auditor.visit.camera.rule':
        "Amafoto afashwe ako kanya n'iyi kamera ni yo yemewe gusa.",
    'auditor.visit.camera.take': 'Fata ifoto',
    'auditor.visit.camera.saving': 'Birabikwa…',
    'auditor.visit.camera.starting': 'Kamera iratangira…',
    'auditor.visit.camera.denied':
        'Kamera yafunzwe. Yemerera Rozine gukoresha kamera mu igenamiterere rya mushakisha, hanyuma wongere ugerageze.',
    'auditor.visit.camera.unsupported':
        'Iki gikoresho cyangwa mushakisha ntibishobora gufungura kamera. Koresha telefoni ifite mushakisha nshya.',
    'auditor.visit.stock.title': 'Kubara ububiko',
    'auditor.visit.stock.lead':
        'Bara ububiko uri aho ubugenere agaciro mu RWF. Andika agaciro ubucuruzi bwatangaje.',
    'auditor.visit.stock.counted': 'Agaciro wabaze (RWF)',
    'auditor.visit.stock.declared': 'Agaciro katangajwe (RWF)',
    'auditor.visit.stock.no_difference': 'Nta tandukaniro',
    'auditor.visit.stock.difference': 'Itandukaniro: RWF {amount}',
    'auditor.visit.stock.explain': 'Sobanura itandukaniro (birakenewe)',
    'auditor.visit.ledgers.title': 'Ibitabo na raporo za konti',
    'auditor.visit.ledgers.lead':
        "Huza ibitabo n'inyemezabwishyu n'amaraporo ubucuruzi bwatanze (uburyo bwumvikanyweho bwa ISRS 4400).",
    'auditor.visit.ledgers.reconciled': "Bihuye n'amaraporo",
    'auditor.visit.ledgers.exceptions': 'Nabonye ibidahuye',
    'auditor.visit.ledgers.describe': 'Sobanura ibidahuye (birakenewe)',
    'auditor.visit.saved.saving': 'Birabikwa…',
    'auditor.visit.saved.saved': 'Byabitswe',
    'auditor.visit.saved.failed': 'Ntibyabitswe. Reba murandasi yawe.',
    'auditor.visit.findings.title': 'Ibyavuyemo',
    'auditor.visit.findings.lead':
        'Hitamo icyavuye mu ruzinduko rwawe kandi uvuge muri make ibyo wabonye.',
    'auditor.visit.findings.pass_hint':
        "Ubucuruzi, ububiko n'ibitabo bihuye n'ibyatangajwe.",
    'auditor.visit.findings.concern_hint':
        'Ni ukuri, ariko hari itandukaniro abashoramari bagomba kumenya.',
    'auditor.visit.findings.fail_hint':
        "Ntibihuye n'ibyatangajwe. Itsinda rya Rozine n'abashoramari baramenyeshwa.",
    'auditor.visit.findings.summary':
        'Incamake (irakenewe ku mpungenge cyangwa gutsindwa)',
    'auditor.visit.outcome.pass': 'Byatsinze',
    'auditor.visit.outcome.concern': 'Impungenge',
    'auditor.visit.outcome.fail': 'Byatsinzwe',
    'auditor.visit.outcome.no_access': 'Ntiwashoboye kwinjira',
    'auditor.visit.seal.title': 'Funga uruzinduko',
    'auditor.visit.seal.serious':
        "Gutsindwa ni ikimenyetso cy'akaga: itsinda rya Rozine riramenyeshwa kandi abashoramari b'ubu bucuruzi bahabwa ubutumwa.",
    'auditor.visit.seal.confirm':
        'Nasuye aho bakorera ubwanjye kandi ibi byanditswe ni ukuri kandi byuzuye. Nibimara gufungwa ntibishobora guhinduka.',
    'auditor.visit.recap.review_title': 'Genzura byose mbere yo gufunga',
    'auditor.visit.recap.review_lead':
        'Iyi ni raporo yuzuye y’uruzinduko rwawe. Nimara kuyifunga ntishobora guhinduka.',
    'auditor.visit.business_file': 'Dosiye n’amateka by’ikigo',
    'auditor.visit.recap.site': '{label}: {street}, {district}',
    'auditor.visit.recap.title': 'Ibyo wanditse',
    'auditor.visit.recap.stock':
        'Byabaruwe RWF {counted} · byatangajwe RWF {declared}',
    'auditor.visit.sealed.title': 'Uruzinduko rwafunzwe',
    'auditor.visit.sealed.at': 'Rwafunzwe saa {time}',
    'auditor.visit.sealed.done':
        'Itsinda rya Rozine ryabonye raporo yawe. Nta kindi ukeneweho kuri aka kazi.',
    'auditor.visit.sealed.red_flag':
        "Byanditswe nk'ikimenyetso cy'akaga. Itsinda rya Rozine ryamenyeshejwe kandi rishobora kukuvugisha.",
    'auditor.visit.sealed.digest': 'Ikimenyetso {digest}',
    'auditor.visit.checked_in':
        'Wageze saa {time} (aho uri hafi ya m {accuracy})',
    'auditor.visit.location.denied':
        'Aho uri harafunzwe. Yemerera Rozine kumenya aho uri mu igenamiterere rya mushakisha, hanyuma wongere ugerageze.',
    'auditor.visit.location.unsupported':
        'Iki gikoresho ntigishobora kugaragaza aho uri. Koresha telefoni ifunguye aho iri.',
    'auditor.visit.location.unavailable':
        'Aho uri ntihabonetse. Egera idirishya cyangwa usohoke hanyuma wongere ugerageze.',
    'auditor.visit.error.conflict':
        'Uru ruzinduko rwahinduwe ku kindi gikoresho. Ongera ufungure urupapuro urebe ibishya.',
    'auditor.visit.error.generic':
        'Ntibyakunze. Reba murandasi yawe wongere ugerageze.',
    'auditor.visit.next.accepted_title':
        'Igikurikira: jya ku bucuruzi wiyandikishe ko wageze',
    'auditor.visit.next.accepted_body':
        "Sura udatanze integuza mu masaha 24 umaze kwemera. Iyandikishe ugezeyo; aho uri hagomba kuba hafi ya aderesi y'ubucuruzi.",
    'auditor.file.brief.flash.reason':
        "Mbere y'uko ubu bucuruzi bushaka amafaranga, Umugenzuzi abusura atabimenyesheje akemeza ku kibanza ko ari ukuri: aho bakorera, ububiko n'ibitabo. Rozine yamaze kugenzura kure amaraporo yatanzwe. Kurikiza intambwe ziri hepfo; buri imwe ibikwa uko ugenda.",
    'auditor.file.brief.flash.step_1':
        "Iyandikishe ugeze aho ubucuruzi bukorera; aho uri ako kanya handikwa hamwe n'igenzura.",
    'auditor.file.brief.flash.step_2':
        'Fata amafoto asabwa ukoresheje kamera ya porogaramu uri aho ubucuruzi bukorera. Gushyiraho amafoto ari muri telefoni ntibyemewe.',
    'auditor.file.brief.flash.step_3':
        "Bara ububiko ku kibanza wandike agaciro kabwo. Ikinyuranyo cyose n'umubare watangajwe kigomba gusobanurwa mbere yo gufunga.",
    'auditor.file.brief.flash.step_4':
        "Huza ibitabo by'impapuro n'inyemezabwishyu na raporo za konti zagenzuwe, ukurikije uburyo bwemeranyijweho bwa ISRS 4400.",
    'auditor.file.brief.monthly.reason':
        "Buri kwezi igihe inyandiko y'umwenda itararangira, Umugenzuzi agenzura ku kibanza inyandiko z’ubucuruzi. Muri porogaramu ikoreshwa ubu, funga raporo y’ukwezi kwagenzuwe bitarenze impera z’umunsi wa 7 w’ukwezi gukurikira (ku isaha ya Kigali). Ubucuruzi buhabwa amasaha 24 yo kwemeza cyangwa kujuririra.",
    'auditor.file.brief.monthly.step_1':
        "Suzuma raporo za konti z'ukwezi ubucuruzi bwashyizeho.",
    'auditor.file.brief.monthly.step_2':
        "Bara amafaranga n'ibicuruzwa biri mu bubiko ku kibanza. Ikinyuranyo cyose kigomba gusobanurwa mbere yo gufunga.",
    'auditor.file.brief.monthly.step_3':
        'Fata amafoto asabwa ukoresheje kamera ya porogaramu uri aho ubucuruzi bukorera.',
    'auditor.file.brief.monthly.step_4':
        'Funga bitarenze itariki ntarengwa iri kuri raporo: impera z’umunsi wa 7 w’ukwezi gukurikira (ku isaha ya Kigali) muri porogaramu ikoreshwa ubu.',
    'auditor.file.why_review': 'Impamvu isuzuma ry’inyandiko rikenewe',
    'auditor.file.mandate_review': 'Ibyo ugomba kugenzura',
    'auditor.file.brief.statement_review.reason':
        'Mbere y’uko iki kigo gishaka igishoro, Audit Partner agereranya inyandiko za banki na Mobile Money n’imibare ya buri kwezi cyabitse. Ni isuzuma ry’inyandiko gusa, rikorwa hifashishijwe inyandiko ziri muri dosiye. Nta gusura ikibanza, kubara ibicuruzwa cyangwa gufata amafoto.',
    'auditor.file.brief.statement_review.step_1':
        'Fungura buri nyandiko kandi wandike aho wayigenzuriye.',
    'auditor.file.brief.statement_review.step_2':
        'Gereranya imibare ya buri kwezi n’amafaranga yatangiriweho n’ayasojwe kuri buri konti n’inyandiko.',
    'auditor.file.brief.statement_review.step_3':
        'Andika buri deni ubonye, ibyishyuwe buri kwezi n’ingengabihe yaryo iri imbere.',
    'auditor.file.brief.statement_review.step_4':
        'Andika ayo nyirayo akuramo buri gihe n’ibyo wabonye, hanyuma wemeze inyandiko.',
    'auditor.file.why': 'Impamvu igenzura ryo ku kibanza rikenewe',
    'auditor.file.mandate': 'Ibyo ugomba kugenzura ku kibanza',
    'auditor.file.history': 'Amateka ya dosiye',
    'auditor.file.first_visit': 'Uruzinduko rwa mbere',
    'auditor.file.first_visit_body':
        'Nta genzura ryabanje ririho kuri iki kigo.',
    'auditor.file.last_audit': 'Igenzura riheruka {date} · {kind} · {by}',
    'auditor.file.kind.flash': 'Igenzura ryihuse',
    'auditor.file.kind.monthly': 'Raporo ya buri kwezi',
    'auditor.file.flags': 'Ibimenyetso kuri dosiye',
    'auditor.file.no_flags': 'Nta kimenyetso kiri kuri dosiye.',
    'auditor.audit.head_title': '{business} · igenzura',
    'auditor.audit.label': 'Igenzura rya {business}',
    'auditor.audit.eyebrow_flash': 'Igenzura ryihuse ku kibanza',
    'auditor.audit.eyebrow_monthly': 'Raporo ya buri kwezi · igenzura',
    'auditor.audit.steps': "Intambwe z'igenzura",
    'auditor.audit.step.review': 'Isuzuma',
    'auditor.audit.step.check_in': 'Kwiyandikisha',
    'auditor.audit.step.photos': 'Amafoto',
    'auditor.audit.step.ledger': 'Igitabo',
    'auditor.audit.step.seal': 'Kashe',
    'auditor.audit.step.statements': 'Inyandiko za konti',
    'auditor.audit.step.count': 'Kubara',
    'auditor.audit.step.cash_sales': 'Ibyagurishijwe mu ntoki',
    'auditor.audit.step.costs': 'Amafaranga yakoreshejwe',
    'auditor.audit.step.history': 'Amateka',
    'auditor.audit.step.premises': 'Aho ikorera',
    'auditor.audit.step.people': 'Abantu',
    'auditor.audit.step.registration': 'Iyandikwa',
    'auditor.audit.step.trading': 'Itangira ry’ubucuruzi',
    'auditor.audit.step.available': 'Amafaranga ahari',
    'auditor.audit.step.reason': 'Impamvu',
    'auditor.audit.step.drawings': 'Ibyafashwe na ba nyirabwo',
    'auditor.audit.step.loans': 'Indi myenda',
    'auditor.audit.step.differences': 'Itandukaniro',
    'auditor.audit.step.staff': 'Abakozi',
    'auditor.audit.step.expiries': 'Amatariki y’irangira',
    'auditor.audit.step.loan_use': 'Amafaranga y’inguzanyo',
    'auditor.audit.step.changes': 'Impinduka',
    'auditor.audit.continue': 'Komeza',
    'auditor.audit.to_seal': 'Suzuma ushyireho kashe',
    'auditor.audit.start_count': 'Tangira kubara',
    'auditor.audit.to_photos': 'Komeza ku mafoto',
    'auditor.audit.explain_differences': 'Sobanura itandukaniro',
    'auditor.audit.back': 'Inyuma',
    'auditor.audit.back_to_jobs': 'Subira ku mirimo',
    'auditor.audit.offline':
        'Nta murandasi ufite. Nta kibura: ibyo wanditse biguma kuri iyi paji, kandi porogaramu yo gufata ibimenyetso ibibika mu ibanga ikabyohereza wongeye kubona umurandasi.',
    'auditor.audit.variance': 'Ikinyuranyo',
    'auditor.audit.within_tolerance': 'Biri mu rugero rwemewe',
    'auditor.audit.outside_tolerance': 'Ikinyuranyo kirenze urugero',
    'auditor.capture.title':
        'Bifatirwa muri porogaramu ya Rozine yo gufata ibimenyetso',
    'auditor.capture.body':
        "Amafoto no kwiyandikisha ku kibanza bifatwa muri porogaramu yo gufata amakuru, ntibifatirwa ku rubuga. Isaha, aho byafatiwe n'igenzura rya telefoni bya buri kimwe bigaragara uko seriveri ibyanditse.",
    'auditor.capture.open': 'Fungura porogaramu yo gufata ibimenyetso',
    'auditor.capture.status.not_started':
        'Porogaramu ntirafungurwa kuri uyu murimo',
    'auditor.capture.status.capturing':
        'Birafatwa kuri telefoni yawe · {received} kuri {expected} byakiriwe',
    'auditor.capture.status.syncing':
        'Birohererezwa · {received} kuri {expected} byakiriwe',
    'auditor.capture.status.complete': 'Ibintu {expected} byose byakiriwe',
    'auditor.capture.attention.no_signal':
        'Nta murandasi — porogaramu ibika byose mu ibanga ikabyohereza wongeye kubona umurandasi',
    'auditor.capture.attention.storage_full':
        'Ububiko bwa telefoni bwuzuye — shaka umwanya ngo porogaramu ikomeze gufata',
    'auditor.capture.attention.upload_failed':
        'Kohereza byanze — fungura porogaramu wongere ugerageze',
    'auditor.capture.last_sync': 'Iheruka koherezwa {when}',
    'auditor.checkin.title': 'Iyandikishe ku kibanza',
    'auditor.checkin.lead':
        "Emeza ko uri ku kigo koko. Aho uri handikwa hamwe n'igenzura.",
    'auditor.checkin.waiting': 'Dutegereje ko wiyandikisha',
    'auditor.checkin.position': '{position} · ±{accuracy} m',
    'auditor.checkin.done': 'Wiyandikishije ku kibanza · {time}',
    'auditor.checkin.open': 'Iyandikishe ukoresheje porogaramu',
    'auditor.checkin.review_title': 'Uku kwiyandikisha kuzasuzumwa',
    'auditor.checkin.review_body':
        "Aho uri ntihagaragaye neza bihagije ngo hemezwe. Komeza; ibikorwa by'igenzura bizabisuzuma.",
    'auditor.photos.title': "Amafoto y'ikibanza afite aho yafatiwe",
    'auditor.photos.lead':
        'Bifatwa ako kanya muri porogaramu — gukura amafoto mu bubiko byahagaritswe kugira ngo hatabaho uburiganya. {captured} kuri {required} bikenewe byafashwe.',
    'auditor.photos.extras': {
        one: 'Hiyongereyeho ifoto {count} y’inyongera.',
        other: 'Hiyongereyeho amafoto {count} y’inyongera.',
    },
    'auditor.photos.grid': "Amafoto y'ikibanza",
    'auditor.photos.pending': 'Ntirafatwa',
    'auditor.photos.captured': 'Yafashwe',
    'auditor.photos.untitled': 'Nta mutwe',
    'auditor.photos.add': 'Ongeraho ifoto',
    'auditor.photos.titles': "Ha imitwe amafoto y'inyongera",
    'auditor.photos.extra': 'Inyongera {n}',
    'auditor.photos.left': '{count} bisigaye',
    'auditor.photos.placeholder':
        'Icyo yerekana — urugero: icyumba gikonje cya 2 cyuzuye',
    'auditor.ledger.title': "Ububiko n'ibitabo by'ibaruramari",
    'auditor.ledger.lead':
        "Andika agaciro k'ububiko wabaze. Tukagereranya n'icyatangajwe — ikinyuranyo kirenze {tolerance} kigaragazwa.",
    'auditor.ledger.reported': 'Ububiko bwatangajwe',
    'auditor.ledger.observed':
        "Byabonetse ku kibanza · agaciro k'ububiko (RWF)",
    'auditor.ledger.observed_placeholder': 'urugero: 42,000,000',
    'auditor.ledger.attachments': "Inyandiko z'ibitabo by'ibaruramari",
    'auditor.ledger.none': 'Nta nyandiko yometseho',
    'auditor.ledger.accepted': '{parsed} kuri {count} byemewe',
    'auditor.ledger.rules':
        "Ohereza igitabo cy'umwimerere nka PDF cyangwa CSV (kugeza kuri MB 10). Igitabo cyaskaninwe gishobora kuba PDF; scan idafite inyandiko ishyirwa ku ruhande ngo isuzumwe n'umuntu.",
    'auditor.ledger.doc.scanning': 'Biragenzurwa … {detail}',
    'auditor.ledger.doc.scanning_hint':
        'Gusoma igitabo cy’ibaruramari bifata nk’umunota umwe. Iyi paji yivugurura ubwayo.',
    'auditor.ledger.doc.parsed': 'Byemewe · {detail}',
    'auditor.ledger.doc.failed': 'Byanzwe · {detail}',
    'auditor.ledger.reading': 'Inyandiko irasomwa',
    'auditor.ledger.rescan': 'Ongera usikane iyi nyandiko',
    'auditor.ledger.file_input': "Dosiye y'igitabo",
    'auditor.ledger.attach': 'Ometseho igitabo (PDF cyangwa CSV)',
    'auditor.ledger.attach_another': 'Ongeraho ikindi gitabo',
    'auditor.ledger.reconciles':
        "Ibitabo byo ku mpapuro n'inyemezabwishyu bihura n'inyandiko za konti z'ikoranabuhanga.",
    'auditor.ledger.reconciles_blocked':
        'Banza wometseho nibura igitabo kimwe cyemewe.',
    'auditor.statements.title': 'Soma ukwezi',
    'auditor.statements.lead':
        'Ibyo inyandiko za banki, MoMo na POS ziri kuri dosiye zerekana kuri iki gihe. Nta cyo kuzuza hano.',
    'auditor.statements.unavailable':
        "Inyandiko z'iki gihe ntiziraboneka kuri dosiye",
    'auditor.statements.parsed': 'Byavanywe mu nyandiko za banki na MoMo',
    'auditor.statements.inflow': 'Ayinjiye yose',
    'auditor.statements.outflow': 'Ayasohotse yose',
    'auditor.statements.net': 'Amafaranga asigaye',
    'auditor.statements.cover': 'Ubushobozi bwo kwishyura',
    'auditor.statements.view': 'Reba',
    'auditor.count.title': "Kubara n'amafaranga",
    'auditor.count.lead':
        "Kanda ku bimenyetso wabonye koko, hanyuma wandike ibyo wabonye. Tugereranya buri mubare n'inyandiko ziri kuri dosiye — nta mubare hano uturuka ku kigo.",
    'auditor.count.financial': "Ibimenyetso by'imari",
    'auditor.count.vault': "Ububiko bw'ibimenyetso",
    'auditor.count.cash': 'Byabonetse ku kibanza · amafaranga (RWF)',
    'auditor.count.cash_hint':
        'Inyandiko zerekana {amount} · urugero {tolerance}',
    'auditor.count.cash_no_statement':
        'Nta mafaranga ari ku nyandiko za konti kuri iki gihe.',
    'auditor.count.period': "Igihe cy'inyandiko",
    'auditor.count.account': 'Konti / nomero ya MoMo',
    'auditor.count.inventory': "Ibimenyetso by'ububiko",
    'auditor.count.stock': 'Byabonetse ku kibanza · ububiko (ibice)',
    'auditor.count.units': 'ibice',
    'auditor.count.stock_hint': 'Ububiko bwatangajwe: ibice {units}',
    'auditor.count.stock_no_baseline': 'Nta bubiko bwatangajwe kuri iki gihe.',
    'auditor.count.stock_tolerance': 'Urugero rw’ububiko: ibice {units}',
    'auditor.count.operational': 'Uko ikigo gikora',
    'auditor.count.status.active': 'Kirakora',
    'auditor.count.status.suspended': 'Cyahagaze',
    'auditor.count.status.restricted': 'Gifite imbogamizi',
    'auditor.seal.title': 'Emeza ushyireho kashe',
    'auditor.seal.lead':
        'Ibyo wabonye byitirirwa uruhushya rwawe rwa ICPAR kandi bigezwa ku bashoramari iyo amasaha 24 ikigo gifite yo kujuririra arangiye.',
    'auditor.seal.note': "Inyandiko y'isuzuma",
    'auditor.seal.note_optional': 'Si ngombwa',
    'auditor.seal.note_required': 'Ni ngombwa',
    'auditor.seal.note_done': 'Ni ngombwa · byakozwe',
    'auditor.seal.note_placeholder': "Vuga ibyo wabonye n'impamvu",
    'auditor.seal.note_count': '{count} / {max}',
    'auditor.seal.preview': 'Reba ibyo wabonye',
    'auditor.seal.suggest': 'Saba impinduka',
    'auditor.seal.suggest_lead':
        'Inyandiko ya {business} isubizwa ikigo ngo ikosorwe yongere yoherezwe. Hitamo impamvu kandi uvuge ibyabaye.',
    'auditor.seal.suggest_placeholder':
        'urugero: urupapuro rwo kubara rwa Nzeri ntirusinye',
    'auditor.seal.suggest_submit': 'Saba impinduka',
    'auditor.seal.reject': 'Anga inyandiko',
    'auditor.seal.reject_lead':
        "Iyi verisiyo y'inyandiko ya {business} ntishobora kugenzurwa. Hitamo impamvu kandi uvuge ibyabaye — bireba inyandiko, si inguzanyo y'ikigo, kandi ibimenyetso n'amateka yayo birabikwa.",
    'auditor.seal.reject_placeholder':
        "Ibyo wagenzuye n'ibitashoboye kugenzurwa",
    'auditor.seal.reject_submit': 'Anga inyandiko',
    'auditor.seal.findings_eyebrow': 'Ibyabonetse · {version}',
    'auditor.seal.digest': 'Ikimenyetso gitegereje',
    'auditor.seal.digest_note':
        "Birangira iyo kashe yawe ya ICPAR ishyizweho. PDF isinywe ikorwa na Rozine igezwa ku bashoramari nyuma y'uko ikigo cyemeje.",
    'auditor.seal.apply': 'Ongera wiyemeze kugira ngo ushyireho kashe',
    'auditor.seal.submit': "Shyiraho kashe y'uruhushya rwa ICPAR",
    'auditor.sealed.title': 'Byashyizweho kashe biratangwa',
    'auditor.sealed.body':
        'Raporo yafunzwe kandi ntishobora guhindurwa. {party} ishobora kuyijuririra kugeza {date}; nyuma yaho itangazwa ku bafite imigabane.',
    'auditor.sealed.timeline': 'Aho gutanga bigeze',
    'auditor.sealed.stage.sealed': 'Washyizeho kashe',
    'auditor.sealed.stage.cosigned': "Isinya ry'ikigo",
    'auditor.sealed.stage.published': 'Byagejejwe ku bashoramari',
    'auditor.sealed.cosign.pending': 'Birategerejwe',
    'auditor.sealed.cosign.signed': 'Byasinywe',
    'auditor.sealed.cosign.declined': 'Byajuririwe',
    'auditor.sealed.cosign.overdue': 'Byarenze igihe',
    'auditor.sealed.seal': 'Ikimenyetso cya kashe',
    'auditor.sealed.licence':
        "Byashyizweho kashe n'uruhushya {licence}. Iy'umwimerere igumaho; ikosora ryose riba umugereka uhuzwa nayo.",
    'auditor.sealed.amend': 'Tangira umugereka uhujwe',
    'auditor.portfolio.head_title': 'Ibyo ushinzwe',
    'auditor.portfolio.title': 'Ibyo ushinzwe',
    'auditor.portfolio.lead':
        "Winjiza mu buryo bubiri: kugenzura no gukurikirana dosiye usuzuma, n'ikomisiyo ku mishinga uzana.",
    'auditor.portfolio.cpa_card': 'Ikarita yawe ya CPA',
    'auditor.portfolio.cpa_card_sub': 'Igihamya ko uri uwacu',
    'auditor.portfolio.sourced.title': 'Imishinga wazanye',
    'auditor.portfolio.sourced.tag': 'Kuzana',
    'auditor.portfolio.sourced.empty':
        "Imishinga uzana iguhesha ikomisiyo ivuye mu kwishyura. Undi CPA ni we uyigenzura, bityo ikomisiyo yawe ntiterwa n'amanota wari gutanga.",
    'auditor.portfolio.earnings.title': 'Ibyo winjije mu igenzura · uku kwezi',
    'auditor.portfolio.earnings.managed': 'Imishinga ucunga',
    'auditor.portfolio.earnings.next_payout': 'Ubwishyu bukurikira',
    'auditor.portfolio.yield.title': 'Umugabane ku nyungu',
    'auditor.portfolio.yield.empty':
        "Ubwishyu bw'umugabane ku nyungu bugaragara hano bumaze kwishyurwa.",
    'auditor.portfolio.managed.title': 'Imishinga ucunga',
    'auditor.portfolio.managed.groups': "Amatsinda y'amasezerano ucunga",
    'auditor.portfolio.managed.group.active': 'Ishoramari rikora',
    'auditor.portfolio.managed.group.raising': 'Ikusanya',
    'auditor.portfolio.managed.filter': 'Uko ikusanya rihagaze',
    'auditor.portfolio.managed.chip.all': 'Byose',
    'auditor.portfolio.managed.chip.live': 'Birakomeje',
    'auditor.portfolio.managed.chip.failed': 'Byanze',
    'auditor.portfolio.managed.raising_empty':
        "Nta ikusanya ry'ubucuruzi wagenzuye riri muri iki gice.",
    'auditor.portfolio.managed.raised': 'Ayakusanyijwe',
    'auditor.portfolio.managed.target': 'Intego',
    'auditor.portfolio.managed.investors': 'Abashoramari',
    'auditor.portfolio.managed.count': '{count} zose',
    'auditor.portfolio.managed.sub': '{district} · yishyuwe {date}',
    'auditor.portfolio.managed.funded': 'Byatewe inkunga',
    'auditor.portfolio.managed.raise': 'Amafaranga yashakwaga',
    'auditor.portfolio.managed.fee': "Amafaranga y'urubuga",
    'auditor.portfolio.managed.share': '40% yawe',
    'auditor.portfolio.managed.empty':
        "Nta mishinga uracunga. Tsinda Igenzura ryihuse kugira ngo ube ushinzwe konti y'ubucuruzi.",
    'auditor.calendar.title': "Ingengabihe y'igenzura",
    'auditor.calendar.lead':
        "Igenzura ryose rya buri kwezi ugomba gukora, n'igihe.",
    'auditor.calendar.previous': 'Ukwezi gushize',
    'auditor.calendar.next': 'Ukwezi gutaha',
    'auditor.calendar.legend.soon': 'Mu minsi 5',
    'auditor.calendar.legend.scheduled': 'Biteganyijwe',
    'auditor.calendar.legend.passed': 'Byarenze',
    'auditor.calendar.day_due_one': 'Igenzura 1 rigomba gutangwa',
    'auditor.calendar.day_due_other': 'Igenzura {count} rigomba gutangwa',
    'auditor.calendar.close': 'Funga',
    'auditor.calendar.soon_one': 'Igenzura 1 rigomba gutangwa mu minsi 5',
    'auditor.calendar.soon_other':
        'Igenzura {count} rigomba gutangwa mu minsi 5',
    'auditor.calendar.soon_body_one':
        "Ritange mbere y'igihe ntarengwa: {business}, ku wa {date}.",
    'auditor.calendar.soon_body_other':
        "Tanga buri rimwe mbere y'igihe cyaryo. Irya mbere ni {business}, ku wa {date}.",
    'auditor.calendar.clear': 'Nta kigomba gutangwa mu minsi itanu iri imbere',
    'auditor.calendar.clear_next':
        'Nta kibazo. Igitangwa gikurikira ni {business} ku wa {date}.',
    'auditor.calendar.clear_none':
        'Nta kibazo. Igitangwa gikurikira ntikiragenwa.',
    'auditor.calendar.due_in': 'Bigomba gutangwa muri {month}',
    'auditor.calendar.count_one': 'Umushinga 1',
    'auditor.calendar.count_other': 'Imishinga {count}',
    'auditor.calendar.empty': 'Nta kigomba gutangwa uku kwezi.',
    'auditor.calendar.partial': 'Imwe mu mirimo wahawe ntigaragara hano',
    'auditor.calendar.partial_body':
        'Iyi kalendari yerekana imirimo uheruka guhabwa gusa. Fungura Imirimo urebe igenzura ryose ugomba gutanga.',
    'auditor.calendar.partial_empty':
        'Nta kigomba gutangwa uku kwezi mu mirimo uheruka guhabwa.',
    'auditor.calendar.reports_partial':
        'Hano hagaragara raporo uheruka gutanga gusa, bityo ukwezi gushobora kubura zimwe.',
    'auditor.calendar.open_jobs': 'Fungura Imirimo',
    'auditor.calendar.share': 'Umugabane wawe',
    'auditor.calendar.on_time_by': 'Bitarenze',
    'auditor.calendar.due_today': 'Uyu munsi',
    'auditor.calendar.in_days_one': 'Mu munsi 1',
    'auditor.calendar.in_days_other': 'Mu minsi {count}',
    'auditor.calendar.overdue_one': 'Byarenzeho umunsi 1',
    'auditor.calendar.overdue_other': 'Byarenzeho iminsi {count}',
    'auditor.calendar.monthly': 'Igenzura rya buri kwezi',
    'auditor.calendar.filed_on': '{title} · yatanzwe ku wa {date}',
    'auditor.conflict.title': 'Tangaza inyungu',
    'auditor.conflict.none_assigned': 'Nta dosiye ushinzwe kugenzura ubu.',
    'auditor.conflict.options_one': 'Tangaza kuri dosiye 1 ushinzwe',
    'auditor.conflict.options_other':
        'Tangaza kuri imwe muri dosiye {count} ushinzwe',
    'auditor.conflict.on_record': 'Byanditswe',
    'auditor.conflict.business_on_record': 'Ubucuruzi bwanditswe',
    'auditor.conflict.assignment_ref': 'Nomero {reference}',
    'auditor.conflicts.head_title': 'Inyungu wagaragaje',
    'auditor.conflicts.title': 'Inyungu wagaragaje',
    'auditor.conflicts.lead':
        'Inyungu zose wagaragaje, uko zanditswe. Buri imwe yahagaritse akazi kawe kuri uwo murimo, kandi hasigaye gusa inyemezo yawe.',
    'auditor.conflicts.empty': 'Nta nyungu wagaragaje.',
    'auditor.conflicts.page_empty':
        'Nta kigaragara kuri uru rupapuro. Izo wagaragaje mbere zishobora gukurikiraho.',
    'auditor.reports.status.awaiting_cosign': 'Mu gihe cyo kujurira',
    'auditor.reports.status.published': 'Yatangajwe',
    'auditor.reports.status.late': 'Yatinze',
    'auditor.reports.status.rejected': 'Yanzwe',
    'auditor.reports.flash': 'Igenzura ryihuse',
    'auditor.reports.monthly': 'Raporo ya {month}',
    'auditor.reports.late_by': '{title} · yatanzwe itinze iminsi {days}',
    'auditor.reports.locked': 'Gufungura raporo byahagaritswe by’agateganyo.',
    'auditor.reports.review_terms': 'Soma amasezerano agenga akazi.',
    'auditor.reports.district': 'Akarere',
    'auditor.reports.amend': 'Tangira umugereka uhujwe →',
    'auditor.profile.head_title': 'Umwirondoro',
    'auditor.profile.title': 'Umwirondoro',
    'auditor.profile.menu': "Ibice by'umwirondoro",
    'auditor.profile.section.accreditation': "Uruhushya rw'umwuga",
    'auditor.profile.section.availability': "Igihe uboneka n'aho ukorera",
    'auditor.profile.section.earnings': 'Ibyo winjiza',
    'auditor.profile.section.contact': "Umwirondoro n'aho ubarizwa",
    'auditor.profile.section.payout': 'Konti ya banki yo kwishyurirwaho',
    'auditor.profile.section.telemetry': "Igenzura ry'umugenzuzi",
    'auditor.profile.section.security': "Umutekano n'ibikoresho",
    'auditor.profile.section.learn': "Ishuri ry'abagenzuzi",
    'auditor.profile.section.legal': "Amategeko n'amabwiriza",
    'auditor.profile.section.independence': 'Ubwigenge',
    'auditor.independence.section': 'Ubwigenge',
    'auditor.independence.section_sub':
        'Imenyekanisha ry’ubwigenge bwawe kuri buri kigo wagenzuye. Rivugurure igihe icyo ari cyo cyose; buri verisiyo irabikwa.',
    'auditor.independence.empty':
        'Umenyekanisha ubwigenge bwawe igihe wemeye akazi kawe ka mbere ku kigo. Imenyekanisha ryawe rigaragara hano.',
    'auditor.independence.title': 'Ubwigenge ku kigo {business}',
    'auditor.independence.lead':
        'Mbere y’akazi kawe ka mbere ku kigo, tubwire isano iyo ari yo yose ufitanye na cyo. Bifata umunota umwe kandi bikwirwa mu gihe cya Flash.',
    'auditor.independence.confirm_title_lead':
        'Wamaze kumenyekanisha ubwigenge bwawe hano.',
    'auditor.independence.confirm_lead':
        'Imenyekanisha ryawe ryo ku wa {date} rivuga ko nta sano ufitanye n’iki kigo.',
    'auditor.independence.unchanged': 'Nta cyahindutse kuva icyo gihe',
    'auditor.independence.something_changed': 'Hari icyahindutse',
    'auditor.independence.accept': 'Emera akazi',
    'auditor.independence.changed':
        'Iki kigo cyahinduye abayobozi cyangwa ba nyiracyo kuva wamenyekanisha, ongera umenyekanishe.',
    'auditor.independence.conflict_note':
        '“Yego” bivuze ko udashobora kugenzura iki kigo. Menyekanisha inyungu ivuguruzanya maze akazi gahabwe undi mugenzuzi. Imenyekanisha ryawe ribikwa mu nyandiko zawe.',
    'auditor.independence.note': 'Icyo wakongeraho (si ngombwa)',
    'auditor.independence.note_placeholder':
        'urugero: Nagenzuye umwe mu babagemurira muri 2025.',
    'auditor.independence.cancel': 'Hagarika',
    'auditor.independence.declare_conflict':
        'Menyekanisha inyungu ivuguruzanya',
    'auditor.independence.question.financial_interest':
        'Wowe cyangwa umuryango wawe mufite inyungu y’amafaranga muri iki kigo?',
    'auditor.independence.question.role_tie':
        'Wigeze ugira umwanya muri iki kigo mu mezi 24 ashize?',
    'auditor.independence.question.family_or_business':
        'Ufitanye isano y’umuryango cyangwa y’ubucuruzi na ba nyiracyo cyangwa abayobozi bacyo?',
    'auditor.independence.question.other': 'Hari indi nyungu ivuguruzanya?',
    'auditor.independence.yes': 'Yego',
    'auditor.independence.no': 'Oya',
    'auditor.independence.update_title':
        'Vugurura imenyekanisha ryawe kuri {business}',
    'auditor.independence.update_lead':
        'Ibisubizo byawe bibikwa nka verisiyo nshya. Niba ubu ufite inyungu ivuguruzanya, ntuzongera guhabwa igenzura ry’iki kigo.',
    'auditor.independence.save_failed':
        'Ntibyashobotse kubika. Ongera ugerageze.',
    'auditor.independence.save': 'Bika imenyekanisha',
    'auditor.independence.blocked':
        'Ishami ry’iyubahirizwa ryakubujije gukorera hano',
    'auditor.independence.conflict': 'Wamenyekanishije inyungu ivuguruzanya',
    'auditor.independence.clear': 'Nta nyungu ivuguruzanya',
    'auditor.independence.stale':
        'Ba nyiracyo barahindutse: ongera umenyekanishe',
    'auditor.independence.update': 'Vugurura',
    'auditor.profile.contact.title': "Umwirondoro n'aho ubarizwa",
    'auditor.profile.contact.phone': 'Telefoni',
    'auditor.profile.contact.email': 'Imeyili',
    'auditor.profile.contact.address': 'Aderesi',
    'auditor.profile.contact.district': 'Akarere ukoreramo',
    'auditor.profile.contact.not_provided': 'Ntibyatanzwe',
    'auditor.profile.telemetry.title': "Igenzura ry'umugenzuzi",
    'auditor.profile.telemetry.clock_expiries': 'Igihe cyarangiye',
    'auditor.profile.telemetry.clock_expiries_sub':
        'Igenzura ryemewe ryageze kuri 0:00',
    'auditor.profile.telemetry.variance': "Ubunyangamugayo bw'itandukaniro",
    'auditor.profile.telemetry.variance_sub':
        "Itandukaniro risanzwe n'isesengura ry'imbere",
    'auditor.profile.telemetry.on_time': 'Kurangiriza ku gihe',
    'auditor.profile.telemetry.jobs_done': {
        one: 'Akazi {count} karangiye',
        other: 'Imirimo {count} yarangiye',
    },
    'auditor.profile.telemetry.strikes': "Amakosa y'ubuziranenge",
    'auditor.profile.telemetry.strikes_sub': 'Impaka zemejwe zikurega',
    'auditor.profile.telemetry.defended': 'Impaka watsinze',
    'auditor.profile.telemetry.defended_sub': 'Isuzuma ryemeje akazi kawe',
    'auditor.profile.telemetry.first_note':
        "Kunanirwa kwishyura inyandiko y'umwenda ya mbere",
    'auditor.profile.telemetry.first_note_sub':
        "Amahirwe yananiwe kwishyura inyandiko y'umwenda ya mbere",
    'auditor.profile.telemetry.note':
        "Rozine ikurikirana imikorere y'abafatanyabikorwa kugira ngo irinde imari y'abashoramari. Igipimo kigaragaza akarongo kugeza gipimwe.",
    'auditor.profile.security.title': "Umutekano n'ibikoresho",
    'auditor.profile.security.two_factor': 'Kwinjira mu byiciro bibiri',
    'auditor.profile.security.two_factor_on':
        'Birakora · kode ya porogaramu yemeza iyo winjira',
    'auditor.profile.security.two_factor_off':
        'Ntibikora · ongeraho kode ya porogaramu yemeza iyo winjira',
    'auditor.profile.security.password': 'Hindura ijambobanga',
    'auditor.profile.legal.title': "Amategeko n'amabwiriza",
    'auditor.profile.legal.engagement': "Amasezerano y'akazi",
    'auditor.profile.legal.platform': 'Amabwiriza na politiki bya Rozine',
    'auditor.profile.legal.current':
        "Yemejwe · amasezerano rusange n'uburyo bwumvikanyweho",
    'auditor.profile.legal.required': 'Bisaba ko ubyemeza',
    'auditor.profile.legal.unavailable': 'Ntibishoboka gusomwa ubu',
    'auditor.profile.earnings.title': 'Ibyo winjije',
    'auditor.profile.earnings.lead':
        "Ibyo winjije byose uku kwezi, umurongo ku murongo, n'uko buri mubare wabazwe.",
    'auditor.profile.earnings.this_month': 'Ibyo winjije muri {month}',
    'auditor.profile.earnings.total': 'Ibyo winjije byose hamwe',
    'auditor.profile.earnings.sources': 'Aho byaturutse',
    'auditor.profile.earnings.platform_fee':
        "Umugabane w'amafaranga ya platform",
    'auditor.profile.earnings.platform_fee_rule':
        'Umugabane wawe ku mafaranga ya platifomu, iyo ahari, uwuhabwa igihe amafaranga y’umushinga wagenzuye atanzwe.',
    'auditor.profile.earnings.earnings_fee': "Umugabane w'amafaranga ku nyungu",
    'auditor.profile.earnings.earnings_fee_rule':
        "25% by'amafaranga ku nyungu kuri buri bwishyu bwa buri kwezi bw'abashoramari. Bitangirana n'ubwishyu bwa mbere.",
    'auditor.profile.earnings.lines': "Imirongo yose y'uku kwezi",
    'auditor.profile.earnings.line_count': {
        one: 'Umurongo {count}',
        other: 'Imirongo {count}',
    },
    'auditor.profile.earnings.empty':
        'Nta cyo urinjiza uku kwezi. Umurongo ugaragara ako kanya inkunga wagenzuye yishyuwe.',
    'auditor.profile.earnings.basis':
        'Amafaranga yakusanyijwe {raise} · amafaranga ya platifomu {fee} · umugabane wawe {amount}',
    'auditor.profile.pending.payout_title':
        'Nta konti yo kwishyurirwaho iracyahari',
    'auditor.profile.pending.payout_body':
        'Konti ya banki wishyurirwaho izagaragara hano.',
    'auditor.profile.pending.legal_title': 'Biraza vuba muri porogaramu',
    'auditor.profile.pending.legal_body':
        "Amasezerano yawe y'akazi azasomerwa hano.",
    'auditor.profile.on_time': 'Ku gihe',
    'auditor.profile.jobs': 'Imirimo',
    'auditor.profile.since': 'Kuva',
    'auditor.accreditation.title': "Uruhushya rw'umwuga",
    'auditor.accreditation.licence_line':
        'Uruhushya {licence} · rurangira {date}',
    'auditor.accreditation.badge.active': '✓ Rurakora',
    'auditor.accreditation.badge.expired': 'Rwarangiye',
    'auditor.accreditation.badge.suspended': 'Rwahagaritswe',
    'auditor.accreditation.badge.pending': 'Kongererwa birategerejwe',
    'auditor.accreditation.standing': 'Iminsi isigaye',
    'auditor.accreditation.days_left': 'Iminsi {count} mbere yo kongeresha',
    'auditor.accreditation.expired_ago': 'Rwarangiye hashize iminsi {count}',
    'auditor.accreditation.pending_title': 'Kongererwa birasuzumwa',
    'auditor.accreditation.pending_line':
        '{id} · uruhushya {licence} kugeza {date}, rwatanzwe {submitted}. Abakozi ba Rozine barugenzura mu gitabo cya ICPAR.',
    'auditor.accreditation.withdraw': 'Kuraho',
    'auditor.accreditation.rejected_title': 'Kongererwa byanzwe',
    'auditor.accreditation.rejected_line':
        '{id} yanzwe — {reason}. Kosora amakuru wongere wohereze.',
    'auditor.accreditation.renew': 'Ongeresha uruhushya',
    'auditor.accreditation.licence_label': "Nomero y'uruhushya",
    'auditor.accreditation.licence_placeholder': 'ICPAR/CPA/0000',
    'auditor.accreditation.expiry_label': 'Itariki nshya ruzarangiriraho',
    'auditor.accreditation.certificate_label': "Icyemezo cy'uruhushya",
    'auditor.accreditation.certificate_drop': 'Shyiramo icyemezo cya ICPAR',
    'auditor.accreditation.submit': 'Ohereza ngo bisuzumwe',
    'auditor.availability.title': "Igihe uboneka n'aho ukorera",
    'auditor.availability.accepting_sub':
        'Uri mu bashobora guhabwa imirimo kandi ushobora guhabwa amagenzura yihuse.',
    'auditor.availability.paused_sub':
        'Nta murimo mushya uhabwa. Imirimo wemeye ikomeza igihe cyayo.',

    'business.rating.page_title': "Ubuzima bw'imari",
    'business.rating.page_subtitle':
        "Amanota yawe, ubushobozi n'imibare yemejwe.",
    'business.rating.title': "Amanota y'imbere ya Rozine",
    'business.rating.out_of': 'kuri 5',
    'business.rating.explainer':
        "Buri raporo y'ukwezi yagenzuwe irabivugurura. Amanota menshi afungura ubushobozi bwisumbuye n'inyungu nke ku gukusanya gukurikira. Ni amanota y'imbere ya Rozine ubwayo, si igipimo cy'ubushobozi bwo kwishyura gitangwa n'ikigo cyemewe gitanga ibipimo nk'ibyo.",
    'business.rating.drift': 'Yahawe {audited} mu igenzura — ubu {now}',
    'business.rating.refused':
        'Uburyo bwo gutanga amanota ntiburabasha guha amanota iki kigo',
    'business.rating.factors': 'Uko amanota ateye',
    'business.rating.factor.financial_health': "Ubuzima bw'imari",
    'business.rating.factor.repayment_history': 'Amateka yo kwishyura',
    'business.rating.factor.statement_consistency':
        'Guhuza kwa raporo za banki',
    'business.rating.factor.track_record': 'Amateka yagenzuwe',
    'business.rating.sizing.title': 'Uko ubushobozi bwawe bubarwa',
    'business.rating.sizing.cash': 'Amafaranga usigarana buri kwezi',
    'business.rating.sizing.cash_note':
        'Nyuma y’ayo nyir’ubucuruzi afata n’imyenda usanzwe wishyura',
    'business.rating.sizing.cover': 'Ingwate isabwa',
    'business.rating.sizing.cover_note':
        'Buri kwishyura kwa buri kwezi kugomba gukubwa inshuro {cover} n’ayo mafaranga',
    'business.rating.sizing.cover_value': '{cover}×',
    'business.rating.sizing.term': 'Igihe n’inyungu byakoreshejwe',
    'business.rating.sizing.priced_on':
        'Bivuye ku cyifuzo cyawe giheruka, cyabazwe ku wa {date}. Igikorwa gishya kibarwa ku nyungu ziriho igihe usabye.',
    'business.rating.sizing.term_value':
        'Amezi {months} · {rate}% ku giciro kimwe',
    'business.rating.sizing.explainer':
        'Ubushobozi bwawe ni ibyo amafaranga ubucuruzi bwawe busigarana buri kwezi bushobora kwishyura bufite iyo ngwate, bugarukira ku mbibi ntoya muri eshatu ziri hejuru. Nta muntu wo muri Rozine ushyiraho uyu mubare n’intoki. Ubushobozi busigaye ni ubwo bushobozi ukuyemo ibyo wasabye ugasinya kuva bwabarwa; buri busabe bushya bwongera kubarwa ku nyandiko nshya za konti.',
    'business.rating.limits': 'Imbibi eshatu · ntoya ni yo ikurikizwa',
    'business.rating.limit.cash_flow': 'Ibyo amafaranga yawe yishyura',
    'business.rating.limit.cash_flow_detail':
        'Byishyurwa n’ingwate ya {cover}× mu mezi {months}',
    'business.rating.limit.cash_flow_lift':
        'Sigarana amafaranga menshi buri kwezi, cyangwa uhitemo igihe kirekire',
    'business.rating.limit.exposure': 'Imbibi z’umwenda',
    'business.rating.limit.exposure_detail':
        '{limit} (35% by’ibyinjira by’umwaka) ukuyemo {committed} usanzwe ufitiye abandi',
    'business.rating.limit.exposure_detail_other':
        '{limit} (35% by’ibyinjira by’umwaka) ukuyemo {committed} usanzwe ufitiye abandi, harimo {other} z’izindi nguzanyo ziri ku nyandiko zawe zemejwe',
    'business.rating.limit.exposure_lift':
        'Ongera ibyinjira, cyangwa wishyure ibyo ufitiye abandi',
    'business.rating.limit.repeat_growth':
        "Ukwiyongera ku nyandiko y'umwenda iheruka",
    'business.rating.limit.repeat_growth_detail':
        "Inshuro 1.5 z’inyandiko y'umwenda ya {last} wishyuye yose ubushize",
    'business.rating.limit.repeat_growth_lift':
        'Ishyura iyi yose kugira ngo ikurikira ibe nini',
    'business.rating.limit.policy_max': 'Igipimo ntarengwa',
    'business.rating.limit.policy_max_detail':
        'Igipimo ntarengwa cy’ubusabe bumwe',
    'business.rating.limit.policy_max_lift': 'Ntacyo — iki gipimo ntigihinduka',
    'business.rating.limit.yours': 'Iyi ni yo mbibi yawe',
    'business.rating.approved': 'Ubushobozi bwemejwe',
    'business.rating.bound': 'Igikubuza: {limit}',
    'business.rating.lift': 'Kugira ngo kizamuke — {how}',
    'business.rating.headroom': 'Umwanya usigaye',
    'business.rating.headroom_note': 'Ushobora gukusanya aya yiyongera ubu.',
    'business.rating.headroom_note_none':
        'Nta gishoro gishya gishoboka ubu: ayasigaye ari munsi y’igishoro gito cyemewe.',
    'business.rating.headroom_note_waiting':
        'Igishoro gikurikira cyawe gishobora kugera kuri aya mafaranga, nigifungura. Ahabanza hawe herekana igihe.',
    'business.rating.raise': 'Kusanya',
    'business.rating.financials': 'Imibare yemejwe',
    'business.rating.sources': 'Banki · MoMo',
    'business.rating.financial.revenue': 'Ayinjira buri kwezi',
    'business.rating.financial.ebitda': 'Amafaranga asigaye / ukwezi',
    'business.rating.financial.margin': 'Inyungu nyayo',
    'business.rating.financial.outstanding': 'Ibitarishyurwa',

    'business.repayments.title': 'Kwishyura',
    'business.repayments.notes.label': 'Impapuro zawe ziri kwishyurwa',
    'business.repayments.progress': 'Aho kwishyura bigeze',
    'business.repayments.payments': 'Ubwishyu {made} / {total}',
    'business.repayments.remaining': 'Ibisigaye',
    'business.repayments.total': 'Igiteranyo',
    'business.repayments.schedule': 'Gahunda yo kwishyura',
    'business.repayments.late.title': 'Iyo ubwishyu butinze',
    'business.repayments.issued.lede': '{title} · uko byatanzwe',
    'business.repayments.issued.principal': 'Igishoro',
    'business.repayments.issued.return': 'Inyungu',
    'business.repayments.issued.total': 'Igiteranyo cyo kwishyura',
    'business.visit_ready.title': 'Itegure isura ry’uku kwezi',
    'business.visit_ready.lede':
        'Kwishyura gukurikira kuzaba ku wa {due}. Umucungamari wawe azagusura hagati ya {from} na {by}, akubaze ibi bikurikira. Shyira akamenyetso kuri buri kimwe nikimara kwitegura.',
    'business.visit_ready.progress': '{done} kuri {total} byiteguye',
    'business.visit_ready.shows': 'Kigomba kwerekana: {text}',
    'business.visit_ready.where': 'Aho wakibona: {text}',
    'business.visit_ready.failed':
        'Ntitwashoboye kubika ako kamenyetso. Reba murandasi yawe wongere ugerageze.',
    'business.visit_ready.footer':
        'Umucungamari abireba mu gihe cy’isura; abashoramari babona raporo yashyizweho kashe gusa. Ibikorwa 10 azagenzura bizagaragara hano iminsi 3 mbere y’isura. Kohereza hakiri kare si itegeko.',
    'business.visit_ready.item.bank_statements.title':
        'Raporo za banki na mobile money',
    'business.visit_ready.item.bank_statements.shows':
        'amafaranga yinjiye n’ayasohotse kuri buri konti ukwezi gushize',
    'business.visit_ready.item.bank_statements.where':
        'banki yawe cyangwa porogaramu ya mobile money (raporo y’ukwezi)',
    'business.visit_ready.item.cash_and_stock.title':
        'Amafaranga n’ibicuruzwa byiteguye kubarwa',
    'business.visit_ready.item.cash_and_stock.shows':
        'amafaranga ari mu isanduku n’ibicuruzwa biri aho ukorera uwo munsi',
    'business.visit_ready.item.cash_and_stock.where': 'isanduku yawe n’ububiko',
    'business.visit_ready.item.sales_records.title':
        'Inyandiko y’ibyagurishijwe mu ntoki bitajyanywe kuri banki',
    'business.visit_ready.item.sales_records.shows':
        'amafaranga y’ibyagurishijwe yabitswe cyangwa yakoreshejwe mbere yo kugera kuri banki',
    'business.visit_ready.item.sales_records.where':
        'igitabo cy’ibyagurishijwe cyangwa cy’inyemezabwishyu',
    'business.visit_ready.item.cost_receipts.title':
        'Inyemezabwishyu na fagitire z’amafaranga yakoreshejwe',
    'business.visit_ready.item.cost_receipts.shows':
        'ibyo watanze ku bicuruzwa, abakozi, aho ukorera, ingendo, imisoro n’ibindi',
    'business.visit_ready.item.cost_receipts.where':
        'abakugemurira, nyir’inzu n’inyemezabwishyu za RRA',
    'business.visit_ready.item.owner_payments.title':
        'Inyandiko y’amafaranga yahawe ba nyir’ubucuruzi',
    'business.visit_ready.item.owner_payments.shows':
        'ibyo ba nyir’ubucuruzi bakuyemo ukwezi gushize',
    'business.visit_ready.item.owner_payments.where':
        'igitabo cy’amafaranga cyangwa raporo ya banki',
    'business.visit_ready.item.loan_papers.title': 'Impapuro z’indi myenda',
    'business.visit_ready.item.loan_papers.shows':
        'buri wundi uguriza, ibisigaye kwishyurwa n’ubwishyu bwa buri kwezi',
    'business.visit_ready.item.loan_papers.where':
        'amasezerano y’inguzanyo cyangwa raporo z’abaguriza',
    'business.visit_ready.item.rssb_total.title':
        'Urupapuro rw’incamake rwa RSSB',
    'business.visit_ready.item.rssb_total.shows':
        'umubare w’abakozi bamenyekanyijwe, amazina apfutse',
    'business.visit_ready.item.rssb_total.where':
        'imenyekanisha rya RSSB (urupapuro rw’incamake gusa)',
    'business.visit_ready.item.tax_clearance.title':
        'Icyemezo cyo kwishyura imisoro',
    'business.visit_ready.item.tax_clearance.shows': 'itariki kizarangiriraho',
    'business.visit_ready.item.tax_clearance.where':
        'RRA, cyangwa kopi yawe y’icyemezo',
    'business.visit_ready.item.rssb_clearance.title': 'Icyemezo cya RSSB',
    'business.visit_ready.item.rssb_clearance.shows': 'itariki kizarangiriraho',
    'business.visit_ready.item.rssb_clearance.where':
        'RSSB, cyangwa kopi yawe y’icyemezo',
    'business.visit_ready.item.loan_use_proof.title':
        'Ibimenyetso by’uko inguzanyo yakoreshejwe',
    'business.visit_ready.item.loan_use_proof.shows':
        'ibyo amafaranga ya Rozine yishyuye',
    'business.visit_ready.item.loan_use_proof.where':
        'fagitire cyangwa inyemezabwishyu z’ibyo waguze',
    'business.visit_ready.item.change_papers.title':
        'Impapuro z’impinduka zose',
    'business.visit_ready.item.change_papers.shows':
        'umwenda mushya, impinduka y’umuyobozi cyangwa nyir’imigabane, cyangwa ikirego kuva ku isura iheruka',
    'business.visit_ready.item.change_papers.where':
        'amasezerano, inyandiko-mvugo z’inama cyangwa impapuro z’urukiko',
    'business.visit_ready.item.premises_access.title':
        'Uburyo bwo gufata amafoto',
    'business.visit_ready.item.premises_access.shows':
        'aho ukorera n’ibicuruzwa, kugira ngo umucungamari afate amafoto muri porogaramu',
    'business.visit_ready.item.premises_access.where':
        'umuntu uhari wo gufungura uwo munsi',
    'business.repayments.issued.split':
        'Igishoro {principal} · inyungu {return}',
    'business.repayments.issued.note':
        "Buri gice kigizwe n'igishoro n'inyungu, kigomba kwishyurwa ku itariki igaragara. Ubwishyu, amande y'ubukererwe n'inyemezabwishyu bizagaragara hano kwishyura nibimara gufungurwa.",
    'business.repayments.none.title': 'Nta kwishyura birahari',
    'business.repayments.none.body':
        "Kwishyura bitangira iyo amafaranga wakusanyije amaze kuzura no kukugeraho. Ingengabihe, ibigomba kwishyurwa n'ubwishyu bwose bizagaragara hano.",
    'business.servicing.repay.state.current': 'Biri ku gihe',
    'business.servicing.repay.state.due_today': 'Bigomba kwishyurwa uyu munsi',
    'business.servicing.repay.state.overdue': 'Byarengeje igihe',
    'business.servicing.repay.state.repaid': 'Byishyuwe',
    'business.servicing.repay.state.defaulted': 'Byananiranye kwishyurwa',
    'business.servicing.repay.instalments_left': {
        one: 'Hasigaye igice {count}',
        other: 'Hasigaye ibice {count}',
    },
    'business.servicing.repay.repaid':
        "Iyi nyandiko y'umwenda yishyuwe yose. Murakoze.",
    'business.servicing.repay.due_title': 'Ibyo kwishyura ubu',
    'business.servicing.repay.due_today': 'Bigomba kwishyurwa uyu munsi',
    'business.servicing.repay.dpd': {
        one: "Umunsi {count} w'ubukererwe",
        other: "Iminsi {count} y'ubukererwe",
    },
    'business.servicing.repay.next_title': 'Igice gikurikira · #{index}',
    'business.servicing.repay.due_on': 'Bigomba kwishyurwa ku wa {date}',
    'business.servicing.repay.next_late_fee':
        "Nibiba bitarishyurwa ku wa {date}, hazongerwaho amafaranga y'ubukererwe agera kuri {amount}. Ni igereranya.",
    'business.servicing.repay.autocollect':
        'Tuzabikura mu gikapu cyawe cya Rozine ku wa {date}.',
    'business.servicing.repay.autocollect_off':
        'Gukura amafaranga mu gikapu mu buryo bwikora birahagaritswe.',
    'business.servicing.repay.restriction.ARREARS':
        "Hari ibirarane kuva ku wa {date}. Inyandiko zawe z'umwenda ntizicuruzwa kugeza byishyuwe.",
    'business.servicing.repay.restriction.RESTRICTION_ACTIVE':
        'Byabujijwe kuva ku wa {date}. Uracyashobora kwishyura.',
    'business.servicing.repay.part.principal': 'Igishoro',
    'business.servicing.repay.part.return': 'Inyungu',
    'business.servicing.repay.part.late_fees': "Amafaranga y'ubukererwe",
    'business.servicing.repay.part.rozine_fee': 'Amafaranga ya Rozine',
    'business.servicing.repay.part.total': 'Igiteranyo',
    'business.servicing.repay.pay_title': 'Ishyura uvuye mu gikapu',
    'business.servicing.repay.option.due_now': 'Ibigomba kwishyurwa ubu',
    'business.servicing.repay.option.next_instalment':
        "Igice gikurikira mbere y'igihe",
    'business.servicing.repay.option_note.due_now':
        "Byishyura igice {list}, hamwe n'amafaranga y'ubukererwe niba ahari.",
    'business.servicing.repay.option_note.next_instalment':
        "Byishyura igice {list} mbere y'igihe, ku mafaranga yateganyijwe. Nta gabanywa ribaho ku kwishyura kare.",
    'business.servicing.repay.wallet_has':
        'Igikapu cyawe gifite {amount} ushobora gukoresha.',
    'business.servicing.repay.confirm_title': 'Emeza ubu bwishyu',
    'business.servicing.repay.confirm_body.due_now':
        "{amount} ivuye mu gikapu cyawe yishyura igice {list}, hamwe n'amafaranga y'ubukererwe niba ahari. Ijya ku bashoramari bawe kandi ntishobora gusubizwa inyuma.",
    'business.servicing.repay.confirm_body.next_instalment':
        "{amount} ivuye mu gikapu cyawe yishyura igice {list} mbere y'igihe. Nta gabanywa ribaho ku kwishyura kare, kandi ntishobora gusubizwa inyuma.",
    'business.servicing.repay.confirm_cancel': 'Reka',
    'business.servicing.repay.confirm_cta': 'Emeza {amount}',
    'business.servicing.repay.pay_cta': 'Ishyura {amount}',
    'business.servicing.repay.short':
        'Ibiri mu gikapu cyawe ntibihagije kuri iki gikorwa.',
    'business.servicing.repay.top_up': 'Shyira amafaranga mu gikapu',
    'business.servicing.repay.receipt_title': 'Ubwishyu bwanditswe',
    'business.servicing.repay.allocating': 'Biri kugabanywa abashoramari bawe',
    'business.servicing.repay.allocated': {
        one: 'Byagabanyijwe umushoramari {count}',
        other: 'Byagabanyijwe abashoramari {count}',
    },
    'business.servicing.repay.unapplied':
        '{amount} ntiyari ikenewe kandi iguma mu gikapu cyawe.',
    'business.servicing.repay.receipt_done': 'Byarangiye',
    'business.servicing.repay.recent': 'Ibyishyuwe vuba',
    'business.servicing.repay.row.due':
        '#{index} · bigomba kwishyurwa ku wa {date}',
    'business.servicing.repay.row.paid_due':
        '#{index} · bigomba kwishyurwa ku wa {due} · byishyuwe ku wa {date}',
    'business.servicing.repay.early': "Mbere y'igihe",
    'business.servicing.repay.status.paid': 'Byishyuwe',
    'business.servicing.repay.status.processing': 'Biri gutunganywa',
    'business.servicing.repay.status.due': 'Bigomba kwishyurwa',
    'business.servicing.repay.status.partially_paid': 'Byishyuwe igice',
    'business.servicing.repay.status.overdue': 'Byarengeje igihe',
    'business.servicing.repay.status.upcoming': 'Biraza',
    'business.servicing.repay.late_lines':
        "Amafaranga y'ubukererwe kuri iki gice",
    'business.servicing.repay.late_line': '{step} · {date} · {status}',
    'business.servicing.repay.step.due_date': 'Itariki yo kwishyura yarenze',
    'business.servicing.repay.step.day_7': 'Umunsi wa 7 bitarishyurwa',
    'business.servicing.repay.step.day_30': 'Umunsi wa 30 bitarishyurwa',
    'business.servicing.repay.fee_status.projected': 'giteganyijwe',
    'business.servicing.repay.fee_status.assessed': 'byongewemo',
    'business.servicing.repay.fee_status.partially_collected':
        'byishyuwe igice',
    'business.servicing.repay.fee_status.collected': 'byishyuwe',
    'business.servicing.repay.fee_status.waived': 'byakuweho',
    'business.servicing.repay.step_rate': '+{percent}%',
    'business.servicing.repay.ladder_unavailable':
        "Amabwiriza y'amafaranga y'ubukererwe ntaboneka ubu, bityo nta mafaranga y'ubukererwe yerekanwa.",
    'business.servicing.repay.ladder_version':
        "Amabwiriza y'amafaranga y'ubukererwe {version}.",
    'business.audit_prep.title': 'Itegure igenzura',
    'business.monthly_figures.title': 'Imibare y’ukwezi',
    'business.monthly_figures.intro':
        'Ohereza amafaranga yinjiye n’ayasohotse muri {month}. Umugenzuzi wawe azagenzura iyi mibare igihe cy’isura, mbere ya {date}.',
    'business.monthly_figures.step': 'Intambwe {current} kuri {total}',
    'business.monthly_figures.money_in.title':
        'Amafaranga yinjiye muri {month}',
    'business.monthly_figures.money_in.body':
        'Amafaranga yose ikigo cyakiriye mu kwezi, kuri konti zose no mu ntoki, mu mafaranga y’u Rwanda.',
    'business.monthly_figures.money_in.label': 'Amafaranga yinjiye',
    'business.monthly_figures.costs.title':
        'Amafaranga yakoreshejwe muri {month}',
    'business.monthly_figures.costs.body':
        'Ibyo ikigo cyakoresheje mu kwezi, muri buri cyiciro mu byiciro bitandatu. Andika 0 aho nta byabaye.',
    'business.monthly_figures.costs.stock': 'Ibicuruzwa n’ibikoresho',
    'business.monthly_figures.costs.staff': 'Imishahara',
    'business.monthly_figures.costs.premises':
        'Ubukode n’amazi n’amashanyarazi',
    'business.monthly_figures.costs.transport': 'Ingendo',
    'business.monthly_figures.costs.taxes': 'Imisoro n’amahoro',
    'business.monthly_figures.costs.other': 'Ibindi byakoreshejwe',
    'business.monthly_figures.costs.total': 'Igiteranyo cy’ibyakoreshejwe',
    'business.monthly_figures.costs.total_line':
        'Igiteranyo cy’ibyakoreshejwe: {amount}',
    'business.monthly_figures.paid.title':
        'Ibyahawe ba nyir’ikigo muri {month}',
    'business.monthly_figures.paid.body':
        'Amafaranga ba nyir’ikigo bakuyemo ku giti cyabo. Andika 0 niba nta yo.',
    'business.monthly_figures.paid.label': 'Ibyahawe ba nyir’ikigo',
    'business.monthly_figures.forecast.title': 'Iteganyagihe rya {forecast}',
    'business.monthly_figures.forecast.basis':
        'Byujujwe n’impuzandengo yawe yagenzuwe y’amezi atatu ashize: {amount}.',
    'business.monthly_figures.forecast.no_basis':
        'Andika amafaranga uteganya kwinjiza. Nta mpuzandengo yagenzuwe irabaho.',
    'business.monthly_figures.forecast.label':
        'Amafaranga ateganyijwe kwinjira muri {month}',
    'business.monthly_figures.forecast.order': 'Komande yasinywe',
    'business.monthly_figures.forecast.order_hint':
        'Iri teganyagihe rirenga 25% ugereranyije n’impuzandengo yawe yagenzuwe. Vuga komande yasinywe irishingiyeho, urugero "Komande 114 ya Simba Supermarket". Umugenzuzi wawe azayibona igihe cy’isura.',
    'business.monthly_figures.changes.title': 'Impinduka muri {month}',
    'business.monthly_figures.changes.owners':
        'Ba nyir’ikigo cyangwa abayobozi bahindutse',
    'business.monthly_figures.changes.premises':
        'Ikigo cyimutse, cyangwa hafunguwe cyangwa hafunzwe ishami',
    'business.monthly_figures.changes.borrowing': 'Hafashwe inguzanyo nshya',
    'business.monthly_figures.changes.customers':
        'Habuze umukiriya cyangwa umutanga w’ingenzi',
    'business.monthly_figures.changes.yes': 'Yego',
    'business.monthly_figures.changes.no': 'Oya',
    'business.monthly_figures.summary.title': 'Genzura wohereze',
    'business.monthly_figures.summary.line':
        '{month}: amafaranga yinjiye {money_in}, ayakoreshejwe {costs}, ayahawe ba nyir’ikigo {paid}. Iteganyagihe rya {forecast_month}: {forecast}.',
    'business.monthly_figures.summary.final':
        'Iyi mibare imaze koherezwa, iba ari ntakuka kuri uku kwezi.',
    'business.monthly_figures.sent.title': 'Imibare ya {month}',
    'business.monthly_figures.sent.body':
        'Yoherejwe {date}. Umugenzuzi wawe azayigenzura igihe cy’isura.',
    'business.monthly_figures.back': 'Subira inyuma',
    'business.monthly_figures.next': 'Komeza',
    'business.monthly_figures.send': 'Ohereza imibare',
    'business.monthly_figures.sending': 'Birimo koherezwa…',
    'business.audit_prep.figures.title': 'Ohereza imibare y’ukwezi',
    'business.audit_prep.figures.body':
        'Amapaji atandatu magufi, iminota igera kuri 3. Umugenzuzi wawe azayigenzura igihe cy’isura.',
    'business.audit_prep.window_open': "Igihe cy'igenzura cyatangiye",
    'business.audit_prep.next': 'Igenzura rikurikira',
    'business.audit_prep.first': 'Igenzura ryawe rya mbere',
    'business.audit_prep.month': 'Igenzura rya {month}',
    'business.audit_prep.day_left': 'Umunsi usigaye',
    'business.audit_prep.days_left': 'Iminsi isigaye',
    'business.audit_prep.intro':
        "Wakiriye ubutumwa: Tegura raporo zose za banki, amateka ya Mobile Money n'ibitabo by'inyemezabwishyu byo ku mpapuro, witegura uruzinduko rwa CPA wawe.",
    'business.audit_prep.reassigned':
        'Dosiye yawe yavuye kwa {from} ijya kwa {to}, kandi amateka yawe yajyanye nayo.',
    'business.audit_prep.ready': 'Tegura ibi',
    'business.audit_prep.item.statements.title':
        "Raporo za banki n'amateka ya Mobile Money",
    'business.audit_prep.item.statements.body':
        'Ukwezi kose, kugeza ku munsi wa nyuma, byiteguye ko CPA wawe abisuzumira aho ukorera.',
    'business.audit_prep.item.stock.title':
        "Ibicuruzwa byabaruwe n'ibitabo bigezweho",
    'business.audit_prep.item.stock.body':
        "Umugenzuzi abara ibicuruzwa imbonankubone. Igitabo kitavuguruwe kigaragara nk'ikinyuranyo kandi kigabanya ubushobozi bwo kuguza.",
    'business.audit_prep.item.access.title':
        'Kugera ku bubiko bwose, iduka na kesi',
    'business.audit_prep.item.access.body':
        "Ikintu cyose gifunze cyangwa kitagerwaho uwo munsi kibarwa nk'icyabuze.",
    'business.audit_prep.item.papers.title':
        "Inyemezabwishyu za kesi n'ibikorwa bihuye",
    'business.audit_prep.item.papers.body':
        "Reba neza ko inyemezabwishyu zose za kesi zo ku mpapuro n'ibikorwa byose by'ikoranabuhanga bihuye, mbere y'isuzuma CPA azakorera aho ukorera.",
    'business.audit_prep.item.person.title': 'Umuntu ufite ububasha uhari',
    'business.audit_prep.item.person.body':
        'Hakenewe umuntu ushobora gufungura inzugi no gusobanura imibare — si abakozi bari ku kazi gusa.',
    'business.audit_prep.how': 'Uko igenzura rikorwa',
    'business.audit_prep.flow.closes.title': 'Ukwezi kurarangira',
    'business.audit_prep.flow.closes.body':
        "CPA wawe afungura dosiye y'igenzura y'icyo gihe. Nta kintu usabwa kugira ngo bitangire.",
    'business.audit_prep.flow.visit.title': 'Uruzinduko aho ukorera',
    'business.audit_prep.flow.visit.body':
        "CPA wagenewe azasura aho ukorera asuzume inyandiko, ahuze amafaranga yinjira n'asohoka, kandi akore raporo y'igenzura ya buri kwezi.",
    'business.audit_prep.flow.sealed.title': 'Birafunzwe',
    'business.audit_prep.flow.sealed.body':
        "Ibyabonetse n'ibinyuranyo bifungwa hakoreshejwe uruhushya rwe rwa ICPAR.",
    'business.audit_prep.flow.cosign.title': 'Urasuzuma',
    'business.audit_prep.flow.cosign.body':
        'Usoma ibyabonetse, kandi niba hari ikitari cyo, ukajurira ufite ibimenyetso bitarenze {date}.',
    'business.audit_prep.closing':
        "Ntabwo wowe ubwawe utanga raporo y'ukwezi. CPA wawe araza, agasuzuma inyandiko zawe aho ukorera agafunga raporo — uruhare rwawe ni ukwitegura, hanyuma ugasuzuma ibyo yabonye ukajurira niba hari ikitari cyo.",

    'investor.investing_for': 'Ushora mu izina rya {name}',
    'investor.nav.deals': 'Amahirwe',
    'investor.nav.portfolio': 'Ishoramari ryanjye',
    'investor.nav.profile': 'Umwirondoro',
    'investor.market.order_detail.title': "Ibisobanuro by'ibwiriza",
    'investor.market.order_detail.status': 'Uko bihagaze',
    'investor.market.order_detail.status_open': 'Birafunguye',
    'investor.market.order_detail.status_withdrawn': 'Byakuweho',
    'investor.market.order_detail.status_cancelled': 'Byahagaritswe na Rozine',
    'investor.market.order_detail.status_expired': 'Igihe cyarangiye',
    'investor.market.order_detail.listed': 'Imigabane yashyizwe ku isoko',
    'investor.market.order_detail.ended': 'Byarangiye',
    'investor.market.order_detail.reason': 'Impamvu',
    'investor.market.order_detail.status_reserved': 'Byafashwe n’umuguzi',
    'investor.market.order_detail.status_reserved_for_you': 'Byagufatiwe',
    'investor.market.order_detail.filled': 'Byarangiye',
    'investor.market.order_detail.side': 'Uruhande',
    'investor.market.order_detail.side_buy': 'Kugura',
    'investor.market.order_detail.side_sell': 'Kugurisha',
    'investor.market.order_detail.remaining': 'Imigabane',
    'investor.market.order_detail.price': 'Igiciro cy’umugabane',
    'investor.market.order_detail.amount_buy': 'Wishyuye',
    'investor.market.order_detail.amount_sell': 'Wakiriye',
    'investor.market.order_detail.fee': 'Amafaranga ya serivisi',
    'investor.market.order_detail.settled': 'Byishyuwe',
    'investor.market.order_detail.expires': 'Bifunguye kugeza',
    'investor.market.order_detail.empty_title': 'Nta bwiriza ryatoranyijwe',
    'investor.market.order_detail.empty_body':
        'Hitamo ibwiriza ibumoso urebe impamvu ryakozwe cyangwa ritakozwe.',
    'investor.nav.market': 'Isoko',
    'investor.nav.cart': 'Igitebo',
    'investor.market.title': 'Isoko',
    'investor.market.subtitle':
        "Gura cyangwa ugurishe inyandiko z'umwenda za Rozine zigikora mbere y'uko zigera ku gihe cyazo.",
    'investor.market.sandbox_closed.title':
        "Kugurisha bundi bushya birafunze mu gihe cy'igerageza",
    'investor.market.sandbox_closed.body':
        "Mu gihe igerageza rya CMA rikomeje, ntushobora gushyira ku isoko cyangwa kugura inyandiko z'umwenda ku bandi bashoramari. Ushobora gukomeza gushora mu makusanya mashya kuri Amahirwe, kandi ibyo ufite bikomeza kukwishyura nk'uko byateganyijwe.",
    'investor.market.view.browse': 'Reba',
    'investor.market.view.orders': 'Amabwiriza',
    'investor.market.view.saved': 'Izabitswe',
    'investor.market.filter.performance': 'Imikorere',
    'investor.market.filter.status': 'Uko bihagaze',
    'investor.market.filter.industry': 'Urwego',
    'investor.market.performance.all': 'Byose',
    'investor.market.performance.most_active': 'Izikora cyane',
    'investor.market.performance.highest_yield': 'Inyungu nini',
    'investor.market.performance.lowest_risk': 'Ibyago bike',
    'investor.market.performance.most_liquid': 'Izigurishwa vuba',
    'investor.market.status.all': 'Byose',
    'investor.market.status.active': 'Izikora',
    'investor.market.status.sold': 'Izagurishijwe',
    'investor.market.status.complete': 'Izarangiye',
    'investor.market.industry.all': 'Byose',
    'investor.market.industry.agriculture': 'Ubuhinzi',
    'investor.market.industry.manufacturing': 'Inganda',
    'investor.market.industry.energy': 'Ingufu',
    'investor.market.industry.technology': 'Ikoranabuhanga',
    'investor.market.industry.logistics': 'Ubwikorezi',
    'investor.market.industry.finance': 'Imari',
    'investor.market.orders.label': 'Amabwiriza',
    'investor.market.orders.buy': 'Amabwiriza yo kugura',
    'investor.market.orders.sell': 'Amabwiriza yo kugurisha',
    'investor.market.orders.completed': 'Ayarangiye',
    'investor.market.orders.cancelled': 'Ayahagaritswe',
    'investor.market.orders.filled': 'Amabwiriza yarangiye',
    'investor.market.orders.empty': 'Nta mabwiriza ari muri iki gice.',
    'investor.market.browse_none.empty_title':
        "Nta nyandiko y'umwenda iragurishwa",
    'investor.market.browse_none.empty_body':
        "Inyandiko z'umwenda zigaragara hano iyo abashoramari bazishyize ku isoko.",
    'investor.market.browse.empty_title':
        "Nta nyandiko y'umwenda ihuye n'ibi byatoranyijwe",
    'investor.market.browse.empty_body':
        'Gerageza guhindura ibyatoranyijwe hejuru.',
    'investor.market.resale.listings': 'Ibyashyizwe ku isoko',
    'investor.market.resale.sell': 'Gurisha imigabane',
    'investor.market.resale.sell_title': 'Gurisha imigabane ku isoko',
    'investor.market.resale.buy': 'Gura',
    'investor.market.resale.buy_title': 'Gura imigabane ya {name}',
    'investor.market.resale.units_at': {
        one: 'Umugabane {units} kuri {price}',
        other: 'Imigabane {units} kuri {price} buri umwe',
    },
    'investor.market.resale.yours': 'Icyo washyizeho',
    'investor.market.resale.reserved': 'Yafashwe',
    'investor.market.resale.total': 'Igiteranyo',
    'investor.market.resale.expires': 'Kugeza {when}',
    'investor.market.resale.withdraw': 'Kuramo',
    'investor.market.resale.withdraw_confirm': {
        one: 'Ukuraho iri tangazo? Umugabane {units} usubira mu migabane yawe.',
        other: 'Ukuraho iri tangazo? Imigabane {units} isubira mu migabane yawe.',
    },
    'investor.market.resale.withdraw_yes': 'Yego, kuraho',
    'investor.market.resale.withdraw_keep': 'Rigumeho',
    'investor.market.resale.units_reserved':
        '{available} irahari · {reserved} yafashwe n’umuguzi',
    'investor.market.resale.free_only': {
        one: 'Ufite umugabane {count} wonyine ushobora gushyira ku isoko.',
        other: 'Ufite imigabane {count} gusa ushobora gushyira ku isoko.',
    },
    'investor.market.resale.reserved_for_you': {
        one: 'Umugabane {units} wagufatiwe kugeza {when}. Emeza wishyure {amount} uvuye mu gikapu cyawe.',
        other: 'Imigabane {units} yagufatiwe kugeza {when}. Emeza wishyure {amount} uvuye mu gikapu cyawe.',
    },
    'investor.market.resale.confirm': 'Emeza kugura',
    'investor.market.resale.working': 'Birakorwa…',
    'investor.market.resale.units': 'Imigabane',
    'investor.market.resale.you_pay': 'Uzishyura {amount}',
    'investor.market.resale.reserve_note':
        'Gufata bigumisha aya mafaranga mu gikapu cyawe igihe gito mu gihe wemeza.',
    'investor.market.resale.reserve': 'Fata imigabane',
    'investor.market.resale.holding': 'Ishoramari',
    'investor.market.resale.lot_option': {
        one: '{name} · umugabane {units} uboneka',
        other: '{name} · imigabane {units} iboneka',
    },
    'investor.market.resale.price': 'Igiciro kuri buri mugabane (RWF)',
    'investor.market.resale.cap': 'Ntibirenze {cap} kuri buri mugabane',
    'investor.market.resale.listing_total': 'Igiteranyo {amount}',
    'investor.market.resale.list': 'Shyira ku isoko',
    'investor.market.resale.trade_buy': 'Waguze · {name}',
    'investor.market.resale.too_many_free': {
        one: 'Umugabane {count} gusa ni wo usigaye, undi muguzi afite indi.',
        other: 'Imigabane {count} gusa ni yo isigaye, undi muguzi afite indi.',
    },
    'investor.market.resale.too_many': {
        one: 'Umugabane {count} gusa ni wo uri ku isoko.',
        other: 'Imigabane {count} gusa ni yo iri ku isoko.',
    },
    'investor.market.resale.bought': {
        one: 'Waguze umugabane {count} wa {name} kuri {amount}.',
        other: 'Waguze imigabane {count} ya {name} kuri {amount}.',
    },
    'investor.market.resale.see_portfolio': 'Bireba mu ishoramari',
    'investor.market.resale.dismiss': 'Funga',
    'investor.market.resale.withdrawn': {
        one: 'Itangazo ryakuweho. Umugabane {count} wa {name} wasubiye mu migabane yawe.',
        other: 'Itangazo ryakuweho. Imigabane {count} ya {name} yasubiye mu migabane yawe.',
    },
    'investor.market.resale.closed_title': 'Itangazo · {name}',
    'investor.market.resale.see_cancelled': 'Reba mu Byahagaritswe',
    'investor.market.resale.trade_sell': 'Wagurishije · {name}',
    'investor.market.resale.refusal.holding_limit': {
        one: "Umushoramari umwe ntashobora kurenza igice cyagenwe cy’ubukusanye. Ushobora kugura ibindi bigera kuri {count} × amafaranga make y’iyi nyandiko y'umwenda.",
        other: "Umushoramari umwe ntashobora kurenza igice cyagenwe cy’ubukusanye. Ushobora kugura ibindi bigera kuri {count} × amafaranga make y’iyi nyandiko y'umwenda.",
    },
    'investor.market.resale.refusal.holding_full':
        "Umushoramari umwe ntashobora kurenza igice cyagenwe cy’ubukusanye, kandi umaze kukigeraho kuri iyi nyandiko y'umwenda.",
    'investor.market.resale.refusal.price_cap':
        'Igiciro kirenze igisenge cya {cap} ku mugabane.',
    'investor.market.resale.refusal.not_held':
        'Nta migabane ihagije ufite yo gushyira ku isoko.',
    'investor.market.resale.refusal.not_listed':
        'Iyo migabane yose ntikiri ku isoko. Hitamo mike.',
    'investor.market.resale.refusal.own_listing':
        'Ntushobora kugura ibyo washyize ku isoko ubwawe.',
    'investor.market.resale.refusal.reserved':
        'Undi muguzi afite iyi migabane ubu. Ongera ugerageze mu kanya.',
    'investor.market.resale.refusal.closed': 'Iri tangazo ryarafunzwe.',
    'investor.market.resale.refusal.reservation_ended':
        'Igihe wari wafashe cyarangiye. Ongera ufate imigabane kugira ngo uyigure.',
    'investor.market.resale.refusal.paused':
        "Ubucuruzi kuri iyi nyandiko y'umwenda bwahagaritswe by’agateganyo. Ongera ugerageze nyuma.",
    'investor.market.resale.refused':
        'Ntibyakunze ({code}). Reba amakuru wongere ugerageze.',
    'investor.market.saved.empty_title': "Nta nyandiko y'umwenda irabikwa",
    'investor.market.saved.empty_body':
        "Kurura inyandiko y'umwenda hejuru kugira ngo uyibike hano.",
    'investor.cart.title': 'Igitebo',
    'investor.cart.empty_title': 'Igitebo cyawe kirimo ubusa',
    'investor.cart.empty_body':
        'Ongeramo noti uvuye mu Mahirwe, uhitemo amafaranga ushaka kuri buri imwe, maze uzishyure zose icyarimwe.',
    'investor.cart.browse_deals': 'Reba amahirwe',
    'investor.cart.add': 'Shyira mu gitebo',
    'investor.cart.in_cart_remove': 'Iri mu gitebo · Kuramo',
    'investor.cart.update_failed':
        'Ntitwashoboye kuvugurura igitebo cyawe. Ongera ufungure maze wongere ugerageze.',
    'investor.cart.count': {
        one: 'Amahirwe {count}',
        other: 'Amahirwe {count}',
    },
    'investor.cart.total': 'IGITERANYO CY’IGITEBO',
    'investor.cart.remove': 'Kura {name} mu gitebo',
    'investor.cart.filled_remove': 'Yujujwe · Kuramo',
    'investor.cart.filled_note': {
        one: 'Amahirwe {count} yujujwe kandi ntazishyurwa.',
        other: 'Amahirwe {count} yujujwe kandi ntazishyurwa.',
    },
    'investor.cart.target_of': 'kuri {amount}',
    'investor.cart.units': { one: 'noti', other: 'noti' },
    'investor.cart.quantity': 'Umubare wa noti muri {name}',
    'investor.cart.checkout': 'Ishyura',
    'investor.cart.checkout_note':
        'Ishyura igitebo cyose icyarimwe hepfo, cyangwa ufungure amahirwe imwe uyishyure yonyine.',
    'investor.cart.whole.band_title': 'IGICIRO KU NYUNGU',
    'investor.cart.whole.band_next': '{amount} yiyongereye ifungura {rate}',
    'investor.cart.whole.band_top':
        'Uri ku cyiciro cy’igiciro gito kurusha ibindi.',
    'investor.cart.whole.band_basis':
        'Icyiciro cyawe kibara inyandiko ufite wongeyeho iki gitebo, ntikibara amafaranga ari mu gikapu.',
    'investor.cart.whole.quoting': 'Turimo kubara igiciro cy’igitebo cyawe…',
    'investor.cart.whole.holding': 'Turimo kugufatira inyandiko…',
    'investor.cart.whole.confirming': 'Turimo kwemeza…',
    'investor.cart.whole.releasing': 'Turimo kurekura…',
    'investor.cart.whole.settling_wait':
        'Ubusanzwe bimara iminota mike. Uru rupapuro rwivugurura ubwarwo, hanyuma ukongera kwishyura.',
    'investor.cart.whole.checkout': 'Ishyura byose · {amount}',
    'investor.cart.whole.fine_print':
        'Bifatira buri nyandiko iri mu gitebo iminota 5 mu gihe wemeza. Nta kintu cyemezwa utaremeza.',
    'investor.cart.whole.remove_filled':
        'Kuramo amahirwe yamaze kuzura kugira ngo wishyure igitebo cyose.',
    'investor.cart.whole.fix_units':
        'Amahirwe amwe arenze ibyo ushobora gufata ubu. Yahuze cyangwa uyakuremo kugira ngo wishyure igitebo cyose.',
    'investor.cart.whole.over_cap':
        'Uyu murongo urenze ibyo ushobora gufata ubu.',
    'investor.cart.whole.fit': {
        one: 'Bihuze na nyandiko {count}',
        other: 'Bihuze n’inyandiko {count}',
    },
    'investor.cart.whole.risks_first':
        'Banza wemeze ibyerekeye ingaruka, hanyuma wishyure igitebo cyose.',
    'investor.cart.whole.open_checkout': 'Fungura aho kwishyura',
    'investor.cart.whole.held_title': 'Emeza igitebo cyawe',
    'investor.cart.whole.held_lead':
        'Buri nyandiko iri hepfo ifatiwe wowe ku cyiciro kimwe cy’igiciro. Kwemeza byose bizigura hamwe, cyangwa ntihagire n’imwe.',
    'investor.cart.whole.line': {
        one: 'Inyandiko {count} · inyungu {rate}%',
        other: 'Inyandiko {count} · inyungu {rate}%',
    },
    'investor.cart.whole.line_return': 'Inyungu {return} · igiciro {fee}',
    'investor.cart.whole.net_return': 'Inyungu iteganyijwe nyuma y’igiciro',
    'investor.cart.whole.acknowledge':
        'Kwishyura byemeza ko wasomye inyandiko isobanura buri rupapuro.',
    'investor.cart.whole.confirm': 'Ishyura {amount}',
    'investor.cart.whole.release': 'Rekura inyandiko zose',
    'investor.cart.whole.requoted':
        'Amabwiriza yahindutse mbere y’uko wemeza. Reba igiteranyo gishya n’icyiciro, hanyuma wongere wemeze.',
    'investor.cart.whole.settling':
        'Igihe cyo kugufatira cyarangiye. Izi nyandiko zirimo gusubizwa mu gikapu cyawe.',
    'investor.cart.whole.done_title': 'Igitebo cyishyuwe',
    'investor.cart.whole.done_body': {
        one: 'Wiyemeje {amount} ku mahirwe {count}. Inyandiko zawe zitangwa nyuma y’uko ubucuruzi bwishyurwa.',
        other: 'Wiyemeje {amount} ku mahirwe {count}. Inyandiko zawe zitangwa nyuma y’uko buri bucuruzi bwishyurwa.',
    },
    'investor.cart.whole.done_fee': 'Igiciro ku nyungu {rate}',
    'investor.cart.whole.go_portfolio': 'Jya ku mutungo',
    'investor.cart.whole.go_deals': 'Jya ku mahirwe',
    'investor.common.back': 'Subira inyuma',
    'investor.money.rwf': 'RWF',
    'investor.rating.strong': 'Ikomeye',
    'investor.rating.stable': 'Ihamye',
    'investor.rating.weak': 'Intege nke',
    'investor.rating.distressed': 'Mu bibazo',
    'investor.deals.head_title': 'Amahirwe',
    'investor.deals.wallet_balance': 'Amafaranga ari ku ikofi',
    'investor.deals.deposit': 'Shyiraho amafaranga',
    'investor.deals.withdraw': 'Bikuza',
    'investor.deals.notifications': 'Imenyesha',
    'investor.deals.notifications_unread': 'Imenyesha, {count} ritarasomwa',
    'investor.deals.sort_label': 'Tondeka amahirwe',
    'investor.deals.sort.all': 'Byose',
    'investor.deals.sort.top_interest': 'Inyungu nyinshi',
    'investor.deals.sort.top_rated': 'Izifite amanota menshi',
    'investor.deals.sort.top_picks': 'Izatoranyijwe',
    'investor.deals.sort.in_cart': 'Biri mu gitebo',
    'investor.deals.industry_label': 'Shungura ukurikije urwego',
    'investor.deals.industry_all': 'Byose',
    'investor.deals.audited': 'YAGENZUWE',
    'investor.deals.just_listed': 'INSHYA',
    'investor.deals.photo_previous': 'Ifoto ibanza ya {name}',
    'investor.deals.photo_next': 'Ifoto ikurikira ya {name}',
    'investor.deals.open_deal': 'Fungura {name}',
    'investor.deals.raised': 'BYAKUSANYIJWE',
    'investor.deals.avg_revenue_short': "IMPUZANDENGO Y'UKWEZI",
    'investor.deals.avg_revenue': "IMPUZANDENGO Y'INJIZA Y'UKWEZI",
    'investor.deals.funded_label': 'Aho ishoramari rya {name} rigeze',
    'investor.deals.investors_one': 'umushoramari',
    'investor.deals.investors': 'abashoramari',
    'investor.deals.left_to_fill': 'ASIGAYE',
    'investor.deals.notes': 'BYUZUYE',
    'investor.deals.taken': 'zafashwe',
    'investor.deals.fully_funded': 'Byuzuye',
    'investor.deals.days_left': 'Iminsi {count}',
    'investor.deals.closing': 'Birafunga',
    'investor.deals.deal_previous': 'Amahirwe abanza',
    'investor.deals.deal_next': 'Amahirwe akurikira',
    'investor.deals.empty_title': 'Nta mahirwe afunguye ubu',
    'investor.deals.empty_body':
        'Ishoramari rishya rigaragara hano rimaze kugenzurwa no gushyirwa ku rutonde.',
    'investor.deals.all_closed':
        'Ishoramari ryose ryafashwe ryose cyangwa ryafunzwe muri iki gihe. Ishoramari rishya rigaragara hano iyo ritangiye.',
    'investor.deals.invest_bar': 'Shora muri {name}',
    'investor.deals.notes_quantity':
        "Umubare w'amafaranga make ashobora gushorwa",
    'investor.deals.notes_suffix': '× MIN',
    'investor.deals.of_left': 'kuri {count} zisigaye',
    'investor.cart.gone.title': 'Nta gitebo kikiriho',
    'investor.cart.gone.body':
        'Shora mu nyandiko imwe imwe ukoresheje akanyuguti Shora kari kuri Amahirwe. Kugira ngo ugabanye amafaranga mu nyandiko nyinshi, fungura gushora byikora muri Profili yawe.',
    'investor.cart.gone.deals': 'Jya ku mahirwe',
    'investor.deals.filled': '{pct}% byuzuye',
    'investor.deals.manual_window_left':
        "Igihe cy'abashora intoki: {time} gisigaye",
    'investor.deals.read_prospectus': 'Soma prospectus',
    'investor.deals.up_to_you': ' · kugeza kuri {count} kuri wowe',
    'investor.deals.term': 'IGIHE',
    'investor.deals.months_short': 'Amezi {count}',
    'investor.deals.bar_invest': 'SHORA',
    'investor.deals.bar_interest': 'INYUNGU',
    'investor.deals.bar_get_back': 'UZABONA',
    'investor.deals.invest': 'Shora',
    'investor.deals.verify_to_invest': 'Emeza umwirondoro ushore',
    'investor.deals.gate.verification_required':
        'Emeza umwirondoro wawe kugira ngo ushore. Kureba birafunguye kuri bose.',
    'investor.deals.gate.verification_pending':
        'Turimo kugenzura umwirondoro wawe. Uzashobora gushora umaze kwemezwa.',
    'investor.deals.gate.restricted':
        "Gushora byahagaritswe kuri iyi konti. Vugana n'ubufasha.",
    'investor.deal.status.open': 'BIRAKOMEJE',
    'investor.deal.status.sold_out': 'BYASHIZE',
    'investor.deal.status.frozen': 'BYAHAGARITSWE',
    'investor.deal.status.withdrawn': 'BYAKUWEHO',
    'investor.deal.notice.sold_out.title': 'Iri shoramari ryuzuye',
    'investor.deal.notice.sold_out.body':
        'Ikusanya ryose ryafashwe, nta cyasigaye cyo kugura hano.',
    'investor.deal.notice.frozen.title': 'Iri shoramari ryahagaritswe',
    'investor.deal.notice.frozen.body':
        'Rozine yahagaritse ishoramari rishya mu gihe hakorwa isuzuma. Ibyo ufite ntibigirwaho ingaruka.',
    'investor.deal.notice.withdrawn.title': 'Iri shoramari ryakuweho',
    'investor.deal.notice.withdrawn.body':
        'Ikigo cyarikuyeho mbere yo kuzura. Amafaranga yari yiyemejwe asubizwa yose nta kiguzi.',
    'investor.deal.funding_progress': 'Aho ishoramari rigeze',
    'investor.deal.loading': "Birimo gufungura ibisobanuro by'umushinga",
    'investor.deal.raised': 'BYAKUSANYIJWE',
    'investor.deal.target': 'INTEGO',
    'investor.deal.time_left': 'IGIHE GISIGAYE',
    'investor.deal.notes_sold_of':
        "{sold} kuri {total} z'amafaranga make yafashwe",
    'investor.deal.notes_of': '{sold} kuri {total} byafashwe',
    'investor.deal.details': 'IBISOBANURO',
    'investor.deal.photos': 'Amafoto',
    'investor.deal.prospectus.title': 'Prosipegitusi · verisiyo {version}',
    'investor.deal.prospectus.signed': 'Yasinywe',
    'investor.deal.prospectus.signed_by': 'Yasinywe na {name} ku wa {date}',
    'investor.deal.prospectus.fingerprint': 'Ikimenyetso {fingerprint}…',
    'investor.deal.prospectus.read': 'Soma',
    'investor.prospectus.title': 'Prosipegitusi ya {name}',
    'investor.prospectus.back': 'Subira ku ishoramari',
    'investor.prospectus.download': 'Kuramo PDF',
    'investor.prospectus.signed':
        'Verisiyo {version}, yasinywe na {name} ku wa {date}',
    'investor.prospectus.fingerprint': 'Ikimenyetso {fingerprint}',
    'investor.prospectus.purpose': 'Icyo amafaranga agenewe',
    'investor.prospectus.terms': 'Ibisabwa n’amafaranga ya serivisi',
    'investor.prospectus.principal': 'Amafaranga akusanywa',
    'investor.prospectus.fee': 'Amafaranga ya platifomu',
    'investor.prospectus.fee_waived':
        "Amafaranga ya Rozine (ntacibwa mu gihe cy'igerageza rya CMA)",
    'investor.prospectus.risk_line':
        "{name} ni yo itanga iyi nyandiko y'umwenda. Gushora imari bigira ingaruka, harimo no guhomba amafaranga washoye. Inyungu ntizemewe ku buryo budasubirwaho, kandi Rozine ntiyishingira ko amafaranga azishyurwa.",
    'investor.prospectus.net': 'Asigaye ikigo kizakoresha',
    'investor.prospectus.term': 'Igihe',
    'investor.prospectus.instalment': 'Ubwishyu bwa buri kwezi',
    'investor.prospectus.funds': 'Imikoreshereze y’amafaranga',
    'investor.prospectus.quoted': 'Igiciro kirahari',
    'investor.prospectus.financials':
        'Imari yemejwe n’umucungamari w’umwuga n’iteganyagihe',
    'investor.prospectus.verified_revenue':
        'Impuzandengo y’amafaranga yinjira buri kwezi yemejwe',
    'investor.prospectus.sealed': 'Raporo iheruka y’umucungamari',
    'investor.prospectus.forecast': 'Iteganyagihe ry’ikigo',
    'investor.prospectus.month': 'Ukwezi',
    'investor.prospectus.revenue': 'Amafaranga yinjira',
    'investor.prospectus.costs': 'Amafaranga asohoka',
    'investor.prospectus.contracted': 'Amasezerano yasinywe arahari',
    'investor.prospectus.assumptions': 'Ibyo ushingiyeho',
    'investor.prospectus.downside': 'Igihe ibicuruzwa bigabanutse',
    'investor.prospectus.management': 'Ubuyobozi',
    'investor.prospectus.role.representative': 'Uhagarariye ikigo',
    'investor.prospectus.role.director': 'Umuyobozi',
    'investor.prospectus.role.owner': 'Nyir’ikigo',
    'investor.prospectus.risks': 'Ingaruka',
    'investor.prospectus.largest_customer':
        'Umukiriya munini azana {percent}% by’amafaranga yinjira.',
    'investor.prospectus.concentration': 'Kwishingikiriza ku mukiriya umwe',
    'investor.prospectus.months': {
        one: 'Ukwezi {count}',
        other: 'Amezi {count}',
    },
    'investor.deal.reported_by_business': "Byatanzwe n'ikigo",
    'investor.deal.use_of_funds': 'Icyo amafaranga azakoreshwa',
    'investor.deal.use.inventory': 'Ibicuruzwa',
    'investor.deal.use.equipment': 'Ibikoresho',
    'investor.deal.use.expansion': 'Kwagura',
    'investor.deal.use.hiring': 'Gutanga akazi',
    'investor.deal.use.working_capital': 'Igishoro cyo gukora',
    'investor.deal.use.other': 'Ibindi',
    'investor.deal.financials': 'Imari',
    'investor.deal.verified_audited': 'Byemejwe · byagenzuwe',
    'investor.deal.avg_monthly_revenue': "IMPUZANDENGO Y'INJIZA",
    'investor.deal.ebitda': 'EBITDA',
    'investor.deal.existing_debt': 'IDENI RISANZWE',
    'investor.deal.capacity': 'UBUSHOBOZI BWEMEJWE',
    'investor.deal.rozine_tag': 'Rozine',
    'investor.deal.assessment': 'Isuzuma rya Rozine',
    'investor.deal.rozine_analysis': 'Isesengura rya Rozine',
    'investor.deal.assessed_by_rozine': 'Byasuzumwe na Rozine',
    'investor.deal.rozine_rating': "Amanota y'imbere ya Rozine",
    'investor.deal.out_of_five': '{score} / 5',
    'investor.deal.total_return': 'Inyungu yose',
    'investor.deal.repayment': 'Kwishyura',
    'investor.deal.monthly': 'Buri kwezi',
    'investor.deal.term': 'Igihe',
    'investor.deal.months_long': 'Amezi {count}',
    'investor.deal.track_record': 'Amateka kuri Rozine',
    'investor.deal.history': 'AMATEKA',
    'investor.deal.raises': 'ISHORAMARI',
    'investor.deal.raises_done': 'ISHORAMARI RYAKOZWE',
    'investor.deal.on_time': 'KU GIHE',
    'investor.deal.repaid': 'BYISHYUWE',
    'investor.deal.verified': 'Byemejwe',
    'investor.deal.about': 'Ibyerekeye ikigo',
    'investor.deal.registration': "Nimero y'ikigo muri RDB",
    'investor.deal.registered': 'Cyanditswe',
    'investor.deal.registered_value': '{year} · imyaka {years}',
    'investor.deal.team_size': "Umubare w'abakozi",
    'investor.deal.industry': 'Urwego',
    'investor.deal.address': 'Aderesi',
    'investor.deal.monthly_updates': 'Raporo za buri kwezi',
    'investor.deal.audited': 'Byagenzuwe',
    'investor.deal.rating': 'AMANOTA',
    'investor.deal.interest': 'INYUNGU',
    'investor.deal.return': 'INYUNGU',
    'investor.deal.verified_pill': '✓ Byemejwe',
    'investor.deal.overdue_title':
        'Raporo ya {month} yaratinze · irakurikiranwa',
    'investor.deal.overdue_body':
        "Raporo yemejwe ntiyagenzuwe bitarenze ku itariki ya 7. Itsinda rya Rozine rishinzwe kubahiriza amategeko rirakurikirana n'umugenzuzi w'ikigo.",
    'investor.deal.your_investment': 'ISHORAMARI RYAWE',
    'investor.deal.repaid_monthly': 'Byishyurwa buri kwezi · amezi {count}',
    'investor.deal.unit_times_one':
        '{count} × {price} amafaranga make ashobora gushorwa',
    'investor.deal.unit_times_other':
        '{count} × {price} amafaranga make ashobora gushorwa',
    'investor.deal.expected_return': 'Inyungu iteganyijwe',
    'investor.deal.fee_at_checkout': 'Bigaragazwa mu kwishyura',
    'investor.deal.get_back': 'Ayo usubizwa',
    'investor.deal.total_at_maturity': 'Byose byishyurwa ku iherezo',
    'investor.deal.fewer_notes': 'Amafaranga make rimwe rivuyeho',
    'investor.deal.more_notes': 'Amafaranga make rimwe ryiyongereye',
    'investor.checkout.title': 'Kwishyura',
    'investor.checkout.done': 'Byarangiye',
    'investor.checkout.deal_line': 'Inyungu {rate}% · amezi {count}',
    'investor.checkout.closes_in': 'BIRAFUNGA MURI',
    'investor.checkout.amount': 'AMAFARANGA USHORA',
    'investor.checkout.units_each_one':
        '{count} × amafaranga make ashobora gushorwa ya {price}',
    'investor.checkout.units_each_other':
        '{count} × amafaranga make ashobora gushorwa ya {price}',
    'investor.checkout.expected_return': 'Inyungu iteganyijwe ({rate}%)',
    'investor.plus.fee': 'Amafaranga ku nyungu',
    'investor.plus.fee_label': 'Amafaranga ku nyungu · {rate}',
    'investor.plus.fee_rate': '{rate}% ({tier})',
    'investor.plus.fee_note':
        "Akatwa ku nyungu zawe gusa, ntabwo akatwa ku gishoro cyawe. Iki gipimo ntigihinduka kuri iyi nyandiko y'umwenda.",
    'investor.plus.no_fee':
        'Nta mafaranga akurwa ku nyungu zawe: uhabwa {rate}% yose.',
    'investor.plus.tier.none': 'Nta mafaranga',
    'investor.plus.tier.standard': 'Isanzwe',
    'investor.plus.tier.bronze': 'Umuringa',
    'investor.plus.tier.silver': 'Ifeza',
    'investor.plus.tier.gold': 'Zahabu',
    'investor.plus.tier.platinum': 'Platine',
    'investor.plus.tier.diamond': 'Diyama',
    'investor.checkout.maturity_value': 'Agaciro ku iherezo · {date}',
    'investor.checkout.wallet': 'Ikofi',
    'investor.checkout.wallet_available': 'Ahari: {amount}',
    'investor.checkout.pay_with': 'Ishyura ukoresheje',
    'investor.checkout.wallet_line': '{wallet} · {amount} bihari',
    'investor.checkout.insufficient':
        'Amafaranga arenze ayo ufite ku ikofi. Shyira amafaranga ku ikofi cyangwa ugabanye umubare.',
    'investor.checkout.deposit': 'Shyiraho',
    'investor.checkout.disclosure': "IKIGUZI N'INGARUKA",
    'investor.checkout.acknowledge':
        "Kwishyura byemeza ko wasomye inyandiko isobanura iyi nyandiko y'umwenda ({version}).",
    'investor.checkout.refusal.TRADE_BELOW_MINIMUM':
        'Shora nibura amafaranga make ashobora gushorwa.',
    'investor.checkout.refusal.INSUFFICIENT_AVAILABLE_FUNDS':
        'Amafaranga arenze ayo ufite ku ikofi. Shyira amafaranga ku ikofi cyangwa ugabanye umubare.',
    'investor.checkout.refusal.EXPOSURE_LIMIT':
        'Ibyo birenze urugero rwawe rwo gushora. Gabanya umubare.',
    'investor.checkout.refusal.NOTE_INELIGIBLE':
        'Iri shoramari ntirigishobora kugurwa.',
    'investor.checkout.refusal.RESERVATION_EXPIRED':
        'Amafaranga wari wabitse yarekuwe. Reba umubare wongere wemeze.',
    'investor.checkout.refusal.RESTRICTION_ACTIVE':
        "Gushora byahagaritswe kuri iyi konti. Vugana n'ubufasha.",
    'investor.checkout.refusal.VERSION_CONFLICT':
        'Amabwiriza yahindutse urimo gusoma. Yongere uyasome wemeze.',
    'investor.checkout.processing': 'Biremezwa…',
    'investor.checkout.confirm': 'Ishyura {amount}',
    'investor.checkout.fine_print':
        'Amafaranga ahita yiyemezwa · Inyungu iteganyijwe, ntisezeranyijwe',
    'investor.checkout.confirmed': 'Ishoramari ryemejwe',
    'investor.checkout.confirmed_body_before': 'Washoye',
    'investor.checkout.confirmed_body_after':
        'muri {name}. Ubu biri mu ishoramari ryawe.',
    'investor.checkout.expected_return_plain': 'Inyungu iteganyijwe',
    'investor.checkout.maturity_value_plain': 'Agaciro ku iherezo',
    'investor.checkout.maturity_date': "Itariki y'iherezo",
    'investor.checkout.transaction_id': "Nimero y'igikorwa",
    'investor.checkout.reference': 'Indango',
    'investor.checkout.view_receipt': 'Reba inyemezabwishyu',
    'investor.checkout.view_portfolio': 'Reba mu ishoramari ryawe',
    'investor.checkout.explore': 'Reba andi mahirwe',
    'investor.updates.status.healthy': 'Bimeze neza',
    'investor.updates.status.watch': 'Birakurikiranwa',
    'investor.updates.net': 'isigaye',
    'investor.updates.none': 'Nta raporo ya buri kwezi iratangazwa.',
    'investor.updates.parsed_audited': 'Inyandiko yasesenguwe · yagenzuwe',
    'investor.updates.show_more': 'Reba ibindi',
    'investor.updates.show_less': 'Reba bike',
    'investor.updates.sheet_label': 'Raporo ya {month}',
    'investor.updates.verified_report': "Raporo y'ukwezi yemejwe",
    'investor.updates.audited_by': 'Yagenzuwe aho ikigo gikorera na {name}',
    'investor.updates.licence_verified': '{licence} · byemejwe ku wa {date}',
    'investor.updates.financials': "IMARI Y'UKU KWEZI",
    'investor.updates.inflow': 'IBYINJIYE',
    'investor.updates.outflow': 'IBYASOHOTSE',
    'investor.updates.verified': 'BYEMEJWE',
    'investor.updates.from_statements': 'biva ku nyandiko za banki na MoMo',
    'investor.updates.net_month': "Isigaye y'ukwezi",
    'investor.updates.from_business': 'BIVUYE KU KIGO',
    'investor.updates.auditor_note': 'ICYO UMUGENZUZI AVUGA',
    'investor.updates.proof_photos': "AMAFOTO Y'IBIMENYETSO",
    'investor.updates.open_photo': 'Fungura ifoto: {caption}',
    'investor.updates.required_shot': 'Ifoto isabwa',
    'investor.updates.added_by_auditor': "Yongewemo n'umugenzuzi",
    'investor.updates.gps': 'AHO BYAFATIWE (GPS)',
    'investor.updates.captured': 'YAFASHWE',
    'investor.updates.camera_only':
        "Yafashwe ako kanya na kamera y'umugenzuzi wa Rozine · kohereza biva mu bubiko byahagaritswe",
    'investor.updates.photo_previous': 'Ifoto ibanza',
    'investor.updates.photo_next': 'Ifoto ikurikira',
    'investor.audit.kicker': 'Byagenzuwe mu bwigenge · {standard}',
    'investor.audit.kicker_plain': 'Byagenzuwe mu bwigenge',
    'investor.audit.verified_line': '{licence} · byemejwe ku wa {date}',
    'investor.audit.view': 'Reba',
    'investor.audit.hide': 'Hisha',
    'investor.audit.standard': 'Igipimo',
    'investor.audit.partner': 'Umugenzuzi',
    'investor.audit.licence': 'Kwiyandikisha muri ICPAR',
    'investor.audit.cash': 'Amafaranga / MoMo yabonetse',
    'investor.audit.inventory': "Ibarura ry'icyitegererezo cy'ibicuruzwa",
    'investor.audit.units': 'Ibintu {count}',
    'investor.audit.variance': "Itandukaniro n'ibipimo",
    'investor.audit.digest': 'Ikimenyetso cya raporo',
    'investor.audit.photos': "AMAFOTO Y'IGENZURA AFITE AHO YAFATIWE",
    'investor.audit.download': "Kuramo raporo y'igenzura yasinywe (PDF)",
    'investor.audit.disclaimer':
        "Ibyagaragaye ni ukuri kwabonywe hakurikijwe uburyo bwemeranyijweho — si igitekerezo cy'igenzura. Ikimenyetso gihuza uruhushya rwa CPA, GPS n'igihe kuri iyi raporo.",
    'investor.auth.tagline': 'Igishoro cyo gukura ku bigo byunguka',
    'investor.auth.have_account': 'Usanzwe ufite konti?',
    'investor.auth.log_in': 'Injira',
    'investor.auth.new_to_rozine': 'Uri mushya kuri Rozine?',
    'investor.auth.create_account': 'Fungura konti',
    'investor.auth.new_here': 'Uri mushya hano?',
    'investor.auth.create_an_account': 'Fungura konti',
    'investor.auth.create_title': 'Fungura konti yawe',
    'investor.auth.continue': 'Komeza',
    'investor.auth.please_wait': 'Tegereza gato…',
    'investor.auth.email': 'IMEYILI',
    'investor.auth.email_placeholder': 'wowe@urugero.rw',
    'investor.auth.first_name': "IZINA RY'IDINI",
    'investor.auth.last_name': "IZINA RY'UMURYANGO",
    'investor.auth.first_placeholder': 'Robert',
    'investor.auth.last_placeholder': 'Mugisha',
    'investor.auth.entity_name': "IZINA RY'IKIGO",
    'investor.auth.entity_placeholder': 'Horizon Capital Partners',
    'investor.auth.representative': 'UHAGARARIYE',
    'investor.auth.representative_placeholder': 'Aline Uwase',
    'investor.auth.password_placeholder': 'Inyuguti 6 cyangwa zirenga',
    'investor.auth.brand_headline':
        'Bona inyungu igera kuri {max}% ushyigikira ibigo byo mu Rwanda byunguka.',
    'investor.auth.brand_point_1':
        'Buri kigo kigenzurwa na CPA wemewe na ICPAR',
    'investor.auth.brand_point_2':
        'Inyungu idahinduka ya {min}–{max}% ku gihe cyose, yishyurwa buri kwezi',
    'investor.auth.brand_point_3':
        'Gurisha imigabane yawe ku bandi bashoramari ku isoko',
    'investor.auth.type.individual': 'Umuntu ku giti cye',
    'investor.auth.type.institution': 'Ikigo',
    'investor.auth.role.individual': 'Ndi umuntu ku giti cyanjye',
    'investor.auth.role.institution': 'Ndi ikigo',
    'investor.auth.role.individual_body':
        'Shora mu izina ryawe, uhereye ku mafaranga make ashobora gushorwa ya {price}.',
    'investor.auth.role.institution_body':
        "Ikigega, SACCO, ikigo cy'ubwishingizi cyangwa isanduku y'ikigo gishora imari yacyo.",
    'investor.auth.register_head_title': 'Tangira',
    'investor.auth.login.head_title': 'Kwinjira',
    'investor.auth.login.title': 'Murakaza neza',
    'investor.auth.login.subtitle': 'Injira ucunge ishoramari ryawe.',
    'investor.auth.login.method': 'Uburyo bwo kwinjira',
    'investor.auth.login.tab_password': "Ijambo ry'ibanga",
    'investor.auth.login.tab_pin': 'PIN',
    'investor.auth.login.id': 'IMEYILI CYANGWA TELEFONI',
    'investor.auth.login.password': "IJAMBO RY'IBANGA",
    'investor.auth.login.pin': "PIN Y'IMIBARE 4",
    'investor.auth.login.use_pin': 'Koresha PIN aho',
    'investor.auth.login.use_password': "Koresha ijambo ry'ibanga aho",
    'investor.auth.login.use_pin_short': 'Koresha PIN',
    'investor.auth.login.use_password_short': "Koresha ijambo ry'ibanga",
    'investor.auth.login.pin_note':
        'Nta OTP isabwa iyo winjiye ukoresheje PIN.',
    'investor.intro.head_title': 'Murakaza neza',
    'investor.intro.skip': 'Simbuka',
    'investor.intro.back': 'Subira inyuma',
    'investor.intro.next': 'Komeza',
    'investor.intro.start': 'Tangira',
    'investor.intro.slide': 'igice',
    'investor.intro.slide_of': '{index} kuri {count}',
    'investor.intro.audit.title': "Buri kigo kigenzurwa mbere y'uko ukibona.",
    'investor.intro.audit.body':
        "Rozine ishyira ku rutonde gusa ibigo byatsinze igenzura ryigenga — si amanota y'inguzanyo, ni igenzura nyaryo.",
    'investor.intro.audit.point_1':
        "CPA wemewe na ICPAR agenzura ibitabo by'imari kandi agasura aho ikigo gikorera.",
    'investor.intro.audit.point_2':
        "Imyaka itanu y'ubucuruzi bwunguka, n'inyungu ya 10% idahagarara.",
    'investor.intro.audit.point_3':
        'Raporo za buri kwezi zikomeza kuza igihe amafaranga yawe ashowe.',
    'investor.intro.rate.title':
        'Inyungu idahinduka ya {min}–{max}%, yishyurwa buri kwezi.',
    'investor.intro.rate.body':
        "Umenya inyungu yose mbere yo kwiyemeza. Nta nyungu y'inyungu, nta gipimo gihinduka, nta kiguzi gikurwaho mbere.",
    'investor.intro.rate.point_1':
        "Igihe kiri hagati y'amezi {term_min} na {term_max}, byishyurwa buri kwezi.",
    'investor.intro.rate.point_2':
        "Igipimo gishyirwaho hakurikijwe amanota y'imbere y'ikigo n'igihe, kandi ntigihinduka.",
    'investor.intro.rate.point_3':
        'Uhereye ku mafaranga make ashobora gushorwa ya {price}, mu bigo byinshi uko ushaka.',
    'investor.intro.exit.title': 'Ukeneye amafaranga yawe kare? Yagurishe.',
    'investor.intro.exit.body':
        "Gurisha inyandiko zawe z'umwenda ku bandi bashoramari ku isoko — bihuzwa mu masegonda ku giciro gikwiye, cyangwa uzishyire ku isoko ushyireho igiciro cyawe.",
    'investor.intro.exit.point_1':
        "Bihuzwa n'ibiciro bisanzweho kandi byishyurwa ku ikofi yawe.",
    'investor.intro.exit.point_2':
        'Shyiraho igiciro fatizo kugira ngo bitagurishwa munsi yacyo.',
    'investor.intro.exit.point_3':
        'Gurisha igice kimwe, ibisigaye bikomeze kunguka.',
    'investor.signup.progress': 'Aho kwiyandikisha bigeze',
    'investor.signup.step_label': 'Intambwe {step} kuri {count} · {type}',
    'investor.signup.create': 'Fungura konti',
    'investor.signup.identity.head_title': 'Umwirondoro',
    'investor.signup.identity.title': 'Umwirondoro',
    'investor.signup.identity.title_institution': "Amakuru y'ikigo",
    'investor.signup.identity.account_type': 'UBWOKO BWA KONTI',
    'investor.signup.identity.type_individual': 'Umuntu ku giti cye',
    'investor.signup.identity.type_institution': 'Ikigo · Plus',
    'investor.signup.identity.institution_name': "IZINA RY'IKIGO",
    'investor.signup.identity.contact_person': 'UWO KUVUGANA NA WE',
    'investor.signup.identity.address': 'ADERESI / AHO GIHEREREYE',
    'investor.signup.identity.address_placeholder':
        'KN 4 Ave, Nyarugenge, Kigali',
    'investor.signup.identity.company_code': "NIMERO Y'IKIGO MURI RDB",
    'investor.signup.identity.company_code_hint':
        "Nimero y'imibare 9 iri ku cyemezo cya RDB",
    'investor.signup.identity.id_type': "UBWOKO BW'INDANGAMUNTU",
    'investor.signup.identity.id_number':
        "NIMERO Y'INDANGAMUNTU / PASIPORO / URUHUSHYA",
    'investor.signup.identity.id_hint':
        "Nk'uko yanditse ku cyangombwa wahisemo",
    'investor.signup.id.national_id': 'Indangamuntu',
    'investor.signup.id.passport': 'Pasiporo',
    'investor.signup.id.drivers_license': 'Uruhushya rwo gutwara',
    'investor.signup.id_placeholder.national_id': '1 1990 8 0012345 6 78',
    'investor.signup.id_placeholder.passport': 'PC1234567',
    'investor.signup.id_placeholder.drivers_license': 'RA-0123456',
    'investor.signup.address.head_title': 'Aderesi',
    'investor.signup.address.title': 'Aderesi',
    'investor.signup.address.country': 'IGIHUGU',
    'investor.signup.address.province': 'INTARA',
    'investor.signup.address.district': 'AKARERE',
    'investor.signup.address.sector': 'UMURENGE',
    'investor.signup.address.cell': 'AKAGARI',
    'investor.signup.address.province_placeholder': 'Umujyi wa Kigali',
    'investor.signup.address.district_placeholder': 'Gasabo',
    'investor.signup.address.sector_placeholder': 'Kimironko',
    'investor.signup.address.cell_placeholder': 'Bibare',
    'investor.signup.contact.head_title': 'Uko wabonwa',
    'investor.signup.contact.title': 'Uko wabonwa',
    'investor.signup.contact.email': 'IMEYILI',
    'investor.signup.contact.phone': 'NIMERO YA TELEFONI',
    'investor.signup.contact.country_code': "Kode y'igihugu",
    'investor.signup.security.head_title': 'Rinda konti yawe',
    'investor.signup.security.title': 'Rinda konti yawe',
    'investor.signup.security.subtitle':
        "Kora PIN y'imibare 4, cyangwa ijambo ry'ibanga ry'inyuguti 6 cyangwa zirenga.",
    'investor.signup.security.pin': 'PIN',
    'investor.signup.security.password': "Ijambo ry'ibanga",
    'investor.signup.security.password_placeholder': 'Nibura inyuguti 6',
    'investor.signup.payment.head_title': 'Uburyo bwo kwishyura',
    'investor.signup.payment.title': 'Uburyo bwo kwishyura',
    'investor.signup.payment.subtitle':
        'Huza uburyo bwo gushyira amafaranga ku ikofi. Tubyemeza dukoresheje OTP.',
    'investor.signup.payment.mtn': 'MTN Mobile Money',
    'investor.signup.payment.airtel': 'Airtel Money',
    'investor.signup.payment.bank': 'Konti ya banki',
    'investor.signup.payment.otp': "Kode y'ikoreshwa rimwe",
    'investor.signup.payment.otp_placeholder': 'Andika OTP',
    'investor.signup.payment.send_otp': 'Ohereza OTP',
    'investor.signup.payment.otp_sent':
        "✓ OTP yoherejwe · andika kode y'imibare 6 wemeze",
    'investor.signup.agree.head_title': 'Suzuma wemere',
    'investor.signup.agree.title': 'Suzuma wemere',
    'investor.signup.agree.terms_before': 'Gukomeza bisobanura ko wemeye',
    'investor.signup.agree.terms': "Amabwiriza n'Amategeko ya Rozine",
    'investor.signup.agree.privacy_before': 'na',
    'investor.signup.agree.privacy': 'Itangazo ku Ibanga',
    'investor.signup.agree.privacy_after': '.',
    'investor.kyc.progress': 'Aho igenzura rigeze',
    'investor.kyc.kicker_identity': "IGENZURA RY'UMWIRONDORO",
    'investor.kyc.kicker_business': "IGENZURA RY'UMWIRONDORO KU BUCURUZI",
    'investor.kyc.kicker_auditor': "IGENZURA RY'UMWIRONDORO KU MUGENZUZI",
    'investor.kyc.kicker_entity': "IGENZURA RY'IKIGO",
    'investor.kyc.personal.title': 'Amakuru bwite',
    'investor.kyc.personal.subtitle':
        'Tugenzura buri mushoramari kugira ngo urubuga rugire umutekano kandi rwubahirize amategeko.',
    'investor.kyc.document.title': 'Emeza indangamuntu yawe',
    'investor.kyc.document.subtitle':
        "Hitamo ubwoko bw'icyangombwa wohereze amafoto agaragara neza.",
    'investor.kyc.review.title': 'Birasuzumwa',
    'investor.kyc.review.subtitle':
        'Amakuru yawe ari mu itsinda ryacu rishinzwe kubahiriza amategeko. Tuzakumenyesha umwirondoro wawe nimara kwemezwa.',
    'investor.kyc.liveness.title': 'Kwemeza ko uri muzima',
    'investor.kyc.liveness.subtitle':
        'Ifoto yawe yihuse yemeza ko ari wowe koko.',
    'investor.kyc.entity.title': "Igenzura ry'ikigo",
    'investor.kyc.entity.subtitle':
        "Tugenzura ikigo mu mategeko mbere y'uko hagira igishoro cyiyemezwa.",
    'investor.kyc.representative.title': 'Uhagarariye wemewe',
    'investor.kyc.representative.subtitle':
        "Umuntu uzakora ishoramari mu izina ry'ikigo.",
    'investor.kyc.declarations.title': "Inkomoko y'amafaranga n'amatangazo",
    'investor.kyc.declarations.subtitle': 'Birasabwa mbere yo gutangiza manda.',
    'investor.kyc.country': 'IGIHUGU UTUYEMO',
    'investor.kyc.dob': "ITARIKI Y'AMAVUKO",
    'investor.kyc.dob_placeholder': 'UU / UK / UMWAKA',
    'investor.kyc.dob_hint':
        'Hitamo itariki wavukiyeho. Ugomba kuba ufite nibura imyaka 18.',
    'investor.kyc.id_number': "NIMERO Y'INDANGAMUNTU",
    'investor.kyc.upload_front': 'Ohereza imbere',
    'investor.kyc.upload_back': 'Ohereza inyuma',
    'investor.kyc.uploaded_front': 'Imbere hoherejwe',
    'investor.kyc.uploaded_back': 'Inyuma hoherejwe',
    'investor.kyc.selfie': 'Kanda ufate ifoto yawe',
    'investor.kyc.selfie_done': 'Ifoto yafashwe',
    'investor.kyc.upload_passport': "Ohereza urupapuro rw'ifoto rwa pasiporo",
    'investor.kyc.uploaded_passport':
        "Urupapuro rw'ifoto rwa pasiporo rwoherejwe",
    'investor.kyc.licence.title': 'Uruhushya rwawe rwa ICPAR',
    'investor.kyc.licence.subtitle':
        "Rozine igenzura uruhushya rwawe hamwe n'indangamuntu yawe, ku buryo kwemezwa rimwe bikugira Umufatanyabikorwa mu igenzura.",
    'investor.kyc.licence.number': "Nimero y'uruhushya",
    'investor.kyc.licence.number_placeholder': 'ICPAR-2024-0000',
    'investor.kyc.licence.expires_on': 'Itariki uruhushya ruzarangiriraho',
    'investor.kyc.licence.upload': 'Ohereza icyemezo cyawe cya ICPAR',
    'investor.kyc.licence.uploaded': 'Icyemezo cyoherejwe',
    'investor.kyc.licence.certificate': 'Icyemezo cya ICPAR',
    'investor.kyc.replace': 'Kanda usimbuze',
    'investor.kyc.view_upload': 'Reba {slot}',
    'investor.kyc.selfie_slot': 'ifoto yawe',
    'investor.kyc.slot.front': 'imbere',
    'investor.kyc.slot.back': 'inyuma',
    'investor.kyc.slot.passport': "urupapuro rw'ifoto",
    'investor.kyc.dob_invalid': "Andika itariki y'amavuko nyayo.",
    'investor.kyc.dob_minor':
        'Ugomba kuba ufite nibura imyaka 18 kugira ngo ushore imari.',
    'investor.kyc.id_hint.national_id': 'Imibare 16 iri ku ndangamuntu yawe.',
    'investor.kyc.id_hint.passport':
        "Inyuguti cyangwa imibare 6 kugeza kuri 12, nk'uko biri ku rupapuro rw'ifoto.",
    'investor.kyc.id_invalid.national_id':
        "Andika nimero y'imibare 16 iri ku ndangamuntu.",
    'investor.kyc.id_invalid.passport':
        'Andika nimero ya pasiporo, inyuguti cyangwa imibare 6 kugeza kuri 12.',
    'investor.kyc.entity_type': "UBWOKO BW'IKIGO",
    'investor.kyc.entity.fund': "Ikigega cy'ishoramari",
    'investor.kyc.entity.sacco': 'SACCO',
    'investor.kyc.entity.treasury': "Isanduku y'ikigo",
    'investor.kyc.entity.insurer': "Ikigo cy'ubwishingizi",
    'investor.kyc.entity.pension': "Ikigega cy'izabukuru",
    'investor.kyc.entity.other': 'Ibindi',
    'investor.kyc.company_code': "NIMERO Y'IKIGO MURI RDB",
    'investor.kyc.incorporated': 'IGIHE CYASHINZWE',
    'investor.kyc.incorporated_placeholder': 'UK / UMWAKA',
    'investor.kyc.certificate': 'Ohereza icyemezo',
    'investor.kyc.certificate_done': 'Icyemezo cyoherejwe',
    'investor.kyc.certificate_hint': "Icyemezo cy'ishingwa · PDF cyangwa ifoto",
    'investor.kyc.rep_name': 'AMAZINA YOSE',
    'investor.kyc.rep_role': 'INSHINGANO',
    'investor.kyc.rep_role_placeholder': 'Ushinzwe isanduku',
    'investor.kyc.rep_id': "NIMERO Y'INDANGAMUNTU CYANGWA PASIPORO",
    'investor.kyc.resolution': "Ohereza icyemezo cy'inama y'ubutegetsi",
    'investor.kyc.resolution_done': "Icyemezo cy'inama y'ubutegetsi cyoherejwe",
    'investor.kyc.resolution_hint':
        'Icyemezo cyemerera uyu muntu kwiyemeza igishoro',
    'investor.kyc.rep_liveness': 'Kwemeza ko uhagarariye ari muzima',
    'investor.kyc.source': "INKOMOKO NYAMUKURU Y'AMAFARANGA",
    'investor.kyc.funds.operations': "Imari y'ikigo ubwacyo",
    'investor.kyc.funds.member_savings': "Ubwizigame bw'abanyamuryango",
    'investor.kyc.funds.investment_returns': "Igishoro gicungwa cy'abakiriya",
    'investor.kyc.funds.premiums': "Impano y'igishoro",
    'investor.kyc.funds.contributions': "Imisanzu y'izabukuru",
    'investor.kyc.funds.other': 'Ibindi',
    'investor.kyc.commitment': 'ISHORAMARI RITEGANYIJWE MU MWAKA',
    'investor.kyc.commitment_hint':
        'Ni ikigereranyo gusa — ishoramari nyaryo urishyiraho muri porogaramu.',
    'investor.kyc.aml':
        "Nemeza ko ba nyir'ikigo nyakuri bagaragajwe kandi ko amafaranga atavuye mu byaha.",
    'investor.kyc.target':
        "Numva ko inyungu ya Rozine Plus ari intego, atari isezerano, ko inyandiko z'umwenda zibikwa mu izina ry'ikigo, kandi ko Rozine idafata igishoro mu mari yayo.",
    'investor.kyc.check.title': 'Reba amakuru yawe',
    'investor.kyc.check.subtitle':
        'Ibi ni byose wohereza kugira ngo bigenzurwe. Kosora ibitari byo, hanyuma wohereze.',
    'investor.kyc.check.continue': 'Reba amakuru yanjye',
    'investor.kyc.check.edit': 'Hindura',
    'investor.kyc.check.edit_step': 'Hindura {step}',
    'investor.kyc.check.uploaded': 'Byoherejwe',
    'investor.kyc.check.missing': 'Ntibiroherezwa',
    'investor.kyc.check.front': "Imbere h'indangamuntu",
    'investor.kyc.check.back': "Inyuma h'indangamuntu",
    'investor.kyc.check.passport': "Ipaji y'ifoto ya pasiporo",
    'investor.kyc.check.selfie': 'Ifoto yawe (selfie)',
    'investor.kyc.check.licence_certificate': "Icyemezo cy'uruhushya rwa ICPAR",
    'investor.kyc.check.certificate': "Icyemezo cy'iyandikwa",
    'investor.kyc.check.resolution': "Icyemezo cy'inama y'ubutegetsi",
    'investor.kyc.check.declarations': 'Ibyemezo',
    'investor.kyc.check.confirmed': 'Byombi byemejwe',
    'investor.kyc.check.not_confirmed': 'Ntibiremezwa',
    'investor.kyc.submit': 'Ohereza kugira ngo bigenzurwe',
    'investor.kyc.previous': 'Intambwe ibanza',
    'investor.kyc.submitted_notice':
        'Amakuru yawe ari mu itsinda ryacu rishinzwe kubahiriza amategeko. Tuzakumenyesha nibamara kuyasuzuma.',
    'investor.kyc.requested.title': 'Compliance irabasaba guhindura',
    'investor.kyc.requested.still_editable':
        'Hindura ibi, hanyuma wongere wohereze. Ushobora no guhindura ikindi gisubizo.',
    'investor.kyc.rejected_notice':
        'Itsinda rishinzwe kubahiriza amategeko ntiryashoboye kwemeza aya makuru: {reason}. Yakosore wongere uyohereze.',
    'investor.kyc.verifying': 'Turimo kugenzura umwirondoro wawe…',
    'investor.kyc.verifying_entity': 'Turimo kugenzura ikigo…',
    'investor.verified.title': 'Wemejwe',
    'investor.verified.body':
        'Murakaza neza kuri Rozine. Ikofi yawe yiteguye kandi amahirwe {count} yemejwe aragutegereje.',
    'investor.verified.kyc': 'IMITERERE YA KYC',
    'investor.verified.verified': 'Byemejwe',
    'investor.verified.wallet': 'IKOFI',
    'investor.verified.cta': 'Tangira kureba',
    'investor.health.healthy': 'Bimeze neza',
    'investor.health.watch': 'Birakurikiranwa',
    'investor.health.arrears': 'Birarimo ibirarane',
    'investor.health.frozen': 'Byahagaritswe',
    'investor.health.defaulted': 'Ntibyishyuwe',
    'investor.health.matured': 'Byarangiye',
    'perk.offer.percent':
        'Igabanyirizwa rya {percent}%, kugeza kuri {max} buri gihe',
    'perk.offer.fixed': 'Igabanyirizwa rya {amount}',
    'perk.uses': 'Inshuro {count} ku kwezi',
    'perk.notice':
        'Inyungu y’umukiriya ni igabanyirizwa ritangwa n’ikigo. Ntabwo ari igice cy’inyungu yawe kandi ntigabanya ibyago by’ishoramari.',
    'perk.deal.title': 'Inyungu y’umushoramari',
    'perk.deal.none': 'Nta nyungu y’umushoramari',
    'perk.deal.ended': 'Iyi nyungu yarangiye.',
    'perk.step.title': 'Inyungu y’umushoramari (si itegeko)',
    'perk.step.intro':
        "Ha abashoramari bawe igabanyirizwa ku bicuruzwa bigera kuri 5. Buri wese ufite umugabane abona inyungu imwe. CPA wawe arayemeza mu isura, hanyuma ntihinduka mu gihe cyose cy’inyandiko y'umwenda.",
    'perk.step.no_direct_site':
        'Ikigo gusa CPA yemeje ko kigurisha abantu ku giti cyabo ahantu hemejwe ni cyo gishobora gutanga inyungu.',
    'perk.step.barred':
        'Inyungu yabanje yarangiye kubera ibirego, bityo uku gushaka igishoro ntigushobora kuyitanga.',
    'perk.step.confirmed':
        'Byemejwe na CPA wawe. Biri muri prospectus kandi ntibishobora guhinduka.',
    'perk.step.awaiting':
        'Bitegereje ko CPA wawe abyemeza mu isura. Ntushobora gusinya prospectus mbere y’uko abyemeza, keretse ukuyeho inyungu.',
    'perk.step.kind': 'Ubwoko bw’igabanyirizwa',
    'perk.step.kind.percent': 'Ijanisha',
    'perk.step.kind.fixed': 'Amafaranga ahamye',
    'perk.step.percent': 'Ijanisha (1 kugeza 100)',
    'perk.step.max_per_use': 'Igabanyirizwa ntarengwa buri gihe (RWF)',
    'perk.step.fixed_amount': 'Amafaranga agabanywa (RWF)',
    'perk.step.items': 'Ibicuruzwa cyangwa serivisi, n’igiciro gisanzwe',
    'perk.step.item_name': 'Igicuruzwa {number}',
    'perk.step.item_price': 'Igiciro gisanzwe (RWF)',
    'perk.step.remove_item': 'Kuraho igicuruzwa {number}',
    'perk.step.add_item': 'Ongeraho igicuruzwa',
    'perk.step.uses': 'Inshuro ku kwezi kuri buri wese',
    'perk.step.affordability': 'Isuzuma ry’ubushobozi',
    'perk.step.passes': 'Birashoboka: iyi nyungu iremewe.',
    'perk.step.fails':
        'Birahenze cyane: gabanya igabanyirizwa, ntarengwa cyangwa inshuro ku kwezi.',
    'perk.step.worst_case':
        'Ibibi kurusha {worst} ku kwezi (abagera kuri {holders}), ugereranyije na ntarengwa ya {limit}.',
    'perk.step.remove': 'Kuraho inyungu',
    'perk.step.save': 'Bika inyungu',
    'perk.step.saving': 'Birabikwa…',
    'auditor.perks.title': 'Inyungu y’umushoramari',
    'auditor.perks.intro':
        'Genzura ibicuruzwa n’ibiciro bisanzwe hamwe na nyir’ikigo, hanyuma wemeze ukoresheje kode ya authenticator. Inyungu yemejwe ntihinduka.',
    'auditor.perks.status.draft': 'Bigutegereje',
    'auditor.perks.status.confirmed': 'Byemejwe',
    'auditor.perks.status.ended': 'Byarangiye',
    'auditor.perks.item': '{name}: igiciro gisanzwe {price}',
    'auditor.perks.confirm_intro':
        'Andika kode y’imibare 6 ya authenticator kugira ngo wemeze.',
    'auditor.perks.code': 'Kode ya authenticator',
    'auditor.perks.confirm': 'Emeza inyungu',
    'auditor.perks.confirming': 'Biremezwa…',
    'auditor.perks.not_eligible':
        'Nta hantu hemejwe hagurisha abantu ku giti cyabo; banza ushyireho aho hantu.',
    'auditor.perks.not_found':
        'Iyi nyungu yakuweho. Ongera ufungure urupapuro.',
    'auditor.perks.failed': 'Inyungu ntiyashoboye kwemezwa. Ongera ugerageze.',
    'perk.counter.title': 'Kode zo kuri kontwari',
    'perk.counter.back': 'Subira ku mwirondoro',
    'perk.counter.back_counter': 'Subira kuri kode',
    'perk.counter.intro':
        "Capa kode ya buri hantu mucururiza abantu muyimanike hafi y'aho bishyurira. Abashoramari bayisikana na porogaramu ya Rozine kugira ngo bakoreshe inyungu yabo.",
    'perk.counter.live': 'Inyungu zikoreshwa',
    'perk.counter.none': 'Nta nyungu iremezwa.',
    'perk.counter.guide': "Capa amabwiriza y'umucungamari",
    'perk.counter.no_locations':
        'Nta hantu ho gucururiza abantu haremezwa. Umugenzuzi wanyu yemeza buri hantu igihe asuye.',
    'perk.counter.no_code': 'Aha hantu nta kode ya kontwari harabona.',
    'perk.counter.create': 'Kora kode ya kontwari',
    'perk.counter.code_alt': 'Kode ya kontwari ya {label}',
    'perk.counter.issued': 'Yatanzwe {date}',
    'perk.counter.print': 'Capa',
    'perk.counter.replace': 'Simbuza kode',
    'perk.counter.replace_confirm': 'Yego, yisimbuze',
    'perk.counter.replace_warning':
        'Simbuza kode ari uko iya kera yatakaye cyangwa yiganywe. Iya kera ihita ihagarara.',
    'perk.guide.heading': 'Uko wakira umushoramari wa Rozine',
    'perk.guide.step1':
        "Umukiriya asikana kode iri hafi y'aho bishyurira akoresheje porogaramu ya Rozine.",
    'perk.guide.step2':
        "Telefoni ye ihinduka icyatsi ikerekana inyungu, itariki y'uyu munsi n'isaha igenda. Ifoto ya ecran ntigenda.",
    'perk.guide.step3': "Mugabanyirize nk'uko bigaragara kuri ecran.",
    'perk.guide.step4':
        'Kanda « Igabanywa ryakozwe » kuri telefoni ye, cyangwa umusabe abikore.',
    'perk.guide.questions': 'Ufite ikibazo? Hamagara {phone}.',
    'perk.guide.questions_none': "Ufite ikibazo? Baza nyir'ubucuruzi.",
    'perk.scan.title': 'Koresha inyungu',
    'perk.scan.back': 'Subira inyuma',
    'perk.scan.none': "Ubu nta nyandiko y'umwenda ufite ifite inyungu.",
    'perk.scan.left': 'Hasigaye {left} kuri {count} uku kwezi',
    'perk.scan.camera': 'Kamera yo gusikana kode',
    'perk.scan.start': 'Sikana kode ya kontwari',
    'perk.scan.check_in': 'Koresha inyungu yanjye',
    'perk.scan.checking': 'Turagenzura…',
    'perk.scan.choose': 'Ni iyihe nyungu ushaka gukoresha?',
    'perk.scan.refused.code':
        'Iyi kode ntigikora. Saba umucungamari kode iriho ubu.',
    'perk.scan.refused.far':
        'Ugomba kuba uri aha hantu kugira ngo ukoreshe inyungu. Egera hanyuma wongere ugerageze.',
    'perk.scan.refused.not_held':
        "Nta nyandiko y'umwenda ufite ifite inyungu kuri ubu bucuruzi.",
    'perk.scan.refused.no_uses':
        "Wakoresheje inshuro zose z'uku kwezi. Zigaruka ku itariki ya 1.",
    'perk.scan.refused.paused': "Iyi nyungu yahagaritswe by'agateganyo.",
    'perk.scan.refused.location':
        'Ntitwashoboye kubona aho uri. Fungura location kuri uru rubuga wongere ugerageze.',
    'perk.scan.refused.camera':
        'Ntitwashoboye gufungura kamera. Emera kamera wongere ugerageze.',
    'perk.scan.refused.not_ours': 'Iyi si kode ya Rozine.',
    'perk.scan.refused.other': 'Habaye ikibazo. Ongera ugerageze.',
    'perk.use.title': "Inyungu y'umushoramari",
    'perk.use.count': 'Inshuro ya {number} kuri {count} uku kwezi',
    'perk.use.clock': 'Isaha igenda',
    'perk.use.cashier': 'Mucungamari: tanga iri gabanywa, hanyuma ukande hasi.',
    'perk.use.apply': 'Igabanywa ryakozwe',
    'perk.use.applied': 'Igabanywa ryakozwe. Murakoze!',
    'perk.use.done': 'Byarangiye',
    'perk.counter.open': "Kode z'inyungu kuri kontwari",
    'perk.scan.open': 'Koresha inyungu kuri kontwari',
    'perk.scan.paused': "Yahagaritswe by'agateganyo",
    'perk.scan.refused.barred':
        "Ubu ntushobora gukoresha inyungu nyuma y'ibirego bitemewe.",
    'perk.claim.open': 'Inyungu ntiyubahirijwe?',
    'perk.claim.title': 'Inyungu ntiyubahirijwe',
    'perk.claim.intro':
        'Bimenyekanishe niba umucungamari yanze kugabanya. Ushobora kubimenyekanisha kugeza {time}.',
    'perk.claim.note': 'Icyitonderwa (si ngombwa)',
    'perk.claim.send': 'Bimenyekanishe',
    'perk.claim.failed': 'Ntibyoherejwe. Ongera ugerageze.',
    'perk.log.title': 'Inshuro wakoresheje',
    'perk.log.open': 'Fungura',
    'perk.log.status.open': 'Irafunguye',
    'perk.log.status.applied': 'Yakozwe',
    'perk.log.status.not_closed': 'Ntiyafunzwe',
    'perk.log.status.claimed': 'Yaregewe',
    'perk.log.status.restored': 'Yagaruwe',
    'perk.log.status.upheld': 'Byemejwe',
    'perk.log.status.not_upheld': 'Ntibyemejwe',
    'perk.log.explain.open': 'Iyi nshuro iracyafunguye.',
    'perk.log.explain.not_closed':
        'Umucungamari ntiyakanze « Igabanywa ryakozwe », kandi amasaha 2 yo kubimenyekanisha yarashize.',
    'perk.log.explain.claimed':
        'Wamenyekanishije iyi nshuro. Yanditswe kandi umugenzuzi azayigenzura ku isura itaha.',
    'perk.log.explain.restored':
        'Wamenyekanishije iyi nshuro, kandi yagusubijwe.',
    'perk.log.explain.upheld': 'Umugenzuzi yemeje ikirego cyawe.',
    'perk.log.explain.not_upheld': 'Umugenzuzi ntiyemeje ikirego cyawe.',
    'perk.owner.title': 'Inshuro inyungu yakoreshejwe',
    'perk.owner.month': 'Ukwezi',
    'perk.owner.paused':
        "Inyungu yanyu yahagaritswe nyuma y'ibirego by'abashoramari batatu uku kwezi. Umugenzuzi wanyu azayisubizaho ku isura itaha, abakozi bamaze gusobanurirwa kandi kode imanitse.",
    'perk.owner.totals':
        'Inshuro {uses} · {applied} zanditswe « Igabanywa ryakozwe »',
    'perk.owner.by_hour': 'Ku isaha',
    'perk.owner.by_day': 'Ku munsi',
    'perk.owner.claims': "Ibirego by'inyungu itubahirijwe",
    'perk.owner.no_claims': 'Nta kirego uku kwezi.',
    'perk.owner.claim': '{place} · {time}',
    'perk.owner.answered': 'Igisubizo: {answer}',
    'perk.owner.answer_until': 'Ushobora gusubiza kugeza {time}.',
    'perk.owner.answer_label': 'Igisubizo cyawe',
    'perk.owner.answer_hint': 'Urugero: inyemezabwishyu nimero 4471',
    'perk.owner.answer': 'Ohereza igisubizo',
    'auditor.perk_check.title': "Igenzura ry'inyungu",
    'auditor.perk_check.intro':
        'Shyira kuri buri kirego « Byemejwe » cyangwa « Ntibyemejwe », kandi urebe ko kode imanitse aho inyungu itangirwa hose.',
    'auditor.perk_check.note': 'Icyo umushoramari yanditse: {note}',
    'auditor.perk_check.no_answer': 'Ubucuruzi ntiburasubiza.',
    'auditor.perk_check.upheld': 'Byemejwe',
    'auditor.perk_check.not_upheld': 'Ntibyemejwe',
    'auditor.perk_check.paused':
        "Inyungu yahagaritswe kuva {time} nyuma y'ibirego by'abashoramari batatu.",
    'auditor.perk_check.ended':
        'Inyungu yarangiye nyuma yo guhagarikwa ubwa kabiri.',
    'auditor.perk_check.briefed': "Abakozi basobanuriwe iby'inyungu",
    'auditor.perk_check.displayed': 'Kode imanitse aho inyungu itangirwa hose',
    'auditor.perk_check.resume': 'Kuraho ihagarikwa',
    'auditor.perk_check.resume_hint':
        "Inshuro zongera gutangira ku itariki ya 1 y'ukwezi gutaha.",
    'auditor.perk_check.failed': 'Ntibyakunze. Ongera ugerageze.',
    'business.grow.wait.REPEAT_NOTE_OUTSTANDING':
        "Ubusabe bw'inguzanyo ikurikira bufungurwa nyuma yo kwishyura inyandiko y'umwenda uriho. Ubucuruzi bwishyura buri gice ku gihe bushobora kubufungura mu kwezi kwa nyuma kw'inyandiko y'umwenda.",
    'business.grow.wait.REPEAT_WAIT_LATE_REPAYMENT':
        "Igice kimwe cy'inyandiko y'umwenda iheruka cyishyuwe gitinze, bityo ubusabe bukurikira butegereza iminsi 30 nyuma yo kwishyura byose.",
    'business.grow.wait.REPEAT_WAIT_FAILED_RAISE':
        'Ubusabe buheruka ntibwuzuye ku gihe, bityo ubukurikira butegereza iminsi 60.',
    'business.grow.wait.from': 'Ushobora gusaba guhera ku wa {date}.',
    'business.apply.outcome.refused.REPEAT_NOTE_OUTSTANDING':
        "Ubusabe bukurikira bufungurwa nyuma yo kwishyura inyandiko y'umwenda uriho, cyangwa mu kwezi kwayo kwa nyuma niba buri gice cyarishyuwe ku gihe.",
    'business.apply.outcome.refused.REPEAT_WAIT_LATE_REPAYMENT':
        "Igice kimwe cy'inyandiko y'umwenda iheruka cyishyuwe gitinze, bityo ubusabe bukurikira butegereza iminsi 30 nyuma yo kwishyura byose.",
    'business.apply.outcome.refused.REPEAT_WAIT_FAILED_RAISE':
        'Ubusabe buheruka ntibwuzuye ku gihe, bityo ubukurikira butegereza iminsi 60.',
    'investor.portfolio.title': 'Ishoramari ryanjye',
    'investor.portfolio.view.label': 'Erekana nka',
    'investor.portfolio.view.list': 'Urutonde',
    'investor.portfolio.view.map': 'Ikarita',
    'investor.map.region': 'Ikarita y’ibigo byawe mu Rwanda',
    'investor.map.filters': 'Erekana ku ikarita',
    'investor.map.filter.all': 'Byose',
    'investor.map.filter.mine': 'Ibigo byanjye',
    'investor.map.filter.raising': 'Birashaka igishoro',
    'investor.map.loading': 'Ikarita irimo gufunguka…',
    'investor.map.empty.mine':
        'Nta nyandiko z’umwenda ufite mu kigo kigaragara ku ikarita.',
    'investor.map.empty.raising':
        'Nta kigo kigaragara ku ikarita kirimo gushaka igishoro ubu.',
    'investor.map.empty.all': 'Nta kigo kiri ku ikarita kugeza ubu.',
    'investor.map.cluster': 'Ibigo {count} hano. Egereza',
    'investor.map.close': 'Funga',
    'investor.map.held': 'Ufite',
    'investor.map.next_payout': 'Kwishyurwa gutaha',
    'investor.map.view_holding': 'Reba ishoramari',
    'investor.map.directions': 'Inzira',
    'investor.map.directions_to': 'Inzira ijya {site}',
    'investor.map.district_only':
        'Iki kigo cyerekana akarere gusa, si aho giherereye neza.',
    'investor.map.rate': 'Inyungu',
    'investor.map.term': 'Igihe',
    'investor.map.months': 'Amezi {count}',
    'investor.map.filled': 'Byuzuye',
    'investor.map.time_left': 'Igihe gisigaye',
    'investor.map.invest': 'Shora',
    'investor.map.invest_again': 'Shora mu gushaka igishoro gushya',
    'investor.map.prospectus': 'Soma prospectus',
    'investor.portfolio.tabs': 'Ibyo ufite',
    'investor.portfolio.tab.active': 'Bikora',
    'investor.portfolio.tab.matured': 'Byarangiye',
    'investor.portfolio.tab.secondary': 'Isoko rya kabiri',
    'investor.portfolio.tab.saved': 'Ibyo wabitse',
    'investor.portfolio.invested_line': 'Washoye RWF {amount}',
    'investor.portfolio.matures_line':
        'Birangira {date} · {made}/{total} byishyuwe',
    'investor.portfolio.details': 'Ibisobanuro',
    'investor.lot.price_paid': 'IGICIRO WISHYUYE',
    'investor.lot.per_unit': '{price} kuri buri mafaranga make',
    'investor.lot.units_held': 'AMAFARANGA MAKE UFITE',
    'investor.lot.bought_on': 'Wabiguze {date}',
    'investor.lot.received': 'IMAZE KWAKIRWA',
    'investor.lot.payments': '{made}/{total} byishyuwe',
    'investor.lot.next_payment': 'KWISHYURWA GUKURIKIRA',
    'investor.lot.no_next': 'Nta kwishyurwa gutegerejwe',
    'investor.lot.matures': 'Birangira {date}',
    'investor.lot.repaid': 'Byishyuwe byose',
    'investor.lot.schedule': 'Gahunda yo kwishyurwa',
    'investor.lot.instalment': 'Kwishyurwa {index}',
    'investor.lot.status.paid': 'Byishyuwe {date}',
    'investor.lot.status.before_purchase': 'Byahawe uwagurishije',
    'investor.lot.status.upcoming': 'Bizishyurwa {date}',
    'investor.lot.resell': 'Ongera ugurishe ku isoko',
    'investor.portfolio.bought.title': 'Byaguzwe ku isoko',
    'investor.portfolio.bought.line': {
        one: '{count} × amafaranga make kuri {price} · byaguzwe {date}',
        other: '{count} × amafaranga make kuri {price} buri kimwe · byaguzwe {date}',
    },
    'investor.portfolio.see_all': 'Reba izindi {count} ›',
    'investor.portfolio.empty.active.title': 'Nta cyo ufite ubu',
    'investor.portfolio.empty.active.body':
        "Inyandiko z'umwenda uguze zigaragara hano hamwe n'ubwishyu na raporo zazo.",
    'investor.portfolio.empty.active.awaiting':
        "Inyandiko zawe z'umwenda zizajya mu byo ufite hano zimaze gutangwa, nyuma yo kohereza amafaranga.",
    'investor.portfolio.empty.matured.title': 'Nta kintu kiri hano',
    'investor.portfolio.empty.matured.body':
        'Ibyo ufite muri iki cyiciro bizagaragara hano.',
    'investor.portfolio.empty.secondary.title': 'Nta kintu kiri hano',
    'investor.portfolio.empty.secondary.body':
        'Ibyo ufite muri iki cyiciro bizagaragara hano.',
    'investor.portfolio.empty.saved.title': 'Nta mahirwe urabika',
    'investor.portfolio.browse_deals': 'Reba amahirwe',
    'investor.portfolio.total_value': 'AGACIRO KOSE',
    'investor.portfolio.businesses_one': 'Ikigo 1',
    'investor.portfolio.businesses': 'Ibigo {count}',
    'investor.portfolio.invested': 'BYASHOWE',
    'investor.portfolio.total_gain': 'INYUNGU YOSE',
    'investor.portfolio.this_month': 'UKU KWEZI',
    'investor.portfolio.projected': 'BITEGANYIJWE · AMEZI 3 ARI IMBERE',
    'investor.portfolio.next_payout': 'Gikurikira: {amount} · {month}',
    'investor.portfolio.avg_month': 'IMPUZANDENGO / UKWEZI',
    'investor.portfolio.upcoming': 'UBWISHYU BUTEGANYIJWE · RWF',
    'investor.portfolio.pays_one': 'Ikigo {count} kiriha uku kwezi',
    'investor.portfolio.pays_other': 'Ibigo {count} biriha uku kwezi',
    'investor.portfolio.upcoming_note':
        "Kanda ukwezi urebe ibigo bikwishyura. Igiteranyo kigabanuka uko inyandiko z'umwenda zirangira.",
    'investor.portfolio.diversification': 'UKWIRAGIZA MU NZEGO',
    'investor.portfolio.risk_balance': "UBURINGANIRE BW'INGARUKA",
    'investor.portfolio.concentrated': 'Ishoramari ryibanze hamwe',
    'investor.portfolio.concentrated_body':
        "{name} ingana na {pct}% by'igishoro washoye. Gukwirakwiza mu bigo byinshi bigabanya ingaruka niba kimwe kitagenze neza.",
    'investor.portfolio.browse': 'Reba andi mahirwe',
    'investor.portfolio.balanced': 'Byakwirakwijwe neza',
    'investor.portfolio.balanced_body':
        'Igishoro cyawe kiri mu bigo byinshi nta na kimwe kiganje. Komeza utyo.',
    'investor.portfolio.balanced_count':
        'Igishoro cyawe kiri mu bigo {count} nta na kimwe kiganje. Komeza utyo.',
    'investor.portfolio.idle': 'BIDAKORA KU IKOFI',
    'investor.portfolio.idle_body': "Bishore mu nyandiko y'umwenda nshya.",
    'investor.portfolio.reinvest': 'Ongera ushore ›',
    'investor.holding.frozen_title': "Iyi nyandiko y'umwenda yahagaritswe",
    'investor.holding.frozen_body':
        "Rozine yahagaritse iyi nyandiko y'umwenda mu gihe hakorwa isuzuma. Ubwishyu buzasubukurwa irekuwe; uburenganzira bwawe ntibuhinduka.",
    'investor.holding.latest_report': 'Raporo iheruka',
    'investor.holding.latest_report_month': 'Raporo ya {month}',
    'investor.holding.on_watch': 'Biri gukurikiranwa · birimo gusuzumwa',
    'investor.monthly.summary.verified':
        'Byagenzuwe · imibare ihuye n’inyandiko za banki',
    'investor.monthly.summary.difference':
        'Bikurikiranwa · Umugenzuzi yabonye itandukaniro',
    'investor.monthly.summary.suspended':
        'Bikurikiranwa · ibikorwa byari byahagaritswe igihe cy’igenzura',
    'investor.monthly.summary.restricted':
        'Bikurikiranwa · ibikorwa byari bibujijwe igihe cy’igenzura',
    'investor.holding.on_plan': 'Biri ku murongo',
    'investor.holding.invested': 'BYASHOWE',
    'investor.holding.expected_profit': 'INYUNGU ITEGANYIJWE',
    'investor.holding.yield': 'Inyungu ya {rate}%',
    'investor.holding.total_at_maturity': 'BYOSE KU IHEREZO',
    'investor.holding.principal_yield': 'Igishoro + inyungu',
    'investor.holding.received': 'BYAKIRIWE KUGEZA UBU',
    'investor.holding.payments': '{made}/{total} byishyuwe',
    'investor.holding.due.today': 'Uyu munsi',
    'investor.holding.due.tomorrow': 'Ejo',
    'investor.holding.due.in_days': 'mu minsi {count}',
    'investor.holding.next_payment': 'UBWISHYU BUKURIKIRA',
    'investor.holding.no_next.matured': 'Byishyuwe byose',
    'investor.holding.no_next.paused': 'Byahagaritswe',
    'investor.holding.on_time': 'KWISHYURA KU GIHE',
    'investor.holding.all_on_time': 'Byose ku gihe',
    'investor.holding.late_one': 'Ubwishyu {count} bwatinze',
    'investor.holding.late_other': 'Ubwishyu {count} bwatinze',
    'investor.holding.rating': 'AMANOTA',
    'investor.holding.out_of_five': 'kuri 5',
    'investor.holding.repaid': 'BYISHYUWE',
    'investor.holding.month_left_one': 'Ukwezi {count} gusigaye',
    'investor.holding.month_left_other': 'Amezi {count} asigaye',
    'investor.holding.rating_changed': "Amanota y'imbere yahindutse",
    'investor.holding.rating_changed_body':
        'Wawushyizemo ifite {from} · ubu ni {to}',
    'investor.holding.rating_changed_note':
        "Amanota ahinduka buri raporo y'ukwezi yagenzuwe.",
    'investor.holding.plan_title': 'Ubwishyu bumwe bwimuriwe',
    'investor.holding.plan_state.on_track': 'Biri ku murongo',
    'investor.holding.plan_state.off_track': 'Byataye umurongo',
    'investor.holding.plan_body':
        "{name} yatubwiye mbere y'itariki. Byagenzuwe ku mibare yagenzuwe, byemerwa, kandi amanota yacyo y'imbere yamanutse.",
    'investor.holding.plan_reason': 'Impamvu yatanzwe',
    'investor.holding.plan_arrives': 'Amafaranga azagera',
    'investor.holding.plan_deferred': 'Byimuriwe',
    'investor.holding.delayed': 'Ubwishyu bwatinze',
    'investor.holding.defaulted': 'Ubwishyu ntibwakozwe',
    'investor.holding.days_overdue': "Iminsi {count} y'ubukererwe",
    'investor.holding.in_recovery': 'MU KWISHYUZA',
    'investor.holding.arrears_body':
        "Ubwishyu buheruka bwa {name} bwatinze. Amanota yayo y'imbere muri Rozine yahinduwe kandi itsinda ryacu ryo kwishyuza riri mu kazi.",
    'investor.holding.step.missed.title': 'Ubwishyu ntibwakozwe',
    'investor.holding.step.missed.body':
        'Sisitemu zikoresha zagaragaje ubwishyu bwatinze.',
    'investor.holding.step.contacted.title': 'Ikigo cyavuganywe',
    'investor.holding.step.contacted.body':
        'Rozine yavuganye na cyo yemeza impamvu.',
    'investor.holding.step.plan.title': 'Gahunda yo kwishyura yumvikanyweho',
    'investor.holding.step.plan.body':
        'Ingengabihe yo kwishyura ibirarane irimo gutunganywa.',
    'investor.holding.step.resume.title': 'Kwishyura birasubukurwa',
    'investor.holding.step.resume.body':
        'Ubwishyu busanzwe bwa buri kwezi burakomeza.',
    'investor.holding.claim_note':
        'Igishoro cyawe gikomeza kuba umwenda ikigo kigufitiye. Rozine ikwishyuriza.',
    'investor.holding.photos': 'AMAFOTO',
    'investor.holding.progress': 'AHO KWISHYURA BIGEZE',
    'investor.holding.payments_made': '{made} kuri {total} byishyuwe',
    'investor.holding.investors': 'Abashoramari {count}',
    'investor.holding.updates': 'RAPORO ZA BURI KWEZI',
    'investor.wallet.sale_proceeds.title': 'Amafaranga y’ibyagurishijwe',
    'investor.wallet.sale_proceeds.body':
        'Amafaranga ukura mu kugurisha imigabane ku isoko rya kabiri aguma hano, atandukanye n’ikofi yawe nkuru, ku buryo atazashorwa utabihisemo. Yimurire mu ikofi nkuru cyangwa uyabikuze kuri konti yawe.',
    'investor.wallet.sale_proceeds.move': 'Yimura yose mu ikofi nkuru',
    'investor.wallet.sale_proceeds.withdraw': 'Bikuza kuri konti yanjye',
    'investor.wallet.title': 'Ikofi',
    'investor.wallet.available': 'AMAFARANGA AHARI',
    'investor.wallet.status.active': 'Irakora',
    'investor.wallet.status.restricted': 'Irabujijwe',
    'investor.wallet.pending_withdrawal': 'Kubikuza {amount} bitegereje',
    'investor.wallet.instant': 'Ahita ashobora gushorwa',
    'investor.wallet.rozine_wallet': 'Ikofi ya Rozine',
    'investor.wallet.deposit': 'Shyiraho',
    'investor.wallet.withdraw': 'Bikuza',
    'investor.wallet.panel.deposit': 'Ongeraho amafaranga',
    'investor.wallet.panel.withdraw': 'Bikuza',
    'investor.wallet.amount': 'AMAFARANGA',
    'investor.wallet.method': 'UBURYO BWO KWISHYURA',
    'investor.wallet.method_to': 'UBURYO BWO KWISHYURA',
    'investor.wallet.fee': 'Ikiguzi cyo gukora',
    'investor.wallet.result.deposit': 'Amafaranga mashya ahari',
    'investor.wallet.result.withdraw': 'Uzakira',
    'investor.wallet.confirm.deposit': 'Emeza gushyiraho',
    'investor.wallet.confirm.withdraw': 'Emeza kubikuza',
    'investor.wallet.sending.deposit':
        'Kohereza amafaranga ushyira kuri konti…',
    'investor.wallet.sending.withdraw': 'Kohereza amafaranga ubikuza…',
    'investor.wallet.done.deposit.pending':
        'Wasabye gushyira {amount} kuri konti. Tuzayashyiraho {method} nibimara kwemeza.',
    'investor.wallet.done.deposit.succeeded':
        '{amount} avuye kuri {method} ari mu gikapu cyawe.',
    'investor.wallet.done.deposit.failed':
        'Gushyira {amount} uvuye kuri {method} ntibyakunze. Nta mafaranga yashyizweho.',
    'investor.wallet.done.withdraw.pending':
        'Wasabye kubikuza {amount} ujyana kuri {method}. Azoherezwa {method} nibimara kwemeza.',
    'investor.wallet.done.withdraw.succeeded':
        '{amount} yoherejwe kuri {method}.',
    'investor.wallet.done.withdraw.failed':
        'Kubikuza {amount} ujyana kuri {method} ntibyakunze. Amafaranga yagarutse mu gikapu cyawe.',
    'investor.wallet.c3.credited': 'Byashyizweho',
    'investor.wallet.c3.debited': 'Byishyuwe',
    'investor.wallet.processing': 'Birimo koherezwa…',
    'investor.wallet.refusal.TRADE_BELOW_MINIMUM':
        'Andika nibura amafaranga make yemewe',
    'investor.wallet.refusal.INSUFFICIENT_AVAILABLE_FUNDS':
        'Amafaranga arenze ayo ufite',
    'investor.wallet.refusal.DAILY_LIMIT':
        'Birenze urugero rwo kubikuza ku munsi',
    'investor.wallet.refusal.RESTRICTION_ACTIVE':
        "Kubikuza byahagaritswe kuri iyi konti. Vugana n'ubufasha.",
    'investor.wallet.no_methods': 'Nta konti yo kwishyurirwaho irahuzwa.',
    'investor.wallet.link_account': 'Huza konti',
    'investor.wallet.earn.title': "Amateka y'inyungu",
    'investor.wallet.earn.subtitle': "Inyungu yabonetse n'igishoro cyagarutse.",
    'investor.wallet.earn.from': 'Itariki itangira',
    'investor.wallet.earn.to': 'kugeza',
    'investor.wallet.earn.to_date': 'Itariki irangira',
    'investor.wallet.earn.ranges': "Igihe cy'inyungu",
    'investor.wallet.earn.range.3m': 'Amezi 3',
    'investor.wallet.earn.range.6m': 'Amezi 6',
    'investor.wallet.earn.range.12m': 'Amezi 12',
    'investor.wallet.earn.range.ytd': 'Uyu mwaka',
    'investor.wallet.earn.interest': 'INYUNGU',
    'investor.wallet.earn.received': 'BYAKIRIWE',
    'investor.wallet.earn.payouts': 'UBWISHYU',
    'investor.wallet.earn.avg': 'IMPUZANDENGO / UKWEZI',
    'investor.wallet.earn.month': 'UKWEZI',
    'investor.wallet.earn.paid': 'BYISHYUWE',
    'investor.wallet.earn.total': 'BYOSE BYINJIYE',
    'investor.wallet.earn.empty': "Nta bwishyu bwageze hagati y'izo tariki.",
    'investor.wallet.tx.title': "Amateka y'ibikorwa",
    'investor.wallet.tx.title_short': 'Ibikorwa',
    'investor.wallet.tx.export': 'Kuramo',
    'investor.wallet.tx.pdf': 'Kuramo PDF',
    'investor.wallet.tx.csv': 'Kuramo CSV',
    'investor.wallet.tx.ranges': "Igihe cy'ibikorwa",
    'investor.wallet.tx.range.today': 'Uyu munsi',
    'investor.wallet.tx.range.7d': 'Iminsi 7',
    'investor.wallet.tx.range.30d': 'Iminsi 30',
    'investor.wallet.tx.range.all': 'Byose',
    'investor.wallet.tx.kind.deposit': 'Gushyiraho · {counterparty}',
    'investor.wallet.tx.kind.withdrawal': 'Kubikuza · {counterparty}',
    'investor.wallet.tx.kind.investment': 'Ishoramari · {counterparty}',
    'investor.wallet.tx.kind.payout': 'Ubwishyu · {counterparty}',
    'investor.wallet.tx.kind.refund': 'Gusubizwa · {counterparty}',
    'investor.wallet.tx.kind.fee': 'Ikiguzi · {counterparty}',
    'investor.wallet.tx.status.completed': 'Byarangiye',
    'investor.wallet.tx.status.pending': 'Bitegereje',
    'investor.wallet.tx.status.failed': 'Byanze',
    'investor.wallet.tx.empty': 'Nta bikorwa muri iki gihe.',
    'investor.wallet.receipt.label': 'Inyemezabwishyu',
    'investor.wallet.receipt.kind.deposit': 'Gushyiraho',
    'investor.wallet.receipt.kind.withdrawal': 'Kubikuza',
    'investor.wallet.receipt.kind.investment': 'Ishoramari',
    'investor.wallet.receipt.kind.payout': 'Ubwishyu bwa buri kwezi',
    'investor.wallet.receipt.kind.refund': 'Gusubizwa',
    'investor.wallet.receipt.kind.fee': 'Ikiguzi',
    'investor.wallet.receipt.amount': 'AMAFARANGA',
    'investor.wallet.receipt.status': 'Imiterere',
    'investor.wallet.receipt.type': 'Ubwoko',
    'investor.wallet.receipt.credit': 'Byinjiye',
    'investor.wallet.receipt.debit': 'Byasohotse',
    'investor.wallet.receipt.when': "Itariki n'isaha",
    'investor.wallet.receipt.transaction_id': "Nimero y'igikorwa",
    'investor.wallet.receipt.reference': 'Indango',
    'investor.wallet.receipt.before': 'Amafaranga mbere',
    'investor.wallet.receipt.after': 'Amafaranga nyuma',
    'investor.wallet.receipt.gross': 'Amafaranga yose',
    'investor.wallet.receipt.fee': 'Ikiguzi cyo gukora',
    'investor.wallet.receipt.net': 'Ayakiriwe',
    'investor.wallet.receipt.principal': 'Igishoro cyagarutse',
    'investor.wallet.receipt.return': 'Inyungu yishyuwe',
    'investor.wallet.receipt.payout_fee': "Ikiguzi cy'umushoramari (1%)",
    'investor.wallet.receipt.done': 'Byarangiye',
    'investor.profile.title': 'Umwirondoro',
    'investor.profile.menu': "Urutonde rw'umwirondoro",
    'investor.profile.kyc.verified': '✓ KYC yemejwe',
    'investor.profile.kyc.pending': 'Igenzura rirakomeje',
    'investor.profile.kyc.unverified': 'Ntibyemejwe',
    'investor.profile.kyc.expired': 'Icyangombwa cyarangiye',
    'investor.profile.type.individual': 'Umuntu ku giti cye',
    'investor.profile.type.institution': 'Ikigo',
    'investor.profile.support.label': 'Ubufasha',
    'investor.profile.support.title': 'Vugana n’ubufasha bwa Rozine',
    'investor.profile.support.sub':
        'Baza ikibazo cyangwa utange ikirego. Itsinda rigusubiza mu gice cy’ubufasha.',
    'investor.profile.support.message': 'Andika',
    'investor.profile.member_since': 'Umunyamuryango kuva {date}',
    'investor.profile.item.linked': 'Konti zahujwe',
    'investor.profile.item.statements': "Inyandiko z'imari n'imisoro",
    'investor.profile.item.alerts': 'Imenyesha',
    'investor.nearby.settings.switch':
        'Menyesha iyo ndi hafi y’ubucuruzi nashoyemo imari',
    'investor.nearby.settings.consent':
        'Iyo ibi bifunguye, iyi telefoni igereranya aho iri n’aho ubucuruzi ufitemo imigabane bwemejwe buri, ku bucuruzi bwerekana aho buri neza. Rozine imenyeshwa gusa ubucuruzi wari wegereye n’igihe, ntimenya aho uri, kandi ntibika aho uri. Kubifunga bisiba aho hantu kuri iyi telefoni.',
    'investor.nearby.settings.limits':
        'Ubona imenyesha rimwe gusa ku munsi, kandi abiri gusa ku bucuruzi bumwe mu minsi 7.',
    'investor.nearby.settings.open_only':
        'Kuri porogaramu ya murandasi, imenyesha rigaragara gusa iyo Rozine ifunguye.',
    'investor.nearby.settings.on_since': 'Bifunguye kuva {date}.',
    'investor.nearby.settings.off': 'Bifunze.',
    'investor.nearby.settings.saving': 'Biri kubikwa…',
    'investor.nearby.settings.denied':
        'Aho uri harabujijwe kuri Rozine kuri iyi telefoni. Byemere mu igenamiterere rya mushakisha, hanyuma wongere ufungure imenyesha.',
    'investor.nearby.settings.unsupported':
        'Iyi mushakisha ntishobora gutanga aho uri, imenyesha ry’aho uri hafi ntirishobora gukora hano.',
    'investor.nearby.settings.failed':
        'Ntitwashoboye kubika icyo wahisemo. Ongera ugerageze.',
    'investor.nearby.alert':
        'Uri muri metero {distance} uvuye kuri {name}, bumwe mu bucuruzi bwawe.',
    'investor.nearby.perk': {
        one: 'Igabanyirizwa ryawe ry’umushoramari rikora hano ({offer}): usigaranye inshuro {count} uku kwezi.',
        other: 'Igabanyirizwa ryawe ry’umushoramari rikora hano ({offer}): usigaranye inshuro {count} uku kwezi.',
    },
    'investor.nearby.open': 'Fungura',
    'investor.nearby.dismiss': 'Funga',
    'investor.profile.item.automation': 'Gushora mu buryo bwikora',
    'investor.profile.item.verification': "Igenzura ry'umwirondoro",
    'investor.profile.item.terms': "Amabwiriza n'Amategeko",
    'investor.profile.item.privacy': 'Itangazo ku Ibanga',
    'investor.profile.item.disclaimers': 'Imiburo',
    'investor.profile.item.personal': 'Umwirondoro wawe',
    'investor.profile.item.plan': 'Rozine Plus · uko uyibona',
    'investor.profile.item.security': 'Umutekano wa konti',
    'investor.profile.item.help': 'Ubufasha',
    'investor.profile.plan_title': 'Rozine Plus',
    'investor.profile.personal.name': 'AMAZINA YOSE',
    'investor.profile.personal.email': 'IMEYILI',
    'investor.profile.personal.phone': 'TELEFONI',
    'investor.profile.personal.id_type': "UBWOKO BW'INDANGAMUNTU",
    'investor.profile.personal.id_number': "NIMERO Y'INDANGAMUNTU",
    'investor.profile.personal.passport_number': 'NIMERO YA PASIPORO',
    'investor.profile.personal.address': 'ADERESI',
    'investor.profile.personal.country': 'IGIHUGU',
    'investor.profile.personal.country_unknown': 'Ntibizwi',
    'investor.profile.personal.province': 'INTARA',
    'investor.profile.personal.district': 'AKARERE',
    'investor.profile.personal.sector': 'UMURENGE',
    'investor.profile.personal.cell': 'AKAGARI',
    'investor.profile.personal.under_review': 'Birasuzumwa',
    'investor.profile.personal.not_provided': 'Ntibyatanzwe',
    'investor.profile.security.two_factor': 'Kwinjira mu byiciro bibiri',
    'investor.profile.security.two_factor_on':
        'Birakora · kode ya porogaramu yemeza iyo winjira',
    'investor.profile.security.login_alerts': 'Imenyesha ryo kwinjira',
    'investor.profile.security.login_alerts_hint':
        'Nyoherereza imeri igikoresho gishya cyinjiye',
    'investor.profile.security.two_factor_off':
        'Ntibikora · ongeraho kode ya porogaramu yemeza iyo winjira',
    'investor.profile.security.password': 'Hindura ijambobanga',
    'investor.profile.pending.plan_title': 'Rozine Plus ntirafungurwa',
    'investor.profile.pending.plan_body':
        "Ibyiciro byayo n'amafaranga yishyurwa biracyategurwa. Kugeza icyo gihe, ushora ku mahirwe umwe umwe, ukurikije amabwiriza ya buri mahirwe.",
    'investor.help.intro':
        "Ibisubizo by'ibibazo abashoramari babaza kenshi. Kanda ku ikarita usome igisubizo cyose.",
    'support.help.updated': 'Byavuguruwe ku wa {date}',
    'support.help.updated_long': 'Byavuguruwe bwa nyuma ku wa {date}',
    'support.help.count': {
        one: 'Igisubizo {count}',
        other: 'Ibisubizo {count}',
    },
    'support.help.still_title': 'Uracyakeneye ubufasha?',
    'support.help.still_body':
        'Twandikire. Twemeza ko twakiriye buri butumwa mu masaha 4.',
    'support.help.still_action': 'Andikira ubufasha',
    'investor.deals.nudge.tag': 'Komeza kwiga',
    'investor.deals.nudge.title': 'Komeza Ishuri ry’Umushoramari',
    'investor.deals.nudge.body':
        'Wasoje amasomo {done} kuri {total}. Komereza aho wari ugeze.',
    'investor.deals.nudge.later': 'Nyuma',
    'investor.deals.nudge.continue': 'Komeza',
    'investor.academy.title': 'Ishuri ry’Umushoramari',
    'investor.academy.learning': 'Kwiga',
    'investor.academy.summary_start':
        'Menya uko inyandiko z’umwenda za Rozine zikora',
    'investor.academy.summary_resume': 'Komereza aho wari ugeze',
    'investor.academy.summary_done': 'Amasomo yose yarangiye',
    'investor.academy.done_count': 'Amasomo {done} kuri {total} yarangiye',
    'investor.academy.tracks': 'Ibyiciro {count}',
    'investor.academy.intro':
        'Amasomo magufi ku buryo inyandiko z’umwenda, amanota n’ubwishyu bikora. Aho ugeze ubikwa kuri iki gikoresho gusa.',
    'investor.academy.group.basics': 'Ibanze kuri Rozine',
    'investor.academy.group.mission': 'Intego yacu',
    'investor.academy.group.investing': 'Ishoramari: ibanze',
    'investor.academy.group.rozine': 'Gushora kuri Rozine',
    'investor.academy.group_progress': '{done}/{total} birangiye',
    'investor.academy.status.start': 'Tangira',
    'investor.academy.status.progress': '{done}/{total}',
    'investor.academy.status.done': 'Byarangiye ✓',
    'investor.academy.close': 'Funga isomo',
    'investor.academy.progress': 'Aho isomo rigeze',
    'investor.academy.step': '{step} kuri {total}',
    'investor.academy.got_it': 'Ndabyumvise',
    'investor.academy.quick_check': 'Isuzuma rito',
    'investor.academy.correct': 'Ni byo',
    'investor.academy.correct_body': 'Ni byo rwose. Komeza ku gikurikira.',
    'investor.academy.wrong': 'Si byo neza',
    'investor.academy.wrong_body':
        'Ongera usome iyi ngingo. Izagaruka rimwe mbere y’uko isomo rirangira.',
    'investor.academy.next': 'Komeza',
    'investor.academy.finish': 'Soza',
    'investor.academy.done_title': 'Isomo ryarangiye',
    'investor.academy.done_body': 'Urangije isomo “{lesson}”.',
    'investor.academy.partial_title': 'Ntibiruzura neza',
    'investor.academy.partial_body':
        'Watsinze {passed} mu bibazo {total} byihuse bya {lesson}. Ongera usubire mu isomo kugira ngo urirangize.',
    'investor.academy.partial_retry': 'Ongera utangire isomo',
    'investor.academy.done_cta': 'Subira ku Ishuri',
    'investor.academy.lesson.notes.title': 'Inyandiko z’umwenda za Rozine',
    'investor.academy.lesson.notes.sub': 'Icyo ugura n’uko cyishyura',
    'investor.academy.lesson.notes.topic1.title': 'Inyandiko y’umwenda ni iki?',
    'investor.academy.lesson.notes.topic1.body':
        'Inyandiko y’umwenda ni inguzanyo y’igihe gito ihabwa ubucuruzi bwo mu Rwanda bwagenzuwe, ifite amafaranga make ashobora gushorwa ya RWF 5,000. Ubucuruzi bukwishyura igishoro cyawe n’inyungu idahinduka mu mezi 3 kugeza kuri 6.',
    'investor.academy.lesson.notes.topic1.q':
        'Kugura inyandiko y’umwenda bivuga ko…',
    'investor.academy.lesson.notes.topic1.option1':
        'Uguriza ubucuruzi bwagenzuwe ku nyungu idahinduka',
    'investor.academy.lesson.notes.topic1.option2':
        'Ugura imigabane muri Rozine',
    'investor.academy.lesson.notes.topic1.option3':
        'Uhabwa agahimbazamusyi uko byagenda kose',
    'investor.academy.lesson.notes.topic2.title': 'Inyungu n’ubwishyu',
    'investor.academy.lesson.notes.topic2.body':
        'Buri shoramari ryerekana inyungu yaryo yose n’igihe cyaryo. Ubucuruzi bwishyura mu byiciro bingana buri kwezi, kandi umugabane wawe kuri buri cyiciro ushyirwa mu gasanduku kawe, havuyemo amafaranga ya Rozine ku gice cy’inyungu.',
    'investor.academy.lesson.notes.topic2.q': 'Inyungu yawe yishyurwa…',
    'investor.academy.lesson.notes.topic2.option1': 'Icyarimwe nyuma y’umwaka',
    'investor.academy.lesson.notes.topic2.option2':
        "Buri kwezi, mu gihe cyose cy’inyandiko y'umwenda",
    'investor.academy.lesson.notes.topic2.option3': 'Ari uko ubisabye gusa',
    'investor.academy.lesson.wallet.title': 'Agasanduku kawe ka Rozine',
    'investor.academy.lesson.wallet.sub': 'Kubitsa, ubwishyu no kubikuza',
    'investor.academy.lesson.wallet.topic1.title': 'Ahari, afashwe n’ayemejwe',
    'investor.academy.lesson.wallet.topic1.body':
        'Amafaranga ahari ashobora gushorwa cyangwa gukurwamo. Amafaranga afashwe kubera kwishyura, cyangwa yemejwe mu ikusanya winjiyemo, abikwa ku ruhande kugeza ikusanya ryuzuye cyangwa usubijwe amafaranga.',
    'investor.academy.lesson.wallet.topic1.q':
        'Amafaranga yemejwe mu ikusanya…',
    'investor.academy.lesson.wallet.topic1.option1':
        'Ashobora gukurwamo igihe cyose',
    'investor.academy.lesson.wallet.topic1.option2': 'Aba yatakaye burundu',
    'investor.academy.lesson.wallet.topic1.option3':
        'Abikwa ku ruhande kugeza ikusanya ryuzuye cyangwa asubijwe',
    'investor.academy.lesson.wallet.topic2.title': 'Kwishyurwa',
    'investor.academy.lesson.wallet.topic2.body':
        'Ubwishyu bugera mu gasanduku kawe kuri buri munsi wo kwishyura. Ushobora kubushora mu rindi kusanya rifunguye, cyangwa kubukura ukabwohereza kuri konti yagenzuwe iri mu izina ryawe.',
    'investor.academy.lesson.wallet.topic2.q':
        'Iyo ubucuruzi bwishyuye, amafaranga…',
    'investor.academy.lesson.wallet.topic2.option1':
        'Agera mu gasanduku kawe mu buryo bwikora',
    'investor.academy.lesson.wallet.topic2.option2':
        'Agomba gusabwa mu munsi umwe',
    'investor.academy.lesson.wallet.topic2.option3':
        "Ahita ajya mu yindi nyandiko y'umwenda",
    'investor.academy.lesson.rating.title': "Gusoma amanota y'imbere ya Rozine",
    'investor.academy.lesson.rating.sub': 'Icyiciro kimwe cyoroshye',
    'investor.academy.lesson.rating.topic1.title':
        "Icyo amanota y'imbere asobanura",
    'investor.academy.lesson.rating.topic1.body':
        "Buri bucuruzi buhabwa icyiciro kimwe cyoroshye: Ikomeye, Ihamye cyangwa Mu bibazo, kigenwa n'uburyo bwatangajwe bukoresha amakuru yagenzuwe. Icyiciro icyo ari cyo cyose gishobora gukusanya, kandi icyiciro gifite ingaruka nyinshi cyishyura igipimo kiri hejuru gato.",
    'investor.academy.lesson.rating.topic1.q':
        "Ubucuruzi buri Mu bibazo bwatsinze isuzuma ry'ubushobozi bwo kwishyura…",
    'investor.academy.lesson.rating.topic1.option1': 'Ntibushobora gukusanya',
    'investor.academy.lesson.rating.topic1.option2':
        'Bushobora gukusanya, ku gipimo kiri hejuru gato',
    'investor.academy.lesson.rating.topic1.option3':
        'Bwizeye kwishyura byanze bikunze',
    'investor.academy.lesson.rating.topic2.title': 'Kuyakoresha neza',
    'investor.academy.lesson.rating.topic2.body':
        "Amanota yongera kubarwa kuri buri raporo y’ukwezi ifite umukono. Amanota menshi asobanura ingaruka nke, si ukubura ingaruka, bityo gabanya amafaranga yawe mu nyandiko z'umwenda nyinshi.",
    'investor.academy.lesson.rating.topic2.q':
        "Amanota y'imbere akoreshwa neza nk’…",
    'investor.academy.lesson.rating.topic2.option1': 'Isezerano ry’inyungu',
    'investor.academy.lesson.rating.topic2.option2':
        "Impamvu yo gushyira byose mu nyandiko y'umwenda imwe",
    'investor.academy.lesson.rating.topic2.option3':
        'Umuyobozi, hamwe no kugabanya amafaranga yawe',
    'investor.academy.lesson.mission.title': 'Impamvu Rozine ibaho',
    'investor.academy.lesson.mission.sub': 'Intego yacu n’indangagaciro zacu',
    'investor.academy.lesson.mission.topic1.title': 'Intego',
    'investor.academy.lesson.mission.topic1.body':
        'Rozine ihuza abashoramari basanzwe n’ubucuruzi bwo mu Rwanda bwagenzuwe bukeneye igishoro cyo gukora, kugira ngo ibigo byo mu gihugu bikure kandi abashoramari babone inyungu idahinduka.',
    'investor.academy.lesson.mission.topic1.q': 'Rozine ibaho kugira ngo…',
    'investor.academy.lesson.mission.topic1.option1':
        'Ihuze abashoramari n’ubucuruzi bwo mu gihugu bwagenzuwe',
    'investor.academy.lesson.mission.topic1.option2':
        'Icuruze imigabane yo hanze',
    'investor.academy.lesson.mission.topic1.option3': 'Igurishe ubwishingizi',
    'investor.academy.lesson.mission.topic2.title': 'Gukorera mu mucyo mbere',
    'investor.academy.lesson.mission.topic2.body':
        'Buri shoramari rishingiye ku nyandiko za banki na mobile money zagenzuwe, isura ryigenga aho bukorera na raporo z’ukwezi zifite umukono, kugira ngo ubone icyo ushoramo.',
    'investor.academy.lesson.mission.topic2.q':
        'Rozine ishingira buri shoramari kuri…',
    'investor.academy.lesson.mission.topic2.option1':
        'Amasezerano y’ubucuruzi ubwabwo',
    'investor.academy.lesson.mission.topic2.option2':
        'Inyandiko zagenzuwe na raporo z’ukwezi zifite umukono',
    'investor.academy.lesson.mission.topic2.option3':
        'Isezerano rya Rozine ryo kwishyura',
    'investor.academy.lesson.fundamentals.title': 'Ibanze by’ishoramari',
    'investor.academy.lesson.fundamentals.sub': 'Ingaruka n’inyungu',
    'investor.academy.lesson.fundamentals.topic1.title': 'Ingaruka n’inyungu',
    'investor.academy.lesson.fundamentals.topic1.body':
        'Inyungu ishobora kuba nini akenshi iherekezwa n’ingaruka nyinshi. Ushobora gutakaza igice cyangwa amafaranga yose washoye iyo ubucuruzi butishyuye.',
    'investor.academy.lesson.fundamentals.topic1.q':
        'Inyungu ishobora kuba nini akenshi iherekezwa na…',
    'investor.academy.lesson.fundamentals.topic1.option1': 'Nta ngaruka na nke',
    'investor.academy.lesson.fundamentals.topic1.option2':
        'Isezerano ry’inyungu',
    'investor.academy.lesson.fundamentals.topic1.option3': 'Ingaruka nyinshi',
    'investor.academy.lesson.fundamentals.topic2.title': 'Shora ufite gahunda',
    'investor.academy.lesson.fundamentals.topic2.body':
        "Inyandiko y'umwenda ntishobora kuvunjwamo amafaranga mbere y’igihe cyayo, bityo shora gusa amafaranga utazakenera muri icyo gihe, kandi wiyemeze mbere amafaranga ushaka gushora.",
    'investor.academy.lesson.fundamentals.topic2.q':
        'Mbere yo gushora, ukwiye…',
    'investor.academy.lesson.fundamentals.topic2.option1':
        'Gukoresha gusa amafaranga utazakenera muri icyo gihe',
    'investor.academy.lesson.fundamentals.topic2.option2':
        'Kuguza kugira ngo ushore byinshi',
    'investor.academy.lesson.fundamentals.topic2.option3':
        'Gutegura kuvunja mbere y’igihe',
    'investor.academy.lesson.diversify.title': 'Kugabanya ishoramari',
    'investor.academy.lesson.diversify.sub': 'Gabanya amafaranga yawe',
    'investor.academy.lesson.diversify.topic1.title': 'Kugabanya',
    'investor.academy.lesson.diversify.topic1.body':
        'Kugabanya amafaranga yawe mu bucuruzi bwinshi bituma ubutinze kwishyura bugira ingaruka nto ku mafaranga yawe yose.',
    'investor.academy.lesson.diversify.topic1.q':
        'Kugabanya ishoramari bifasha cyane cyane…',
    'investor.academy.lesson.diversify.topic1.option1':
        "Gutuma buri nyandiko y'umwenda yishyura byinshi",
    'investor.academy.lesson.diversify.topic1.option2':
        'Kugabanya ingaruka z’ubucuruzi bumwe',
    'investor.academy.lesson.diversify.topic1.option3':
        'Gukuraho ingaruka zose',
    'investor.academy.lesson.diversify.topic2.title': 'Vanga inzego n’ibihe',
    'investor.academy.lesson.diversify.topic2.body':
        'Kuvanga inzego, amanota n’ibihe bikurinda guterwa n’ikibazo kimwe. Ntushobora gutunga ibirenze igice cyagenwe cy’ikusanya rimwe.',
    'investor.academy.lesson.diversify.topic2.q':
        'Kuvanga inzego n’ibihe bigufasha…',
    'investor.academy.lesson.diversify.topic2.option1':
        'Kudaterwa n’ikibazo kimwe',
    'investor.academy.lesson.diversify.topic2.option2':
        'Kwishyura amafaranga make',
    'investor.academy.lesson.diversify.topic2.option3':
        'Gutunga ibirenze igice wemerewe cy’ikusanya',
    'investor.academy.lesson.deals.title': 'Guhitamo ishoramari',
    'investor.academy.lesson.deals.sub': 'Gusoma urupapuro rw’ishoramari',
    'investor.academy.lesson.deals.topic1.title': 'Ibyo ugomba kureba',
    'investor.academy.lesson.deals.topic1.body':
        "Ku rupapuro rwa buri shoramari, reba amanota y'imbere, inyungu, igihe, igisigaye kuzuzwa, imibare yagenzuwe na raporo z’ukwezi zifite umukono mbere yo kwiyemeza.",
    'investor.academy.lesson.deals.topic1.q': 'Mbere yo gushora ukwiye kureba…',
    'investor.academy.lesson.deals.topic1.option1': 'Izina ry’ubucuruzi gusa',
    'investor.academy.lesson.deals.topic1.option2':
        'Umubare w’abantu babukunze',
    'investor.academy.lesson.deals.topic1.option3':
        "Amanota y'imbere, inyungu, igihe n’imibare yagenzuwe",
    'investor.academy.lesson.deals.topic2.title': 'Ayo ushobora gushora',
    'investor.academy.lesson.deals.topic2.body':
        'Inyandiko z’umwenda zitangwa uhereye ku mafaranga make ashobora gushorwa ya RWF 5,000, bityo ushobora gutangirira kuri RWF 5,000. Ishoramari ntirishobora kurenga igisigaye kuzuzwa.',
    'investor.academy.lesson.deals.topic2.q':
        'Ishoramari rito kurusha ayandi ni…',
    'investor.academy.lesson.deals.topic2.option1': 'RWF 1,000,000',
    'investor.academy.lesson.deals.topic2.option2':
        'Amafaranga make ashobora gushorwa ya RWF 5,000',
    'investor.academy.lesson.deals.topic2.option3':
        'Kimwe cya kabiri cy’ikusanya',
    'investor.academy.lesson.repayments.title': 'Ubwishyu n’amafaranga uhabwa',
    'investor.academy.lesson.repayments.sub': 'Uko wishyurwa',
    'investor.academy.lesson.repayments.topic1.title':
        'Wishyurwa mu gihe cyose',
    'investor.academy.lesson.repayments.topic1.body':
        'Mbere yo kwiyemeza, ubona amafaranga uzishyurwa n’igihe ubwishyu buzamara. Icyiciro cya mbere cyishyurwa ukwezi kumwe kuzuye nyuma y’uko amafaranga ahawe ikigo koko, hanyuma buri kwezi ku munsi umwe (cyangwa ku munsi wa nyuma w’ukwezi iyo bibaye ngombwa). Amatariki nyayo y’ubwishyu agenwa kandi akerekanwa iyo inyandiko z’umwenda zitanzwe.',
    'investor.academy.lesson.repayments.topic1.q': 'Ubwishyu bwa Rozine…',
    'investor.academy.lesson.repayments.topic1.option1':
        'Buteganyijwe buri kwezi mu gihe cyose',
    'investor.academy.lesson.repayments.topic1.option2':
        'Bwishyurwa rimwe ku iherezo',
    'investor.academy.lesson.repayments.topic1.option3':
        'Igihe ubucuruzi bubishakiye',
    'investor.academy.lesson.repayments.topic2.title':
        'Ongera ushore cyangwa ubikuze',
    'investor.academy.lesson.repayments.topic2.body':
        'Buri bwishyu ni ubwawe: ushobora kubushora mu rindi kusanya rifunguye cyangwa kububikuza. Mu ishoramari ryikora, Ongera ushore amafaranga asigaye iba ifunguye mu buryo busanzwe ikagushorera ubwishyu; ushobora kubihagarika igihe icyo ari cyo cyose.',
    'investor.academy.lesson.repayments.topic2.q':
        'Iyo uhawe ubwishyu ushobora…',
    'investor.academy.lesson.repayments.topic2.option1':
        "Kubusiga mu nyandiko y'umwenda gusa",
    'investor.academy.lesson.repayments.topic2.option2':
        'Kubukoresha ku mafaranga y’serivisi gusa',
    'investor.academy.lesson.repayments.topic2.option3':
        'Kongera kubushora cyangwa kububikuza',

    'investor.help.group.start': 'Gutangira',
    'investor.help.group.returns': "Inyungu n'ubwishyu",
    'investor.help.group.risk': "Ingaruka n'uko ubucuruzi bugenzurwa",
    'investor.help.group.portfolio': 'Kubaka ishoramari ryawe',
    'investor.help.group.secondary': 'Isoko rya kabiri',
    'investor.help.group.wallet': "Agasanduku, kubitsa n'amafaranga y'serivisi",
    'investor.help.group.safety': "Umutekano w'amafaranga yawe",
    'investor.help.group.account': "Konti n'ubufasha",
    'investor.help.group.problems': 'Iyo hari ikitagenze neza',
    'investor.help.start.what.q':
        'Rozine ni iki kandi gushora imari bikora gute?',
    'investor.help.start.what.a':
        "Rozine igufasha kuguriza ubucuruzi bwo mu Rwanda bwagenzuwe binyuze mu nyandiko z'umwenda. Ushora mu ikusanya ry'ubucuruzi; iyo ikusanya ryuzuye, ubucuruzi bwishyura mu byiciro bingana buri kwezi, kandi umugabane wawe w'igishoro n'inyungu ushyirwa mu gasanduku kawe ka Rozine.\n\nRozine ikorera mu igerageza ry'amabwiriza (sandbox) ry'Ikigo gishinzwe isoko ry'imari n'imigabane, bityo hari imipaka ikurikizwa igihe cyose rimara.",
    'investor.help.start.first.q': 'Nashora imari bwa mbere nte?',
    'investor.help.start.first.a':
        "Banza wemeze umwirondoro wawe, hanyuma ushyire amafaranga mu gasanduku kawe uyakuye kuri konti ya mobile money cyangwa ya banki yanditse mu izina ryawe. Fungura ishoramari kuri Isoko urebe amanota y'imbere yaryo, inyungu, igihe, ingengabihe y'ubwishyu n'imibare y'ubucuruzi yagenzuwe, uhitemo amafaranga ushaka gushora, hanyuma wemeze.\n\nMbere yo kwemeza, ubona amafaranga n'ibyo uzabona neza. Ushobora gukuramo ubwiyemeze bwawe ugasubizwa amafaranga yose mu masaha 12, n'igihe icyo ari cyo cyose mbere y'uko ikusanya rigera ku 100%.",
    'investor.help.start.minimum.q':
        'Hari amafaranga make ntarengwa yo gushora?',
    'investor.help.start.minimum.a':
        "Inyandiko z'umwenda zitangwa uhereye ku mafaranga make ashobora gushorwa ya RWF 5,000, bityo ushobora gutangirira kuri RWF 5,000.\n\nMu ikusanya rimwe ushobora kwiyemeza nibura kugeza kuri 10% by'intego, cyangwa 25% ku mushoramari w'ikigo, kandi ishoramari ntirishobora kurenga igisigaye kuzuzwa. Amafaranga aguzwe ku isoko ryo kongera kugurisha ntibarirwa muri izo mbibi.",
    'investor.help.returns.when.q':
        'Inyungu zanjye zishyurwa gute kandi ryari?',
    'investor.help.returns.when.a':
        "Icyiciro cya mbere kigomba kwishyurwa ukwezi kumwe nyuma yo gutanga amafaranga, ibindi bikishyurwa ku munsi nk'uwo w'ukwezi gukurikiyeho. Kuri buri tariki y'ubwishyu, ubwishyu bw'ubucuruzi bugabanywa abafite inyandiko hakurikijwe ibyo bafite, bugashyirwa mu dusanduku twabo.\n\nIngengabihe yose igaragazwa mbere y'uko wiyemeza, kandi ntihinduka nyuma y'uko inyandiko y'umwenda itangwa.",
    'investor.help.returns.yield.q': 'Nakwitega inyungu ingana iki?',
    'investor.help.returns.yield.a':
        "Buri nyandiko y'umwenda iha abashoramari inyungu yose idahinduka iri hagati ya 11% na 14% by'igishoro mu gihe cyayo cyose cy'amezi 3 kugeza kuri 6, igenwa n'amanota y'imbere y'ubucuruzi n'igihe igihe ikusanya rifunguwe. Si igipimo cy'umwaka.\n\nNta mafaranga wishyura ku nyungu ubona, kandi ubona igipimo cyose ubucuruzi bwishyura. Rozine yishyurwa gusa binyuze ku mafaranga ya serivisi ubucuruzi bwishyura iyo bwakiriye ayo bwakusanyije.",
    'investor.help.returns.guaranteed.q':
        'Inyungu zanjye zirizewe ijana ku ijana?',
    'investor.help.returns.guaranteed.a':
        "Oya. Inyungu igaragazwa ni iyo ubucuruzi bwiyemeje kwishyura, si icyizere ntakuka, kandi Rozine ntiyishingira ko amafaranga azishyurwa. Ushobora gutakaza igice cyangwa amafaranga yose washoye niba ubucuruzi butishyuye.\n\nGukwirakwiza ishoramari ku nyandiko z'umwenda nyinshi bigabanya ingaruka z'ubucuruzi bumwe.",
    'investor.help.risk.protected.q': 'Igishoro cyanjye kirarinzwe?',
    'investor.help.risk.protected.a':
        "Oya. Igishoro cyawe gishobora guhura n'ingaruka. Buri bucuruzi bugenzurwa hakoreshejwe inyandiko z'imari zabwo kandi busurwa n'umucungamari wigenga ufite uruhushya mbere yo gukusanya, na buri kwezi igihe inyandiko yabwo y'umwenda ikiriho. Ibyo bigabanya ingaruka ariko ntibizikuraho.\n\nUshobora kugurisha ibyo ufite mbere y'igihe gusa ku isoko ryo kongera kugurisha, iyo undi mushoramari abiguze ku giciro cyawe, bityo shora gusa amafaranga utazakenera muri icyo gihe.",
    'investor.help.risk.vetting.q':
        'Ubucuruzi bugenzurwa bute mbere yo gukusanya?',
    'investor.help.risk.vetting.a':
        "Ubucuruzi bugomba kugira amafaranga yinjiye ku mwaka yagenzuwe angana nibura na RWF 30,000,000 n'inyandiko za banki na mobile money z'amezi 36 (12 ku bucuruzi bwongera gukusanya bwishyuye ku gihe). Rozine igena ingano ya buri nyandiko y'umwenda ku buryo ubucuruzi bwinjiza nibura inshuro 1.5 z'icyiciro cyabwo cya buri kwezi.\n\nNta nyandiko y'umwenda ishyirwa ku isoko mbere y'uko Umufatanyabikorwa w'igenzura asura aho ubucuruzi bukorera agashyira umukono kuri raporo y'ibanze.",
    'investor.help.risk.rating.q': "Amanota y'imbere ya Rozine ni iki?",
    'investor.help.risk.rating.a':
        "Ni amanota y'imbere ya Rozine ubwayo, si igipimo cy'ubushobozi bwo kwishyura gitangwa n'ikigo cyemewe gitanga ibipimo nk'ibyo. Buri bucuruzi buhabwa kimwe mu byiciro bitatu: Ikomeye, Ihamye cyangwa Mu bibazo. Ni amakuru yagenzuwe ava ku buryo bwatangajwe bukoresha igihe bumaze bukora, inyungu, ihame ry'inyungu n'ingano, si inama yo gushora. Icyiciro icyo ari cyo cyose gishobora gukusanya, kandi igipimo gikurikira icyiciro.\n\nIcyiciro cyongera kubarwa kuri buri raporo y'ukwezi ifite umukono kandi kikerekwa abafite inyandiko. Icyiciro gishya ntigihindura amasezerano y'inyandiko y'umwenda yamaze gutangwa.",
    'investor.help.problems.unfilled.q':
        'Bigenda bite iyo ikusanya nashoyemo ritujuje?',
    'investor.help.problems.unfilled.a':
        "1. Ikusanya rimara iminsi 30 rifunguye. Niba ritageze ku 100% icyo gihe, rirafunga kandi nta kintu cyishyurwa ubucuruzi.\n2. Amafaranga wiyemeje yari afashwe gusa mu gasanduku kawe. Ihagarikwa rihita rivanwaho, kandi amafaranga ushobora gukoresha yongera kuzamuka angana n'ayo yose.\n3. Umenyeshwa ko ikusanya ryafunze. Nta kiguzi gicibwa.\n4. Amafaranga ni ayawe: yashore mu rindi kusanya cyangwa uyabikuze kuri konti yawe yagenzuwe.\n\nNi ko bigenda kandi iyo wikuyeho ubwiyemeze ubwawe, cyangwa iyo ikusanya rihagaritswe.",
    'investor.help.risk.late.q':
        'Bigenda bite, intambwe ku yindi, iyo ubucuruzi butishyuye?',
    'investor.help.risk.late.a':
        "1. Ku itariki y'ubwishyu: ibiri mu gasanduku k'ubucuruzi birafatwa bikagabanywa abafite inyandiko. Ibitishyuwe biba ibirarane, hakongerwaho igihano cy'ubukererwe cya 5% by'amafaranga atishyuwe, kandi urabimenyeshwa.\n2. Guhera ku munsi wa 1: ubucuruzi bwohererezwa ibibutsa buri munsi, kandi ibyo bwishyuye byose bifatwa ako kanya bikagabanywa abafite inyandiko.\n3. Umunsi wa 7: Rozine ivugana n'ubucuruzi ubwayo kandi Audit Partner wabwo arabusura. Hakongerwaho igihano cya kabiri cya 5%.\n4. Umunsi wa 30: ubucuruzi bwohererezwa integuza yemewe n'amategeko, hakongerwaho igihano cya gatatu cya 5%. Ibihano by'ubukererwe ntibirenga 15% by'icyiciro, byose bihabwa abafite inyandiko, kandi bitangwa gusa uko byishyuwe. Rozine nta na kimwe ifataho.\n5. Ubucuruzi nibwishyura ibyo bufitiye byose mbere y'umunsi wa 31, inyandiko y'umwenda yongera kuba nzima ako kanya.\n6. Umunsi wa 31: niba hakiri ibirarane, inyandiko y'umwenda iba yananiwe kwishyurwa. Urabimenyeshwa muri porogaramu, kuri SMS no kuri e-mail, kandi kugaruza binyuze mu nkiko bigatangira hakurikijwe amategeko y'ubucuruzi y'u Rwanda. Gufata amafaranga mu gasanduku k'ubucuruzi birakomeza.\n7. Ibigaruwe byose bigabanywa abafite inyandiko hakurikijwe ingano y'ibyo buri wese afite.\n\nKugaruza bishobora kutagarura amafaranga yose. Rozine ntiyishingira ko amafaranga azishyurwa, ntiyishyura ibihombo kandi nta cyo yunguka ku kunanirwa kwishyura.",
    'investor.help.portfolio.diversify.q': 'Nakwirakwiza ishoramari nte?',
    'investor.help.portfolio.diversify.a':
        "Gabanya amafaranga yawe mu bucuruzi butandukanye, mu nzego zitandukanye n'ibihe bitandukanye aho kuyashyira mu nyandiko y'umwenda imwe. Iyo ubucuruzi bumwe butinze kwishyura, ubundi bugabanya ingaruka.\n\nAbashoramari benshi bashyiraho umupaka kuri buri nyandiko y'umwenda kandi bakongera ubwoko butandukanye uko igihe kigenda.",
    'investor.help.portfolio.track.q': 'Nakurikirana ishoramari ryanjye nte?',
    'investor.help.portfolio.track.a':
        "Ishoramari ryawe rigaragaza buri mugabane ufite n'igishoro cyawo, ibyamaze kwishyurwa n'ibigisigaye. Raporo y'ukwezi ifite umukono ya buri bucuruzi igaragara kuri uwo mugabane.\n\nBuri bwishyu bugaragara mu mateka y'agasanduku kawe, kandi Umwirondoro > Inyandiko z'imari n'imisoro birimo inyandiko zawe.",
    'investor.help.portfolio.reinvest.q':
        'Nashobora kongera gushora ubwishyu nabonye?',
    'investor.help.portfolio.reinvest.a':
        "Yego. Mu ishoramari ryikora, Ongera ushore amafaranga asigaye iba ifunguye mu buryo busanzwe, bityo ubwishyu n'igishoro cyishyuwe biri mu gasanduku kawe k'ingenzi bishorwa mu makusanya mashya hakurikijwe uburyo wahisemo. Ushobora kubihagarika igihe icyo ari cyo cyose.\n\nUshobora kandi gushora ubwawe amafaranga asigaye mu ikusanya rifunguye. Amafaranga ari mu gasanduku k'ibyavuye mu igurisha ntashorwa mu buryo bwikora na rimwe.",
    'investor.help.secondary.exit.q':
        "Nashobora kuva mu ishoramari mbere y'igihe?",
    'investor.help.secondary.exit.a':
        "Yego, binyuze ku isoko ryo kongera kugurisha, igihe rifunguye. Ushobora gushyira ku isoko ibyo ufite mu nyandiko y'umwenda iri ku gihe kugira ngo undi mushoramari abigure, kandi amafaranga, havuyemo 2% y'ugurisha, ajya mu gasanduku k'ibyavuye mu igurisha.\n\nInyandiko z'umwenda zatinze, zananiwe kwishyurwa cyangwa ziri mu mpaka ntizishobora gucuruzwa, kandi ubucuruzi bw'inyandiko y'umwenda buhagarara hafi ya buri tariki yo kwishyura kugeza ubwishyu bw'uko kwezi butanzwe.",
    'investor.help.secondary.price.q':
        'Igiciro cyo kongera kugurisha kizagenwa gute?',
    'investor.help.secondary.price.a':
        "Uhitamo umubare w'imigabane n'igiciro cya buri mugabane mu mafaranga yuzuye. Igiciro ntigishobora kurenga ubwishyu iyo migabane igisigaje kubona, ariko gishobora kuba gito kugira ngo igurishwe vuba.\n\nItangazo rimara iminsi 7 kandi rishobora kongera gushyirwaho nta kiguzi. Ugurisha yishyura 2% by'igiciro cyo kugurisha; ugura nta cyo yishyura.",
    'investor.help.secondary.guaranteed.q': 'Kugurisha bizaba byizewe?',
    'investor.help.secondary.guaranteed.a':
        'Oya. Kugurisha bisaba ko undi mushoramari agura ku giciro cyawe, bityo itangazo rishobora kugurishwa igice gusa, cyangwa ntirigurishwe na gato.\n\nImigabane itagurishijwe igumana nawe kandi ikomeza kubona ubwishyu.',
    'investor.help.wallet.move.q': 'Nshyira cyangwa nkura amafaranga nte?',
    'investor.help.wallet.move.a':
        'Amafaranga abitswa anyuze kuri mobile money cyangwa banki aturutse kuri konti yagenzuwe iri mu izina ryawe. Amafaranga akurwamo yoherezwa gusa kuri konti yawe yagenzuwe, hagati ya RWF 1,000 na RWF 2,000,000 buri gihe.\n\nCunga konti zawe muri Umwirondoro > Konti zahujwe.',
    'investor.help.wallet.fees.q':
        'Ni ayahe mafaranga ya serivisi Rozine yishyuza abashoramari?',
    'investor.help.wallet.fees.a':
        "Nta na kimwe cyo gushora kandi nta na kimwe ku nyungu ubona: ubona igipimo cyose ubucuruzi bwishyura. Rozine yishyurwa gusa binyuze ku mafaranga ya serivisi ubucuruzi bwishyura iyo bwakiriye ayo bwakusanyije.\n\nNiba ugurishije imigabane ku isoko ryo kongera kugurisha, wishyura 2% by'igiciro cyo kugurisha. Kubikuza nta mafaranga ya Rozine bisaba; ikiguzi cy'utanga serivisi kigaragazwa mbere yo kwemeza.",
    'investor.help.wallet.speed.q': 'Kubikuza bifata igihe kingana iki?',
    'investor.help.wallet.speed.a':
        "Iyo umaze kwemeza, amafaranga yoherezwa kuri konti yawe binyuze ku utanga serivisi yo kwishyura. Ubusabe budasanzwe bushobora gufatwa bugasuzumwa mu gihe kigera ku masaha 24.\n\nUshobora gukurikirana buri bubikuza mu mateka y'agasanduku kawe. Amafaranga wiyemeje mu ikusanya rifunguye ntashobora kubikuzwa.",
    'investor.help.safety.held.q': 'Amafaranga yanjye abikwa he?',
    'investor.help.safety.held.a':
        "Amafaranga y'abakiriya azabikwa kuri konti y'abakiriya yihariye muri banki y'ubucuruzi y'u Rwanda ifite uruhushya, atandukanye n'amafaranga ya Rozine. Turi mu biganiro na GT Bank ngo iduhe iyo konti. Nta masezerano arasinywa, kandi Rozine ntizakira amafaranga nyayo y'abakiriya mbere y'uko iyo konti ifungurwa.\n\nIyo konti nimara gufungurwa, igiteranyo cy'udusanduku twose kizajya gihuzwa nayo buri munsi, kandi amafaranga ya serivisi yinjijwe kandi yatangajwe gusa ni yo ashobora kujya kuri konti ya Rozine.",
    'investor.help.safety.stop.q': 'Bigenda bite Rozine iramutse ihagaze?',
    'investor.help.safety.stop.a':
        "Ibikorwa bishya bihagarara uwo munsi, buri mafaranga yiyemejwe mu ikusanya ritujujwe asubizwa yose, kandi buri nyandiko y'umwenda yatanzwe ikomeza kwishyurwa kugeza ku gihe cyayo hifashishijwe ikigega cyabigenewe.\n\nKubikuza amafaranga ari mu dusanduku ni ubuntu muri icyo gihe.",
    'investor.help.account.secure.q': 'Konti yanjye irindwa gute?',
    'investor.help.account.secure.a':
        "Ongeraho porogaramu yo kwemeza muri Umwirondoro > Umutekano wa konti kugira ngo usabwe kode buri gihe winjira, kandi ufungure imenyesha ryo kwinjira kugira ngo umenyeshwe igikoresho gishya.\n\nRozine ntizigera igusaba ijambo ry'ibanga cyangwa kode kuri telefoni, SMS cyangwa imeri.",
    'investor.help.account.complain.q':
        'Ikirego gikurikiranwa gute, intambwe ku yindi?',
    'investor.help.account.complain.a':
        "1. Twandikire uhereye muri iki gice cy'ubufasha ukoresheje Vugana n’ubufasha bwa Rozine. Vuga ibyabaye kandi, niba bifasha, inyandiko y'umwenda cyangwa ubwishyu bireba.\n2. Ikirego cyawe gihita gihabwa nimero yacyo, kandi ushobora kugikurikirana hano.\n3. Twemeza ko twakiriye mu masaha 4.\n4. Duharanira kugikemura mu masaha 48. Niba bidashobotse, tukubwira impamvu n'igihe uzaboneraho igisubizo.\n5. Niba igisubizo cyacu kitakunyuze, saba ko ikirego cyoherezwa ku Ushinzwe kubahiriza amategeko, hanyuma ku Nama y'ubutegetsi ya Rozine.\n6. Ushobora kugeza ikirego ku Kigo gishinzwe isoko ry'imari n'imigabane (CMA) igihe icyo ari cyo cyose.",
    'investor.profile.pending.terms_title': 'Biraza vuba muri porogaramu',
    'investor.profile.pending.terms_body':
        "Amabwiriza n'Amategeko bizasomerwa hano nibimara gutangazwa.",
    'investor.profile.pending.privacy_title': 'Biraza vuba muri porogaramu',
    'investor.profile.pending.privacy_body':
        'Itangazo ku Ibanga rizasomerwa hano nirimara gutangazwa.',
    'investor.profile.sign_out': 'Sohoka',
    'investor.profile.linked.unlink': 'Kuraho',
    'investor.profile.linked.unverified': 'Biragenzurwa',
    'investor.profile.linked.none':
        'Nta konti yo kwishyurirwaho. Huza imwe ushyireho amafaranga kandi wakire ubwishyu.',
    'investor.profile.linked.empty': 'Nta konti yo kwishyurirwaho irahuzwa.',
    'investor.profile.linked.new': 'Huza konti nshya',
    'investor.profile.linked.add': '+ Huza konti nshya',
    'investor.profile.linked.type': 'UBWOKO',
    'investor.profile.linked.type_mobile': 'Mobile money',
    'investor.profile.linked.type_bank': 'Konti ya banki',
    'investor.profile.linked.network': 'UMUYOBORO',
    'investor.profile.linked.mtn': 'MTN MoMo',
    'investor.profile.linked.airtel': 'Airtel Money',
    'investor.profile.linked.bank': 'BANKI',
    'investor.profile.linked.mobile_number': 'NIMERO YA TELEFONI',
    'investor.profile.linked.account_number': 'NIMERO YA KONTI',
    'investor.profile.linked.mobile_placeholder': '07X XXX XXXX',
    'investor.profile.linked.account_placeholder': 'Nimero ya konti',
    'investor.profile.linked.submit': 'Huza konti',
    'investor.profile.linked.footnote':
        'Rozine ikora igikorwa kimwe cyo kugenzura. Ubwishyu bugera gusa kuri konti iri mu izina ryawe.',
    'investor.profile.automation.unavailable_title':
        'Banza wemeze umwirondoro wawe',
    'investor.profile.automation.unavailable_body':
        "Gushora mu buryo bwikora bitangira umwirondoro wawe umaze kwemezwa n'ikofi yawe ifunguye.",
    'investor.switched_off.automatic_investing.title':
        "Gushora mu buryo bwikora byahagaritswe by'agateganyo",
    'investor.switched_off.automatic_investing.body':
        "Rozine yahagaritse gushora mu buryo bwikora mu gihe cy'igerageza rya CMA. Ushobora kureba amahitamo yawe, ariko nta cyahinduka hano kugeza byongeye gufungurwa. Ushobora gukomeza gushora wowe ubwawe mu makusanya wemerewe kuri Amahirwe.",
    'investor.profile.automation.intro_retail':
        "Rozine ishora amafaranga ari mu ikofi yawe nkuru mu bikorwa bishya, hakurikijwe amategeko yatangajwe, amwe kuri bose. Uhitamo ingengo y'imari ya buri kwezi, uburyo, no kongera gushora. Ntuhitamo ibyiciro cyangwa igihe, ariko ushobora gukuramo inzego.",
    'investor.profile.automation.intro_institution':
        "Auto-Deploy ishora amafaranga y'ikigo cyawe ari mu ikofi nkuru mu bikorwa bishya, hakurikijwe amategeko amwe kuri bose, kugeza kuri 25% by'igikorwa kimwe. Rozine ntigira inama ku bucuruzi: ni wowe ushyiraho ingengo y'imari, uburyo n'inzego zikurwamo.",
    'investor.profile.automation.switch': 'Gushora mu buryo bwikora',
    'investor.profile.automation.switch_on':
        'Birakora. Buri shoramari ryikora rimenyeshwa kandi rishobora gukurwaho mu masaha 12.',
    'investor.profile.automation.switch_off':
        'Ntibikora. Kubihagarika ntibikuraho ishoramari ryamaze gukorwa.',
    'investor.profile.automation.budget': "Ingengo y'imari ya buri kwezi (RWF)",
    'investor.profile.automation.budget_help':
        'Amafaranga make uteganya gushora buri kwezi. Ntabwo bigabanya ishoramari: ibiri mu ikofi nkuru byose birashorwa. Guhera ku itariki {day} turakwibutsa niba atageze.',
    'investor.profile.automation.budget_zero':
        'Ingengo y’imari ya 0 bivuze ko tutazakwibutsa. Amafaranga yose ari mu gikapu cyawe cy’ibanze akomeza gushorwa igihe ishoramari ryikora rifunguye.',
    'investor.profile.automation.institution_minimum':
        'Ikigo gitanga nibura {amount} buri kwezi igihe Auto-Deploy ikora. Wiyemeje {committed} wiyandikisha.',
    'investor.profile.automation.style': 'Uburyo bwo gushora',
    'investor.profile.automation.style_steady': 'Bwitonze',
    'investor.profile.automation.style_steady_line':
        "Nibura 10% gusa by'amafaranga yawe mu nyandiko z'umwenda za Distressed.",
    'investor.profile.automation.style_balanced': 'Buringaniye',
    'investor.profile.automation.style_balanced_line':
        "Nibura 25% gusa by'amafaranga yawe mu nyandiko z'umwenda za Distressed. Ni bwo busanzwe.",
    'investor.profile.automation.style_ambitious': 'Bushize amanga',
    'investor.profile.automation.style_ambitious_line':
        "Nibura 40% gusa by'amafaranga yawe mu nyandiko z'umwenda za Distressed.",
    'investor.profile.automation.style_ten_businesses':
        "Nta nyandiko y'umwenda ya Distressed igurwa utaragira ubucuruzi 10. Strong na Stable zifunguriye uburyo bwose. Nta buryo busezeranya inyungu.",
    'investor.profile.automation.reinvest': 'Kongera gushora asigaye',
    'investor.profile.automation.reinvest_help':
        "Ubwishyu n'igishoro cyishyuwe bigera mu ikofi nkuru birashorwa hakurikijwe amategeko amwe. Amafaranga y'ibyagurishijwe ntashorwa.",
    'investor.profile.automation.exclude': 'Inzego zikurwamo',
    'investor.profile.automation.exclude_help':
        'Kubera imyemerere cyangwa indangagaciro. Ibikorwa byo muri izi nzego ntibizigera bigurwa mu izina ryawe.',
    'investor.profile.automation.exclude_empty':
        'Nta gikorwa kiratangazwa, nta nzego zo guhitamo.',
    'investor.profile.automation.save': 'Bika',
    'investor.profile.automation.saving': 'Biri kubikwa…',
    'investor.profile.automation.saved':
        'Byabitswe. Igenamiterere ryawe rizakurikizwa ku ishoramari rikurikira.',
    'investor.profile.automation.money_back': 'Subizwa amafaranga yanjye',
    'investor.profile.automation.money_back_help':
        "Uhagaritse ubu, nta kindi gishorwa mu izina ryawe. Ibi ni byo bizagaruka mu ikofi yawe uko inyandiko zawe z'umwenda zishyurwa, harimo n’izo wahisemo ubwawe.",
    'investor.profile.automation.money_back_committed':
        'Ayashowe mu bikorwa bitarishyurwa',
    'investor.profile.automation.money_back_notes': {
        one: "Ibisigaye ku nyandiko z'umwenda {count}",
        other: "Ibisigaye ku nyandiko z'umwenda {count}",
    },
    'investor.profile.automation.money_back_by':
        "Byose bizaba byagarutse bitarenze {date}, uko inyandiko z'umwenda zigera ku gihe cyazo.",
    'investor.profile.automation.recent': 'Ishoramari ryikora',
    'investor.profile.automation.recent_empty':
        'Nta na rimwe kugeza ubu. Bizagaragara hano amafaranga akimara gushorwa.',
    'investor.profile.automation.standby': 'Bitegereje',
    'investor.profile.automation.standby_help':
        'Aya makusanya yuzuye. Umushoramari nakuramo, umwanya wawe utegereje ukoreshwa mbere. Umwanya udakoreshejwe urekurwa iyo ikusanya ryujujwe cyangwa rifunzwe.',
    'investor.profile.automation.standby_line':
        '{amount} · byashyizweho {date}',
    'investor.profile.automation.standby_cancel': 'Hagarika',
    'investor.profile.automation.standby_cancelling': 'Birahagarikwa…',
    'investor.profile.automation.recent_unknown': 'Igikorwa',
    'investor.profile.automation.next': 'Hitamo umushinga ubwawe',
    'investor.profile.statements.intro':
        "Kuramo inyandiko z'ishoramari n'incamake z'imisoro. Buri imwe ikorwa hashingiwe ku mateka yemejwe y'ibikorwa byawe.",
    'investor.profile.statements.year': "UMWAKA W'IMISORO {year}",
    'investor.profile.statements.annual': "Incamake y'inyungu y'umwaka",
    'investor.profile.statements.annual_meta':
        'Inyungu yose yabonetse · ibiguzi byishyuwe',
    'investor.profile.statements.incomplete':
        'Umwaka ntirurangira · imibare iracyahinduka',
    'investor.profile.statements.download_annual': "Kuramo incamake y'umwaka",
    'investor.profile.statements.monthly': 'INYANDIKO ZA BURI KWEZI',
    'investor.profile.statements.pdf': 'Inyandiko ya PDF',
    'investor.profile.statements.month_open':
        '{month} ntirurangira · imibare ishobora guhinduka',
    'investor.profile.statements.none':
        "Nta nyandiko iraboneka. Iya mbere izaza nyuma y'ukwezi kwa mbere kwuzuye.",
    'investor.profile.statements.disclaimer':
        'Inyandiko zitangwa kugira ngo uzibike. Rozine ntitanga inama ku misoro — baza umujyanama wabigize umwuga.',

    'business.apply.business.unavailable': 'Ntibiboneka',
    'business.apply.business.ineligible': 'Ntiremerewe gusaba igishoro',
    'business.apply.business.requirement':
        'Amateka yagenzuwe: amezi {verified} kuri {required}',
    'business.apply.business.uploaded_statements': {
        one: 'Raporo {count} yoherejwe. Amezi ataragenzurwa abarwa iyo Audit Partner amaze kuyagenzura.',
        other: 'Raporo {count} zoherejwe. Amezi ataragenzurwa abarwa iyo Audit Partner amaze kuyagenzura.',
    },
    'business.apply.business.no_statements':
        'Nta raporo iroherezwa. Zohereze hepfo kugira ngo igenzura ritangire.',
    'business.apply.business.obligations':
        "Inguzanyo n'indi myenda isanzweho bigenzurwa muri iryo genzura rimwe, hifashishijwe raporo zawe n'ikigo gishinzwe amakuru y'inguzanyo. Nta kindi ugomba kohereza.",
    'business.apply.discard.open': 'Reka iyi nyandiko y’agateganyo',
    'business.apply.discard.confirm_title': 'Ureka iyi nyandiko y’agateganyo?',
    'business.apply.discard.confirm_body':
        'Izabikwa nk’amateka gusa kandi ntishobora kongera gufungurwa. Ushobora gutangira ubundi busabe uhereye ahabanza igihe icyo ari cyo cyose.',
    'business.apply.discard.confirm': 'Reka inyandiko',
    'business.apply.discard.discarding': 'Birimo kurekwa…',
    'business.apply.discard.keep': 'Yigumane',
    'business.apply.discard.failed':
        'Inyandiko ntiyashoboye kurekwa. Ongera ugerageze.',
    'business.apply.business.reason.VERIFIED_HISTORY_INSUFFICIENT':
        'Amezi amwe ya raporo zawe ntaragenzurwa. Ohereza amezi abura hano hepfo; azabarwa umaze kugenzurwa n’Audit Partner.',
    'business.apply.business.reason.STATEMENTS_OUT_OF_DATE':
        'Raporo zawe zagenzuwe zirangirira muri {through}, hashize iminsi irenga 45. Ohereza raporo za {month} hano hepfo; uzakomeza zimaze kugenzurwa n’Audit Partner.',
    'business.apply.business.reason.OBLIGATION_EVIDENCE_REQUIRED':
        'Inguzanyo zawe zisanzweho zikeneye gahunda yo kwishyura ikubiyemo amezi iki gishoro kizamara. Ikomoka ku isuzuma rya raporo zawe ryakozwe n’Audit Partner no ku makuru y’inguzanyo, bityo nta cyo ugomba kohereza. Rozine izakumenyesha nihagira igikenewe.',
    'business.apply.business.reason.STATEMENT_REVIEW_PENDING':
        'Raporo zawe nshya zitegereje isuzuma ry’Audit Partner. Amezi yamaze kugenzurwa akomeza kubarwa, bityo amashya yonyine ni yo agomba kugenzurwa. Rozine izakumenyesha nihagira igikenewe.',
    'business.apply.statements.title': 'Raporo za banki na Mobile Money',
    'business.apply.statements.body':
        "Ohereza raporo y'umwimerere ya buri konti ya banki na Mobile Money ikigo gikoresha (PDF, cyangwa CSV; buri imwe itarenze MB 10). Rozine irazisoma, hanyuma Audit Partner akazigenzura mbere y'uko imibare yawe n'ubushobozi bwawe bigaragara hano.",
    'business.apply.statements.empty': 'Nta raporo iraboneka.',
    'business.apply.statements.upload': 'Ohereza raporo',
    'business.apply.statements.failed':
        'Ntitwashoboye kubika iyi raporo. Ongera ugerageze.',
    'business.apply.statements.received': 'Yakiriwe {date}',
    'business.apply.statements.reading.reading': 'Irimo gusomwa',
    'business.apply.statements.reading.read': 'Yasomwe · itegereje kugenzurwa',
    'business.apply.statements.reading.needs_review':
        'Itsinda ryacu rizayigenzura',
    'business.apply.statements.reading.verified': 'Byemejwe',
    'business.apply.raise.target_required': 'Andika amafaranga ushaka gushaka.',
    'business.apply.raise.resized_reason':
        '{capacity} ni yo menshi ushobora gushaka ubu: ubushobozi bwawe bwo kuguza ni bwo bushyiraho iki gipimo.',
    'business.apply.raise.resized':
        'Wasabye {requested} · iki ni cyo cyifuzo wemera iyo usinye',
    'business.apply.raise.schedule': 'Gahunda yo kwishyura',
    'business.apply.raise.instalment': 'Icyiciro cya {n}',
    'business.apply.raise.instalment_final': 'Icyiciro cya {n} · cya nyuma',
    'business.apply.review.your_offer': 'Icyifuzo cyawe',
    'business.apply.review.flat_rate': '{rate}% ntihinduka',
    'business.apply.review.accept_offer':
        'Nemeye iki cyifuzo: {principal} mu mezi {months}, byishyurwa hakurikijwe gahunda iri haruguru.',
    'business.apply.review.no_offer':
        'Nta cyifuzo cyo kwemera kiraboneka. Subira ku gishoro cyawe ubone igiciro.',
    'business.apply.review.signatories': 'Abasinya',
    'business.apply.review.signatures_required':
        "Imikono isabwa n'ububasha bw'ikigo: {count}",
    'business.apply.review.signed_on': 'Yasinye · {date}',
    'business.apply.review.signer.signed': 'Yasinye',
    'business.apply.review.signer.pending': 'Birategerejwe',
    'business.apply.review.attestation':
        'Kwandika izina ryawe byemeza ko ari wowe usinya. Konti yawe yagenzuwe, si iri zina, ni yo isinya.',
    'business.apply.review.waiting':
        'Hategerejwe ko {names} asinya. Ubusabe bwoherezwa iyo imikono yose isabwa yabonetse.',
    'business.apply.review.signed':
        'Imikono yose isabwa yabonetse, bityo ubusabe bwawe bwoherejwe.',
    'business.apply.review.cannot_sign':
        "Umusinyi uri ku bubasha bw'ikigo bwagenzuwe ni we wenyine ushobora gusinya ubu busabe.",
    'business.apply.review.agreement_unavailable': 'Amasezerano ntararaboneka.',
    'business.apply.review.agreement_unavailable_body':
        "Rozine ntiratangaza amategeko n'imenyesha ry'ingaruka byemejwe kuri ubu busabe, bityo nta kintu cyo gusinya kiraboneka. Umushinga wawe n'icyifuzo cyawe biguma bibitswe.",
    'business.apply.statements.transcribe':
        "Andika imibare yo ku nyandiko z'konti",
    'business.transcription.title': "Andika imibare yo ku nyandiko z'konti",
    'business.transcription.intro':
        "Andukura buri kwezi uhereye ku nyandiko washyizeho: amafaranga ari kuri konti mu ntangiriro no ku iherezo, n'igikorwa cyose kiri hagati. Umugenzuzi (Audit Partner) agenzura iyi mibare ayigereranya n'inyandiko z'umwimerere. Ukwezi kubarwa ari uko kwemejwe.",
    'business.transcription.saved': 'Imibare yabitswe · ntiremezwa',
    'business.transcription.saved_verified':
        'Imibare yabitswe · yagenzuwe n’Audit Partner wawe',
    'business.transcription.verified.title': 'Byagenzuwe n’Audit Partner wawe',
    'business.transcription.verified.none':
        'Nta kwezi kuragenzurwa. Audit Partner asuzuma raporo zawe nyuma yo kubika imibare yazo.',
    'business.transcription.verified.months':
        'Amezi {count} yagenzuwe, kuva {from} kugeza {to}.',
    'business.transcription.verified.pending':
        'Imibare mishya itegereje isuzuma ry’Audit Partner wawe.',
    'business.transcription.verified.file': 'Byagenzuwe',
    'business.transcription.verified.awaiting': 'Bitegereje igenzura',
    'business.transcription.no_statements':
        'Banza ushyireho nibura inyandiko imwe ya banki cyangwa Mobile Money ku ntambwe ya 1. Hanyuma ugaruke wandike imibare yayo.',
    'business.transcription.view_only':
        'Ushobora kureba inyandiko zawe, ariko umuntu ushobora kubika ubusabe ni we wenyine wandika imibare yazo.',
    'business.transcription.months.title': 'Amezi inyandiko zawe zikubiyemo',
    'business.transcription.months.first': 'Uhereye',
    'business.transcription.months.last': 'Kugeza',
    'business.transcription.months.count': {
        one: 'Ukwezi {count} (ntarengwa {max})',
        other: 'Amezi {count} (ntarengwa {max})',
    },
    'business.transcription.accounts.title': 'Konti',
    'business.transcription.accounts.hint':
        'Ongeraho buri konti ya banki cyangwa Mobile Money inyandiko zikomokaho. Koresha inyuguti, imibare, - na _ mu izina.',
    'business.transcription.account.unnamed': 'Konti {number}',
    'business.transcription.account.name': 'Izina rya konti',
    'business.transcription.account.placeholder':
        'urugero BK-current cyangwa MoMo-0788',
    'business.transcription.account.from': 'Yafunguwe muri',
    'business.transcription.account.until': 'Yafunzwe muri',
    'business.transcription.account.open': 'Iracyakora',
    'business.transcription.account.remove': 'Kuraho {account}',
    'business.transcription.account.add': 'Ongeraho konti',
    'business.transcription.figures.title': 'Imibare ya buri kwezi',
    'business.transcription.figures.months': 'Hitamo ukwezi',
    'business.transcription.figures.heading': '{account} · {month}',
    'business.transcription.figures.sources': 'Ivuye ku nyandiko',
    'business.transcription.figures.opening':
        'Amafaranga yari kuri konti mu ntangiriro (RWF)',
    'business.transcription.figures.opening_fixed':
        'Avuye ku kwezi kwabanje, cyangwa 0 mu kwezi konti yafunguweho.',
    'business.transcription.figures.transactions': 'Ibikorwa',
    'business.transcription.figures.none': 'Nta gikorwa muri uku kwezi.',
    'business.transcription.figures.closing':
        'Amafaranga ari kuri konti ku iherezo ku nyandiko (RWF)',
    'business.transcription.figures.computed':
        'Ayo mu ntangiriro wongeyeho ibikorwa: RWF {amount}',
    'business.transcription.row.label': 'Igikorwa {number}',
    'business.transcription.row.date': 'Itariki',
    'business.transcription.row.direction': 'Amafaranga',
    'business.transcription.row.in': 'Yinjiye',
    'business.transcription.row.out': 'Yasohotse',
    'business.transcription.row.amount': 'Amafaranga (RWF)',
    'business.transcription.row.type': 'Icyo ari cyo',
    'business.transcription.row.choose': 'Hitamo…',
    'business.transcription.row.link.transfer':
        'Iyimurwa rimwe kuri konti yawe indi',
    'business.transcription.row.link.owner_return':
        'Amafaranga nyirayo yari yakuyemo yishyurwa',
    'business.transcription.row.reference': 'Nimero iri ku nyandiko',
    'business.transcription.row.remove': 'Kuraho {row}',
    'business.transcription.row.add': 'Ongeraho igikorwa',
    'business.transcription.type.in.operating_inflow':
        "Ibyagurishijwe cyangwa andi mafaranga y'ubucuruzi",
    'business.transcription.type.in.financing':
        'Inguzanyo cyangwa ishoramari byakiriwe',
    'business.transcription.type.in.transfer':
        'Iyimurwa rivuye kuri konti yawe indi',
    'business.transcription.type.in.owner_return':
        'Nyirayo yasubijemo amafaranga',
    'business.transcription.type.out.operating_outflow': "Ikiguzi cy'ubucuruzi",
    'business.transcription.type.out.debt_service': 'Kwishyura inguzanyo',
    'business.transcription.type.out.owner_draw': 'Nyirayo yakuyemo amafaranga',
    'business.transcription.type.out.transfer':
        'Iyimurwa rijya kuri konti yawe indi',
    'business.transcription.problem.months':
        "Hitamo ukwezi kwa mbere n'ukwa nyuma inyandiko zawe zikubiyemo.",
    'business.transcription.problem.too_many_months':
        'Hitamo amezi {max} gusa ntarengwa.',
    'business.transcription.problem.no_accounts': 'Ongeraho nibura konti imwe.',
    'business.transcription.problem.account_name':
        'Ha konti izina ukoresheje inyuguti, imibare, - na _.',
    'business.transcription.problem.account_duplicate':
        'Konti ebyiri zifite izina rimwe.',
    'business.transcription.problem.account_dates':
        'Konti ntishobora gufungwa itarafungurwa.',
    'business.transcription.problem.sources':
        'Hitamo inyandiko iyi mibare ikomokaho.',
    'business.transcription.problem.balance':
        'Andika amafaranga yo mu ntangiriro no ku iherezo mu mafaranga yuzuye.',
    'business.transcription.problem.row_amount':
        'Andika buri mubare mu mafaranga yuzuye.',
    'business.transcription.problem.row_date':
        'Itariki ya buri gikorwa igomba kuba muri uku kwezi.',
    'business.transcription.problem.row_reference':
        'Buri gikorwa gikeneye nimero yacyo.',
    'business.transcription.problem.row_type':
        'Hitamo icyo buri gikorwa ari cyo.',
    'business.transcription.problem.row_link':
        "Huza buri yimurwa cyangwa isubizwa n'uruhande rwaryo.",
    'business.transcription.problem.difference':
        "Uku kwezi ntiguhura: ayo mu ntangiriro wongeyeho ibikorwa agomba kungana n'ayo ku iherezo.",
    'business.transcription.problem.closed_balance':
        'Konti igomba kurangira kuri 0 mu kwezi yafunzweho.',
    'business.transcription.to_fix': {
        one: 'Ikintu {count} cyo gukosora mbere yo kubika',
        other: 'Ibintu {count} byo gukosora mbere yo kubika',
    },
    'business.transcription.reviewed':
        "Nagenzuye buri mubare nywugereranya n'inyandiko zanjye z'umwimerere.",
    'business.transcription.save': 'Bika imibare',
    'business.transcription.saving': 'Turabika…',
    'business.transcription.failed':
        'Ntitwashoboye kubika iyi mibare. Ongera ugerageze.',
    'business.apply.view_only':
        'Ushobora kureba ubu busabe, ariko ntushobora kubuhindura.',
    'business.apply.submitted.application_id': "Nimero y'ubusabe · {id}",
    'business.apply.outcome.checking.title': 'Turimo kureba ibyabaye',
    'business.apply.outcome.checking.body':
        "Umuyoboro wacitse mbere y'uko seriveri isubiza. Turimo kubaza niba icyifuzo cyawe cyakiriwe.",
    'business.apply.outcome.unconfirmed.title': 'Ntiturabasha kubyemeza',
    'business.apply.outcome.unconfirmed.body':
        'Nta kintu kizongera koherezwa kugeza seriveri yemeje uko icyifuzo cyawe cyagenze.',
    'business.apply.outcome.pending.title': 'Biracyakorwaho',
    'business.apply.outcome.pending.body':
        'Seriveri yakiriye icyifuzo cyawe kandi iracyagikoraho.',
    'business.apply.outcome.not_recorded.title': 'Nta gisubizo cyanditswe',
    'business.apply.outcome.not_recorded.body':
        'Seriveri nta gisubizo iragira ku cyifuzo cyawe. Ushobora kongera kohereza icyifuzo kimwe neza.',
    'business.apply.outcome.check_again': 'Ongera urebe',
    'business.apply.outcome.try_again': 'Ongera ugerageze',
    'business.apply.outcome.refused.VERSION_CONFLICT':
        'Ubu busabe bwahindutse kuva wabufungura. Twazanye verisiyo iheruka — yisuzume wongere ugerageze.',
    'business.apply.outcome.refused.IDEMPOTENCY_CONFLICT':
        "Iki cyifuzo cyakoreshejwe mbere n'andi makuru, bityo ntikongeye koherezwa. Twazanye verisiyo iheruka.",
    'business.apply.outcome.refused.QUOTE_STALE':
        "Igiciro cyawe cyahindutse mbere y'uko usinya. Suzuma icyifuzo gishya wongere ucyemere.",
    'business.apply.outcome.refused.DOCUMENT_VERSION_STALE':
        "Inyandiko cyangwa itangazo byahindutse mbere y'uko usinya. Soma verisiyo nshya wongere uyemere.",
    'business.apply.outcome.refused.ACTION_FORBIDDEN':
        'Ntushobora gukora iki gikorwa kuri ubu bucuruzi.',
    'business.apply.outcome.refused.MANDATE_REQUIRED':
        'Ububasha bwawe bwagenzuwe ntibukwemerera gusinyira ubu bucuruzi.',
    'business.apply.outcome.refused.NOT_FOUND': 'Ubu busabe ntibukikugeraho.',
    'business.apply.outcome.refused.denied':
        'Uburenganzira bwawe bwahindutse. Subira kuri porogaramu zawe wongere ugerageze.',
    'business.apply.outcome.refused.failed':
        'Seriveri ntiyabashije kubirangiza. Twazanye verisiyo iheruka.',
    'business.publish.unavailable':
        'Gutangaza bizafunguka ubusabe bwawe bumaze kwemezwa no gusinywa byuzuye, kandi uburyo bwo gushyira ku isoko bwiteguye.',

    'business.apply.outcome.refused.MANDATE_STALE':
        "Ububasha bwo gusinya bw'ikigo bwahindutse mbere y'uko usinya. Reba abagomba gusinya ubu, hanyuma wongere usinye.",

    'business.apply.review.document_summary': 'Incamake',
    'business.apply.outcome.refused.APPLICATION_PENDING_REVIEW':
        'Ubucuruzi bwawe bufite ubundi busabe burimo gusuzumwa. Uzashobora kongera gusaba bumaze gufatirwa icyemezo.',
    'business.apply.outcome.refused.APPLICATION_STEP_INVALID':
        'Subira kuri «Suzuma usinye» kugira ngo wohereze ubu busabe.',
    'business.apply.pending_review.link': 'Reba ubusabe burimo gusuzumwa',
    'business.apply.review.document_full_text': 'Inyandiko yuzuye',
    'business.apply.review.reduce.open': 'Fata amafaranga make',
    'business.apply.review.reduce.label': 'Amafaranga ushaka (RWF)',
    'business.apply.review.reduce.help':
        "Kugeza ku yo wahawe, mu nshuro z'amafaranga make ashobora gushorwa ya {unit}. Turongera kubara icyifuzo kuri aya mafaranga, ukongera kucyemera.",
    'business.apply.review.reduce.submit': 'Ongera ubare',
    'business.apply.review.reduce.cancel': 'Guma ku cyifuzo',
    'business.apply.review.reduced':
        'Wahisemo {principal} kuri {offered} wahawe.',
    'business.apply.review.use_full': 'Fata ayo wahawe yose',

    'business.apply.recalculating': 'Turimo kubara…',
    'auditor.capture.unavailable':
        'Porogaramu yo gufata amakuru ntiraboneka kuri uyu murimo, bityo amafoto no kwiyandikisha ku kibanza ntibishobora gufatwa. Nta buryo bwo kubifatira ku rubuga.',
    'auditor.photos.add_unavailable': 'Gufata ntibiboneka',
    'auditor.checkin.position_unavailable': 'Aho uri ntibiboneka',
    'auditor.ledger.ingested': 'Byakiriwe · ntibirasuzumwa',
    'auditor.reason.label': 'Impamvu',
    'auditor.reason.explanation_required':
        'Ibisobanuro bishingiye ku byabaye (ni ngombwa)',
    'auditor.reason.explanation_optional': 'Ibisobanuro (si ngombwa)',
    'auditor.outcome.conflict.blocking.reassignment_pending':
        "Inyungu wagaragaje yanditswe. Akazi kuri uyu murimo karahagaze mu gihe Ishami ry'Igenzura ritegura kuwuha undi.",
    'auditor.outcome.conflict.blocking.reassigned':
        'Inyungu wagaragaje yanditswe kandi {business} yahawe undi. Akazi kawe kuri uyu murimo karahagaze.',
    'auditor.outcome.conflict.blocking.recorded':
        'Inyungu wagaragaje yanditswe. Akazi kuri uyu murimo karahagaze.',
    'auditor.outcome.conflict.blocking.closed':
        "Inyungu wagaragaje yanditswe. Ishami ry'Igenzura ryafunze uyu murimo, kandi akazi kawe kuri wo karahagaze.",
    'auditor.seal.cites': 'Ibimenyetso: {ids}',
    'auditor.seal.evidence': "Ibimenyetso bishyirwaho kashe hamwe n'iyi raporo",
    'auditor.seal.versions':
        'Uburyo {procedure} · ibyabonetse {findings} · ibimenyetso {evidence}',
    'auditor.seal.code_title': 'Emeza ko ari wowe',
    'auditor.seal.code_lead':
        "Andika kode y'imibare itandatu iri muri porogaramu yawe y'umutekano kugira ngo ushyireho kashe ku ruhushya {licence}.",
    'auditor.seal.code_label': "Kode y'umutekano y'imibare itandatu",
    'auditor.seal.code_scope':
        'Iyi kode yemeza gusa ko ari wowe ushyiraho kashe. Nta cyo ivuga kuri telefoni cyangwa ibikoresho byakoreshejwe mu gufata ibimenyetso.',
    'auditor.seal.code_wrong':
        "Iyo kode ntihuye. Andika kode iriho ubu muri porogaramu yawe y'umutekano.",
    'auditor.seal.code_expired':
        "Iyemeza ryawe ryarangiye mbere y'uko kashe ishyirwaho. Andika kode nshya.",
    'auditor.seal.code_throttled':
        'Wagerageje inshuro nyinshi. Uzashobora kwandika kode nshya mu {wait}.',
    'auditor.seal.code_throttled_later':
        'Wagerageje inshuro nyinshi. Tegereza gato, hanyuma wandike kode nshya.',
    'auditor.seal.code_unreachable':
        'Ntibyashobotse kugera kuri Rozine ngo igenzure kode yawe. Nta cyashyizweho kashe — andika kode nshya wongere ugerageze.',
    'auditor.seal.sealing': 'Birashyirwaho kashe…',
    'auditor.seal.mfa_title':
        'Fungura uburyo bwo kwemeza kabiri kugira ngo ushyireho kashe',
    'auditor.seal.mfa_body':
        "Gushyiraho kashe bisaba kode ya porogaramu y'umutekano wemeje kuri konti yawe. Yishyireho mu igenamiterere ry'umutekano, hanyuma ugaruke ushyireho kashe.",
    'auditor.seal.mfa_settings': "Fungura igenamiterere ry'umutekano",
    'auditor.sealed.report_id': 'Raporo',
    'auditor.sealed.signature_ref': 'Umukono',
    'auditor.sealed.key_id': 'Urufunguzo',
    'auditor.sealed.amended_by':
        'Raporo {report} ikosora iyi; iyi raporo iguma uko yashyizweho kashe.',
    'auditor.sealed.open_amendment': 'Fungura ikosora',
    'auditor.sealed.verify': 'Genzura kashe',
    'auditor.audit.amends':
        'Iyi ni ikosora rifitanye isano na raporo {report}. Iyo raporo iguma idahindutse.',
    'auditor.audit.open_original': "Fungura iy'umwimerere",
    'auditor.audit.guide.label': 'Uko iyi ntambwe ikorwa',
    'auditor.audit.guide.how_to': 'Uko bikorwa',
    'auditor.audit.guide.part.do': 'Kora',
    'auditor.audit.guide.part.enter': 'Andika',
    'auditor.audit.guide.part.upload': 'Ohereza',
    'auditor.audit.guide.part.done': 'Birarangira iyo',
    'auditor.audit.guide.uploads_rule':
        'Fata gusa ibigaragaza umubare: raporo za konti, fagitire, inyemezabwishyu, amasezerano, amasezerano y’inguzanyo, impamyabumenyi, inyandiko-mvugo, raporo z’igenzura, n’amafoto y’aho ikorera n’imitungo. Ntuzigere ufata amazina cyangwa amakuru bwite y’abakozi (urupapuro rwa RSSB rugaragaza igiteranyo gusa, amazina apfutse), ijambobanga cyangwa PIN, amakuru y’ubuvuzi, cyangwa ikindi cyose kijyanye n’abandi bakiriya bawe. Ibyoherejwe birabitswe mu ibanga kandi bibonwa nawe, ubucuruzi na Rozine gusa.',
    'auditor.audit.guide.review.do':
        'Soma dosiye y’ubucuruzi mbere yo kujya aho bukorera.',
    'auditor.audit.guide.review.done':
        'Wasomye dosiye. Komeza ujye kwiyandikisha ko wahageze.',
    'auditor.audit.guide.review.how':
        'Fungura buri nyandiko iri muri dosiye maze wandike ibyo ukeneye kureba aho bukorera. Nta kintu cyandikwa muri iyi ntambwe.',
    'auditor.audit.guide.check_in.do':
        'Iyandikishe ko wageze aho ubucuruzi bukorera ukoresheje porogaramu yo gufata ibimenyetso.',
    'auditor.audit.guide.check_in.enter':
        'Nta cyo kwandika. Aho uri n’isaha bituruka kuri telefoni yawe.',
    'auditor.audit.guide.check_in.done':
        'Kwiyandikisha kwawe kwageze kandi kugaragara hano.',
    'auditor.audit.guide.check_in.how':
        'Hagarara imbere aho bukorera, fungura porogaramu yo gufata ibimenyetso, wemere ko ibona aho uri maze wiyandikishe. Kwiyandikisha aho uri hatagaragara neza bijya kugenzurwa; komeza.',
    'auditor.audit.guide.photos.do':
        'Fata buri foto isabwa ako kanya muri porogaramu yo gufata ibimenyetso.',
    'auditor.audit.guide.photos.upload':
        'Amafoto afashwe ako kanya gusa. Ayaturutse mu bubiko bw’amafoto ntiyemerwa.',
    'auditor.audit.guide.photos.done':
        'Buri foto isabwa yageze kandi ifite umutwe.',
    'auditor.audit.guide.photos.how':
        'Fotora aho bukorera n’ibicuruzwa nk’uko urutonde rubisaba. Buri foto ifite isaha yayo n’aho yafatiwe. Ongeraho amafoto gusa iyo agaragaza umubare.',
    'auditor.audit.guide.ledger.do':
        'Bara ibicuruzwa maze wandike agaciro k’ibyo wabaze.',
    'auditor.audit.guide.ledger.enter':
        'Agaciro k’ibicuruzwa mu mafaranga yuzuye, urugero 1250000.',
    'auditor.audit.guide.ledger.upload':
        'Igitabo cy’ibaruramari cy’umwimerere muri PDF cyangwa CSV, kitarenze MB 10.',
    'auditor.audit.guide.ledger.done':
        'Igitabo cyometseho kandi ikinyuranyo n’umubare watanzwe kigaragara.',
    'auditor.audit.guide.ledger.how':
        'Bara ibiri ku bubiko, ubare agaciro kabyo maze wandike igiteranyo. Hanyuma ometseho igitabo ubucuruzi bubika. Inyandiko yasikanwe idafite inyuguti ishyirwa ku igenzura ry’intoki.',
    'auditor.audit.guide.statements.do':
        'Soma ibyo raporo za banki, MoMo na POS ziri muri dosiye zivuga ku kwezi.',
    'auditor.audit.guide.statements.done':
        'Wasomye amafaranga yinjiye, ayasohotse n’asigaye mu kwezi.',
    'auditor.audit.guide.statements.how':
        'Fungura buri raporo urebe aho umubare uturuka. Nta cyandikwa hano; imibare ituruka kuri raporo.',
    'auditor.audit.guide.count.do':
        'Hitamo ibimenyetso wabonye koko, hanyuma wandike ibyo wabonye.',
    'auditor.audit.guide.count.enter':
        'Amafaranga ari mu kigega mu mafaranga yuzuye n’umubare w’ibicuruzwa wabaze. Urugero 450000 na 120.',
    'auditor.audit.guide.count.done':
        'Buri mubare wanditswe kandi buri kimenyetso kiri ku rutonde cyahiswemo.',
    'auditor.audit.guide.count.how':
        'Bara ubwawe amafaranga n’ibicuruzwa. Buri mubare ugereranywa na raporo ziri muri dosiye; nta na kimwe hano gituruka ku bucuruzi.',
    'auditor.audit.guide.cash_sales.do':
        'Andika ibyagurishijwe mu ntoki uku kwezi bitigeze bishyirwa kuri konti ya banki cyangwa mobile money.',
    'auditor.audit.guide.cash_sales.enter':
        'Umubare umwe w’amafaranga yuzuye. Urugero 15000. Andika 0 niba ibyagurishijwe byose byashyizwe kuri konti.',
    'auditor.audit.guide.cash_sales.done':
        'Hari umubare wanditse, n’iyo waba 0.',
    'auditor.audit.guide.cash_sales.how':
        'Gereranya igitabo cy’ibyagurishijwe n’inyemezabwishyu n’ibyashyizwe kuri konti biri kuri raporo. Amafaranga yagumishijwe yo kugarura cyangwa yakoreshejwe mbere yo kujya kuri banki abarwa nk’atashyizwe kuri konti.',
    'auditor.audit.guide.costs.do':
        'Shyira amafaranga yakoreshejwe uku kwezi mu byiciro bitandatu.',
    'auditor.audit.guide.costs.enter':
        'Umubare w’amafaranga yuzuye kuri buri cyiciro: ibicuruzwa, abakozi, aho bakorera, ingendo, imisoro n’ibindi. Urugero ibicuruzwa 400000. Andika 0 aho nta mafaranga yakoreshejwe.',
    'auditor.audit.guide.costs.done':
        'Buri cyiciro gifite umubare, n’iyo waba 0.',
    'auditor.audit.guide.costs.how':
        'Koresha inyemezabuguzi, inyemezabwishyu n’ibyishyuwe biri kuri raporo z’uku kwezi. Shyira buri gikoreshwa mu cyiciro kimwe gusa; ikitajya mu cyiciro na kimwe gishyirwa mu Bindi.',
    'auditor.audit.guide.history.do':
        'Gereranya buri kwezi kw’amateka yagenzuwe na raporo za konti z’ubucuruzi.',
    'auditor.audit.guide.history.done':
        'Washyizeho akamenyetso ko buri kwezi guhura na raporo.',
    'auditor.audit.guide.history.how':
        'Fungura raporo z’ukwezi, ugenzure amafaranga yinjiye n’ayasohotse ugereranyije n’umurongo, hanyuma ukomeze. Ikintu kidahura ukibaze ubucuruzi mbere yo gushyiraho akamenyetso.',
    'auditor.audit.guide.premises.do':
        'Vuga ufite aho ubucuruzi bukorera kandi ushyireho urutonde rw’imitungo yabwo y’ingenzi.',
    'auditor.audit.guide.premises.enter':
        'Ni ibyabwo, ni ubukode cyangwa babisangiye, hanyuma buri mutungo w’ingenzi n’agaciro kawo kagereranyijwe mu mafaranga yuzuye. Urugero Moto yo gutwara ibicuruzwa, 1800000.',
    'auditor.audit.guide.premises.done':
        'Hahiswemo ufite aho bakorera. Imitungo si itegeko; ntirenga 10.',
    'auditor.audit.guide.premises.how':
        'Saba icyangombwa cy’ubutaka cyangwa amasezerano y’ubukode. Zenguruka aho bakorera wandike gusa ibikoreshwa mu bucuruzi, nk’imodoka, imashini n’ibyumba bikonjesha.',
    'auditor.audit.guide.people.do':
        'Genzura umwirondoro wa buri muyobozi na buri nyirabwo, kandi wemeze imyirondoro y’abayobozi.',
    'auditor.audit.guide.people.done':
        'Igenzura ryombi ryashyizweho akamenyetso.',
    'auditor.audit.guide.people.how':
        'Gereranya indangamuntu ya buri muntu n’icyemezo cyo mu gitabo cya RDB. Emeza ko imyirondoro y’abayobozi yatanzwe ihura n’abantu wahuye na bo.',
    'auditor.audit.guide.registration.do':
        'Genzura icyemezo cy’iyandikwa kandi wandike itariki icyemezo cy’imisoro kizarangiriraho.',
    'auditor.audit.guide.registration.enter':
        'Itariki icyemezo cy’imisoro kizarangiriraho nk’uko yanditse ku cyemezo. Urugero 31 Werurwe 2027.',
    'auditor.audit.guide.registration.done':
        'Icyemezo cyashyizweho akamenyetso ko cyagenzuwe kandi itariki yanditswe.',
    'auditor.audit.guide.registration.how':
        'Izina n’umubare by’ikigo biri ku cyemezo cya RDB bigomba guhura n’ibiri muri dosiye. Soma itariki irangiriraho ku cyemezo cy’imisoro cya RRA.',
    'auditor.audit.guide.trading.do':
        'Andika ukwezi ubucuruzi bwatangiriyeho gukora.',
    'auditor.audit.guide.trading.enter':
        'Ukwezi n’umwaka. Urugero Kamena 2021.',
    'auditor.audit.guide.trading.done': 'Ukwezi kwanditswe.',
    'auditor.audit.guide.trading.how':
        'Koresha inyemezabuguzi, raporo ya konti cyangwa uruhushya rw’ubucuruzi rwa kera ubona, aho kuba itariki y’iyandikwa niba ubucuruzi bwaratangiye nyuma.',
    'auditor.audit.guide.available.do':
        'Saba kureba buri sanduku y’amafaranga na buri konti ya banki cyangwa mobile money ubucuruzi bwakwishyuramo uyu munsi.',
    'auditor.audit.guide.available.enter':
        'Igiteranyo gihari ubu, mu mafaranga yuzuye.',
    'auditor.audit.guide.available.done':
        'Buri gihamya wabonye cyashyizweho akamenyetso kandi igiteranyo cyanditswe.',
    'auditor.audit.guide.available.how':
        'Bara amafaranga ubwawe kandi usome amafaranga ari kuri konti muri porogaramu cyangwa kuri raporo y’uwo munsi, si ku mpapuro zacapwe mbere.',
    'auditor.audit.guide.reason.do':
        'Baza impamvu kwishyura byatinze uhitemo impamvu imwe ihuye neza.',
    'auditor.audit.guide.reason.enter':
        'Impamvu imwe yo ku rutonde, n’inyandiko ngufi niba ari Ibindi.',
    'auditor.audit.guide.reason.done': 'Impamvu yatoranyijwe.',
    'auditor.audit.guide.reason.how':
        'Andika ibyo wabwiwe n’ibyo wabonye. Ntukemere gahunda, itariki nshya cyangwa igabanywa: nta mishyikirano ibera muri uru ruzinduko.',
    'auditor.audit.guide.drawings.do':
        'Andika ibyo ba nyir’ubucuruzi bakuyemo muri uku kwezi.',
    'auditor.audit.guide.drawings.enter':
        'Umubare umwe mu mafaranga yuzuye. Urugero 150000. Andika 0 niba nta cyakuwemo.',
    'auditor.audit.guide.drawings.done': 'Umubare wanditswe, n’iyo waba 0.',
    'auditor.audit.guide.drawings.how':
        'Shakisha amafaranga yoherejwe cyangwa yafashwe na ba nyirabwo muri raporo no mu gitabo cy’amafaranga. Bara imishahara ya ba nyirabwo gusa niba itari ku rutonde rw’abakozi.',
    'auditor.audit.guide.loans.do':
        'Andika buri mwenda ubucuruzi bufitiye undi utari Rozine.',
    'auditor.audit.guide.loans.enter':
        'Kuri buri mwenda: uwawutanze, ayasigaye kwishyurwa n’ayishyurwa buri kwezi, mu mafaranga yuzuye. Urugero Bank of Kigali, 2400000 na 200000.',
    'auditor.audit.guide.loans.done':
        'Buri mwenda ufite uwawutanze n’ayasigaye. Ubucuruzi butagira indi myenda bukomeza nta mwenda wanditswe.',
    'auditor.audit.guide.loans.how':
        'Baza nyir’ubucuruzi kandi urebe muri raporo niba hari ubwishyu buhoraho. Soma imibare mu masezerano y’inguzanyo cyangwa muri raporo iheruka y’uwatanze umwenda.',
    'auditor.audit.guide.differences.do':
        'Ha buri mpamvu y’itandukaniro ry’amafaranga umubare kugeza ntacyo gisigaye cyo gusobanura.',
    'auditor.audit.guide.differences.enter':
        'Amafaranga yuzuye kuri buri mpamvu. Urugero 20000 ku mafaranga yakoreshejwe ku giti cye na 6000 ku ikosa ryo kwandika.',
    'auditor.audit.guide.differences.done':
        'Imibare iteranyijwe ingana n’itandukaniro ryose, ku ifaranga. Ukwezi kudafite itandukaniro nta cyo gusobanura.',
    'auditor.audit.guide.differences.how':
        'Baza nyir’ubucuruzi kuri buri cyuho kandi ubigenzure mu gitabo cy’ibaruramari cyangwa inyemezabuguzi. Koresha impamvu ziri ku rutonde gusa; imibare ifungiranwa hamwe n’ibyagaragaye ku mafaranga.',
    'auditor.differences.title': 'Sobanura itandukaniro',
    'auditor.differences.lead':
        'Gabanya icyuho kiri hagati y’amafaranga wabaze n’ibyo raporo zivuga ukurikije impamvu zacyo, ku ifaranga.',
    'auditor.differences.lead_none':
        'Amafaranga wabaze ahura n’ibyo raporo zivuga, nta cyo gusobanura.',
    'auditor.differences.reported': 'Raporo',
    'auditor.differences.observed': 'Ibyabazwe',
    'auditor.differences.difference': 'Itandukaniro',
    'auditor.differences.unavailable': 'Ntibihari',
    'auditor.differences.lead_declared':
        'Gabanya itandukaniro ry’amafaranga, ry’amafaranga yakoreshejwe n’ibyo ba nyirabwo bakuyemo mu mpamvu zaryo, kugeza ku ifaranga.',
    'auditor.differences.lead_none_declared':
        'Amafaranga, ayakoreshejwe n’ibyo ba nyirabwo bakuyemo birahura, nta cyo gusobanura.',
    'auditor.differences.parts': 'Ibindi byo gusobanura',
    'auditor.differences.part.costs':
        'Amafaranga yakoreshejwe: yatangajwe {declared}, yagenzuwe {verified}',
    'auditor.differences.part.drawings':
        'Ibyo ba nyirabwo bakuyemo: byatangajwe {declared}, byagenzuwe {verified}',
    'auditor.differences.not_recorded': 'ntibyanditswe',
    'auditor.differences.total': 'Igiteranyo cyo gusobanura',
    'auditor.differences.causes': 'Impamvu',
    'auditor.differences.amount': 'Umubare kuri {cause}',
    'auditor.differences.balanced': 'Itandukaniro ryose ryasobanuwe.',
    'auditor.differences.left': 'Hasigaye {amount} byo gusobanura.',
    'auditor.differences.over':
        '{amount} birenze itandukaniro. Gabanya umubare.',
    'auditor.differences.cause.unrecorded_sales': 'Ibyagurishijwe bitanditswe',
    'auditor.differences.cause.unproven_expense': 'Ikiguzi kidafite gihamya',
    'auditor.differences.cause.personal_spending':
        'Amafaranga y’ubucuruzi yakoreshejwe ku giti cye',
    'auditor.differences.cause.wrong_month': 'Byanditswe mu kwezi kutari ko',
    'auditor.differences.cause.entry_error': 'Ikosa ryo kwandika',
    'auditor.differences.cause.counted_twice': 'Byabazwe kabiri',
    'auditor.cash_sales.title':
        'Ibyagurishijwe mu ntoki bitashyizwe kuri konti',
    'auditor.cash_sales.lead':
        'Amafaranga yinjiye mu ntoki uku kwezi atigeze agera kuri konti ya banki cyangwa mobile money, bikurikijwe igitabo cy’ibyagurishijwe n’inyemezabwishyu.',
    'auditor.cash_sales.amount': 'Atashyizwe kuri konti uku kwezi',
    'auditor.cash_sales.hint':
        'Andika 0 niba ibyagurishijwe mu ntoki byose byashyizwe kuri konti.',
    'auditor.costs.title': 'Amafaranga yakoreshejwe',
    'auditor.costs.lead':
        'Amafaranga yakoreshejwe uku kwezi mu byiciro bitandatu ubucuruzi nabwo bukoresha mu mibare yabwo ya buri kwezi.',
    'auditor.costs.category.stock': 'Ibicuruzwa n’ibikoresho',
    'auditor.costs.category.staff': 'Abakozi',
    'auditor.costs.category.premises': 'Aho bakorera',
    'auditor.costs.category.transport': 'Ingendo',
    'auditor.costs.category.taxes': 'Imisoro n’amahoro',
    'auditor.costs.category.other': 'Ibindi',
    'auditor.costs.declared': 'Byatangajwe {amount}',
    'auditor.costs.declared_total': 'Byatangajwe n’ubucuruzi',
    'auditor.costs.verified_gap': 'Itandukaniro n’ibyatangajwe',
    'auditor.costs.use_declared': 'Hera ku mibare yatangajwe',
    'auditor.costs.declared_hint':
        'Ubucuruzi bwatangaje iyi mibare y’uku kwezi. Genzura buri mubare ukoresheje raporo za banki n’inyemezabwishyu, uwukosore; itandukaniro ryose risobanurwa ku ntambwe ya 9.',
    'auditor.costs.not_declared':
        'Ubucuruzi ntiburohereza imibare y’uku kwezi, nta cyo kugereranya.',
    'auditor.costs.total': 'Igiteranyo cy’amafaranga yakoreshejwe',
    'auditor.costs.hint':
        'Andika 0 ku cyiciro kitagize amafaranga yakoreshejwe uku kwezi.',
    'auditor.history.title': 'Amateka y’ubucuruzi',
    'auditor.history.lead':
        'Amafaranga yinjiye n’ayasohotse yagenzuwe mu mezi {count} ashize, uhereye ku vuba.',
    'auditor.history.none': 'Nta mateka yagenzuwe arashyirwa muri dosiye.',
    'auditor.history.month': 'Ukwezi',
    'auditor.history.in': 'Ayinjiye (RWF)',
    'auditor.history.out': 'Ayasohotse (RWF)',
    'auditor.history.checked':
        'Nagereranyije buri kwezi na raporo za konti kandi birahura.',
    'auditor.premises.title': 'Aho ikorera n’imitungo',
    'auditor.premises.lead':
        'Ufite aho ubucuruzi bukorera, n’imitungo y’ingenzi bukoresha.',
    'auditor.premises.tenure': 'Aho bakorera ni',
    'auditor.premises.tenure.owned': 'Iby’ubucuruzi',
    'auditor.premises.tenure.rented': 'Ubukode',
    'auditor.premises.tenure.shared': 'Babisangiye n’ubundi bucuruzi',
    'auditor.premises.assets': 'Imitungo y’ingenzi',
    'auditor.premises.none':
        'Nta mutungo wanditswe. Komeza niba ubucuruzi budafite na umwe.',
    'auditor.premises.item': 'Umutungo wa {number}',
    'auditor.premises.asset': 'Icyo ari cyo',
    'auditor.premises.value': 'Agaciro kagereranyijwe (RWF)',
    'auditor.premises.remove': 'Kuraho umutungo wa {number}',
    'auditor.premises.add': 'Ongeraho umutungo',
    'auditor.people.title': 'Abayobozi, ba nyirabwo n’abacunga',
    'auditor.people.lead':
        'Genzura abafite n’abayobora ubucuruzi mbere y’uko bushyirwa ku isoko bwa mbere.',
    'auditor.people.owners_confirmed':
        'Nagenzuye indangamuntu ya buri muyobozi na buri nyirabwo mu gitabo cya RDB.',
    'auditor.people.management_confirmed':
        'Imyirondoro y’abayobozi ihura n’abantu nahuye na bo.',
    'auditor.registration.title': 'Iyandikwa n’imisoro',
    'auditor.registration.lead':
        'Icyemezo cya RDB n’icyemezo cy’imisoro cya RRA, nk’uko wabibonye.',
    'auditor.registration.confirmed':
        'Icyemezo cya RDB gihura n’izina n’umubare by’ubucuruzi.',
    'auditor.registration.no_tax':
        'Ubucuruzi nta cyemezo cyo kwishyura imisoro bufite',
    'auditor.registration.tax': 'Icyemezo cy’imisoro kirangira',
    'auditor.trading.title': 'Itariki ubucuruzi bwatangiye',
    'auditor.trading.lead':
        'Ukwezi ubucuruzi bwatangiriyeho gukora, bikurikijwe inyandiko zabwo za mbere.',
    'auditor.trading.since': 'Bukora kuva',
    'auditor.available.title': 'Amafaranga ahari ubu',
    'auditor.available.lead':
        'Kwishyura byatinze iminsi 7. Andika ibyo ubucuruzi bwakwishyuza uyu munsi.',
    'auditor.available.proofs': 'Ibihamya byabonetse',
    'auditor.available.amount': 'Ahari ubu',
    'auditor.available.hint':
        'Amafaranga mu ntoki hiyongereyeho ari kuri banki na mobile money. Andika 0 niba nta yo.',
    'auditor.late_reason.title': 'Impamvu byatinze',
    'auditor.late_reason.lead':
        'Hitamo impamvu ihuye neza. Nta mishyikirano ibera muri uru ruzinduko.',
    'auditor.late_reason.option.sales_fell': 'Ibicuruzwa byagabanutse',
    'auditor.late_reason.option.customers_owe': 'Abakiriya ntibarishyura',
    'auditor.late_reason.option.unexpected_cost': 'Ikiguzi kitari giteganyijwe',
    'auditor.late_reason.option.stock_bought':
        'Amafaranga yaguzwemo ibicuruzwa',
    'auditor.late_reason.option.owner_away': 'Nyirabwo ntahari cyangwa arwaye',
    'auditor.late_reason.option.trading_stopped': 'Ubucuruzi bwarahagaze',
    'auditor.late_reason.option.other': 'Ibindi',
    'auditor.late_reason.note': 'Inyandiko (si ngombwa)',
    'auditor.late_reason.note_required': 'Vuga ibyabaye',
    'auditor.drawings.title': 'Ibyafashwe na ba nyirabwo',
    'auditor.drawings.lead':
        'Ibyo ba nyir’ubucuruzi bakuyemo muri uku kwezi, ukurikije raporo n’igitabo cy’amafaranga.',
    'auditor.drawings.amount': 'Ibyakuwemo na ba nyirabwo muri uku kwezi',
    'auditor.drawings.declared':
        'Ubucuruzi bwatangaje {amount} byahawe ba nyirabwo.',
    'auditor.drawings.use_declared': 'Hera ku mubare watangajwe',
    'auditor.drawings.declared_hint':
        'Wugenzure ukoresheje raporo za banki n’igitabo cy’amafaranga, uwukosore; itandukaniro ryose risobanurwa ku ntambwe ya 9.',
    'auditor.drawings.not_declared':
        'Ubucuruzi ntiburohereza imibare y’uku kwezi, nta cyo kugereranya.',
    'auditor.drawings.hint': 'Andika 0 niba ba nyirabwo nta cyo bakuyemo.',
    'auditor.loans.title': 'Indi myenda',
    'auditor.loans.lead':
        'Buri mwenda ubucuruzi bufitiye undi utari Rozine, ukurikije amasezerano cyangwa raporo y’uwatanze umwenda.',
    'auditor.loans.none':
        'Nta yindi myenda yanditswe. Komeza niba ubucuruzi nta wundi bubereyemo umwenda.',
    'auditor.loans.item': 'Umwenda wa {number}',
    'auditor.loans.lender': 'Uwatanze umwenda',
    'auditor.loans.outstanding': 'Ayasigaye (RWF)',
    'auditor.loans.monthly_payment': 'Ayishyurwa buri kwezi (RWF)',
    'auditor.loans.remove': 'Kuraho umwenda wa {number}',
    'auditor.loans.add': 'Ongeraho umwenda',
    'auditor.audit.guide.staff.do':
        'Andika umubare w’abakozi b’ubucuruzi, ukurikije imenyekanisha rya RSSB.',
    'auditor.audit.guide.staff.enter':
        'Umubare wuzuye umwe. Urugero 6. Andika 0 niba nta mukozi uhari.',
    'auditor.audit.guide.staff.done':
        'Umubare wanditswe kandi urupapuro rw’igiteranyo rwa RSSB rwagenzuwe.',
    'auditor.audit.guide.staff.how':
        'Saba imenyekanisha rya RSSB riheruka usome igiteranyo ku rupapuro rw’incamake. Saba nyir’ubucuruzi gupfuka amazina; Rozine ntiyakira amakuru y’abakozi.',
    'auditor.audit.guide.expiries.do':
        'Andika igihe ibyemezo by’imisoro na RSSB birangirira.',
    'auditor.audit.guide.expiries.enter':
        'Amatariki abiri, nk’uko yanditse kuri buri cyemezo. Urugero 31/03/2027.',
    'auditor.audit.guide.expiries.done':
        'Amatariki yombi yanditswe, n’iyo imwe yaba yararenze.',
    'auditor.audit.guide.expiries.how':
        'Soma buri tariki ku cyemezo ubwacyo, si ku byo nyir’ubucuruzi avuga. Icyemezo cyarangiye cyandikwa uko wakibonye.',
    'auditor.audit.guide.loan_use.do':
        'Vuga uko amafaranga y’inguzanyo ya Rozine yakoreshejwe uku kwezi.',
    'auditor.audit.guide.loan_use.enter':
        'Hitamo uko byateganyijwe, igice cyangwa si uko byateganyijwe. Ibitari uko byateganyijwe bisaba umurongo umwe, urugero: igice cyishyuye ubukode bw’Ukwakira.',
    'auditor.audit.guide.loan_use.done':
        'Igisubizo cyahiswemo, hamwe n’umurongo uvuga aho amafaranga yagiye niba atakoreshejwe uko byateganyijwe.',
    'auditor.audit.guide.loan_use.how':
        'Gereranya ibyo amafaranga yishyuye n’icyo prospectus yavuze. Genzura inyemezabuguzi cyangwa raporo z’ibyishyuwe binini.',
    'auditor.audit.guide.changes.do':
        'Baza ku mpinduka enye kuva igenzura riheruka.',
    'auditor.audit.guide.changes.enter':
        'Yego cyangwa oya kuri buri imwe: inguzanyo nshya, guhindura umuyobozi, guhindura ba nyir’ubucuruzi, ikirego mu rukiko.',
    'auditor.audit.guide.changes.done': 'Buri kibazo gifite yego cyangwa oya.',
    'auditor.audit.guide.changes.how':
        'Baza nyir’ubucuruzi buri kibazo mu magambo yoroshye kandi ugenzure icyemezo cy’iyandikwa cyangwa amasezerano y’inguzanyo aho bishoboka. Yego ifungiranwa hamwe na raporo.',
    'auditor.staff.title': 'Umubare w’abakozi',
    'auditor.staff.lead':
        'Umubare w’abakozi b’ubucuruzi, usomwe ku rupapuro rw’igiteranyo rwa RSSB.',
    'auditor.staff.count': 'Abakozi',
    'auditor.staff.rssb_checked':
        'Nabigenzuye ku rupapuro rw’igiteranyo rwa RSSB, amazina apfutse.',
    'auditor.expiries.title': 'Amatariki y’irangira ry’imisoro na RSSB',
    'auditor.expiries.lead': 'Itariki y’irangira yanditse kuri buri cyemezo.',
    'auditor.expiries.tax': 'Icyemezo cy’imisoro kirangira',
    'auditor.expiries.rssb': 'Icyemezo cya RSSB kirangira',
    'auditor.loan_use.title': 'Ikoreshwa ry’amafaranga y’inguzanyo',
    'auditor.loan_use.lead':
        'Niba amafaranga y’inguzanyo ya Rozine yarakoreshejwe nk’uko prospectus yabivuze.',
    'auditor.loan_use.option.as_planned': 'Uko byateganyijwe',
    'auditor.loan_use.option.partly': 'Igice uko byateganyijwe',
    'auditor.loan_use.option.not_as_planned': 'Si uko byateganyijwe',
    'auditor.loan_use.note': 'Icyitonderwa (si ngombwa)',
    'auditor.loan_use.note_required': 'Amafaranga yagiye he?',
    'auditor.changes.title': 'Impinduka',
    'auditor.changes.lead': 'Hari muri ibi cyahindutse kuva igenzura riheruka?',
    'auditor.changes.kind.new_debt': 'Inguzanyo cyangwa umwenda mushya',
    'auditor.changes.kind.director_change': 'Guhindura umuyobozi',
    'auditor.changes.kind.ownership_change':
        'Guhindura ba nyir’ubucuruzi cyangwa abanyamigabane',
    'auditor.changes.kind.legal_claim': 'Ikirego mu rukiko ku bucuruzi',
    'auditor.changes.yes': 'Yego',
    'auditor.changes.no': 'Oya',
    'auditor.audit.guide.seal.do':
        'Genzura ibyavuyemo, hanyuma ushyireho kashe ukoresheje kode yawe.',
    'auditor.audit.guide.seal.enter':
        'Kode y’imibare itandatu iva muri porogaramu yawe yo kwemeza.',
    'auditor.audit.guide.seal.done':
        'Intambwe zose zabanje zarangiye. Gushyiraho kashe ntibikora mbere y’aho.',
    'auditor.audit.guide.seal.how':
        'Ongera usome ibyagaragaye. Iyo ushyizeho kashe, raporo iba ntakuka mu izina ry’uruhushya rwawe kandi ubucuruzi bugira amasaha 24 yo kuyijuririra.',
    'auditor.receipt.title': 'Inyungu yanditswe',
    'auditor.receipt.body.reassignment_pending':
        "Inyungu wagaragaje yanditswe. Akazi kuri uyu murimo karahagaze mu gihe Ishami ry'Igenzura ritegura kuwuha undi.",
    'auditor.receipt.body.reassigned':
        'Inyungu wagaragaje yanditswe kandi umurimo wahawe undi. Ntukibasha kugera kuri dosiye yawo.',
    'auditor.receipt.body.recorded':
        'Inyungu wagaragaje yanditswe. Akazi kuri uyu murimo karahagaze, kandi ntukibasha kugera kuri dosiye yawo.',
    'auditor.receipt.body.closed':
        "Inyungu wagaragaje yanditswe. Ishami ry'Igenzura ryafunze uyu murimo, kandi ntukibasha kugera kuri dosiye yawo.",
    'auditor.receipt.status': 'Umurimo',
    'auditor.receipt.state.reassignment_pending': 'Gutegereza guhabwa undi',
    'auditor.receipt.state.reassigned': 'Wahawe undi',
    'auditor.receipt.state.recorded': 'Byanditswe',
    'auditor.receipt.state.closed': "Byafunzwe n'Ishami ry'Igenzura",
    'auditor.receipt.kind': "Ubwoko bw'inyungu",
    'auditor.receipt.declared': 'Byatangajwe',
    'auditor.receipt.note': 'Ibisobanuro byawe',
    'auditor.evidence.title': 'Ibimenyetso',
    'auditor.evidence.captured': 'Byafashwe',
    'auditor.evidence.source': 'Inkomoko',
    'auditor.evidence.attestation': 'Icyemezo cya telefoni',
    'auditor.evidence.position': 'Aho byafatiwe',
    'auditor.evidence.accuracy': "Ubunyangamugayo bw'aho",
    'auditor.evidence.metres': '±{metres} m',
    'auditor.evidence.unavailable': 'Ntibiboneka',
    'auditor.evidence.digest': 'SHA-256 {digest}…',
    'auditor.evidence.source_companion_device': 'Porogaramu yo gufata',
    'auditor.evidence.source_web_upload': 'Byoherejwe ku rubuga',
    'auditor.evidence.attestation_verified': 'Byemejwe',
    'auditor.evidence.attestation_unverified': 'Ntibyemejwe',
    'auditor.evidence.attestation_unavailable': 'Ntibiboneka',
    'auditor.evidence.kind.photo': "Ifoto y'ikibanza",
    'auditor.evidence.kind.check_in': 'Kwiyandikisha ku kibanza',
    'auditor.evidence.kind.ledger': "Igitabo cy'ibaruramari",
    'auditor.evidence.kind.statement': "Inyandiko y'imari",
    'auditor.evidence.kind.licence_certificate': "Icyemezo cy'uruhushya",
    'auditor.command.checking.title': 'Turareba uko byagenze',
    'auditor.command.checking.body':
        "Igisubizo cy'igikorwa cyawe giheruka cyabuze, bityo Rozine irareba niba cyanditswe. Nta kintu cyongera koherezwa muri icyo gihe.",
    'auditor.command.unconfirmed.title':
        'Ntitwashoboye kwemeza igikorwa cyawe giheruka',
    'auditor.command.unconfirmed.body':
        'Ntibyashobotse kugera kuri Rozine ngo irebe niba cyanditswe. Ongera urebe mbere yo gukora ikindi — ntikizoherezwa kabiri.',
    'auditor.command.pending.title': 'Byanditswe — biracyakorwa',
    'auditor.command.pending.body':
        'Rozine yakiriye igikorwa cyawe giheruka kandi iracyagikoraho. Ongera urebe mu kanya.',
    'auditor.command.not_recorded.title': 'Ntibyanditswe',
    'auditor.command.not_recorded.body':
        "Rozine nta nyandiko ifite y'igikorwa cyawe giheruka. Ushobora kongera kohereza ubusabe bumwe; ntibushobora gukorwa kabiri.",
    'auditor.command.check_again': 'Ongera urebe',
    'auditor.command.try_again': 'Ongera ugerageze',
    'auditor.command.refused.VERSION_CONFLICT':
        'Iyi nyandiko yahindutse kuva uyifunguye. Paji yavuguruwe — yirebe wongere ugerageze.',
    'auditor.command.refused.IDEMPOTENCY_CONFLICT':
        'Ubu busabe bwakoreshejwe ku kindi gikorwa. Ongera utangire uhereye kuri paji yavuguruwe.',
    'auditor.command.refused.DIGEST_STALE':
        'Ibimenyetso byahindutse nyuma yo kureba incamake. Reba incamake nshya wemeze ukoresheje kode nshya.',
    'auditor.command.refused.EVIDENCE_VERSION_STALE':
        'Ibimenyetso byahindutse nyuma yo kureba incamake. Reba incamake nshya wongere wemeze.',
    'auditor.command.refused.FINDINGS_VERSION_STALE':
        'Ibyabonetse byahindutse nyuma yo kureba incamake. Reba incamake nshya wongere wemeze.',
    'auditor.command.refused.PROCEDURE_VERSION_STALE':
        "Verisiyo y'uburyo yahindutse. Reba incamake nshya wongere wemeze.",
    'auditor.command.refused.MANDATE_STALE':
        "Amabwiriza y'umurimo wawe yahindutse. Reba paji yavuguruwe wongere wemeze.",
    'auditor.command.refused.ACTION_FORBIDDEN':
        'Ntukibasha gukora ibi kuri uyu murimo. Uburenganzira bwawe bwahindutse.',
    'auditor.command.refused.NOT_FOUND': 'Iyi nyandiko ntuyemerewe.',
    'auditor.command.refused.STEP_UP_INVALID':
        "Iryo yemeza ntiryakunze. Andika kode nshya yo muri porogaramu yawe y'umutekano.",
    'auditor.command.refused.STEP_UP_EXPIRED':
        "Iryo yemeza ryarangiye mbere yo gushyiraho kashe. Andika kode nshya yo muri porogaramu yawe y'umutekano.",
    'auditor.command.refused.denied':
        'Uburenganzira bwawe bwahindutse, bityo ntibyakozwe.',
    'auditor.command.refused.failed':
        'Ntibyashobotse. Vugurura paji wongere ugerageze.',
    'auditor.accreditation.badge.none': 'Nta cyemezo',
    'auditor.accreditation.badge.first_pending': 'Birasuzumwa',
    'auditor.accreditation.none_line': 'Nta ruhushya rwanditswe',
    'auditor.accreditation.none_body':
        "Ohereza uruhushya rwawe rwa ICPAR ngo rusuzumwe. Kuruhereza ntibiguha uburenganzira: uzahabwa akazi ari uko umukozi wa Rozine ubifitiye uburenganzira yanditse igenzura rya ICPAR n'amatariki yaryo.",
    'auditor.accreditation.first_pending_title':
        'Icyemezo cya mbere kirasuzumwa',
    'auditor.accreditation.evidence_line': 'Icyemezo {id} · SHA-256 {digest}…',
    'auditor.accreditation.expiry_label_first':
        'Itariki uruhushya rurangiriraho',
    'auditor.accreditation.first_submit': 'Ohereza icyemezo cyawe',

    'auditor.availability.locked':
        'Ntushobora guhindura uko uboneka hano muri iki gihe.',
    'auditor.home.unavailable': 'Ntibiboneka',

    'auditor.availability.home_paused_locked':
        'Ntuhabwa imirimo yihuse muri iki gihe',

    'business.grow.starting': 'Biratangira…',

    'auditor.conflict.not_allowed':
        'Ntukibasha gutanga itangazo kuri iyi dosiye, bityo itangazo ryawe ntiryoherejwe.',

    'auditor.jobs.accept_due': 'Emera · birangire {time}',
    'auditor.jobs.accept_plain': 'Emera',
    'auditor.jobs.offer_open':
        'Icyifuzo gifunguye kugeza {time} · hasigaye {left}',
    'auditor.jobs.offer_label': 'Igihe gisigaye cyo kwemera iki cyifuzo',
    'auditor.jobs.offer_closed': 'Iki cyifuzo cyafunzwe',
    'auditor.command.refused.ASSIGNMENT_ACCEPTANCE_EXPIRED':
        'Iki cyifuzo cyafunzwe mbere y’uko kwemera kwawe kugera kuri Rozine, bityo ntikwakiriwe. Paji yavuguruwe.',

    'auditor.standing.reason.ACCREDITATION_REQUIRED':
        'Nta cyemezo cyemejwe urabona.',
    'auditor.command.refused.ACCREDITATION_REQUIRED':
        'Nta cyemezo cyemejwe urabona. Ntushobora guhabwa akazi mbere y’icyo gihe, bityo nta cyahinduwe.',
    'auditor.standing.reason.ACCREDITATION_EXPIRED':
        'Uruhushya rwawe rwarangiye. Ruvugurure kugira ngo wongere uhabwe akazi.',
    'auditor.command.refused.ACCREDITATION_EXPIRED':
        'Uruhushya rwawe rwarangiye. Ruvugurure kugira ngo wongere uhabwe akazi. Ntushobora guhabwa akazi mbere y’icyo gihe, bityo nta cyahinduwe.',
    'auditor.standing.reason.ACCREDITATION_SUSPENDED':
        "Icyemezo cyawe cyahagaritswe n'Ishami ry'Igenzura.",
    'auditor.command.refused.ACCREDITATION_SUSPENDED':
        "Icyemezo cyawe cyahagaritswe n'Ishami ry'Igenzura. Ntushobora guhabwa akazi mbere y’icyo gihe, bityo nta cyahinduwe.",
    'auditor.standing.reason.STANDING_CHECK_REQUIRED':
        "Igenzura ry'uburenganzira bwawe rikorwa n'Ishami ry'Igenzura rirategerejwe.",
    'auditor.command.refused.STANDING_CHECK_REQUIRED':
        "Igenzura ry'uburenganzira bwawe rikorwa n'Ishami ry'Igenzura rirategerejwe. Ntushobora guhabwa akazi mbere y’icyo gihe, bityo nta cyahinduwe.",
    'auditor.standing.paused_until_restored':
        'Kugabanya akazi byahagaze kugeza uburenganzira bwawe bugaruwe. Icyemezo cyawe cyo kwakira igenzura kiragumaho.',
    'auditor.standing.turning_on':
        'Kubifungura ntibizakuzanira ibyifuzo kugeza uburenganzira bwawe bugaruwe.',

    'auditor.accreditation.licence_title': 'Uruhushya rwo gukora umwuga',
    'auditor.accreditation.view_certificate': 'Kuramo icyemezo cyanditswe',
    'auditor.accreditation.view_submitted': 'Kuramo icyemezo cyoherejwe',

    'auditor.engagement.head_title': 'Amasezerano y’akazi',
    'auditor.engagement.title': 'Amasezerano y’akazi',
    'auditor.engagement.lead':
        'Soma inyandiko zombi zose mbere yo kwemera. Uhabwa akazi gashya gusa hakurikijwe amasezerano wemeye.',
    'auditor.engagement.synthetic_title': 'Amasezerano y’igerageza',
    'auditor.engagement.synthetic_body':
        'Aya ni amasezerano y’igerageza, ntakoreshwa ku kazi nyako. Kuyemera ntibigaragaza akazi k’umwuga nyako.',
    'auditor.engagement.original_language':
        'Amasezerano agaragazwa mu rurimi yanditswemo.',
    'auditor.engagement.document.master_services':
        'Amasezerano Rusange ya Serivisi',
    'auditor.engagement.document.agreed_procedures': 'Uburyo Bwumvikanyweho',
    'auditor.engagement.document_meta': 'Verisiyo {version} · SHA-256 {hash}…',
    'auditor.engagement.open_document': 'Fungura inyandiko yose: {title}',
    'auditor.engagement.platform_terms':
        'Aya mabwiriza yiyongera ku nyandiko za Rozine wemeye:',
    'auditor.engagement.platform.terms': 'Amategeko n’amabwiriza',
    'auditor.engagement.platform.privacy': 'Itangazo ry’ibanga',
    'auditor.engagement.platform.disclaimers': 'Imenyesha',
    'auditor.engagement.print': 'Capa cyangwa ubike nka PDF',
    'auditor.engagement.back': 'Subira ku mabwiriza y’akazi',
    'auditor.engagement.back_to_accept': 'Subira wemere amabwiriza',
    'auditor.engagement.acceptance_title': 'Kwemera kwawe',
    'auditor.engagement.release_meta':
        'Verisiyo {version} · uburyo {procedure}',
    'auditor.engagement.release_hash': 'SHA-256 y’itangazwa {hash}…',
    'auditor.engagement.accept_label':
        'Nasomye kandi nemeye Amasezerano Rusange ya Serivisi n’Uburyo Bwumvikanyweho',
    'auditor.engagement.accept': 'Emera amasezerano',
    'auditor.engagement.accepting': 'Biremezwa…',
    'auditor.engagement.acceptance_required':
        'Kanda ku kazu kugira ngo wemeze ko wasomye kandi wemeye inyandiko zombi.',
    'auditor.engagement.accepted': 'Wemeye verisiyo {version} ku wa {date}',
    'auditor.engagement.accepted_receipt': 'SHA-256 y’icyemezo {hash}…',
    'auditor.engagement.no_accept':
        'Kwemera aya masezerano ntibishoboka kuri wowe ubu.',
    'auditor.engagement.unavailable': 'Nta masezerano y’akazi ahari ubu',
    'auditor.engagement.unavailable_body':
        'Akazi gashya karahagaze kugeza Rozine itangaje amasezerano. Nta cyo usabwa muri icyo gihe.',
    'auditor.engagement.refused.AUDIT_ENGAGEMENT_VERSION_CONFLICT':
        'Amasezerano yahindutse mbere y’uko kwemera kwawe kugera kuri Rozine, bityo nta cyemewe. Soma verisiyo iriho yose mbere yo kwemera.',
    'auditor.engagement.refused.AUDIT_ENGAGEMENT_TERMS_REQUIRED':
        'Aya masezerano yakuweho mbere y’uko kwemera kwawe kugera kuri Rozine, bityo nta cyemewe.',
    'auditor.engagement.banner.required':
        'Soma kandi wemere amasezerano y’akazi kugira ngo uhabwe akazi gashya',
    'auditor.engagement.banner.unavailable':
        'Amasezerano y’akazi ntaboneka; akazi gashya karahagaze',
    'auditor.command.refused.AUDIT_ENGAGEMENT_ACCEPTANCE_REQUIRED':
        'Emera amasezerano y’akazi ariho kugira ngo ukomeze.',
    'auditor.command.review_terms': 'Soma amasezerano',
    'auditor.seal.save_note': 'Bika inyandiko',
    'auditor.seal.save_note_preview': 'Bika inyandiko urebe mbere',
    'auditor.seal.saving_note': 'Inyandiko irabikwa…',
    'auditor.seal.note_unsaved':
        'Bika inyandiko yawe mbere yo kureba ibizashyirwaho kashe. Igenzura, kode yawe na kashe byose bishingira ku nyandiko yabitswe.',
    'auditor.ledger.reported_undeclared': 'Ntibyatangajwe',
    'auditor.ledger.reported_undeclared_note':
        "Ikigo nticyatangaje agaciro k'ububiko, bityo nta mubare watangajwe wo kugereranya n'ibyo wabaze. Andika ibyo wabaze.",
    'auditor.ledger.reconciles_undeclared':
        'Guhuza bizakomeza guhagarara kugeza ikigo gitangaje ububiko bwacyo.',

    'auditor.statements.cover_unavailable': 'Ntibiboneka',
    'auditor.statements.documents': "Inyandiko z'umwimerere",
    'auditor.statements.no_documents':
        "Nta nyandiko z'umwimerere zibitswe z'uku kwezi.",
    'auditor.count.period_unavailable': 'Ntibiboneka',

    'auditor.file.start': 'Tangira igenzura',
    'auditor.file.starting': 'Biratangira…',
    'auditor.file.application_unavailable':
        'Nta busabe bwoherejwe buraboneka bwo kugenzura.',
    'auditor.command.refused.APPLICATION_VERSION_CONFLICT':
        "Ubusabe bw'ikigo bwahindutse kuva ufunguye iyi dosiye. Paji yavuguruwe — yirebe wongere utangire.",
    'auditor.command.refused.APPLICATION_NOT_SUBMITTED':
        'Ubu busabe ntiburoherezwa, bityo nta kintu kiragenzurwa. Paji yavuguruwe.',
    'auditor.command.refused.APPLICATION_NOT_FOUND':
        'Ubu busabe ntibukikugeraho, bityo nta kintu cyatangiye.',
    'auditor.command.refused.AUDIT_APPLICATION_BOUND':
        "Hari raporo isanzwe ihujwe n'ubu busabe, bityo nta nshya yatangiye. Paji yavuguruwe — komereza aho.",
    'auditor.command.refused.AUDIT_REPORT_REASSIGNMENT_REQUIRED':
        "Iyi raporo igomba guhabwa undi mbere y'uko akazi gakomeza, bityo nta kintu cyatangiye. Paji yavuguruwe.",

    'auditor.evidence.source_isolated_synthetic':
        "Igihamya cy'igerageza cy'ikigereranyo (cyitaruye)",

    'auditor.ledger.file_type': 'Hitamo igitabo kiri muri PDF cyangwa CSV.',
    'auditor.ledger.file_size':
        'Iyi dosiye irengeje MB 10. Ohereza PDF cyangwa CSV itarenze MB 10.',

    'auditor.seal.note_unsaved_unsealable':
        'Inyandiko yawe ntirabikwa. Yibike ubu; gushyiraho kashe bizafunguka raporo imaze kwitegura.',
    'auditor.capture.synthetic':
        "Igihamya cy'igerageza cy'ikigereranyo (cyitaruye) — ntabwo ari ifoto yafashwe koko.",

    'auditor.returned.title.changes_requested': 'Impinduka zasabwe',
    'auditor.returned.title.rejected': 'Inyandiko yanzwe',
    'auditor.returned.lead.changes_requested':
        'Iyi nyandiko yasubijwe ikigo kubera impamvu iri hepfo. Raporo ibikwa uko yasubijwe.',
    'auditor.returned.lead.rejected':
        "Iyi nyandiko ntiyashoboye kugenzurwa, kubera impamvu iri hepfo. Ibi bireba inyandiko, si inguzanyo y'ikigo. Raporo ibikwa uko yanzwe.",
    'auditor.returned.reason': 'Impamvu',
    'auditor.returned.recorded': 'Byanditswe',
    'auditor.returned.amend': 'Tangira ivugurura rifitanye isano',
    'auditor.returned.amended_by':
        'Ivugurura {report} ryatangijwe kuri iyi raporo.',
    'auditor.returned.view_amendment': 'Reba ivugurura',

    'auditor.reason.count': '{count} / {max}',
    'auditor.command.refused.AUDIT_REPORT_DECISION_NOT_ALLOWED':
        'Iyi raporo ntigishobora gusubizwa cyangwa kwangwa, bityo nta kintu cyanditswe. Paji yavuguruwe.',
    'auditor.command.refused.AUDIT_REPORT_NOT_AMENDABLE':
        'Iyi raporo ntishobora kuvugururwa ubu, bityo nta vugurura ryatangiye. Paji yavuguruwe.',
    'auditor.ledger.download': 'Kuramo umwimerere',

    'auditor.sealed.body_undated':
        'Raporo yashyizweho kashe ntishobora guhindurwa. {party} iracyakeneye gusinya; nyuma igezwa ku bashoramari.',
    'auditor.sealed.unavailable':
        "Iyi kashe ntishobora kugenzurwa ubu — urufunguzo rwayisinyishije ntirukiri urukoreshwa. Inyandiko yashyizweho kashe n'amateka yayo ntibyahindutse.",

    'auditor.sealed.body_published':
        'Byashyizweho kashe biranasinywa; byagejejwe ku bashoramari ku wa {date}.',
    'auditor.sealed.body_signed':
        'Raporo yashyizweho kashe kandi {party} yarayisinye. Ikurikiraho ni ukugezwa ku bashoramari.',
    'auditor.sealed.body_declined':
        'Raporo yashyizweho kashe. {party} yayihakanye aho kuyisinya, bityo ntiyagejejwe ku bashoramari.',
    'auditor.sealed.body_overdue':
        'Raporo yashyizweho kashe, ariko igihe {party} yari ifite cyo kuyisinya cyarangiye. Ntishobora gusinywa ukundi kandi ntiyagejejwe ku bashoramari; nta kintu cyemezwa ubwacyo.',

    'auditor.command.refused.AUDIT_PROCEDURE_SOURCE_CHANGED':
        'Isoko ryahindutse nyuma yo kureba ibizashyirwaho kashe. Subira inyuma urisuzume, hanyuma wongere urebe mbere yo gushyiraho kashe.',

    'auditor.sealed.body_amended':
        'Wavuguruye iyi raporo, bityo ntizasinywa kandi ntizagezwa ku bashoramari. Ivugurura ni ryo riyisimbura.',

    'settlement.notice.checking.title': 'Turagenzura ibyabaye',
    'settlement.notice.checking.body':
        'Igisubizo nticyatugezeho, turareba niba byanditswe. Nta kintu cyongera koherezwa muri icyo gihe.',
    'settlement.notice.unconfirmed.title': 'Ntibiremezwa',
    'settlement.notice.unconfirmed.body':
        'Ntitwabashije kugera kuri seriveri ngo tubyemeze. Nta kintu cyongeye koherezwa. Ongera urebe umaze kubona interineti.',
    'settlement.notice.pending.title': 'Byanditswe, ntibiremezwa',
    'settlement.notice.pending.body':
        'Seriveri yanditse iki cyifuzo kandi iracyagikoraho. Uru rupapuro ruzerekana igisubizo nikimara kwemezwa.',
    'settlement.notice.not_recorded.title': 'Nta cyanditswe',
    'settlement.notice.not_recorded.body':
        "Seriveri nta nyandiko ifite y'iki cyifuzo. Twavuguruye amakuru, ushobora kongera kohereza icyo cyifuzo nyine.",
    'settlement.notice.check_again': 'Ongera urebe',
    'settlement.notice.try_again': 'Ongera wohereze icyo cyifuzo',
    'settlement.notice.no_longer_allowed':
        'Nta cyanditswe, kandi iki gikorwa ntikigishobotse hakurikijwe amakuru ariho ubu.',
    'settlement.poll.stopped':
        'Ntibiremezwa. Twahagaritse kugenzura twikoresheje — vugurura urebe amakuru mashya.',
    'settlement.poll.refresh': 'Vugurura',
    'settlement.refusal.other':
        'Iki cyifuzo cyanzwe. Vugurura wongere ugerageze.',
    'settlement.refusal.VALIDATION_FAILED':
        'Hari amakuru agomba gukosorwa mbere yo gukomeza.',
    'settlement.refusal.EXPOSURE_LIMIT':
        "Ibi byarenza kimwe mu mipaka yawe y'ishoramari.",
    'settlement.refusal.INSUFFICIENT_AVAILABLE_FUNDS':
        'Amafaranga ufite aboneka ntahagije kuri aya mafaranga.',
    'settlement.refusal.VERSION_CONFLICT':
        'Hari ibyahindutse kuva uru rupapuro rufunguka. Twavuguruye amakuru — yasuzume wongere ugerageze.',
    'settlement.refusal.IDEMPOTENCY_CONFLICT':
        'Iki cyifuzo cyakoreshejwe ku kindi kintu. Ongera utangire uhereye ku makuru ariho ubu.',
    'settlement.refusal.RESERVATION_EXPIRED':
        "Igihe cy'iminota 5 wari wafatiwe cyarangiye, amafaranga ararekurwa. Ongera ufate kugira ngo ukomeze.",
    'settlement.refusal.CAMPAIGN_CLOSED':
        'Iki gikorwa cyo gushaka imari ntikigifunguye.',
    'settlement.refusal.UNITS_UNAVAILABLE':
        'Ayo mafaranga ntakiboneka. Hitamo make cyangwa wongere ugerageze nyuma.',
    'settlement.refusal.COMMITMENT_LOCKED':
        'Imari yose yabonetse, ibi ntibigishobora guhagarikwa.',
    'settlement.refusal.CAMPAIGN_SETTLEMENT_REQUIRED':
        'Abashoramari bamaze kwiyemeza muri iki gikorwa cyo gukusanya, bityo ntigishobora guhagarikwa hano. Ibyo biyemeje bigomba kubanza gukemurwa.',
    'settlement.refusal.CAMPAIGN_FUNDED':
        'Iki gikorwa cyabonye amafaranga yose kandi gitegereje koherezwa, bityo ntigishobora guhagarikwa.',
    'settlement.refusal.COMMITMENT_WITHDRAWN':
        'Wamaze gukuraho iki cyiyemezo. Amafaranga yacyo yasubiye muri aboneka.',
    'settlement.refusal.NOTE_INELIGIBLE':
        "Iyi nyandiko y'umwenda ntiyemerewe ubu.",
    'settlement.refusal.DISCLOSURE_STALE':
        'Amakuru yo kumenyesha yahindutse. Soma ayariho ubu wongere uyemeze.',
    'settlement.refusal.POLICY_INPUT_REQUIRED':
        'Ibi ntibiraboneka: hari amabwiriza akenewe atarashyirwaho.',
    'settlement.refusal.DEPOSIT_METHOD_UNVERIFIED':
        'Iyo konti ntiragenzurwa ngo ikoreshwe mu kubitsa.',
    'settlement.refusal.WITHDRAWAL_METHOD_UNVERIFIED':
        'Hitamo konti yemejwe yo kubikurizaho.',
    'settlement.refusal.EXPOSURE_RESERVATION_REQUIRED':
        "Nta bubiko bw'inguzanyo bwanditswe kuri iyi dosiye, bityo ntishobora gushyirwa ku rutonde.",
    'settlement.refusal.SIGNATURES_REQUIRED':
        'Abasinya bose basabwa ntibarasinya ku Isuzuma.',
    'settlement.refusal.STAFF_RELEASE_REQUIRED':
        'Abakozi ba Rozine ntibararekura iyi dosiye.',
    'settlement.refusal.TERMS_CHANGED': 'Amabwiriza yarahindutse kuva wasinya.',
    'settlement.refusal.FEE_DISCLOSURE_CHANGED':
        'Ibisobanuro ku mafaranga yo gutangaza byarahindutse. Soma ibiriho mbere yo gutangaza.',
    'settlement.refusal.QUOTE_STALE': 'Igiciro wahawe ntikigikurikizwa.',
    'settlement.refusal.APPLICATION_ALREADY_RELEASED':
        'Iyi dosiye yamaze kurekurwa.',
    'settlement.refusal.LISTING_ALREADY_PUBLISHED':
        'Iki gitangazwa cyamaze gushyirwa ahagaragara.',
    'settlement.refusal.NOTHING_DUE':
        "Nta kigomba kwishyurwa kuri iyi nyandiko y'umwenda ubu. Urupapuro rwavuguruwe.",
    'settlement.refusal.NOTE_NOT_SERVICING':
        "Iyi nyandiko y'umwenda ntiri kwishyurwa, bityo nta kintu cyo kwishyura.",
    'settlement.refusal.APPLICATION_NOT_RELEASED':
        'Iyi dosiye ntiremererwa gushyirwa ku rutonde.',
    'settlement.refusal.DISBURSEMENT_IN_FLIGHT':
        'Icyemezo cyo kwishyura cyamaze kwandikwa, ntigishobora guhindurwa gutya.',
    'settlement.refusal.PROVIDER_OUTCOME_UNRESOLVED':
        "Igisubizo cy'utanga serivisi ntikirasobanuka, iki gikorwa kirahagaritswe.",
    'settlement.refusal.ACTION_FORBIDDEN':
        'Ntushobora gukora ibi ukurikije uburenganzira ufite ubu.',
    'settlement.refusal.IDENTITY_VERIFICATION_REQUIRED':
        'Genzura umwirondoro wawe kugira ngo ushore imari.',
    'settlement.refusal.RESTRICTION_ACTIVE':
        'Hari ikumira riri gukurikizwa, ibi ntibiboneka ubu.',
    'settlement.refusal.CONNECTED_PARTY':
        "Ufitanye isano n'iki kigo, ntushobora kubigiramo uruhare.",
    'settlement.refusal.SELF_APPROVAL_FORBIDDEN':
        'Undi mukozi agomba kubikora: ntushobora kwemeza igikorwa cyawe bwite.',
    'settlement.refusal.STEP_UP_REQUIRED':
        'Hakenewe kubanza kwemeza bundi bushya mu buryo bukomeye.',
    'settlement.refusal.STEP_UP_INVALID':
        "Iryo yemeza ntiryakunze. Andika kode nshya yo muri porogaramu yawe y'umutekano.",
    'settlement.refusal.STEP_UP_EXPIRED':
        "Iryo yemeza ryarangiye. Andika kode nshya yo muri porogaramu yawe y'umutekano.",
    'settlement.refusal.MANDATE_REQUIRED':
        "Ibi bikeneye umuntu wemerewe n'ububasha bw'ikigo.",
    'settlement.refusal.STAFF_ACCESS_REQUIRED':
        "Hakenewe uburenganzira bw'abakozi.",
    'settlement.refusal.STAFF_PERMISSION_REQUIRED':
        "Uburenganzira bwawe nk'umukozi ntibukubiyemo iki gikorwa.",
    'settlement.refusal.STAFF_VERIFIED_EMAIL_AND_MFA_REQUIRED':
        'Emeza imeyili yawe kandi ukoreshe kwemeza mu ntambwe ebyiri kugira ngo ukomeze.',
    'settlement.refusal.MFA_REQUIRED': 'Kwemeza mu ntambwe ebyiri birakenewe.',
    'settlement.refusal.NOT_FOUND': 'Ntushobora kongera kureba iyi nyandiko.',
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
        'Usanzwe ufite amafaranga yafashwe muri imwe muri aya mahirwe. Banza wemeze cyangwa urekure ibyo wafatiwe.',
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
        'Kubikuza amafaranga byahagaritswe kuri Rozine by’agateganyo. Amafaranga yawe aguma mu gikapu cyawe amahoro. Ongera ugerageze nyuma.',
    'settlement.refusal.RAISES_PAUSED':
        'Gukusanya imari gushya byahagaritswe kuri Rozine by’agateganyo. Ubusabe bwawe bwemejwe bugumana umwanya wabwo. Buhanike nibyongera gufungurwa.',
    'settlement.refusal.BUSINESS_PAUSED':
        'Gushora imari nshya muri iki kigo byahagaritswe by’agateganyo. Ibyo abantu bamaze kwiyemeza biragumaho.',
    'settlement.refusal.SANDBOX_PRINCIPAL_LIMIT':
        'Rozine yageze ku rugero ntarengwa rw’igeragezwa ku mari y’inguzanyo itarishyurwa, bityo iyi gahunda yo gukusanya imari ntirashobora gufungurwa. Ubusabe bwawe bwemejwe bugumana umwanya wabwo.',
    'settlement.refusal.ONE_OPEN_RAISE':
        'Mu igeragezwa rya CMA, kuri Rozine hashobora gufungurwa gahunda imwe gusa yo gukusanya imari icyarimwe, kandi indi irafunguye ubu. Ubusabe bwawe bwemejwe bugumana umwanya wabwo. Buhanike iyo gahunda imaze gufungwa.',
    'settlement.refusal.CART_EMPTY': 'Your cart is empty.',
    'settlement.refusal.RISK_ACKNOWLEDGEMENT_REQUIRED':
        'Confirm the risk statements before your first investment.',
    'investor.wallet.c3.available_balance': 'Amafaranga aboneka',
    'investor.wallet.c3.total': "Igiteranyo cy'ikofi",
    'investor.wallet.c3.bucket.available': 'Aboneka',
    'investor.wallet.c3.bucket.held': 'Afashwe',
    'investor.wallet.c3.bucket.committed': 'Yiyemejwe',
    'investor.wallet.c3.spendable':
        'Aboneka ni yo yonyine ishobora gukoreshwa. Afashwe ari mu kwishyura gukomeje; ayiyemejwe ategereje gutangwa.',
    'investor.wallet.c3.restricted':
        'Hari ikumira rikurikizwa kuva ku wa {date}. Kubitsa biracyashoboka.',
    'investor.wallet.c3.restricted_unavailable':
        'Hari ikumira rikurikizwa kuva ku wa {date}. Kubitsa ntibiboneka muri iki gihe.',
    'investor.wallet.c3.no_pending': 'Bihita bishobora gushorwa',
    'investor.wallet.c3.pending_deposits':
        '{amount} ntibiremezwa — ntibiri mu giteranyo',
    'investor.wallet.c3.no_policy':
        'Kubitsa ntibiraboneka: nta mabwiriza yo kubitsa arashyirwaho.',
    'investor.wallet.c3.credited_on_success':
        'Azashyirwa kuri konti nibimara kwemezwa',
    'investor.wallet.c3.policy_minimum': 'Nibura {amount}',
    'investor.wallet.c3.policy_maximum': 'Ntarengwa {amount}',
    'investor.wallet.c3.deposit_between':
        'Andika amafaranga ari hagati ya {minimum} na {maximum}.',
    'investor.wallet.c3.deposit_at_least': 'Andika nibura {amount}.',
    'investor.wallet.c3.deposit_at_most': 'Andika atarenze {amount}.',
    'investor.wallet.c3.deposit_unavailable':
        'Kubitsa ntibirafungurwa kuri iyi konti. Rozine izabifungura konti nimara kwemererwa kohereza no kwakira amafaranga.',
    'investor.wallet.c3.intent_only':
        "Ibi byandika icyifuzo cyawe cyo kubitsa. Nta mafaranga ashyirwa kuri konti mbere y'uko ubwishyu bwemezwa.",
    'investor.wallet.c3.holds': 'Afashwe mu kwishyura',
    'investor.wallet.c3.hold_line': {
        one: '{name} · {count} × amafaranga make',
        other: '{name} · {count} × amafaranga make',
    },
    'investor.wallet.c3.hold_expires': 'Birekurwa mu {time} keretse wemeje',
    'investor.hold_float.label':
        'Afashwe mu kwishyura, hasigaye {time}. Fungura kwishyura',
    'investor.hold_float.continue': 'Komeza wishyure',
    'investor.hold_float.more': {
        one: '+{count} indi yafashwe mu gikapu cyawe',
        other: '+{count} izindi zafashwe mu gikapu cyawe',
    },
    'investor.wallet.c3.deposits': 'Ibyabikijwe',
    'investor.wallet.c3.deposit_from': 'Kubitsa · {method}',
    'investor.wallet.c3.intent.pending': 'Ntibiremezwa',
    'investor.wallet.c3.intent.unknown':
        "Ntibiremezwa — turi kugenzura n'utanga serivisi",
    'investor.wallet.c3.intent.succeeded': 'Byashyizwe kuri konti',
    'investor.wallet.c3.intent.failed':
        'Ntibyakunze — nta cyashyizwe kuri konti',
    'investor.wallet.c3.intent.failed_next':
        'Uwatanze serivisi yabyanze kandi nta kintu cyakuweho. Ongera ugerageze, cyangwa ukoreshe ubundi buryo. Niba bikomeje, andikira support@rozine.rw.',
    'investor.wallet.c3.entry.deposit_in': 'Kubitsa · {counterparty}',
    'investor.wallet.c3.entry.deposit_out': 'Kohereza kuri {counterparty}',
    'investor.wallet.c3.entry.hold': 'Afashwe kuri {name}',
    'investor.wallet.c3.entry.hold_release': 'Ifatwa ryarekuwe · {name}',
    'investor.wallet.c3.entry.commitment': 'Ishoramari · {name}',
    'investor.wallet.c3.entry.commitment_refund': 'Gusubizwa · {name}',
    'investor.wallet.c3.movement': "Ubwoko bw'imyimukire",
    'investor.wallet.c3.period': 'Igihe',
    'investor.wallet.c3.range.today': 'Uyu munsi',
    'investor.wallet.c3.range.7d': 'Iminsi 7',
    'investor.wallet.c3.range.30d': 'Iminsi 30',
    'investor.wallet.c3.range.all': 'Igihe cyose',
    'investor.wallet.c3.range.all_short': 'Byose',
    'investor.wallet.c3.filter.external': "Ayinjiye n'ayasohotse",
    'investor.wallet.c3.filter.internal': "Ayafashwe n'ayiyemejwe",
    'investor.wallet.c3.transfer': '{from} → {to}',
    'investor.wallet.c3.history_loading':
        'Turimo kwerekana amateka y’ibikorwa…',
    'investor.wallet.c3.older': 'Erekana ibya kera',
    'investor.wallet.c3.receipt_policy': "Verisiyo y'amabwiriza",
    'investor.wallet.c3.not_credited':
        'Byanditswe, ntibiremezwa. Nta cyashyizwe kuri konti; bizakorwa ari uko ubwishyu bwemejwe.',
    'investor.wallet.c3.not_credited_failed':
        'Byemejwe ko ubwishyu butarangiye. Nta cyashyizwe kuri konti.',
    'investor.wallet.c3.credit_receipt':
        'Inyemezabwishyu yo gushyira kuri konti',
    'investor.wallet.c3.funding': 'Kwimura amafaranga',
    'investor.wallet.c3.withdraw_needs_account':
        'Kubikuza ntibirafungurwa: iyi konti nta konti yo kwakiriraho yemejwe ifite. Huza iri mu izina ryawe, hanyuma Rozine ifungure kubikuza konti nimara kwemererwa kohereza no kwakira amafaranga.',
    'investor.wallet.c3.withdraw_not_cleared':
        'Konti yawe yo kwakiriraho yaremejwe. Kubikuza bizafunguka Rozine nimara kwemerera iyi konti kohereza no kwakira amafaranga; nta kindi usabwa gukora.',
    'investor.wallet.c3.withdraw_linking_closed':
        'Kubikuza ntibirafungurwa. Rozine ntirafungura konti zo kwakiriraho amafaranga kuri iki gikapu, bityo nta cyo guhuza cyangwa gukora ubu. Amafaranga yawe aguma hano mu mutekano kugeza icyo gihe.',
    'investor.wallet.c3.withdraw_not_allowed':
        "Konti yawe yo kwakiriraho yaremejwe, ariko ubu ntiwemerewe kubikuza muri iki gikapu. Vugana n'ubufasha bwa Rozine niba ukeneye kubikuza.",
    'investor.wallet.c3.withdraw_link_account': 'Jya kuri Konti zihujwe',
    'investor.wallet.c3.withdraw_at_least': 'Nibura {amount}.',
    'investor.wallet.c3.withdraw_at_most': 'Ntarengwa {amount} icyarimwe.',
    'investor.wallet.c3.withdraw_over_available': 'Birenze ayo ufite {amount}.',
    'investor.wallet.c3.withdraw_available': 'Ayo ushobora kubikuza: {amount}',
    'investor.wallet.c3.provider_charge': "Amafaranga y'utanga serivisi",
    'investor.wallet.c3.withdraw_terms':
        'Bikuza hagati ya {minimum} na {maximum} icyarimwe. Amabwiriza {version}.',
    'investor.wallet.c3.withdraw_only_on_success':
        'Amafaranga ava ku yo ushobora gukoresha ubu, akoherezwa iyo utanga serivisi abyemeje. Iyo kohereza binaniranye, agaruka mu gikapu cyawe.',
    'investor.wallet.c3.withdrawals': 'Ibyabikujwe',
    'investor.wallet.c3.withdrawal_to': 'Kubikuza · {method}',
    'investor.wallet.c3.withdrawal.pending': 'Biroherezwa',
    'investor.wallet.c3.withdrawal.unknown':
        'Biroherezwa — turi kubaza utanga serivisi',
    'investor.wallet.c3.withdrawal.succeeded': 'Byoherejwe',
    'investor.wallet.c3.withdrawal.failed':
        'Ntibyakunze — byagarutse mu gikapu cyawe',
    'investor.wallet.c3.withdrawal.failed_next':
        'Uwatanze serivisi ntiyashoboye kuyohereza, none yagarutse mu mafaranga ushobora gukoresha. Reba konti yawe yo kwakiriraho wongere ugerageze, cyangwa andikira support@rozine.rw.',
    'investor.wallet.c3.withdrawal_waiting':
        'Byabikiwe uku kubikuza kugeza utanga serivisi abyemeje. Hagati aho ntibiba mu yo ushobora gukoresha.',
    'investor.wallet.c3.settled_receipt.WITHDRAWAL_PAID':
        'Inyemezabwishyu yo kohereza',
    'investor.wallet.c3.settled_receipt.WITHDRAWAL_RETURNED':
        'Inyemezabwishyu yo kugarura',
    'investor.wallet.c3.entry.withdrawal_in':
        'Byagarutse bivuye kuri {counterparty}',
    'investor.wallet.c3.entry.withdrawal_out': 'Kubikuza · {counterparty}',
    'investor.wallet.c3.entry.resale_out': 'Kugura ku isoko · {counterparty}',
    'investor.wallet.c3.entry.resale_in': 'Kugurisha ku isoko · {counterparty}',
    'investor.wallet.c3.entry.repayment_in': 'Kwishyurwa · {counterparty}',
    'business.publish.intro':
        '{title} izagaragara ku bashoramari buri ntambwe iri hepfo imaze kuzuzwa. Gutangaza bikoresha imikono watanze mu isuzuma, nta kindi cyo gusinya hano.',
    'business.publish.release.awaiting':
        "Hategerejwe isuzuma ry'abakozi ba Rozine. Abakozi barekura ubusabe ari uko gusa moteri y'amanota, ububasha bwo gusinya na raporo y'igenzura byose byujuje ibisabwa.",
    'business.publish.release.released':
        'Abakozi ba Rozine bayirekuye ngo ishyirwe ku isoko.',
    'business.publish.release.refused': 'Ntiyarekuwe ngo ishyirwe ku isoko',
    'business.publish.cause.ENGINE_GATE_FAILED':
        "Ibisabwa by'inguzanyo bya moteri y'amanota ntibyujujwe.",
    'business.publish.cause.AUTHORITY_CHANGED':
        "Ububasha bwo gusinya bw'ikigo bwahindutse kuva wasinya.",
    'business.publish.cause.REPORT_NOT_CURRENT':
        "Raporo y'igenzura ntikiri iy'igihe.",
    'business.publish.cause.EXPOSURE_RESERVATION_REQUIRED':
        "Nta bubiko bw'inguzanyo bwanditswe kuri iyi dosiye, bityo ntishobora gushyirwa ku rutonde.",
    'business.publish.cause.SIGNATURES_REQUIRED':
        'Abasinya bose basabwa ntibarasinya ku Isuzuma.',
    'business.publish.cause.STAFF_RELEASE_REQUIRED':
        'Abakozi ba Rozine ntibararekura iyi dosiye.',
    'business.publish.cause.TERMS_CHANGED':
        'Amabwiriza yarahindutse kuva wasinya.',
    'business.publish.cause.FEE_DISCLOSURE_CHANGED':
        'Ibisobanuro ku mafaranga yo gutangaza byarahindutse. Soma ibiriho mbere yo gutangaza.',
    'business.publish.cause.QUOTE_STALE': 'Igiciro wahawe ntikigikurikizwa.',
    'business.publish.cause.RESTRICTION_ACTIVE':
        'Hari ikumira rireba iki kigo.',
    'business.publish.cause.RELEASE_CHECK_NOT_COMPLETED':
        'Igenzura rimwe ryo kurekura ntiryarangiye, bityo dosiye ntirashobora kurekurwa.',
    'business.publish.cause.other': 'Igenzura rimwe ryo kurekura ntiryatsinze.',
    'business.publish.prerequisites': 'Mbere yo gutangaza',
    'business.publish.prerequisite.staff_release':
        "Yarekuwe n'abakozi ba Rozine nyuma y'isuzuma",
    'business.publish.prerequisite.signatures_retained':
        'Imikono yawe yo mu isuzuma irabitswe',
    'business.publish.prerequisite.quote_current':
        'Igiciro ntikyahindutse kuva wasinya',
    'business.publish.prerequisite.terms_current':
        'Amabwiriza ntiyahindutse kuva wasinya',
    'business.publish.met': 'Byakozwe',
    'business.publish.not_met': 'Ntibirakorwa',
    'business.publish.fee_label': 'Amafaranga yo gushyira ku isoko',
    'business.publish.fee_waived': 'Yakuweho muri MVP',
    'business.publish.disclosure_title': 'Itangazo ku mafaranga',
    'business.publish.disclosure_version': 'Itangazo {version}',
    'business.publish.changed':
        'Igiciro cyangwa amabwiriza byahindutse kuva wasinya. Bisuzume wongere usinye mbere yo gutangaza.',
    'business.publish.review_again': 'Suzuma wongere usinye',
    'business.publish.blocked':
        'Gutangaza bizafunguka buri ntambwe iri hejuru imaze kuzuzwa.',
    'business.publish.published.title': 'Yashyizwe ku bashoramari',
    'business.publish.published.body':
        "{title} iragaragara ku rubuga rw'abashoramari. Nta mafaranga yakuweho.",
    'business.publish.published.receipt':
        'Inyemezabwishyu yo gushyira ku isoko',
    'business.publish.published.reference': "Nomero y'ikiranga",
    'business.publish.published.recorded': 'Byanditswe',
    'business.publish.published.disclosure': 'Itangazo ku mafaranga',
    'business.publish.published.campaign': 'Reba igikorwa cyo gukusanya',
    'business.publish.published.home': 'Subira ku Ahabanza',
    'business.publish.scheduled.title': 'Ryateganyirijwe gufunguka',
    'business.publish.scheduled.body':
        '{title} rizafungurirwa abashoramari igihe amafaranga y’ishoramari ryikora angana na {pct}% y’intego yaryo azaba ahari. Amakusanya afunguka hakurikijwe uko yemejwe.',
    'business.publish.scheduled.refresh':
        'Ikusanya ryawe rimaze iminsi 14 ritegereje. Shyiraho raporo z’ukwezi guheruka kugira ngo ubushobozi bwaryo bwongere gusuzumwa. Nta gusurwa, nta kiguzi.',
    'business.publish.scheduled.ready': 'Amafaranga y’abashoramari ahari',
    'business.publish.scheduled.ready_of': '{ready}% kuri {needed}% akenewe',
    'business.publish.scheduled.expected': 'Igihe rizafunguka',
    'business.publish.scheduled.expected_unknown': 'Ntikiramenyekana',
    'business.publish.scheduled.position': 'Umwanya ku murongo',
    'business.publish.scheduled.since': 'Ryateganyijwe',
    'business.publish.scheduled.note':
        'Rimaze gufunguka, ikusanya ryawe rimara iminsi 30 uhereye uwo munsi. Turasuzuma buri minota mike kandi tuvugurura itariki buri munsi.',
    'business.campaign.investors.title': 'Abashoramari',
    'business.campaign.investors.all': 'Reba bose ({count}) ›',
    'business.campaign.investors.fewer': 'Erekana bake',
    'business.campaign.investors.raised': 'Ayakusanyijwe yose',
    'business.campaign.investors.holders': 'Abafite inyandiko',
    'business.campaign.investors.average': 'Impuzandengo',
    'business.campaign.investors.mix': 'Uko bagabanyije',
    'business.campaign.investors.by_capital': 'ukurikije imari',
    'business.campaign.investors.kinds.person': 'Abantu ku giti cyabo',
    'business.campaign.investors.kinds.organization': 'Ibigo',
    'business.campaign.investors.kind.person': 'Umushoramari ku giti cye',
    'business.campaign.investors.kind.organization': 'Ikigo gishora imari',
    'business.campaign.investors.notes': { other: '{count} × amafaranga make' },
    'business.campaign.investors.privacy':
        'Abashoramari ntibavugwa amazina hano: umwirondoro wabo urinzwe n’amabwiriza y’ibanga ya Rozine.',
    'business.campaign.state.live': 'Irakora',
    'business.campaign.state.fully_reserved': 'Yose yafashwe',
    'business.campaign.state.funded': 'Yabonye amafaranga yose',
    'business.campaign.state.funded_pending_disbursement':
        'Yabonye amafaranga yose · itegereje koherezwa',
    'business.campaign.state.disbursing': 'Amafaranga arimo koherezwa',
    'business.campaign.state.issued': "Inyandiko z'umwenda zatanzwe",
    'business.campaign.state.expired': 'Ntiyuzuye',
    'business.campaign.state.cancelled': 'Yahagaritswe',
    'business.campaign.state.failed_closing': 'Yafunzwe, amafaranga asubizwa',
    'business.campaign.state.sold_out_pending_settlement': 'Yose yiyemejwe',
    'business.campaign.state.inventory_unavailable': 'Nta kiboneka',
    'business.campaign.state.closing_pending_settlement': 'Birarangira',
    'business.campaign.state.repaid': 'Byishyuwe byose',
    'business.campaign.state.unavailable': 'Imiterere ntiboneka',
    'business.campaign.lifecycle.live': 'Irakusanya · irakora',
    'business.campaign.lifecycle.fully_reserved': 'Irakusanya · yose yafashwe',
    'business.campaign.lifecycle.sold_out_pending_settlement':
        'Yose yiyemejwe · itegereje kurangizwa',
    'business.campaign.lifecycle.inventory_unavailable':
        'Irakusanya · nta kiboneka',
    'business.campaign.lifecycle.closing_pending_settlement':
        'Igihe cyarangiye · birarangira',
    'business.campaign.restriction.RESTRICTION_ACTIVE':
        'Yashyizweho imbogamizi kuva ku wa {date}. Ibyiyemezo bishya birahagaritswe igihe imbogamizi imara; ibyamaze kwiyemezwa birahaguma.',
    'business.campaign.restriction.NOTE_INELIGIBLE':
        'Ntiyemerewe ibyiyemezo bishya kuva ku wa {date}; ibyamaze kwiyemezwa birahaguma.',
    'business.campaign.tile.committed': 'Byiyemejwe',
    'business.campaign.tile.of_target': "By'intego",
    'business.campaign.tile.refunded': 'Byasubijwe',
    'business.campaign.tracker.title': "Ikurikirana ry'ibyiyemejwe",
    'business.campaign.tracker.committed_pct': '{pct}% byiyemejwe',
    'business.campaign.not_yet_committed': 'Ibitariyemezwa kandi bitarafatwa',
    'business.campaign.closing_now': 'Birarangira',
    'business.campaign.committed': 'Byiyemejwe',
    'business.campaign.reserved': 'Byafashwe',
    'business.campaign.reserved_note':
        "Amafaranga yafashwe mu kwishyura kw'umushoramari. Ntararemezwa.",
    'business.campaign.units':
        'Amafaranga make {committed} kuri {total} yiyemejwe · {reserved} yafashwe · {available} araboneka · {unavailable} ntaboneka',
    'business.campaign.closes': 'Birangira ku wa {date}',
    'business.campaign.fully_reserved':
        'Ibisigaye byose byafashwe mu kwishyura. Abashoramari bashya ntibashobora gufata ubu.',
    'business.campaign.unavailable_note':
        'Amafaranga ataboneka yari mu kwishyura cyangwa mu cyiyemezo cyarangiye. Ntagurishwa.',
    'business.campaign.sold_out':
        'Ikusanya ryose ryiyemejwe, bityo abashoramari bashya ntibashobora kwinjira. Ubukusanye ntiburabona amafaranga kugeza Rozine irangije kubirangiza.',
    'business.campaign.inventory_unavailable':
        'Nta kiboneka cyo gufata kandi nta cyafashwe mu kwishyura, bityo abashoramari bashya ntibashobora kwiyemeza ubu.',
    'business.campaign.closing':
        'Igihe cyarangiye, bityo abashoramari bashya ntibashobora kwiyemeza. Rozine irimo gufunga ubukusanye kandi izerekana ibyavuyemo hano.',
    'business.campaign.progress_unavailable':
        'Aho ubukusanye bugeze ntibushobora kwerekanwa ubu. Ongera ufungure urupapuro ugerageze.',
    'business.campaign.tile.deadline': 'Itariki ntarengwa',
    'business.campaign.deadline_passed': 'Igihe cyarangiye ku wa {date}',
    'business.campaign.funded':
        'Byatewe inkunga yose ku wa {date}. Iki gikorwa ntikigishobora guhagarikwa.',
    'business.campaign.closing_title': 'Kohereza amafaranga',
    'business.campaign.closing.awaiting.title':
        'Hategerejwe kohereza amafaranga',
    'business.campaign.closing.awaiting.body':
        'Rozine irimo gutegura kohereza amafaranga kuri konti yawe. Tuzabigaragaza hano nibimara koherezwa no kwemezwa.',
    'business.campaign.closing.in_flight.title': 'Ntibiremezwa',
    'business.campaign.closing.in_flight.pending':
        'Kohereza amafaranga kuri konti yawe biracyakorwa. Tuzabigaragaza hano nibimara kwemezwa.',
    'business.campaign.closing.in_flight.unknown':
        "Uko kohereza amafaranga byagenze ntibiremezwa. Nta kirarangira mbere y'uko byemezwa; tuzabigaragaza hano nibimara kwemezwa.",
    'business.campaign.disbursed': '{amount} byoherejwe kuri {destination}.',
    'business.campaign.raised_gross': 'Byakusanyijwe',
    'business.campaign.platform_fee': 'Amafaranga ya platifomu',
    'business.campaign.disbursed_amount': 'Byoherejwe',
    'business.campaign.destination': 'Kuri',
    'business.campaign.effective_at': 'Byakurikijwe',
    'business.campaign.effective_date': "Itariki y'ingengabihe (Kigali)",
    'business.campaign.receipt.title': 'Inyemezabwishyu yo kohereza amafaranga',
    'business.campaign.receipt.amount': 'Amafaranga',
    'business.campaign.receipt.reference': "Nomero y'ikiranga",
    'business.campaign.receipt.recorded': 'Byanditswe',
    'business.campaign.receipt.view': 'Reba inyemezabwishyu',
    'business.campaign.closed.expired':
        'Iki gikorwa cyo gukusanya cyarangiye ku wa {date} kitaratewe inkunga yose. {amount} byasubijwe abashoramari byose, nta kiguzi.',
    'business.campaign.closed.cancelled':
        'Iki gikorwa cyo gukusanya cyahagaritswe ku wa {date}. {amount} byasubijwe abashoramari byose, nta kiguzi.',
    'business.campaign.closed.failed_closing':
        'Iki gikorwa cyo gukusanya cyarangiye ku wa {date} nta mafaranga yoherejwe. {amount} byasubijwe abashoramari byose, nta kiguzi.',
    'business.campaign.closed.expired_none':
        'Iki gikorwa cyo gukusanya cyafunzwe ku wa {date} nta mushoramari urashyiramo amafaranga, bityo nta cyo gusubizwa cyari gihari.',
    'business.campaign.closed.cancelled_none':
        'Iki gikorwa cyo gukusanya cyahagaritswe ku wa {date} nta mushoramari urashyiramo amafaranga, bityo nta cyo gusubizwa cyari gihari.',
    'business.campaign.closed.failed_closing_none':
        'Iki gikorwa cyo gukusanya cyarangiye ku wa {date} nta mafaranga yoherejwe. Nta mushoramari wari washyizemo amafaranga, bityo nta cyo gusubizwa cyari gihari.',
    'business.campaign.cancel.open': 'Hagarika iki gikorwa cyo gukusanya',
    'business.campaign.cancel.cancelling': 'Birahagarikwa…',
    'business.campaign.cancel.title': 'Uhagarike iki gikorwa cyo gukusanya?',
    'business.campaign.cancel.body':
        'Igikorwa cyo gukusanya kirafungwa burundu kandi ntikizongera kwakira abashoramari. Ntibishobora gusubizwa inyuma.',
    'business.campaign.cancel.reason': 'Impamvu (si ngombwa)',
    'business.campaign.cancel.confirm': 'Hagarika gukusanya',
    'business.campaign.cancel.keep': 'Komeza gukusanya',
    'admin.disbursements.col.provider': 'Utanga serivisi',
    'admin.disbursements.state.queued': 'Icyifuzo cyanditswe · gitegereje',
    'admin.disbursements.state.succeeded': 'Byishyuwe · byahujwe',
    'admin.disbursements.state.failed_closing':
        'Byafunzwe binaniranye · byasubijwe',
    'admin.disbursements.provider.none': 'Ntibyoherejwe',
    'admin.disbursements.provider.pending': 'Bitegereje · ntibiremezwa',
    'admin.disbursements.provider.unknown': 'Ntibizwi · ntibiremezwa',
    'admin.disbursements.provider.succeeded': 'Byagenze neza · byagenzuwe',
    'admin.disbursements.provider.failed': 'Byananiranye · byagenzuwe',
    'admin.disbursements.older': 'Kwishyura kwa kera',
    'admin.disbursements.deadline': 'Itariki ntarengwa',
    'admin.disbursements.deadline_unavailable': 'Nta tariki ntarengwa yemejwe',
    'admin.disbursements.causes': 'Impamvu',
    'admin.disbursements.receipt.code': 'Inyemezabwishyu',
    'admin.disbursements.receipt.reference': 'Indango',
    'admin.disbursements.receipt.amount': 'Amafaranga',
    'admin.disbursements.receipt.recorded_at': 'Byanditswe ku',
    'admin.disbursements.receipt.revision': 'Ivugurura',
    'admin.disbursements.check.not_run': 'Ntibirakorwa',
    'admin.disbursements.check.passed': 'Byatsinze',
    'admin.disbursements.check.failed': 'Byananiranye',
    'admin.disbursements.precheck.title': 'Igenzura ribanza',
    'admin.disbursements.checked_at': 'Byagenzuwe ku',
    'admin.disbursements.policy_version': "Verisiyo y'amabwiriza",
    'admin.disbursements.intent.title': 'Icyifuzo cyo kwishyura',
    'admin.disbursements.intent.not_payment':
        'Icyifuzo cyanditswe — si ukwishyura. Serivisi yishyura iracyohereza gusa nyuma yo kongera kugenzura.',
    'admin.disbursements.intent.not_sent':
        'Ntibiroherezwa: serivisi ntiraryohereza uku kwishyura.',
    'admin.disbursements.operation': 'Igikorwa',
    'admin.disbursements.dispatch.title': 'Kohereza',
    'admin.disbursements.dispatch.sent_at': 'Byoherejwe ku',
    'admin.disbursements.dispatch.recheck': 'Kongera kugenzura kwa serivisi',
    'admin.disbursements.outcome.title': "Igisubizo cy'utanga serivisi",
    'admin.disbursements.outcome.pending':
        'Bitegereje: utanga serivisi ntaremeza igisubizo. Ntibyishyuwe kandi ntibyananiranye.',
    'admin.disbursements.outcome.unknown':
        "Ntibizwi: igisubizo cy'utanga serivisi ntikiremezwa. Ntibyishyuwe kandi ntibyananiranye.",
    'admin.disbursements.outcome.succeeded':
        'Byagenze neza: utanga serivisi yagenzuye ukwishyura.',
    'admin.disbursements.outcome.failed':
        'Byananiranye: utanga serivisi yagenzuye ko byananiranye burundu.',
    'admin.disbursements.outcome.failed_unreconciled':
        'Ntibirahuzwa: nta kintu gifungwa cyangwa gisubizwa kugeza kunanirwa guhujwe.',
    'admin.disbursements.outcome.exception':
        "Ikibazo mu guhuza: igisubizo cy'utanga serivisi kivuguruzanya cyangwa ntigishobora gukemurwa. Uku kwishyura gukomeza guhagarikwa kandi ntiguhujwe.",
    'admin.disbursements.outcome.reference': "Indango y'utanga serivisi",
    'admin.disbursements.outcome.error_code': "Kode y'ikosa",
    'admin.disbursements.outcome.observed_at': 'Byabonetse ku',
    'admin.disbursements.outcome.effective_at': 'Byagize agaciro ku',
    'admin.disbursements.outcome.reconciliation': 'Guhuza',
    'admin.disbursements.outcome.reconciled_at': 'Byahujwe ku',
    'admin.disbursements.outcome.requery_note':
        'Kongera kubaza utanga serivisi bibaza kuri iki gikorwa kimwe. Ntibyongera kohereza ukwishyura. Igenzura riteganyijwe na ryo rirabaza.',
    'admin.disbursements.reconciliation.unreconciled': 'Ntibirahuzwa',
    'admin.disbursements.reconciliation.matched': 'Byahujwe',
    'admin.disbursements.reconciliation.exception':
        'Ikibazo · byahagaritswe, ntibyahujwe',
    'admin.disbursements.hold.title': 'Ihagarikwa',
    'admin.disbursements.hold.release_note':
        "Gukuraho ihagarikwa bituma kwishyura byikora byongera gukora. Umukozi wese ubifitiye uburenganzira ashobora kurikuraho, harimo n'uwarishyizeho.",
    'admin.disbursements.issue.title': 'Isohora',
    'admin.disbursements.issue.holdings': 'Imigabane yasohowe',
    'admin.disbursements.issue.issued_at': 'Byasohowe ku',
    'admin.disbursements.issue.effective_date': 'Itariki bitangira (Kigali)',
    'admin.disbursements.refund.title': 'Gusubiza amafaranga',
    'admin.disbursements.refund.commitments': 'Ibyiyemejwe byasubijwe',
    'admin.disbursements.refund.total': 'Igiteranyo cyasubijwe',
    'admin.disbursements.ledger': "Fungura mu gitabo cy'ibaruramari",
    'admin.disbursements.attention_count': '{count} bikeneye kurebwa',
    'admin.disbursements.automation.title': 'Kwishyura byikora',
    'admin.disbursements.automation.payout': 'Ikigo kirahabwa',
    'admin.disbursements.automation.rule': 'Itegeko',
    'admin.disbursements.automation.waiting.verified_payout_destination':
        'Bitegereje aho kwishyurira hemejwe. Kwishyura bitangira byikora iyo aho ikigo cyishyurirwa hamaze kwemezwa.',
    'admin.disbursements.automation.waiting.next_run':
        'Kwishyura bitangira byikora ubutaha bikora.',
    'admin.disbursements.command.release_hold': 'Kuraho ihagarikwa',
    'admin.disbursements.command.requery': 'Ongera ubaze utanga serivisi',
    'admin.disbursements.stage.release_hold.title': 'Kuraho iri hagarikwa',
    'admin.disbursements.stage.release_hold.body':
        "Kwishyura byikora byongera gukora iyo ihagarikwa rikuweho. Bisubira aho byari biri mbere y'ihagarikwa.",
    'admin.disbursements.stage.release_hold.cta': 'Kuraho ihagarikwa',
    'admin.disbursements.stage.release_hold.placeholder':
        'urugero: Ikigo cyemeje nimero yacyo nshya ya MoMo.',
    'admin.disbursements.stage.requery.title': 'Ongera ubaze utanga serivisi',
    'admin.disbursements.stage.requery.body':
        'Ibi bibaza utanga serivisi ku gikorwa kimwe. Ntibyongera kohereza ukwishyura, kandi nta cyo byemeza ko cyahujwe: igisubizo kinyura mu guhuza nk’ikindi cyose.',
    'admin.disbursements.stage.requery.cta': 'Baza utanga serivisi',
    'admin.disbursements.stage.requery.placeholder':
        "urugero: Urupapuro rw'utanga serivisi rugaragaza ko ikibazo cyarangiye.",
    'admin.applications.release.title': 'Kurekurira gushyirwa ku isoko',
    'admin.applications.release.state.awaiting_staff_review':
        "Bitegereje isuzuma ry'abakozi",
    'admin.applications.release.state.released': 'Byarekuwe',
    'admin.applications.release.state.refused': 'Byanzwe',
    'admin.applications.release.explain':
        "Kurekura bituma ikigo gishyira ahagaragara ubu bukusanye. Bisaba ko igenzura rya moteri, iry'ububasha n'irya raporo byatsinze, kandi ntibishobora kurenga igenzura ryananiranye.",
    'admin.applications.release.gates': 'Igenzura ryo kurekura',
    'admin.applications.release.gate.engine': 'Moteri isuzuma inguzanyo',
    'admin.applications.release.gate.authority': "Ububasha bw'ikigo",
    'admin.applications.release.gate.report':
        "Raporo y'igenzura ryo gushyira ku isoko",
    'admin.applications.release.gate_state.passed': 'Byatsinze',
    'admin.applications.release.gate_state.failed': 'Byahagaritswe',
    'admin.applications.release.cause.ENGINE_GATE_FAILED':
        "Ibisabwa by'inguzanyo bya moteri y'amanota ntibyujujwe.",
    'admin.applications.release.cause.AUTHORITY_CHANGED':
        "Ububasha bwo gusinya bw'ikigo bwahindutse nyuma yo gusinya.",
    'admin.applications.release.cause.MANDATE_UNVERIFIED':
        'Uburenganzira bwo gusinyira ikigo ntiburemezwa.',
    'admin.applications.release.cause.REPORT_NOT_CURRENT':
        "Raporo y'igenzura ntikiri iy'ubu.",
    'admin.applications.release.cause.EXPOSURE_RESERVATION_REQUIRED':
        "Nta bubiko bw'inguzanyo bwanditswe kuri iyi dosiye.",
    'admin.applications.release.cause.SIGNATURES_REQUIRED':
        'Ntabwo abasinya bose basabwa basinye ku Isuzuma.',
    'admin.applications.release.cause.STAFF_RELEASE_REQUIRED':
        "Iyemezwa ryanditswe ntirigihuye n'ibyo ikigo cyasinye.",
    'admin.applications.release.cause.TERMS_CHANGED':
        "Amasezerano yahindutse nyuma y'uko ikigo gisinye.",
    'admin.applications.release.cause.FEE_DISCLOSURE_CHANGED':
        "Itangazo ry'amafaranga yo gushyira ku isoko ryahindutse.",
    'admin.applications.release.cause.QUOTE_STALE':
        "Igiciro cyatanzwe ntikiri icy'ubu.",
    'admin.applications.release.cause.RESTRICTION_ACTIVE':
        'Iki kigo gifite imbogamizi.',
    'admin.applications.release.cause.RELEASE_CHECK_NOT_COMPLETED':
        'Iri genzura ntiryashoboye kurangira.',
    'admin.applications.release.cause.other': 'Iri genzura ntiryatsinze.',
    'admin.applications.release.gate_state.waiting': 'Ntiryagenzuwe',
    'admin.applications.release.cause.waiting':
        'Ntirizagenzurwa kugeza igenzura rya {check} ritsinze.',
    'admin.applications.release.blocked_next':
        'Ubucuruzi bubona impamvu imwe ku rupapuro rwabwo rwo Gutangaza. Nibimara gukosorwa, igenzura rizongera gukorwa maze Kurekura bigaragare hano.',
    'admin.applications.release.next.ENGINE_GATE_FAILED':
        "Imibare mishya y'ubucuruzi ntikigaragaza ko iyi nyandiko y'umwenda ikwiye. Ubucuruzi bwaka igiciro gishya bugasinya bundi bushya.",
    'admin.applications.release.next.AUTHORITY_CHANGED':
        'Ubucuruzi businya bundi bushya hakurikijwe ububasha bwo gusinya buriho ubu.',
    'admin.applications.release.next.MANDATE_UNVERIFIED':
        "Ububasha bwo gusinya bw'ubucuruzi bugomba kugenzurwa. Bureba ku mwirondoro w'ubucuruzi.",
    'admin.applications.release.next.REPORT_NOT_CURRENT':
        'Igenzura rishya ryo gushyira ku isoko rigomba gufungwa mbere yo kurekura.',
    'admin.applications.release.next.EXPOSURE_RESERVATION_REQUIRED':
        'Ubucuruzi bwongera gutanga dosiye, bigatuma inguzanyo yabwo yongera kubikwa.',
    'admin.applications.release.next.SIGNATURES_REQUIRED':
        "Abasinya basigaye basinya ku Isuzuma kuri konti y'ubucuruzi.",
    'admin.applications.release.next.STAFF_RELEASE_REQUIRED':
        'Ubucuruzi bwongeye gusinya nyuma yo kurekurwa. Reba amabwiriza mashya, hanyuma wongere urekure.',
    'admin.applications.release.next.TERMS_CHANGED':
        'Ubucuruzi bwemera amabwiriza ariho ubu bugasinya bundi bushya.',
    'admin.applications.release.next.FEE_DISCLOSURE_CHANGED':
        "Ubucuruzi busoma itangazo ry'amafaranga ririho ubu bugasinya bundi bushya.",
    'admin.applications.release.next.QUOTE_STALE':
        'Ubucuruzi buvugurura igiciro bwahawe bugasinya bundi bushya.',
    'admin.applications.release.next.RESTRICTION_ACTIVE':
        "Suzuma ikumira riri ku mwirondoro w'ubucuruzi. Kurekura bitegereza ko rikurwaho.",
    'admin.applications.release.next.RELEASE_CHECK_NOT_COMPLETED':
        'Igenzura ryahagaze ritarangiye. Ongera ufungure dosiye kugira ngo ryongere rikorwe, kandi ubimenyeshe itsinda rya tekiniki niriramuka ryongeye guhagarara.',
    'admin.applications.release.next.other':
        "Fungura umwirondoro w'ubucuruzi urebe icyahindutse. Kode igaragara iyo ushyizeho akayobora ifasha itsinda rya tekiniki.",
    'admin.applications.release.blocked':
        'Igenzura rimwe ryananiranye, bityo iyi dosiye ntishobora kurekurwa. Kurekura ntibirenga igenzura ryananiranye.',
    'admin.applications.release.receipt': 'Inyemezabwishyu yo kurekura',
    'admin.applications.release.command': 'Rekurira gushyirwa ku isoko',
    'admin.applications.release.stage.title': 'Rekura iyi dosiye',
    'admin.applications.release.stage.body':
        'Ikigo kizashobora gushyira ahagaragara ubukusanye bwacyo. Nta kintu gishyirwa ku isoko cyangwa ngo giterwe inkunga kitarabikora.',
    'admin.applications.release.stage.cta': 'Rekura',
    'admin.applications.release.stage.placeholder':
        'urugero: Moteri, ububasha na raporo yashyizweho kashe byose byemejwe.',
    'investor.audit.tolerance': "Ikinyuranyo cyemewe n'amabwiriza",
    'investor.audit.reconciliation': "ITANGAZO RY'IGENZURA RY'IMIBARE",
    'investor.deal.ebitda_unavailable': 'Ntiboneka',
    'investor.deal.ebitda_not_sourced': 'Ntiyakuwe nka EBITDA',
    'investor.deal.photos_none': 'Ikigo nta mafoto cyashyize ahagaragara.',
    'investor.deal.photo_unavailable': 'Ifoto ntiboneka',
    'investor.deal.restriction.NOTE_INELIGIBLE':
        "Gushora byahagaritswe: iyi nyandiko y'umwenda ntiyemerewe ubu",
    'investor.deal.restriction.RESTRICTION_ACTIVE':
        'Gushora byahagaritswe: hari ikumira rikurikizwa',
    'investor.deal.restriction.body':
        'Kuva ku wa {date}. Igikorwa cyo gushaka imari gikomeza uko kiri; gufata bishya bitegereza ko ikumira rivanwaho.',
    'investor.deal.lifecycle.live': 'Birakomeje',
    'investor.deal.lifecycle.fully_reserved': 'Byafashwe byose',
    'investor.deal.lifecycle.sold_out_pending_settlement': 'Yose yiyemejwe',
    'investor.deal.lifecycle.inventory_unavailable': 'Nta kiboneka',
    'investor.deal.lifecycle.closing_pending_settlement': 'Birarangira',
    'investor.deal.lifecycle.funded': 'Imari yose yabonetse',
    'investor.deal.lifecycle.disbursing': 'Birimo kwishyurwa',
    'investor.deal.lifecycle.issued': "Inyandiko z'umwenda zatanzwe",
    'investor.deal.lifecycle.expired': 'Ntibyuzuye',
    'investor.deal.lifecycle.cancelled': 'Byahagaritswe',
    'investor.deal.lifecycle.failed_closing': 'Byafunzwe, amafaranga asubizwa',
    'investor.deal.notice.fully_reserved.title': 'Byose byafashwe ubu',
    'investor.deal.notice.fully_reserved.body':
        "Ibisigaye byose byafashwe mu kwishyura kw'abandi bashoramari. Uzongere urebe nyuma.",
    'investor.deal.notice.sold_out_pending_settlement.title':
        'Ikusanya ryose ryiyemejwe',
    'investor.deal.notice.sold_out_pending_settlement.body':
        "Abashoramari biyemeje ikusanya ryose. Kurangiza ntikuranditswe; inyandiko z'umwenda zitangwa ari uko amafaranga amaze koherezwa ku kigo.",
    'investor.deal.notice.inventory_unavailable.title': 'Nta kiboneka ubu',
    'investor.deal.notice.inventory_unavailable.body':
        'Nta kintu gishobora gufatwa ubu. Uzongere urebe nyuma.',
    'investor.deal.notice.closing_pending_settlement.title':
        'Iki gikorwa cyarafunzwe',
    'investor.deal.notice.closing_pending_settlement.body':
        'Igihe cyarangiye kandi igikorwa kirimo kurangizwa. Amafaranga ugomba gusubizwa agaragara mu gikapu cyawe akimara kwandikwa.',
    'investor.deal.notice.funded.title': 'Imari yose yabonetse',
    'investor.deal.notice.funded.body':
        "Ibyiyemejwe birafunze mu gihe amafaranga yoherezwa ku kigo. Inyandiko z'umwenda zitangwa ubwo bwishyu bumaze kwemezwa.",
    'investor.deal.notice.disbursing.title': 'Kwishyura ikigo birakomeje',
    'investor.deal.notice.disbursing.body':
        "Ubwishyu ku kigo ntiburemezwa. Inyandiko z'umwenda zitangwa ari uko bwemejwe.",
    'investor.deal.notice.issued.title':
        'Iki gikorwa cyo gushaka imari cyarangiye',
    'investor.deal.notice.issued.body':
        "Ikigo cyarishyuwe kandi inyandiko z'umwenda zahawe abashoramari bacyo.",
    'investor.deal.notice.expired.title': 'Iki gikorwa ntikyuzuye mu gihe',
    'investor.deal.notice.expired.body':
        'Buri cyiyemezo cyasubijwe cyose, nta kiguzi.',
    'investor.deal.notice.cancelled.title': 'Ikigo cyahagaritse iki gikorwa',
    'investor.deal.notice.cancelled.body':
        'Buri cyiyemezo cyasubijwe cyose, nta kiguzi.',
    'investor.deal.notice.failed_closing.title':
        'Iki gikorwa cyarangiye nta bwishyu bubaye',
    'investor.deal.notice.failed_closing.body':
        'Amafaranga ntiyoherejwe, bityo buri cyiyemezo cyasubijwe cyose.',
    'investor.deals.paused': 'Byahagaritswe',
    'investor.deal.cap.max': {
        one: 'Kugeza kuri {count} × amafaranga make ashobora gushorwa: {reason}.',
        other: 'Kugeza kuri {count} × amafaranga make ashobora gushorwa: {reason}.',
    },
    'investor.deal.cap.none': 'Ntushobora gushora ibindi hano: {reason}.',
    'investor.deal.cap.reason.raise_cap':
        "umupaka w'umushoramari umwe kuri iki gikorwa cyo gukusanya",
    'investor.deal.cap.reason.raise_cap_institution':
        'imbibi z’ikigo cyawe muri iki gikorwa cyo gukusanya',
    'investor.deal.cap.reason.availability': 'ibyo ni byo byose bisigaye',
    'investor.deal.cap.reason.restriction': 'hari ikumira rikurikizwa',
    'investor.deal.cap.reason.connected_party': "ufitanye isano n'iki kigo",
    'investor.updates.published_photos': 'AMAFOTO YASHYIZWE AHAGARAGARA',
    'investor.checkout.c3.processing': 'Birimo koherezwa…',
    'investor.checkout.c3.hold_ended':
        'Igihe wafatiwe cyarangiye — aya mafaranga ashobora kuba yararekuwe',
    'investor.checkout.c3.hold_left': 'Wafatiwe · hasigaye {time} ngo wemeze',
    'investor.checkout.c3.committed': 'Wiyemeje',
    'investor.checkout.c3.committed_body':
        "Wiyemeje — inyandiko zawe z'umwenda zitangwa ikigo kimaze kwishyurwa. Kugeza icyo gihe ni icyiyemezo, si umutungo ufite.",
    'investor.checkout.c3.view_awaiting': 'Reba mu « Bitegereje gutangwa »',
    'investor.checkout.c3.reserved_title': 'Emeza ishoramari ryawe',
    'investor.checkout.c3.held_amount': 'Afashwe ku aboneka',
    'investor.checkout.c3.release': 'Rekura aya mafaranga',
    'investor.checkout.c3.confirm_fine_print':
        'Kwishyura bishyira amafaranga yafashwe mu cyiyemezo. Ushobora kugikuraho, ugasubizwa amafaranga yose, kugeza igikorwa kigeze kuri 100%. Niba imari yose itabonetse, amafaranga yawe agaruka mu gikapu cyawe.',
    'investor.checkout.c3.at_maturity': {
        one: 'Bigaruka mu kwezi {count}',
        other: 'Bigaruka mu mezi {count}',
    },
    'investor.checkout.c3.indicative':
        "Ni ikigereranyo kugeza ufashe: uburenganzira nyabwo bw'inyandiko zawe z'umwenda bushyirwaho igihe zifashwe.",
    'investor.checkout.c3.reserve': 'Fata · {amount}',
    'investor.notices.title': 'Imenyesha',
    'investor.notices.unread_count': '{count} bitarasomwa',
    'investor.notices.ago.now': 'Ubu nyine',
    'investor.notices.ago.minutes': 'hashize iminota {count}',
    'investor.notices.ago.hour': 'hashize isaha 1',
    'investor.notices.ago.hours': 'hashize amasaha {count}',
    'investor.notices.ago.day': 'hashize umunsi 1',
    'investor.notices.ago.days': 'hashize iminsi {count}',
    'investor.notices.unread': 'Bitarasomwa',
    'investor.notices.mark_all': 'Byose byasomwe',
    'investor.notices.close': 'Funga imenyesha',
    'investor.notices.loading': 'Imenyesha riri gufunguka',
    'investor.notices.failed': 'Imenyesha ryawe ntiryashoboye gufunguka.',
    'investor.notices.retry': 'Ongera ugerageze',
    'investor.notices.empty': 'Nta menyesha rirahari.',
    'investor.notices.business.deposit_received.title':
        'Amafaranga yashyizwe kuri konti',
    'investor.notices.business.deposit_received.body':
        "{amount} ubu ari mu gikapu cy'ikigo.",
    'investor.notices.business.application_approved.title': 'Ubusabe bwemejwe',
    'investor.notices.business.application_approved.body':
        '{title} yemerewe {amount} mu mezi {months}. Suzuma kandi usinye kugira ngo ikusanyamari ritangazwe.',
    'investor.notices.business.application_closed.title': 'Ubusabe bwafunzwe',
    'investor.notices.business.application_closed.body':
        '{title} ya {amount} yafunzwe kuko itanga ryayo ritagishobora kwemezwa. Tangira ubusabe bushya kugira ngo ubone itanga rishya.',
    'investor.notices.business.repayment_received.title': 'Kwishyura kwakiriwe',
    'investor.notices.business.repayment_received.body':
        '{amount} yishyuwe ivuye mu gikapu cyawe kuri {title}, igice {instalments}.',
    'investor.notices.business.withdrawal_sent.title': 'Ibyabikujwe byoherejwe',
    'investor.notices.business.withdrawal_sent.body':
        '{amount} byoherejwe kuri {account}.',
    'investor.notices.business.withdrawal_returned.title':
        'Ibyabikujwe byagarutse',
    'investor.notices.business.withdrawal_returned.body':
        "Kohereza {amount} kuri {account} ntibyakunze. Byagarutse mu gikapu cy'ikigo.",
    'investor.notices.auditor.accreditation_approved.title':
        'Uruhushya rwemejwe',
    'investor.notices.auditor.accreditation_approved.body':
        "Uruhushya {licence} rwemejwe kugeza ku wa {date}. Ubu ushobora kwakira imirimo y'igenzura.",
    'investor.notices.auditor.accreditation_rejected.title':
        'Uruhushya rwawe rugomba kongera gusuzumwa',
    'investor.notices.auditor.accreditation_rejected.body':
        '{reason} Ohereza icyemezo gikosoye uhereye kuri porofayili yawe.',
    'investor.notices.auditor.accreditation_renewal_due.title':
        'Igihe cyo kuvugurura uruhushya kirageze',
    'investor.notices.auditor.accreditation_renewal_due.body':
        "Uruhushya {licence} ruzarangira ku wa {date}. Ohereza uruhushya ruvuguruye uhereye kuri porofayili yawe kugira ngo ukomeze kwakira imirimo y'igenzura.",
    'investor.notices.auditor.report_reminder.title':
        "Kwibutsa raporo y'igenzura",
    'investor.notices.auditor.report_reminder.body_monthly':
        'Rozine irakwibutsa ko igenzura rya {month} rya {business} rigomba kurangira bitarenze {date}.',
    'investor.notices.auditor.report_reminder.body_flash':
        'Rozine irakwibutsa ko igenzura ryihuse rya {business} rigomba kurangira bitarenze {date}.',
    'investor.notices.support.complaint_acknowledged.title':
        'Rozine yakiriye ikirego cyawe',
    'investor.notices.support.complaint_acknowledged.body':
        'Twakiriye ikirego {reference} kandi turimo kugisuzuma. Tugamije kugikemura mu masaha 48.',
    'investor.notices.support.complaint_answered.title':
        'Rozine yashubije ikirego cyawe',
    'investor.notices.support.complaint_answered.body':
        'Hari igisubizo gishya ku kirego {reference}.',
    'investor.notices.support.complaint_resolved.title': 'Ikirego cyakemutse',
    'investor.notices.support.complaint_resolved.body':
        'Ikirego {reference} cyakemutse. Gifungure usome uko cyakemuwe.',
    'support.chat.title': 'Ubufasha bwa Rozine',
    'support.chat.open': 'Vugana n’ubufasha bwa Rozine',
    'support.chat.clocks':
        'Twemeza ko twakiriye mu masaha 4, tugakemura mu masaha 48',
    'support.chat.reference': 'Nimero {reference}',
    'support.chat.greeting':
        'Tubwire ikitagenze neza. Ubutumwa bwawe butangiza ikirego gifite nimero yacyo. Twemeza ko twacyakiriye mu masaha 4 tukagikemura mu masaha 48, cyangwa tukakubwira impamvu n’igihe.',
    'support.chat.cma':
        'Ushobora kugeza ikirego ku Kigo gishinzwe Isoko ry’Imari n’Imigabane igihe icyo ari cyo cyose.',
    'support.chat.closed': 'Iki kirego cyakemutse.',
    'support.chat.new': 'Ubutumwa bushya',
    'support.chat.message': 'Ubutumwa bwawe',
    'support.chat.placeholder': 'Andika ubutumwa bwawe…',
    'support.chat.send': 'Ohereza',
    'support.chat.list': 'Ibirego byawe',
    'support.chat.opened': 'Cyatanzwe {at}',
    'support.chat.resolution': 'Uko cyakemuwe · {at}',
    'support.chat.status.awaiting': 'Gitegereje igisubizo',
    'support.chat.status.answered': 'Cyashubijwe',
    'support.chat.status.resolved': 'Cyakemutse',
    'investor.notices.auditor.job_offered.title': "Umurimo mushya w'igenzura",
    'investor.notices.auditor.job_offered.body_flash':
        'Igenzura ryihuse kuri {business}, {location}. Emera mbere ya {time}.',
    'investor.notices.auditor.job_offered.body_routine':
        'Igenzura risanzwe kuri {business}, {location}. Emera mbere ya {time}.',
    'investor.notices.auditor.job_offered.body_statement_review':
        'Isuzuma ry’inyandiko za konti kuri {business}, {location}. Emera mbere ya {time}.',
    'investor.notices.auditor.job_offered.type.flash': 'Igenzura ryihuse',
    'investor.notices.auditor.job_offered.type.routine': 'Igenzura risanzwe',
    'investor.notices.auditor.job_offered.type.statement_review':
        'Isuzuma ry’inyandiko za konti',
    'investor.notices.auditor.job_offered.accepted':
        '{job} kuri {business}, {location}. Warabyemeye.',
    'investor.notices.auditor.job_offered.declined':
        '{job} kuri {business}, {location}. Warabyanze.',
    'investor.notices.auditor.job_offered.expired':
        '{job} kuri {business}, {location}. Igihe cyo kwemera cyarangiye.',
    'investor.notices.auditor.job_offered.withdrawn':
        '{job} kuri {business}, {location}. Ubu busabe bwakuweho.',
    'investor.notices.business.report_sealed.title':
        "Raporo y'igenzura yiteguye gusuzumwa",
    'investor.notices.business.report_sealed.body':
        "{auditor} yafunze raporo yawe y'igenzura. Yisuzume, kandi uyijuririre niba hari ikitari cyo.",
    'investor.notices.business.report_sealed.body_due':
        "{auditor} yafunze raporo yawe y'igenzura. Yijuririre bitarenze {time} niba hari ikitari cyo.",
    'investor.notices.business.report_review_closing.title':
        'Igihe cyo gusuzuma kirarangiye vuba',
    'investor.notices.business.report_review_closing.body':
        "Igihe cyawe cyo kujuririra raporo y'igenzura kirangira saa {time}. Nta cyo ukoze, itangazwa uko yafunzwe.",
    'investor.notices.business.reporting_window_open.title':
        "Igenzura ry'ukwezi ryatangiye",
    'investor.notices.business.reporting_window_open.body':
        "Igenzura ryawe rya {month} ryatangiye. Tegura inyandiko z'ukwezi kugira ngo Audit Partner wawe azigenzure afunge raporo y'igenzura bitarenze {date}. Nyuma uyisuzuma kandi ushobora kujurira.",
    'investor.notices.business.readiness_stage_changed.title':
        'Icyiciro cyo kwitegura cyahindutse',
    'investor.notices.business.readiness_stage_changed.body':
        'Raporo yawe ya {month} yakuvanye kuri {previous} ikugeza kuri {stage}.',
    'investor.notices.business.readiness_requirement_due.title':
        'Igisabwa gishya',
    'investor.notices.business.readiness_requirement_due.body':
        '{requirement} ubu kirasabwa ubucuruzi bwawe. Cyuzuze bitarenze {date}.',
    'investor.notices.business.readiness_requirement_closing.title':
        'Igisabwa kiri hafi kurangira',
    'investor.notices.business.readiness_requirement_closing.body':
        '{requirement} kigomba kuzuzwa bitarenze {date}. CPA wawe akemeza mu isura ikurikira.',
    'investor.notices.business.readiness_requirement_overdue.title':
        'Igisabwa cyarengeje igihe',
    'investor.notices.business.readiness_requirement_overdue.body':
        '{requirement} cyagombaga kuzuzwa ku wa {date}. Ubusabe bwawe bukurikira butegereza ko cyuzuzwa.',
    'investor.notices.business.visit_ready_open.title':
        'Itegure isura y’uku kwezi',
    'investor.notices.business.visit_ready_open.body':
        'Kwishyura kwawe kugomba kuba ku wa {date}. Audit Partner wawe azasaba ibintu {items} mu isura y’uku kwezi; urutonde ruri ku rupapuro rwawe rwo Kwishyura rusobanura buri kimwe n’aho wakibona.',
    'investor.notices.business.visit_ready_reminder.title':
        'Urutonde rw’isura ntirurarangira',
    'investor.notices.business.visit_ready_reminder.body':
        'Ibintu {open} kuri {items} by’urutonde ntibirashyirwaho akamenyetso ku kwishyura kugomba kuba ku wa {date}. Shyira akamenyetso kuri buri kimwe nikimara kwitegura isura ya Audit Partner wawe.',
    'investor.notices.business.raise_expired.title':
        'Ubukangurambaga bwarangiye budashyitse',
    'investor.notices.business.raise_expired.body':
        '{title} yarangiye igihe cyayo kigeze hamaze kwemezwa {committed} kuri {target}. Abashoramari basubijwe amafaranga yabo, nta kiguzi cyakwa.',
    'investor.notices.market.units_bought.title': 'Imigabane yaguzwe',
    'investor.notices.market.units_bought.body': {
        one: 'Waguze {count} × amafaranga make ya {title} ku isoko ku {amount}.',
        other: 'Waguze {count} × amafaranga make ya {title} ku isoko ku {amount}.',
    },
    'investor.notices.market.units_sold.title': 'Imigabane yagurishijwe',
    'investor.notices.market.units_sold.body': {
        one: "{count} × amafaranga make ya {title} wari ufite byagurishijwe. {amount} yageze mu gikapu cyawe nyuma y'amafaranga {fee} yo kugurisha.",
        other: "{count} × amafaranga make ya {title} wari ufite byagurishijwe. {amount} yageze mu gikapu cyawe nyuma y'amafaranga {fee} yo kugurisha.",
    },
    'investor.notices.market.listing_cancelled.title': 'Itangazo ryakuweho',
    'investor.notices.market.listing_cancelled.body': {
        one: 'Rozine yakuyeho itangazo ryawe rya {count} × amafaranga make ya {title}. Impamvu: {reason}',
        other: 'Rozine yakuyeho itangazo ryawe rya {count} × amafaranga make ya {title}. Impamvu: {reason}',
    },
    'investor.notices.market.listing_cancelled.body_halt': {
        one: 'Igurisha rya {title} ryahagaritswe, bityo itangazo ryawe rya {count} × amafaranga make ryakuweho. Impamvu: {reason}',
        other: 'Igurisha rya {title} ryahagaritswe, bityo itangazo ryawe rya {count} × amafaranga make ryakuweho. Impamvu: {reason}',
    },
    'investor.notices.market.listing_cancelled.body_halt_market': {
        one: "Isoko ryose ry'igurisha ryahagaritswe, bityo itangazo ryawe rya {count} × amafaranga make ya {title} ryakuweho. Impamvu: {reason}",
        other: "Isoko ryose ry'igurisha ryahagaritswe, bityo itangazo ryawe rya {count} × amafaranga make ya {title} ryakuweho. Impamvu: {reason}",
    },
    'investor.notices.market.reservation_released.title':
        'Ibyo wafashe byarekuwe',
    'investor.notices.market.reservation_released.body': {
        one: 'Igurisha rya {title} ryahagaritswe, bityo ibyo wafashe bya {count} × amafaranga make byarangiye. Amafaranga yasubiye mu gikapu cyawe. Impamvu: {reason}',
        other: 'Igurisha rya {title} ryahagaritswe, bityo ibyo wafashe bya {count} × amafaranga make byarangiye. Amafaranga yasubiye mu gikapu cyawe. Impamvu: {reason}',
    },
    'investor.notices.market.reservation_released.body_market': {
        one: "Isoko ryose ry'igurisha ryahagaritswe, bityo ibyo wafashe bya {count} × amafaranga make ya {title} byarangiye. Amafaranga yasubiye mu gikapu cyawe. Impamvu: {reason}",
        other: "Isoko ryose ry'igurisha ryahagaritswe, bityo ibyo wafashe bya {count} × amafaranga make ya {title} byarangiye. Amafaranga yasubiye mu gikapu cyawe. Impamvu: {reason}",
    },
    'investor.notices.market.resale_reopened.title':
        'Igurisha ryongeye gufungura',
    'investor.notices.market.resale_reopened.body':
        'Igurisha rya {title} ryongeye gufungura. Impamvu: {reason}',
    'investor.notices.market.resale_reopened.body_market':
        'Isoko rya kabiri ryongeye gufungura. Impamvu: {reason}',
    'investor.notices.wallet.payout_received.title': 'Ubwishyu bwakiriwe',
    'investor.notices.wallet.payout_received.body':
        '{net} yageze mu gikapu cyawe ivuye kuri {title}, igice {instalments}: {gross} ukuyemo {fee} y’amafaranga ku nyungu.',
    'investor.notices.wallet.deposit_received.title':
        'Amafaranga yashyizwe kuri konti',
    'investor.notices.wallet.deposit_received.body':
        '{amount} ubu ari mu gikapu cyawe.',
    'investor.notices.wallet.deposit_failed.title': 'Kubitsa ntibyagenze',
    'investor.notices.wallet.deposit_failed.body':
        'Kubitsa {amount} ntibyagenze: nta mafaranga yongewe cyangwa yakuweho. Ongera ugerageze, cyangwa ukoreshe ubundi buryo. Niba bikomeje kunanirana, andikira support@rozine.rw.',
    'investor.notices.wallet.withdrawal_sent.title': 'Ibyabikujwe byoherejwe',
    'investor.notices.wallet.withdrawal_sent.body':
        '{amount} byoherejwe kuri {account}.',
    'investor.notices.wallet.withdrawal_returned.title':
        'Ibyabikujwe byagarutse',
    'investor.notices.wallet.withdrawal_returned.body':
        'Kohereza {amount} kuri {account} ntibyakunze. Byagarutse mu gikapu cyawe.',
    'investor.notices.primary.refunded.title': 'Amafaranga yawe yagarutse',
    'investor.notices.primary.refunded.body':
        'Ikusanyamari rya {business} ryarangiye ritageze ku ntego. {amount} yagarutse mu gikapu cyawe, nta mafaranga yakuweho.',
    'investor.notices.primary.raise_funded.title': 'Ikusanyamari ryuzuye',
    'investor.notices.primary.raise_funded.body': {
        one: 'Ikusanyamari rya {business} ryageze ku ntego. {amount} yawe ({count} × amafaranga make ashobora gushorwa) ibitswe kugeza amafaranga yoherejwe.',
        other: 'Ikusanyamari rya {business} ryageze ku ntego. {amount} yawe ({count} × amafaranga make ashobora gushorwa) ibitswe kugeza amafaranga yoherejwe.',
    },
    'investor.notices.primary.commitment_confirmed.title': 'Kugura byemejwe',
    'investor.notices.primary.commitment_confirmed.body': {
        one: 'Wiyemeje {amount} muri {business} ({count} × amafaranga make ashobora gushorwa), ku kiguzi cya {rate}% ku nyungu. Nimero {reference}.',
        other: 'Wiyemeje {amount} muri {business} ({count} × amafaranga make ashobora gushorwa), ku kiguzi cya {rate}% ku nyungu. Nimero {reference}.',
    },
    'investor.notices.primary.automatic_commitment.title': 'Ishoramari ryikora',
    'investor.notices.primary.automatic_commitment.body': {
        one: 'Gushora mu buryo bwikora byashoye {amount} muri {business} ({label}, amezi {term}, {rate}%) kuri {count} × amafaranga make ashobora gushorwa. Ushobora kubikuraho mu masaha 12.',
        other: 'Gushora mu buryo bwikora byashoye {amount} muri {business} ({label}, amezi {term}, {rate}%) kuri {count} × amafaranga make ashobora gushorwa. Ushobora kubikuraho mu masaha 12.',
    },
    'investor.notices.primary.automatic_standby.title': 'Bitegereje',
    'investor.notices.primary.automatic_standby.body': {
        one: '{business} ryuzuye. Gushora mu buryo bwikora byashyize {amount} ku mwanya utegereje ({count} × amafaranga make ashobora gushorwa), bikoreshwa gusa undi mushoramari nakuramo. Ushobora kubihagarika muri Gushora mu buryo bwikora.',
        other: '{business} ryuzuye. Gushora mu buryo bwikora byashyize {amount} ku mwanya utegereje ({count} × amafaranga make ashobora gushorwa), bikoreshwa gusa undi mushoramari nakuramo. Ushobora kubihagarika muri Gushora mu buryo bwikora.',
    },
    'investor.notices.wallet.budget_reminder.title':
        "Uzuza ingengo y'imari yawe",
    'investor.notices.wallet.budget_reminder.body':
        "Ongeraho {gap} kugira ngo ugere ku ngengo y'imari ya buri kwezi ya {budget}.",
    'investor.notices.primary.holding_issued.title': 'Ishoramari ryemejwe',
    'investor.notices.primary.holding_issued.body': {
        one: "Inyandiko yawe y'umwenda muri {business} yatanzwe ({count} × amafaranga make ashobora gushorwa): washoye {amount}, witeze {maturity} ku itariki {date}.",
        other: "Inyandiko yawe y'umwenda muri {business} yatanzwe ({count} × amafaranga make ashobora gushorwa): washoye {amount}, witeze {maturity} ku itariki {date}.",
    },
    'investor.notices.business.raise_funded.title': 'Ikusanyamari ryuzuye',
    'investor.notices.business.raise_funded.body':
        '{title} yageze ku ntego yayo ya {principal}. Rozine iri gutegura kohereza amafaranga kuri konti yawe.',
    'investor.notices.business.raise_cancelled_missed_final.title':
        'Ikusanya ryahagaritswe, amafaranga asubizwa',
    'investor.notices.business.waitlist_joined.title':
        'Winjiye ku rutonde rw’abategereje',
    'investor.notices.business.waitlist_joined.body':
        'Ubucuruzi bushya bwinjira ku murongo mu gihe ikusanya ryemejwe ritegereje amafaranga y’abashoramari. Biteganyijwe ko utangira ku wa {date}. Nta kintu wishyura mu gihe utegereje.',
    'investor.notices.business.waitlist_rescheduled.title':
        'Itariki yawe yo gutangira yahindutse',
    'investor.notices.business.waitlist_rescheduled.body':
        'Ubu biteganyijwe ko utangira ku wa {date}.',
    'investor.notices.business.waitlist_released.title': 'Igihe cyawe kirageze',
    'investor.notices.business.waitlist_released.body':
        'Wavuye ku rutonde rw’abategereje ku wa {date}. Isuzuma ry’inyandiko zawe n’umugenzuzi ririmo gutegurwa.',
    'investor.notices.business.raise_cancelled_missed_final.body':
        "{title} ryahagaritswe kuko icyiciro cya nyuma cy’inyandiko yawe y'umwenda iriho kitishyuwe ku itariki yacyo. Abashoramari basubijwe {committed} yose.",
    'investor.notices.business.raise_opened.title': 'Ikusanya ryawe ryafunguwe',
    'investor.notices.business.raise_opened.body':
        '{title} ubu rifunguriwe abashoramari iminsi 30. Amafaranga y’ishoramari ryikora yari ahari.',
    'investor.notices.business.raise_refresh_due.title':
        'Shyiraho raporo z’imari ziheruka',
    'investor.notices.business.raise_refresh_due.body':
        '{title} rimaze iminsi 14 ritegereje gufunguka. Shyiraho raporo z’ukwezi guheruka kugira ngo ubushobozi bwaryo bwongere gusuzumwa. Nta gusurwa, nta kiguzi.',
    'investor.notices.business.disbursement_sent.title': 'Amafaranga yoherejwe',
    'investor.notices.business.disbursement_sent.body':
        '{amount} ya {title} yoherejwe kuri {account}.',
    'investor.notices.business.disbursement_sent.body_fee':
        '{amount} ya {title} yoherejwe kuri {account}: ni {principal} zakusanyijwe havuyemo amafaranga ya serivisi angana na {fee}.',
    'investor.notices.primary.flash_audit_red_flag.title':
        "Iburira ry'igenzura",
    'investor.notices.primary.flash_audit_red_flag.body':
        "Uruzinduko rw'Umugenzuzi kuri {business} rwasanze bidahuye n'ibyatangajwe. Itsinda rya Rozine riri kubisuzuma.",
    'investor.notices.primary.flash_audit_red_flag.body_no_access':
        'Umugenzuzi ntiyashoboye kwinjira muri {business} ngo agenzure. Itsinda rya Rozine riri gukurikirana.',
    'investor.notices.primary.report_published.title':
        'Raporo y’ukwezi yasohotse',
    'investor.notices.primary.report_published.body':
        '{business} yasohoye raporo yayo ya {month}, yemejwe na {partner}.',
    'investor.notices.security.password_changed.title':
        'Ijambo ry’ibanga ryawe ryahinduwe',
    'investor.notices.security.password_changed.body':
        'Niba atari wowe, hindura ijambo ry’ibanga ubu kandi uvugane n’ubufasha bwa Rozine.',
    'investor.notices.security.new_device.title': 'Igikoresho gishya cyinjiye',
    'investor.notices.security.new_device.body':
        '{device} cyinjiye kuri konti yawe. Niba atari wowe, hindura ijambobanga ubu kandi uhamagare ubufasha bwa Rozine.',
    'investor.notices.security.payout_account_linked.title':
        'Konti yo kwishyurirwaho yahujwe',
    'investor.notices.security.payout_account_linked.body':
        '{account} ubu yahujwe ku kubitsa no kubikuza. Niba atari wowe, hamagara ubufasha bwa Rozine ubu.',
    'investor.notices.security.payout_account_unlinked.title':
        'Konti yo kwishyurirwaho yakuweho',
    'investor.notices.security.payout_account_unlinked.body':
        '{account} ntikigihujwe. Niba atari wowe, hamagara ubufasha bwa Rozine ubu.',
    'investor.notices.verification.approved.title': 'Wemejwe',
    'investor.notices.verification.approved.body':
        'Umwirondoro wawe wemejwe kandi igikapu cyawe cyiteguye gushora imari.',
    'investor.notices.verification.approved.body_business':
        'Umwirondoro wawe wemejwe. Ubu ushobora gusaba ikusanyamari.',
    'investor.notices.verification.approved.body_auditor':
        "Umwirondoro wawe wemejwe. Ubu ushobora kwakira imirimo y'igenzura.",
    'investor.notices.verification.rejected.title':
        'Amakuru y’umwirondoro wawe akeneye kongera kurebwa',
    'investor.notices.verification.rejected.body':
        'Ishami rishinzwe kubahiriza amategeko ntiryashoboye kwemeza amakuru yawe: {reason}',
    'investor.notices.verification.submitted.title':
        'Igenzura ry’umwirondoro ryakiriwe',
    'investor.notices.verification.submitted.body':
        'Compliance yakiriye amakuru yawe, ikunze gufata icyemezo mu munsi 1 w’akazi. Tuzakoherereza imeli.',
    'investor.notices.role.application_submitted.title': 'Dosiye yakiriwe',
    'investor.notices.role.application_submitted.body_business':
        'Compliance yakiriye dosiye ya {company}. Izafatirwa icyemezo umwirondoro wawe umaze kwemezwa.',
    'investor.notices.role.application_submitted.body_auditor':
        'Compliance yakiriye dosiye yawe y’Umugenzuzi. Izafatirwa icyemezo umwirondoro wawe umaze kwemezwa.',
    'investor.notices.role.application_returned.title':
        'Compliance yasabye impinduka',
    'investor.notices.role.application_returned.body':
        'Hindura {items}, hanyuma wongere wohereze dosiye yawe.',
    'investor.notices.role.application_approved.title': 'Dosiye yemejwe',
    'investor.notices.role.application_approved.body_business':
        '{company} yemejwe. Konti yawe ubu ni konti y’Ubucuruzi.',
    'investor.notices.role.application_approved.body_auditor':
        'Uruhushya rwawe rwa ICPAR rwemejwe. Konti yawe ubu ni konti y’Umugenzuzi.',
    'investor.notices.role.application_submitted.body_institution':
        'Ubusabe bwa {company} bwakiriwe. Buzafatirwa icyemezo umwirondoro wawe numara kwemezwa.',
    'investor.notices.role.application_approved.body_institution':
        '{company} cyemejwe. Ubu ushora mu izina ryacyo.',
    'investor.notices.role.application_rejected.title': 'Dosiye ntiyemejwe',
    'investor.notices.role.application_rejected.body':
        'Compliance ntiyashoboye kuyemeza: {note}',
    'investor.checkout.risks.title': 'Mbere yo gushora',
    'investor.checkout.risks.lead':
        'Soma aya magambo atandatu. Uyemeza rimwe gusa; kwishyura ntibizongera kugira ikindi bikubaza.',
    'investor.checkout.risks.understood': 'Ndumva ibivuzwe haruguru byose',
    'investor.checkout.risks.accept': 'Komeza',
    'investor.checkout.risks.failed':
        'Ntitwashoboye kubika igisubizo cyawe. Ongera ugerageze.',
    'investor.risk_gate.later': 'Si ubu',
    'investor.risk_gate.later_wallet': 'Si ubu, subira ku gikapu',
    'investor.risk_gate.later_portfolio': 'Si ubu, jya kuri Ishoramari ryanjye',
    'investor.risk_gate.deposit':
        'Kongera amafaranga mu gikapu bifunguka umaze kwemeza ibi.',
    'investor.risk_gate.money_page':
        "Kongeramo amafaranga n'iyishyura bifunguka umaze kwemeza ibi.",
    'investor.checkout.c3.reserve_after_risks':
        "Banza wemeze amagambo y'ingaruka kugira ngo ubike.",
    'investor.checkout.c3.reserve_unavailable': 'Gufata ntibishoboka ubu.',
    'investor.checkout.c3.reserve_fine_print':
        'Gufata bibika amafaranga iminota 5 mu gihe wemeza.',
    'investor.primary.status.confirmed':
        'Wiyemeje — bitangwa nyuma yo kwishyura',
    'investor.primary.status.awaiting_disbursement':
        'Imari yose yabonetse — gutegereza kwishyura',
    'investor.primary.status.in_flight_pending': 'Kwishyura ntikuremezwa',
    'investor.primary.status.in_flight_unknown':
        'Kwishyura ntikuremezwa — turagenzura',
    'investor.primary.status.issued': 'Byatanzwe',
    'investor.primary.status.cancelled': 'Byahagaritswe — byasubijwe',
    'investor.primary.status.expired': 'Ntibyuzuye — byasubijwe',
    'investor.primary.status.failed_closing': 'Byafunzwe — byasubijwe',
    'investor.primary.status_body.confirmed_cooling':
        'Gukusanya amafaranga biracyakomeje. Ushobora gukuraho iki cyemezo ugasubizwa amafaranga yose kugeza {until}, igihe amasaha 12 yo kwisubiraho arangirira, na nyuma yaho mu gihe gukusanya bitarageza kuri 100%. Niba gukusanya bitageze ku ntego, amafaranga yawe asubira mu gikapu cyawe.',
    'investor.primary.status_body.confirmed':
        'Gukusanya amafaranga biracyakomeje. Ushobora gukuraho iki cyemezo ugasubizwa amafaranga yose kugeza igihe gukusanya bigeze kuri 100%. Niba gukusanya bitageze ku ntego, amafaranga yawe asubira mu gikapu cyawe.',
    'investor.primary.status_body.awaiting_disbursement':
        "Imari yose yabonetse, guhagarika byafunzwe. Inyandiko z'umwenda zitangwa kwishyura ikigo bimaze kwemezwa.",
    'investor.primary.status_body.in_flight_pending':
        "Ubwishyu bw'ikigo bwoherejwe ariko ntiburemezwa. Nta kintu gitangwa mbere y'uko bwemezwa.",
    'investor.primary.status_body.in_flight_unknown':
        "Ntiturabasha kumenya niba ubwishyu bw'ikigo bwageze, turagenzura. Ntibwishyuwe, ntibwanze kandi ntibwasubijwe; nta kintu gitangwa mbere yo kwemezwa.",
    'investor.primary.status_body.issued':
        "Ikigo cyarishyuwe kandi inyandiko zawe z'umwenda zaratanzwe.",
    'investor.primary.status_body.cancelled':
        'Byahagaritswe na {by}. Igishoro cyawe cyasubijwe cyose, nta kiguzi.',
    'investor.primary.status_body.expired':
        'Igikorwa ntikyuzuye mu gihe. Igishoro cyawe cyasubijwe cyose, nta kiguzi.',
    'investor.primary.status_body.failed_closing':
        'Amafaranga ntiyoherejwe. Igishoro cyawe cyasubijwe cyose, nta kiguzi.',
    'investor.primary.cancelled_by.investor': 'wowe',
    'investor.primary.cancelled_by.business': 'ikigo',
    'investor.primary.cancelled_by.none': 'Rozine',
    'investor.primary.receipt.amount': 'Amafaranga',
    'investor.primary.receipt.recorded': 'Byanditswe',
    'investor.primary.receipt.reference': 'Indango',
    'investor.primary.receipt.confirmation': 'INYEMEZABWISHYU YO KWEMEZA',
    'investor.primary.receipt.refund': 'INYEMEZABWISHYU YO GUSUBIZWA',
    'investor.primary.units': 'Amafaranga',
    'investor.primary.units_value': {
        one: '{count} × amafaranga make · {ordinals}',
        other: '{count} × amafaranga make · {ordinals}',
    },
    'investor.primary.units_short': {
        one: '{count} × amafaranga make',
        other: '{count} × amafaranga make',
    },
    'investor.primary.principal': 'Igishoro',
    'investor.primary.terms': 'Amasezerano',
    'investor.primary.maturity': 'Itariki yo kurangiza',
    'investor.primary.maturity_at_issue':
        "Ishyirwaho inyandiko z'umwenda zitangwa",
    'investor.primary.disclosure': 'Inyandiko isobanura',
    'investor.primary.disclosure_value': 'Iyo ku wa {date}',
    'investor.primary.view_holding': 'Reba umutungo',
    'investor.primary.awaiting_issue': 'Bitegereje gutangwa',
    'investor.primary.awaiting_issue_note': 'Ibyiyemejwe, si imitungo ubu',
    'investor.primary.rights.title':
        "Uburenganzira bw'inyandiko zawe z'umwenda",
    'investor.primary.rights.instalment': 'Igice',
    'investor.primary.rights.principal': 'Igishoro',
    'investor.primary.rights.return': 'Inyungu',
    'investor.primary.rights.nth': 'Nomero {n}',
    'investor.primary.rights.total_return': 'Inyungu yose',
    'investor.primary.rights.undated':
        "Amatariki yo kwishyura ashyirwaho inyandiko z'umwenda zitangwa: irya mbere riba ukwezi kumwe nyuma y'itariki ubwishyu bwakoreweho.",
    'investor.primary.commitment_title': 'Icyiyemezo',
    'investor.primary.back_to_portfolio': 'Garuka ku mutungo',
    'investor.checkout.fee_about': 'hafi {amount}',
    'investor.checkout.fee_estimate_note':
        "Amafaranga nyayo y’ikiguzi abarwa kuri buri yishyurwa iyo inyandiko zawe z'umwenda zimaze kubikwa, bityo ashobora gutandukanaho amafaranga make.",
    'investor.primary.cancel': 'Kuraho icyiyemezo',
    'investor.primary.cancel_title': 'Ukuraho iki cyiyemezo?',
    'investor.primary.cancel_body':
        'Amafaranga yawe yose asubira muri aboneka ako kanya, nta kiguzi. Ushobora kugikuraho kugeza igikorwa kigeze kuri 100%.',
    'investor.primary.cancel_confirm': 'Yego, kuraho usubizwe',
    'investor.primary.cancel_keep': 'Bigumeho',
    'investor.holding.issue.title': 'Inyandiko yo gutanga',
    'investor.holding.issue.issued_at': 'Byatanzwe',
    'investor.holding.issue.effective_at': 'Ubwishyu bwakozwe',
    'investor.holding.issue.resold': 'Byagurishijwe ku isoko',
    'investor.holding.issue.resold_value': {
        one: '{count} × amafaranga make · {held} biracyafitwe',
        other: '{count} × amafaranga make · {held} biracyafitwe',
    },
    'investor.holding.issue.effective_date': 'Itariki ikurikizwa (Kigali)',
    'investor.holding.issue.paid_on': 'Byishyuwe {date}',
    'investor.holding.issue.paid_early': 'Byishyuwe kare {date}',
    'investor.holding.issue.paid_net': '{amount} nyakuri',
    'investor.holding.issue.schedule': 'Ingengabihe',
    'investor.holding.issue.due': 'Itariki',
    'auth.two_factor.recovery_codes_remaining': {
        one: 'Hasigaye kode {count} yo kugarura konti',
        other: 'Hasigaye kode {count} zo kugarura konti',
    },
    'business.audit_cosign.head_title': "Shyira umukono kuri raporo y'igenzura",
    'business.audit_cosign.head_title_review': "Suzuma raporo y'igenzura",
    'business.audit_cosign.title': "Shyira umukono kuri raporo y'igenzura",
    'business.audit_cosign.title_review': "Suzuma raporo y'igenzura",
    'business.audit_cosign.back': 'Subira inyuma',
    'business.audit_cosign.lead':
        "CPA wawe yafunze iyi raporo nyuma y'igenzura ryakorewe aho ukorera. Soma ibyabonetse mbere yo gushyiraho umukono.",
    'business.audit_cosign.lead_review':
        "CPA wawe yafunze iyi raporo nyuma y'igenzura ryakorewe aho ukorera. Soma ibyabonetse. Ntukeneye kuyishyiraho umukono.",
    'business.audit_cosign.kind.monthly': "Raporo y'igenzura ya buri kwezi",
    'business.audit_cosign.kind.flash': "Raporo y'igenzura yihuse",
    'business.audit_cosign.period': 'Igihe',
    'business.audit_cosign.auditor': 'Umugenzuzi',
    'business.audit_cosign.auditor_value': '{name} · uruhushya {licence}',
    'business.audit_cosign.procedure': 'Uburyo bukurikizwa',
    'business.audit_cosign.digest': 'Ikimenyetso cya raporo',
    'business.audit_cosign.digest_short': '{digest}…',
    'business.audit_cosign.seal.title': 'Kashe',
    'business.audit_cosign.seal.valid': 'Kashe ifite agaciro',
    'business.audit_cosign.seal.valid_at': 'Yafunzwe {date}',
    'business.audit_cosign.seal.verify': 'Genzura kashe',
    'business.audit_cosign.seal.unavailable':
        'Kashe ntishobora kugenzurwa ubu.',
    'business.audit_cosign.note_title': 'Icyo umugenzuzi yanditse',
    'business.audit_cosign.findings': 'Ibyabonetse',
    'business.audit_cosign.findings_empty': 'Nta byabonetse byanditswe.',
    'business.audit_cosign.evidence': {
        one: 'Ikimenyetso {count}',
        other: 'Ibimenyetso {count}',
    },
    'business.audit_cosign.sealed_note':
        'Iyi raporo irafunzwe. Nta kintu kuri uru rupapuro kiyihindura.',
    'business.audit_cosign.status.title': 'Imikono',
    'business.audit_cosign.status.title_review': 'Isuzuma',
    'business.audit_cosign.status.count': 'Imikono {signed} kuri {required}',
    'business.audit_cosign.status.signers': 'Abasinya',
    'business.audit_cosign.status.you': 'Wowe',
    'business.audit_cosign.status.signed_on': 'Yasinye · {date}',
    'business.audit_cosign.status.signed': 'Yasinye',
    'business.audit_cosign.status.pending': 'Birategerejwe',
    'business.audit_cosign.status.not_signed': 'Ntiyasinywe',
    'business.audit_cosign.due': 'Shyiraho umukono bitarenze {date}',
    'business.audit_cosign.overdue':
        'Byarenze igihe — umukono wagombaga gushyirwaho bitarenze {date}',
    'business.audit_cosign.published': 'Yatangajwe {date}',
    'business.audit_cosign.yours.title': 'Umukono wawe',
    'business.audit_cosign.yours.title_review': 'Igisubizo cyawe',
    'business.audit_cosign.yours.accept':
        'Nasuzumye ibyabonetse mu igenzura kandi nshyize umukono kuri iyi raporo.',
    'business.audit_cosign.yours.note': 'Incamake yawe (si ngombwa)',
    'business.audit_cosign.yours.note_help':
        "Ibikwa hamwe n'umukono wawe. Ntihindura raporo yafunzwe.",
    'business.audit_cosign.yours.identity':
        'Konti yawe yagenzuwe ni yo isinya. Buri musinyi usabwa ashyiraho umukono we ukwe.',
    'business.audit_cosign.yours.submit': 'Shyiraho umukono',
    'business.audit_cosign.yours.submitting': 'Birimo gusinywa…',
    'business.audit_cosign.yours.signed': 'Washyize umukono kuri iyi raporo.',
    'business.audit_cosign.yours.signed_on': 'Washyizeho umukono {date}.',
    'business.audit_cosign.yours.waiting':
        'Hategerejwe ko {names} ashyiraho umukono. Raporo itangazwa iyo imikono yose isabwa yabonetse.',
    'business.audit_cosign.yours.all_in':
        'Imikono yose isabwa yabonetse. Raporo itangazwa iyo igenzura ryo kuyitangaza rirangiye.',
    'business.audit_cosign.yours.published':
        'Imikono yose isabwa yabonetse kandi raporo yatangajwe.',
    'business.audit_cosign.yours.unavailable':
        'Iyi raporo ntishobora gushyirwaho umukono muri iki gihe.',
    'business.audit_cosign.yours.cannot':
        'Ntushobora gushyira umukono kuri iyi raporo.',
    'business.audit_cosign.yours.not_needed':
        "Nta mukono ukenewe. Niba ubyemera, nta cyo ukora: raporo itangazwa iyo amasaha 24 arangiye. Niba hari ikitari cyo, yijurire mbere y'icyo gihe.",
    'business.audit_cosign.refused.with_code': '{reason} ({code})',
    'business.audit_cosign.refused.VERSION_CONFLICT':
        'Imikono kuri iyi raporo yahindutse igihe wayikoragaho. Twazanye verisiyo iheruka — yisuzume wongere ugerageze.',
    'business.audit_cosign.refused.IDEMPOTENCY_CONFLICT':
        "Iki cyifuzo cyakoreshejwe mbere n'andi makuru, bityo ntikongeye koherezwa. Twazanye verisiyo iheruka.",
    'business.audit_cosign.refused.DIGEST_STALE':
        'Raporo wasomye si yo ikiriho ubu. Twayizanye — yisome wongere ugerageze.',
    'business.audit_cosign.refused.MANDATE_STALE':
        "Ububasha bwo gusinya bw'ikigo bwahindutse. Reba abashobora gusinya ubu, hanyuma wongere ugerageze.",
    'business.audit_cosign.refused.ACTION_FORBIDDEN':
        'Ntushobora gukora iki gikorwa kuri ubu bucuruzi.',
    'business.audit_cosign.refused.MANDATE_REQUIRED':
        'Ububasha bwawe bwagenzuwe ntibukwemerera gusinyira ubu bucuruzi.',
    'business.audit_cosign.refused.NOT_FOUND': 'Iyi raporo ntikikugeraho.',
    'business.audit_cosign.refused.denied':
        'Uburenganzira bwawe bwahindutse. Subira kuri porogaramu zawe wongere ugerageze.',
    'business.audit_cosign.refused.failed':
        'Ibi ntibyanditswe. Reba raporo uko imeze ubu wongere ugerageze.',
    'business.audit_prep.seal_by':
        'CPA wawe afunga raporo ya {month} bitarenze {seal}. Ntushobora kuyitangiza cyangwa kuyihindura.',
    'business.audit_cosign.count': '{count}/{limit}',
    'business.audit_cosign.published_auto':
        "Yatangajwe mu buryo bwikora nyuma y'amasaha 24",
    'business.audit_cosign.dispute.open': 'Tanga ubujurire',
    'business.audit_cosign.dispute.submit': 'Ohereza ubujurire',
    'business.audit_cosign.dispute.submitting': 'Biroherezwa…',
    'business.audit_cosign.dispute.cancel': 'Hagarika',
    'business.audit_cosign.dispute.files_add': 'Ongeraho amadosiye',
    'business.audit_cosign.dispute.file_remove': 'Kuramo {name}',
    'audit.verify_seal.head_title': "Genzura kashe y'igenzura",
    'audit.verify_seal.title': "Igenzura rya kashe y'igenzura",
    'audit.verify_seal.lead':
        "Reba niba raporo y'igenzura ya Rozine ifite kashe ifite agaciro.",
    'audit.verify_seal.valid': 'Kashe yagenzuwe',
    'audit.verify_seal.valid_body': 'Iki kimenyetso gihuye na raporo yafunzwe.',
    'audit.verify_seal.unavailable': 'Iyi kashe ntishobora kugenzurwa ubu',
    'audit.verify_seal.unavailable_body': 'Ongera ugerageze nyuma.',
    'audit.verify_seal.report_id': 'Nimero ya raporo',
    'audit.verify_seal.digest': 'Ikimenyetso cya raporo',
    'audit.verify_seal.amends': 'Ikosora raporo {id}',
    'audit.verify_seal.amended_by': 'Yakosowe na raporo {id}',
    'audit.verify_seal.scope':
        "Hano herekanwa gusa nimero ya raporo, ikimenyetso cyayo n'igisubizo cy'igenzura rya kashe.",
    'business.audit_cosign.refused.AUDIT_REPORT_AMENDED':
        'Umugenzuzi yakosoye iyi raporo, bityo ntishobora gushyirwaho umukono. Raporo ikosowe izakugezwaho ngo uyishyireho umukono imaze gufungwa.',
    'common.upload.sending': 'Birimo koherezwa…',
    'common.upload.percent': 'Birimo koherezwa… {percent}%',
    'common.upload.checking': 'Turimo kugenzura dosiye…',
    'common.file_size.kb': '{size} KB',
    'common.file_size.mb': '{size} MB',
    'common.file_size.kind': '{kind} · {size}',
    'common.proof_file.download': 'Kuramo {name}',
    'common.proof_file.download_short': 'Kuramo',
    'business.audit_cosign.published_staff':
        "Byatangajwe n'abakozi ba Rozine {date}",
    'business.audit_cosign.yours.published_auto':
        "Byatangajwe nyuma y'amasaha 24 nta bujurire. Nta mukono ukenewe.",
    'business.audit_cosign.yours.published_staff':
        'Abakozi ba Rozine bakemuye ubujurire kandi batangaza raporo. Nta mukono wanditswe.',
    'business.audit_cosign.window.title': "Igihe cyo gusuzuma cy'amasaha 24",
    'business.audit_cosign.window.left': 'Hasigaye {time}',
    'business.audit_cosign.window.body':
        'CPA wawe yafunze iyi raporo. Ntuyishyiraho umukono. Niba hari ikitari cyo, yijurire ufite ibimenyetso mu masaha 24.',
    'business.audit_cosign.window.delivered':
        'Yageze muri porogaramu yawe {date}',
    'business.audit_cosign.window.due': 'Jurira bitarenze {date}',
    'business.audit_cosign.window.ended': "Igihe cy'amasaha 24 cyarangiye.",
    'business.audit_cosign.window.auto':
        'Iyo nta bujurire, raporo iremerwa igatangazwa igihe kirangiye.',
    'business.audit_cosign.dispute.intro':
        "Garagaza ibyo ujuririra mu byagaragajwe n'ibimenyetso byawe. Ubujurire bwawe ntibuhindura raporo ifite kashe, kandi buhagarika igihe cy'amasaha 24 mu gihe CPA ibusuzuma.",
    'business.audit_cosign.dispute.proof_rule':
        'Ongeraho inyandiko isobanura, nibura dosiye imwe, cyangwa byombi.',
    'business.audit_cosign.dispute.supporting': 'Inyandiko isobanura',
    'business.audit_cosign.dispute.supporting_help':
        'Inyandiko isanzwe, inyuguti zitarenze 1,000.',
    'business.audit_cosign.dispute.files': "Dosiye z'ibimenyetso",
    'business.audit_cosign.dispute.files_help':
        'Dosiye zitarenze {limit}: PDF, JPEG cyangwa PNG, buri imwe itarenze 10 MB.',
    'business.audit_cosign.dispute.file_type':
        '{name} ntiyongeweho: hemerwa gusa dosiye za PDF, JPEG cyangwa PNG.',
    'business.audit_cosign.dispute.file_size':
        '{name} ntiyongeweho: buri dosiye ntigomba kurenza 10 MB.',
    'business.audit_cosign.dispute.file_limit':
        '{name} ntiyongeweho: ubujurire bushobora kugira dosiye zitarenze {limit}.',
    'business.audit_cosign.disputed.under_review.title':
        'Ubujurire burimo gusuzumwa',
    'business.audit_cosign.disputed.under_review.body':
        'Igihe cyahagaritswe. CPA irimo gusuzuma ibimenyetso byawe.',
    'business.audit_cosign.disputed.escalated.title':
        'Abakozi ba Rozine barimo gusuzuma',
    'business.audit_cosign.disputed.escalated.body':
        'Abakozi ba Rozine barimo gusuzuma ubujurire bwawe. Igihe gikomeza guhagarara kandi raporo ntitangazwa muri icyo gihe.',
    'business.audit_cosign.disputed.amendment_required.title':
        'Hakenewe ivugurura',
    'business.audit_cosign.disputed.amendment_required.body':
        "Umugenzuzi agomba kuvugurura raporo; uzahabwa igihe gishya cy'amasaha 24. Igihe gikomeza guhagarara kugeza icyo gihe.",
    'business.audit_cosign.disputed.amended.title': 'Raporo yavuguruwe',
    'business.audit_cosign.disputed.amended.body':
        "Umugenzuzi yavuguruye raporo. Raporo ivuguruye ifite igihe cyayo cy'amasaha 24.",
    'business.audit_cosign.disputed.upheld.title':
        "Byatangajwe n'abakozi ba Rozine",
    'business.audit_cosign.disputed.upheld.body':
        'Abakozi ba Rozine basuzumye ubujurire bwawe, bagumishaho ibyagaragajwe kandi batangaza raporo. Nta mukono wanditswe.',
    'business.audit_cosign.disputed.resolved.title': 'Ubujurire bwarangiye',
    'business.audit_cosign.disputed.resolved.body': 'Ubu bujurire bwarangiye.',
    'business.audit_cosign.disputed.open_amendment':
        'Fungura raporo ivuguruye ({report})',
    'business.audit_cosign.disputed.record_title': 'Ubujurire bwawe',
    'business.audit_cosign.disputed.submitted': 'Bwatanzwe {date}',
    'business.audit_cosign.disputed.supporting_text':
        'Inyandiko yawe isobanura',
    'business.audit_cosign.disputed.files': "Dosiye zawe z'ibimenyetso",
    'auditor.sealed.body_disputed':
        'Raporo ifite kashe. {party} yarayijuririye, bityo igihe cyo kuyisuzuma cyahagaritswe kandi nta kintu gitangazwa mu gihe ubujurire bugikomeza.',
    'auditor.sealed.dispute.title': "Ubujurire bw'ikigo",
    'auditor.sealed.dispute.status.under_review': 'Burimo gusuzumwa',
    'auditor.sealed.dispute.status.escalated': 'Kuri abakozi ba Rozine',
    'auditor.sealed.dispute.status.resolved': 'Bwakemutse',
    'auditor.sealed.dispute.submitted': 'Bwatanzwe {date} · {time}',
    'auditor.sealed.dispute.guide.under_review':
        'Banza usuzume ibimenyetso. Hanyuma utangire ivugurura rifitanye isano, cyangwa ugumishaho ibyo wagaragaje.',
    'auditor.sealed.dispute.guide.escalated':
        'Abakozi ba Rozine barimo gusuzuma ubu bujurire. Gushyira kashe ku ivugurura ntibizabukemura keretse abakozi banditse ko ivugurura rikenewe.',
    'auditor.sealed.dispute.guide.amendment_required':
        "Abakozi ba Rozine basabye ivugurura. Numara gushyira kashe ku ivugurura rifitanye isano, ikigo kizahabwa igihe gishya cy'amasaha 24.",
    'auditor.sealed.dispute.supporting_text': "Inyandiko isobanura y'ikigo",
    'auditor.sealed.dispute.files': "Dosiye z'ibimenyetso",
    'auditor.sealed.dispute.outcome.amendment_required':
        'Umwanzuro: hakenewe ivugurura',
    'auditor.sealed.dispute.outcome.amended': 'Umwanzuro: yavuguruwe',
    'auditor.sealed.dispute.outcome.upheld':
        'Umwanzuro: ibyagaragajwe byagumishijweho',
    'auditor.sealed.dispute.uphold': 'Gumishaho ibyagaragajwe',
    'auditor.dispute_uphold.lead':
        'Impamvu yawe yoherezwa ku bakozi ba Rozine, basuzuma ubujurire bwa {business}. Kugumishaho ibyagaragajwe ntibitangaza raporo.',
    'auditor.dispute_uphold.label': 'Impamvu yawe (irakenewe)',
    'auditor.dispute_uphold.placeholder':
        "Vuga, mu buryo bw'ukuri, impamvu ibyagaragajwe bigumaho nyuma yo gusuzuma ibimenyetso.",
    'auditor.dispute_uphold.submit': 'Ohereza ku bakozi ba Rozine',
    'business.audit_cosign.refused.REPORT_WINDOW_CLOSED':
        "Igihe cyo gusuzuma cy'amasaha 24 cyarangiye, bityo iyi raporo ntigishobora kwemezwa cyangwa kujuririrwa. Twayifunguye uko imeze ubu.",
    'business.audit_cosign.refused.REPORT_REVIEW_CLOSED':
        'Iyi raporo yamaze kujuririrwa, iri kwa bakozi ba Rozine cyangwa yaratangajwe, bityo ntigishobora kwemezwa cyangwa kujuririrwa. Twayifunguye uko imeze ubu.',
    'auditor.sealed.body_published_auto':
        "Yatangajwe nyuma y'amasaha 24 nta bujurire, ku wa {date}.",
    'auditor.sealed.body_published_staff':
        "Byatangajwe n'abakozi ba Rozine ku wa {date}.",
    'auditor.sealed.cosign.not_signed': 'Ntiyasinywe',
    'business.audit_cosign.head_title_read': "Raporo y'igenzura",
    'business.audit_cosign.lead_read':
        "CPA wawe yafunze iyi raporo nyuma y'igenzura ryakorewe aho ukorera. Ibi ni ibyo yabonye.",
    'business.audit_cosign.heading.signed':
        "Raporo y'igenzura, yasinywe kandi iratangazwa",
    'business.audit_cosign.heading.auto_approved':
        "Raporo y'igenzura, yatangajwe mu buryo bwikora nyuma y'amasaha 24",
    'business.audit_cosign.heading.staff_resolved':
        "Raporo y'igenzura, yatangajwe n'abakozi ba Rozine",
    'business.audit_cosign.heading.disputed':
        "Raporo y'igenzura, ubujurire burimo gusuzumwa",
    'business.audit_cosign.heading.amended':
        "Raporo y'igenzura, yavuguruwe nyuma y'ubujurire bwawe",
    'business.audit_cosign.heading.dispute_closed':
        "Raporo y'igenzura, ubujurire bwarangiye",
    'business.audit_cosign.heading.unavailable': "Raporo y'igenzura",
    'business.audit_cosign.disputed.note.cpa': 'Impamvu ya CPA',
    'business.audit_cosign.disputed.note.staff':
        "Icyitonderwa cy'abakozi ba Rozine",
    'business.audit_cosign.disputed.note.unknown': "Icyitonderwa cy'isuzuma",
    'auditor.sealed.dispute.note.cpa': 'Impamvu yawe yo kugumishaho',
    'auditor.sealed.dispute.note.staff': "Icyitonderwa cy'abakozi ba Rozine",
    'auditor.sealed.dispute.note.unknown': "Icyitonderwa cy'isuzuma",
    'business.campaign.servicing.state.current': 'Kwishyura · ku gihe',
    'business.campaign.servicing.state.due_today':
        'Kwishyura bigomba uyu munsi',
    'business.campaign.servicing.state.overdue': 'Kwishyura byarengeje igihe',
    'business.campaign.servicing.state.repaid': 'Byishyuwe byose',
    'business.campaign.servicing.state.defaulted': 'Byananiranye kwishyurwa',
    'business.campaign.servicing.dpd': {
        one: "Umunsi {count} w'ubukererwe",
        other: "Iminsi {count} y'ubukererwe",
    },
    'business.campaign.servicing.restriction.ARREARS':
        "Hari ibirarane kuva ku wa {date}. Kugurisha iyi nyandiko y'umwenda byahagaritswe kugeza ubwishyu bwakererewe bwakiriwe kandi bugahuzwa.",
    'business.campaign.servicing.restriction.RESTRICTION_ACTIVE':
        'Hari ikumira kuva ku wa {date}. Kwishyura biracyakirwa.',
    'business.campaign.servicing.payments': '{made} kuri {total}',
    'business.campaign.servicing.total': 'Igiteranyo cyo kwishyura',
    'business.campaign.servicing.instalments_left': {
        one: 'Hasigaye igice {count}',
        other: 'Hasigaye ibice {count}',
    },
    'business.campaign.servicing.next_title': 'Igice gikurikiraho',
    'business.campaign.servicing.next_due':
        'Igice {index} · kigomba kwishyurwa ku wa {date}',
    'business.campaign.servicing.principal': 'Igishoro',
    'business.campaign.servicing.return': 'Inyungu',
    'business.campaign.servicing.next_total': 'Igiteranyo kigomba kwishyurwa',
    'business.campaign.servicing.open': 'Fungura ibyo kwishyura',
    'business.campaign.servicing.repaid':
        'Ibice byose byishyuwe: {amount} byishyuwe bitarenze ku wa {date}.',
    'investor.servicing.title': 'Kwishyura',
    'investor.servicing.state.current': 'Ku gihe',
    'investor.servicing.state.due_today': 'Kwishyura bigomba uyu munsi',
    'investor.servicing.state.overdue': 'Kwishyura byarengeje igihe',
    'investor.servicing.state.repaid': 'Byishyuwe byose',
    'investor.servicing.state.defaulted': 'Byananiranye kwishyurwa',
    'investor.servicing.dpd': {
        one: "Umunsi {count} w'ubukererwe",
        other: "Iminsi {count} y'ubukererwe",
    },
    'investor.servicing.restriction.ARREARS':
        'Hari ibirarane kuva ku wa {date}',
    'investor.servicing.restriction.DEFAULT':
        'Byananiranye kwishyurwa kuva ku wa {date}',
    'investor.servicing.restriction.DISPUTED': 'Bijuririrwa kuva ku wa {date}',
    'investor.servicing.restriction.RESTRICTION_ACTIVE':
        'Bikumiriwe kuva ku wa {date}',
    'investor.servicing.restriction.NOTE_INELIGIBLE':
        "Inyandiko y'umwenda itemewe kuva ku wa {date}",
    'investor.servicing.received.principal': 'Igishoro cyakiriwe',
    'investor.servicing.received.return': 'Inyungu yakiriwe',
    'investor.servicing.received.late_fees': "Amande z'ubukererwe zakiriwe",
    'investor.servicing.received.fees': 'Amafaranga ya Rozine',
    'investor.servicing.received.net': "Ayakiriwe nyuma y'amafaranga",
    'investor.servicing.outstanding_principal': 'Igishoro gisigaye',
    'investor.servicing.remaining_projected': 'Ibiteganyijwe bisigaye',
    'investor.servicing.projection': 'Biteganyijwe, ntibyemejwe',
    'investor.servicing.next_payment': 'Ubwishyu bukurikiraho',
    'investor.servicing.next_payment_value': '{amount} · {date}',
    'investor.servicing.basis': 'Ishingiro',
    'investor.servicing.basis_for': 'Ishingiro rya {figure}',
    'investor.servicing.instalments': 'Ibice byo kwishyura',
    'investor.servicing.instalment':
        'Igice {index} · kigomba kwishyurwa ku wa {date}',
    'investor.servicing.instalment_status.upcoming': 'Kizaza',
    'investor.servicing.instalment_status.due': 'Kigomba kwishyurwa',
    'investor.servicing.instalment_status.overdue': 'Cyarengeje igihe',
    'investor.servicing.instalment_status.processing':
        'Kiri gutunganywa · ntikirakugeraho',
    'investor.servicing.instalment_status.partially_paid': 'Cyishyuwe igice',
    'investor.servicing.instalment_status.paid': 'Cyishyuwe',
    'investor.servicing.entitled':
        'Umugabane wawe: igishoro {principal} · inyungu {return}',
    'investor.servicing.paid':
        'Wishyuwe: igishoro {principal} · inyungu {return}',
    'investor.servicing.payout_net': "Ubwishyu {amount} nyuma y'amafaranga",
    'investor.servicing.late_fees.title':
        "Amande z'ubukererwe kuri iri shoramari",
    'investor.servicing.late_fees.line': 'Igice {index} · {step} · {rate}%',
    'investor.servicing.late_fees.step.due_date': 'Itariki yo kwishyura',
    'investor.servicing.late_fees.step.day_7': 'Umunsi wa 7',
    'investor.servicing.late_fees.step.day_30': 'Umunsi wa 30',
    'investor.servicing.late_fees.status.projected': 'Biteganyijwe',
    'investor.servicing.late_fees.status.assessed': 'Yaciwe · ntiyakusanyijwe',
    'investor.servicing.late_fees.status.partially_collected':
        'Yakusanyijwe igice',
    'investor.servicing.late_fees.status.collected': 'Yakusanyijwe',
    'investor.servicing.late_fees.status.waived': 'Yakuweho',
    'investor.servicing.late_fees.applies': 'Itangira ku wa {date}',
    'investor.servicing.late_fees.assessed': 'Umugabane wawe',
    'investor.servicing.late_fees.collected': 'Byakusanyijwe',
    'investor.servicing.late_fees.outstanding': 'Bitarakusanywa',
    'investor.servicing.late_fees.terms': 'Amabwiriza',
    'investor.servicing.late_fees.collection_only':
        'Yishyurwa gusa iyo yakusanyijwe',
    'investor.servicing.late_fees.not_guaranteed': 'Ntiyishingiwe na Rozine',
    'investor.servicing.late_fees.payout': 'Reba ubwishyu',
    'investor.servicing.late_fees.total.assessed': 'Umugabane wawe wose',
    'investor.servicing.late_fees.total.collected': 'Byakusanyijwe',
    'investor.servicing.late_fees.total.outstanding': 'Bitarakusanywa',
    'investor.servicing.late_fees.disclosure':
        "Amande z'ubukererwe uzishyurwa gusa iyo n'igihe ikigo kizishyuye. Rozine ntiyazishingira. Itangazo {version}.",
    'investor.servicing.payouts.title': 'Ubwishyu wahawe',
    'investor.servicing.payouts.empty': 'Nta bwishyu burahabwa.',
    'investor.servicing.payouts.row':
        'Igice {index} · cyashyizwe kuri konti ku wa {date}',
    'investor.servicing.payouts.gross': 'Mbumbe',
    'investor.servicing.payouts.fee': '{name} ({rate}%)',
    'investor.servicing.payouts.fee_code.INVESTOR_REPAYMENT_FEE':
        'Amafaranga yo kwishyura',
    'investor.servicing.payouts.fee_code.PLUS_EARNINGS_FEE':
        'Amafaranga ku nyungu',
    'investor.servicing.payouts.net': 'Ayageze ku gikapu cyawe',
    'investor.servicing.payouts.receipt': 'Inyemezabwishyu {reference}',
    'investor.servicing.exit.title': 'Uburyo bwo gusohoka',
    'investor.servicing.exit.unavailable':
        'Kugurisha iri shoramari ntibishoboka.',
    'investor.servicing.exit.cause.FEATURE_DISABLED':
        'Kugurisha ntibiratangira',
    'investor.servicing.exit.cause.MARKET_HALTED': 'Isoko ryahagaritswe',
    'investor.servicing.exit.cause.NOTE_HALTED':
        "Iyi nyandiko y'umwenda yahagaritswe",
    'investor.servicing.exit.cause.ARREARS': 'Ikigo gifite ibirarane',
    'investor.servicing.exit.cause.DEFAULT':
        "Inyandiko y'umwenda yananiranye kwishyurwa",
    'investor.servicing.exit.cause.DISPUTED':
        "Inyandiko y'umwenda irajuririrwa",
    'investor.servicing.exit.cause.RESTRICTION_ACTIVE': 'Hari ikumira',
    'investor.servicing.exit.cause.REPORT_STALE': 'Raporo iheruka ishaje',
    'investor.servicing.exit.cause.NO_AVAILABLE_UNITS':
        'Nta bice bihari byo kugurisha',
    'investor.servicing.exit.cause.NOTE_INELIGIBLE':
        "Inyandiko y'umwenda ntiyemewe",
    'investor.servicing.exit.record_date': "Itariki y'ibarura ikurikira {date}",
    'investor.earnings.title': 'Inyungu',
    'investor.earnings.invested': 'Byashowe',
    'investor.earnings.outstanding_principal': 'Igishoro gisigaye',
    'investor.earnings.realised': 'Byabonetse · byageze ku gikapu cyawe',
    'investor.earnings.principal_back': 'Igishoro cyagarutse',
    'investor.earnings.return': 'Inyungu',
    'investor.earnings.late_fees': "Amande z'ubukererwe",
    'investor.earnings.fees': 'Amafaranga ya Rozine',
    'investor.earnings.net_return': "Inyungu nyuma y'amafaranga",
    'investor.earnings.this_month': "Uku kwezi, nyuma y'amafaranga",
    'investor.earnings.avg_monthly':
        "Impuzandengo y'ukwezi, nyuma y'amafaranga",
    'investor.earnings.projected': 'Biteganyijwe',
    'investor.earnings.remaining_return': 'Inyungu iteganyijwe isigaye',
    'investor.earnings.next_3m': 'Amezi 3 ari imbere',
    'investor.earnings.next_payout': 'Ubwishyu bukurikiraho {amount} · {date}',
    'admin.nav.repayments': 'Ibyishyuwe',
    'admin.section.repayments.title': 'Ibyishyuwe',
    'admin.section.repayments.subtitle':
        "Ubwishyu bwakiriwe ku nyandiko z'umwenda, buhujwe hakurikijwe urugero rwemewe na politiki kandi bugabanywa na sisitemu nkuru. Ibidasanzwe bikomeza guhagarikwa.",
    'admin.section.repayments.search':
        "Shakisha ikigo cyangwa inyandiko y'umwenda",
    'admin.repayments.title': 'Ibyishyuwe',
    'admin.repayments.table': 'Ibyishyuwe',
    'admin.repayments.older': 'Ibyishyuwe bya kera',
    'admin.repayments.empty_title': 'Nta byishyuwe biraboneka',
    'admin.repayments.empty_body':
        "Ubwishyu ku nyandiko z'umwenda bugaragara hano iyo ikigo cyishyuye.",
    'admin.repayments.count.due_today': {
        one: '{count} bigomba uyu munsi',
        other: '{count} bigomba uyu munsi',
    },
    'admin.repayments.count.overdue': {
        one: '{count} byarengeje igihe',
        other: '{count} byarengeje igihe',
    },
    'admin.repayments.count.exceptions': {
        one: 'Ikidasanzwe {count}',
        other: 'Ibidasanzwe {count}',
    },
    'admin.repayments.col.reference': "Indango y'ubwishyu",
    'admin.repayments.col.source': 'Inkomoko',
    'admin.repayments.dpd': "Iminsi y'ubukererwe",
    'admin.repayments.received_at': 'Byakiriwe',
    'admin.repayments.state.received': 'Byakiriwe · biri kugabanywa',
    'admin.repayments.state.allocated': 'Byagabanyijwe · byahujwe',
    'admin.repayments.state.exception': 'Ikidasanzwe · byahagaritswe',
    'admin.repayments.source.wallet': "Igikapu cy'ikigo",
    'admin.repayments.source.inbound_receipt': 'Ubwishyu bwinjiye',
    'admin.repayments.drawer_label': 'Ubwishyu {reference}',
    'admin.repayments.amount': 'Amafaranga',
    'admin.repayments.dpd_at_receipt': "Iminsi y'ubukererwe igihe cyakirwa",
    'admin.repayments.source.title': 'Inkomoko',
    'admin.repayments.source.kind': 'Biturutse',
    'admin.repayments.source.wallet_entry': 'Icyanditswe mu gikapu',
    'admin.repayments.source.wallet_note':
        "Ni igikorwa cy'imbere mu gitabo cy'ibaruramari: nta mutanga serivisi ubirimo kandi nta ntambwe y'abakozi ikenewe.",
    'admin.repayments.source.receipt': 'Ubwishyu bwinjiye',
    'admin.repayments.provider.state': 'Umutanga serivisi',
    'admin.repayments.provider.requery_note':
        'Kongera kubaza umutanga serivisi bireba icyo gikorwa kimwe. Ntibyongera gukusanya amafaranga. Isuzuma riteganyijwe na ryo rirabaza.',
    'admin.repayments.reconciliation.title': 'Ihuza',
    'admin.repayments.reconciliation.unreconciled': 'Ntibirahuzwa',
    'admin.repayments.reconciliation.matched': 'Birahura · byahujwe',
    'admin.repayments.reconciliation.exception':
        'Ikidasanzwe · byahagaritswe, ntibyahujwe',
    'admin.repayments.reconciliation.expected': 'Byari byitezwe',
    'admin.repayments.reconciliation.observed': 'Byabonetse',
    'admin.repayments.reconciliation.difference': 'Ikinyuranyo',
    'admin.repayments.reconciliation.tolerance': 'Urugero rwemewe',
    'admin.repayments.reconciliation.checked_at': 'Byagenzuwe ku wa',
    'admin.repayments.reconciliation.policy': 'Politiki',
    'admin.repayments.reconciliation.blocked':
        "Ubu bwishyu bwahagaritswe: ihuza ryabonye ikidasanzwe. Nta cyanditswe cyangwa ngo kigaragazwe nk'icyahujwe, kandi kugikemura ntibirashoboka.",
    'admin.repayments.servicing.title':
        "Imiterere yo kwishyura inyandiko y'umwenda",
    'admin.repayments.servicing.before': "Mbere y'ubu bwishyu",
    'admin.repayments.servicing.after': 'Nyuma yo kugabanya',
    'admin.repayments.servicing.not_posted': 'Ntibirandikwa.',
    'admin.repayments.servicing.state': 'Imiterere',
    'admin.repayments.servicing.status.current': 'Ku gihe',
    'admin.repayments.servicing.status.due_today': 'Bigomba uyu munsi',
    'admin.repayments.servicing.status.overdue': 'Byarengeje igihe',
    'admin.repayments.servicing.status.repaid': 'Byishyuwe',
    'admin.repayments.servicing.status.defaulted': 'Byananiranye',
    'admin.repayments.component.principal': 'Igishoro',
    'admin.repayments.component.return': 'Inyungu',
    'admin.repayments.component.late_fees': "Amande z'ubukererwe",
    'admin.repayments.component.total': 'Ibisigaye',
    'admin.repayments.allocation.title': 'Igabanya',
    'admin.repayments.allocation.pending':
        'Ntibiragabanywa: ubwishyu bwanditswe ariko igabanya ntirandikwa.',
    'admin.repayments.allocation.balanced': 'Biringaniye',
    'admin.repayments.allocation.unbalanced': 'Ntibiringaniye',
    'admin.repayments.allocation.receipt': 'Ubwishyu {amount}',
    'admin.repayments.allocation.paid': 'Ibyo ubwishyu bwishyuye',
    'admin.repayments.allocation.distributed': 'Aho bwagiye',
    'admin.repayments.allocation.col.kind': 'Umurongo',
    'admin.repayments.allocation.col.account': 'Konti',
    'admin.repayments.allocation.col.amount': 'Amafaranga',
    'admin.repayments.allocation.kind.principal': 'Igishoro',
    'admin.repayments.allocation.kind.return': 'Inyungu',
    'admin.repayments.allocation.kind.late_fee': "Amande y'ubukererwe",
    'admin.repayments.allocation.kind.investor_gross': 'Abashoramari, mbumbe',
    'admin.repayments.allocation.kind.investor_fee':
        "Amafaranga y'abashoramari",
    'admin.repayments.allocation.kind.investor_net':
        "Abashoramari, nyuma y'amafaranga",
    'admin.repayments.allocation.kind.investor_late_fee':
        'Abashoramari, amande',
    'admin.repayments.allocation.kind.psp_fee': 'Amafaranga ya PSP',
    'admin.repayments.allocation.kind.unapplied': 'Bitakoreshejwe',
    'admin.repayments.allocation.instalment': '· igice {index}',
    'admin.repayments.allocation.holders': {
        one: '· ishoramari {count}',
        other: '· amashoramari {count}',
    },
    'admin.repayments.allocation.entitlements': {
        one: "Byagabanyijwe ishoramari {count} hakurikijwe igisigara kinini, itariki y'ibarura {date}.",
        other: "Byagabanyijwe amashoramari {count} hakurikijwe igisigara kinini, itariki y'ibarura {date}.",
    },
    'admin.repayments.allocation.posted_at': 'Byanditswe ku wa {at}',
    'admin.repayments.allocation.ledger': 'Fungura ibyanditswe',
    'admin.repayments.receipts': 'Inyemezabwishyu',
    'admin.repayments.business': 'Fungura ikigo',
    'admin.repayments.trail': "Amateka y'ubwishyu",
    'admin.repayments.requery_body':
        'Ibi bibaza umutanga serivisi ku bwishyu bumwe bwinjiye. Ntibyongera gukusanya amafaranga.',
    'admin.nav.book': 'Inyandiko zikora',
    'admin.nav.exceptions': 'Ibidasanzwe',
    'admin.section.book.title': 'Inyandiko zikora',
    'admin.section.book.subtitle':
        "Buri nyandiko y'umwenda ikora n’uko ihagaze, nk’uko sisitemu nkuru ibyandika. Gusoma gusa.",
    'admin.section.book.search':
        "Shakisha ukoresheje ubucuruzi cyangwa inyandiko y'umwenda…",
    'admin.section.exceptions.title': "Ikigo cy'ingaruka",
    'admin.section.exceptions.subtitle':
        'Ibirarane, ibyahagaritswe n’ibinyuranyo, buri kimwe gifite igihe kimaze n’ugikurikirana kugeza gikemutse. Gusoma gusa.',
    'admin.section.exceptions.search':
        'Shakisha ukoresheje ubucuruzi cyangwa indango…',
    'admin.book.title': "Inyandiko z'umwenda zikora",
    'admin.book.caption':
        "Uko kwishyura guhagaze n’iminsi y’ubukererwe nk’uko sisitemu nkuru ibyandika. Nta kintu hano gihindura inyandiko y'umwenda.",
    'admin.book.table': "Inyandiko z'umwenda zikora",
    'admin.book.filter': 'Tandukanya ukurikije uko kwishyura guhagaze',
    'admin.book.stats.live_notes': "Inyandiko z'umwenda zikora",
    'admin.book.stats.principal_outstanding': 'Igishoro gisigaye',
    'admin.book.stats.due_today': 'Bigomba uyu munsi',
    'admin.book.stats.overdue': 'Byarengeje igihe',
    'admin.book.chip.all': 'Byose',
    'admin.book.col.note_id': "Nimero y’inyandiko y'umwenda",
    'admin.book.col.note': "Ubucuruzi · inyandiko y'umwenda",
    'admin.book.col.principal': 'Igishoro gisigaye',
    'admin.book.col.next_due': 'Igihe gikurikira',
    'admin.book.col.dpd': 'Iminsi y’ubukererwe',
    'admin.book.col.health': 'Uko ihagaze',
    'admin.book.nothing_due': 'Nta cyateganyijwe',
    'admin.book.open_named': 'Fungura {note}',
    'admin.book.more': "Izindi nyandiko z'umwenda",
    'admin.book.empty_title': "Nta nyandiko y'umwenda ikora",
    'admin.book.empty_body':
        "Inyandiko y'umwenda igaragara hano iyo amafaranga yayo amaze gutangwa no kwishyura bigatangira.",
    'admin.book.filtered_title':
        "Nta nyandiko y'umwenda ihuye n’iri tandukanya",
    'admin.book.filtered_body': 'Hitamo Byose urebe inyandiko zose.',
    'admin.exceptions.title': 'Ibidasanzwe bifunguye',
    'admin.exceptions.caption':
        'Buri kibazo kiguma hano, n’igihe kimaze, kugeza gikemutse. Shyiraho ugishinzwe, cyohereze hejuru ufite impamvu, kandi ugikemure wanditse uko cyakemutse.',
    'admin.exceptions.table': 'Ibidasanzwe bifunguye',
    'admin.exceptions.owner_filter': 'Shungura ukurikije nyirabyo',
    'admin.exceptions.owner.all': 'Bose',
    'admin.exceptions.owner.mine': 'Ibyanjye',
    'admin.exceptions.owner.unassigned': 'Bitagira nyirabyo',
    'admin.exceptions.filter': 'Tandukanya ukurikije ubwoko',
    'admin.exceptions.count.open': {
        one: '{count} gifunguye',
        other: '{count} bifunguye',
    },
    'admin.exceptions.count.unassigned': {
        one: '{count} nta ugikurikirana',
        other: '{count} nta ubikurikirana',
    },
    'admin.exceptions.chip.all': 'Byose',
    'admin.exceptions.kind.arrears': 'Ibirarane',
    'admin.exceptions.kind.halt': 'Byahagaritswe',
    'admin.exceptions.kind.variance': 'Ikinyuranyo',
    'admin.exceptions.kind.audit': 'Igenzura ryihuse ryatinze',
    'admin.exceptions.kind.complaint': 'Ikirego',
    'admin.exceptions.kind.cart_release': "Irekurwa ry'agakapu",
    'admin.exceptions.kind.disbursement': 'Amafaranga atarishyurwa',
    'admin.exceptions.kind.screening': "Izina rihuye n'urutonde",
    'admin.exceptions.handle': 'Kurikirana',
    'admin.exceptions.handle_named': 'Kurikirana {reference}',
    'admin.exceptions.due': 'Kigomba gukemurwa {time}',
    'admin.exceptions.overdue_since': 'Cyararenze kuva {time}',
    'admin.exceptions.funded_on': 'Byakusanyijwe {time}',
    'admin.exceptions.escalated': 'Cyoherejwe hejuru na {name}',
    'admin.exceptions.assign.label': 'Ugishinzwe',
    'admin.exceptions.assign.choose': 'Hitamo ugishinzwe',
    'admin.exceptions.assign.send': 'Shyiraho',
    'admin.exceptions.escalate.open': 'Ohereza hejuru',
    'admin.exceptions.escalate.title': 'Ohereza hejuru {reference}',
    'admin.exceptions.escalate.body':
        'Vuga impamvu gikeneye abayobozi bo hejuru. Impamvu yandikwa n’izina ryawe kandi ikagaragara ku murongo.',
    'admin.exceptions.escalate.cta': 'Ohereza hejuru',
    'admin.exceptions.escalate.placeholder': 'Impamvu cyoherejwe hejuru',
    'admin.exceptions.resolve.open': 'Gikemure',
    'admin.exceptions.resolve.title': 'Gikemure {reference}',
    'admin.exceptions.resolve.body':
        'Andika ibyabonetse n’ibyakozwe. Uko cyakemutse byandikwa n’izina ryawe, kandi ikibazo kigafungwa burundu.',
    'admin.exceptions.resolve.cta': 'Gikemure ugifunge',
    'admin.exceptions.resolve.placeholder': 'Ibyabonetse n’ibyakozwe',
    'admin.exceptions.resolve.elsewhere.complaint':
        'Ikirego gikemurirwa ku rupapuro rw’Ibirego.',
    'admin.exceptions.resolve.elsewhere.cart_release':
        'Irekurwa ry’igitebo rikemurwa no kongera kurigerageza.',
    'admin.exceptions.clear.open': 'Kuraho nk’ihuriro ritari ryo',
    'admin.exceptions.clear.title': 'Kuraho {reference} nk’ihuriro ritari ryo',
    'admin.exceptions.clear.body':
        'Andika impamvu uyu muntu atari uri ku rutonde, nk’itariki y’amavuko cyangwa ubwenegihugu bitandukanye. Impamvu yandikwa n’izina ryawe, ihuriro rigafungwa burundu kandi umuntu ashobora kwemezwa.',
    'admin.exceptions.clear.cta': 'Kuraho ihuriro',
    'admin.exceptions.clear.placeholder': 'Impamvu atari umuntu uri ku rutonde',
    'admin.exceptions.confirm.open': 'Emeza ihuriro',
    'admin.exceptions.confirm.title': 'Emeza {reference} nk’ihuriro nyaryo',
    'admin.exceptions.confirm.body':
        'Andika impamvu uyu muntu ari uri ku rutonde. Impamvu yandikwa n’izina ryawe, konti igafatirwa kandi kwemeza umwirondoro bigakomeza guhagarikwa.',
    'admin.exceptions.confirm.cta': 'Emeza kandi ufatire',
    'admin.exceptions.confirm.placeholder': 'Impamvu ari umuntu uri ku rutonde',
    'admin.exceptions.retry': 'Ongera urekure',
    'admin.exceptions.retry_named': 'Ongera urekure {reference}',
    'admin.exceptions.retrying': 'Birarekurwa…',
    'admin.exceptions.col.reference': 'Indango',
    'admin.exceptions.col.kind': 'Ubwoko',
    'admin.exceptions.col.subject': 'Ikidasanzwe',
    'admin.exceptions.col.amount': 'Amafaranga',
    'admin.exceptions.col.owner': 'Igihe · ugikurikirana',
    'admin.exceptions.col.open': 'Dosiye',
    'admin.exceptions.age': {
        one: 'Kimaze umunsi {count}',
        other: 'Kimaze iminsi {count}',
    },
    'admin.exceptions.dpd': 'Iminsi {count} y’ubukererwe',
    'admin.exceptions.open_named': 'Fungura {reference}',
    'admin.exceptions.more': 'Ibidasanzwe bya kera',
    'admin.exceptions.empty_title': 'Nta kidasanzwe gifunguye',
    'admin.exceptions.empty_body':
        'Ibirarane, ibyahagaritswe n’ibinyuranyo bigaragara hano iyo sisitemu nkuru ifunguye kimwe.',
    'admin.exceptions.filtered_title': 'Nta kidasanzwe cy’ubu bwoko',
    'admin.exceptions.filtered_body':
        'Hitamo Byose urebe ibidasanzwe byose bifunguye.',
    'admin.notes.tabs': 'Inyandiko z’imyenda ukurikije aho zigeze',
    'admin.notes.sort_label': "Tondeka inyandiko z'umwenda",
    'admin.notes.sort.newest': 'Tondeka: izigezweho',
    'admin.notes.sort.raised': 'Tondeka: imari yakusanyijwe',
    'admin.notes.sort.yield': 'Tondeka: inyungu',
    'admin.notes.sort.funded': 'Tondeka: % yatewe inkunga',
    'admin.notes.sort.investors': 'Tondeka: abashoramari',
    'admin.notes.sort.term': 'Tondeka: igihe',
    'admin.notes.state.live': 'Irakusanya',
    'admin.notes.state.funded': 'Yuzuye',
    'admin.notes.state.repaying': 'Irishyurwa',
    'admin.notes.state.failed': 'Ntiyagezweho',
    'admin.notes.state.matured': 'Yarangiye',
    'admin.notes.more': "Izindi nyandiko z'umwenda",
    'admin.notes.open_named': 'Fungura {business}',
    'admin.notes.drawer_label': "Abafite inyandiko z'umwenda za {business}",
    'admin.notes.holders': 'Abazifite ubu',
    'admin.notes.holders_none': 'Nta kintu cyatanzwe kugeza ubu.',
    'admin.notes.register_download':
        "Kuramo urutonde rw'abafite inyandiko (CSV)",
    'admin.notes.register_hint':
        "Buri wese uyifite ubu n'impinduka zose: itangwa, gusubizwa amafaranga, kugurisha no kwishyurwa, n'amatariki n'amafaranga mu RWF.",
    'admin.notes.holder_issued': 'Byatanzwe',
    'admin.notes.holder_bought': 'Byaguzwe ku isoko',
    'admin.notes.holder_units': {
        one: '{count} × amafaranga make',
        other: '{count} × amafaranga make',
    },
    'admin.primary.title': 'Ubukusanyamari buri gukorwa',
    'admin.primary.caption':
        'Ubukusanyamari bwose butaruzura, ubushya mbere. Ubukusanyamari buzura cyangwa bukananirwa ku gihe cyabwo, bityo nta kugenzura kuri hano.',
    'admin.primary.col.raise': 'Ubukusanyamari',
    'admin.primary.col.funded': 'Ayabonetse',
    'admin.primary.col.progress': 'Aho bigeze',
    'admin.primary.col.closes': 'Birangira',
    'admin.primary.yield': 'Inyungu {rate}%',
    'admin.primary.term': {
        one: 'Ukwezi {count}',
        other: 'Amezi {count}',
    },
    'admin.primary.funded': '{pct}%',
    'admin.primary.raised_of': '{raised} kuri {target}',
    'admin.payments.title': 'Ubwishyu buri mu nzira',
    'admin.payments.caption':
        'Kubikuza amafaranga yabo afashwe mu gihe utanga serivisi yemeza ubwishyu. Buri kimwe cyishyurwa, cyangwa kigasubira mu gikapu, hakurikijwe igisubizo cyemejwe.',
    'admin.payments.kpi.count': {
        one: 'Igikorwa {count} · iminsi 14 ishize',
        other: 'Ibikorwa {count} · iminsi 14 ishize',
    },
    'admin.payments.kpi.disbursed_count': {
        one: 'Ubwishyu {count} ku bigo · iminsi 14 ishize',
        other: 'Ubwishyu {count} ku bigo · iminsi 14 ishize',
    },
    'admin.payments.kpi.in_flight': 'Ubwishyu buri mu nzira',
    'admin.payments.kpi.in_flight.sub': 'Bitegereje utanga serivisi',
    'admin.payments.col.reference': 'Indango',
    'admin.payments.col.who': 'Ukoresha',
    'admin.payments.col.type': 'Ubwoko',
    'admin.payments.col.amount': 'Amafaranga',
    'admin.payments.col.account': 'Kuri konti',
    'admin.payments.col.state': 'Uko bihagaze',
    'admin.payments.owner.investor': 'Kubikuza k’umushoramari',
    'admin.payments.owner.business': 'Kubikuza k’ikigo',
    'admin.payments.state.pending': 'Bitegereje utanga serivisi',
    'admin.payments.state.unknown': 'Ntibiremezwa, birongera kubazwa',
    'admin.payments.unnamed': 'Konti itagira izina',
    'admin.payments.empty_title': 'Nta bwishyu buri mu nzira',
    'admin.payments.empty_body':
        'Kubikuza kose kwarishyuwe cyangwa kwasubijwe.',
    'admin.payments.more': 'Erekana ubwishyu bwose',
    'admin.primary.investors': {
        one: 'Umushoramari {count}',
        other: 'Abashoramari {count}',
    },
    'admin.primary.days_left': {
        one: 'Hasigaye umunsi {count}',
        other: 'Hasigaye iminsi {count}',
    },
    'admin.primary.closes_today': 'Birarangira',
    'admin.primary.lifecycle.fully_reserved': 'Byose byafashwe',
    'admin.primary.lifecycle.inventory_unavailable': 'Ntibiboneka',
    'admin.primary.lifecycle.sold_out_pending_settlement': 'Byashize',
    'admin.primary.lifecycle.closing_pending_settlement': 'Birarangira',
    'admin.primary.trend.last_14': 'Iminsi 14 ishize',
    'admin.primary.more': 'Ubundi bukusanyamari buri gukorwa',
    'admin.adoption.title': 'Uko gushora mu buryo bwikora kwakiriwe',
    'admin.adoption.caption':
        'Uko abashoramari bashyiraho gushora mu buryo bwikora, bisomwa ako kanya. Imibare rusange gusa: itsinda rifite abashoramari batageze kuri {count} rirahishwa.',
    'admin.adoption.groups': "Itsinda ry'abashoramari",
    'admin.adoption.group.all': 'Bose',
    'admin.adoption.group.retail': 'Abantu ku giti cyabo',
    'admin.adoption.group.institution': 'Ibigo',
    'admin.adoption.hidden':
        'Iri tsinda rifite abashoramari batageze kuri {count}, imibare yaryo irahishwa.',
    'admin.adoption.settings_hidden':
        'Abashoramari babikoresha ntibageze kuri {count}, igenamiterere ryabo rirahishwa.',
    'admin.adoption.status_title':
        'Abashoramari {count} · {enabled} barabikoresha',
    'admin.adoption.status.on': 'Birakora',
    'admin.adoption.status.switched_off': 'Byahagaritswe',
    'admin.adoption.status.opted_out': 'Ntibyigeze bifungurwa',
    'admin.adoption.styles_title': 'Uburyo bwo gushora',
    'admin.adoption.style.steady': 'Bitekanye',
    'admin.adoption.style.balanced': 'Biringaniye',
    'admin.adoption.style.ambitious': 'Bifite intego ndende',
    'admin.adoption.budgets_title': "Ingengo y'imari ya buri kwezi",
    'admin.adoption.budget.under_50k': 'Munsi ya RWF 50,000',
    'admin.adoption.budget.50k_200k': 'RWF 50,000 kugeza 200,000',
    'admin.adoption.budget.200k_1m': 'RWF 200,000 kugeza 1M',
    'admin.adoption.budget.1m_30m': 'RWF 1M kugeza 30M',
    'admin.adoption.budget.30m_up': 'RWF 30M no hejuru',
    'admin.adoption.excluded_title': 'Inzego zakuweho',
    'admin.adoption.none': 'Nta na kimwe kugeza ubu.',
    'admin.adoption.reinvest':
        '"Ongera ushore amafaranga asigaye" birakora kuri {pct}% muri bo.',
    'admin.adoption.reached':
        "{pct}% by'abashoramari babikoresha bageze ku ngengo y'imari yabo ya buri kwezi muri {month}.",
    'admin.adoption.reached_hidden':
        "Abashoramari babikoreshaga muri {month} ni bake cyane ku buryo hatagaragazwa abageze ku ngengo y'imari yabo.",
    'admin.adoption.weekly': 'Igice kibikoresha, buri cyumweru',
    'admin.adoption.to_date': '{month} (kugeza ubu)',
    'admin.adoption.dash':
        '— icyo gihe abashoramari bari munsi ya {count}, bityo birahishwe.',
    'admin.adoption.trend_hidden':
        'Abashoramari baracyari munsi ya {count}, nta cyerekezo cyo kwerekana kiraboneka.',
    'admin.adoption.trend_empty': 'Nta muntu urarifungura.',
    'admin.adoption.monthly': 'Igice kibikoresha, buri kwezi',
    'admin.primary.empty_title': 'Nta bukusanyamari buri gukorwa',
    'admin.primary.empty_body':
        'Ubukusanyamari bugaragara hano iyo itangazwa ryabwo rimaze guhabwa amanota no gufungurwa.',
    'admin.nav.reconciliation': 'Guhuza konti',
    'admin.nav.coverage': 'Aho abafatanyabikorwa bakorera',
    'admin.nav.users': 'Abakoresha',
    'admin.section.users.title': 'Abakoresha',
    'admin.section.users.subtitle':
        'Konti zose za Rozine, n’inshingano zazo na KYC',
    'admin.section.users.search': 'Shakisha ukoresheje izina cyangwa imeri…',
    'admin.users.stats.total_users': 'Abakoresha bose',
    'admin.users.stats.new_this_week': 'Biyandikishije iki cyumweru',
    'admin.users.stats.kyc_verified': 'KYC yemejwe',
    'admin.users.stats.awaiting_kyc': 'KYC itegereje gusuzumwa',
    'admin.users.filter': 'Shungura abakoresha ukurikije inshingano',
    'admin.users.tabs': 'Imiterere ya konti',
    'admin.users.tab.active': 'Konti zikora',
    'admin.users.tab.deleted': 'Konti zasibwe',
    'admin.users.col.closed': 'Yafunzwe',
    'admin.users.closed_on': 'Yafunzwe ku wa {date}',
    'admin.users.closed_reason': 'Impamvu yatanzwe: {reason}',
    'admin.users.closed_no_reason': 'Nta mpamvu yatanzwe.',
    'admin.users.empty_deleted': 'Nta konti zasibwe zihuye n’ibi byatoranyijwe',
    'admin.users.action.account.close': 'Yafunze konti ye',
    'admin.users.action.account.two_factor_reset':
        'Abakozi basubijeho kwinjira mu ntambwe ebyiri',
    'admin.users.action.account.email_change':
        'Abakozi bahinduye imeyili yo kwinjira',
    'admin.users.recover.title': 'Garura konti',
    'admin.users.recover.explain':
        'Ku muntu utagishobora kwinjira muri konti ye. Buri mpinduka imusohora ahantu hose, imwoherereza imeyili, kandi yandikwa n’izina ryawe n’impamvu.',
    'admin.users.recover.reset_open': 'Subizaho kwinjira mu ntambwe ebyiri',
    'admin.users.recover.reset_title': 'Subizaho kwinjira mu ntambwe ebyiri',
    'admin.users.recover.reset_body':
        '{name} azasohorwa ahantu hose kandi asabwe kongera gushyiraho kwinjira mu ntambwe ebyiri. Banza wemeze uwo ari we.',
    'admin.users.recover.reset_cta': 'Subizaho',
    'admin.users.recover.email_open': 'Hindura imeyili yo kwinjira',
    'admin.users.recover.email_title': 'Hindura imeyili yo kwinjira',
    'admin.users.recover.email_explain':
        'Ubu konti yinjira ikoresheje {email}. Andika aderesi umuntu ashobora kubona ubu.',
    'admin.users.recover.email_label': 'Imeyili nshya',
    'admin.users.recover.email_body':
        '{name} azajya yinjira akoresheje {email} kandi agomba kuyemeza akoresheje kode. Aderesi zombi zoherezwa imeyili. Banza wemeze uwo ari we.',
    'admin.users.recover.email_cta': 'Hindura imeyili',
    'admin.users.recover.placeholder':
        'Wemeje ute uwo ari we? Urugero: wahamagaye nimero yanditse ugereranya indangamuntu ye.',
    'admin.users.recover.cancel': 'Hagarika',
    'admin.users.recover.continue': 'Komeza',
    'admin.users.chip.all': 'Bose',
    'admin.users.chip.investor': 'Abashoramari',
    'admin.users.chip.business': 'Ubucuruzi',
    'admin.users.chip.auditor': 'Abagenzuzi',
    'admin.users.chip.staff': 'Abakozi',
    'admin.users.chip.no_role': 'Nta nshingano',
    'admin.users.chip.institution': 'Ibigo',
    'admin.nav.institutions': 'Ibigo',
    'admin.section.institutions.title': 'Ibigo',
    'admin.section.institutions.subtitle':
        'Ibigega by’izabukuru, VC n’ibindi bigo bishora binyuze kuri Rozine',
    'admin.section.institutions.search':
        'Shakisha ukoresheje izina, kode ya RDB cyangwa imeyili…',
    'admin.institutions.stats.approved_only': 'Ibigo byemejwe',
    'admin.institutions.stats.institutions': 'Ibigo',
    'admin.institutions.stats.awaiting_review': 'Bitegereje gusuzumwa',
    'admin.institutions.stats.committed_monthly': 'Byiyemejwe buri kwezi',
    'admin.institutions.stats.invested': 'Byashowe',
    'admin.institutions.filter': 'Shungura ibigo ukurikije uko bihagaze',
    'admin.institutions.chip.all': 'Byose',
    'admin.institutions.chip.approved': 'Byemejwe',
    'admin.institutions.chip.submitted': 'Birasuzumwa',
    'admin.institutions.chip.changes_requested': 'Byasubijwe',
    'admin.institutions.chip.draft': 'Umushinga',
    'admin.institutions.chip.rejected': 'Byanzwe',
    'admin.institutions.status.approved': 'Cyemejwe',
    'admin.institutions.status.submitted': 'Kirasuzumwa',
    'admin.institutions.status.changes_requested': 'Cyasubijwe',
    'admin.institutions.status.draft': 'Umushinga',
    'admin.institutions.status.rejected': 'Cyanzwe',
    'admin.institutions.showing': 'Hagaragara {shown} kuri {total} by’ibigo',
    'admin.institutions.count': {
        one: 'Ikigo {count}',
        other: 'Ibigo {count}',
    },
    'admin.institutions.table': 'Ibigo',
    'admin.institutions.empty': 'Nta kigo gihuye n’ibi byashunguwe',
    'admin.institutions.col.institution': 'Ikigo',
    'admin.institutions.col.representative': 'Uhagarariye',
    'admin.institutions.col.status': 'Uko gihagaze',
    'admin.institutions.col.commitment': 'Icyo cyiyemeje buri kwezi',
    'admin.institutions.col.invested': 'Byashowe',
    'admin.institutions.col.wallet': 'Ikofi',
    'admin.institutions.name_pending': 'Izina ntiriratangwa',
    'admin.institutions.rdb': 'RDB {code}',
    'admin.institutions.drawer_label': '{name}, ikigo',
    'admin.institutions.review': 'Suzuma ubusabe',
    'admin.institutions.open_application': 'Fungura ubusabe',
    'admin.institutions.open_user': 'Konti y’ukoresha →',
    'admin.institutions.open_investor': 'Ishusho yose y’ushora imari →',
    'admin.institutions.overview': 'Incamake',
    'admin.institutions.fact.commitment': 'Icyo cyiyemeje buri kwezi',
    'admin.institutions.fact.invested': 'Byashowe',
    'admin.institutions.fact.wallet': 'Ikofi',
    'admin.institutions.fact.committed': 'Byiyemejwe, bitarasohoka',
    'admin.institutions.fact.holdings': "Inyandiko z'umwenda afite",
    'admin.institutions.fact.cap': 'Igipimo ntarengwa kuri buri gukusanya',
    'admin.institutions.fact.submitted': 'Cyoherejwe',
    'admin.institutions.fact.approved': 'Cyemejwe',
    'admin.institutions.cap_value': '{percent}% by’igikusanywa',
    'admin.institutions.not_yet': 'Ntibiraba',
    'admin.institutions.approved_by': '{date} na {name}',
    'admin.institutions.auto_deploy': 'Auto-Deploy',
    'admin.institutions.auto_deploy_on': 'Auto-Deploy irakora',
    'admin.institutions.auto_deploy_paused': 'Auto-Deploy yahagaritswe',
    'admin.institutions.auto_deploy_off': 'Auto-Deploy ntiriteguwa',
    'admin.institutions.auto_deploy_body':
        "Ikigo cyiyemeje {amount} buri kwezi muri KYB. Auto-Deploy ishora amafaranga y'ikofi nkuru hakurikijwe amategeko ya Rozine, amwe kuri bose.",
    'admin.institutions.auto_deploy_settings':
        'Ingengo {budget} buri kwezi · {style} · {reinvest} · Byakuweho: {excluded}',
    'admin.institutions.auto_deploy_reinvest_on': 'yongera gushora ubwishyu',
    'admin.institutions.auto_deploy_reinvest_off': 'igumana ubwishyu mu ikofi',
    'admin.institutions.raises': 'Umugabane kuri buri gukusanya',
    'admin.institutions.raises_empty':
        'Nta kwiyemeza cyangwa imigabane mu gukusanya kurahari.',
    'admin.institutions.share_of_cap':
        '{share}% by’igikusanywa · ntarengwa {cap}%',
    'admin.institutions.raise_amounts': '{amount} kuri {total}',
    'admin.institutions.investments': 'Ishoramari',
    'admin.institutions.holdings_empty': 'Nta migabane yasohotse irahari.',
    'admin.institutions.holding': {
        one: '{amount} · {count} × amafaranga make',
        other: '{amount} · {count} × amafaranga make',
    },
    'admin.institutions.company': 'Ikigo na konti',
    'admin.institutions.company_empty': 'Usaba ntaratanga amakuru y’ikigo.',
    'admin.institutions.fact.tin': 'TIN',
    'admin.institutions.fact.sector': 'Urwego',
    'admin.institutions.fact.incorporated': 'Cyandikishijwe',
    'admin.institutions.fact.address': 'Aderesi yanditswe',
    'admin.institutions.fact.phone': 'Telefone',
    'admin.institutions.fact.bank': 'Konti ya banki',
    'admin.institutions.people': 'Abayobozi na ba nyiri ikigo',
    'admin.institutions.director': 'Umuyobozi',
    'admin.institutions.owner': 'Nyirukuri · {percent}%',
    'admin.institutions.pep': 'Ufite aho ahuriye na politiki',
    'admin.institutions.people_empty': 'Nta bantu barashyirwamo.',
    'admin.institutions.representative': 'Uhagarariye',
    'admin.institutions.fact.name': 'Izina',
    'admin.institutions.fact.email': 'Imeyili',
    'admin.institutions.fact.title': 'Umwanya',
    'admin.institutions.fact.kyc': 'KYC bwite',
    'admin.institutions.fact.two_factor': 'Kwinjira mu ntambwe ebyiri',
    'admin.institutions.kyc.approved': 'Byemejwe',
    'admin.institutions.kyc.submitted': 'Birasuzumwa',
    'admin.institutions.kyc.rejected': 'Byasubijwe',
    'admin.institutions.kyc.draft': 'Biracyakorwa',
    'admin.institutions.kyc.none': 'Ntibiratangira',
    'admin.institutions.documents': 'Inyandiko',
    'admin.institutions.documents_empty': 'Nta nyandiko irashyirwaho.',
    'admin.institutions.history': 'Amateka',
    'admin.institutions.saves': {
        one: '· inshuro {count} yabitswe',
        other: '· inshuro {count} zabitswe',
    },
    'admin.institutions.then_saves': {
        one: '· hanyuma usaba abika inshuro {count}',
        other: '· hanyuma usaba abika inshuro {count}',
    },
    'admin.institutions.history_empty': 'Nta mateka arahari.',
    'admin.users.select.kyc': 'Shungura ukurikije KYC',
    'admin.users.select.sort': 'Tondeka abakoresha',
    'admin.users.kyc_filter.any': 'KYC: Zose',
    'admin.users.kyc_filter.verified': 'KYC: Yemejwe',
    'admin.users.kyc_filter.in_review': 'KYC: Irasuzumwa',
    'admin.users.kyc_filter.in_progress': 'KYC: Irakomeje',
    'admin.users.kyc_filter.rejected': 'KYC: Yasubijwe',
    'admin.users.kyc_filter.not_started': 'KYC: Ntiratangira',
    'admin.users.sort.newest': 'Tondeka: Abashya mbere',
    'admin.users.sort.oldest': 'Tondeka: Aba kera mbere',
    'admin.users.sort.name': 'Tondeka: Izina (A–Z)',
    'admin.users.showing': 'Herekanywe {shown} kuri {total}',
    'admin.users.count': 'Abakoresha {count}',
    'admin.users.table': 'Abakoresha',
    'admin.users.empty': 'Nta mukoresha uhuye n’ibi byashunguwe',
    'admin.users.col.user': 'Umukoresha',
    'admin.users.col.roles': 'Inshingano',
    'admin.users.col.kyc': 'KYC',
    'admin.users.col.signed_up': 'Yiyandikishije',
    'admin.users.col.last_seen': 'Aheruka',
    'admin.users.role.investor': 'Umushoramari',
    'admin.users.role.business': 'Ubucuruzi',
    'admin.users.role.auditor': 'Umugenzuzi',
    'admin.users.role.staff': 'Umukozi',
    'admin.users.role_with_status': '{role} · {status}',
    'admin.users.membership.pending': 'Bitegerejwe',
    'admin.users.membership.active': 'Birakora',
    'admin.users.membership.suspended': 'Byahagaritswe',
    'admin.users.membership.revoked': 'Byakuweho',
    'admin.users.staff_roles': 'Umukozi: {roles}',
    'admin.users.institution_applying': 'Ikigo (gisaba)',
    'admin.users.invests_for': 'Ashorera {name}',
    'admin.users.requested': '{role} yasabwe',
    'admin.users.no_role': 'Nta nshingano arabona',
    'admin.users.kyc.verified': 'Yemejwe',
    'admin.users.kyc.in_review': 'Irasuzumwa',
    'admin.users.kyc.in_progress': 'Irakomeje',
    'admin.users.kyc.rejected': 'Yasubijwe',
    'admin.users.kyc.not_started': 'Ntiratangira',
    'admin.users.badge.restricted': 'Yabujijwe',
    'admin.users.email_unverified': 'Imeri ntiremezwa',
    'admin.users.email_verified_on': 'Yemejwe {date}',
    'admin.users.never': 'Nta na rimwe',
    'admin.users.drawer_label': '{name}, konti y’umukoresha',
    'admin.users.roles_title': 'Inshingano',
    'admin.users.since': 'Kuva {date}',
    'admin.users.staff_disabled': 'Iyi konti y’umukozi irahagaritswe.',
    'admin.users.account_title': 'Konti',
    'admin.users.fact.kyc': 'KYC',
    'admin.users.fact.signed_up': 'Yiyandikishije',
    'admin.users.fact.last_seen': 'Aheruka',
    'admin.users.fact.email': 'Imeri',
    'admin.users.fact.two_factor': 'Kwinjira mu ntambwe ebyiri',
    'admin.users.fact.passkeys': 'Passkeys',
    'admin.users.fact.kyc_submitted': 'KYC yoherejwe',
    'admin.users.fact.user_id': 'ID y’umukoresha',
    'admin.users.on': 'Birakora',
    'admin.users.off': 'Ntibikora',
    'admin.users.requests_title': 'Uburenganzira yasabye',
    'admin.users.open_title': 'Fungura muri',
    'admin.users.open.investor': 'Urutonde rw’abashoramari →',
    'admin.users.open.business': 'Urutonde rw’ubucuruzi →',
    'admin.users.open.auditor': 'Urusobe rw’abagenzuzi →',
    'admin.users.open.staff': 'Abakozi n’inshingano →',
    'admin.users.open.access_requests': 'Ubusabe bw’uburenganzira →',
    'admin.users.history_title': 'Amateka y’umwirondoro',
    'admin.users.actor_system': 'Sisitemu',
    'admin.users.action.investor.self_grant':
        'Yafashe inshingano y’umushoramari',
    'admin.users.action.membership.mandate_grant': 'Yahawe inshingano',
    'admin.users.action.membership.change': 'Imiterere y’inshingano yahinduwe',
    'admin.users.action.role.select': 'Yahinduye porogaramu',
    'admin.users.action.staff.configure': 'Uburenganzira bw’umukozi bwahinduwe',
    'admin.users.action.staff.superadmin.request':
        'Uburenganzira bwa super-admin bwasabwe',
    'admin.users.action.staff.person.record': 'Umwirondoro w’umukozi wanditswe',
    'admin.users.action.operator.configure':
        'Uburenganzira bw’umukoresha bwashyizweho',
    'admin.users.action.organization.resolve': 'Ikigo cyemejwe',
    'admin.users.action.signed_up': 'Yiyandikishije',
    'admin.nav.access_requests': 'Ubusabe bw’uburenganzira',
    'admin.section.access_requests.title': 'Ubusabe bw’uburenganzira',
    'admin.section.access_requests.subtitle':
        'Uburenganzira bwa Sosiyete n’Umugenzuzi bwasabwe bivuye ku rupapuro rw’amaporogaramu',
    'admin.section.access_requests.search': 'Shakisha…',
    'admin.access_requests.title': 'Ubusabe bw’uburenganzira',
    'admin.access_requests.caption':
        'Abantu basabye uburenganzira bwa Sosiyete cyangwa Umugenzuzi, abashya mbere. Tanga uruhare ukoresheje kwandika sosiyete cyangwa mu Rusobe rw’Abagenzuzi.',
    'admin.access_requests.table': 'Ubusabe bw’uburenganzira',
    'admin.access_requests.empty_title':
        'Nta busabe bw’uburenganzira butarakemurwa',
    'admin.access_requests.empty_body':
        'Ubusabe bwoherejwe bivuye ku rupapuro rw’amaporogaramu buzagaragara hano kugeza umuntu ahawe uruhare cyangwa abakozi baguhakanye.',
    'admin.access_requests.col.person': 'Umuntu',
    'admin.access_requests.col.role': 'Uburenganzira',
    'admin.access_requests.col.details': 'Ibisobanuro',
    'admin.access_requests.col.sent': 'Byoherejwe',
    'admin.access_requests.col.action': 'Tanga cyangwa hakana',
    'admin.access_requests.col.outcome': 'Ubunyamuryango',
    'admin.access_requests.handled_title': 'Byakemuwe',
    'admin.access_requests.handled_caption':
        'Ubusabe bw’abantu ubu bafite ubunyamuryango bw’urwo ruhare, n’uko buhagaze, n’ubusabe abakozi banze, n’impamvu.',
    'admin.access_requests.handled_table': 'Ubusabe bw’uburenganzira bwakemuwe',
    'admin.access_requests.outcome.pending': 'Birategereje',
    'admin.access_requests.outcome.active': 'Burakora',
    'admin.access_requests.outcome.suspended': 'Bwahagaritswe by’agateganyo',
    'admin.access_requests.outcome.revoked': 'Bwakuweho',
    'admin.access_requests.outcome.declined': 'Bwanzwe',
    'admin.access_requests.declined_at': 'Bwanzwe {time} CAT',
    'admin.access_requests.declined_reason': 'Impamvu: {reason} ({name})',
    'admin.access_requests.decline.start': 'Hakana',
    'admin.access_requests.decline.title': 'Hakana ubusabe bwa {name}',
    'admin.access_requests.decline.body':
        'Mubwire impamvu. Iyi mpamvu ayibona muri porogaramu no kuri imeri, kandi ashobora gukosora amakuru ye agasaba bundi bushya avuye ku rupapuro rwe rw’ibanze.',
    'admin.access_requests.decline.confirm': 'Hakana ubusabe',
    'admin.access_requests.decline.placeholder':
        'Urugero: kode ya RDB ntihuye n’isosiyete yanditswe.',
    'admin.access_requests.reference.business': 'Kode ya RDB {reference}',
    'admin.access_requests.reference.auditor':
        'Uruhushya rwa ICPAR {reference}',
    'admin.access_requests.grant.business': 'Andika ubu bucuruzi →',
    'admin.access_requests.grant.auditor': "Tanga uburenganzira bw'Umugenzuzi",
    'admin.access_requests.identity.verified': 'Umwirondoro wemejwe',
    'admin.access_requests.identity.unverified': 'Umwirondoro ntiwemejwe',
    'admin.access_requests.time': '{time} CAT',
    'admin.access_requests.handled_at':
        'Uruhare ruheruka guhindurwa {time} CAT',
    'admin.access_requests.handled_empty_title': 'Nta busabe burakorwaho',
    'admin.access_requests.handled_empty_body':
        'Iyo umuntu amaze guhabwa uruhare yasabye, cyangwa abakozi banze ubusabe, buza hano n’uko ubunyamuryango bwe buhagaze cyangwa impamvu.',
    'admin.nav.reports': 'Raporo',
    'admin.section.reconciliation.title': 'Guhuza konti',
    'admin.section.reconciliation.subtitle':
        'Igitabo cy’imari, raporo ya konti n’ikinyuranyo cya buri konti biri iruhande rumwe, n’icyuho cyose kugeza gisobanuwe. Gusoma gusa.',
    'admin.section.reconciliation.search':
        'Shakisha ukoresheje konti cyangwa indango…',
    'admin.section.coverage.title': 'Aho abafatanyabikorwa bakorera',
    'admin.section.coverage.subtitle':
        'Abafatanyabikorwa b’igenzura n’igenzura rifunguye muri buri karere, n’uko akarere gafite ugakorera. Gusoma gusa.',
    'admin.section.coverage.search':
        'Shakisha ukoresheje akarere cyangwa intara…',
    'admin.section.reports.title': "Raporo z'igenzura",
    'admin.section.reports.subtitle':
        "Raporo z'imikorere y'ubucuruzi zitangarizwa abashoramari",
    'admin.section.reports.search': 'Shakisha…',
    'admin.reconciliation.day_close.label': 'Gufunga umunsi',
    'admin.reconciliation.day_close.title': 'Gufunga umunsi · {date}',
    'admin.reconciliation.day_close.state.reconciled': 'Byahujwe',
    'admin.reconciliation.day_close.state.open_break': 'Icyuho gifunguye',
    'admin.reconciliation.day_close.state.not_reconciled': 'Ntibirahuzwa',
    'admin.reconciliation.day_close.body.reconciled':
        'Konti zose zahujwe; umunsi wafunzwe {time}.',
    'admin.reconciliation.day_close.body.open_break':
        'Umunsi ntushobora gufungwa hari icyuho kidasobanuwe. Buri cyuho kiguma hepfo, gifite igihe kimaze, kugeza gisobanuwe.',
    'admin.reconciliation.day_close.body.not_reconciled':
        'Sisitemu nkuru ntirahuza uyu munsi, bityo ntushobora gufungwa.',
    'admin.reconciliation.accounts.title': 'Amafaranga ari kuri konti',
    'admin.reconciliation.accounts.caption':
        'Igitabo cy’imari, raporo ya konti n’ikinyuranyo cya buri konti, nk’uko sisitemu nkuru ibigaragaza.',
    'admin.reconciliation.accounts.table': 'Amafaranga ari kuri konti',
    'admin.reconciliation.accounts.empty_title': 'Nta konti yatanzwe',
    'admin.reconciliation.accounts.empty_body':
        'Konti igaragara hano iyo sisitemu nkuru imaze kuyihuza.',
    'admin.reconciliation.col.account': 'Konti',
    'admin.reconciliation.col.ledger': 'Igitabo cy’imari',
    'admin.reconciliation.col.statement': 'Raporo ya konti',
    'admin.reconciliation.col.difference': 'Ikinyuranyo',
    'admin.reconciliation.col.feed': 'Iyakirwa rya raporo',
    'admin.reconciliation.col.reference': 'Indango',
    'admin.reconciliation.col.break': 'Icyuho',
    'admin.reconciliation.col.gap': 'Ingano',
    'admin.reconciliation.col.owner': 'Igihe · ugikurikirana',
    'admin.reconciliation.col.record': 'Dosiye',
    'admin.reconciliation.as_of': 'Kugeza {time}',
    'admin.reconciliation.no_statement': 'Nta raporo',
    'admin.reconciliation.feed.available': 'Iraboneka',
    'admin.reconciliation.feed.unavailable': 'Ntiboneka',
    'admin.reconciliation.feed.since': 'Kuva {time}',
    'admin.reconciliation.breaks.title': 'Ibyuho bifunguye',
    'admin.reconciliation.breaks.caption':
        "Buri cyuho kiguma hano, gifite igihe kimaze, kugeza gisobanuwe. Gikurikirane hano cyangwa mu Kigo cy'ingaruka, ahanditse Ikinyuranyo: gena ugikurikirana, ukizamure cyangwa ugikemure wanditse uko cyakemutse.",
    'admin.reconciliation.breaks.table': 'Ibyuho bifunguye',
    'admin.reconciliation.breaks.empty_title': 'Nta cyuho gifunguye',
    'admin.reconciliation.breaks.empty_body':
        'Icyuho kigaragara hano iyo raporo ya konti n’igitabo cy’imari bidahuye.',
    'admin.reconciliation.open_named': 'Fungura {reference}',
    'admin.reports.title': 'Raporo',
    'admin.reports.caption':
        'Buri raporo ku gihe cyayo, n’uko imibare yayo irangiye. Nta kintu hano gihindura umubare.',
    'admin.reports.table': 'Raporo',
    'admin.reports.col.pack': 'Raporo',
    'admin.reports.col.period': 'Igihe',
    'admin.reports.col.status': 'Uko ihagaze',
    'admin.reports.col.as_of': 'Kugeza',
    'admin.reports.col.download': 'Gukuramo',
    'admin.reports.kind.regulator': 'Ugenzura',
    'admin.reports.kind.board': 'Inama y’ubuyobozi',
    'admin.reports.kind.export': 'Icyoherezwa',
    'admin.reports.status.complete': 'Irarangiye',
    'admin.reports.status.incomplete': 'Igihe ntikirafungwa',
    'admin.reports.status.moving': 'Imibare iracyahinduka',
    'admin.reports.period': '{start} – {end}',
    'admin.reports.snapshot': 'Ifoto y’igihe',
    'admin.reports.pending': 'Bitegerejwe:',
    'admin.reports.not_ready': 'Igihe nikimara gufungwa',
    'admin.reports.unavailable': 'Ntibishoboka kumanura ubu',
    'admin.reports.download': 'Kuramo',
    'admin.reports.download_snapshot': 'Kuramo ifoto y’igihe',
    'admin.reports.download_named': 'Kuramo {label}',
    'admin.reports.empty_title': 'Nta raporo iraboneka',
    'admin.reports.empty_body':
        'Raporo igaragara hano iyo igihe cyayo gitangiye.',
    'admin.coverage.title': 'Uturere',
    'admin.coverage.caption':
        'Akarere gafite ugakorera iyo nibura umufatanyabikorwa w’igenzura umwe ukemera ashobora gufata igenzura ubu: uruhushya rugezweho, yemera akazi, yemeye amasezerano y’akazi, afite igenzura riri munsi ya 3 rikorwa kandi atarageza ku mubare w’icyumweru.',
    'admin.coverage.table': 'Aho abafatanyabikorwa bakorera mu turere',
    'admin.coverage.stats.districts': 'Uturere',
    'admin.coverage.stats.uncovered': 'Tudafite ugakorera',
    'admin.coverage.stats.audits_open': 'Igenzura rifunguye',
    'admin.coverage.col.district': 'Akarere',
    'admin.coverage.col.partners': 'Abafatanyabikorwa biteguye',
    'admin.coverage.col.audits': 'Igenzura rifunguye',
    'admin.coverage.col.capacity': 'Uko gakorerwa',
    'admin.coverage.col.open': 'Abafatanyabikorwa',
    'admin.coverage.capacity.covered': 'Gafite ugakorera',
    'admin.coverage.capacity.uncovered': 'Nta ugakorera',
    'admin.coverage.open': 'Reba',
    'admin.coverage.open_named': 'Abafatanyabikorwa b’igenzura muri {district}',
    'admin.coverage.accepting': 'Kemewe na {count}',
    'admin.coverage.detail.title':
        'Abafatanyabikorwa b’igenzura bemera {district}',
    'admin.coverage.detail.caption':
        'Abanditse aka karere bose, n’uko bashobora guhabwa igenzura ubu.',
    'admin.coverage.detail.close': 'Funga',
    'admin.coverage.detail.empty':
        'Nta mufatanyabikorwa w’igenzura uranditse aka karere.',
    'admin.coverage.detail.unnamed': 'Umufatanyabikorwa utagira izina',
    'admin.coverage.detail.open': 'Fungura',
    'admin.coverage.detail.open_named': 'Fungura {name}',
    'admin.coverage.status.ready': 'Ashobora gufata igenzura ubu',
    'admin.coverage.status.paused': 'Ntiyemera akazi',
    'admin.coverage.status.terms': 'Ntiyemeye amasezerano y’akazi',
    'admin.coverage.status.full': 'Afite igenzura 3 rikorwa',
    'admin.coverage.status.weekly': 'Yageze ku mubare w’icyumweru',
    'admin.coverage.status.standing':
        'Uruhushya cyangwa uko ahagaze ntibigezweho',
    'admin.servicing.title': "Inyandiko z'umwenda ziri kwishyurwa",
    'admin.nav.tasks': 'Imirimo',
    'admin.section.tasks.title': 'Imirimo',
    'admin.section.tasks.subtitle':
        'Ibyo usabwa, ibisabwa buri nshingano na buri muntu. Umurimo uvaho iyo urangijwe ku rupapuro rwawo.',
    'admin.section.tasks.search': 'Shakisha imirimo cyangwa abantu…',
    'admin.tasks.scope': 'Imirimo ya nde',
    'admin.tasks.scope.me': 'Ibyo nsabwa',
    'admin.tasks.scope.all': 'Bose',
    'admin.tasks.by_role': 'Ukurikije inshingano',
    'admin.tasks.by_person': 'Ukurikije umuntu',
    'admin.tasks.visible':
        'Uru rupapuro rwerekana kandi rukabara gusa ibice inshingano zawe zemerewe gufungura.',
    'admin.tasks.table': 'Imirimo',
    'admin.tasks.col.task': 'Umurimo',
    'admin.tasks.col.needed': 'Usabwa',
    'admin.tasks.col.when': 'Igihe',
    'admin.tasks.col.open': 'Igikorwa',
    'admin.tasks.policy': '{name}: {from} → {to}',
    'admin.tasks.more': 'Ibindi {count} biri kuri uru rutonde',
    'admin.tasks.assigned': 'Byahawe {name}',
    'admin.tasks.any_of': 'Umwe muri aba: {roles}',
    'admin.tasks.nobody': 'Nta muntu urabasha kubikora',
    'admin.tasks.nobody_hint': 'Undi muntu akeneye iyi nshingano: {roles}',
    'admin.tasks.overdue': 'Byarengeje igihe kuva {time}',
    'admin.tasks.due': 'Bitarenze {time}',
    'admin.tasks.since': 'Bitegereje kuva {time}',
    'admin.tasks.open': 'Fungura',
    'admin.tasks.open_named': 'Fungura: {task}',
    'admin.tasks.show_more': 'Erekana imirimo yose',
    'admin.tasks.empty_me_title': 'Nta kintu kigutegereje',
    'admin.tasks.empty_me_body':
        'Imirimo mishya igaragara hano igihe hari ikintu gikeneye inshingano zawe.',
    'admin.tasks.empty_title': 'Nta kintu gitegereje hano',
    'admin.tasks.empty_body': 'Nta murimo ufunguye kuri aya mahitamo ubu.',
    'admin.tasks.see_all': 'Reba imirimo ya bose',
    'admin.tasks.kind.policy_change': 'Fata icyemezo ku mpinduka ya politiki',
    'admin.tasks.kind.staff_access': 'Emeza uburenganzira bw’umukozi',
    'admin.tasks.kind.application': 'Suzuma ubusabe bwo gukusanya amafaranga',
    'admin.tasks.kind.identity': 'Genzura umwirondoro w’umuntu (KYC)',
    'admin.tasks.kind.business_application': 'Suzuma ikigo (KYB)',
    'admin.tasks.kind.institution_application':
        'Suzuma urwego rw’ishoramari (KYB)',
    'admin.tasks.kind.auditor_application': 'Suzuma ubusabe bw’umugenzuzi',
    'admin.tasks.kind.auditor_licence': 'Genzura uruhushya rw’umugenzuzi',
    'admin.tasks.kind.complaint_acknowledge': 'Emeza ko wakiriye ikirego',
    'admin.tasks.kind.complaint_resolve': 'Kemura ikirego',
    'admin.tasks.kind.personal_data_export':
        'Subiza usaba kopi y’amakuru bwite',
    'admin.tasks.kind.personal_data_erasure':
        'Subiza usaba gusiba amakuru bwite',
    'admin.tasks.kind.audit_partner': 'Shakira igenzura umufatanyabikorwa',
    'admin.tasks.kind.audit_overdue': 'Kurikirana igenzura ryatinze',
    'admin.tasks.kind.audit_dispute':
        'Fata icyemezo kuri raporo y’igenzura itavugwaho rumwe',
    'admin.tasks.kind.exception_variance':
        'Kemura ikinyuranyo mu ihuza ry’imibare',
    'admin.tasks.kind.exception_halt': 'Suzuma konti yahagaritswe',
    'admin.tasks.kind.exception_cart_release': 'Rekura agakapu kahagamye',
    'admin.tasks.kind.exception_disbursement':
        'Kemura ikibazo cy’amafaranga yakusanyijwe atarishyurwa',
    'admin.tasks.kind.exception_screening':
        'Emeza cyangwa ukureho izina rihuye n’urutonde',
    'admin.tasks.kind.legal_consent':
        'Tangaza amategeko n’itangazo ry’ibanga byavuguruwe',
    'admin.tasks.kind.legal_auditor_terms':
        'Tangaza amasezerano y’abagenzuzi yavuguruwe',
    'admin.nav.audits': 'Ibikorwa by’igenzura',
    'admin.section.audits.title': 'Ibikorwa by’igenzura',
    'admin.section.audits.subtitle':
        'Igenzura ryose rikiri mu nzira, kuva ryoherejwe kugeza risinywe. Rifungure ukore kuri paji y’ikigo.',
    'admin.section.audits.search': 'Shakisha…',
    'admin.audits.caption':
        'Igenzura ryatinze n’iryo nta mufatanyabikorwa ushobora gufata riza mbere muri Bikeneye igikorwa. Icyemezo cyose gifatirwa kuri paji y’ikigo.',
    'admin.audits.reports_link': 'Ikurikirana ry’amaraporo',
    'admin.audits.stats.needs_action': 'Bikeneye igikorwa',
    'admin.audits.stats.flash': 'Igenzura rya Flash rifunguye',
    'admin.audits.stats.dispatching': 'Bitegereje umufatanyabikorwa',
    'admin.audits.stats.cosign': 'Byashyizweho kashe, bitarasohoka',
    'admin.audits.filter': 'Icyiciro cy’igenzura',
    'admin.audits.tab.needs_action': 'Bikeneye igikorwa',
    'admin.audits.tab.flash': 'Flash amasaha 24',
    'admin.audits.tab.dispatching': 'Kohereza',
    'admin.audits.tab.fieldwork': 'Ku kibuga',
    'admin.audits.tab.cosign': 'Gusinya',
    'admin.audits.tab.sealed': 'Byasohotse',
    'admin.audits.tab.all': 'Byose',
    'admin.audits.table': 'Igenzura',
    'admin.audits.col.business': 'Ikigo',
    'admin.audits.col.stage': 'Icyiciro',
    'admin.audits.col.partner': 'Umufatanyabikorwa w’igenzura',
    'admin.audits.col.clock': 'Igihe',
    'admin.audits.col.action': 'Igikorwa',
    'admin.audits.stage.waiting': 'Bitegereje koherezwa',
    'admin.audits.stage.offered': 'Byatanzwe',
    'admin.audits.stage.verified': 'Raporo za banki zemejwe',
    'admin.audits.stage.needs_partner':
        'Nta mufatanyabikorwa ushobora kubifata',
    'admin.audits.accept_by': 'Kwemera mbere ya {date}',
    'admin.audits.late': 'Byatinze',
    'admin.audits.left': 'Akazi gasigaje {time}',
    'admin.audits.overdue_by': 'Akazi karengejeho {time}',
    'admin.audits.statement_review': 'Isuzuma rya raporo z’imari',
    'admin.audits.open': 'Fungura',
    'admin.audits.open_named': 'Fungura {business}',
    'admin.audits.empty_title': 'Nta kintu kirimo',
    'admin.audits.empty_body': 'Nta genzura riri kuri iki cyiciro ubu.',
    'admin.nav.arrears': 'Ibirarane',
    'admin.section.arrears.title': 'Ibirarane n’ibyananiranye',
    'admin.section.arrears.subtitle':
        "Inyandiko z'umwenda zatinze n’intambwe yo kwishyuza igezweho, PAR30 ugereranyije n’urugero rwa 1.5%, na PD.",
    'admin.section.arrears.search':
        "Shakisha ikigo cyangwa inyandiko y'umwenda",
    'admin.servicing.arrears.title': "Inyandiko z'umwenda zatinze",
    'admin.servicing.arrears.table': "Inyandiko z'umwenda zatinze",
    'admin.servicing.arrears.caption':
        "Izatinze cyane mbere. Gutinda bitangira ku munsi wo kwishyura, kuzamura ikibazo ku munsi wa 7, integuza y’amategeko ku munsi wa 30, kunanirwa ku munsi wa 31 keretse byakemuwe. Nta kintu hano gica amande, kizamura ikibazo cyangwa gitangaza ko inyandiko y'umwenda yananiranye.",
    'admin.servicing.arrears.empty_title': "Nta nyandiko y'umwenda yatinze",
    'admin.servicing.arrears.empty_body':
        "Inyandiko y'umwenda igaragara hano guhera ku munsi wa mbere igice cyayo kitishyuwe ku gihe.",
    'admin.servicing.arrears.stats.late': "Inyandiko z'umwenda zatinze",
    'admin.servicing.arrears.stats.pd': 'PD: ntiripimwa',
    'admin.servicing.arrears.stats.partial': 'Nibura {count}',
    'admin.servicing.arrears.stats.unread': {
        one: "Inyandiko y'umwenda {count} ntisomeka, uyu ni umubare utuzuye",
        other: "Inyandiko z'umwenda {count} ntizisomeka, uyu ni umubare utuzuye",
    },
    'admin.servicing.table': "Inyandiko z'umwenda ziri kwishyurwa",
    'admin.servicing.caption':
        'Izikererewe cyane ni zo zibanza. Imibare ivuye mu ikurikirana ry’ubwishyu; nta kintu hano cyishyuza, gica amande cyangwa kizamura ikibazo.',
    'admin.servicing.caption_incomplete':
        "Zimwe mu nyandiko z'umwenda ntizasomwe, bityo imibare yazo yose ntiboneka aho kwerekana zeru.",
    'admin.servicing.mode.simulation': 'Bigeragezwa kuri staging',
    'admin.servicing.mode.unavailable': 'Ikurikirana ntirihujwe',
    'admin.servicing.unavailable': 'Ntibiboneka',
    'admin.servicing.untitled': "Inyandiko y'umwenda {id}",
    'admin.servicing.reason.outside_simulation_coverage':
        'Ntiri mu igeragezwa rya staging',
    'admin.servicing.reason.servicing_unavailable': 'Ikurikirana ntiryasomwe',
    'admin.servicing.state.current': 'Iri ku gihe',
    'admin.servicing.state.due_today': 'Igomba kwishyurwa uyu munsi',
    'admin.servicing.state.overdue': 'Yarakererewe',
    'admin.servicing.state.repaid': 'Yishyuwe',
    'admin.servicing.state.unavailable': 'Ntibiboneka',
    'admin.servicing.stage.late': 'Yakererewe',
    'admin.servicing.stage.escalation': 'Igomba kuzamurwa',
    'admin.servicing.stage.legal_demand': 'Igomba kwandikirwa mu mategeko',
    'admin.servicing.stage.default': 'Yananiwe kwishyura',
    'admin.servicing.paid_of': '{made} kuri {total} byishyuwe',
    'admin.servicing.open': 'Ubucuruzi',
    'admin.servicing.open_named': 'Fungura ubucuruzi bwa {title}',
    'admin.servicing.col.note': "Inyandiko y'umwenda",
    'admin.servicing.col.state': 'Imiterere',
    'admin.servicing.col.dpd': 'Iminsi y’ubukererwe',
    'admin.servicing.col.next': 'Igice gikurikira',
    'admin.servicing.col.outstanding': 'Igishoro gisigaye',
    'admin.servicing.col.payments': 'Ubwishyu',
    'admin.servicing.col.stage': 'Icyiciro cya politiki',
    'admin.servicing.col.open': 'Fungura',
    'admin.servicing.stats.notes': "Inyandiko z'umwenda zatanzwe",
    'admin.servicing.stats.par30': 'PAR30',
    'admin.servicing.stats.outstanding': 'Igishoro gisigaye',
    'admin.servicing.stats.at_risk': 'Byakererewe iminsi irenga 30',
    'admin.servicing.par30.threshold':
        'Iburira kuri {threshold}% · intego munsi ya {target}%',
    'admin.servicing.par30.none_owed': 'Nta deni',
    'admin.servicing.par30.exceeded':
        'PAR30 yageze ku iburira ry’imbere rya {threshold}%. Buri mukoresha wa konsole yohererezwa imeyili rimwe ku munsi kugeza igabanutse. Intego ya sandbox ni munsi ya {target}%.',
    'admin.servicing.empty_title': "Nta nyandiko y'umwenda iri kwishyurwa",
    'admin.servicing.empty_body':
        "Inyandiko z'umwenda zigaragara hano iyo amafaranga yakusanyijwe atanzwe kandi ubwishyu bugatangira.",
    'admin.servicing.footnote':
        'PD ntirabarwa. Amande y’ubukererwe, ibikorwa byo kwishyuza n’ukwishyuza kwikora ntibirashoboka.',
    'admin.servicing.stats.readable': {
        one: '{count} isomeka',
        other: '{count} zisomeka',
    },
    'admin.coverage.empty_title': 'Nta karere katanzwe',
    'admin.coverage.empty_body':
        'Uturere tugaragara hano iyo sisitemu nkuru itangiye gukurikirana aho abafatanyabikorwa b’igenzura bakorera.',
    'admin.nav.complaints': 'Ibirego',
    'admin.section.complaints.title': 'Ibirego',
    'admin.section.complaints.subtitle':
        'Buri kirego n’inimero yacyo, igihe cy’amasaha 4 cyo kwemeza ko cyakiriwe n’icy’amasaha 48 cyo kugikemura, n’ibiganiro byacyo.',
    'admin.section.complaints.search':
        'Shakisha ukoresheje nimero cyangwa umukiriya…',
    'admin.kyc.complaints_link': 'Ibirego',
    'admin.health.status.critical': 'Bikomeye',
    'admin.health.status.watch': 'Gukurikiranwa',
    'admin.health.status.healthy': 'Ni byiza',
    'admin.health.status.untracked': 'Ntibikurikiranwa',
    'admin.health.overall.critical': 'Hakenewe ubutabazi',
    'admin.health.overall.watch': 'Birakora ariko hari ibyo kwitondera',
    'admin.health.overall.healthy': 'Sisitemu zose ni nzima',
    'admin.health.overall.critical.sub':
        '{critical} bikomeye, {watch} byo gukurikiranwa',
    'admin.health.overall.watch.sub': {
        one: 'Ikimenyetso {count} gikeneye kurebwa',
        other: 'Ibimenyetso {count} bikeneye kurebwa',
    },
    'admin.health.overall.healthy.sub':
        'Buri kimenyetso gikurikiranwa kiri mu rugero',
    'admin.health.not_tracked': 'Ntibirakurikiranwa',
    'admin.health.ledger.label': 'Ubuziranenge bw’igitabo cy’imari',
    'admin.health.ledger.value.healthy': 'Biringaniye',
    'admin.health.ledger.value.critical': 'Ntibiringaniye',
    'admin.health.ledger.value.watch': {
        one: 'Ikinyuranyo {count} gifunguye',
        other: 'Ibinyuranyo {count} bifunguye',
    },
    'admin.health.ledger.detail': {
        one: 'Konti {count} y’utanga serivisi yahujwe',
        other: 'Konti {count} z’utanga serivisi zahujwe',
    },
    'admin.health.ledger.rec.healthy':
        'Ihererekanya ryose rirahuye. Nta gukosora intoki bikenewe.',
    'admin.health.ledger.rec.watch':
        'Hari igisubizo cy’utanga serivisi igitabo kitabashije gukurikira. Kirebe muri Guhuza konti.',
    'admin.health.ledger.rec.critical':
        'Konti y’ihererekanya ntigihura n’utanga serivisi. Yirebe muri Guhuza konti.',
    'admin.health.ledger.action': 'Fungura Guhuza konti',
    'admin.health.capital.label': 'Imari iri mu nzira',
    'admin.health.capital.detail': {
        one: 'Ukusanya {count} kuri gukorwa cyangwa gutegereje kwishyurwa',
        other: 'Ukusanya {count} kuri gukorwa cyangwa gutegereje kwishyurwa',
    },
    'admin.health.capital.rec':
        'Amafaranga arimo aragenda. Komeza umurongo wo kwishyura ube usukuye.',
    'admin.health.queue.label': 'Umurongo w’isuzuma',
    'admin.health.queue.detail': 'ubusabe butegereje gusuzumwa',
    'admin.health.queue.rec.watch':
        'Ubusabe buri kwiyongera. Shyiraho umusesenguzi.',
    'admin.health.queue.rec.healthy': 'Umurongo nta busabe burimo.',
    'admin.health.queue.rec.within':
        'Biri mu rugero. Nta busabe burimo kwirundanya.',
    'admin.health.queue.action': 'Fungura umurongo',
    'admin.health.events.label': 'Ibikorwa byanditswe',
    'admin.health.events.value': '{count}/isaha',
    'admin.health.events.detail': {
        one: 'Igikorwa {count} cyanditswe muri rusange',
        other: 'Ibikorwa {count} byanditswe muri rusange',
    },
    'admin.health.events.rec.healthy':
        'Ibikorwa birimo kwandikwa no gukwirakwizwa.',
    'admin.health.events.rec.watch': 'Nta gikorwa cyanditswe mu isaha ishize.',
    'admin.health.default_rate.label': 'Igipimo cyo kunanirwa kwishyura',
    'admin.health.default_rate.detail': 'Bizatangira kwishyura nibitangira',
    'admin.health.arrears.label': 'Igipimo cy’ibirarane',
    'admin.health.arrears.detail': 'Bizatangira kwishyura nibitangira',
    'admin.health.outstanding.label': 'Ibisigaye kwishyurwa',
    'admin.health.outstanding.detail': 'Bizatangira kwishyura nibitangira',
    'admin.health.treasury.label': 'Uko isanduku ihagaze',
    'admin.health.treasury.detail': 'Nta mafaranga y’isanduku arandikwa',
    'admin.health.frozen.label': 'Konti zahagaritswe',
    'admin.health.frozen.detail': 'konti zahagaritswe kwinjira',
    'admin.health.frozen.rec.healthy': {
        one: 'Nta konti y’umukozi yahagaritswe.',
        other: 'Nta konti y’umukozi yahagaritswe.',
    },
    'admin.health.frozen.rec.watch': {
        one: "Konti {count} y'umukozi yahagaritswe. Yisuzume muri Abakozi n'inshingano.",
        other: "Konti {count} z'abakozi zahagaritswe. Zisuzume muri Abakozi n'inshingano.",
    },
    'admin.health.frozen.action': "Fungura Abakozi n'inshingano",
    'admin.complaints.title': 'Ibirego',
    'admin.complaints.caption':
        'Emeza ko wakiriye mu masaha 4, ukemure mu masaha 48, cyangwa ubwire umukiriya impamvu n’igihe. Ohereza ku Ushinzwe kubahiriza amategeko, hanyuma ku Nama y’ubuyobozi (BRS CMP-R03).',
    'admin.complaints.table': 'Ibirego',
    'admin.complaints.stats.unresolved': 'Bitarakemuka',
    'admin.complaints.stats.awaiting': 'Bitegereje kwemezwa',
    'admin.complaints.stats.late': 'Byarengeje igihe',
    'admin.complaints.col.reference': 'Nimero',
    'admin.complaints.col.status': 'Uko bihagaze',
    'admin.complaints.col.clock': 'Igihe gikurikira',
    'admin.complaints.col.open': 'Ibiganiro',
    'admin.complaints.status.awaiting': 'Gitegereje',
    'admin.complaints.status.acknowledged': 'Byakiriwe',
    'admin.complaints.status.answered': 'Cyashubijwe',
    'admin.complaints.status.resolved': 'Cyakemutse',
    'admin.complaints.late.acknowledge':
        'Ntiharemezwa ko cyakiriwe mu masaha 4',
    'admin.complaints.late.resolve': 'Ntikirakemuka mu masaha 48',
    'admin.complaints.role.investor': 'Umushoramari',
    'admin.complaints.role.business': 'Ikigo',
    'admin.complaints.acknowledge_by': 'Emeza bitarenze {time}',
    'admin.complaints.resolve_by': 'Kemura bitarenze {time}',
    'admin.complaints.done': 'Cyafunzwe',
    'admin.complaints.open': 'Fungura',
    'admin.complaints.open_named': 'Fungura ikirego {reference}',
    'admin.complaints.empty_title': 'Nta birego',
    'admin.complaints.empty_body':
        'Ikirego kigaragara hano umukiriya akimara kucyohereza muri porogaramu.',
    'admin.complaints.drawer': 'Ikirego {reference}',
    'admin.complaints.from.customer': 'Umukiriya · {time}',
    'admin.complaints.from.staff': 'Rozine · {time}',
    'admin.complaints.from.resolution': 'Uko cyakemuwe · {time}',
    'admin.complaints.answer.label': 'Igisubizo cyawe',
    'admin.complaints.answer.placeholder': 'Andikira umukiriya…',
    'admin.complaints.answer.resolves': 'Iki gisubizo gikemura ikirego',
    'admin.complaints.answer.send': 'Ohereza igisubizo',
    'admin.complaints.answer.hint':
        'Umukiriya agisoma muri porogaramu kandi akabona ubutumwa. Igisubizo gikemura gifunga ikirego.',
    'admin.complaints.level.compliance_officer':
        'Ushinzwe kubahiriza amategeko',
    'admin.complaints.level.board': 'Inama y’ubuyobozi',
    'admin.complaints.escalated_to': 'Cyoherejwe: {level}',
    'admin.complaints.acknowledge.send': 'Emeza ko cyakiriwe',
    'admin.complaints.acknowledge.hint':
        'Bimenyesha umukiriya ko cyakiriwe kandi bigahagarika igihe cy’amasaha 4.',
    'admin.complaints.acknowledged_at': 'Cyemejwe {time}',
    'admin.complaints.escalate.title': 'Ohereza hejuru',
    'admin.complaints.escalate.level': 'Ohereza kuri',
    'admin.complaints.escalate.reason': 'Impamvu',
    'admin.complaints.escalate.placeholder':
        'Icyo bakeneye gufataho icyemezo, n’impamvu ubu',
    'admin.complaints.escalate.send': 'Ohereza',
    'admin.complaints.escalate.hint':
        'Byandikwa n’izina ryawe. Abashinzwe ibirego bohererezwa imeri.',
    'admin.complaints.escalations': 'Ibyoherejwe hejuru',
    'admin.complaints.escalation': '{actor} yohereje kuri {level} · {time}',
    'admin.complaints.closed':
        'Iki kirego cyakemutse. Nta kindi gishobora kongerwaho.',
    'auditor.academy.title': 'Ishuri ry’Umugenzuzi',
    'auditor.academy.intro':
        'Amasomo magufi ku igenzura, raporo zifunze n’uko uhembwa kuri Rozine hakurikijwe amategeko akurikizwa ubu. Aho ugeze ubikwa kuri iki gikoresho gusa.',
    'auditor.academy.summary_start': 'Menya uko igenzura rikorwa kuri Rozine',
    'auditor.academy.resume': 'Komeza: {lesson}',
    'auditor.academy.review': 'Subiramo Ishuri',
    'auditor.academy.browse': 'Reba amasomo yose',
    'auditor.academy.group.role': 'Uruhare rwawe',
    'auditor.academy.group.assignments': 'Uko akazi kakugeraho',
    'auditor.academy.group.verification': 'Kugenzura ubucuruzi',
    'auditor.academy.group.monthly': 'Buri kwezi',
    'auditor.academy.group.visits':
        'Igenzura ritunguranye n’isura ry’ibirarane',
    'auditor.academy.group.pay': 'Uko uhembwa',
    'auditor.academy.lesson.role.title': 'Uri nde',
    'auditor.academy.lesson.role.sub': 'Umugenzuzi wemewe kandi wigenga',
    'auditor.academy.lesson.role.topic1.title': 'Umucungamari wigenga',
    'auditor.academy.lesson.role.topic1.body':
        'Uri Umufatanyabikorwa mu igenzura: umucungamari w’umwuga wigenga, wemewe na ICPAR kandi ufitanye amasezerano na Rozine. Ugenzura imbonankubone ibyo inyandiko z’imari zonyine zidashobora kwemeza, mbere y’uko ubucuruzi bukusanya amafaranga na buri kwezi igihe inyandiko y’umwenda yabwo itarishyurwa.',
    'auditor.academy.lesson.role.topic1.q':
        'Ni nde ushobora kugenzura ubucuruzi kuri Rozine?',
    'auditor.academy.lesson.role.topic1.option1':
        'Abacungamari bemewe kandi bigenga gusa',
    'auditor.academy.lesson.role.topic1.option2':
        'Umukozi uwo ari we wese wa Rozine',
    'auditor.academy.lesson.role.topic1.option3':
        'Umucungamari w’ubwo bucuruzi',
    'auditor.academy.lesson.role.topic2.title': 'Uruhushya rwawe',
    'auditor.academy.lesson.role.topic2.body':
        'Uruhushya rwawe rwa ICPAR rusuzumwa igihe wemerewe, kandi rukongera gusuzumwa mbere ya buri kazi uhawe. Uruhushya rwarangiye ruhagarika akazi gashya uwo munsi nyine.',
    'auditor.academy.lesson.role.topic2.q':
        'Uruhushya rwawe rurangiye uyu munsi. Bigenda bite?',
    'auditor.academy.lesson.role.topic2.option1': 'Uhabwa ukwezi k’inyongera',
    'auditor.academy.lesson.role.topic2.option2':
        'Nta kazi gashya uhabwa guhera uyu munsi',
    'auditor.academy.lesson.role.topic2.option3':
        'Nta kintu kugeza igenzura ritaha rirangiye',
    'auditor.academy.lesson.independence.title': 'Kwigenga',
    'auditor.academy.lesson.independence.sub':
        'Inyungu zivuguruzanya n’amakuru ufite',
    'auditor.academy.lesson.independence.topic1.title':
        'Garagaza buri nyungu ivuguruzanya',
    'auditor.academy.lesson.independence.topic1.body':
        'Ugaragaza inyungu zose zivuguruzanya. Ntuzigera uhabwa ubucuruzi wowe cyangwa ikigo cyawe mufitanye isano.',
    'auditor.academy.lesson.independence.topic1.q':
        'Ikigo cyawe gikora ibaruramari ry’ubucuruzi runaka. Ushobora kubugenzura?',
    'auditor.academy.lesson.independence.topic1.option1':
        'Yego, niba ubivuze muri raporo',
    'auditor.academy.lesson.independence.topic1.option2':
        'Mu igenzura ritunguranye gusa',
    'auditor.academy.lesson.independence.topic1.option3':
        'Oya, ntushobora kubuhabwa',
    'auditor.academy.lesson.independence.topic2.title':
        'Ntugacuruze ushingiye ku byo uzi',
    'auditor.academy.lesson.independence.topic2.body':
        'Raporo, amanota cyangwa ibirarane ntibiba ibya rubanda kugeza Rozine ibitangaje. Kugura inyandiko y’umwenda ugenzura hagati yo gufunga raporo yayo no kuyitangaza bifungura dosiye y’igenzura.',
    'auditor.academy.lesson.independence.topic2.q':
        "Wafunze raporo nziza uyu munsi, izatangazwa ejo. Ushobora kugura iyo nyandiko y'umwenda uyu munsi?",
    'auditor.academy.lesson.independence.topic2.option1':
        'Oya, bifungura dosiye y’igenzura',
    'auditor.academy.lesson.independence.topic2.option2':
        'Yego, raporo yamaze gufungwa',
    'auditor.academy.lesson.independence.topic2.option3':
        'Yego, niba amafaranga ari make',
    'auditor.academy.lesson.dispatch.title': 'Akazi uhabwa',
    'auditor.academy.lesson.dispatch.sub':
        'CPA wemewe ukorera mu karere k’ubucuruzi',
    'auditor.academy.lesson.dispatch.topic1.title': 'Uturere twawe',
    'auditor.academy.lesson.dispatch.topic1.body':
        'Imirimo ihabwa CPA wemewe wemera akarere k’ubucuruzi, atarenze umubare ntarengwa we w’icyumweru. Wemewe bivuga uruhushya rugifite agaciro, nta kwivanga kwatangajwe kandi uburyo bwo gusimburana bubyemera. Uhitamo uturere twawe muri Igihe uboneka n’aho ukorera.',
    'auditor.academy.lesson.dispatch.topic1.q':
        'Ubucuruzi buri mu karere utemera. Bigenda bite?',
    'auditor.academy.lesson.dispatch.topic1.option1':
        'Urahabwa niba nta wundi uboneka',
    'auditor.academy.lesson.dispatch.topic1.option2': 'Ntuzigera ubuhabwa',
    'auditor.academy.lesson.dispatch.topic1.option3':
        'Ushobora kubusaba ku rutonde',
    'auditor.academy.lesson.dispatch.topic2.title': 'Gusimburana',
    'auditor.academy.lesson.dispatch.topic2.body':
        'Abacungamari basimburana ku bucuruzi, ku buryo nta n’umwe ugenzura ubucuruzi bumwe ubuziraherezo. Rozine ishyiraho umubare w’amezi akurikirana umucungamari umwe ashobora kugenzura ubucuruzi.',
    'auditor.academy.lesson.dispatch.topic2.q':
        'Kuki abacungamari basimburana?',
    'auditor.academy.lesson.dispatch.topic2.option1':
        'Kugira ngo igihembo kigabanywe kimwe',
    'auditor.academy.lesson.dispatch.topic2.option2':
        'Kubera ko impushya zirangira buri kwezi',
    'auditor.academy.lesson.dispatch.topic2.option3':
        'Kugira ngo nta mucungamari ugenzura ubucuruzi bumwe ubuziraherezo',
    'auditor.academy.lesson.baseline.title': 'Raporo y’ibanze',
    'auditor.academy.lesson.baseline.sub':
        'Nta nyandiko y’umwenda isohoka itariho',
    'auditor.academy.lesson.baseline.topic1.title':
        'Mbere y’uko isoko rifungurwa',
    'auditor.academy.lesson.baseline.topic1.body':
        'Nta nyandiko y’umwenda ishyirwa ku isoko utarasura ubucuruzi ngo ufunge raporo y’ibanze. Ukurikiza aho hantu uburyo bwumvikanyweho bwa ISRS 4400, kandi raporo ifunze itangazwa hamwe n’isoko.',
    'auditor.academy.lesson.baseline.topic1.q':
        'Ikusanya ry’amafaranga rishobora gufungurwa raporo y’ibanze itarafungwa?',
    'auditor.academy.lesson.baseline.topic1.option1': 'Oya, na rimwe',
    'auditor.academy.lesson.baseline.topic1.option2':
        'Yego, abashoramari baburiwe',
    'auditor.academy.lesson.baseline.topic1.option3': 'Yego, ku makusanya mato',
    'auditor.academy.lesson.baseline.topic2.title': 'Amategeko y’ibimenyetso',
    'auditor.academy.lesson.baseline.topic2.body':
        'Amafoto aturuka gusa kuri kamera iri muri porogaramu, ifite aho uri ako kanya. Kohereza amafoto ari muri telefoni birabujijwe.',
    'auditor.academy.lesson.baseline.topic2.q':
        'Ejo wafashe ifoto ukoresheje kamera isanzwe ya telefoni yawe. Ushobora kuyohereza?',
    'auditor.academy.lesson.baseline.topic2.option1':
        'Yego, uyikuye mu mafoto yawe',
    'auditor.academy.lesson.baseline.topic2.option2':
        'Oya, amafoto yafatiwe muri porogaramu ako kanya ni yo yemewe',
    'auditor.academy.lesson.baseline.topic2.option3':
        'Yego, niba wongeyeho ibisobanuro',
    'auditor.academy.lesson.differences.title':
        'Itandukaniro no gufunga raporo',
    'auditor.academy.lesson.differences.sub':
        'Ibibuza gufunga raporo n’ibyo ihuza',
    'auditor.academy.lesson.differences.topic1.title':
        'Sobanura buri tandukaniro',
    'auditor.academy.lesson.differences.topic1.body':
        'Itandukaniro ryose ridasobanuwe hagati y’inyandiko z’ubucuruzi n’ibyo usanze aho bukorera ribuza gufunga raporo. Sobanura buri tandukaniro muri raporo, bitabaye ibyo ntishobora gufungwa.',
    'auditor.academy.lesson.differences.topic1.q':
        'Ubaze ibicuruzwa bike ugereranyije n’ibiri mu nyandiko, kandi ntubashe gusobanura impamvu. Ushobora gufunga raporo?',
    'auditor.academy.lesson.differences.topic1.option1':
        'Yego, niba itandukaniro ari rito',
    'auditor.academy.lesson.differences.topic1.option2':
        'Yego, wongeyeho igitekerezo',
    'auditor.academy.lesson.differences.topic1.option3':
        'Oya, gufunga birabujijwe',
    'auditor.academy.lesson.differences.topic2.title':
        'Ibyo gufunga raporo bihuza',
    'auditor.academy.lesson.differences.topic2.body':
        'Raporo ifunze ifungishwa ikimenyetso cya SHA-256 gihuza umwirondoro wawe, uruhushya rwawe, ibiri muri raporo n’igihe. Iyo imaze gufungwa, nta kintu na kimwe kiyihinduraho.',
    'auditor.academy.lesson.differences.topic2.q':
        'Ikimenyetso cyo gufunga gihuza iki?',
    'auditor.academy.lesson.differences.topic2.option1':
        'Umwirondoro wawe, uruhushya, ibiri muri raporo n’igihe',
    'auditor.academy.lesson.differences.topic2.option2':
        'Izina ry’ubucuruzi gusa',
    'auditor.academy.lesson.differences.topic2.option3':
        "Abashoramari bafite iyo nyandiko y'umwenda",
    'auditor.academy.lesson.numbers.title': 'Imibare ishingirwaho itangwa',
    'auditor.academy.lesson.numbers.sub': 'Ibyo igenzura ryawe ryemeza',
    'auditor.academy.lesson.numbers.topic1.title': 'CFADS',
    'auditor.academy.lesson.numbers.topic1.body':
        'Amafaranga aboneka yo kwishyura imyenda ni amafaranga yinjira buri kwezi yagenzuwe, ukuyemo ibyakoreshejwe mu mikorere, ayo nyirubucuruzi afata n’ayishyurwa ku myenda isanzwe. RWF 4,200,000 nyuma y’ibyakoreshejwe, ukuyemo 600,000 nyirubucuruzi yafashe n’inguzanyo ya 400,000, bisigaza 3,200,000.',
    'auditor.academy.lesson.numbers.topic1.q':
        'Amafaranga yinjiye nyuma y’ibyakoreshejwe ni RWF 5,000,000, ayo nyirubucuruzi yafashe ni 1,000,000, inguzanyo isanzwe yishyurwa ni 500,000. CFADS ni angahe?',
    'auditor.academy.lesson.numbers.topic1.option1': 'RWF 3,500,000',
    'auditor.academy.lesson.numbers.topic1.option2': 'RWF 4,000,000',
    'auditor.academy.lesson.numbers.topic1.option3': 'RWF 5,500,000',
    'auditor.academy.lesson.numbers.topic2.title':
        'Ubushobozi bwo kwishyura n’itangwa',
    'auditor.academy.lesson.numbers.topic2.body':
        'Ubushobozi bwo kwishyura ni CFADS igabanyijwe n’umubare w’ubwishyu bwa buri kwezi busabwa. Itangwa ni rito kurusha ibindi muri ibi: ayasabwe, ayo ubushobozi bwa 1.50 bwemera, 35% by’amafaranga yinjiye ku mwaka yagenzuwe, na RWF 100,000,000. Igenzura ukora aho bukorera ryemeza inyandiko iyo mibare ishingiyeho.',
    'auditor.academy.lesson.numbers.topic2.q':
        'Rozine igena itangwa ishingiye ku bushobozi bungana iki?',
    'auditor.academy.lesson.numbers.topic2.option1': '1.00',
    'auditor.academy.lesson.numbers.topic2.option2': '1.50',
    'auditor.academy.lesson.numbers.topic2.option3': '1.25',
    'auditor.academy.lesson.cycle.title': 'Uruziga rwa buri kwezi',
    'auditor.academy.lesson.cycle.sub': 'Igihe porogaramu ikoresha ubu',
    'auditor.academy.lesson.cycle.topic1.title':
        'Bitarenze ku ya 7, ku isaha ya Kigali',
    'auditor.academy.lesson.cycle.topic1.body':
        'Muri porogaramu ikoreshwa ubu, funga raporo ya buri kwezi kwagenzuwe bitarenze impera z’umunsi wa 7 w’ukwezi gukurikira (ku isaha ya Kigali). Kurikiza itariki ntarengwa iri kuri raporo; ntihindukana n’umunsi wo kwishyura inyandiko y’umwenda.',
    'auditor.academy.lesson.cycle.topic1.q':
        'Muri porogaramu ikoreshwa ubu, raporo y’igenzura rya Nzeri igomba gufungwa bitarenze iyihe tariki?',
    'auditor.academy.lesson.cycle.topic1.option1': 'Ku ya 7 Ukwakira',
    'auditor.academy.lesson.cycle.topic1.option2': 'Ku ya 15 Ukwakira',
    'auditor.academy.lesson.cycle.topic1.option3': 'Ku ya 18 Ukwakira',
    'auditor.academy.lesson.cycle.topic2.title': 'Igihe igenzura ryatinze',
    'auditor.academy.lesson.cycle.topic2.body':
        'Porogaramu ikoreshwa ubu igaragaza ko igenzura rya buri kwezi ritarafungwa ryatinze iyo igihe cyagenwe kirangiye. Iyo tariki ni na yo ikoreshwa mu kubara uko urangiza ku gihe. Raporo ibuze yonyine ntituma inyandiko y’umwenda ifatwa nk’iyananiwe kwishyurwa.',
    'auditor.academy.lesson.cycle.topic2.q':
        'Igihe ntarengwa cyo gufunga raporo y’ukwezi kirangiye utarayifunga. Ni iki gihinduka?',
    'auditor.academy.lesson.cycle.topic2.option1':
        "Inyandiko y'umwenda ihita ifatwa nk’iyananiwe kwishyurwa",
    'auditor.academy.lesson.cycle.topic2.option2':
        'Igenzura riratinze kandi gufunga nyuma yaho bibarwa nk’ubukererwe',
    'auditor.academy.lesson.cycle.topic2.option3':
        'Itariki ntarengwa ikurikira umunsi wo kwishyura',
    'auditor.academy.lesson.disputes.title': 'Kwemeza no kujurira',
    'auditor.academy.lesson.disputes.sub': 'Ibikurikira nyuma yo gufunga',
    'auditor.academy.lesson.disputes.topic1.title': 'Amasaha 24 yo gusubiza',
    'auditor.academy.lesson.disputes.topic1.body':
        'Nyuma yo gufunga, uhagarariye ubucuruzi afite amasaha 24 yo kwemeza cyangwa kujuririra raporo yawe.',
    'auditor.academy.lesson.disputes.topic1.q':
        'Ubucuruzi bufite igihe kingana iki cyo kujuririra raporo ifunze?',
    'auditor.academy.lesson.disputes.topic1.option1':
        'Kugeza ku munsi wo kwishyura',
    'auditor.academy.lesson.disputes.topic1.option2': 'Iminsi irindwi',
    'auditor.academy.lesson.disputes.topic1.option3': 'Amasaha 24',
    'auditor.academy.lesson.disputes.topic2.title': 'Isuzuma ry’ibiro',
    'auditor.academy.lesson.disputes.topic2.body':
        "Ubujurire bwohereza raporo mu isuzuma ry’ibiro rikorwa n’Umuyobozi w’Imari n’Urusobe rw’Abagenzuzi. Igihe ikijurirwa, inyandiko y'umwenda ntishobora gucuruzwa, kandi icyemezo n’impamvu yacyo bitangazwa hamwe na raporo.",
    'auditor.academy.lesson.disputes.topic2.q':
        'Inyandiko y’umwenda bigenda bite igihe raporo yayo ijuririrwa?',
    'auditor.academy.lesson.disputes.topic2.option1': 'Ntishobora gucuruzwa',
    'auditor.academy.lesson.disputes.topic2.option2': 'Ifatwa nk’itarishyuwe',
    'auditor.academy.lesson.disputes.topic2.option3': 'Nta gihinduka',
    'auditor.academy.lesson.flash.title': 'Igenzura ritunguranye',
    'auditor.academy.lesson.flash.sub': 'Ridateguje, mu masaha 24',
    'auditor.academy.lesson.flash.topic1.title': 'Mu masaha 24',
    'auditor.academy.lesson.flash.topic1.body':
        'Rozine ishobora kukohereza ku bucuruzi butabimenyeshejwe. Igenzura ritunguranye rigomba kurangira mu masaha 24 uhereye igihe urihawe, hakurikijwe amategeko y’ibimenyetso amwe n’aya raporo y’ibanze.',
    'auditor.academy.lesson.flash.topic1.q':
        'Ufite igihe kingana iki cyo kurangiza igenzura ritunguranye?',
    'auditor.academy.lesson.flash.topic1.option1':
        'Amasaha 24 uhereye igihe urihawe',
    'auditor.academy.lesson.flash.topic1.option2':
        'Amasaha 24 uhereye igihe uhagereye',
    'auditor.academy.lesson.flash.topic1.option3': 'Iminsi itatu',
    'auditor.academy.lesson.flash.topic2.title': 'Iyo igihe kirangiye',
    'auditor.academy.lesson.flash.topic2.body':
        'Igenzura ritunguranye ritarangiye mu masaha 24 ritera impuruza, kandi igihe umucungamari atubahirije kimenyeshwa CMA. Fata gusa ibyo ushobora kurangiza ku gihe.',
    'auditor.academy.lesson.flash.topic2.q':
        'Bigenda bite iyo igenzura ritunguranye ritarangiye mu masaha 24?',
    'auditor.academy.lesson.flash.topic2.option1': 'Igihe cyongerwa ubwacyo',
    'auditor.academy.lesson.flash.topic2.option2': 'Hatangwa impuruza',
    'auditor.academy.lesson.flash.topic2.option3': 'Ubucuruzi buhakanwa',
    'auditor.academy.lesson.arrears.title': 'Isura ry’ibirarane',
    'auditor.academy.lesson.arrears.sub': 'Iyo ubucuruzi bwatinze icyumweru',
    'auditor.academy.lesson.arrears.topic1.title': 'Umunsi wa 7 w’ibirarane',
    'auditor.academy.lesson.arrears.topic1.body':
        'Iyo ubucuruzi ugenzura bumaze iminsi irindwi butishyura, uhabwa igikorwa cyo kubusura. Uhita ujyayo kugenzura ibicuruzwa, amafaranga n’imikorere.',
    'auditor.academy.lesson.arrears.topic1.q':
        'Isura ry’ibirarane ritangira ryari?',
    'auditor.academy.lesson.arrears.topic1.option1':
        'Ku munsi wa mbere w’ubukererwe',
    'auditor.academy.lesson.arrears.topic1.option2':
        'Ku munsi wa 30 w’ibirarane',
    'auditor.academy.lesson.arrears.topic1.option3':
        'Ku munsi wa 7 w’ibirarane',
    'auditor.academy.lesson.arrears.topic2.title':
        'Inyandiko ifunze ihabwa abafite inyandiko z’umwenda',
    'auditor.academy.lesson.arrears.topic2.body':
        'Nyuma y’isura, wohereza inyandiko ifunze igenewe abafite inyandiko z’umwenda, ku buryo abashoramari bamenya ibyo wasanze babibwiwe n’uwagenzuye.',
    'auditor.academy.lesson.arrears.topic2.q':
        'Nyuma y’isura ry’ibirarane wohereza iki?',
    'auditor.academy.lesson.arrears.topic2.option1':
        'Inyandiko ifunze igenewe abafite inyandiko z’umwenda',
    'auditor.academy.lesson.arrears.topic2.option2':
        'Itangwa rishya ry’ubucuruzi',
    'auditor.academy.lesson.arrears.topic2.option3':
        'Nta cyo, Rozine yandikira abafite inyandiko',
    'auditor.academy.lesson.earnings.title': 'Ibyo winjiza',
    'auditor.academy.lesson.earnings.sub':
        "Umugabane ku byo Rozine yinjiza ku nyandiko z'umwenda wagenzuye",
    'auditor.academy.lesson.earnings.topic1.title':
        '40% by’amafaranga y’urubuga',
    'auditor.academy.lesson.earnings.topic1.body':
        "Ubucuruzi bwishyura amafaranga y’urubuga angana na 2% by’igishoro igihe amafaranga atanzwe. 40% by’ayo mafaranga ashyirwa kuri konti yawe, nk’Umufatanyabikorwa mu igenzura wagenzuye iyo nyandiko y'umwenda, igihe amafaranga atanzwe. Ku ikusanya rya RWF 12,000,000, amafaranga y’urubuga ni 240,000, umugabane wawe ukaba 96,000.",
    'auditor.academy.lesson.earnings.topic1.q':
        'Ikusanya rya RWF 10,000,000 ryatanzwe. Umugabane wawe ku mafaranga y’urubuga ni angahe?',
    'auditor.academy.lesson.earnings.topic1.option1': 'RWF 200,000',
    'auditor.academy.lesson.earnings.topic1.option2': 'RWF 40,000',
    'auditor.academy.lesson.earnings.topic1.option3': 'RWF 80,000',
    'auditor.academy.lesson.earnings.topic2.title': '25% by’ikinyuranyo',
    'auditor.academy.lesson.earnings.topic2.body':
        "Inyandiko z'umwenda zatanzwe mbere ya 14 Ukuboza 2026 zirimo ikinyuranyo: ubucuruzi bwishyura igipimo cyabwo, abashoramari bakabona 2% munsi yacyo, urugero 14.5% na 12.5%. 25% by’icyo kinyuranyo bishyirwa kuri konti yawe kuri buri bwishyu bw’inyandiko z'umwenda ugenzura; Rozine igumana 75% bisigaye. Izatanzwe nyuma yaho nta kinyuranyo zifite, bityo igihembo cyawe kuri zo kiva ku mugabane wawe w'amafaranga ya serivisi.",
    'auditor.academy.lesson.earnings.topic2.q':
        'Umugabane wawe wa 25% w’ikinyuranyo ushyirwa kuri konti ryari?',
    'auditor.academy.lesson.earnings.topic2.option1':
        "Kuri buri bwishyu bwa buri kwezi bw’inyandiko z'umwenda ugenzura",
    'auditor.academy.lesson.earnings.topic2.option2':
        'Rimwe kuri buri genzura rirangiye',
    'auditor.academy.lesson.earnings.topic2.option3':
        "Igihe inyandiko y'umwenda irangiye gusa",
    'auditor.outcome.verified.title': 'Imibare yemejwe',
    'auditor.outcome.verified.body':
        "Imibare y'ukwezi ya {business} yanditswe nk'iyagenzuwe. Izitabwaho mu busabe bwacyo ibindi byose bisabwa nibimara kuzuzwa.",
    'auditor.verify.title': 'Genzura imibare',
    'auditor.verify.lead':
        "Fungura buri nyandiko, uyigereranye n'imibare ikigo cyabitse, wandike ibyo wagenzuye. Ni isuzuma ry'ukuri, si icyemezo cy'inguzanyo.",
    'auditor.verify.waiting_for_figures':
        "Ikigo ntikirabika imibare y'ukwezi. Uzagenzura imibare nicyamara kuyibika.",
    'auditor.verify.statements': 'Inyandiko ziri muri dosiye',
    'auditor.verify.open': 'Fungura',
    'auditor.verify.reference':
        'Aho wabigenzuriye (urupapuro, umurongo cyangwa icyitonderwa)',
    'auditor.verify.figures': "Imibare y'ukwezi y'ikigo",
    'auditor.verify.month': 'Ukwezi',
    'auditor.verify.inflow': 'Amafaranga yinjiye',
    'auditor.verify.outflow': 'Amafaranga yasohotse',
    'auditor.verify.owner_draw': "Ayo nyir'ikigo yafashe",
    'auditor.verify.debt_service': "Ubwishyu bw'imyenda",
    'auditor.verify.checks': 'Igenzura',
    'auditor.verify.check.complete_rail_inventory':
        "Konti zose n'ikofi ikigo gikoresha byanditswe",
    'auditor.verify.check.originals_authentic': 'Inyandiko ni umwimerere nyawo',
    'auditor.verify.check.balances_and_transactions':
        "Amafaranga asigaye n'ibikorwa bihura n'imibare",
    'auditor.verify.check.duplicates_and_classification':
        "Nta byisubiramo, kandi amafaranga yinjiye n'ayasohotse ashyizwe aho akwiye",
    'auditor.verify.check.debt_schedules': "Imyenda n'uko yishyurwa byitaweho",
    'auditor.verify.check.baseline_and_gaps':
        'Amezi yuzuye, kandi ibyabuze bisobanuwe',
    'auditor.verify.check.draws_returns_and_exceptions':
        "Ayo nyir'ikigo yafashe, ayasubijwe n'ibidasanzwe birasobanuwe",
    'auditor.verify.inventory': 'Aho urutonde rwuzuye rwa konti rwanditse',
    'auditor.verify.debts': 'Imyenda',
    'auditor.verify.no_debts':
        'Nta mwenda wavuzwe. Ongeraho inguzanyo wabonye; kutagira na kimwe bivuga ko ikigo nta mwenda gifite.',
    'auditor.verify.debt': 'Umwenda {number}',
    'auditor.verify.debt_name': "Uwatanze inguzanyo n'inguzanyo",
    'auditor.verify.debt_principal': 'Amafaranga asigaye kwishyurwa (RWF)',
    'auditor.verify.debt_service_in': 'Ayishyuwe muri {month} (RWF)',
    'auditor.verify.debt_scheduled':
        'Ubwishyu buteganyijwe buri kwezi guhera {month} (RWF)',
    'auditor.verify.debt_last_payment': 'Ubwishyu buteganyijwe bwa nyuma',
    'auditor.verify.debt_last_payment_pick': 'Hitamo ukwezi',
    'auditor.verify.debt_beyond': 'Nyuma ya {month}',
    'auditor.verify.debt_schedule_hint':
        "Buri kwezi kuri imbere kuzuzwa n'ubwishyu buri haruguru. Hindura ukwezi kwose gutandukanye, nk'ubwishyu buzamuka cyangwa ubwishyu bunini bwa nyuma.",
    'auditor.verify.debt_due_in': 'Bigomba kwishyurwa muri {month} (RWF)',
    'auditor.verify.debt_sources': 'Inyandiko zigaragaza uyu mwenda',
    'auditor.verify.add_debt': 'Ongeraho umwenda',
    'auditor.verify.remove_debt': 'Kuraho uyu mwenda',
    'auditor.verify.owner': "Ayo nyir'ikigo afata n'ibyagaragaye",
    'auditor.verify.owner_draw_amount': "Ayo nyir'ikigo afata buri kwezi (RWF)",
    'auditor.verify.owner_draw_reference': 'Aho wabibonye',
    'auditor.verify.findings': 'Ibyo wabonye',
    'auditor.verify.balances': 'Amafaranga yatangiriweho n’ayasojwe',
    'auditor.verify.account': 'Konti',
    'auditor.verify.opening_balance': 'Itangiriro',
    'auditor.verify.closing_balance': 'Isozwa',
    'auditor.verify.amount_hint': 'RWF yuzuye, urugero 150000',
    'auditor.verify.done.title': 'Icyemezo cyabitswe',
    'auditor.verify.done.body':
        'Inyandiko za {business} ubu zabitswe nk’izemejwe. Nta kindi ukeneweho kuri iri suzuma.',
    'auditor.verify.done.jobs': 'Subira ku Mirimo',
    'auditor.verify.incomplete':
        'Emeza buri genzura kandi wuzuze buri kibanza kugira ngo wemeze. Amafaranga ni RWF yuzuye.',
    'auditor.verify.submit': 'Emeza imibare',
    'auditor.verify.sending': 'Biremezwa…',
    'auditor.verify.refused.STATEMENT_REVIEW_INCOMPLETE':
        'Buri genzura rigomba kwemezwa mbere yo kwemeza imibare.',
    'auditor.verify.refused.STATEMENT_SOURCE_REVIEW_REQUIRED':
        'Inyandiko iri muri dosiye yahindutse cyangwa ntiyasuzumwe. Ongera ufungure dosiye ugenzure buri nyandiko.',
    'auditor.verify.refused.STATEMENT_REVIEW_REFERENCE_REQUIRED':
        'Buri cyitonderwa kigomba kuba inyandiko isanzwe itarenze inyuguti 2.000.',
    'auditor.verify.refused.STATEMENT_DEBT_EVIDENCE_REQUIRED':
        "Buri mwenda ukeneye izina ryihariye, inyandiko zawo n'ubwishyu bwa buri kwezi.",
    'auditor.verify.refused.STATEMENT_REVIEW_AMOUNT_INVALID':
        'Amafaranga agomba kuba RWF yuzuye, nta tumenyetso.',
    'auditor.verify.refused.STATEMENT_COMPLETE_MONTH_REQUIRED':
        'Imibare irimo ukwezi kuriho, kutagenzurwa kutarangiye. Saba ikigo kubika amezi yarangiye gusa.',
    'auditor.verify.refused.STATEMENT_RECONCILIATION_REQUIRED':
        "Imibare y'ikigo ntigihura n'inyandiko zacyo. Ikigo kigomba kongera kuyibika.",
    'auditor.verify.refused.STATEMENT_TRANSCRIPTION_STALE':
        'Ikigo cyabitse imibare mishya kuva ufunguye dosiye. Ongera uyifungure uyisuzume.',
    'business.prospectus.title': 'Gutegura itangazo',
    'business.prospectus.back': 'Subira Ahabanza',
    'business.prospectus.draft': 'Umushinga · verisiyo {version}',
    'business.prospectus.signed': 'Byasinywe · verisiyo {version}',
    'business.prospectus.locked':
        'Byasinywe ku wa {date} birafungwa. Igikumwe {fingerprint}…',
    'business.prospectus.unavailable':
        'Ntidushobora kugenzura itangazo ryawe ugereranyije n’amasezerano yemejwe ubu. Imishinga yawe iracyabikwa.',
    'business.prospectus.unavailable.not_accepted':
        'Tugenzura itangazo ryawe ugereranyije n’amasezerano yemejwe umaze kwemera icyifuzo cyawe. Imishinga yawe iracyabikwa.',
    'business.prospectus.unavailable.quote_stale':
        'Icyifuzo cyawe kigomba kuvugururwa mbere y’uko tugenzura itangazo ryawe. Imishinga yawe iracyabikwa.',
    'business.prospectus.unavailable.terms_changed':
        'Amasezerano yawe yemejwe yahindutse. Ongera usuzume icyifuzo cyawe, hanyuma tugenzure itangazo ryawe. Imishinga yawe iracyabikwa.',
    'business.prospectus.unavailable.authority_changed':
        'Abasinya b’ubucuruzi bwawe bahindutse. Manda nshya nimara kwemezwa, tuzagenzura itangazo ryawe. Imishinga yawe iracyabikwa.',
    'business.prospectus.unavailable.report':
        'Raporo yawe y’igenzura ntiri ku gihe, ntidushobora kugenzura itangazo ryawe ubu. Imishinga yawe iracyabikwa.',
    'business.prospectus.unavailable.restricted':
        'Gukusanya imari byahagaritswe ku bucuruzi bwawe, ntidushobora kugenzura itangazo ryawe ubu. Imishinga yawe iracyabikwa.',
    'business.prospectus.facts.title': 'Amasezerano yawe yemejwe',
    'business.prospectus.facts.note':
        'Biva ku cyifuzo wemeye no ku nyandiko z’imari zagenzuwe. Ntushobora kubihindura hano.',
    'business.prospectus.facts.principal': 'Amafaranga yakusanyijwe',
    'business.prospectus.facts.fee': 'Amafaranga ya platifomu',
    'business.prospectus.facts.net': 'Ayo gukoresha muri gahunda yawe',
    'business.prospectus.facts.term': 'Igihe',
    'business.prospectus.facts.instalment': 'Igice cya buri kwezi',
    'business.prospectus.facts.revenue':
        'Impuzandengo y’amafaranga yinjira buri kwezi yagenzuwe',
    'business.prospectus.checks.title':
        'Igenzura · {passed} kuri {total} byatsinze',
    'business.prospectus.checks.passed': 'Byatsinze',
    'business.prospectus.purpose.title': 'Intego n’imikoreshereze y’amafaranga',
    'business.prospectus.purpose.label': 'Icyo amafaranga azakoreshwa',
    'business.prospectus.funds.title': 'Imikoreshereze y’amafaranga',
    'business.prospectus.funds.label': 'Icyo bizagura',
    'business.prospectus.funds.amount': 'Amafaranga (RWF)',
    'business.prospectus.funds.quote':
        'Igiciro cyatanzwe cyangwa fagitire (RWF)',
    'business.prospectus.funds.add': 'Ongeraho umurongo',
    'business.prospectus.remove': 'Kuraho',
    'business.prospectus.funds.quote_document': 'Inyandiko y’igiciro',
    'business.prospectus.evidence.title': 'Ibiciro n’amasezerano',
    'business.prospectus.evidence.note':
        'Shyiraho igiciro cyangwa fagitire y’uwo muguzi kuri buri murongo ungana na 20% cyangwa birenga by’inguzanyo, n’amasezerano yasinywe ku kwezi kurenga 25% by’amafaranga yinjiye yemejwe. Hanyuma uhitemo buri nyandiko iruhande rw’umurongo cyangwa ukwezi kwayo. PDF, PNG cyangwa JPEG, kugeza kuri 10 MiB. Inyandiko yashyizweho ntishobora guhindurwa.',
    'business.prospectus.evidence.empty': 'Nta nyandiko irashyirwaho.',
    'business.prospectus.evidence.none': 'Nta nyandiko',
    'business.prospectus.evidence.kind': 'Ubwoko bw’inyandiko',
    'business.prospectus.evidence.kind_quote': 'Igiciro cyangwa fagitire',
    'business.prospectus.evidence.kind_contract': 'Amasezerano yasinywe',
    'business.prospectus.evidence.file': 'Dosiye',
    'business.prospectus.evidence.upload': 'Shyiraho',
    'business.prospectus.evidence.uploading': 'Birashyirwaho…',
    'business.prospectus.forecast.title': 'Iteganyagihe ry’imari',
    'business.prospectus.forecast.revenue':
        'Amafaranga yinjira muri {month} (RWF)',
    'business.prospectus.forecast.costs':
        'Amafaranga asohoka muri {month} (RWF)',
    'business.prospectus.forecast.contract': 'Amasezerano yasinywe ya {month}',
    'business.prospectus.forecast.assumptions': 'Ibyo ushingiyeho',
    'business.prospectus.forecast.downside': 'Igihe ibicuruzwa bigabanutse',
    'business.prospectus.management.title': 'Ubuyobozi',
    'business.prospectus.management.name': 'Izina nk’uko ryanditswe',
    'business.prospectus.management.role': 'Inshingano',
    'business.prospectus.management.text': 'Ibyerekeye {name}',
    'business.prospectus.management.add': 'Ongeraho umuntu',
    'business.prospectus.management.roles.representative':
        'Uhagarariye ikigo ku mugaragaro',
    'business.prospectus.management.roles.director': 'Umuyobozi',
    'business.prospectus.management.roles.owner':
        'Nyir’ikigo (10% cyangwa birenga)',
    'business.prospectus.risks.title': 'Ibishobora guteza igihombo',
    'business.prospectus.risks.share':
        'Umugabane w’umukiriya munini mu byinjira (%)',
    'business.prospectus.risks.text': 'Ingorane ya {number}',
    'business.prospectus.risks.concentration': 'Gushingira ku mukiriya umwe',
    'business.prospectus.risks.add': 'Ongeraho ingorane',
    'business.prospectus.save': 'Bika umushinga',
    'business.prospectus.saving': 'Birabikwa…',
    'business.prospectus.declaration.title': 'Itangazo ry’ukuri',
    'business.prospectus.declaration.text':
        'Ndemeza ko iri tangazo ari ukuri kandi ryuzuye, kandi ko abashoramari bashobora kuryizera. Rimaze gusinywa rirafungwa rigatangazwa uko ryanditse.',
    'business.prospectus.declaration.ready':
        'Igenzura ryose ryatsinze. Uhagarariye ikigo ashobora gusinya ubu.',
    'business.prospectus.declaration.save_first':
        'Bika impinduka mbere yo gusinya.',
    'business.prospectus.declaration.waiting':
        'Gusinya bifungukira uhagarariye ikigo igihe igenzura ryose ritsinze.',
    'business.prospectus.sign': 'Sinya kandi ufunge',
    'business.prospectus.signing': 'Birasinywa…',
    'business.prospectus.facts.months': {
        one: 'Ukwezi {count}',
        other: 'Amezi {count}',
    },
    'auditor.jobs.district': 'Akarere',
    'auditor.coverage.count_one': 'Akarere 1',
    'auditor.coverage.count_other': 'Uturere {count}',
    'auditor.jobs.coverage_title': 'Uturere wemera',
    'auditor.jobs.coverage_badge': '{districts} · {count} ifunguye',
    'auditor.jobs.coverage_badge_page':
        '{districts} · {count} kuri uru rupapuro',
    'auditor.jobs.coverage_none':
        "Ntabwo urahitamo uturere, bityo nta genzura wahabwa. Uduhitemo muri Igihe uboneka n'aho ukorera.",
    'auditor.jobs.coverage_paused':
        'Wahagaritse, bityo nta genzura rishya uhabwa kugeza wongeye gufungura Kwemera amagenzura.',
    'auditor.jobs.coverage_weekly': 'Imirimo igera kuri {max} ku cyumweru',
    'auditor.jobs.coverage_edit': 'Hindura aho ukorera',
    'auditor.availability.weekly_title': 'Imirimo ntarengwa ku cyumweru',
    'auditor.availability.weekly_sub':
        'Sisitemu ireka kuguha imirimo urenze uyu mubare.',
    'auditor.availability.weekly_less': 'Umurimo umwe ugabanuke ku cyumweru',
    'auditor.availability.weekly_more': 'Umurimo umwe wiyongere ku cyumweru',
    'auditor.availability.districts_title': 'Uturere wemera',
    'auditor.availability.districts_count': 'Uturere {count} kuri {total}',
    'auditor.availability.saving': 'Biri kubikwa…',
    'auditor.availability.save_failed':
        'Ibyo wahisemo ntibyabitswe. Reba murandasi yawe wongere ugerageze.',
    'auditor.availability.districts_none':
        "Hitamo nibura akarere kamwe. Mbere y'uko ubikora, nta genzura wahabwa.",
    'auditor.profile.contact.add_address': 'Ongeraho aderesi yawe yanditse',
    'auditor.profile.contact.edit_address': 'Hindura aderesi yanditse',
    'auditor.profile.contact.save': 'Bika aderesi',
    'auditor.profile.contact.saving': 'Birabikwa…',
    'auditor.profile.contact.cancel': 'Hagarika',
    'role.apply.address.province': 'Intara',
    'role.apply.address.select_district': 'Hitamo akarere',
    'role.apply.address.sector': 'Umurenge',
    'role.apply.address.sector_placeholder': "Izina ry'umurenge",
    'role.apply.address.cell': 'Akagari',
    'role.apply.address.cell_placeholder': "Izina ry'akagari",
    'role.apply.address.street': 'Umuhanda',
    'role.apply.address.street_placeholder': 'KG 5 Ave',
    'role.apply.address.street_hint':
        "Nta zina ry'umuhanda? Andika umuhanda uri hafi cyangwa ikimenyetso kizwi.",
    'admin.parties.audit.reason.AUDIT_DISTRICT_MISSING':
        'Ubu bucuruzi nta karere kanditse bufite, bityo ntibushobora guhuzwa n’umugenzuzi. Saba ubucuruzi kuzuza aderesi yabwo yanditse. Inshuro zo kohereza zakoreshejwe: {attempts} kuri 3.',
    'admin.parties.audit.reason.AUDIT_NO_PARTNER_IN_DISTRICT':
        'Nta mugenzuzi wemera amagenzura mu karere k’ubu bucuruzi. Emeza umugenzuzi ugakorera, cyangwa usabe umugenzuzi kukongera mu turere twe. Inshuro zo kohereza zakoreshejwe: {attempts} kuri 3.',
    'admin.parties.coverage.title': 'Aho yoherezwa imirimo',
    'admin.independence.title': 'Imenyekanisha ry’ubwigenge',
    'admin.independence.hint':
        'Ibyo uyu mugenzuzi yamenyekanishije kuri buri kigo agenzura, buri verisiyo, n’ibyemezo by’ishami ry’iyubahirizwa. Mubuze gukorera ikigo, kuraho uko kubuzwa, cyangwa werekane ko imenyekanisha ari ibinyoma.',
    'admin.independence.empty':
        'Uyu mugenzuzi ntaramenyekanisha ku kigo icyo ari cyo cyose. Amenyekanisha mbere y’akazi ke ka mbere kuri buri kigo.',
    'admin.independence.question.financial_interest':
        'Inyungu y’amafaranga muri iki kigo',
    'admin.independence.question.role_tie':
        'Umwanya afite muri iki kigo, ubu cyangwa mu mezi 24 ashize',
    'admin.independence.question.family_or_business':
        'Isano y’umuryango cyangwa y’ubucuruzi na ba nyiracyo cyangwa abayobozi bacyo',
    'admin.independence.question.other': 'Indi nyungu ivuguruzanya',
    'admin.independence.short.financial_interest': 'inyungu y’amafaranga',
    'admin.independence.short.role_tie': 'umwanya',
    'admin.independence.short.family_or_business':
        'isano y’umuryango cyangwa y’ubucuruzi',
    'admin.independence.short.other': 'indi nyungu ivuguruzanya',
    'admin.independence.yes': 'Yego',
    'admin.independence.no': 'Oya',
    'admin.independence.conflict': 'Yamenyekanishije inyungu ivuguruzanya',
    'admin.independence.clear': 'Nta nyungu ivuguruzanya',
    'admin.independence.stale': 'Ba nyiracyo cyangwa abayobozi barahindutse',
    'admin.independence.blocked': 'Yabujijwe hano',
    'admin.independence.flagged': 'Byagaragajwe ko ari ibinyoma',
    'admin.independence.history': {
        one: 'Verisiyo {count}',
        other: 'Verisiyo {count}',
    },
    'admin.independence.version': 'Verisiyo {revision}',
    'admin.independence.none': 'Nta sano yamenyekanishijwe',
    'admin.independence.kind.declared': 'Yamenyekanishijwe',
    'admin.independence.kind.confirmed': 'Yemeje ko nta cyahindutse',
    'admin.independence.kind.conflict':
        'Inyungu ivuguruzanya yamenyekanishijwe ku kazi',
    'admin.independence.kind.reviewed': 'Isuzuma ry’abakozi',
    'admin.independence.ruling.block': 'Yabujijwe',
    'admin.independence.ruling.unblock': 'Kubuzwa kwakuweho',
    'admin.independence.ruling.false_declaration':
        'Byagaragajwe ko ari ibinyoma',
    'admin.independence.audit_title': 'Imenyekanisha ry’ubwigenge rya {name}',
    'admin.independence.reason': 'Impamvu',
    'admin.independence.unnamed_business': 'Ikigo',
    'admin.independence.not_declared':
        'Nta menyekanisha rirabaho; hari ibyemezo by’iyubahirizwa gusa.',
    'admin.independence.rule.block.form': 'Mubuze gukorera {business}',
    'admin.independence.rule.block.body':
        'Ntazongera guhabwa igenzura ry’iki kigo. Igenzura afite hano rihabwa undi mugenzuzi.',
    'admin.independence.rule.block.cta': 'Mubuze',
    'admin.independence.rule.block.open': 'Mubuze gukorera iki kigo',
    'admin.independence.rule.unblock.form': 'Kuraho kubuzwa kuri {business}',
    'admin.independence.rule.unblock.body':
        'Ashobora kongera guhabwa igenzura ry’iki kigo.',
    'admin.independence.rule.unblock.cta': 'Kuraho kubuzwa',
    'admin.independence.rule.unblock.open': 'Kuraho kubuzwa',
    'admin.independence.rule.false_declaration.form':
        'Garagaza ko imenyekanisha kuri {business} ari ibinyoma',
    'admin.independence.rule.false_declaration.body':
        'Bijya mu nyandiko ze kandi bimubuza gukorera hano. Igenzura afite hano rihabwa undi mugenzuzi.',
    'admin.independence.rule.false_declaration.cta': 'Garagaza ko ari ibinyoma',
    'admin.independence.rule.false_declaration.open':
        'Garagaza ko ari ibinyoma',
    'admin.parties.coverage.status': 'Uko ahagaze',
    'admin.parties.coverage.accepting': 'Yemera amagenzura',
    'admin.parties.coverage.paused': 'Yahagaritse',
    'admin.parties.coverage.districts': 'Uturere yemera',
    'admin.parties.coverage.none': 'Nta na kamwe arahitamo',
    'admin.parties.coverage.weekly': 'Imirimo ntarengwa ku cyumweru',
    'admin.parties.coverage.address': 'Aderesi yanditse',
    'admin.parties.coverage.no_address': 'Ntiyatanzwe',
    'admin.workspace.breadcrumb': 'Inzira',
    'admin.workspace.quick_look':
        'Iri ni isuzuma ryihuse. Igenzura, ibyemezo n’ubugenzuzi bwa konti biri ku rupapuro rwuzuye.',
    'admin.workspace.open': 'Fungura urupapuro rwuzuye',
    'admin.nav.personal_data': 'Amakuru bwite',
    'admin.section.personal_data.title': 'Amakuru bwite',
    'admin.section.personal_data.subtitle':
        'Ibisabwa byo guhabwa kopi y’amakuru bwite cyangwa kuyasiba, n’ibyo Rozine ibika',
    'admin.section.personal_data.search':
        'Shakisha ukoresheje nimero, izina cyangwa imeyili…',
    'admin.permission.personal_data.handle':
        'Gusubiza ibisabwa ku makuru bwite',
    'admin.permission_detail.personal_data.handle':
        'Guha umuntu kopi y’amakuru ye, kuyasiba aho igihe cyo kuyabika kibyemera, cyangwa kwanga ugatanga impamvu.',
    'admin.personal_data.kind.export': 'Kopi y’amakuru',
    'admin.personal_data.kind.erasure': 'Gusiba',
    'admin.personal_data.status.received': 'Birategereje',
    'admin.personal_data.status.ready': 'Kopi yatanzwe',
    'admin.personal_data.status.erased': 'Byasibwe',
    'admin.personal_data.status.refused': 'Byanzwe',
    'admin.personal_data.due': 'Subiza bitarenze {time}',
    'admin.personal_data.overdue': 'Byarenze igihe kuva {time}',
    'admin.personal_data.answered': 'Byasubijwe',
    'admin.personal_data.open': 'Fungura',
    'admin.personal_data.open_named': 'Fungura icyasabwe {reference}',
    'admin.personal_data.log.title': 'Andika icyasabwe hanze ya porogaramu',
    'admin.personal_data.log.hint':
        'Iyo umuntu asabye akoresheje imeyili, telefoni cyangwa ibaruwa, cyandike hano kugira ngo iminsi 30 itangire kubarwa. Banza umenye neza uwo ari we.',
    'admin.personal_data.log.email': 'Imeyili yinjiriramo',
    'admin.personal_data.log.kind': 'Arasaba',
    'admin.personal_data.log.note': 'Icyitonderwa (si ngombwa)',
    'admin.personal_data.log.note_placeholder':
        'Uko n’igihe yasabye, mu magambo ye…',
    'admin.personal_data.log.send': 'Andika icyasabwe',
    'admin.personal_data.release.start': 'Tanga kopi',
    'admin.personal_data.release.title': 'Guha uyu muntu iyi kopi?',
    'admin.personal_data.release.body':
        'Banza uyimanure uyisuzume. Nimara gutangwa, umuntu ashobora kuyimanura mu igenamiterere rya porofayili ye mu minsi 7, kandi tumwoherereza imeyili.',
    'admin.personal_data.release.confirm': 'Tanga kopi',
    'admin.personal_data.erase.start': 'Siba amakuru ye',
    'admin.personal_data.erase.title': 'Gusiba amakuru y’uyu muntu?',
    'admin.personal_data.erase.body':
        'Ibi bifunga konti bigasiba izina, ibyo yinjiriramo, ibikoresho, ibyo yahisemo n’iyandikwa ku rutonde rw’abategereje. Ntibisubirwamo. Inyandiko z’umwirondoro, amafaranga, ishoramari, ibyo yemeye n’ibirego bigumaho bifunze kugeza igihe cyo kubibika kirangiye.',
    'admin.personal_data.erase.confirm': 'Siba amakuru',
    'admin.personal_data.refuse.start': 'Yanga utanga impamvu',
    'admin.personal_data.refuse.title': 'Kwanga iki cyasabwe',
    'admin.personal_data.refuse.body':
        'Umuntu yoherezwa iyi mpamvu kuri imeyili, bityo uyimwandikire.',
    'admin.personal_data.refuse.placeholder':
        'Impamvu bidashoboka, n’icyo yakora nyuma…',
    'admin.personal_data.refuse.confirm': 'Yanga icyasabwe',
    'admin.personal_data.outcome': 'Igisubizo',
    'admin.personal_data.answered_by': 'Byasubijwe na {actor} · {time}',
    'admin.personal_data.erased_list': 'Byasibwe: {categories}.',
    'admin.personal_data.kept_list': 'Bibitswe kugeza {time}: {categories}.',
    'admin.personal_data.drawer': 'Icyasabwe ku makuru bwite {reference}',
    'admin.personal_data.closed': 'Konti yafunzwe',
    'admin.personal_data.logged_by': 'Cyanditswe na {actor} · {time}',
    'admin.personal_data.received_in_app': 'Cyasabiwe muri porogaramu · {time}',
    'admin.personal_data.copy': 'Manura kopi (JSON)',
    'admin.personal_data.blockers':
        'Gusiba bitegereje ko ibi bikemuka (uko umuntu abibwirwa):',
    'admin.personal_data.stats.open': 'Birategereje',
    'admin.personal_data.stats.overdue': 'Byarenze iminsi 30',
    'admin.personal_data.stats.answered': 'Byasubijwe',
    'admin.personal_data.title': 'Ibisabwa',
    'admin.personal_data.caption':
        'Itegeko N° 058/2021 riha buri wese uburenganzira bwo guhabwa kopi y’amakuru ye no kuyasibisha. Subiza buri cyasabwe mu minsi {days}.',
    'admin.personal_data.table': 'Ibisabwa ku makuru bwite',
    'admin.personal_data.empty_title': 'Nta cyasabwe',
    'admin.personal_data.empty_body':
        'Ibisabwa abantu bohereza bavuye mu igenamiterere rya porofayili, n’ibyo wanditse, bigaragara hano.',
    'admin.personal_data.col.reference': 'Nimero',
    'admin.personal_data.col.kind': 'Arasaba',
    'admin.personal_data.col.status': 'Uko bihagaze',
    'admin.personal_data.col.clock': 'Igihe',
    'admin.personal_data.col.open': 'Icyasabwe',
    'admin.personal_data.inventory.title': 'Ibarura ry’amakuru',
    'admin.personal_data.inventory.caption':
        'Ibyo Rozine ibika ku muntu, aho, impamvu n’igihe. Inyandiko zibikwa zimara imyaka {years} nyuma y’uko konti ifunzwe (icyifuzo; Ishami ryubahiriza amategeko ribyemeza n’umujyanama mu by’amategeko).',
    'admin.personal_data.inventory.what': 'Ibiki n’aho biri',
    'admin.personal_data.inventory.why': 'Impamvu tubibika',
    'admin.personal_data.inventory.how_long': 'Iyo bisibwe',
    'admin.personal_data.retention.erase': 'Birasibwa',
    'admin.personal_data.retention.keep':
        'Bibikwa imyaka {years} nyuma yo gufunga',
    'admin.personal_data.category.account': 'Porofayili ya konti',
    'admin.personal_data.category.security': 'Kwinjira n’ibikoresho',
    'admin.personal_data.category.preferences': 'Ibyo yahisemo',
    'admin.personal_data.category.waitlist':
        'Kwiyandikisha ku rutonde rw’abategereje',
    'admin.personal_data.category.identity': 'Igenzura ry’umwirondoro',
    'admin.personal_data.category.money': 'Ikofi n’ubwishyu',
    'admin.personal_data.category.investments': 'Ishoramari',
    'admin.personal_data.category.roles': 'Inshingano n’ubusabe',
    'admin.personal_data.category.consents': 'Ibyemewe n’ibyamenyeshejwe',
    'admin.personal_data.category.messages': 'Ibirego n’amatangazo',
    'admin.personal_data.category.activity': 'Ibikorwa bya konti',
    'admin.personal_data.category_why.account':
        'Izina n’imeyili byo gucunga konti no kuvugana n’umuntu.',
    'admin.personal_data.category_why.security':
        'Sesiyo, ibikoresho, passkeys n’ibimenyetso bituma kwinjira bitekanye.',
    'admin.personal_data.category_why.preferences':
        'Aho yabitse muri porogaramu n’amahitamo y’imenyesha ry’aho hafi.',
    'admin.personal_data.category_why.waitlist':
        'Ubushake umuntu yagaragaje mbere yo gutangiza.',
    'admin.personal_data.category_why.identity':
        'Ibisubizo bya KYC, indangamuntu n’igenzura ry’intonde bisabwa n’amategeko arwanya iyezandonke.',
    'admin.personal_data.category_why.money':
        'Ikofi, uburyo bwo kwishyura, ibyabikijwe n’igitabo cy’imari: inyandiko z’imari zisabwa n’amategeko.',
    'admin.personal_data.category_why.investments':
        "Ibyemewe gushorwa, inyandiko z'umwenda afite n’ishoramari ryikora: inyandiko z’isoko ry’imari n’imigabane.",
    'admin.personal_data.category_why.roles':
        'Inshingano z’umushoramari, iz’ubucuruzi n’iza Audit Partner, ubusabe n’impushya.',
    'admin.personal_data.category_why.consents':
        'Ibimenyetso by’amategeko, imiburo y’ingorane n’imenyesha umuntu yemeye.',
    'admin.personal_data.category_why.messages':
        'Ibirego n’ibyo twamubwiye, CMA ishobora gusaba kubona.',
    'admin.personal_data.category_why.activity':
        'Inyandiko z’igenzura z’impinduka kuri konti.',
    'settings.personal_data.title': 'Amakuru yawe bwite',
    'settings.personal_data.description':
        'Saba kopi y’ibyo Rozine ikubikaho byose, cyangwa ko bisibwa. Tugusubiza mu minsi 30.',
    'settings.personal_data.export': 'Saba kopi y’amakuru yanjye',
    'settings.personal_data.download': 'Manura amakuru yanjye',
    'settings.personal_data.erasure': 'Saba ko amakuru yanjye asibwa',
    'settings.personal_data.erasure_title': 'Udusaba gusiba amakuru yawe?',
    'settings.personal_data.erasure_description':
        'Ishami ryubahiriza amategeko rifunga konti yawe rigasiba izina ryawe, ibyo winjiriramo, ibikoresho n’ibyo wahisemo, iyo nta kintu kikiri gukorwa kuri yo. Amategeko adutegeka kubika inyandiko z’umwirondoro, amafaranga n’ishoramari, ibyo wemeye n’ibirego mu myaka 10 nyuma yo gufunga. Andika ijambo ry’ibanga kugira ngo wohereze icyifuzo.',
    'settings.personal_data.erasure_submit': 'Ohereza icyifuzo cyo gusiba',
    'settings.personal_data.list': 'Ibyo wasabye',
    'settings.personal_data.kind.export': 'Kopi y’amakuru yawe',
    'settings.personal_data.kind.erasure': 'Gusiba amakuru yawe',
    'settings.personal_data.status.received':
        'Byakiriwe. Tuzagusubiza bitarenze {date}.',
    'settings.personal_data.status.ready':
        'Biteguye. Yimanure bitarenze {date}.',
    'settings.personal_data.status.erased':
        'Byakozwe. Inyandiko zisabwa n’amategeko zibikwa kugeza {date}.',
    'settings.personal_data.status.refused':
        'Ntitwashoboye gukora iki cyifuzo:',
};

export default rw;
