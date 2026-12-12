<?php

namespace Tests\Unit\PhpStan;

use PHPStan\Rules\Rule;
use PHPStan\Testing\RuleTestCase;
use PhpStanRules\NoQueryInLoopRule;

/**
 * @extends RuleTestCase<NoQueryInLoopRule>
 */
class NoQueryInLoopRuleTest extends RuleTestCase
{
    private const MESSAGE = 'Query inside a loop: it runs once per item (N+1).';

    private const TIP = "Run one query before the loop: eager load with ->with('relation'), or fetch all rows with ->whereIn('id', \$ids)->get()->keyBy('id'). For writes, use insert() or upsert() with every row.";

    protected function getRule(): Rule
    {
        return new NoQueryInLoopRule(self::createReflectionProvider());
    }

    public function test_it_reports_queries_that_run_once_per_item(): void
    {
        $this->analyse([__DIR__.'/data/query-in-loop.php'], [
            [self::MESSAGE, 14, self::TIP],
            [self::MESSAGE, 18, self::TIP],
            [self::MESSAGE, 23, self::TIP],
        ]);
    }
}
