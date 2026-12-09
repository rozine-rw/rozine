<?php

declare(strict_types=1);

namespace App\Infrastructure\Identity;

use App\Application\Identity\Contracts\PartyNotices;
use App\Domain\Identity\PartyNoticeKind;
use App\Models\PartyNotice;
use App\Models\PartyNoticeDelivery;
use App\Models\User;
use App\Notifications\Account\NewDeviceSignIn;
use App\Notifications\Account\OnboardingUpdate;
use App\Notifications\Account\PlatformAnnouncement;
use App\Notifications\Auditor\AccreditationDecided;
use App\Notifications\Auditor\AuditJobType;
use App\Notifications\Auditor\JobOffered;
use App\Notifications\Business\ApplicationDecided;
use App\Notifications\Business\ApplicationOutcome;
use App\Notifications\Business\RaiseExpired as BusinessRaiseExpired;
use App\Notifications\Business\ReportingWindowOpen;
use App\Notifications\Investor\FlashAuditRedFlag;
use App\Notifications\Investor\InvestmentConfirmed;
use App\Notifications\Investor\PurchaseConfirmed;
use App\Notifications\Investor\RaiseExpired;
use App\Notifications\Investor\ReportPublished;
use App\Notifications\Investor\ResaleUpdate;
use App\Notifications\Investor\VerificationDecided;
use App\Notifications\Investor\WalletTransfer;
use App\Notifications\Investor\WalletTransferCompleted;
use App\Notifications\RozineMail;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use stdClass;
use Throwable;

/**
 * Notices in `party_notices`, receipts in `party_notice_deliveries`. The in-app receipt is written
 * with the notice; an e-mailed kind goes to each named account (by default the Party's own) once
 * the event commits, and each send leaves a `sent` or `failed` receipt.
 *
 * @phpstan-import-type Inbox from PartyNotices
 * @phpstan-import-type Delivery from PartyNotices
 */
