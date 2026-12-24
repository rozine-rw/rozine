<?php

declare(strict_types=1);

namespace App\Infrastructure\Business;

use App\Application\Business\Contracts\BusinessConnections;
use App\Application\Business\Contracts\BusinessExposureStore;
use App\Application\Business\Contracts\CampaignClosureEvidence;
use App\Application\Business\Contracts\PrimaryCampaignSource;
use App\Application\Business\Contracts\PublishedCampaignEvidence;
use App\Application\Business\Contracts\ServicingRecord;
use App\Application\Operations\Contracts\CanonicalJson;
use App\Application\Primary\Contracts\CampaignFundingEvidence;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\PolicyChange;
use App\Domain\Primary\PrimaryTerms;
use App\Domain\Underwriting\FlatReturnPricing;
use App\Domain\Underwriting\LoanSchedule;
use App\Models\BusinessApplicationQuote;
use App\Models\BusinessApplicationRelease;
use App\Models\BusinessCampaign;
use App\Models\BusinessExposureReservation;
use App\Models\BusinessProfile;
use Brick\Math\BigInteger;
use Brick\Math\BigRational;
use DateTimeImmutable;
use Illuminate\Support\Facades\DB;
use LogicException;
use RuntimeException;

/** @phpstan-import-type CampaignInput from PrimaryCampaignSource */
final class EloquentPrimaryCampaignSource implements PrimaryCampaignSource
{
    public function __construct(private PublishedCampaignEvidence $publications, private CampaignClosureEvidence $closures,
        private BusinessExposureStore $exposures, private CanonicalJson $json, private BusinessConnections $connections, private CampaignFundingEvidence $fundings,
        private ServicingRecord $servicing) {}

    public function lockBusiness(string $campaignId): void
    {
        if (DB::transactionLevel() === 0) {
            throw new LogicException('PRIMARY_TRANSACTION_REQUIRED');
        }
        $candidate = BusinessCampaign::query()->whereKey($campaignId)->first()
            ?? throw new CommandRejection('CAMPAIGN_NOT_FOUND', 404);
        BusinessProfile::query()->whereKey($candidate->business_id)->lockForUpdate()->firstOrFail();
    }

    public function rejectKnownConnections(string $businessId, array $partyIds): void
    {
        if (DB::transactionLevel() === 0) {
            throw new LogicException('PRIMARY_TRANSACTION_REQUIRED');
        }
        $declared = $this->connections->lockDeclared($businessId);
        if (! $declared['complete']) {
            throw new CommandRejection('CONNECTION_ASSESSMENT_INCOMPLETE', 409);
        }
        if (array_intersect(array_map(strtolower(...), $partyIds), $declared['party_ids']) !== []) {
            throw new CommandRejection('CONNECTED_BUSINESS_INVESTMENT_PROHIBITED', 403);
        }
    }

    /** @return CampaignInput */
    public function lock(string $campaignId): array
    {
        return $this->lockedInput($campaignId, true);
    }

    public function lockForFunding(string $campaignId): array
    {
        return $this->lockedInput($campaignId, true, allowElapsed: true);
    }

    public function lockRetained(string $campaignId): array
    {
        return $this->lockedInput($campaignId, false);
    }

    public function presentation(string $campaignId): array
    {
        $publication = $this->publications->find($campaignId);
        $title = $publication['title'] ?? null;
        $business = $publication['public_evidence']['business']['name'] ?? null;
        $closure = $this->closures->find($campaignId);
        /** @var 'cancelled'|'expired'|'failed_closing'|null $phase */
        $phase = $closure === null ? null : $closure['phase'];

        return ['title' => is_string($title) ? $title : throw new RuntimeException('CAMPAIGN_INTEGRITY_FAILED'),
            'business' => is_string($business) ? $business : throw new RuntimeException('CAMPAIGN_INTEGRITY_FAILED'),
            'closed' => $closure !== null, 'closure' => $phase];
    }

    /** @return array{principal: string, expires_at: DateTimeImmutable} */
    public function raise(string $campaignId): array
    {
        $campaign = BusinessCampaign::query()->whereKey($campaignId)->firstOrFail();

        return ['principal' => $campaign->principal, 'expires_at' => $campaign->expires_at->toDateTimeImmutable()];
    }

