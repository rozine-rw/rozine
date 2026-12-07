<?php

declare(strict_types=1);

namespace App\Infrastructure\Business\Perks;

use App\Application\Business\Contracts\BusinessContacts;
use App\Application\Business\WithBusinessAuthority;
use App\Application\Perks\Contracts\InvestorPerks;
use App\Application\Perks\Contracts\PerkRedemptions;
use App\Application\Perks\PerkChoiceRequired;
use App\Application\Primary\Contracts\InvestorHoldings;
use App\Application\Secondary\Contracts\NoteUnitHolders;
use App\Application\Secondary\Contracts\SecondaryNotes;
use App\Domain\Operations\CommandRejection;
use App\Models\BusinessCampaign;
use App\Models\BusinessSite;
use App\Models\InvestorPerk;
use App\Models\PerkClaim;
use App\Models\PerkCounterCode;
use App\Models\PerkPause;
use App\Models\PerkUse;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Counter codes and perk uses in `perk_counter_codes` and `perk_uses`. A scan is checked and
 * logged under a per-holder lock, so two quick scans can never spend more than the month allows;
 * the database refuses any change to a logged use other than closing it.
 *
 * @phpstan-import-type Perk from InvestorPerks
 * @phpstan-import-type Counter from PerkRedemptions
 * @phpstan-import-type HeldPerk from PerkRedemptions
 * @phpstan-import-type PerkUseView from PerkRedemptions
 */
