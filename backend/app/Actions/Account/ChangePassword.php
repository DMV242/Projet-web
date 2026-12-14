<?php

namespace App\Actions\Account;

use App\Models\User;

class ChangePassword
{
    /**
     * Only the device in use stays connected.
     */
    public function handle(User $user, string $password): void
    {
        $user->update(['password' => $password]);
        $user->tokens()->whereKeyNot($user->currentAccessToken()->getKey())->delete();
    }
}
