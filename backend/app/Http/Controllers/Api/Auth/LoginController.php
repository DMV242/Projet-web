<?php

namespace App\Http\Controllers\Api\Auth;

use App\Actions\Auth\AttemptLogin;
use App\Actions\Auth\IssueToken;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\UserResource;
use App\Services\TwoFactorChallenge;
use Illuminate\Http\JsonResponse;

class LoginController extends Controller
{
    /**
     * Log in
     *
     * Returns a token that works for 7 days (config/sanctum.php).
     * With a second factor, returns a challenge to send to /login/two-factor instead.
     */
    public function __invoke(LoginRequest $request, AttemptLogin $attemptLogin, IssueToken $issueToken, TwoFactorChallenge $challenges): JsonResponse
    {
        $user = $attemptLogin->handle($request->string('email'), $request->string('password'));

        if ($user->hasTwoFactor()) {
            return response()->json(['two_factor_challenge' => $challenges->start($user)]);
        }

        return response()->json([
            'token' => $issueToken->handle($user),
            'user' => UserResource::make($user),
        ]);
    }
}
