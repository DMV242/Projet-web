<?php

namespace Tests\Unit\PhpStan;

use PHPStan\Rules\Rule;
use PHPStan\Testing\RuleTestCase;
use PhpStanRules\MaxFileLinesRule;

/**
 * @extends RuleTestCase<MaxFileLinesRule>
 */
class MaxFileLinesRuleTest extends RuleTestCase
{
    private int $maxLines;

    protected function getRule(): Rule
    {
        return new MaxFileLinesRule($this->maxLines);
    }

    public function test_it_reports_files_over_the_limit(): void
    {
        $this->maxLines = 2;

        $this->analyse([__DIR__.'/data/long-file.php'], [
            [
                'File has 3 lines, the limit is 2.',
                1,
                'Split it by responsibility: validation in a Form Request, business logic in an Action or Service, output in an API Resource.',
            ],
        ]);
    }

    public function test_it_accepts_files_at_the_limit(): void
    {
        $this->maxLines = 3;

        $this->analyse([__DIR__.'/data/long-file.php'], []);
    }
}
