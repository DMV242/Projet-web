<?php

namespace App\Actions\Auth;

use App\Enums\ActivityAction;
use App\Models\User;
use App\Services\ActivityLogger;

/**
 * Last step of every login. The token lifetime is set in config/sanctum.php.
 */
class IssueToken
{
    public function __construct(private readonly ActivityLogger $activity) {}

    public function handle(User $user): string
    {
        $token = $user->createToken('api')->plainTextToken;
        $this->activity->record(ActivityAction::LoggedIn, $user);

        return $token;
    }
}
