<?php

declare(strict_types=1);

/*
 * Builds the BRS rule-to-test report (BRS v4.2 OD-36) for a commit.
 *
 * Usage: php scripts/quality/brs-rule-report.php <root> <output-dir> [junit.xml ...]
 *
 * Writes rule-test-report.md and rule-test-report.json to <output-dir>. With JUnit files from a
 * test run, each rule shows whether its linked tests passed. Exits 1 when the map itself is broken
 * (a rule with neither a test nor a gap reason, a missing linked file, an unknown rule ID).
 */

require_once dirname(__DIR__, 2).'/tests/Support/BrsRuleTestMap.php';

use Tests\Support\BrsRuleTestMap;

[, $root, $output] = $argv + [null, null, null];
if (! is_string($root) || ! is_string($output)) {
    fwrite(STDERR, "Usage: php scripts/quality/brs-rule-report.php <root> <output-dir> [junit.xml ...]\n");
    exit(64);
}

$map = BrsRuleTestMap::load($root);
$report = $map->report(array_values(array_slice($argv, 3)));
$commit = getenv('GITHUB_SHA') ?: trim((string) shell_exec('git -C '.escapeshellarg($root).' rev-parse HEAD 2>/dev/null')) ?: 'unknown';
$generatedAt = gmdate('Y-m-d H:i').' UTC';

if (! is_dir($output) && ! mkdir($output, 0777, true)) {
    fwrite(STDERR, "Cannot create {$output}.\n");
    exit(1);
}
file_put_contents($output.'/rule-test-report.md', BrsRuleTestMap::markdown($report, $commit, $generatedAt));
file_put_contents($output.'/rule-test-report.json', json_encode(['commit' => $commit, 'generated_at' => $generatedAt] + $report, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)."\n");

$totals = $report['totals'];
echo "BRS v{$report['version']}: ".count($report['rules'])." rules; passing {$totals['passing']}, failing {$totals['failing']}, not run {$totals['not_run']}, linked {$totals['linked']}, no test yet {$totals['gap']}.\n";

$problems = $map->problems();
foreach ($problems as $problem) {
    fwrite(STDERR, $problem."\n");
}
exit($problems === [] ? 0 : 1);
