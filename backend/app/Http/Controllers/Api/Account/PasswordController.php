<?php

namespace App\Http\Controllers\Api\Account;

use App\Actions\Account\ChangePassword;
use App\Http\Controllers\Controller;
use App\Http\Requests\Account\ChangePasswordRequest;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\Response;

class PasswordController extends Controller
{
    /**
     * Change my password
     *
     * Logs out my other devices.
     */
    public function update(ChangePasswordRequest $request, #[CurrentUser] User $user, ChangePassword $changePassword): Response
    {
        $changePassword->handle($user, $request->string('password'));

        return response()->noContent();
    }
}
