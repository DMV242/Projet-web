<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\Response;

class LogoutController extends Controller
{
    /**
     * Log out this device only
     */
    public function __invoke(#[CurrentUser] User $user): Response
    {
        $user->tokens()->whereKey($user->currentAccessToken()->getKey())->delete();

        return response()->noContent();
    }
}
