<?php

declare(strict_types=1);

namespace App\Application\Primary;

use App\Application\Business\Contracts\InvestorDealCatalogue;
use App\Application\Operations\Contracts\PlatformFeatures;
use App\Application\Operations\Contracts\PolicySettings;
use App\Application\Primary\Contracts\AutomaticInvestingStore;
use App\Application\Primary\Contracts\HoldingPayouts;
use App\Application\Primary\Contracts\InvestorHoldings;
use App\Domain\Identity\InstitutionalInvestorTerms;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\PlatformFeature;
use App\Domain\Primary\InvestingStyle;
use Carbon\CarbonImmutable;

/**
 * The Investor's Automatic investing screen (BRS v4.1 INV-R04), which an institution knows as
 * Auto-Deploy: the settings in force, the "Get my money back" view and the newest automatic
 * commitments, and a save that appends the next settings revision. Settings are exactly the BRS's:
 * on or off, a monthly budget, an investing style, "Reinvest balance" and sectors to exclude.
 *
 * An approved institution's budget may not be set below the monthly distribution the founders
 * require of institutions (`institution_min_commitment`) while it is switched on, as it committed to
 * at KYB; a retail budget may be anything, zero included, because the budget never limits investing.
 *
 * @phpstan-import-type Settings from AutomaticInvestingStore
 * @phpstan-import-type SettingsInput from AutomaticInvestingStore
 */
