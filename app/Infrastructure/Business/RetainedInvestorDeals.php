<?php

declare(strict_types=1);

namespace App\Infrastructure\Business;

use App\Application\Auditor\Contracts\AuditReportPublicationStore;
use App\Application\Auditor\Contracts\PublishedMonthlyReports;
use App\Application\Business\Contracts\BusinessPhotos;
use App\Application\Business\Contracts\CampaignClosureEvidence;
use App\Application\Business\Contracts\InvestorDealCatalogue;
use App\Application\Business\Contracts\PublishedCampaignEvidence;
use App\Application\Operations\Contracts\CanonicalJson;
use App\Models\BusinessApplicationQuote;
use App\Models\BusinessCampaign;
use App\Models\BusinessCampaignClosure;
use Brick\Math\BigInteger;
use Brick\Math\RoundingMode;
use Carbon\CarbonImmutable;
use RuntimeException;

/**
 * Projects retained publications for Investors. Only the allowlisted aggregates leave this class:
 * the business name, industry and district, the published rating, the immutable accepted draft's
 * story and use of funds, average monthly revenue, the photos the Business published and the publication's own economics. No
 * address, company code, officer, statement, raw evidence or Auditor original is ever read out.
 * An open raise keeps its own lifecycle: `funded` needs the retained funding lock, and a full or
 * elapsed raise without one stays pending settlement rather than borrowing a settled state.
 *
 * @phpstan-import-type PublishedMonthlyReport from PublishedMonthlyReports
 */
final class RetainedInvestorDeals implements InvestorDealCatalogue
{
    private const int LIMIT = 50;

    private const int JUST_LISTED_HOURS = 72;

    private const array ACCENTS = ['green', 'blue', 'amber', 'purple', 'teal', 'magenta', 'ink'];

    public function __construct(private PublishedCampaignEvidence $publications, private CampaignClosureEvidence $closures,
        private CampaignProgress $progress, private CanonicalJson $json, private AuditReportPublicationStore $reports,
        private PublishedMonthlyReports $monthly, private BusinessPhotos $photos) {}

    public function deals(): array
    {
        $ids = BusinessCampaign::query()->whereNotIn('id', BusinessCampaignClosure::query()->select('business_campaign_id'))
            ->orderByDesc('live_at')->orderByDesc('id')->limit(self::LIMIT)->pluck('id');

        return array_values(array_filter(array_map(fn (string $id): ?array => $this->project($id, false), $ids->all())));
    }

    public function deal(string $campaignId): ?array
    {
        if (! BusinessCampaign::query()->whereKey($campaignId)->exists() || $this->closures->find($campaignId) !== null) {
            return null;
        }

        return $this->project($campaignId, true);
    }

    public function card(string $campaignId): ?array
    {
        return BusinessCampaign::query()->whereKey($campaignId)->exists() ? $this->project($campaignId, false) : null;
    }

    public function updates(string $campaignId): array
    {
        $businessId = BusinessCampaign::query()->whereKey($campaignId)->value('business_id');

        return is_string($businessId) ? array_map(fn (array $report): array => self::update($report), $this->monthly->forBusiness($businessId)) : [];
    }

    /**
     * One published monthly report as the Deal and Holding pages show it. A report is healthy when
     * the business was operating and every count matched its statements; anything else is on watch.
     *
     * @param  PublishedMonthlyReport  $report
     * @return array<string, mixed>
     */
    private static function update(array $report): array
    {
        $money = fn (string $amount): array => ['currency' => 'RWF', 'amount' => $amount];
        $kigali = fn (string $day): string => CarbonImmutable::parse($day, 'Africa/Kigali')->toIso8601String();
        // `summary_code` lets the page say it in the investor's language (QA #1147); `summary` stays English for the API.
        [$status, $summary, $code] = match (true) {
            $report['operational_status'] !== 'active' => ['watch', "Watch · operations {$report['operational_status']} when audited", $report['operational_status']],
            $report['differences'] => ['watch', 'Watch · the Audit Partner noted a difference', 'difference'],
            default => ['healthy', 'Verified · figures match the statements', 'verified'],
        };

        return ['id' => $report['report_id'], 'month' => $kigali($report['period'].'-01'), 'status' => $status, 'summary' => $summary, 'summary_code' => $code,
            'net' => $money($report['net']), 'inflow' => $money($report['inflow']), 'outflow' => $money($report['outflow']),
            'business_note' => $report['business_note'],
            'auditor' => ['name' => $report['auditor']['name'], 'licence' => $report['auditor']['licence'], 'verified_on' => $kigali($report['auditor']['sealed_on'])],
            'auditor_note' => $report['auditor_note'], 'photos' => []];
    }

