<?php

declare(strict_types=1);

namespace App\Infrastructure\Secondary;

use App\Application\Business\Contracts\CampaignTitles;
use App\Application\Environment\UatMoneySimulation;
use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Operations\Contracts\PlatformFeatures;
use App\Application\Secondary\Contracts\SecondaryOversight;
use App\Domain\Operations\PlatformFeature;
use App\Models\SecondaryHalt;
use App\Models\SecondaryListingRecord;
use App\Models\SecondaryTransfer;
use DateTimeInterface;
use Illuminate\Support\Facades\DB;

/**
 * Compliance's read of the secondary market's halts in force and open listings, straight from the
 * market's own tables (`secondary_halts`, `secondary_listings`), the issued notes a halt can name
 * (a disbursement closed as `issued`), the newest settled trades (`secondary_transfers`) with the
 * sellers' fees on every trade so far, which Finance's resale fee comes from (#824), the headline
 * figures and each Kigali day's trades over the last 30 days (QA #867), and how resale runs: `live` when it is switched on, else
 * `simulated` while UAT's money simulation serves it, else `off`.
 *
 * @phpstan-import-type Oversight from SecondaryOversight
 */
final readonly class EloquentSecondaryOversight implements SecondaryOversight
{
    /** The most open listings the page shows at once, newest first. */
    private const int LISTING_LIMIT = 50;

    /** The most settled trades the page shows, newest first. */
    private const int TRADE_LIMIT = 20;

    /** How many Kigali days of trade activity the page charts, today included. */
    private const int ACTIVITY_DAYS = 30;

    /** The most issued notes the page offers to halt, newest first. */
    private const int NOTE_LIMIT = 100;

    public function __construct(private AuthorizeStaffPermission $staff, private CampaignTitles $titles, private UatMoneySimulation $simulation,
        private PlatformFeatures $features) {}

    public function overview(int $staffUserId): array
    {
        /** @var Oversight $overview */
        $overview = DB::transaction(fn (): array => $this->staff->handle($staffUserId, 'secondary.halt', function (): array {
            $names = [];
            $name = function (string $noteId) use (&$names): string {
                return $names[$noteId] ??= $this->titles->title(strtoupper($noteId));
            };
            $halts = SecondaryHalt::query()->whereDoesntHave('lift')->orderBy('halted_at')->get()
                ->map(fn (SecondaryHalt $halt): array => ['halt_id' => $halt->id, 'note_id' => $halt->business_campaign_id,
                    'deal_name' => $halt->business_campaign_id === null ? null : $name($halt->business_campaign_id), 'reason' => $halt->reason,
                    'halted_at' => $halt->halted_at->utc()->format(DateTimeInterface::ATOM)])->values()->all();
            $listings = SecondaryListingRecord::query()->where('state', 'open')->where('expires_at', '>', now('UTC'))->orderByDesc('listed_at')
                ->limit(self::LISTING_LIMIT)->get()
                ->map(fn (SecondaryListingRecord $row): array => ['listing_id' => $row->id, 'note_id' => $row->business_campaign_id,
                    'deal_name' => $name($row->business_campaign_id), 'remaining_units' => (string) $row->remaining_units,
                    'price' => ['currency' => 'RWF', 'amount' => (string) $row->price],
                    'listed_at' => $row->listed_at->utc()->format(DateTimeInterface::ATOM),
                    'expires_at' => $row->expires_at->utc()->format(DateTimeInterface::ATOM)])->values()->all();

            $issued = DB::table('disbursement_closings')->join('disbursements', 'disbursements.id', '=', 'disbursement_closings.disbursement_id')
                ->where('disbursement_closings.kind', 'issued');
            $notes = (clone $issued)->orderByDesc('disbursement_closings.created_at')->orderByDesc('disbursements.business_campaign_id')
                ->limit(self::NOTE_LIMIT)->pluck('disbursements.business_campaign_id')
                ->map(fn (string $noteId): array => ['note_id' => $noteId, 'deal_name' => $name($noteId)])->values()->all();

            $trades = SecondaryTransfer::query()->orderByDesc('settled_at')->orderByDesc('id')->limit(self::TRADE_LIMIT)->get()
                ->map(fn (SecondaryTransfer $trade): array => ['transfer_id' => $trade->id, 'note_id' => $trade->business_campaign_id,
                    'deal_name' => $name($trade->business_campaign_id), 'units' => (string) $trade->units,
                    'price' => ['currency' => 'RWF', 'amount' => $trade->price], 'gross' => ['currency' => 'RWF', 'amount' => $trade->gross],
                    'seller_fee' => ['currency' => 'RWF', 'amount' => $trade->seller_fee],
                    'settled_at' => $trade->settled_at->utc()->format(DateTimeInterface::ATOM)])->values()->all();
            $totals = DB::table('secondary_transfers')->selectRaw('count(*) as trades, coalesce(sum(seller_fee), 0) as fees')->first();
            $today = now('Africa/Kigali')->startOfDay()->toImmutable();
            $activity = DB::table('secondary_transfers')->where('settled_at', '>=', $today->subDays(self::ACTIVITY_DAYS - 1)->utc())
                ->selectRaw("to_char(settled_at AT TIME ZONE 'Africa/Kigali', 'YYYY-MM-DD') AS day, count(*) AS trades, sum(gross) AS gross")
                ->groupBy('day')->orderBy('day')->get()
                ->map(fn (object $day): array => ['day' => (string) $day->day, 'trades' => (int) $day->trades,
                    'gross' => ['currency' => 'RWF', 'amount' => (string) $day->gross]])->values()->all();

            return ['mode' => match (true) {
                ! $this->features->enabled(PlatformFeature::ResaleMarket) => 'off',
                config('app.secondary_trading') === true => 'live',
                $this->simulation->active() => 'simulated',
                default => 'off',
            }, 'halts' => $halts, 'listings' => $listings, 'notes' => $notes, 'trades' => $trades,
                'trade_count' => (int) ($totals->trades ?? 0), 'fees_collected' => ['currency' => 'RWF', 'amount' => (string) ($totals->fees ?? '0')],
                'open_orders' => SecondaryListingRecord::query()->where('state', 'open')->where('expires_at', '>', now('UTC'))->count(),
                'tradable_notes' => (clone $issued)->distinct()->count('disbursements.business_campaign_id'),
                'volume_today' => ['currency' => 'RWF', 'amount' => (string) DB::table('secondary_transfers')->where('settled_at', '>=', $today->utc())->sum('gross')],
                'activity' => $activity];
        }), 3);

        return $overview;
    }
}