final readonly class ManageAutomaticInvesting
{
    /** The most a monthly budget may be, in RWF: the sandbox's whole principal limit (SBX-R01). */
    public const int MAX_BUDGET = InstitutionalInvestorTerms::MAX_MONTHLY_COMMITMENT;

    /** The most sectors one investor may exclude. */
    public const int MAX_EXCLUDED_SECTORS = 30;

    /** The retail day of the month budget reminders start (INV-R04). */
    public const int REMINDER_DAY = 20;

    public function __construct(private AutomaticInvestingStore $store, private PolicySettings $policies, private InvestorDealCatalogue $catalogue,
        private InvestorHoldings $holdings, private HoldingPayouts $payouts, private PlatformFeatures $features) {}

    /** @return array<string, mixed> */
    public function show(int $userId): array
    {
        $partyId = $this->store->partyOf($userId);
        if ($partyId === null) {
            return ['available' => false, 'configured' => false, 'institution' => null, 'settings' => self::defaults(null), 'sectors' => [],
                'reminder_day' => self::REMINDER_DAY, 'money_back' => null, 'recent' => [], 'standby' => []];
        }
        $commitment = $this->store->institutionCommitment($partyId);
        $current = $this->store->current($partyId);
        $settings = $current ?? self::defaults($commitment);

        return ['available' => true, 'configured' => $current !== null,
            'institution' => $commitment === null ? null : ['monthly_commitment' => $commitment, 'min_budget' => $this->policies->value('institution_min_commitment')],
            'settings' => $settings, 'sectors' => $this->sectors($settings['excluded_sectors']),
            'reminder_day' => $commitment === null ? self::REMINDER_DAY : $this->policies->value('institution_reminder_day'),
            'money_back' => $this->moneyBack($userId), 'recent' => $this->recent($partyId), 'standby' => $this->standby($partyId)];
    }

    /**
     * Cancels the investor's own standby on a raise, at any time and with no penalty (BRS v4.1 INV-R11):
     * its units go back to every other queue at once. False when it is not theirs or already ended.
     */
    public function cancelStandby(int $userId, string $standbyId): bool
    {
        $partyId = $this->store->partyOf($userId);

        return $partyId !== null && in_array($standbyId, array_column($this->store->standby(null, $partyId), 'id'), true)
            && $this->store->endStandby($standbyId, 'cancelled');
    }

    /**
     * The page's form path: the same save, with a refusal answered as field errors instead of thrown.
     *
     * @param  SettingsInput  $input
     * @return array{status: 'completed', settings: Settings}|array{status: 'rejected', code: string, field_errors: array<string, list<string>>}
     */
    public function submit(int $userId, array $input): array
    {
        try {
            return ['status' => 'completed', 'settings' => $this->save($userId, $input)];
        } catch (CommandRejection $rejection) {
            return ['status' => 'rejected', 'code' => $rejection->reason, 'field_errors' => $rejection->fieldErrors];
        }
    }

    /**
     * Appends the next revision. A change applies to the next commitment only. While staff keep
     * automatic investing switched off in App Control (CMA sandbox) the settings show but cannot be
     * changed (Erastus, 17 Dec 2026).
     *
     * @param  SettingsInput  $input
     * @return Settings
     */
    public function save(int $userId, array $input): array
    {
        $partyId = $this->store->partyOf($userId) ?? throw new CommandRejection('IDENTITY_VERIFICATION_REQUIRED', 403);
        if (! $this->features->enabled(PlatformFeature::AutomaticInvesting)) {
            throw new CommandRejection('FEATURE_SWITCHED_OFF', 409, null, ['enabled' => ['Automatic investing is switched off on Rozine for now, so its settings cannot be changed.']]);
        }
        if (InvestingStyle::tryFrom($input['style']) === null) {
            throw new CommandRejection('VALIDATION_FAILED', 422, null, ['style' => ['Choose Steady, Balanced or Ambitious.']]);
        }
        if ($input['monthly_budget'] < 0 || $input['monthly_budget'] > self::MAX_BUDGET) {
            throw new CommandRejection('VALIDATION_FAILED', 422, null, ['monthly_budget' => ['Enter a monthly budget between RWF 0 and RWF 5,000,000,000.']]);
        }
        $minimum = $this->store->institutionCommitment($partyId) === null ? 0 : $this->policies->value('institution_min_commitment');
        if ($input['enabled'] && $input['monthly_budget'] < $minimum) {
            throw new CommandRejection('VALIDATION_FAILED', 422, null,
                ['monthly_budget' => ['An institution distributes at least RWF '.number_format($minimum).' a month through Auto-Deploy.']]);
        }
        $sectors = array_values(array_unique(array_filter(array_map(trim(...), $input['excluded_sectors']), fn (string $sector): bool => $sector !== '')));
        if (count($sectors) > self::MAX_EXCLUDED_SECTORS) {
            throw new CommandRejection('VALIDATION_FAILED', 422, null, ['excluded_sectors' => ['Exclude at most '.self::MAX_EXCLUDED_SECTORS.' sectors.']]);
        }

        return $this->store->append($partyId, $userId, [...$input, 'excluded_sectors' => $sectors]);
    }

    /**
     * What a Party that never saved settings sees: switched off until they choose, Balanced, Reinvest
     * balance on, and an institution's budget at what it committed to.
     *
     * @return Settings
     */
    private static function defaults(?int $commitment): array
    {
        return ['id' => '', 'revision' => 0, 'enabled' => false, 'monthly_budget' => $commitment ?? 0, 'style' => InvestingStyle::Balanced->value,
            'reinvest' => true, 'excluded_sectors' => [], 'saved_at' => ''];
    }

    /**
     * Every sector a listed raise is in, with the ones already excluded, sorted.
     *
     * @param  list<string>  $excluded
     * @return list<string>
     */
    private function sectors(array $excluded): array
    {
        $sectors = array_unique([...array_map(fn (array $deal): string => (string) $deal['industry'], $this->catalogue->deals()), ...$excluded]);
        sort($sectors);

        return $sectors;
    }

    /**
     * "Get my money back" (INV-R04): what returns, and by when, if the investor switches off now. Money
     * already committed to raises not yet paid out, and each note's instalments still to come.
     *
     * @return array{committed: int, notes: int, notes_count: int, last_payout_on: string|null}
     */
    private function moneyBack(int $userId): array
    {
        $committed = array_sum(array_map(fn (array $purchase): int => (int) $purchase['principal']['amount'], $this->holdings->awaitingIssue($userId)));
        $today = CarbonImmutable::now('Africa/Kigali')->toDateString();
        $notes = 0;
        $count = 0;
        $last = null;
        $holdings = $this->holdings->forInvestor($userId);
        $paid = $this->payouts->forHoldings(array_column($holdings, 'id'));
        foreach ($holdings as $holding) {
            // An instalment already paid, early repayment included, is no longer to come (QA #953).
            $settled = array_merge([], ...array_column($paid[$holding['id']] ?? [], 'instalments'));
            $coming = array_filter($holding['schedule'], fn (array $instalment): bool => $instalment['due_on'] >= $today && ! in_array($instalment['index'], $settled, true));
            $count += $coming === [] ? 0 : 1;
            foreach ($coming as $instalment) {
                $notes += (int) $instalment['principal']['amount'] + (int) $instalment['return']['amount'];
                $last = $last === null || $instalment['due_on'] > $last ? $instalment['due_on'] : $last;
            }
        }

        return ['committed' => $committed, 'notes' => $notes, 'notes_count' => $count, 'last_payout_on' => $last];
    }

    /** @return list<array{id: string, campaign_id: string, business: string|null, units: int, amount: int, placed_at: string}> */
    private function standby(string $partyId): array
    {
        return array_map(fn (array $standby): array => ['id' => $standby['id'], 'campaign_id' => $standby['campaign_id'],
            'business' => $this->catalogue->card($standby['campaign_id'])['name'] ?? null, 'units' => $standby['units'],
            'amount' => $standby['units'] * $standby['unit_price'], 'placed_at' => $standby['placed_at']], $this->store->standby(null, $partyId));
    }

    /** @return list<array<string, mixed>> */
    private function recent(string $partyId): array
    {
        return array_map(function (array $commitment): array {
            $card = $this->catalogue->card($commitment['campaign_id']);

            return [...array_diff_key($commitment, ['unit_price' => true]), 'business' => $card['name'] ?? null,
                'amount' => $commitment['units'] * $commitment['unit_price']];
        }, $this->store->recent($partyId, 10));
    }
}
