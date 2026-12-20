<?php

declare(strict_types=1);

namespace App\Application\Business;

/** Project the same authorised facts as Publish and Campaign, without exposing the staff trail or investor records. */
final readonly class GetApplicationLifecycle
{
    public function __construct(private ManageBusinessCampaigns $campaigns) {}

    /** @return array{stage: string, campaign_id: string|null} */
    public function handle(int $userId, int $revision, string $business, string $application): array
    {
        $page = $this->campaigns->publishPage($userId, $revision, $business, $application);
        $campaign = $page['listing']['id'] ?? null;
        if ($campaign !== null) {
            $record = $this->campaigns->campaign($userId, $revision, $business, $campaign);

            $paused = $record['progress']['phase'] === 'raising' && $record['progress']['restriction'] !== null;

            return ['stage' => $paused ? 'paused' : $record['lifecycle'], 'campaign_id' => $campaign];
        }

        return ['stage' => self::beforeListing($page), 'campaign_id' => null];
    }

    /** @param array<string, mixed> $page */
    public static function beforeListing(array $page): string
    {
        return match (true) {
            $page['scheduled'] !== null => 'scheduled',
            $page['cause'] === 'REPORT_NOT_CURRENT' => 'audit',
            $page['cause'] !== null || in_array(false, $page['prerequisites'], true) => 'checks',
            $page['release'] === null => 'staff',
            $page['map']['required'] && $page['map']['visibility'] === null => 'map',
            ! $page['can_publish'] => 'signatory',
            default => 'publish',
        };
    }
}
