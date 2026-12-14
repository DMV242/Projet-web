<?php

namespace App\Http\Controllers\Api\Account;

use App\Http\Controllers\Controller;
use App\Http\Requests\Account\UpdateProfileRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;

class ProfileController extends Controller
{
    /**
     * Who am I
     */
    public function show(#[CurrentUser] User $user): UserResource
    {
        return UserResource::make($user);
    }

    /**
     * Change my name
     */
    public function update(UpdateProfileRequest $request, #[CurrentUser] User $user): UserResource
    {
        $user->update($request->safe()->only('name'));

        return UserResource::make($user);
    }
}
