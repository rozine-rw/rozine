<?php

declare(strict_types=1);

namespace App\Infrastructure\Business\Perks;

use App\Application\Auditor\WithAcceptedAuditAssignment;
use App\Application\Business\Contracts\AcceptedApplicationStore;
use App\Application\Business\WithBusinessAuthority;
use App\Application\Identity\VerifyAuthenticator;
use App\Application\Perks\Contracts\InvestorPerks;
use App\Domain\Operations\CommandRejection;
use App\Domain\Perks\PerkAffordability;
use App\Domain\Perks\PerkTerms;
use App\Models\BusinessApplication;
use App\Models\BusinessCampaign;
use App\Models\BusinessProspectusVersion;
use App\Models\BusinessSite;
use App\Models\InvestorPerk;
use Brick\Math\BigInteger;
use Brick\Math\RoundingMode;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

/**
 * Investor perks in `investor_perks`. Business writes run under the business's own authority and
 * an advisory lock per application; partner confirmation runs inside the accepted assignment's
 * locks and needs the partner's authenticator code. The database refuses any change to a perk's
 * terms, and any change at all once it is confirmed, other than its end.
 *
 * @phpstan-import-type Perk from InvestorPerks
 * @phpstan-import-type ListingPerk from InvestorPerks
 * @phpstan-import-type Basis from PerkAffordability
 */
