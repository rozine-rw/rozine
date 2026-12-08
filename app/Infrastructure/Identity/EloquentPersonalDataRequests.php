<?php

declare(strict_types=1);

namespace App\Infrastructure\Identity;

use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Identity\Contracts\AccountClosures;
use App\Application\Identity\Contracts\PersonalDataRequests;
use App\Domain\Identity\PersonalDataInventory;
use App\Models\ComplaintMessage;
use App\Models\InvestorVerification;
use App\Models\PersonalDataRequest;
use App\Models\PersonalDataRequestOutcome;
use App\Models\RoleApplication;
use App\Models\User;
use App\Notifications\Account\PersonalDataAnswered;
use Carbon\CarbonImmutable;
use Closure;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;

/**
 * The personal-data requests adapter (BRS v4.2 OD-33). A request and its one outcome are rows that
 * are never changed; the outcome row's uniqueness is what stops a request being answered twice.
 * A deletion runs in one transaction: it refuses while the account still has open items (money,
 * notes being repaid, a live raise, an open audit), closes the account the way its holder would,
 * then erases every category the inventory marks erasable. Kept records are untouched and stay
 * until their retention ends. The person is e-mailed once the outcome is committed.
 *
 * @phpstan-import-type Result from PersonalDataRequests
 * @phpstan-import-type PersonRequest from PersonalDataRequests
 * @phpstan-import-type QueueRequest from PersonalDataRequests
 */
final class EloquentPersonalDataRequests implements PersonalDataRequests
{
    private const PERMISSION = 'personal_data.handle';

    /** The longest refusal reason, in characters. */
    public const REASON_MAX_LENGTH = 2000;

    /** The longest note Compliance may log with a request, in characters. */
    public const NOTE_MAX_LENGTH = 2000;

    /** The name an erased account keeps. */
    public const ERASED_NAME = 'Deleted account';

    public function __construct(private AuthorizeStaffPermission $staff, private AccountClosures $closures) {}

    public function forPerson(int $userId): array
    {
        return array_map(function (PersonalDataRequest $request): array {
            $outcome = $request->outcome;

            return ['id' => $request->id, 'reference' => PersonalDataInventory::reference($request->id), 'kind' => $request->kind,
                'status' => self::status($request), 'received_at' => $request->created_at->toIso8601String(), 'due_at' => $request->due_at->toIso8601String(),
                'answered_at' => $outcome?->created_at->toIso8601String(), 'reason' => $outcome?->reason,
                'copy_until' => self::copyUntil($request)?->toIso8601String(), 'kept_until' => self::keptUntil($outcome)];
        }, PersonalDataRequest::query()->with('outcome')->where('user_id', $userId)->orderByDesc('created_at')->orderByDesc('id')->get()->all());
    }

    public function open(int $userId, string $kind, string $requestId): array
    {
        return DB::transaction(function () use ($userId, $kind, $requestId): array {
            $user = User::query()->lockForUpdate()->findOrFail($userId);
            if ($user->isClosed()) {
                return self::rejected('ACCOUNT_CLOSED');
            }

            return $this->record($user, $kind, 'in_app', null, null, $requestId);
        });
    }

    public function log(int $staffId, string $email, string $kind, ?string $note, string $requestId): array
    {
        $note = $note === null || trim($note) === '' ? null : trim($note);
        if ($note !== null && mb_strlen($note) > self::NOTE_MAX_LENGTH) {
            return self::rejected('NOTE_TOO_LONG');
        }

        return DB::transaction(fn (): array => $this->staff->handle($staffId, self::PERMISSION, function () use ($staffId, $email, $kind, $note, $requestId): array {
            $email = mb_strtolower(trim($email));
            $user = User::query()->lockForUpdate()->where(fn ($query) => $query->whereRaw('lower(email) = ?', [$email])->orWhereRaw('lower(closed_email) = ?', [$email]))
                ->orderBy('closed_at')->orderByDesc('id')->first();
            if ($user === null) {
                return self::rejected('PERSON_NOT_FOUND');
            }
            if (DB::table('staff_accounts')->where('user_id', $user->id)->exists()) {
                return self::rejected('PERSON_IS_STAFF');
            }

            return $this->record($user, $kind, 'staff', $staffId, $note, $requestId);
        }));
    }

