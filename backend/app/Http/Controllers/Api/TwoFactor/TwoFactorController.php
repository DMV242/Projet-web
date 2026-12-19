<?php

namespace App\Http\Controllers\Api\TwoFactor;

use App\Actions\TwoFactor\ManageTwoFactor;
use App\Http\Controllers\Controller;
use App\Http\Requests\TwoFactor\ConfirmTwoFactorRequest;
use App\Http\Requests\TwoFactor\CurrentPasswordRequest;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

/**
 * The second factor of my own account.
 */
class TwoFactorController extends Controller
{
    /**
     * Ask for a secret to scan
     *
     * Each call replaces the previous secret, until one is confirmed. Asks for the password, like turning it off.
     */
    public function store(CurrentPasswordRequest $request, #[CurrentUser] User $user, ManageTwoFactor $twoFactor): JsonResponse
    {
        $setup = $twoFactor->prepare($user);

        return response()->json(['secret' => $setup['secret'], 'uri' => $setup['uri']]);
    }

    /**
     * Turn the second factor on with a first code
     *
     * The recovery codes are shown only this time.
     */
    public function confirm(ConfirmTwoFactorRequest $request, #[CurrentUser] User $user, ManageTwoFactor $twoFactor): JsonResponse
    {
        return response()->json(['recovery_codes' => $twoFactor->confirm($user, $request->string('code'))]);
    }

    /**
     * Replace my recovery codes
     */
    public function regenerate(CurrentPasswordRequest $request, #[CurrentUser] User $user, ManageTwoFactor $twoFactor): JsonResponse
    {
        return response()->json(['recovery_codes' => $twoFactor->regenerateRecoveryCodes($user)]);
    }

    /**
     * Turn the second factor off
     */
    public function disable(CurrentPasswordRequest $request, #[CurrentUser] User $user, ManageTwoFactor $twoFactor): Response
    {
        $twoFactor->disable($user);

        return response()->noContent();
    }
}
