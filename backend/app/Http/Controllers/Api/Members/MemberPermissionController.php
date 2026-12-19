<?php

namespace App\Http\Controllers\Api\Members;

use App\Actions\Members\ReplacePermissions;
use App\Enums\Permission;
use App\Http\Controllers\Controller;
use App\Http\Requests\Members\UpdatePermissionsRequest;
use App\Http\Resources\MemberResource;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;

class MemberPermissionController extends Controller
{
    /**
     * Replace the rights of a member
     */
    public function __invoke(
        UpdatePermissionsRequest $request,
        #[CurrentUser] User $user,
        User $member,
        ReplacePermissions $replacePermissions,
    ): MemberResource {
        $replacePermissions->handle($user, $member, array_values($request->enums('permissions', Permission::class)));

        return MemberResource::make($member);
    }
}
