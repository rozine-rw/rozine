<?php

declare(strict_types=1);

namespace App\Infrastructure\Operations;

use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Operations\Contracts\OperationJournal;
use App\Application\Operations\Contracts\PlatformFeatures;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\OperationResult;
use App\Domain\Operations\PlatformFeature;
use App\Models\PlatformFeatureSwitch;
use DateTimeInterface;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;

/**
 * Feature switches from `platform_feature_switches`, journalled on the staff member as
 * `platform.feature` so a replayed request id sees one effect. A feature's state is its latest change;
 * with none, it is off unless `app.cma_held_features_on` is true.
 *
 * @phpstan-import-type FeatureResult from PlatformFeatures
 * @phpstan-import-type FeatureChange from PlatformFeatures
 */
final readonly class EloquentPlatformFeatures implements PlatformFeatures
{
    /** The most changes the board shows, newest first. */
    private const int HISTORY_LIMIT = 20;

    public function __construct(private AuthorizeStaffPermission $staff, private OperationJournal $journal) {}

    public function enabled(PlatformFeature $feature): bool
    {
        $latest = PlatformFeatureSwitch::query()->where('feature', $feature->value)->orderByDesc('changed_at')->orderByDesc('id')->value('enabled');

        return $latest === null ? config('app.cma_held_features_on') === true : (bool) $latest;
    }

    public function set(int $staffUserId, PlatformFeature $feature, bool $enabled, string $reason, string $requestId): array
    {
        return DB::transaction(fn (): array => $this->staff->handle($staffUserId, 'platform.pause',
            function () use ($staffUserId, $feature, $enabled, $reason, $requestId): array {
                $recorded = $this->journal->execute('staff:'.$staffUserId, $staffUserId, 'platform.feature', $requestId, 'platform_feature', $feature->value,
                    ['feature' => $feature->value, 'enabled' => $enabled, 'reason' => $reason], function (): void {},
                    function (string $operationId) use ($staffUserId, $feature, $enabled, $reason): OperationResult {
                        if (trim($reason) === '') {
                            throw new CommandRejection('REASON_REQUIRED', 422);
                        }
                        DB::select('SELECT pg_advisory_xact_lock(hashtextextended(?, 0))', ['platform-feature:'.$feature->value]);
                        if ($this->enabled($feature) === $enabled) {
                            throw new CommandRejection($enabled ? 'ALREADY_ON' : 'ALREADY_OFF');
                        }
                        $change = new PlatformFeatureSwitch;
                        $change->forceFill(['feature' => $feature->value, 'enabled' => $enabled, 'reason' => trim($reason),
                            'changed_by_user_id' => $staffUserId, 'operation_id' => $operationId, 'changed_at' => now('UTC')])->save();

                        return new OperationResult($enabled ? 'FEATURE_ON' : 'FEATURE_OFF', ['feature' => $feature->value, 'enabled' => $enabled], 1);
                    });

                return ['status' => (string) $recorded['status'], 'code' => (string) $recorded['code'], 'data' => (array) $recorded['data']];
            }), 3);
    }

    public function board(int $staffUserId): array
    {
        $this->staff->check($staffUserId, 'platform.pause');
        $changes = fn (): Builder => DB::table('platform_feature_switches')
            ->leftJoin('users', 'users.id', '=', 'platform_feature_switches.changed_by_user_id')
            ->select(['platform_feature_switches.*', 'users.name AS changed_by']);
        $features = [];
        foreach (PlatformFeature::cases() as $feature) {
            $latest = $changes()->where('platform_feature_switches.feature', $feature->value)
                ->orderByDesc('platform_feature_switches.changed_at')->orderByDesc('platform_feature_switches.id')->first();
            $features[] = ['feature' => $feature->value, 'enabled' => $this->enabled($feature), 'change' => $latest === null ? null : self::row($latest)];
        }
        $history = [];
        foreach ($changes()->orderByDesc('platform_feature_switches.changed_at')->orderByDesc('platform_feature_switches.id')->limit(self::HISTORY_LIMIT)->get() as $row) {
            $history[] = self::row($row);
        }

        return ['features' => $features, 'history' => $history];
    }

    /** @return FeatureChange */
    private static function row(object $change): array
    {
        /** @var object{feature: string, enabled: bool, reason: string, changed_by: string|null, changed_at: string} $row */
        $row = $change;

        return ['feature' => (string) $row->feature, 'enabled' => (bool) $row->enabled, 'reason' => (string) $row->reason,
            'changed_by' => (string) ($row->changed_by ?? ''),
            'changed_at' => (new \DateTimeImmutable((string) $row->changed_at))->setTimezone(new \DateTimeZone('UTC'))->format(DateTimeInterface::ATOM)];
    }
}
