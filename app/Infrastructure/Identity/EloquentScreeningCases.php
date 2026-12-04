<?php

declare(strict_types=1);

namespace App\Infrastructure\Identity;

use App\Application\Identity\Contracts\ScreeningCases;
use App\Application\Identity\Contracts\ScreeningLists;
use App\Models\InvestorVerification;
use App\Models\ScreeningCase;
use App\Models\User;
use Carbon\CarbonImmutable;
use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Screens people against the screening lists and keeps one case per possible match (#817; BRS
 * KYC-R04). A case is open until Compliance resolves its `screening` exception with a reason; a
 * case Compliance confirmed (`screening_confirmations`) keeps holding the person.
 */
final class EloquentScreeningCases implements ScreeningCases
{
    public function __construct(private ScreeningLists $lists) {}

    public function screenVerification(string $verificationId): int
    {
        $record = InvestorVerification::query()->find($verificationId);
        $name = $record === null ? null : User::query()->where('party_id', $record->party_id)->orderBy('id')->value('name');

        return $record === null || ! is_string($name) ? 0 : $this->screen($record->party_id, $name, 'investor', null);
    }

    public function sweep(): int
    {
        $opened = 0;
        $people = User::query()->whereNotNull('party_id')
            ->whereIn('party_id', InvestorVerification::query()->whereIn('status', ['submitted', 'approved'])->select('party_id'))
            ->orderBy('id')->get(['party_id', 'name']);
        foreach ($people as $person) {
            $opened += $this->screen((string) $person->party_id, (string) $person->name, 'investor', null);
        }
        // Each Business's current mandate names its directors, beneficial owners and signatories.
        $mandates = DB::table('business_mandates')
            ->whereRaw('version = (SELECT max(m.version) FROM business_mandates m WHERE m.business_id = business_mandates.business_id)')
            ->orderBy('business_id')->get(['business_id', 'terms']);
        foreach ($mandates as $mandate) {
            $terms = json_decode((string) $mandate->terms, true);
            foreach (is_array($terms) && is_array($terms['people'] ?? null) ? $terms['people'] : [] as $person) {
                if (is_array($person) && is_string($person['party_id'] ?? null) && is_string($person['name'] ?? null)) {
                    $opened += $this->screen($person['party_id'], $person['name'], 'business_person', (string) $mandate->business_id);
                }
            }
        }

        return $opened;
    }

    public function holds(string $partyId): bool
    {
        return $this->unresolved(ScreeningCase::query()->where('party_id', $partyId))->exists()
            || ScreeningCase::query()->where('party_id', $partyId)->whereIn('id', DB::table('screening_confirmations')->select('case_id'))->exists();
    }

    public function forParty(string $partyId): array
    {
        $confirmed = DB::table('screening_confirmations')->select('case_id');
        $open = $this->unresolved(ScreeningCase::query()->where('party_id', $partyId))->pluck('id')->all();
        $matches = [];
        foreach (ScreeningCase::query()->where('party_id', $partyId)->where(fn (Builder $held) => $held->whereIn('id', $open)->orWhereIn('id', $confirmed))
            ->orderBy('opened_at')->orderBy('id')->get() as $case) {
            $matches[] = ['reference' => ScreeningCase::reference($case->id), 'list' => $case->list, 'entry' => $case->entry,
                'status' => in_array($case->id, $open, true) ? 'open' : 'confirmed'];
        }

        return $matches;
    }

    public function find(string $caseId): ?array
    {
        $case = ScreeningCase::query()->find(strtolower($caseId));

        return $case === null ? null : ['party_id' => $case->party_id, 'reference' => ScreeningCase::reference($case->id), 'list' => $case->list, 'entry' => $case->entry];
    }

    public function confirm(string $caseId, int $actorId, string $reason, Closure $steps): array
    {
        return DB::transaction(function () use ($caseId, $actorId, $reason, $steps): array {
            $result = $steps();
            if (($result['status'] ?? null) === 'completed') {
                DB::table('screening_confirmations')->insertOrIgnore(['id' => strtolower((string) Str::ulid()), 'case_id' => strtolower($caseId),
                    'reason' => trim($reason), 'actor_user_id' => $actorId, 'created_at' => CarbonImmutable::now('UTC')]);
            }

            return $result;
        });
    }

    public function open(): array
    {
        $cases = [];
        foreach ($this->unresolved(ScreeningCase::query())->orderBy('opened_at')->orderBy('id')->get() as $case) {
            $cases[] = ['id' => $case->id, 'party_id' => $case->party_id, 'name' => $case->name, 'list' => $case->list, 'entry' => $case->entry,
                'source' => $case->source,
                'business' => $case->business_id === null ? null : (string) DB::table('business_profiles')->where('id', $case->business_id)->value('profile->name'),
                'verification_id' => $case->source === 'investor' ? InvestorVerification::query()->where('party_id', $case->party_id)->first()?->id : null,
                'opened_at' => $case->opened_at->toIso8601String()];
        }

        return $cases;
    }

    /**
     * @param  'investor'|'business_person'  $source
     */
    private function screen(string $partyId, string $name, string $source, ?string $businessId): int
    {
        $opened = 0;
        foreach ($this->lists->matches($name) as $match) {
            // One case per person and list entry: a match Compliance cleared never reopens.
            $opened += DB::table('screening_cases')->insertOrIgnore(['id' => strtolower((string) Str::ulid()), 'party_id' => $partyId,
                'source' => $source, 'business_id' => $businessId, 'name' => $name, 'list' => $match['list'], 'entry' => $match['entry'],
                'opened_at' => CarbonImmutable::now('UTC')]);
        }

        return $opened;
    }

    /**
     * @param  Builder<ScreeningCase>  $query
     * @return Builder<ScreeningCase>
     */
    private function unresolved(Builder $query): Builder
    {
        return $query->whereNotExists(fn ($cleared) => $cleared->selectRaw('1')->from('exception_actions')
            ->where('exception_actions.kind', 'screening')->where('exception_actions.action', 'resolve')
            ->whereColumn('exception_actions.subject_id', 'screening_cases.id'));
    }
}
