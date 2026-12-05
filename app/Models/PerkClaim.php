<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;

/**
 * A "Perk not honoured" claim on one scanned use (BRS v4.1 PRK-R06): whether it restored the use,
 * was only logged, or waits for review; the owner's answer; the Audit Partner's decision. Its
 * static rules are the ones every perk read shares: which claims give a use back, when a perk is
 * paused, when an investor is barred, and the status a use shows in the redemption log.
 *
 * @property string $id
 * @property string $use_id
 * @property string $perk_id
 * @property int $user_id
 * @property string $business_id
 * @property string $site_id
 * @property string $month
 * @property CarbonImmutable $claimed_at
 * @property string|null $note
 * @property 'restored'|'logged'|'review' $outcome
 * @property string|null $owner_answer
 * @property int|null $answered_by_user_id
 * @property CarbonImmutable|null $answered_at
 * @property 'upheld'|'not_upheld'|null $decision
 * @property int|null $decided_by_user_id
 * @property string|null $decided_assignment_id
 * @property CarbonImmutable|null $decided_at
 */
class PerkClaim extends Model
{
    use HasUlids;

    public $timestamps = false;

    /** @var list<string> */
    protected $guarded = ['*'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['user_id' => 'integer', 'answered_by_user_id' => 'integer', 'decided_by_user_id' => 'integer',
            'claimed_at' => 'immutable_datetime', 'answered_at' => 'immutable_datetime', 'decided_at' => 'immutable_datetime'];
    }

    public const string ZONE = 'Africa/Kigali';

    /** A use can be claimed for this long after its scan. */
    public const int CLAIM_HOURS = 2;

    /** The owner may answer a claim for this many days. */
    public const int ANSWER_DAYS = 7;

    public static function month(CarbonImmutable $at): string
    {
        return $at->setTimezone(self::ZONE)->format('Y-m');
    }

    /**
     * Claims that give the use back: the month's first claim at once, or a reviewed one once upheld.
     *
     * @param  Builder<PerkClaim>  $claims
     * @return Builder<PerkClaim>
     */
    public static function restoringClaims(Builder $claims): Builder
    {
        return $claims->where(fn (Builder $query): Builder => $query->where('outcome', 'restored')
            ->orWhere(fn (Builder $reviewed): Builder => $reviewed->where('outcome', 'review')->where('decision', 'upheld')));
    }

    /** Uses spent this month: every scan, less those a claim gave back. */
    public static function usedThisMonth(int $userId, string $perkId, CarbonImmutable $now): int
    {
        $month = self::month($now);
        $scans = PerkUse::query()->where('user_id', $userId)->where('perk_id', $perkId)->where('month', $month)->count();
        $restored = self::restoringClaims(self::query()->where('user_id', $userId)->where('perk_id', $perkId)
            ->whereIn('use_id', PerkUse::query()->select('id')->where('month', $month)))->count();

        return max(0, $scans - $restored);
    }

    /**
     * Paused while a pause is open, and for the rest of the month it was lifted in: allowances
     * resume from the next month.
     */
    public static function paused(string $perkId, CarbonImmutable $now): bool
    {
        return PerkPause::query()->where('perk_id', $perkId)->where(fn (Builder $query): Builder => $query->whereNull('resumed_at')
            ->orWhere('resumed_at', '>=', $now->setTimezone(self::ZONE)->startOfMonth()->setTimezone('UTC')))->exists();
    }

    /**
     * Three claims not upheld within six months bar the investor from perks for three months from
     * the third decision.
     */
    public static function barredUntil(int $userId, CarbonImmutable $now): ?CarbonImmutable
    {
        $decided = self::query()->where('user_id', $userId)->where('decision', 'not_upheld')
            ->where('decided_at', '>=', $now->subMonths(9))->orderBy('claimed_at')->get(['claimed_at', 'decided_at'])->all();
        $until = null;
        for ($index = 2; $index < count($decided); $index++) {
            if ($decided[$index]->claimed_at->subMonths(6)->lessThanOrEqualTo($decided[$index - 2]->claimed_at)) {
                $end = ($decided[$index]->decided_at ?? $now)->addMonths(3);
                $until = $until === null || $end->greaterThan($until) ? $end : $until;
            }
        }

        return $until !== null && $until->greaterThan($now) ? $until : null;
    }

    /**
     * The status a use shows (PRK-R06): Applied, Not closed, Claimed, Restored, Upheld or Not
     * upheld; a use still inside its claim window reads open.
     *
     * @return 'open'|'applied'|'not_closed'|'claimed'|'restored'|'upheld'|'not_upheld'
     */
    public static function status(PerkUse $use, ?PerkClaim $claim, CarbonImmutable $now): string
    {
        if ($use->status === 'applied') {
            return 'applied';
        }
        if ($claim === null) {
            return self::claimable($use, null, $now) ? 'open' : 'not_closed';
        }

        return match (true) {
            $claim->decision !== null => $claim->decision,
            $claim->outcome === 'restored' => 'restored',
            default => 'claimed',
        };
    }

    public static function claimable(PerkUse $use, ?PerkClaim $claim, CarbonImmutable $now): bool
    {
        return $use->status === 'open' && $claim === null && $now->lessThanOrEqualTo($use->scanned_at->addHours(self::CLAIM_HOURS));
    }
}
