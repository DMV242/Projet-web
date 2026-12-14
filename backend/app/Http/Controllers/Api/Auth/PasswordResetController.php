<?php

namespace App\Http\Controllers\Api\Auth;

use App\Actions\Auth\ResetPassword;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\EmailRequest;
use App\Http\Requests\Auth\ResetPasswordRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class PasswordResetController extends Controller
{
    /**
     * Ask for a reset link
     *
     * Same response whether the account exists or not.
     */
    public function forgot(EmailRequest $request, ResetPassword $resetPassword): JsonResponse
    {
        $resetPassword->sendLink($request->string('email'));

        return response()->json(['message' => 'Si un compte existe pour cette adresse, un e-mail vient de partir.'], Response::HTTP_ACCEPTED);
    }

    /**
     * Choose a new password with the token of the link
     */
    public function reset(ResetPasswordRequest $request, ResetPassword $resetPassword): Response
    {
        $resetPassword->handle($request->string('email'), $request->string('token'), $request->string('password'));

        return response()->noContent();
    }
}
