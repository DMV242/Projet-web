<?php

namespace Tests\Unit\PhpStan;

use PHPStan\Rules\Rule;
use PHPStan\Testing\RuleTestCase;
use PhpStanRules\NoMagicNumberRule;

/**
 * @extends RuleTestCase<NoMagicNumberRule>
 */
class NoMagicNumberRuleTest extends RuleTestCase
{
    private const TIP = 'Name it: a class constant (private const MAX_ATTEMPTS = 5), a config() value if it depends on the environment, or Response::HTTP_* for a status code.';

    protected function getRule(): Rule
    {
        return new NoMagicNumberRule;
    }

    public function test_it_reports_unnamed_numbers_only(): void
    {
        $this->analyse([__DIR__.'/data/magic-number.php'], [
            ['Magic number 5.', 16, self::TIP],
            ['Magic number 2.5.', 20, self::TIP],
        ]);
    }
}
