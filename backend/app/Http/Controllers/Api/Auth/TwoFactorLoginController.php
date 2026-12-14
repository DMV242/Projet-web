<?php

namespace App\Http\Controllers\Api\Auth;

use App\Actions\Auth\IssueToken;
use App\Actions\TwoFactor\CompleteTwoFactorLogin;
use App\Http\Controllers\Controller;
use App\Http\Requests\TwoFactor\TwoFactorLoginRequest;
use App\Http\Resources\UserResource;
use Illuminate\Http\JsonResponse;

class TwoFactorLoginController extends Controller
{
    /**
     * Finish the login with a code or a recovery code
     */
    public function __invoke(TwoFactorLoginRequest $request, CompleteTwoFactorLogin $complete, IssueToken $issueToken): JsonResponse
    {
        $user = $complete->handle(
            $request->string('challenge'),
            $request->has('code') ? $request->string('code')->toString() : null,
            $request->has('recovery_code') ? $request->string('recovery_code')->toString() : null,
        );

        return response()->json([
            'token' => $issueToken->handle($user),
            'user' => UserResource::make($user),
        ]);
    }
}
