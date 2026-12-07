<?php

declare(strict_types=1);

namespace App\Infrastructure\Operations;

use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Identity\Contracts\PartyNotices;
use App\Application\Operations\Contracts\Broadcasts;
use App\Application\Operations\Contracts\OperationJournal;
use App\Domain\Identity\PartyNoticeKind;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\OperationResult;
use App\Models\Broadcast;
use Carbon\CarbonImmutable;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Broadcasts journalled as `messaging.broadcast`, so a replay of one request id sends once. A
 * broadcast reaches the Parties in its audience when it was sent: everyone with an open account,
 * the Parties holding that role, or the one account staff named by its email. Each gets one `platform.announcement` notice, keyed by the
 * broadcast and the Party, so a delivery that runs twice records nothing new.
 *
 * @phpstan-import-type BroadcastResult from Broadcasts
 */
final readonly class EloquentBroadcasts implements Broadcasts
{
    private const array AUDIENCES = ['everyone', 'investor', 'business', 'auditor', 'account'];

    public function __construct(private AuthorizeStaffPermission $staff, private OperationJournal $journal, private PartyNotices $notices) {}

    public function send(int $staffUserId, string $audience, string $subject, string $body, string $reason, string $requestId, ?string $recipient = null): array
    {
        try {
            return DB::transaction(fn (): array => $this->staff->handle($staffUserId, 'messaging.broadcast', function () use ($staffUserId, $audience, $subject, $body, $reason, $requestId, $recipient): array {
                $recorded = $this->journal->execute('staff:'.$staffUserId, $staffUserId, 'messaging.broadcast', $requestId, 'platform', 'broadcasts',
                    ['audience' => $audience, 'recipient' => $recipient, 'subject' => $subject, 'body' => $body, 'reason' => $reason], function (): void {},
                    fn (string $operationId): OperationResult => $this->record($staffUserId, $audience, $recipient, trim($subject), trim($body), trim($reason), $operationId));

                return ['status' => (string) $recorded['status'], 'code' => (string) $recorded['code'], 'data' => (array) $recorded['data']];
            }), 3);
        } catch (CommandRejection $rejection) {
            return ['status' => 'rejected', 'code' => $rejection->reason, 'data' => []];
        }
    }

    public function recent(int $limit): array
    {
        return array_values(Broadcast::query()->leftJoin('users', 'users.id', '=', 'broadcasts.actor_user_id')->orderByDesc('broadcasts.created_at')->orderByDesc('broadcasts.id')
            ->limit($limit)->get(['broadcasts.*', 'users.name AS actor_name',
                DB::raw('(SELECT r.name FROM users r WHERE r.party_id = broadcasts.recipient_party_id ORDER BY r.closed_at NULLS FIRST, r.id LIMIT 1) AS recipient_name')])
            ->map(fn (Broadcast $broadcast): array => ['id' => $broadcast->id, 'audience' => self::audience($broadcast),
                'recipient' => $broadcast->recipient_party_id === null ? null : (string) $broadcast->getAttribute('recipient_name'), 'subject' => $broadcast->subject,
                'body' => $broadcast->body, 'reason' => $broadcast->reason, 'actor' => (string) $broadcast->getAttribute('actor_name'),
                'sent_at' => $broadcast->created_at->utc()->toIso8601String(), 'recipients' => $broadcast->recipients,
                'delivered' => DB::table('party_notices')->where('kind', PartyNoticeKind::Announcement->value)
                    ->where('event_key', 'like', 'broadcast:'.$broadcast->id.':%')->count()])->all());
    }

    public function audienceSizes(): array
    {
        $now = CarbonImmutable::now('UTC');
        $size = fn (string $audience): int => $this->recipients($audience, null, $now)->count();

        return ['everyone' => $size('everyone'), 'investor' => $size('investor'), 'business' => $size('business'), 'auditor' => $size('auditor')];
    }

    public function deliver(int $limit): int
    {
        $sent = 0;
        foreach (Broadcast::query()->orderBy('created_at')->orderBy('id')->get() as $broadcast) {
            $waiting = $this->recipients($broadcast->audience, $broadcast->recipient_party_id, $broadcast->created_at)
                ->whereNotExists(fn (Builder $notices): Builder => $notices->selectRaw('1')->from('party_notices')
                    ->whereRaw("party_notices.event_key = 'broadcast:' || ? || ':' || recipients.party_id", [$broadcast->id]))
                ->orderBy('party_id')->limit($limit - $sent)->pluck('party_id');
            foreach ($waiting as $partyId) {
                DB::transaction(fn () => $this->notices->record((string) $partyId, PartyNoticeKind::Announcement,
                    ['subject' => $broadcast->subject, 'body' => $broadcast->body], 'broadcast:'.$broadcast->id.':'.$partyId));
                $sent++;
            }
            if ($sent >= $limit) {
                break;
            }
        }

        return $sent;
    }

    private function record(int $staffUserId, string $audience, ?string $recipient, string $subject, string $body, string $reason, string $operationId): OperationResult
    {
        $partyId = $audience !== 'account' ? null : DB::table('users')->whereRaw('lower(email) = ?', [mb_strtolower(trim((string) $recipient))])
            ->whereNull('closed_at')->whereNotNull('party_id')->value('party_id');
        match (true) {
            $reason === '' => throw new CommandRejection('REASON_REQUIRED', 422),
            ! in_array($audience, self::AUDIENCES, true) => throw new CommandRejection('AUDIENCE_INVALID', 422),
            $audience === 'account' && $partyId === null => throw new CommandRejection('RECIPIENT_NOT_FOUND', 422),
            $subject === '' || mb_strlen($subject) > 120 => throw new CommandRejection('SUBJECT_REQUIRED', 422),
            $body === '' || mb_strlen($body) > 2000 => throw new CommandRejection('BODY_REQUIRED', 422),
            default => null,
        };
        $at = CarbonImmutable::now('UTC')->startOfSecond();
        $broadcast = new Broadcast;
        $partyId = $partyId === null ? null : (string) $partyId;
        $broadcast->forceFill(['id' => strtolower((string) Str::ulid()), 'audience' => $audience, 'recipient_party_id' => $partyId, 'subject' => $subject, 'body' => $body,
            'reason' => $reason, 'recipients' => $this->recipients($audience, $partyId, $at)->count(), 'actor_user_id' => $staffUserId, 'operation_id' => $operationId, 'created_at' => $at])->save();

        return new OperationResult('BROADCAST_SENT', ['broadcast_id' => $broadcast->id, 'recipients' => $broadcast->recipients], 1);
    }

    /**
     * The Parties a broadcast to this audience reaches, as of when it was sent, as a `recipients`
     * subquery of distinct `party_id`: for one account, just its Party.
     */
    private function recipients(string $audience, ?string $partyId, CarbonImmutable $at): Builder
    {
        $parties = match ($audience) {
            'account' => DB::table('parties')->where('id', (string) $partyId)->select('id AS party_id'),
            'everyone' => DB::table('users')->whereNotNull('party_id')->whereNull('closed_at')->where('created_at', '<=', $at)->distinct()->select('party_id'),
            default => DB::table('role_memberships')->where('role', $audience)->where('status', 'active')->where('created_at', '<=', $at)->distinct()->select('party_id'),
        };

        return DB::query()->fromSub($parties, 'recipients');
    }

    /**
     * The table's check holds the audience to these five.
     *
     * @return 'everyone'|'investor'|'business'|'auditor'|'account'
     */
    private static function audience(Broadcast $broadcast): string
    {
        /** @var 'everyone'|'investor'|'business'|'auditor'|'account' $audience */
        $audience = $broadcast->audience;

        return $audience;
    }
}
