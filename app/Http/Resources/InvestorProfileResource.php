<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * `InvestorProfileProps` (MVP-INVESTOR-SCR-11) for the web page. It shapes the account and the facts
 * `GetInvestorProfile` read and adds real routes only, with a link for each of the design's menu
 * rows. Personal information is read-only: name and email from the account, the approved identity
 * document already masked; phone, country and street address are not collected, so they are null
 * (the profile shows the country as unknown until one is captured). The security
 * center reports two-factor sign-in and opens the account's security settings, where the password
 * and two-factor are managed. Linked accounts are the wallet's verified funding methods. Where an
 * account can be verified, the section offers the link form with its banks and an unlink action
 * on each account; elsewhere neither is offered. Statements lists a monthly wallet
 * statement for each month with wallet activity, opening the wallet statement PDF for that month; a
 * month not yet over is marked open. There is no annual summary yet. Rozine Plus has no approved
 * content yet and shows its empty state. On the Terms, Privacy Notice or Disclaimers section,
 * `legal_document` is that document's current wording, read in place; elsewhere it is null. The
 * help center's support chat is real: it lists the Investor's complaints with their reference, clocks and
 * conversation (BRS v2.0 CMP-R03), offers a reply on each one not yet resolved, and opens a new one. The verification link opens the
 * verification flow, or the verified page once the identity is verified. On the Automatic investing
 * section (Auto-Deploy for an institution, BRS v4.1 INV-R04), `automation` holds the settings in force,
 * the sectors to choose from, "Get my money back" and the newest automatic commitments; elsewhere null.
 */
class InvestorProfileResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var array{section: string, legal_document: array{key: string, title: string, version: string, sha256: string, html: string}|null, name: string, email: string, member_since: string, kyc: string, investor_type: string, methods: list<array<string, mixed>>, document: array{id_type: string, id_number: string}|null, two_factor: bool, login_alerts: bool, statement_months: list<string>, complaints: list<array{id: string, reference: string, status: string, opened_at: string, acknowledge_by: string, resolve_by: string, messages: list<array<string, mixed>>}>, linkable: bool, banks: list<array{code: string, name: string}>, automation?: array<string, mixed>|null, nearby?: array{enabled: bool, wording_version: string, given_at: string|null}|null} $data */
        $data = $this->resource;
        $verified = $data['kyc'] === 'verified';
        $profile = fn (array $query = []): array => self::link('investor.profile', $query);

        return ['section' => $data['section'], 'legal_document' => $data['legal_document'],
            'identity' => ['name' => $data['name'], 'email' => $data['email'], 'investor_type' => $data['investor_type'], 'kyc' => $data['kyc'],
                'member_since' => $data['member_since']],
            'personal' => ['name' => $data['name'], 'email' => $data['email'], 'phone' => null, 'id_type' => $data['document']['id_type'] ?? null,
                'id_number' => $data['document']['id_number'] ?? null, 'country' => null, 'address' => null],
            'security' => ['two_factor' => $data['two_factor'], 'login_alerts' => $data['login_alerts'],
                'update_login_alerts' => ['url' => route('login-alerts.update', [], false), 'method' => 'put']],
            'linked' => ['accounts' => array_map(fn (array $method): array => [...$method, 'verified' => true, 'unlink' => $data['linkable']
                ? ['url' => route('investor.profile.unlink', ['method' => $method['id']], false), 'method' => 'post'] : null], $data['methods']), 'banks' => $data['banks']],
            'support' => ['open' => ['url' => route('investor.complaints.store', [], false), 'method' => 'post'],
                'complaints' => array_map(fn (array $complaint): array => [...$complaint, 'reply' => $complaint['status'] === 'resolved' ? null
                    : ['url' => route('investor.complaints.reply', ['complaint' => $complaint['id']], false), 'method' => 'post']], $data['complaints'])],
            // BRS v4.1 INV-R11: each standby still waiting can be cancelled in one tap.
            'automation' => ($data['automation'] ?? null) === null ? null : [...$data['automation'],
                'standby' => array_map(fn (array $standby): array => [...$standby, 'cancel' => ['url' => route('investor.profile.standby_cancel', ['standby' => $standby['id']], false),
                    'method' => 'post']], $data['automation']['standby'] ?? [])],
            // BRS v4.1 MAP-R04: the nearby alerts switch, on Profile › Notifications only.
            'nearby' => ($data['nearby'] ?? null) === null ? null : [...$data['nearby'],
                'save' => ['url' => route('investor.nearby.choose', [], false), 'method' => 'put'],
                'locations' => ['url' => route('investor.nearby.locations', [], false), 'method' => 'get']],
            'statements' => ['annual' => null, 'monthly' => array_map(fn (string $month): array => self::monthly($month), $data['statement_months'])],
            'links' => ['deals' => self::link('investor.deals'), 'portfolio' => self::link('investor.portfolio'), 'market' => self::link('investor.market'), 'cart' => self::link('investor.cart'), 'profile' => $profile(),
                'wallet' => $verified ? self::link('investor.wallet') : null, 'notifications' => null, 'launcher' => self::link('dashboard'),
                'overview' => $profile(), 'personal' => $profile(['section' => 'personal']), 'plan' => $profile(['section' => 'plan']),
                'security' => $profile(['section' => 'security']), 'linked' => $profile(['section' => 'linked']), 'statements' => $profile(['section' => 'statements']),
                'help' => $profile(['section' => 'help']), 'terms' => $profile(['section' => 'terms']), 'privacy' => $profile(['section' => 'privacy']),
                'disclaimers' => $profile(['section' => 'disclaimers']),
                'automation' => $profile(['section' => 'automation']), 'alerts' => $profile(['section' => 'alerts']), 'verification' => self::link($verified ? 'investor.verified' : 'investor.verification'),
                'security_settings' => self::link('security.edit')],
            'actions' => ['link_account' => $data['linkable'] ? ['url' => route('investor.profile.link', [], false), 'method' => 'post'] : null, 'logout' => ['url' => route('logout', [], false), 'method' => 'post'],
                'save_automation' => ['url' => route('investor.profile.automation', [], false), 'method' => 'post']]];
    }

    /**
     * One monthly statement: the wallet statement PDF for that calendar month.
     *
     * @return array{period: string, kind: 'monthly', complete: bool, link: array{url: string, method: 'get'}}
     */
    private static function monthly(string $month): array
    {
        $first = CarbonImmutable::parse($month, (string) config('app.timezone'));

        return ['period' => $first->toDateString(), 'kind' => 'monthly', 'complete' => $first->endOfMonth()->isPast(),
            'link' => self::link('investor.wallet.statement', ['format' => 'pdf', 'from' => $first->toDateString(), 'to' => $first->endOfMonth()->toDateString()])];
    }

    /**
     * @param  array<string, string>  $query
     * @return array{url: string, method: 'get'}
     */
    private static function link(string $name, array $query = []): array
    {
        return ['url' => route($name, $query, false), 'method' => 'get'];
    }
}