    public function queue(int $staffId): array
    {
        $this->staff->check($staffId, self::PERMISSION);
        $requests = PersonalDataRequest::query()->with(['outcome', 'user'])->orderBy('created_at')->orderBy('id')->get();
        $names = User::query()->whereKey($requests->flatMap(fn (PersonalDataRequest $request): array => array_filter([$request->logged_by_user_id,
            $request->outcome?->actor_user_id]))->unique()->values()->all())->pluck('name', 'id')->all();
        $now = CarbonImmutable::now('UTC');

        $rows = array_map(function (PersonalDataRequest $request) use ($names, $now): array {
            $outcome = $request->outcome;
            $status = self::status($request);
            $user = $request->user;
            /** @var array{erased?: list<string>, kept?: list<string>} $facts */
            $facts = $outcome?->facts ?? [];

            return ['id' => $request->id, 'reference' => PersonalDataInventory::reference($request->id), 'kind' => $request->kind, 'channel' => $request->channel,
                'status' => $status, 'person' => ['user_id' => $user->id, 'name' => $user->name, 'email' => $user->closed_email ?? $user->email, 'closed' => $user->isClosed()],
                'note' => $request->note, 'logged_by' => $request->logged_by_user_id === null ? null : ($names[$request->logged_by_user_id] ?? null),
                'received_at' => $request->created_at->toIso8601String(), 'due_at' => $request->due_at->toIso8601String(),
                'overdue' => $status === 'received' && $request->due_at->lessThanOrEqualTo($now),
                'answered_at' => $outcome?->created_at->toIso8601String(), 'answered_by' => $outcome === null ? null : ($names[$outcome->actor_user_id] ?? null),
                'reason' => $outcome?->reason, 'kept_until' => self::keptUntil($outcome), 'erased' => $facts['erased'] ?? [], 'kept' => $facts['kept'] ?? [],
                'blockers' => $status === 'received' && $request->kind === 'erasure' ? array_values($this->closures->standing($user->id)['blockers']) : []];
        }, $requests->all());
        usort($rows, fn (array $a, array $b): int => [$a['status'] !== 'received', $a['status'] === 'received' ? $a['due_at'] : ''] <=> [$b['status'] !== 'received',
            $b['status'] === 'received' ? $b['due_at'] : '']);

        return $rows;
    }

    public function copyForStaff(int $staffId, string $id): array
    {
        $this->staff->check($staffId, self::PERMISSION);
        $request = PersonalDataRequest::query()->with('user')->findOrFail($id);

        return $this->copy($request->user, $request);
    }

    public function copyForPerson(int $userId): ?array
    {
        $now = CarbonImmutable::now('UTC');
        $request = PersonalDataRequest::query()->with(['outcome', 'user'])->where('user_id', $userId)->where('kind', 'export')
            ->whereHas('outcome', fn ($query) => $query->where('outcome', 'ready'))->orderByDesc('created_at')->orderByDesc('id')->first();
        $until = $request === null ? null : self::copyUntil($request);

        return $request === null || $until === null || $until->lessThanOrEqualTo($now) ? null : $this->copy($request->user, $request);
    }

    public function complete(int $staffId, string $id, string $requestId): array
    {
        return $this->answer($staffId, $id, $requestId, function (PersonalDataRequest $request, CarbonImmutable $at) use ($staffId, $requestId): array {
            if ($request->kind === 'export') {
                $until = $at->addDays(PersonalDataInventory::COPY_DAYS);
                $this->outcome($request, 'ready', null, ['copy_until' => $until->toIso8601String()], $staffId, $requestId, $at);
                $user = $request->user;
                $reference = PersonalDataInventory::reference($request->id);
                DB::afterCommit(fn () => $user->notifyNow(new PersonalDataAnswered('ready', $reference, route('profile.edit'), $until)));

                return self::completed('PERSONAL_DATA_COPY_READY', ['copy_until' => $until->toIso8601String()]);
            }

            return $this->erase($request, $staffId, $requestId, $at);
        });
    }

