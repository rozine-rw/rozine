<?php

declare(strict_types=1);

namespace Tests\Support;

use App\Application\Identity\ConfigureStaffAccess;
use App\Domain\Auditor\AuditorIndependence;
use App\Models\AuditorIndependenceReview;
use App\Models\AuditorIndependenceVersion;
use App\Models\BusinessProfile;
use App\Models\Party;
use App\Models\User;
use Illuminate\Support\Str;

/**
 * @phpstan-import-type Fixture from BusinessAuthorityFixture as AuthorityFixture
 *
 * @phpstan-type Fixture array{staff: User, party: Party, business: string, authority: AuthorityFixture}
 */
final class AuditorIndependenceFixture
{
    /** @return Fixture */
    public static function make(string $kind = 'organization', int $count = 2): array
    {
        $authority = BusinessAuthorityFixture::make($kind, $count);
        $result = BusinessAuthorityFixture::configure($authority);
        app(ConfigureStaffAccess::class)->handle($authority['staff']->id, true, 'Review audit independence.', (string) Str::uuid(), ['approver']);

        return ['staff' => $authority['staff'], 'party' => Party::factory()->verified()->create(),
            'business' => $result['data']['business']['id'], 'authority' => $authority];
    }

    /** @return array{financial_interest: bool, role_tie: bool, family_or_business: bool, other: bool} */
    public static function answers(): array
    {
        return ['financial_interest' => false, 'role_tie' => false, 'family_or_business' => false, 'other' => false];
    }

    /**
     * Writes the partner's own declaration for a Business as if they had made it on an offer: the
     * answers (all "no" unless overridden) for the Business's current mandate, with a saved version.
     *
     * @param  array<string, bool>  $answers
     */
    public static function declare(string $businessId, string $partyId, array $answers = [], ?int $userId = null, ?int $mandateVersion = null): AuditorIndependenceReview
    {
        $review = AuditorIndependenceReview::query()->where('business_id', $businessId)->where('party_id', $partyId)->first();
        $mandate = $mandateVersion ?? BusinessProfile::query()->whereKey($businessId)->value('mandate_version');
        $state = app(AuditorIndependence::class)->declare($review?->state, [...self::answers(), ...$answers], (int) $mandate, false, '', now()->toDateTimeImmutable());
        $record = $review ?? new AuditorIndependenceReview;
        $record->forceFill(['business_id' => $businessId, 'party_id' => $partyId, 'revision' => ($review->revision ?? 0) + 1, 'state' => $state])->save();
        (new AuditorIndependenceVersion)->forceFill(['review_id' => $record->id, 'revision' => $record->revision,
            'snapshot' => ['id' => $record->id, 'business_id' => $businessId, 'party_id' => $partyId, 'revision' => $record->revision, 'state' => $state,
                'source' => 'partner', 'kind' => 'declared'],
            'actor_user_id' => $userId ?? User::factory()->create()->id, 'reason' => 'Declared by the Audit Partner.', 'policy_version' => 'brs-4.1-aud-r01-2026-12-04'])->save();

        return $record;
    }
}