final readonly class EloquentPerkRedemptions implements PerkRedemptions
{
    private const string ZONE = 'Africa/Kigali';

    public function __construct(
        private WithBusinessAuthority $authority,
        private BusinessContacts $contacts,
        private InvestorPerks $perks,
        private InvestorHoldings $holdings,
        private NoteUnitHolders $holders,
        private SecondaryNotes $notes,
    ) {}

    public function counter(int $userId, int $contextRevision, string $businessId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'business.view', null,
            fn (array $business): array => $this->present($business['id']));
    }

    public function replaceCode(int $userId, int $contextRevision, string $businessId, string $siteId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'business.profile.update', null,
            function (array $business) use ($userId, $siteId): array {
                $site = BusinessSite::query()->whereKey($siteId)->where('business_id', $business['id'])->whereNull('ended_at')
                    ->where('sells_direct', true)->first() ?? throw new CommandRejection('PERK_LOCATION_NOT_FOUND', 404);
                DB::select('SELECT pg_advisory_xact_lock(hashtextextended(?, 0))', ['perk-code|'.$site->id]);
                $now = CarbonImmutable::now('UTC');
                PerkCounterCode::query()->where('site_id', $site->id)->whereNull('replaced_at')->first()?->forceFill(['replaced_at' => $now])->save();
                (new PerkCounterCode)->forceFill(['business_id' => $business['id'], 'site_id' => $site->id, 'token' => Str::random(32),
                    'issued_by_user_id' => $userId, 'issued_at' => $now])->save();

                return $this->present($business['id']);
            });
    }

    public function held(int $userId): array
    {
        // The holdings reads run in the caller's transaction, as every primary read does.
        return DB::transaction(fn (): array => array_map(fn (InvestorPerk $perk): array => ['perk' => $this->perk($perk), 'business_id' => $perk->business_id,
            'business_name' => self::businessName($perk->business_id), 'uses_left' => max(0, $perk->uses_per_month - $this->usedThisMonth($userId, $perk->id)),
            'paused' => PerkClaim::paused($perk->id, CarbonImmutable::now('UTC'))],
            $this->heldPerks($userId)));
    }

    public function scan(int $userId, string $token, float $latitude, float $longitude, float $accuracy, ?string $perkId, string $requestId): string
    {
        return DB::transaction(function () use ($userId, $token, $latitude, $longitude, $accuracy, $perkId, $requestId): string {
            DB::select('SELECT pg_advisory_xact_lock(hashtextextended(?, 0))', ['perk-use|'.$userId]);
            $repeat = PerkUse::query()->where('request_id', $requestId)->first();
            if ($repeat !== null) {
                return $repeat->user_id === $userId ? $repeat->id : throw new CommandRejection('PERK_USE_NOT_FOUND', 404);
            }
            $code = PerkCounterCode::query()->where('token', $token)->whereNull('replaced_at')->first()
                ?? throw new CommandRejection('PERK_CODE_UNKNOWN', 422);
            $site = BusinessSite::query()->whereKey($code->site_id)->whereNull('ended_at')->first()
                ?? throw new CommandRejection('PERK_CODE_UNKNOWN', 422);
            $distance = self::distance($latitude, $longitude, (float) $site->latitude, (float) $site->longitude);
            if ($distance > self::MAX_DISTANCE_M) {
                throw new CommandRejection('PERK_TOO_FAR', 422, data: ['distance_m' => $distance]);
            }
            $candidates = array_values(array_filter($this->heldPerks($userId), fn (InvestorPerk $perk): bool => $perk->business_id === $code->business_id));
            if ($candidates === []) {
                throw new CommandRejection('PERK_NOT_HELD', 422);
            }
            $now = CarbonImmutable::now('UTC');
            $candidates = array_values(array_filter($candidates, fn (InvestorPerk $perk): bool => ! PerkClaim::paused($perk->id, $now)));
            if ($candidates === []) {
                throw new CommandRejection('PERK_PAUSED', 422);
            }
            if (PerkClaim::barredUntil($userId, $now) !== null) {
                throw new CommandRejection('PERK_BARRED', 422);
            }
            $withUses = array_values(array_filter($candidates, fn (InvestorPerk $perk): bool => $this->usedThisMonth($userId, $perk->id) < $perk->uses_per_month));
            if ($withUses === []) {
                throw new CommandRejection('PERK_NO_USES_LEFT', 422);
            }
            if ($perkId === null && count($withUses) > 1) {
                throw new PerkChoiceRequired(array_map(fn (InvestorPerk $perk): array => $this->perk($perk), $withUses));
            }
            $chosen = $perkId === null ? $withUses[0] : (array_find($withUses, fn (InvestorPerk $perk): bool => $perk->id === $perkId)
                ?? throw new CommandRejection('PERK_NOT_HELD', 422));
            $use = new PerkUse;
            $use->forceFill(['perk_id' => $chosen->id, 'user_id' => $userId, 'business_id' => $code->business_id, 'site_id' => $site->id,
                'code_id' => $code->id, 'month' => $now->setTimezone(self::ZONE)->format('Y-m'), 'scanned_at' => $now,
                'distance_m' => $distance, 'accuracy_m' => min(65535, (int) ceil(max(0.0, $accuracy))), 'status' => 'open',
                'request_id' => $requestId])->save();

            return $use->id;
        });
    }

    public function use(int $userId, string $useId): array
    {
        return $this->view($this->owned($userId, $useId));
    }

    public function apply(int $userId, string $useId): array
    {
        return DB::transaction(function () use ($userId, $useId): array {
            $use = PerkUse::query()->whereKey($useId)->where('user_id', $userId)->lockForUpdate()->first()
                ?? throw new CommandRejection('PERK_USE_NOT_FOUND', 404);
            if ($use->status === 'open' && PerkClaim::query()->where('use_id', $use->id)->exists()) {
                throw new CommandRejection('PERK_USE_CLAIMED', 409);
            }
            if ($use->status === 'open') {
                $use->forceFill(['status' => 'applied', 'applied_at' => CarbonImmutable::now('UTC')])->save();
            }

            return $this->view($use);
        });
    }

    public function log(int $userId): array
    {
        return array_values(PerkUse::query()->where('user_id', $userId)->where('scanned_at', '>=', CarbonImmutable::now('UTC')->subMonths(6))
            ->orderByDesc('scanned_at')->limit(50)->get()->map(fn (PerkUse $use): array => $this->view($use))->all());
    }

    public function claim(int $userId, string $useId, ?string $note): array
    {
        return DB::transaction(function () use ($userId, $useId, $note): array {
            DB::select('SELECT pg_advisory_xact_lock(hashtextextended(?, 0))', ['perk-use|'.$userId]);
            $use = $this->owned($userId, $useId);
            DB::select('SELECT pg_advisory_xact_lock(hashtextextended(?, 0))', ['perk-claims|'.$use->perk_id]);
            if (PerkClaim::query()->where('use_id', $use->id)->exists()) {
                throw new CommandRejection('PERK_CLAIM_EXISTS', 409);
            }
            if ($use->status === 'applied') {
                throw new CommandRejection('PERK_CLAIM_CLOSED', 409);
            }
            $now = CarbonImmutable::now('UTC');
            if (! PerkClaim::claimable($use, null, $now)) {
                throw new CommandRejection('PERK_CLAIM_LATE', 422);
            }
            $month = PerkClaim::month($now);
            $outcome = match (true) {
                PerkClaim::query()->where('user_id', $userId)->where('claimed_at', '>=', $now->subMonths(3))->count() >= 2 => 'review',
                PerkClaim::query()->where('user_id', $userId)->where('month', $month)->exists() => 'logged',
                default => 'restored',
            };
            (new PerkClaim)->forceFill(['use_id' => $use->id, 'perk_id' => $use->perk_id, 'user_id' => $userId, 'business_id' => $use->business_id,
                'site_id' => $use->site_id, 'month' => $month, 'claimed_at' => $now, 'note' => $note, 'outcome' => $outcome])->save();
            $this->pauseAfterClaims($use->perk_id, $month, $now);

            return $this->view($use);
        });
    }

    /**
     * Claims from 3 different investors in one month pause the perk at once; a perk paused twice
     * during its note ends, and the business cannot offer a perk on its next raise (PRK-R06).
     */
    private function pauseAfterClaims(string $perkId, string $month, CarbonImmutable $now): void
    {
        $claimants = PerkClaim::query()->where('perk_id', $perkId)->where('month', $month)->distinct()->count('user_id');
        if ($claimants < 3 || PerkPause::query()->where('perk_id', $perkId)->where(fn ($query) => $query->whereNull('resumed_at')
            ->orWhere('month', $month))->exists()) {
            return;
        }
        (new PerkPause)->forceFill(['perk_id' => $perkId, 'month' => $month, 'paused_at' => $now])->save();
        if (PerkPause::query()->where('perk_id', $perkId)->count() >= 2) {
            InvestorPerk::query()->whereKey($perkId)->whereNull('ended_at')->first()
                ?->forceFill(['ended_at' => $now, 'end_reason' => 'claims'])->save();
        }
    }

    /** @return Counter */
    private function present(string $businessId): array
    {
        $sites = BusinessSite::query()->where('business_id', $businessId)->whereNull('ended_at')->where('sells_direct', true)->orderBy('pinned_at')->get();
        $codes = PerkCounterCode::query()->whereIn('site_id', $sites->pluck('id'))->whereNull('replaced_at')->get()->keyBy('site_id');
        $live = array_values(array_filter(InvestorPerk::query()->where('business_id', $businessId)->whereNotNull('confirmed_at')->whereNull('ended_at')
            ->orderBy('confirmed_at')->get()->all(), fn (InvestorPerk $perk): bool => $this->noteRunning($perk)));

        $phone = trim($this->contacts->onFile($businessId)['phone'] ?? '');

        return ['business_id' => $businessId, 'business_name' => self::businessName($businessId),
            'phone' => $phone === '' ? null : $phone,
            'perks' => array_map(fn (InvestorPerk $perk): array => $this->perk($perk), $live),
            'locations' => array_values($sites->map(function (BusinessSite $site) use ($codes): array {
                $code = $codes->get($site->id);

                return ['site_id' => $site->id, 'label' => $site->label, 'street' => $site->street, 'district' => $site->district,
                    'code' => $code === null ? null : ['id' => $code->id, 'token' => $code->token, 'issued_at' => $code->issued_at->toIso8601String()]];
            })->all())];
    }

    /**
     * The live perks of the notes the Investor holds at least one unit of now (PRK-R07): issued,
     * not yet repaid in full and not defaulted.
     *
     * @return list<InvestorPerk>
     */
    private function heldPerks(int $userId): array
    {
        $partyId = User::query()->whereKey($userId)->value('party_id');
        if (! is_string($partyId)) {
            return [];
        }
        $noteIds = array_values(array_unique([...array_column($this->holdings->forInvestor($userId), 'campaign_id'),
            ...array_column($this->holders->boughtBy($userId), 'note_id')]));
        $applications = BusinessCampaign::query()->whereIn('id', $noteIds)->pluck('business_application_id', 'id')->all();
        $perks = [];
        foreach ($applications as $noteId => $applicationId) {
            $perk = InvestorPerk::query()->where('business_application_id', $applicationId)->whereNull('withdrawn_at')
                ->whereNotNull('confirmed_at')->whereNull('ended_at')->first();
            if ($perk === null || ! $this->noteRunning($perk)) {
                continue;
            }
            $holds = array_find($this->holders->lots((string) $noteId), fn (array $lot): bool => $lot['party_id'] === $partyId && (int) $lot['units'] > 0);
            if ($holds !== null) {
                $perks[] = $perk;
            }
        }

        return $perks;
    }

    /** Whether the perk's note is issued and still running: not repaid in full, not defaulted (PRK-R07). */
    private function noteRunning(InvestorPerk $perk): bool
    {
        $noteId = BusinessCampaign::query()->where('business_application_id', $perk->business_application_id)->value('id');
        $note = is_string($noteId) ? $this->notes->find($noteId) : null;
        if ($note === null || $note['health'] === 'defaulted') {
            return false;
        }
        $last = $note['instalments'] === [] ? null : substr($note['instalments'][count($note['instalments']) - 1]['due_on'], 0, 10);

        return $last === null || $note['posted_through'] === null || $note['posted_through'] < $last;
    }

    private function usedThisMonth(int $userId, string $perkId): int
    {
        return PerkClaim::usedThisMonth($userId, $perkId, CarbonImmutable::now('UTC'));
    }

    private function owned(int $userId, string $useId): PerkUse
    {
        return PerkUse::query()->whereKey($useId)->where('user_id', $userId)->first() ?? throw new CommandRejection('PERK_USE_NOT_FOUND', 404);
    }

    /** @return PerkUseView */
    private function view(PerkUse $use): array
    {
        $perk = InvestorPerk::query()->findOrFail($use->perk_id);
        $number = PerkUse::query()->where('user_id', $use->user_id)->where('perk_id', $use->perk_id)->where('month', $use->month)
            ->where('scanned_at', '<=', $use->scanned_at)->count();

        return ['id' => $use->id, 'business_name' => self::businessName($use->business_id),
            'site_label' => (string) BusinessSite::query()->whereKey($use->site_id)->value('label'), 'perk' => $this->perk($perk),
            'use_number' => $number, 'scanned_at' => $use->scanned_at->toIso8601String(), 'applied_at' => $use->applied_at?->toIso8601String(),
            ...self::state($use)];
    }

    /**
     * The use's status in the log and whether it can still be claimed (PRK-R06).
     *
     * @return array{status: 'open'|'applied'|'not_closed'|'claimed'|'restored'|'upheld'|'not_upheld', claimable: bool, claim_until: string}
     */
    private static function state(PerkUse $use): array
    {
        $claim = PerkClaim::query()->where('use_id', $use->id)->first();
        $now = CarbonImmutable::now('UTC');

        return ['status' => PerkClaim::status($use, $claim, $now), 'claimable' => PerkClaim::claimable($use, $claim, $now),
            'claim_until' => $use->scanned_at->addHours(PerkClaim::CLAIM_HOURS)->toIso8601String()];
    }

    /** @return Perk */
    private function perk(InvestorPerk $perk): array
    {
        $campaign = BusinessCampaign::query()->where('business_application_id', $perk->business_application_id)->value('id');

        return $this->perks->forCampaign((string) $campaign) ?? throw new CommandRejection('PERK_NOT_FOUND', 404);
    }

    /** Great-circle distance in whole metres. */
    private static function distance(float $fromLatitude, float $fromLongitude, float $toLatitude, float $toLongitude): int
    {
        $radius = 6_371_000;
        $dLat = deg2rad($toLatitude - $fromLatitude);
        $dLng = deg2rad($toLongitude - $fromLongitude);
        $a = sin($dLat / 2) ** 2 + cos(deg2rad($fromLatitude)) * cos(deg2rad($toLatitude)) * sin($dLng / 2) ** 2;

        return (int) round($radius * 2 * atan2(sqrt($a), sqrt(1 - $a)));
    }

    private static function businessName(string $businessId): string
    {
        return (string) (DB::table('business_profiles')->where('id', $businessId)->selectRaw("profile->>'name' AS name")->value('name') ?? 'Business');
    }
}
