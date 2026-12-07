<?php

declare(strict_types=1);

namespace App\Infrastructure\Business\Perks;

use App\Application\Auditor\WithAcceptedAuditAssignment;
use App\Application\Business\WithBusinessAuthority;
use App\Application\Perks\Contracts\PerkClaims;
use App\Domain\Operations\CommandRejection;
use App\Models\BusinessSite;
use App\Models\InvestorPerk;
use App\Models\PerkClaim;
use App\Models\PerkPause;
use App\Models\PerkUse;
use Carbon\CarbonImmutable;

/**
 * Claims and pauses in `perk_claims` and `perk_pauses`. The owner's view carries no investor:
 * only counts, times and places. The database keeps every claim as made and lets the answer and
 * the decision each be given once.
 *
 * @phpstan-import-type OwnerLog from PerkClaims
 * @phpstan-import-type PerkCheck from PerkClaims
 */
final readonly class EloquentPerkClaims implements PerkClaims
{
    public function __construct(private WithBusinessAuthority $authority, private WithAcceptedAuditAssignment $assignments) {}

    public function ownerLog(int $userId, int $contextRevision, string $businessId, ?string $month): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'business.view', null,
            fn (array $business): array => $this->owner($business['id'], $month));
    }

    public function answer(int $userId, int $contextRevision, string $businessId, string $claimId, string $answer): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'business.profile.update', null,
            function (array $business) use ($userId, $claimId, $answer): array {
                $claim = PerkClaim::query()->whereKey($claimId)->where('business_id', $business['id'])->lockForUpdate()->first()
                    ?? throw new CommandRejection('PERK_CLAIM_NOT_FOUND', 404);
                $now = CarbonImmutable::now('UTC');
                if ($claim->owner_answer !== null || ! $now->lessThanOrEqualTo($claim->claimed_at->addDays(PerkClaim::ANSWER_DAYS))) {
                    throw new CommandRejection('PERK_ANSWER_CLOSED', 409);
                }
                $claim->forceFill(['owner_answer' => $answer, 'answered_by_user_id' => $userId, 'answered_at' => $now])->save();

                return $this->owner($business['id'], PerkClaim::month($claim->claimed_at));
            });
    }

    public function check(int $userId, int $contextRevision, string $assignmentId): array
    {
        return $this->assignments->read($userId, $contextRevision, $assignmentId,
            fn (array $assignment): array => $this->forPartner($assignment['business_id']));
    }

    public function decide(int $userId, int $contextRevision, string $assignmentId, string $claimId, string $decision): array
    {
        return $this->assignments->handle($userId, $contextRevision, $assignmentId, function (array $assignment) use ($userId, $claimId, $decision): array {
            $claim = PerkClaim::query()->whereKey($claimId)->where('business_id', $assignment['business_id'])->lockForUpdate()->first()
                ?? throw new CommandRejection('PERK_CLAIM_NOT_FOUND', 404);
            if ($claim->decision === null) {
                $claim->forceFill(['decision' => $decision, 'decided_by_user_id' => $userId, 'decided_assignment_id' => $assignment['id'],
                    'decided_at' => CarbonImmutable::now('UTC')])->save();
            } elseif ($claim->decision !== $decision) {
                throw new CommandRejection('PERK_CLAIM_DECIDED', 409);
            }

            return $this->forPartner($assignment['business_id']);
        });
    }

    public function resume(int $userId, int $contextRevision, string $assignmentId, string $pauseId): array
    {
        return $this->assignments->handle($userId, $contextRevision, $assignmentId, function (array $assignment) use ($userId, $pauseId): array {
            $pause = PerkPause::query()->whereKey($pauseId)->whereIn('perk_id', InvestorPerk::query()->select('id')
                ->where('business_id', $assignment['business_id']))->lockForUpdate()->first()
                ?? throw new CommandRejection('PERK_PAUSE_NOT_FOUND', 404);
            if ($pause->resumed_at === null) {
                $pause->forceFill(['resumed_at' => CarbonImmutable::now('UTC'), 'resumed_by_user_id' => $userId,
                    'resumed_assignment_id' => $assignment['id']])->save();
            }

            return $this->forPartner($assignment['business_id']);
        });
    }

    /** @return OwnerLog */
    private function owner(string $businessId, ?string $month): array
    {
        $now = CarbonImmutable::now(PerkClaim::ZONE);
        $months = array_map(fn (int $back): string => $now->startOfMonth()->subMonths($back)->format('Y-m'), range(0, 5));
        $month = in_array($month, $months, true) ? $month : $months[0];
        $uses = PerkUse::query()->where('business_id', $businessId)->where('month', $month)->get(['scanned_at', 'status']);
        $byDay = [];
        $byHour = [];
        foreach ($uses as $use) {
            $local = $use->scanned_at->setTimezone(PerkClaim::ZONE);
            $byDay[$local->format('Y-m-d')] = ($byDay[$local->format('Y-m-d')] ?? 0) + 1;
            $byHour[(int) $local->format('G')] = ($byHour[(int) $local->format('G')] ?? 0) + 1;
        }
        ksort($byDay);
        ksort($byHour);
        $utcNow = CarbonImmutable::now('UTC');
        $claims = PerkClaim::query()->where('business_id', $businessId)->where('month', $month)->orderByDesc('claimed_at')->get();
        $labels = BusinessSite::query()->whereIn('id', $claims->pluck('site_id')->unique())->pluck('label', 'id');

        return ['month' => $month, 'months' => $months, 'uses' => $uses->count(), 'applied' => $uses->where('status', 'applied')->count(),
            'by_day' => array_map(fn (string $day, int $count): array => ['day' => $day, 'uses' => $count], array_keys($byDay), array_values($byDay)),
            'by_hour' => array_map(fn (int $hour, int $count): array => ['hour' => $hour, 'uses' => $count], array_keys($byHour), array_values($byHour)),
            'claims' => array_values($claims->map(function (PerkClaim $claim) use ($labels, $utcNow): array {
                $until = $claim->claimed_at->addDays(PerkClaim::ANSWER_DAYS);

                return ['id' => $claim->id, 'claimed_at' => $claim->claimed_at->toIso8601String(), 'site_label' => (string) $labels->get($claim->site_id, ''),
                    'answer' => $claim->owner_answer, 'answered_at' => $claim->answered_at?->toIso8601String(), 'answer_until' => $until->toIso8601String(),
                    'can_answer' => $claim->owner_answer === null && $utcNow->lessThanOrEqualTo($until), 'decision' => $claim->decision];
            })->all()),
            'paused' => InvestorPerk::query()->where('business_id', $businessId)->whereNull('ended_at')->pluck('id')
                ->contains(fn (string $perkId): bool => PerkClaim::paused($perkId, $utcNow))];
    }

    /** @return PerkCheck */
    private function forPartner(string $businessId): array
    {
        $claims = PerkClaim::query()->where('business_id', $businessId)->whereNull('decision')->orderBy('claimed_at')->get();
        $labels = BusinessSite::query()->whereIn('id', $claims->pluck('site_id')->unique())->pluck('label', 'id');
        $perks = InvestorPerk::query()->where('business_id', $businessId)->get(['id', 'ended_at'])->keyBy('id');
        $pauses = PerkPause::query()->whereIn('perk_id', $perks->keys())->whereNull('resumed_at')->orderBy('paused_at')->get();

        return ['claims' => array_values($claims->map(fn (PerkClaim $claim): array => ['id' => $claim->id,
            'claimed_at' => $claim->claimed_at->toIso8601String(), 'site_label' => (string) $labels->get($claim->site_id, ''),
            'note' => $claim->note, 'owner_answer' => $claim->owner_answer, 'outcome' => $claim->outcome, 'decision' => $claim->decision])->all()),
            'decided' => PerkClaim::query()->where('business_id', $businessId)->whereNotNull('decision')->count(),
            'pauses' => array_values($pauses->map(fn (PerkPause $pause): array => ['id' => $pause->id, 'perk_id' => $pause->perk_id,
                'month' => $pause->month, 'paused_at' => $pause->paused_at->toIso8601String(),
                'ended' => $perks->get($pause->perk_id)?->ended_at !== null])->all())];
    }
}
