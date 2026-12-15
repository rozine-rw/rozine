<?php

declare(strict_types=1);

namespace Tests\Support;

/**
 * The BRS v4.1 money model together with the founders' fee rates that rewrite its fee checks.
 *
 * A lock test that takes the v4.1 money model off and puts it back would otherwise leave the
 * disbursement and Audit Partner credit fee checks in their v4.1 form, without the CMA fee waiver
 * and the founders' fee rates. Concurrency tests keep their schema between tests, so the next test
 * would start from that older schema. The founders' fee rates come off first and go back last, and
 * their check carries the fee waiver too, so the CMA feature switches table is never dropped while
 * the app still reads it.
 */
final class MoneyModelMigrations implements NumberingMigration
{
    public function down(): void
    {
        $this->founderFeeRates()->down();
        $this->moneyModel()->down();
    }

    public function up(): void
    {
        $this->moneyModel()->up();
        $this->founderFeeRates()->up();
    }

    /** @return NumberingMigration */
    private function moneyModel(): object
    {
        /** @var NumberingMigration $migration */
        $migration = require database_path('migrations/2026_12_07_120000_add_brs_v41_money_model.php');

        return $migration;
    }

    /** @return NumberingMigration */
    private function founderFeeRates(): object
    {
        /** @var NumberingMigration $migration */
        $migration = require database_path('migrations/2026_12_14_090000_allow_founder_platform_fee_rates.php');

        return $migration;
    }
}
