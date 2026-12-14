<?php

namespace App\Http\Controllers\Api\Auth;

use App\Enums\ActivityAction;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\Response;

class LogoutController extends Controller
{
    /**
     * Log out this device only
     */
    public function __invoke(#[CurrentUser] User $user, ActivityLogger $activity): Response
    {
        $user->tokens()->whereKey($user->currentAccessToken()->getKey())->delete();
        $activity->record(ActivityAction::LoggedOut, $user);

        return response()->noContent();
    }
}
