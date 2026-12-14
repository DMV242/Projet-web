<?php

namespace App\Http\Controllers\Api\Account;

use App\Enums\ActivityAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Account\UpdateProfileRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\ActivityLogger;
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
    public function update(UpdateProfileRequest $request, #[CurrentUser] User $user, ActivityLogger $activity): UserResource
    {
        $user->fill($request->safe()->only('name'));

        if ($user->isDirty()) {
            $user->save();
            $activity->record(ActivityAction::NameChanged, $user, $user);
        }

        return UserResource::make($user);
    }
}