    public function refuse(int $staffId, string $id, string $reason, string $requestId): array
    {
        $reason = trim($reason);
        if ($reason === '') {
            return self::rejected('REASON_REQUIRED');
        }
        if (mb_strlen($reason) > self::REASON_MAX_LENGTH) {
            return self::rejected('REASON_TOO_LONG');
        }

        return $this->answer($staffId, $id, $requestId, function (PersonalDataRequest $request, CarbonImmutable $at) use ($staffId, $reason, $requestId): array {
            $this->outcome($request, 'refused', $reason, [], $staffId, $requestId, $at);
            $user = $request->user;
            $email = $user->closed_email ?? $user->email;
            $reference = PersonalDataInventory::reference($request->id);
            DB::afterCommit(fn () => Notification::route('mail', $email)->notifyNow(new PersonalDataAnswered('refused', $reference, route('profile.edit'), reason: $reason)));

            return self::completed('PERSONAL_DATA_REQUEST_REFUSED', []);
        });
    }

    /**
     * Locks the request and answers it once. A replay of the same answer returns it again; any
     * other answer to a request already answered is refused.
     *
     * @param  Closure(PersonalDataRequest, CarbonImmutable): Result  $answer
     * @return Result
     */
    private function answer(int $staffId, string $id, string $requestId, Closure $answer): array
    {
        return DB::transaction(fn (): array => $this->staff->handle($staffId, self::PERMISSION, function () use ($id, $requestId, $answer): array {
            $request = PersonalDataRequest::query()->lockForUpdate()->find($id);
            if ($request === null) {
                return self::rejected('REQUEST_NOT_FOUND');
            }
            $outcome = PersonalDataRequestOutcome::query()->where('personal_data_request_id', $request->id)->first();
            if ($outcome !== null) {
                return $outcome->request_id === $requestId ? self::completed('PERSONAL_DATA_REQUEST_ANSWERED', ['outcome' => $outcome->outcome])
                    : self::rejected('REQUEST_ANSWERED');
            }

            return $answer($request->load('user'), CarbonImmutable::now('UTC'));
        }), 3);
    }

    /**
     * Closes the account (if its holder has not already) and erases every erasable category. The
     * account must have nothing open; the e-mail goes to the address it had, captured first.
     *
     * @return Result
     */
    private function erase(PersonalDataRequest $request, int $staffId, string $requestId, CarbonImmutable $at): array
    {
        $user = $request->user;
        if (DB::table('staff_accounts')->where('user_id', $user->id)->exists()) {
            return self::rejected('PERSON_IS_STAFF');
        }
        $reference = PersonalDataInventory::reference($request->id);
        $blockers = $user->isClosed() ? [] : $this->closures->close($user->id, 'Personal-data deletion request '.$reference);
        if ($blockers !== []) {
            return self::rejected('OPEN_ITEMS', ['blockers' => $blockers]);
        }
        $user->refresh();
        $email = (string) ($user->closed_email ?? $user->email);
        $closedAt = CarbonImmutable::instance($user->closed_at ?? $at)->utc();
        $until = CarbonImmutable::instance(PersonalDataInventory::keptUntil($closedAt));

        DB::table('sessions')->where('user_id', $user->id)->delete();
        DB::table('personal_access_tokens')->where('tokenable_type', $user->getMorphClass())->where('tokenable_id', $user->id)->delete();
        DB::table('passkeys')->where('user_id', $user->id)->delete();
        DB::table('account_devices')->where('user_id', $user->id)->delete();
        DB::table('role_bookmarks')->where('user_id', $user->id)->delete();
        DB::table('password_reset_tokens')->whereRaw('lower(email) = ?', [mb_strtolower($email)])->delete();
        DB::table('pulse_signups')->whereRaw('lower(contact) = ?', [mb_strtolower($email)])->delete();
        DB::table('nearby_alert_consents')->where('user_id', $user->id)->whereNull('withdrawn_at')->update(['withdrawn_at' => $at]);
        User::query()->whereKey($user->id)->update(['name' => self::ERASED_NAME, 'closed_email' => null, 'password' => Hash::make(Str::random(64)),
            'two_factor_secret' => null, 'two_factor_recovery_codes' => null, 'two_factor_confirmed_at' => null, 'remember_token' => null,
            'email_verified_at' => null, 'login_alerts' => false]);

        $facts = ['erased' => PersonalDataInventory::erased(), 'kept' => PersonalDataInventory::kept(), 'kept_until' => $until->toIso8601String(),
            'closed_at' => $closedAt->toIso8601String()];
        $this->outcome($request, 'erased', null, $facts, $staffId, $requestId, $at);
        DB::afterCommit(fn () => Notification::route('mail', $email)->notifyNow(new PersonalDataAnswered('erased', $reference, route('home'), $until)));

        return self::completed('PERSONAL_DATA_ERASED', ['kept_until' => $until->toIso8601String()]);
    }