    /** @return CampaignInput */
    private function lockedInput(string $campaignId, bool $requireOpen, bool $allowElapsed = false): array
    {
        $this->lockBusiness($campaignId);
        $campaign = BusinessCampaign::query()->whereKey($campaignId)->lockForUpdate()->firstOrFail();
        $payload = $this->publications->find($campaign->id);
        $closure = $this->closures->find($campaign->id);
        if ($requireOpen && ! $allowElapsed && $this->fundings->find($campaign->id) !== null) {
            throw new CommandRejection('CAMPAIGN_FUNDED');
        }
        if ($requireOpen && ($closure !== null || now()->lt($campaign->live_at) || (! $allowElapsed && now()->gte($campaign->expires_at)))) {
            throw new CommandRejection('CAMPAIGN_CLOSED');
        }
        $release = BusinessApplicationRelease::query()->whereKey($campaign->business_application_release_id)->firstOrFail();
        $retained = $release->payload;
        if (! hash_equals($release->sha256, hash('sha256', $this->json->encode($retained)))
            || ($retained['release_id'] ?? null) !== $release->id
            || ($retained['business_id'] ?? null) !== $campaign->business_id || $release->business_id !== $campaign->business_id
            || ($retained['application_id'] ?? null) !== $campaign->business_application_id || $release->business_application_id !== $campaign->business_application_id
            || ($retained['exposure_reservation_id'] ?? null) !== $campaign->exposure_reservation_id || $release->exposure_reservation_id !== $campaign->exposure_reservation_id
            || ($retained['actor_user_id'] ?? null) !== $release->actor_user_id
            || $this->json->encode($retained['binding'] ?? []) !== $this->json->encode($payload['binding'] ?? [])
            || ($payload['binding']['reservation_id'] ?? null) !== $campaign->exposure_reservation_id
            || ($payload['binding']['principal'] ?? null) !== $campaign->principal) {
            throw new RuntimeException('APPLICATION_RELEASE_INTEGRITY_FAILED');
        }
        $exposure = array_find($this->exposures->current($campaign->business_id), fn (array $item): bool => $item['id'] === $campaign->exposure_reservation_id);
        $reservation = BusinessExposureReservation::query()->whereKey($campaign->exposure_reservation_id)->firstOrFail();
        $quoteBinding = $payload['binding']['application']['quote'] ?? [];
        // A note repaid in full has released its exposure (`BusinessExposureStore::current`); its principal stays retained.
        $repaid = array_find($exposure !== null || $closure !== null ? [] : $this->servicing->forBusiness($campaign->business_id)['repaid'],
            fn (array $note): bool => $note['exposure_reservation_id'] === $campaign->exposure_reservation_id);
        $retainedPrincipal = $exposure['principal'] ?? ($closure['principal_released'] ?? ($repaid === null ? null : $reservation->principal));
        if ($retainedPrincipal !== $campaign->principal
            || ($reservation->payload['quote_id'] ?? null) !== ($quoteBinding['id'] ?? null)
            || ($reservation->payload['quote_sha256'] ?? null) !== ($quoteBinding['sha256'] ?? null)) {
            throw new RuntimeException('BUSINESS_EXPOSURE_INTEGRITY_FAILED');
        }

        return ['id' => $campaign->id, 'business_id' => $campaign->business_id, 'application_id' => $campaign->business_application_id,
            'exposure_reservation_id' => $campaign->exposure_reservation_id, 'publication_sha256' => $campaign->sha256,
            ...$this->terms($campaign, $payload), 'live_at' => $campaign->live_at->toDateTimeImmutable(), 'expires_at' => $campaign->expires_at->toDateTimeImmutable()];
    }

