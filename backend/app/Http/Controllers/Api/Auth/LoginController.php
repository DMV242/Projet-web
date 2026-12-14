<?php

namespace App\Http\Controllers\Api\Auth;

use App\Actions\Auth\AttemptLogin;
use App\Actions\Auth\IssueToken;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\UserResource;
use Illuminate\Http\JsonResponse;

class LoginController extends Controller
{
    /**
     * Log in
     *
     * The token works for 7 days (config/sanctum.php).
     */
    public function __invoke(LoginRequest $request, AttemptLogin $attemptLogin, IssueToken $issueToken): JsonResponse
    {
        $user = $attemptLogin->handle($request->string('email'), $request->string('password'));

        return response()->json([
            'token' => $issueToken->handle($user),
            'user' => UserResource::make($user),
        ]);
    }
}
