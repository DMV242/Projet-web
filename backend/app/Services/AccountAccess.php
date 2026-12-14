<?php

namespace App\Services;

use App\Exceptions\ApiException;
use App\Models\User;

/**
 * Checks made after the password, and again on each request.
 */
class AccountAccess
{
    public function ensureActive(User $user): void
    {
        if (! $user->loadMissing('organization')->hasAccess()) {
            throw ApiException::accountDisabled();
        }
    }
}
