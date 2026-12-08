<?php

declare(strict_types=1);

use Symfony\Component\Yaml\Yaml;
use Tests\Support\BrsRuleTestMap;

/*
 * BRS v4.2 OD-36: every BRS rule is linked to an automated test that tries to break it, or says
 * plainly why none exists yet. These checks keep the map honest as tests and the BRS change.
 */

it('lists every rule of BRS v4.2 once, each linked to a test or carrying a gap reason', function (): void {
    $map = BrsRuleTestMap::load(dirname(__DIR__, 2));

    expect($map->version())->toBe('4.2')
        ->and($map->rules())->toHaveCount(137)
        ->and(array_keys($map->rules()))->each->toMatch(BrsRuleTestMap::RULE_ID)
        ->and($map->problems())->toBe([]);
});

it('links a rule to the test files that name it and to the ones the catalogue lists', function (): void {
    $links = BrsRuleTestMap::load(dirname(__DIR__, 2))->links();

    expect($links['INV-R08'])->toContain('tests/Feature/InvestorCommitmentWithdrawalTest.php')
        ->and($links['LED-R01'])->toContain('tests/Unit/JournalEntryTest.php')
        ->and($links['GEN-R08'])->toBe([]);
});

it('reports a rule as passing, failing or not run from the run\'s JUnit results, and a gap as no test yet', function (): void {
    $junit = tempnam(sys_get_temp_dir(), 'brs-junit');
    file_put_contents($junit, <<<'XML'
        <?xml version="1.0" encoding="UTF-8"?>
        <testsuites>
          <testsuite name="Unit">
            <testcase name="posts a balanced entry" file="/runner/work/rozine/tests/Unit/JournalEntryTest.php::posts a balanced entry"/>
            <testcase name="keeps money exact" class="P\Tests\Unit\WalletMoneyTest"/>
            <testcase name="breaks" file="tests/Unit/WalletBalanceTest.php::breaks"><failure>expected</failure></testcase>
            <testcase name="skipped" file="tests/Unit/WalletBalanceTest.php::skipped"><skipped/></testcase>
          </testsuite>
        </testsuites>
        XML);

    $report = BrsRuleTestMap::load(dirname(__DIR__, 2))->report([$junit]);
    $rows = array_column($report['rules'], null, 'id');
    unlink($junit);

    $tests = array_column($rows['GEN-R06']['tests'], null, 'file');
    expect($report['with_results'])->toBeTrue()
        ->and($rows['GEN-R02']['status'])->toBe('passing')
        ->and($rows['GEN-R06']['status'])->toBe('failing')
        ->and($tests['tests/Unit/WalletMoneyTest.php'])->toMatchArray(['passed' => 1, 'failed' => 0])
        ->and($tests['tests/Unit/WalletBalanceTest.php'])->toMatchArray(['passed' => 0, 'failed' => 1, 'skipped' => 1])
        ->and($rows['GEN-R07']['status'])->toBe('not_run')
        ->and($rows['GEN-R08']['status'])->toBe('gap')
        ->and($rows['GEN-R08']['gap'])->toContain('Design rule')
        ->and(array_sum($report['totals']))->toBe(137);

    $markdown = BrsRuleTestMap::markdown($report, 'abc123', '2026-12-08 10:00 UTC');
    expect($markdown)->toContain('# BRS v4.2 rule-to-test report')
        ->toContain('commit `abc123`')
        ->toContain('| GEN-R06 | Exact money | FAILING |')
        ->toContain('| GEN-R08 | One source of truth | No test yet | Design rule');
});

it('lists links only when no results are supplied, and refuses an unreadable results file', function (): void {
    $map = BrsRuleTestMap::load(dirname(__DIR__, 2));
    $report = $map->report([]);

    expect($report['with_results'])->toBeFalse()
        ->and(array_column($report['rules'], 'status', 'id')['LED-R01'])->toBe('linked')
        ->and(BrsRuleTestMap::markdown($report, 'abc123', 'now'))->toContain('No test results were supplied');

    $map->report([sys_get_temp_dir().'/no-such-junit.xml']);
})->throws(RuntimeException::class, 'Cannot read JUnit results');

it('counts only test files as tests', function (string $path, bool $isTest): void {
    expect(BrsRuleTestMap::isTestFile($path))->toBe($isTest);
})->with([
    ['tests/Unit/JournalEntryTest.php', true],
    ['tests/web/investor/checkout.test.tsx', true],
    ['tests/web/quality/platform-principles.test.ts', true],
    ['tests/Support/AuditSealingFixture.php', false],
    ['app/Domain/Wallet/WalletMoney.php', false],
]);

it('builds and keeps the report on every full CI run, even when a shard fails', function (): void {
    $workflow = Yaml::parseFile(dirname(__DIR__, 2).'/.github/workflows/tests.yml');
    $steps = array_column($workflow['jobs']['ci']['steps'], null, 'name');

    expect($steps['Build the BRS rule-to-test report']['if'])->toBe('${{ !cancelled() }}')
        ->and($steps['Build the BRS rule-to-test report']['run'])->toContain('php scripts/quality/brs-rule-report.php "$PWD" coverage/brs coverage/php/shard-*/junit.xml')
        ->and($steps['Upload the BRS rule-to-test report']['if'])->toBe('${{ !cancelled() }}')
        ->and($steps['Upload the BRS rule-to-test report']['with'])->toMatchArray([
            'name' => 'brs-rule-test-report-${{ github.sha }}-${{ github.run_attempt }}',
            'path' => 'coverage/brs',
            'retention-days' => 400,
        ]);
});