    /** @return Result */
    private function record(User $user, string $kind, string $channel, ?int $staffId, ?string $note, string $requestId): array
    {
        $replay = PersonalDataRequest::query()->where('user_id', $user->id)->where('request_id', $requestId)->first();
        if ($replay !== null) {
            return $replay->kind === $kind ? self::completed('PERSONAL_DATA_REQUEST_RECEIVED', self::received($replay)) : self::rejected('IDEMPOTENCY_CONFLICT');
        }
        $open = PersonalDataRequest::query()->where('user_id', $user->id)->where('kind', $kind)->whereDoesntHave('outcome')->first();
        if ($open !== null) {
            return self::rejected('REQUEST_ALREADY_OPEN', self::received($open));
        }
        $at = CarbonImmutable::now('UTC');
        $request = new PersonalDataRequest;
        $request->forceFill(['user_id' => $user->id, 'kind' => $kind, 'channel' => $channel, 'logged_by_user_id' => $staffId, 'note' => $note,
            'request_id' => $requestId, 'due_at' => PersonalDataInventory::dueAt($at), 'created_at' => $at])->save();

        return self::completed('PERSONAL_DATA_REQUEST_RECEIVED', self::received($request));
    }

    /** @param array<string, mixed> $facts */
    private function outcome(PersonalDataRequest $request, string $outcome, ?string $reason, array $facts, int $staffId, string $requestId, CarbonImmutable $at): void
    {
        (new PersonalDataRequestOutcome)->forceFill(['personal_data_request_id' => $request->id, 'outcome' => $outcome, 'reason' => $reason,
            'facts' => $facts, 'actor_user_id' => $staffId, 'request_id' => $requestId, 'created_at' => $at])->save();
    }