final readonly class EloquentPartyNotices implements PartyNotices
{
    public function record(string $partyId, PartyNoticeKind $kind, array $facts, string $eventKey, ?array $mailTo = null, array $items = []): void
    {
        $notice = new PartyNotice;
        $notice->forceFill(['party_id' => $partyId, 'kind' => $kind->value, 'event_key' => $eventKey, 'facts' => $items === [] ? $facts : [...$facts, 'items' => $items],
            'created_at' => now('UTC')]);
        $inserted = PartyNotice::query()->insertOrIgnore([...$notice->getAttributes(), 'id' => $notice->newUniqueId()]);
        if ($inserted === 0) {
            return;
        }
        $id = (string) PartyNotice::query()->where('event_key', $eventKey)->value('id');
        $this->receipt($id, 'in_app', null, 'delivered', null);
        if ($kind->mailed()) {
            DB::afterCommit(fn () => $this->mail($id, $mailTo ?? $this->accounts($partyId), $this->message($kind, $facts, $items)));
        }
    }

    public function recordForAccount(int $userId, PartyNoticeKind $kind, array $facts, string $eventKey): void
    {
        $partyId = User::query()->whereKey($userId)->value('party_id');
        if (is_string($partyId)) {
            DB::transaction(fn () => $this->record($partyId, $kind, $facts, $eventKey));
        }
    }

    public function inbox(int $userId, int $limit): array
    {
        return $this->listed($this->owned($userId), $limit);
    }

    public function unread(int $userId): int
    {
        return $this->owned($userId)->whereNull('read_at')->count();
    }

    public function markRead(int $userId, ?string $noticeId): int
    {
        return $this->read($this->owned($userId), $noticeId);
    }

    public function partyInbox(string $partyId, int $limit): array
    {
        return $this->listed($this->held($partyId), $limit);
    }

    public function deliveries(?string $search, ?string $before, int $limit): array
    {
        $person = DB::table('users')->select('name')->whereColumn('users.party_id', 'party_notices.party_id')->orderBy('users.id')->limit(1);
        $rows = DB::table('party_notice_deliveries')->join('party_notices', 'party_notices.id', '=', 'party_notice_deliveries.party_notice_id')
            ->leftJoin('users', 'users.id', '=', 'party_notice_deliveries.user_id')
            ->leftJoin('business_profiles', 'business_profiles.entity_party_id', '=', 'party_notices.party_id')
            ->select(['party_notice_deliveries.id', 'party_notices.kind', 'party_notice_deliveries.channel', 'party_notice_deliveries.status',
                'party_notice_deliveries.created_at', 'users.name as mailed', 'business_profiles.id as business'])
            ->selectRaw("business_profiles.profile->>'name' as business_name")->selectSub($person, 'person')
            ->when($before !== null, fn ($query) => $query->where('party_notice_deliveries.id', '<', $before))
            ->when($search !== null, function ($query) use ($search, $person): void {
                $like = '%'.addcslashes(mb_strtolower($search), '%_\\').'%';
                $filed = array_values(array_map(fn (PartyNoticeKind $kind): string => $kind->value, array_filter(PartyNoticeKind::cases(),
                    fn (PartyNoticeKind $kind): bool => str_contains($kind->category(), mb_strtolower($search)))));
                $query->where(fn ($match) => $match->whereRaw('lower(party_notices.kind) like ?', [$like])->orWhereIn('party_notices.kind', $filed)
                    ->orWhereRaw('lower(users.name) like ?', [$like])
                    ->orWhereRaw("lower(business_profiles.profile->>'name') like ?", [$like])
                    ->orWhereRaw('lower(('.$person->toSql().')) like ?', [$like]));
            })
            ->orderByDesc('party_notice_deliveries.id')->limit(max(1, min(100, $limit)))->get();

        $deliveries = [];
        foreach ($rows as $row) {
            $deliveries[] = $this->delivery($row);
        }

        return $deliveries;
    }

    public function partyUnread(string $partyId): int
    {
        return $this->held($partyId)->whereNull('read_at')->count();
    }

    public function markPartyRead(string $partyId, ?string $noticeId): int
    {
        return $this->read($this->held($partyId), $noticeId);
    }

    /** @return Delivery */
    private function delivery(stdClass $row): array
    {
        return ['id' => (string) $row->id, 'kind' => (string) $row->kind, 'channel' => $row->channel === 'mail' ? 'mail' : 'in_app',
            'status' => match ($row->status) {
                'sent' => 'sent', 'failed' => 'failed', default => 'delivered'
            },
            // A person's notice names the person, even when a business profile shares their party (a sole trader, QA #897);
            // only a notice to a business's own party, which no person holds, names the business.
            'recipient' => (string) ($row->mailed ?? $row->person ?? $row->business_name ?? ''),
            'recipient_kind' => $row->mailed === null && $row->person === null && $row->business !== null ? 'business' : 'person',
            'delivered_at' => CarbonImmutable::parse((string) $row->created_at)->utc()->toIso8601String()];
    }

    /**
     * @param  Builder<PartyNotice>  $notices
     * @return Inbox
     */
    private function listed(Builder $notices, int $limit): array
    {
        $page = (clone $notices)->orderByDesc('created_at')->orderByDesc('id')->limit($limit)->get();

        return ['unread' => (clone $notices)->whereNull('read_at')->count(), 'notices' => array_values($page->map(fn (PartyNotice $notice): array => [
            'id' => $notice->id, 'kind' => $notice->kind, 'facts' => $notice->facts,
            'created_at' => $notice->created_at->toIso8601String(), 'read' => $notice->read_at !== null])->all())];
    }

    /** @param  Builder<PartyNotice>  $notices */
    private function read(Builder $notices, ?string $noticeId): int
    {
        $query = $notices->whereNull('read_at');

        return ($noticeId === null ? $query : $query->whereKey($noticeId))->update(['read_at' => now('UTC')->format('Y-m-d H:i:s.u')]);
    }

    /** @return Builder<PartyNotice> */
    private function owned(int $userId): Builder
    {
        return PartyNotice::query()->where('party_id', User::query()->whereKey($userId)->whereNotNull('party_id')->select('party_id'));
    }

    /** @return Builder<PartyNotice> */
    private function held(string $partyId): Builder
    {
        return PartyNotice::query()->where('party_id', $partyId);
    }

    /** @return list<int> */
    private function accounts(string $partyId): array
    {
        return array_values(array_map(intval(...), User::query()->where('party_id', $partyId)->orderBy('id')->pluck('id')->all()));
    }

    /**
     * @param  array<string, string>  $facts
     * @param  list<array{label: string, note: string}>  $items
     */
    private function message(PartyNoticeKind $kind, array $facts, array $items): RozineMail
    {
        return match ($kind) {
            PartyNoticeKind::NewDevice => new NewDeviceSignIn($facts['device'], CarbonImmutable::parse($facts['signed_in_at']), route('security.edit')),
            PartyNoticeKind::RaiseRefunded => new RaiseExpired($facts['business'], $facts['amount'], route('investor.wallet')),
            PartyNoticeKind::ReportPublished => new ReportPublished($facts['business'], CarbonImmutable::parse($facts['period'].'-01')->format('F Y'),
                $facts['partner'], route('investor.portfolio')),
            PartyNoticeKind::FlashAuditRedFlag => new FlashAuditRedFlag($facts['business'], $facts['outcome'], route('investor.portfolio')),
            PartyNoticeKind::CommitmentConfirmed => new PurchaseConfirmed($facts['business'], $facts['amount'], (int) $facts['units'], $facts['fee_tier'],
                (int) $facts['fee_rate_bps'], $facts['reference'], route('investor.commitments.show', ['commitment' => $facts['commitment_id']])),
            PartyNoticeKind::HoldingIssued => new InvestmentConfirmed($facts['business'], $facts['amount'], (int) $facts['units'], $facts['expected_return'],
                $facts['maturity_value'], CarbonImmutable::parse($facts['maturity_date'], 'Africa/Kigali'), $facts['reference'],
                route('investor.holdings.show', ['holding' => $facts['holding_id']])),
            PartyNoticeKind::BusinessRaiseExpired => new BusinessRaiseExpired($facts['business'], $facts['target'], $facts['committed'],
                route('business.campaigns.show', ['business' => $facts['business_id'], 'campaign' => $facts['campaign_id']])),
            PartyNoticeKind::BusinessReportingWindowOpen => new ReportingWindowOpen($facts['business'], CarbonImmutable::parse($facts['period'].'-01')->format('F Y'),
                CarbonImmutable::parse($facts['closes_at'])->setTimezone('Africa/Kigali'), route('business.audit-prep', ['business' => $facts['business_id']])),
            PartyNoticeKind::BusinessApplicationApproved => new ApplicationDecided(ApplicationOutcome::Approved, $facts['business'], $facts['amount'],
                (int) $facts['term_months'], route('business.applications.publish.show', ['business' => $facts['business_id'], 'application' => $facts['application_id']])),
            PartyNoticeKind::BusinessApplicationClosed => new ApplicationDecided(ApplicationOutcome::Closed, $facts['business'], $facts['amount'],
                (int) $facts['term_months'], route('business.show', ['business' => $facts['business_id']]), self::closure($facts['reason'])),
            PartyNoticeKind::WithdrawalSent => new WalletTransferCompleted(WalletTransfer::Withdrawal, $facts['received'], $facts['account'],
                $facts['reference'], $facts['available'], CarbonImmutable::parse($facts['completed_at']), route('investor.wallet')),
            PartyNoticeKind::AuditorAccreditationApproved => AccreditationDecided::approved(route('auditor.profile')),
            PartyNoticeKind::AuditorAccreditationRejected => AccreditationDecided::rejected($facts['reason'], route('auditor.profile')),
            PartyNoticeKind::AuditorJobOffered => new JobOffered(AuditJobType::from($facts['type']), $facts['business'], $facts['location'],
                CarbonImmutable::parse($facts['accept_by']), route('auditor.jobs.index')),
            PartyNoticeKind::VerificationApproved => isset($facts['purpose'])
                ? VerificationDecided::approvedFor($facts['purpose'], route('dashboard'))
                : VerificationDecided::approved(route('investor.deals')),
            PartyNoticeKind::VerificationSubmitted => OnboardingUpdate::kycReceived(route('dashboard')),
            PartyNoticeKind::RoleApplicationSubmitted => OnboardingUpdate::roleReceived(self::role($facts), $facts['company'] ?? null, route('dashboard')),
            PartyNoticeKind::RoleApplicationReturned => OnboardingUpdate::roleReturned(self::role($facts), $facts['company'] ?? null, $facts['note'] ?? '',
                $items, route('role-application.show')),
            PartyNoticeKind::RoleApplicationApproved => OnboardingUpdate::roleApproved(self::role($facts), $facts['company'] ?? null, route('dashboard')),
            PartyNoticeKind::ListingCancelled => ResaleUpdate::listingCancelled($facts['title'], $facts['units'], $facts['reason'], $facts['by'] === 'halt',
                route('investor.market'), ($facts['scope'] ?? 'note') === 'market'),
            PartyNoticeKind::ReservationReleased => ResaleUpdate::reservationReleased($facts['title'], $facts['units'], $facts['reason'], route('investor.market'),
                ($facts['scope'] ?? 'note') === 'market'),
            PartyNoticeKind::ResaleReopened => ResaleUpdate::reopened($facts['title'], $facts['reason'], route('investor.market')),
            PartyNoticeKind::Announcement => new PlatformAnnouncement($facts['subject'], $facts['body'], route('dashboard')),
            PartyNoticeKind::BudgetReminder => new PlatformAnnouncement(__('Top up for your :month investing budget', ['month' => $facts['month_name']]),
                __('Your monthly investing budget is RWF :budget. So far this month RWF :received has reached your wallet and RWF :due of payouts are still due, so add RWF :gap to reach it. Automatic investing places everything in your main wallet, whatever the budget.',
                    ['budget' => number_format((int) $facts['budget']), 'received' => number_format((int) $facts['received']), 'due' => number_format((int) $facts['due']),
                        'gap' => number_format((int) $facts['gap'])]), route('investor.wallet')),
            PartyNoticeKind::RoleApplicationRejected => OnboardingUpdate::roleRejected(self::role($facts), $facts['company'] ?? null, $facts['note'] ?? '', route('dashboard')),
            default => VerificationDecided::rejected($facts['reason'], route('investor.verification'), $items),
        };
    }

    /** Why an application closed, as the e-mail words it (#820). */
    private static function closure(string $reason): string
    {
        return match ($reason) {
            'AUTHORITY_CHANGED' => __('the people who sign for the business changed after it was signed'),
            'TERMS_CHANGED' => __('Rozine\'s terms changed after it was signed'),
            'ENGINE_GATE_FAILED' => __('its offer no longer passes the published checks'),
            'SIGNATURES_REQUIRED' => __('its signatures no longer bind the offer'),
            default => __('its offer is no longer current because the figures it was based on changed'),
        };
    }

    /**
     * The role an application notice is about.
     *
     * @param  array<string, string>  $facts
     * @return 'business'|'auditor'|'institution'
     */
    private static function role(array $facts): string
    {
        return match ($facts['role'] ?? '') {
            'auditor' => 'auditor',
            'institution' => 'institution',
            default => 'business',
        };
    }

    /**
     * Sends only for a notice that committed: a callback can outlive a commit that failed at its
     * deferred constraints, and must neither e-mail that event nor fail the next one.
     *
     * @param  list<int>  $accounts
     */
    private function mail(string $noticeId, array $accounts, RozineMail $message): void
    {
        if (! PartyNotice::query()->whereKey($noticeId)->exists()) {
            return;
        }
        foreach (User::query()->whereKey($accounts)->orderBy('id')->get() as $user) {
            try {
                $user->notifyNow($message);
                $this->receipt($noticeId, 'mail', $user->id, 'sent', null);
            } catch (Throwable $failure) {
                report($failure);
                $this->receipt($noticeId, 'mail', $user->id, 'failed', mb_substr($failure::class, 0, 200));
            }
        }
    }

    private function receipt(string $noticeId, string $channel, ?int $userId, string $status, ?string $detail): void
    {
        (new PartyNoticeDelivery)->forceFill(['party_notice_id' => $noticeId, 'channel' => $channel, 'user_id' => $userId,
            'status' => $status, 'detail' => $detail, 'created_at' => now('UTC')])->save();
    }
}
