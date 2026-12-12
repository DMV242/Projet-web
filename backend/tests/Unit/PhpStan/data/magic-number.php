<?php

namespace Tests\Unit\PhpStan\Data;

enum Priority: int
{
    case High = 10;
}

class MagicNumber
{
    private const MAX_ATTEMPTS = 5;

    public function run(int $attempts): bool
    {
        if ($attempts > 5) {
            return false;
        }

        return $attempts + 1 < self::MAX_ATTEMPTS && round(2.5) > 0;
    }
}
