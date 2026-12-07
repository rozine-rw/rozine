<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Business\Contracts\RepeatRaiseHistory;
use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Operations\Contracts\ReconciliationStore;
use App\Application\Operations\Contracts\SandboxMeasureStore;
use App\Application\Operations\Contracts\StaffServicingStore;
use App\Domain\Operations\ReconciliationBalances;
use App\Domain\Operations\SandboxMeasures;
use Carbon\CarbonImmutable;

/**
 * The CMA sandbox measures (BRS v4.1 ADM-R12): worked out every day at 06:00 Kigali and kept as this
 * week's value, and read with the 12-week trend by staff under `primary.view` (the CMA supervisor seat
 * included, read-only). The monthly CMA export takes its figures from the same values.
 *
 * Inferences (noted on the PR): a Business "repaying on time that raises again" repaid a note with every
 * instalment on or before its due date, or is in that note's final month with none late, and listed a
 * later raise; a prospectus "needed a correction" when its application has more than one signed version;
 * retail concentration counts holdings as issued, for non-institution investors whose first note is at
 * least 6 months old; reconciliation variances count the last 30 days; complaints count when a staff
 * message resolved them within 48 hours. Measures with no source yet show why instead of a value.
 *
 * @phpstan-import-type Note from \App\Domain\Business\RepeatRaiseWait
 *
 * @phpstan-type Measure array{key: string, compare: string, target: float, unit: string, value: ?float, status: string,
 *     not_measured: ?string, window: string, trend: list<array{week_start: string, value: ?float}>}
 * @phpstan-type Measures array{measured_at: ?string, measures: list<Measure>}
 */
final readonly class MeasureSandbox
{
    private const int WEEKS = 12;

    public function __construct(private SandboxMeasureStore $store, private RepeatRaiseHistory $history, private StaffServicingStore $servicing,
        private AuthorizeStaffPermission $staff, private ReconciliationStore $reconciliation) {}

    /**
     * Works out every measure now and keeps it as this Kigali week's value.
     *
     * @return array<string, float|null>
     */
    public function handle(): array
    {
        $now = CarbonImmutable::now('UTC');
        $values = [...array_fill_keys(array_keys(SandboxMeasures::CATALOGUE), null), ...$this->store->figures($now->toIso8601String()),
            'repeat_after_on_time' => $this->repeatAfterOnTime($now), 'par30' => $this->par30()];
        foreach (array_keys(SandboxMeasures::NOT_MEASURED) as $key) {
            $values[$key] = null;
        }
        // No variance and no day the accounts could be reconciled is "not reconciled", never a green zero.
        if ($values['reconciliation_variance'] === 0.0 && ! $this->reconciled($now)) {
            $values['reconciliation_variance'] = null;
        }
        $this->store->save($this->weekStart($now), $values, $now->toIso8601String());

        return $values;
    }

    /** @return Measures */
    public function read(int $actorId): array
    {
        $this->staff->check($actorId, 'primary.view');
        $now = CarbonImmutable::now('UTC');
        $weeks = $this->store->weeks(CarbonImmutable::parse($this->weekStart($now))->subWeeks(self::WEEKS - 1)->toDateString());
        $latest = $weeks === [] ? null : $weeks[count($weeks) - 1];
        $measures = [];
        foreach (SandboxMeasures::CATALOGUE as $key => $target) {
            $value = $latest['values'][$key] ?? null;
            $measures[] = ['key' => $key, 'compare' => $target['compare'], 'target' => $target['target'], 'unit' => $target['unit'],
                'value' => $value, 'status' => SandboxMeasures::status($key, $value), 'not_measured' => SandboxMeasures::gap($key, $value), 'window' => SandboxMeasures::WINDOWS[$key],
                'trend' => array_map(fn (array $week): array => ['week_start' => $week['week_start'], 'value' => $week['values'][$key] ?? null], $weeks)];
        }

        return ['measured_at' => $latest['week_start'] ?? null, 'measures' => $measures];
    }

    private function repeatAfterOnTime(CarbonImmutable $now): ?float
    {
        $today = $now->setTimezone('Africa/Kigali')->toDateString();
        $eligible = 0;
        $raisedAgain = 0;
        foreach ($this->store->raiseListings() as $businessId => $listings) {
            $onTime = $this->onTimeNotes($this->history->forBusiness($businessId)['notes'], $today);
            if ($onTime === []) {
                continue;
            }
            $eligible++;
            foreach ($onTime as $campaignId) {
                $listedAt = $listings[$campaignId] ?? null;
                if ($listedAt !== null && array_filter($listings, fn (string $at): bool => $at > $listedAt) !== []) {
                    $raisedAgain++;
                    break;
                }
            }
        }

        return $eligible === 0 ? null : round($raisedAgain / $eligible * 100, 2);
    }

    /**
     * Notes repaid with every instalment on or before its due date, or in their final month with none late.
     *
     * @param  list<Note>  $notes
     * @return list<string>
     */
    private function onTimeNotes(array $notes, string $today): array
    {
        $onTime = [];
        foreach ($notes as $note) {
            $dueDates = $note['due_dates'];
            if ($dueDates === []) {
                continue;
            }
            $late = false;
            $repaid = true;
            foreach ($dueDates as $offset => $due) {
                $paid = $note['paid_on'][$offset + 1] ?? null;
                $repaid = $repaid && $paid !== null;
                $late = $late || ($paid !== null && $paid > $due) || ($paid === null && $due < $today);
            }
            $finalMonth = CarbonImmutable::parse($dueDates[count($dueDates) - 1])->subMonthNoOverflow()->toDateString() <= $today;
            if (! $late && ($repaid || $finalMonth)) {
                $onTime[] = $note['campaign_id'];
            }
        }

        return $onTime;
    }

    /** Whether yesterday's Kigali cutoff had every covered account reported, so a day could be reconciled. */
    private function reconciled(CarbonImmutable $now): bool
    {
        return ReconciliationBalances::complete($this->reconciliation->accounts($now->setTimezone('Africa/Kigali')->subDay()->endOfDay()));
    }

    private function par30(): ?float
    {
        $percent = data_get($this->servicing->read(), 'par30.percent');

        return is_numeric($percent) ? round((float) $percent, 2) : null;
    }

    private function weekStart(CarbonImmutable $now): string
    {
        return $now->setTimezone('Africa/Kigali')->startOfWeek(CarbonImmutable::MONDAY)->toDateString();
    }
}
