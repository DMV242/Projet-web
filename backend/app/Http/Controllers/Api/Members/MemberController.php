<?php

namespace App\Http\Controllers\Api\Members;

use App\Actions\Members\ChangeRole;
use App\Actions\Members\DeleteAccount;
use App\Actions\Members\SetAccountStatus;
use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Http\Requests\Members\UpdateMemberRequest;
use App\Http\Resources\MemberResource;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

/**
 * Accounts of my organization. The {member} binding answers 404 for any other one.
 */
class MemberController extends Controller
{
    /**
     * List the accounts of my organization
     *
     * @return AnonymousResourceCollection<int, MemberResource>
     */
    public function index(#[CurrentUser] User $user): AnonymousResourceCollection
    {
        $members = User::query()
            ->where('organization_id', $user->organization_id)
            ->with('permissions')
            ->orderBy('name')
            ->orderBy('id')
            ->get();

        return MemberResource::collection($members);
    }

    /**
     * Disable, enable or change the role of an account
     *
     * Only an organization admin can change a role.
     */
    public function update(
        UpdateMemberRequest $request,
        #[CurrentUser] User $user,
        User $member,
        SetAccountStatus $setStatus,
        ChangeRole $changeRole,
    ): MemberResource {
        $role = $request->enum('role', Role::class);

        if ($role !== null) {
            Gate::authorize('administer-organization');
        }

        DB::transaction(function () use ($request, $user, $member, $role, $setStatus, $changeRole): void {
            if ($role !== null) {
                $changeRole->handle($user, $member, $role);
            }

            if ($request->has('is_active')) {
                $setStatus->handle($user, $member, $request->boolean('is_active'));
            }
        });

        return MemberResource::make($member);
    }

    /**
     * Delete an account for good
     */
    public function destroy(#[CurrentUser] User $user, User $member, DeleteAccount $deleteAccount): Response
    {
        $deleteAccount->handle($user, $member);

        return response()->noContent();
    }
}
