<?php

declare(strict_types=1);

namespace App\Application\Primary;

use App\Application\Business\Contracts\InvestorDealCatalogue;
use App\Application\Identity\Contracts\AccountFreezes;
use App\Application\Primary\Contracts\AutomaticInvestingStore;
use App\Application\Primary\Contracts\InvestorCheckoutFacts;
use App\Application\Primary\Contracts\RiskAcknowledgements;
use App\Domain\Primary\AutomaticAllocation;
use App\Domain\Primary\InvestingStyle;
use Carbon\CarbonImmutable;
use Throwable;

/**
 * The automatic-investing money ready now and what each investor may put into one raise (BRS v4.1
 * INV-R04, INV-R09, INV-R10, NOTE-R03). Shared by the engine, which spends it, and the raise
 * scheduler, which counts it before a raise opens, so both apply the same rules.
 *
 * @phpstan-import-type Investor from AutomaticInvestingStore
 * @phpstan-import-type Exposure from AutomaticInvestingStore
 * @phpstan-import-type Place from AutomaticAllocation
 */
final readonly class ReadyAutomaticMoney
{
    public function __construct(private AutomaticInvestingStore $store, private InvestorDealCatalogue $catalogue,
        private RiskAcknowledgements $acknowledgements, private AccountFreezes $freezes, private GetInvestorViewer $viewer,
        private InvestorCheckoutFacts $facts) {}

    /**
     * The open raises the engine fills, oldest listing first, each with the units automatic investing
     * may still take there now: 80% of the target in its first 12 hours, everything left after.
     *
     * @return list<array{deal: array<string, mixed>, room: int, share: string}>
     */
    public function openRaises(): array
    {
        $deals = array_values(array_filter($this->catalogue->deals(),
            fn (array $deal): bool => $deal['lifecycle'] === 'live' && (int) $deal['units']['available'] > 0));
        usort($deals, fn (array $a, array $b): int => [$a['clock']['starts_at'], $a['campaign_id']] <=> [$b['clock']['starts_at'], $b['campaign_id']]);

        return array_map(function (array $deal): array {
            $inWindow = CarbonImmutable::parse((string) $deal['clock']['starts_at'])->addHours(AutomaticAllocation::MANUAL_WINDOW_HOURS)->isFuture();

            return ['deal' => $deal, 'share' => $inWindow ? 'automatic' : 'open', 'room' => AutomaticAllocation::automaticRoom((int) $deal['units']['total'],
                (int) $deal['units']['available'], $inWindow ? $this->store->automaticUnits((string) $deal['campaign_id'], 'automatic') : 0, $inWindow)];
        }, $deals);
    }

    /**
     * The most units this investor may take in an open raise now: what their cap of the raise still
     * allows, then the shared limits below.
     *
     * @param  Investor  $investor
     * @param  array<string, mixed>  $deal
     * @param  list<Exposure>  $exposure
     * @param  array<string, string>  $bands
     */
    public function raiseLimit(array $investor, array $deal, string $businessId, int $wallet, array $exposure, array &$bands): int
    {
        if (in_array((string) $deal['industry'], $investor['settings']['excluded_sectors'], true)) {
            return 0;
        }
        $facts = $this->facts->forInvestor($investor['user_id'], (string) $deal['campaign_id']);
        $cap = (int) GetInvestorCheckout::capacity($deal, $facts['campaign_units'], true, $facts['cap_percent'])['max_units'];

        return $this->limit($investor, $cap, (string) $deal['industry'], (string) $deal['rating']['band'], $businessId, $wallet, $exposure, $bands,
            (int) GetInvestorCheckout::unitPrice($deal));
    }

    /**
     * Takes out of the queue the money the engine will put into raises already open, in the order and
     * under the limits it uses (BRS v4.1 NOTE-R03). What is left is the money a raise waiting to open
     * may count on: a waiting raise opens only on money no open raise is in line for.
     *
     * @param  array<string, Investor>  $investors
     * @param  list<Place>  $places
     * @param  array<string, int>  $wallets
     * @param  array<string, list<Exposure>>  $exposure
     * @param  array<string, string>  $bands
     */
    public function setAsideForOpenRaises(array $investors, array &$places, array $wallets, array &$exposure, array &$bands): void
    {
        foreach ($this->openRaises() as $open) {
            if ($open['room'] <= 0 || $places === []) {
                continue;
            }
            $campaignId = (string) $open['deal']['campaign_id'];
            $businessId = $this->store->businessOf($campaignId);
            $limits = [];
            foreach ($investors as $partyId => $investor) {
                $limits[$partyId] = $this->raiseLimit($investor, $open['deal'], $businessId, $wallets[$partyId] ?? 0, $exposure[$partyId] ?? [], $bands);
            }
            $unitPrice = (int) GetInvestorCheckout::unitPrice($open['deal']);
            foreach (AutomaticAllocation::allocate($open['room'], $places, $limits, AutomaticAllocation::pieces($unitPrice)) as $partyId => $units) {
                $exposure[$partyId] = [...$exposure[$partyId] ?? [], ['campaign_id' => $campaignId, 'business_id' => $businessId,
                    'principal' => $units * $unitPrice]];
            }
        }
    }

    /**
     * The investors who may invest now, their queue places and the money in their main wallets. An
     * investor who is frozen, has no current risk acknowledgement or whose wallet is not active is left out.
     *
     * @return array{0: array<string, Investor>, 1: list<Place>, 2: array<string, int>}
     */
    public function queue(): array
    {
        $investors = [];
        $places = [];
        $wallets = [];
        foreach ($this->store->enabled() as $investor) {
            $partyId = $investor['party_id'];
            if ($this->freezes->isFrozen($partyId) || ! $this->acknowledgements->current($partyId) || ! $this->walletActive($investor['user_id'])) {
                continue;
            }
            $money = $this->store->places($partyId, $investor['account_since'], $investor['settings']['reinvest']);
            $investors[$partyId] = $investor;
            $wallets[$partyId] = $money['wallet'];
            array_push($places, ...$money['places']);
        }

        return [$investors, $places, $wallets];
    }

    /**
     * Everyone with automatic investing switched on, and how many of them `queue()` leaves out and
     * why, so a screen counting the money that counts can say who is missing (QA #1011).
     *
     * @return array{on: int, frozen: int, unacknowledged: int, wallet_inactive: int}
     */
    public function switchedOn(): array
    {
        $counts = ['on' => 0, 'frozen' => 0, 'unacknowledged' => 0, 'wallet_inactive' => 0];
        foreach ($this->store->enabled() as $investor) {
            $counts['on']++;
            $partyId = $investor['party_id'];
            $reason = match (true) {
                $this->freezes->isFrozen($partyId) => 'frozen',
                ! $this->acknowledgements->current($partyId) => 'unacknowledged',
                ! $this->walletActive($investor['user_id']) => 'wallet_inactive',
                default => null,
            };
            if ($reason !== null) {
                $counts[$reason]++;
            }
        }

        return $counts;
    }

    /**
     * The most units this investor may take in one raise, given the most its cap of the raise still
     * allows: none in an excluded sector, then their most per business and, for a Distressed raise,
     * their investing style and the 10-business rule.
     *
     * @param  Investor  $investor
     * @param  list<Exposure>  $exposure
     * @param  array<string, string>  $bands  rating bands already read, by raise
     * @param  int  $unitPrice  the raise's unit price, in RWF
     */
    public function limit(array $investor, int $capUnits, string $industry, string $band, string $businessId, int $wallet, array $exposure, array &$bands,
        int $unitPrice = AutomaticAllocation::UNIT): int
    {
        $settings = $investor['settings'];
        if (in_array($industry, $settings['excluded_sectors'], true)) {
            return 0;
        }
        $inBusiness = array_sum(array_map(fn (array $held): int => $held['business_id'] === $businessId ? $held['principal'] : 0, $exposure));
        $limit = min($capUnits, AutomaticAllocation::perBusinessUnits($settings['monthly_budget'], $wallet, $inBusiness, $unitPrice));
        if ($limit === 0 || ! InvestingStyle::limits($band)) {
            return $limit;
        }
        $outstanding = 0;
        $distressed = 0;
        foreach ($exposure as $held) {
            $outstanding += $held['principal'];
            $bands[$held['campaign_id']] ??= (string) ($this->catalogue->card($held['campaign_id'])['rating']['band'] ?? 'Unrated');
            $distressed += InvestingStyle::limits($bands[$held['campaign_id']]) ? $held['principal'] : 0;
        }
        $businesses = count(array_unique(array_column($exposure, 'business_id')));

        return min($limit, AutomaticAllocation::styleUnits(InvestingStyle::from($settings['style']), $outstanding, $distressed, $businesses, $unitPrice));
    }

    private function walletActive(int $userId): bool
    {
        try {
            $wallet = $this->viewer->handle($userId, null)['wallet'];
        } catch (Throwable) {
            return false;
        }

        return $wallet !== null && $wallet['wallet']['status'] === 'active';
    }
}
