<?php

declare(strict_types=1);

namespace App\Application\Primary;

use App\Application\Business\Contracts\InvestorDealCatalogue;
use App\Application\Identity\Contracts\AccountFreezes;
use App\Application\Primary\Contracts\AutomaticInvestingStore;
use App\Application\Primary\Contracts\RiskAcknowledgements;
use App\Domain\Primary\AutomaticAllocation;
use App\Domain\Primary\InvestingStyle;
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
        private RiskAcknowledgements $acknowledgements, private AccountFreezes $freezes, private GetInvestorViewer $viewer) {}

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
     * The most units this investor may take in one raise, given the most its cap of the raise still
     * allows: none in an excluded sector, then their most per business and, for a Distressed raise,
     * their investing style and the 10-business rule.
     *
     * @param  Investor  $investor
     * @param  list<Exposure>  $exposure
     * @param  array<string, string>  $bands  rating bands already read, by raise
     */
    public function limit(array $investor, int $capUnits, string $industry, string $band, string $businessId, int $wallet, array $exposure, array &$bands): int
    {
        $settings = $investor['settings'];
        if (in_array($industry, $settings['excluded_sectors'], true)) {
            return 0;
        }
        $inBusiness = array_sum(array_map(fn (array $held): int => $held['business_id'] === $businessId ? $held['principal'] : 0, $exposure));
        $limit = min($capUnits, AutomaticAllocation::perBusinessUnits($settings['monthly_budget'], $wallet, $inBusiness));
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

        return min($limit, AutomaticAllocation::styleUnits(InvestingStyle::from($settings['style']), $outstanding, $distressed, $businesses));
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