    /** @return array<string, mixed>|null */
    private function project(string $campaignId, bool $detail): ?array
    {
        $payload = $this->publications->find($campaignId);
        $evidence = $payload['public_evidence'];
        $rating = $evidence['rating'] ?? null;
        $revenue = $evidence['totals']['revenue']['amount'] ?? null;
        $months = $evidence['period']['months'] ?? null;
        if ($rating === null || $revenue === null || ! is_int($months) || $months < 1) {
            return null;
        }
        $draft = $this->acceptedDraft($payload);
        $reportId = $payload['binding']['report']['id'] ?? null;
        $audit = is_string($reportId) ? $this->reports->investorSummary($reportId) : null;
        $progress = $this->progress->project($campaignId, $payload)['progress'];
        $principal = BigInteger::of($payload['principal']);
        $total = $payload['quote']['units'];
        $funded = in_array($progress['phase'], ['funded', 'disbursed'], true);
        $raised = $progress['committed']['amount'];
        $card = ['campaign_id' => $campaignId, 'revision' => 1, 'name' => $evidence['business']['name'],
            'accent' => self::ACCENTS[hexdec(substr(hash('sha256', $payload['business_id']), 0, 6)) % count(self::ACCENTS)],
            'industry' => $evidence['business']['industry'], 'district' => $evidence['business']['district'],
            'rating' => ['band' => $rating['band'], 'score' => $rating['score']], 'audited' => $audit !== null,
            'just_listed' => now()->subHours(self::JUST_LISTED_HOURS)->lt($payload['recorded_at']), 'photos' => $this->photos($campaignId, $payload['business_id']),
            'raised' => ['currency' => 'RWF', 'amount' => $raised], 'target' => ['currency' => 'RWF', 'amount' => (string) $principal],
            'funded_pct' => $funded ? '100.0' : $progress['funded_pct'],
            'left_to_fill' => ['currency' => 'RWF', 'amount' => $funded ? '0' : $progress['remaining']['amount']],
            'avg_monthly_revenue' => ['currency' => 'RWF', 'amount' => (string) BigInteger::of($revenue)->dividedBy($months, RoundingMode::HalfUp)],
            'units' => $funded ? ['total' => $total, 'available' => '0', 'reserved' => '0', 'committed' => $total]
                : ['total' => $total, 'available' => $progress['units']['available'], 'reserved' => $progress['units']['reserved'], 'committed' => $progress['units']['committed']],
            'unit_price' => $payload['quote']['unit_price'], 'investors' => $progress['investors'],
            'lifecycle' => match (true) {
                $progress['phase'] === 'disbursed' => 'issued',
                $funded && $progress['lifecycle'] === 'disbursing' => 'disbursing',
                $funded => 'funded',
                default => $progress['lifecycle'],
            }, 'restriction' => null,
            'clock' => ['starts_at' => $payload['recorded_at'], 'expires_at' => $payload['expires_at']],
            'listing_fee' => $payload['listing_fee'], 'story' => $draft['story'],
            // Investors earn the Business's rate less the 2-point spread (BRS v4.1 UW-R05); a quote priced before v4.1 has no spread.
            'rate_pct' => $payload['quote']['investor_rate_pct'] ?? $payload['quote']['rate_pct'], 'term_months' => $payload['quote']['term_months']];
        if (! $detail) {
            return $card;
        }

        return [...$card, 'use_of_funds' => $draft['use_of_funds'],
            'financials' => ['avg_monthly_revenue' => $card['avg_monthly_revenue'], 'ebitda' => ['value' => null, 'unavailable' => 'NOT_SOURCED_AS_EBITDA']],
            'rationale' => null, 'track_record' => null,
            'about' => ['description' => $draft['story'], 'industry' => $card['industry'], 'district' => $card['district']],
            'audit' => $audit === null ? null : ['standard' => null, 'partner' => $audit['partner'], 'licence' => $audit['licence'],
                'verified_on' => $audit['verified_on'], 'digest' => $audit['digest'], 'reconciliation_statement' => null, 'tolerance' => null],
            'updates' => $this->updates($campaignId), 'overdue_report' => null];
    }

    /**
     * The Business's published photos as the card and the Photos section show them: the public media
     * URL when the photo has one, otherwise the deal photo route carrying the bytes' digest, so a
     * replaced photo is never served from a stale browser cache.
     *
     * @return list<array{url: string, caption: string}>
     */
    private function photos(string $campaignId, string $businessId): array
    {
        return array_map(fn (array $photo): array => ['url' => $photo['url'] ?? route('investor.deals.photo',
            ['campaign' => $campaignId, 'photo' => $photo['id'], 'v' => substr($photo['sha256'], 0, 12)], false), 'caption' => $photo['caption']],
            $this->photos->published($businessId));
    }

    /**
     * The draft the Business accepted, from the quote the publication pins.
     *
     * @param  array<string, mixed>  $payload
     * @return array{story: string, use_of_funds: list<string>}
     */
    private function acceptedDraft(array $payload): array
    {
        $quote = BusinessApplicationQuote::query()->whereKey($payload['quote']['quote_id'])->first();
        if ($quote === null || ! hash_equals($quote->sha256, hash('sha256', $this->json->encode($quote->payload)))
            || $quote->payload['application_id'] !== $payload['application_id']) {
            throw new RuntimeException('CAMPAIGN_QUOTE_INTEGRITY_FAILED');
        }

        return ['story' => $quote->payload['draft']['story'], 'use_of_funds' => $quote->payload['draft']['use_of_funds']];
    }
}
