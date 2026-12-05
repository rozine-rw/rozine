<?php

declare(strict_types=1);

namespace App\Application\Perks\Contracts;

use App\Application\Perks\PerkChoiceRequired;

/**
 * Using investor perks (BRS v4.1 PRK-R04, PRK-R05, PRK-R07). Each perk location (a verified site
 * that sells directly to people) has one counter code; an Investor holding at least one unit of a
 * note with a live perk scans it at the till, within 150 m of the site, and the scan is the use.
 * The cashier's tap on "Discount applied" closes it. A perk starts when its note is issued and
 * ends when the note is repaid in full or defaults, when it ends early, or under PRK-R06.
 *
 * @phpstan-import-type Perk from InvestorPerks
 *
 * @phpstan-type Location array{site_id: string, label: string, street: string, district: string,
 *     code: array{id: string, token: string, issued_at: string}|null}
 * @phpstan-type Counter array{business_id: string, business_name: string, phone: string|null, perks: list<Perk>, locations: list<Location>}
 * @phpstan-type HeldPerk array{perk: Perk, business_id: string, business_name: string, uses_left: int}
 * @phpstan-type PerkUseView array{id: string, business_name: string, site_label: string, perk: Perk, use_number: int,
 *     scanned_at: string, applied_at: string|null, status: 'open'|'applied'}
 */
interface PerkRedemptions
{
    /** How close to the verified site a scan must be (PRK-R05). */
    public const int MAX_DISTANCE_M = 150;

    /**
     * The owner's counter codes and the business's live perks, read under `business.view`.
     *
     * @return Counter
     */
    public function counter(int $userId, int $contextRevision, string $businessId): array;

    /**
     * Issues a new code for a perk location, retiring the current one at once. Needs `business.profile.update`.
     *
     * @return Counter
     */
    public function replaceCode(int $userId, int $contextRevision, string $businessId, string $siteId): array;

    /**
     * The live perks the Investor holds now, with the uses left this month.
     *
     * @return list<HeldPerk>
     */
    public function held(int $userId): array;

    /**
     * A scan at the counter. Refused with the reason unless the code is current, the phone is near
     * its site, the Investor holds the perk and has a use left this month. With two perks at the same
     * business, `$perkId` chooses; without it `PerkChoiceRequired` lists them.
     *
     * @throws PerkChoiceRequired
     */
    public function scan(int $userId, string $token, float $latitude, float $longitude, float $accuracy, ?string $perkId, string $requestId): string;

    /** @return PerkUseView */
    public function use(int $userId, string $useId): array;

    /**
     * The cashier taps "Discount applied", which closes the use.
     *
     * @return PerkUseView
     */
    public function apply(int $userId, string $useId): array;
}
