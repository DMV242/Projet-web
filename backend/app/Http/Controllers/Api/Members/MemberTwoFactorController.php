<?php

namespace App\Http\Controllers\Api\Members;

use App\Actions\TwoFactor\ManageTwoFactor;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\Response;

class MemberTwoFactorController extends Controller
{
    /**
     * Reset the second factor of a locked-out member
     */
    public function __invoke(#[CurrentUser] User $user, User $member, ManageTwoFactor $twoFactor): Response
    {
        $twoFactor->reset($user, $member);

        return response()->noContent();
    }
}