    /**
     * Everything the inventory holds about the person, grouped by category. Secrets that would
     * let someone sign in or move money (password, two-factor and token hashes, provider payloads,
     * full account numbers) are never copied.
     *
     * @return array<string, mixed>
     */
    private function copy(User $user, PersonalDataRequest $request): array
    {
        $party = $user->party_id;
        $wallets = $party === null ? [] : DB::table('investor_wallets')->where('party_id', $party)->pluck('id')->all();
        $verifications = $party === null ? [] : DB::table('investor_verifications')->where('party_id', $party)->pluck('id')->all();

        $records = [
            'account' => ['user' => ['id' => $user->id, 'name' => $user->name, 'email' => $user->closed_email ?? $user->email,
                'email_verified_at' => $user->email_verified_at?->toIso8601String(), 'login_alerts' => $user->login_alerts,
                'created_at' => $user->created_at?->toIso8601String(), 'closed_at' => $user->closed_at?->toIso8601String(), 'closure_reason' => $user->closure_reason]],
            'security' => ['sessions' => self::byUser($user->id, 'sessions', ['ip_address', 'user_agent', 'last_activity']),
                'devices' => self::byUser($user->id, 'account_devices', ['label', 'created_at']),
                'passkeys' => self::byUser($user->id, 'passkeys', ['name', 'last_used_at', 'created_at']),
                'api_tokens' => self::rows(DB::table('personal_access_tokens')->where('tokenable_type', $user->getMorphClass())->where('tokenable_id', $user->id)
                    ->get(['name', 'last_used_at', 'expires_at', 'created_at'])),
                'two_factor_enabled' => $user->two_factor_confirmed_at !== null],
            'preferences' => ['role_bookmarks' => self::byUser($user->id, 'role_bookmarks', ['role', 'route']),
                'nearby_alert_consents' => self::byUser($user->id, 'nearby_alert_consents', ['wording_version', 'given_at', 'withdrawn_at'])],
            'waitlist' => ['signups' => self::rows(DB::table('pulse_signups')->whereRaw('lower(contact) = ?', [mb_strtolower((string) ($user->closed_email ?? $user->email))])
                ->get(['type', 'name', 'contact_method', 'contact', 'province', 'district', 'pledge_amount', 'created_at']))],
            'identity' => ['verifications' => self::models(InvestorVerification::class, 'party_id', $party, ['state']),
                'documents' => self::rows(DB::table('investor_verification_documents')->whereIn('investor_verification_id', $verifications)
                    ->get(['slot', 'media_type', 'size_bytes', 'created_at'])),
                'screening' => self::byParty($party, 'screening_cases', ['source', 'list', 'opened_at'])],
            'money' => ['wallets' => self::byParty($party, 'investor_wallets', ['id', 'currency', 'created_at']),
                'payment_methods' => self::byParty($party, 'investor_funding_methods', ['kind', 'label', 'masked', 'verified_at', 'revoked_at', 'created_at']),
                'deposits' => self::byParty($party, 'wallet_deposit_intents', ['amount', 'fee', 'credited', 'currency', 'provider', 'created_at']),
                'ledger' => self::rows(DB::table('ledger_lines')->join('ledger_accounts', 'ledger_accounts.id', '=', 'ledger_lines.account_id')
                    ->join('ledger_entries', 'ledger_entries.id', '=', 'ledger_lines.entry_id')->whereIn('ledger_accounts.wallet_id', $wallets)
                    ->orderBy('ledger_lines.created_at')->get(['ledger_entries.kind', 'ledger_accounts.kind as account', 'ledger_lines.direction', 'ledger_lines.amount',
                        'ledger_entries.currency', 'ledger_lines.created_at']))],
            'investments' => ['reservations' => self::byParty($party, 'primary_reservations', ['business_campaign_id', 'units', 'principal', 'created_at']),
                'holdings' => self::byParty($party, 'primary_holdings', ['business_campaign_id', 'units', 'principal', 'issued_at', 'effective_date']),
                'automatic_investing' => self::byParty($party, 'automatic_investing_settings', ['revision', 'enabled', 'monthly_budget', 'style', 'reinvest', 'created_at'])],
            'roles' => ['memberships' => self::byParty($party, 'role_memberships', ['role', 'status']),
                'applications' => self::models(RoleApplication::class, 'party_id', $party, ['state']),
                'auditor_profile' => self::auditorProfiles($party),
                'institutions' => self::byParty($party, 'institutional_investors', ['legal_name', 'rdb_code', 'institution_type', 'monthly_commitment', 'approved_at'])],
            'consents' => ['legal' => self::byParty($party, 'legal_consents', ['document', 'version', 'source', 'accepted_at']),
                'risk_acknowledgements' => self::byParty($party, 'investor_risk_acknowledgements', ['version', 'acknowledged_at']),
                'nearby_alerts' => self::byUser($user->id, 'nearby_alerts', ['business_id', 'sent_at', 'opened_at'])],
            'messages' => ['complaints' => self::byParty($party, 'complaints', ['reference', 'role', 'channel', 'created_at']),
                'complaint_messages' => array_values(array_map(fn (ComplaintMessage $message): array => $message->makeVisible('body')
                    ->only(['author', 'body', 'resolves', 'created_at']), ComplaintMessage::query()->whereIn('complaint_id',
                        $party === null ? [] : DB::table('complaints')->where('party_id', $party)->select('id'))->orderBy('created_at')->get()->all())),
                'notices' => self::byParty($party, 'party_notices', ['kind', 'facts', 'created_at', 'read_at'])],
            'activity' => ['account_events' => self::rows(DB::table('identity_audit_events')->where('target_type', 'user')->where('target_id', (string) $user->id)
                ->orderBy('created_at')->get(['action', 'reason', 'created_at'])),
                'map_use' => self::byUser($user->id, 'map_usage', ['day', 'kind'])],
        ];

        $categories = [];
        foreach (PersonalDataInventory::categories() as $category) {
            $categories[$category['key']] = ['where' => $category['where'], 'on_delete' => $category['on_erase'], 'retention' => $category['retention'],
                'records' => $records[$category['key']]];
        }

        return ['format' => 'rozine-personal-data-v1', 'reference' => PersonalDataInventory::reference($request->id), 'generated_at' => CarbonImmutable::now('UTC')->toIso8601String(),
            'controller' => 'Rozine Technologies Ltd', 'law' => 'Law N° 058/2021 relating to the protection of personal data and privacy',
            'retention_years_after_closure' => PersonalDataInventory::RETENTION_YEARS, 'categories' => $categories];
    }

