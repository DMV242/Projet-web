<?php

namespace App\Services;

use App\Enums\ErrorCode;
use App\Exceptions\ApiException;
use App\Models\User;
use Illuminate\Http\Response;

/**
 * Checks made after the password. The first one runs again on each request.
 */
class AccountAccess
{
    public function ensureCanLogIn(User $user): void
    {
        $this->ensureActive($user);

        if ($user->email_verified_at === null) {
            throw new ApiException(
                ErrorCode::EmailUnverified,
                'Validez votre adresse e-mail avant de vous connecter.',
                Response::HTTP_FORBIDDEN,
            );
        }
    }

    public function ensureActive(User $user): void
    {
        if (! $user->loadMissing('organization')->hasAccess()) {
            throw ApiException::accountDisabled();
        }
    }
}
