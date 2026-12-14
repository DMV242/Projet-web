<?php

namespace App\Http\Controllers\Api\Auth;

use App\Actions\Account\SendVerificationEmail;
use App\Actions\Account\VerifyEmail;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\EmailRequest;
use App\Http\Requests\Auth\TokenRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class EmailVerificationController extends Controller
{
    /**
     * Verify an address with the token of the link
     */
    public function verify(TokenRequest $request, VerifyEmail $verifyEmail): Response
    {
        $verifyEmail->handle($request->string('token'));

        return response()->noContent();
    }

    /**
     * Send the link again
     *
     * Same response whether the address is unknown, verified or waiting.
     */
    public function resend(EmailRequest $request, SendVerificationEmail $sendVerificationEmail): JsonResponse
    {
        $user = User::query()->whereNull('email_verified_at')->firstWhere('email', $request->string('email'));

        if ($user) {
            $sendVerificationEmail->handle($user);
        }

        return response()->json(['message' => 'Si un compte attend une validation, un e-mail vient de partir.'], Response::HTTP_ACCEPTED);
    }
}
