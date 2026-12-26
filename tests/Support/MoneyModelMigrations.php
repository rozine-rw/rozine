<?php

declare(strict_types=1);

namespace Tests\Support;

/**
 * The BRS v4.1 money model together with the founders' fee rates and business fees that rewrite its
 * fee checks.
 *
 * A lock test that takes the v4.1 money model off and puts it back would otherwise leave the
 * disbursement and Audit Partner credit fee checks in their v4.1 form, without the CMA fee waiver
 * and the founders' fee rates. Concurrency tests keep their schema between tests, so the next test
 * would start from that older schema. The founders' fee rates come off first and go back last, and
 * their check carries the fee waiver too, so the CMA feature switches table is never dropped while
 * the app still reads it. The founders' listing and application fees wrap them both the same way,
 * and so do the withdrawal and repayment fees, whose ledger account checks are built on the v4.1 one.
 * Each payout's own unit price rides on the disbursement columns the platform fee rebuilds, so it
 * comes off first and goes back last, keeping the columns in their order. The rate kept on each
 * repayment is checked against its fee, so it wraps the repayment fee.
 */
final class MoneyModelMigrations implements NumberingMigration
{
    public function down(): void
    {
        $this->repaymentFeeRate()->down();
        $this->payoutUnitPrice()->down();
        $this->repaymentFee()->down();
        $this->withdrawalFee()->down();
        $this->founderBusinessFees()->down();
        $this->founderFeeRates()->down();
        $this->moneyModel()->down();
    }

    public function up(): void
    {
        $this->moneyModel()->up();
        $this->founderFeeRates()->up();
        $this->founderBusinessFees()->up();
        $this->withdrawalFee()->up();
        $this->repaymentFee()->up();
        $this->payoutUnitPrice()->up();
        $this->repaymentFeeRate()->up();
    }

    /** @return NumberingMigration */
    private function payoutUnitPrice(): object
    {
        /** @var NumberingMigration $migration */
        $migration = require database_path('migrations/2026_12_24_090100_keep_each_payout_unit_price.php');

        return $migration;
    }

    /** @return NumberingMigration */
    private function repaymentFeeRate(): object
    {
        /** @var NumberingMigration $migration */
        $migration = require database_path('migrations/2026_12_26_090000_keep_each_repayment_fee_rate.php');

        return $migration;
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

    /** @return NumberingMigration */
    private function founderBusinessFees(): object
    {
        /** @var NumberingMigration $migration */
        $migration = require database_path('migrations/2026_12_16_120000_allow_founder_business_fees.php');

        return $migration;
    }

    /** @return NumberingMigration */
    private function withdrawalFee(): object
    {
        /** @var NumberingMigration $migration */
        $migration = require database_path('migrations/2026_12_23_120000_add_withdrawal_fee.php');

        return $migration;
    }

    /** @return NumberingMigration */
    private function repaymentFee(): object
    {
        /** @var NumberingMigration $migration */
        $migration = require database_path('migrations/2026_12_23_180000_add_repayment_fee.php');

        return $migration;
    }
}
