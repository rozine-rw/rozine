<?php

declare(strict_types=1);

namespace Tests\Support;

use FilesystemIterator;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;
use RuntimeException;
use SimpleXMLElement;

/**
 * Links every BRS rule to the automated tests that try to break it (BRS v4.2 OD-36), and turns a
 * test run's JUnit results into the per-rule report kept for each release.
 *
 * A test file is linked to a rule when it names the rule ID anywhere in its text, or when the
 * catalogue (tests/Traceability/brs-rules.php) lists it under the rule's `tests`. Plain PHP with no
 * framework, so CI can build the report straight from the shard results.
 */
final class BrsRuleTestMap
{
    public const string CATALOGUE = 'tests/Traceability/brs-rules.php';

    /** The map's own test names rule IDs as examples; it tests the map, not the rules. */
    public const string OWN_TEST = 'tests/Unit/BrsRuleTestMapTest.php';

    public const string RULE_ID = '/\b(?:ADM|APP|AUD|CMP|COL|FEE|GEN|INV|KYC|LED|MAP|NOTE|NTF|PRK|PRO|RDY|REP|SBX|SEC|SVC|UW|VIS)-[RI]\d{2}\b/';

    /**
     * @param  array{version: string, dated: string, rules: array<string, array{title: string, tests?: list<string>, gap?: string}>}  $catalogue
     * @param  array<string, list<string>>  $mentions  test file => rule IDs it names
     */
    private function __construct(
        private readonly string $root,
        private readonly array $catalogue,
        private readonly array $mentions,
    ) {}

    public static function load(string $root): self
    {
        $root = rtrim($root, '/');
        /** @var array{version: string, dated: string, rules: array<string, array{title: string, tests?: list<string>, gap?: string}>} $catalogue */
        $catalogue = require $root.'/'.self::CATALOGUE;

        return new self($root, $catalogue, self::scanMentions($root));
    }

    public function version(): string
    {
        return $this->catalogue['version'];
    }

    /** @return array<string, array{title: string, tests?: list<string>, gap?: string}> */
    public function rules(): array
    {
        return $this->catalogue['rules'];
    }

    /** @return array<string, list<string>> rule ID => linked test files, sorted, for every catalogued rule */
    public function links(): array
    {
        $links = [];
        foreach ($this->rules() as $id => $rule) {
            $links[$id] = $rule['tests'] ?? [];
        }
        foreach ($this->mentions as $file => $ids) {
            foreach ($ids as $id) {
                if (isset($links[$id])) {
                    $links[$id][] = $file;
                }
            }
        }

        return array_map(static function (array $files): array {
            $files = array_values(array_unique($files));
            sort($files);

            return $files;
        }, $links);
    }

    /**
     * Everything that makes the map untrustworthy, as readable sentences. Empty when sound.
     *
     * @return list<string>
     */
    public function problems(): array
    {
        $problems = [];
        $links = $this->links();
        foreach ($this->rules() as $id => $rule) {
            if (preg_match(self::RULE_ID, $id) !== 1 || trim($rule['title']) === '') {
                $problems[] = "{$id} is not a well-formed rule entry.";
            }
            $gap = trim($rule['gap'] ?? '');
            if ($links[$id] === [] && $gap === '') {
                $problems[] = "{$id} has no linked test and no gap reason.";
            }
            if ($links[$id] !== [] && $gap !== '') {
                $problems[] = "{$id} is linked to ".implode(', ', $links[$id]).' but still claims a gap; remove the gap.';
            }
            foreach ($rule['tests'] ?? [] as $file) {
                if (! self::isTestFile($file) || ! is_file($this->root.'/'.$file)) {
                    $problems[] = "{$id} lists {$file}, which is not a test file in this repository.";
                }
            }
        }
        foreach ($this->mentions as $file => $ids) {
            foreach (array_diff($ids, array_keys($this->rules())) as $unknown) {
                $problems[] = "{$file} names {$unknown}, which is not a rule of BRS v{$this->version()}.";
            }
        }

        return $problems;
    }

    /**
     * Per-rule report rows. With JUnit results a linked rule is `passing` (a linked test passed and
     * none failed), `failing` (a linked test failed) or `not_run` (no linked test ran here); without
     * results it is `linked`. A rule with no linked test is `gap`.
     *
     * @param  list<string>  $junitFiles
     * @return array{version: string, dated: string, with_results: bool, totals: array<string, int>, rules: list<array{id: string, title: string, status: string, tests: list<array{file: string, passed: int, failed: int, skipped: int}>, gap: ?string}>}
     */
    public function report(array $junitFiles): array
    {
        $results = self::readJunit($junitFiles);
        $withResults = $junitFiles !== [];
        $rows = [];
        $totals = ['passing' => 0, 'failing' => 0, 'not_run' => 0, 'linked' => 0, 'gap' => 0];
        foreach ($this->links() as $id => $files) {
            $tests = [];
            foreach ($files as $file) {
                $tests[] = ['file' => $file] + ($results[$file] ?? ['passed' => 0, 'failed' => 0, 'skipped' => 0]);
            }
            $passed = array_sum(array_column($tests, 'passed'));
            $failed = array_sum(array_column($tests, 'failed'));
            $status = match (true) {
                $files === [] => 'gap',
                ! $withResults => 'linked',
                $failed > 0 => 'failing',
                $passed > 0 => 'passing',
                default => 'not_run',
            };
            $totals[$status]++;
            $rows[] = ['id' => $id, 'title' => $this->rules()[$id]['title'], 'status' => $status, 'tests' => $tests, 'gap' => $files === [] ? ($this->rules()[$id]['gap'] ?? null) : null];
        }

        return ['version' => $this->version(), 'dated' => $this->catalogue['dated'], 'with_results' => $withResults, 'totals' => $totals, 'rules' => $rows];
    }