    /**
     * @param  list<string>  $columns
     * @return list<array<string, mixed>>
     */
    private static function byParty(?string $party, string $table, array $columns): array
    {
        return $party === null ? [] : self::rows(DB::table($table)->where('party_id', $party)->get($columns));
    }

    /**
     * @param  list<string>  $columns
     * @return list<array<string, mixed>>
     */
    private static function byUser(int $userId, string $table, array $columns): array
    {
        return self::rows(DB::table($table)->where('user_id', $userId)->get($columns));
    }

    /**
     * The rows of a model with encrypted columns, read through the model so the person gets them in clear.
     *
     * @param  class-string<Model>  $model
     * @param  list<string>  $show
     * @return list<array<string, mixed>>
     */
    private static function models(string $model, string $column, ?string $value, array $show): array
    {
        return $value === null ? [] : array_values(array_map(fn (Model $row): array => $row->makeVisible($show)->toArray(),
            $model::query()->where($column, $value)->get()->all()));
    }

    /**
     * The auditor accreditation profile, read from its table: its model belongs to the auditor
     * adapter alone (architecture rule), so the encrypted state is opened here as its cast would.
     *
     * @return list<array<string, mixed>>
     */
    private static function auditorProfiles(?string $party): array
    {
        $rows = $party === null ? [] : self::rows(DB::table('auditor_profiles')->where('party_id', $party)->get());

        return array_map(fn (array $row): array => ['state' => json_decode(Crypt::decryptString((string) $row['state']), true)] + $row, $rows);
    }

    /**
     * @param  iterable<object>  $rows
     * @return list<array<string, mixed>>
     */
    private static function rows(iterable $rows): array
    {
        $list = [];
        foreach ($rows as $row) {
            $list[] = (array) $row;
        }

        return $list;
    }

    /** @return 'received'|'ready'|'erased'|'refused' */
    private static function status(PersonalDataRequest $request): string
    {
        return $request->outcome === null ? 'received' : $request->outcome->outcome;
    }

    private static function copyUntil(PersonalDataRequest $request): ?CarbonImmutable
    {
        $until = $request->outcome?->facts['copy_until'] ?? null;

        return is_string($until) ? CarbonImmutable::parse($until) : null;
    }

    private static function keptUntil(?PersonalDataRequestOutcome $outcome): ?string
    {
        $until = $outcome?->facts['kept_until'] ?? null;

        return is_string($until) ? $until : null;
    }

    /** @return array<string, mixed> */
    private static function received(PersonalDataRequest $request): array
    {
        return ['id' => $request->id, 'reference' => PersonalDataInventory::reference($request->id), 'due_at' => $request->due_at->toIso8601String()];
    }

    /**
     * @param  array<string, mixed>  $data
     * @return Result
     */
    private static function completed(string $code, array $data): array
    {
        return ['status' => 'completed', 'code' => $code, 'data' => $data];
    }

    /**
     * @param  array<string, mixed>  $data
     * @return Result
     */
    private static function rejected(string $code, array $data = []): array
    {
        return ['status' => 'rejected', 'code' => $code, 'data' => $data];
    }
}