final readonly class EloquentInvestorPerks implements InvestorPerks
{
    /** Days of commitments the median needs before it replaces the RWF 20,000 default (PRK-R02). */
    private const int MEDIAN_DAYS = 90;

    public function __construct(
        private WithBusinessAuthority $authority,
        private WithAcceptedAuditAssignment $assignments,
        private AcceptedApplicationStore $accepted,
        private VerifyAuthenticator $authenticator,
    ) {}

    public function listing(int $userId, int $contextRevision, string $businessId, string $applicationId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'business.view', null,
            fn (array $business): array => $this->present($this->application($business['id'], $applicationId)));
    }

    public function draft(int $userId, int $contextRevision, string $businessId, string $applicationId, array $input, string $requestId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'application.save', null,
            function (array $business) use ($userId, $applicationId, $input, $requestId): array {
                $application = $this->application($business['id'], $applicationId);
                $this->lock($application->id);
                if (InvestorPerk::query()->where('request_id', $requestId)->where('business_application_id', $application->id)->exists()) {
                    return $this->present($application);
                }
                $this->editable($application);
                $terms = PerkTerms::fromInput($input);
                $basis = $this->basis($application) ?? throw new CommandRejection('PERK_BASIS_UNAVAILABLE', 409);
                $judgement = PerkAffordability::judge($terms, $basis);
                if (! $judgement['passes']) {
                    throw new CommandRejection('PERK_NOT_AFFORDABLE', 422, fieldErrors: ['affordability' => [
                        'This perk could cost up to RWF '.number_format((int) $judgement['worst_case']).' a month, more than RWF '
                        .number_format((int) $judgement['limit']).' (10% of the cash left after the instalment). Lower the discount, the maximum or the uses a month.']]);
                }
                $now = CarbonImmutable::now('UTC');
                $this->current($application->id)?->forceFill(['withdrawn_at' => $now])->save();
                (new InvestorPerk)->forceFill([...$terms, 'business_id' => $application->business_id, 'business_application_id' => $application->id,
                    'affordability' => [...$judgement, 'basis' => $basis], 'drafted_by_user_id' => $userId, 'drafted_at' => $now,
                    'request_id' => $requestId])->save();

                return $this->present($application);
            });
    }

    public function withdraw(int $userId, int $contextRevision, string $businessId, string $applicationId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'application.save', null,
            function (array $business) use ($applicationId): array {
                $application = $this->application($business['id'], $applicationId);
                $this->lock($application->id);
                $this->editable($application);
                $this->current($application->id)?->forceFill(['withdrawn_at' => CarbonImmutable::now('UTC')])->save();

                return $this->present($application);
            });
    }

    public function forAuditor(int $userId, int $contextRevision, string $assignmentId): array
    {
        return $this->assignments->read($userId, $contextRevision, $assignmentId,
            fn (array $assignment): array => $this->ofBusiness($assignment['business_id']));
    }

    public function confirm(int $userId, int $contextRevision, string $assignmentId, string $perkId, string $code): array
    {
        return $this->assignments->handle($userId, $contextRevision, $assignmentId, function (array $assignment) use ($userId, $perkId, $code): array {
            $applicationId = InvestorPerk::query()->whereKey($perkId)->where('business_id', $assignment['business_id'])->value('business_application_id')
                ?? throw new CommandRejection('PERK_NOT_FOUND', 404);
            // Read the perk again under the application's lock, so a draft withdrawn meanwhile is never confirmed.
            $this->lock((string) $applicationId);
            $perk = InvestorPerk::query()->whereKey($perkId)->whereNull('withdrawn_at')->first()
                ?? throw new CommandRejection('PERK_NOT_FOUND', 404);
            if ($perk->confirmed_at !== null) {
                return $this->ofBusiness($assignment['business_id']);
            }
            if (! $this->sellsDirect($perk->business_id)) {
                throw new CommandRejection('PERK_NOT_ELIGIBLE', 409);
            }
            $this->authenticator->handle($userId, $code);
            $perk->forceFill(['confirmed_by_user_id' => $userId, 'confirmed_assignment_id' => $assignment['id'],
                'confirmed_at' => CarbonImmutable::now('UTC')])->save();

            return $this->ofBusiness($assignment['business_id']);
        });
    }

    public function forCampaign(string $campaignId): ?array
    {
        $applicationId = BusinessCampaign::query()->whereKey($campaignId)->value('business_application_id');
        $perk = is_string($applicationId) ? $this->current($applicationId) : null;

        return $perk?->confirmed_at === null ? null : self::perk($perk);
    }

    public function awaitingConfirmation(string $applicationId): bool
    {
        return InvestorPerk::query()->where('business_application_id', $applicationId)->whereNull('withdrawn_at')->whereNull('confirmed_at')->exists();
    }

    /** @return ListingPerk */
    private function present(BusinessApplication $application): array
    {
        $perk = $this->current($application->id);
        $barred = InvestorPerk::query()->where('business_id', $application->business_id)->where('end_reason', 'claims')->exists();
        $direct = $this->sellsDirect($application->business_id);

        return ['application_id' => $application->id, 'eligible' => $direct && ! $barred,
            'reason' => $barred ? 'barred' : ($direct ? null : 'no_direct_site'), 'perk' => $perk === null ? null : self::perk($perk),
            'basis' => $this->basis($application), 'locked' => $perk?->confirmed_at !== null || $this->sealed($application->id),
            'default_median' => PerkAffordability::DEFAULT_MEDIAN];
    }

    /** @return list<Perk> */
    private function ofBusiness(string $businessId): array
    {
        return array_values(InvestorPerk::query()->where('business_id', $businessId)->whereNull('withdrawn_at')->orderByDesc('drafted_at')
            ->get()->map(fn (InvestorPerk $perk): array => self::perk($perk))->all());
    }

    /** @return Perk */
    private static function perk(InvestorPerk $perk): array
    {
        $affordability = $perk->affordability;
        unset($affordability['basis']);

        return ['id' => $perk->id, 'kind' => $perk->kind, 'percent' => $perk->percent, 'max_per_use' => $perk->max_per_use === null ? null : (string) $perk->max_per_use,
            'fixed_amount' => $perk->fixed_amount === null ? null : (string) $perk->fixed_amount, 'uses_per_month' => $perk->uses_per_month,
            'items' => array_map(fn (array $item): array => ['name' => (string) $item['name'], 'price' => (string) $item['price']], $perk->items),
            'affordability' => $affordability,
            'status' => $perk->ended_at !== null ? 'ended' : ($perk->confirmed_at !== null ? 'confirmed' : 'draft'),
            'drafted_at' => $perk->drafted_at->toIso8601String(), 'confirmed_at' => $perk->confirmed_at?->toIso8601String(),
            'ended_at' => $perk->ended_at?->toIso8601String(), 'end_reason' => $perk->end_reason];
    }

    /**
     * What the affordability test is judged on (PRK-R02), from the accepted application's current
     * release input: the raise target, the first instalment, and the verified net operating cash a
     * month. Null when the terms no longer hold (a stale quote, a changed mandate).
     *
     * @return Basis|null
     */
    private function basis(BusinessApplication $application): ?array
    {
        try {
            return $this->accepted->withReleaseInput($application->business_id, $application->id, function (array $input): array {
                $evidence = $input['public_evidence'] ?? [];
                $months = (int) ($evidence['period']['months'] ?? 0);
                $net = (string) ($evidence['totals']['net_profit']['amount'] ?? '0');

                return ['target' => (string) $input['principal'], 'median_commitment' => $this->medianCommitment(),
                    'monthly_cash' => $months < 1 ? '0' : (string) BigInteger::of($net)->dividedBy($months, RoundingMode::Down),
                    'instalment' => (string) ($input['quote']['schedule'][0]['amount']['amount'] ?? '0')];
            });
        } catch (CommandRejection) {
            return null;
        }
    }

    /** The median commitment over the last 90 days, once Rozine has 90 days of commitments; RWF 20,000 until then. */
    private function medianCommitment(): string
    {
        $since = CarbonImmutable::now('UTC')->subDays(self::MEDIAN_DAYS);
        $row = DB::selectOne('SELECT MIN(c.confirmed_at) AS first, percentile_disc(0.5) WITHIN GROUP (ORDER BY r.principal)
            FILTER (WHERE c.confirmed_at >= ?) AS median
            FROM primary_commitments c JOIN primary_reservations r ON r.id = c.primary_reservation_id', [$since]);
        if ($row === null || $row->first === null || $row->median === null || CarbonImmutable::parse((string) $row->first)->greaterThan($since)) {
            return PerkAffordability::DEFAULT_MEDIAN;
        }

        return (string) BigInteger::of(explode('.', (string) $row->median)[0]);
    }

    /** A perk can change only before the partner confirms it and before the prospectus is signed. */
    private function editable(BusinessApplication $application): void
    {
        if (! $this->sellsDirect($application->business_id)
            || InvestorPerk::query()->where('business_id', $application->business_id)->where('end_reason', 'claims')->exists()) {
            throw new CommandRejection('PERK_NOT_ELIGIBLE', 409);
        }
        if ($this->sealed($application->id) || $this->current($application->id)?->confirmed_at !== null) {
            throw new CommandRejection('PERK_LOCKED', 409);
        }
    }

    private function sealed(string $applicationId): bool
    {
        return BusinessProspectusVersion::query()->where('business_application_id', $applicationId)->where('kind', 'signed')->exists()
            || BusinessCampaign::query()->where('business_application_id', $applicationId)->exists();
    }

    private function sellsDirect(string $businessId): bool
    {
        return BusinessSite::query()->where('business_id', $businessId)->whereNull('ended_at')->where('sells_direct', true)->exists();
    }

    private function current(string $applicationId): ?InvestorPerk
    {
        return InvestorPerk::query()->where('business_application_id', $applicationId)->whereNull('withdrawn_at')->first();
    }

    private function application(string $businessId, string $applicationId): BusinessApplication
    {
        return BusinessApplication::query()->where('business_id', $businessId)->whereKey($applicationId)->first()
            ?? throw new CommandRejection('APPLICATION_NOT_FOUND', 404);
    }

    private function lock(string $applicationId): void
    {
        DB::select('SELECT pg_advisory_xact_lock(hashtextextended(?, 0))', ['investor-perks|'.$applicationId]);
    }
}
