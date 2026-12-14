<?php

namespace App\Actions\Account;

use App\Enums\ActivityAction;
use App\Models\User;
use App\Services\ActivityLogger;

class ChangePassword
{
    public function __construct(private readonly ActivityLogger $activity) {}

    /**
     * Only the device in use stays connected.
     */
    public function handle(User $user, string $password): void
    {
        $user->update(['password' => $password]);
        $user->tokens()->whereKeyNot($user->currentAccessToken()->getKey())->delete();
        $this->activity->record(ActivityAction::PasswordChanged, $user, $user);
    }
}