    /**
     * @param  array<string, mixed>  $publication
     * @return array{principal: string, units: string, unit_price: string, rate_pct: string, term_months: int, policy_version: string, payments: list<string>, business_rate_pct: string, business_payments: list<string>}
     */
    private function terms(BusinessCampaign $campaign, array $publication): array
    {
        $disclosed = $publication['quote'] ?? [];
        $quote = BusinessApplicationQuote::query()->where('business_application_id', $campaign->business_application_id)
            ->whereKey($disclosed['quote_id'] ?? '')->first();
        if ($quote === null) {
            throw new RuntimeException('APPLICATION_QUOTE_INTEGRITY_FAILED');
        }
        $payload = $quote->payload;
        $binding = $publication['binding']['application']['quote'] ?? [];
        $offer = $payload['result']['capacity']['offer'] ?? [];
        $principal = $campaign->principal;
        $tenor = $payload['draft']['term_months'] ?? null;
        $rate = $payload['result']['pricing']['percent'] ?? null;
        $policy = $payload['policy_version'] ?? null;
        if (! hash_equals($quote->sha256, hash('sha256', $this->json->encode($payload)))
            || ($binding['id'] ?? null) !== $quote->id || ($binding['revision'] ?? null) !== $quote->revision || ($binding['sha256'] ?? null) !== $quote->sha256
            || ($payload['result']['eligible'] ?? null) !== true || ($disclosed['status'] ?? null) !== 'ready'
            || ! is_int($tenor) || $tenor < PrimaryTerms::SHORTEST_TERM_MONTHS || $tenor > PrimaryTerms::LONGEST_TERM_MONTHS || ! is_string($rate) || ! preg_match(PrimaryTerms::RATE_PATTERN, $rate)
            || ! is_string($policy) || trim($policy) === '' || ! preg_match('/^[1-9][0-9]{6,8}$/D', $principal)
            || BigInteger::of($principal)->isLessThan(LoanSchedule::SMALLEST_PRINCIPAL) || BigInteger::of($principal)->isGreaterThan(PolicyChange::SETTINGS['max_principal']['max'])
            || preg_match('/^[1-9][0-9]{3,5}$/D', $campaign->unit_price) !== 1 || ! BigInteger::of($principal)->mod($campaign->unit_price)->isZero()) {
            throw new RuntimeException('APPLICATION_QUOTE_INTEGRITY_FAILED');
        }
        $schedule = LoanSchedule::build($principal, $tenor, BigRational::of($rate)->dividedBy(100));
        $money = $schedule->toArray();
        $payments = array_map(strval(...), $schedule->instalments);
        $instalments = array_map(fn (string $amount): array => ['currency' => 'RWF', 'amount' => $amount], $payments);
        // The raise is sold in units of the price its quote was sized under (24 Dec 2026), RWF 5,000 before then.
        $units = (string) BigInteger::of($principal)->dividedBy($campaign->unit_price);
        $expected = ['status' => 'ready', 'quote_id' => $quote->id, 'quote_revision' => $quote->revision,
            'policy_version' => $policy, 'principal' => $money['principal'], 'term_months' => $tenor, 'rate_pct' => $rate,
            'interest' => $money['contractual_return'], 'total' => $money['total'], 'units' => $units,
            'unit_price' => ['currency' => 'RWF', 'amount' => $campaign->unit_price],
            'schedule' => array_map(fn (int $index, array $amount): array => ['instalment' => $index + 1, 'amount' => $amount], array_keys($instalments), $instalments)];
        if ($this->json->encode(array_intersect_key($offer, $money)) !== $this->json->encode($money)
            || ($offer['units'] ?? null) !== $units
            || $this->json->encode(array_intersect_key($disclosed, $expected)) !== $this->json->encode($expected)) {
            throw new RuntimeException('APPLICATION_QUOTE_INTEGRITY_FAILED');
        }

        // UW-R05, FEE-R01: the business pays the quoted rate, holders are issued rights at the investor
        // rate, and the difference is the spread its pricing version carries: two points under the v4.1
        // table, none since 14 Dec 2026. A quote priced before v4.1 has no investor rate, so its holders
        // keep the full rate.
        $investorRate = $payload['result']['pricing']['investor_percent'] ?? null;
        $holderPayments = $payments;
        if ($investorRate !== null) {
            $spread = FlatReturnPricing::spreadPoints($policy);
            if (! is_string($investorRate) || ! preg_match(PrimaryTerms::RATE_PATTERN, $investorRate) || $spread === null
                || ! BigRational::of($rate)->minus($investorRate)->isEqualTo($spread)) {
                throw new RuntimeException('APPLICATION_QUOTE_INTEGRITY_FAILED');
            }
            $holderPayments = array_map(strval(...), LoanSchedule::build($principal, $tenor, BigRational::of($investorRate)->dividedBy(100))->instalments);
        }

        return ['principal' => $principal, 'units' => $units, 'unit_price' => $campaign->unit_price, 'rate_pct' => $investorRate ?? $rate, 'term_months' => $tenor,
            'policy_version' => $policy, 'payments' => $holderPayments, 'business_rate_pct' => $rate, 'business_payments' => $payments];
    }
}