    /** @param  array{version: string, dated: string, with_results: bool, totals: array<string, int>, rules: list<array{id: string, title: string, status: string, tests: list<array{file: string, passed: int, failed: int, skipped: int}>, gap: ?string}>}  $report */
    public static function markdown(array $report, string $commit, string $generatedAt): string
    {
        $labels = ['passing' => 'Passing', 'failing' => 'FAILING', 'not_run' => 'Not run here', 'linked' => 'Linked', 'gap' => 'No test yet'];
        $lines = [
            "# BRS v{$report['version']} rule-to-test report",
            '',
            "BRS dated {$report['dated']} · commit `{$commit}` · generated {$generatedAt}",
            '',
            'Each rule is linked to the automated tests that try to break it (OD-36). '.($report['with_results']
                ? 'Results come from this run\'s PHP test shards; browser and web tests run in their own lanes and show as not run here.'
                : 'No test results were supplied, so this lists the links only.'),
            '',
            '| Status | Rules |',
            '| --- | ---: |',
        ];
        foreach ($report['totals'] as $status => $count) {
            if ($count > 0) {
                $lines[] = "| {$labels[$status]} | {$count} |";
            }
        }
        $lines[] = '| **Total** | **'.count($report['rules']).'** |';
        $lines[] = '';
        $lines[] = '| Rule | Title | Status | Tests |';
        $lines[] = '| --- | --- | --- | --- |';
        foreach ($report['rules'] as $row) {
            $tests = $row['gap'] ?? implode('<br>', array_map(static fn (array $test): string => '`'.$test['file'].'`'
                .($report['with_results'] ? " ({$test['passed']} passed".($test['failed'] > 0 ? ", {$test['failed']} failed" : '').')' : ''), $row['tests']));
            $lines[] = "| {$row['id']} | ".str_replace('|', '\\|', $row['title'])." | {$labels[$row['status']]} | ".str_replace('|', '\\|', $tests).' |';
        }

        return implode("\n", $lines)."\n";
    }

    public static function isTestFile(string $path): bool
    {
        return str_starts_with($path, 'tests/') && preg_match('/(Test\.php|\.test\.tsx?)$/', $path) === 1;
    }

    /** @return array<string, list<string>> */
    private static function scanMentions(string $root): array
    {
        $mentions = [];
        $files = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root.'/tests', FilesystemIterator::SKIP_DOTS));
        foreach ($files as $file) {
            $path = substr((string) $file, strlen($root) + 1);
            if (! self::isTestFile($path) || $path === self::OWN_TEST || str_contains($path, '/node_modules/')) {
                continue;
            }
            $text = file_get_contents((string) $file);
            if ($text !== false && preg_match_all(self::RULE_ID, $text, $found) > 0) {
                $ids = array_values(array_unique($found[0]));
                sort($ids);
                $mentions[$path] = $ids;
            }
        }
        ksort($mentions);

        return $mentions;
    }

    /**
     * @param  list<string>  $junitFiles
     * @return array<string, array{passed: int, failed: int, skipped: int}> test file => counts
     */
    private static function readJunit(array $junitFiles): array
    {
        $results = [];
        foreach ($junitFiles as $junitFile) {
            // A data set value can carry bytes that are not UTF-8 (a test of malformed input), and PHPUnit writes them
            // into the test name as they are, so the report replaces them before parsing.
            $contents = @file_get_contents($junitFile);
            $xml = $contents === false ? false : @simplexml_load_string(mb_scrub($contents, 'UTF-8'), SimpleXMLElement::class, LIBXML_NONET);
            if ($xml === false) {
                throw new RuntimeException("Cannot read JUnit results from {$junitFile}.");
            }
            foreach ($xml->xpath('//testcase') ?: [] as $case) {
                $file = self::caseFile($case);
                if ($file === null) {
                    continue;
                }
                $results[$file] ??= ['passed' => 0, 'failed' => 0, 'skipped' => 0];
                $outcome = match (true) {
                    isset($case->failure) || isset($case->error) => 'failed',
                    isset($case->skipped) => 'skipped',
                    default => 'passed',
                };
                $results[$file][$outcome]++;
            }
        }

        return $results;
    }

    private static function caseFile(SimpleXMLElement $case): ?string
    {
        $file = explode('::', (string) $case['file'])[0];
        $at = strrpos('/'.$file, '/tests/');
        if ($file !== '' && $at !== false) {
            return substr('/'.$file, $at + 1);
        }
        $class = preg_replace('/^P[\\\\.]/', '', (string) ($case['class'] ?: $case['classname'])) ?? '';
        if (str_starts_with($class, 'Tests\\') || str_starts_with($class, 'Tests.')) {
            return 'tests/'.str_replace(['\\', '.'], '/', substr($class, 6)).'.php';
        }

        return null;
    }
}
