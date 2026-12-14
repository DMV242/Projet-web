<?php

namespace App\Http\Controllers\Api\Admin;

use App\Actions\Members\DeleteAccount;
use App\Actions\Members\SetAccountStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ListPageRequest;
use App\Http\Requests\Admin\UpdateStatusRequest;
use App\Http\Resources\AdminUserResource;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * Accounts of every organization. The {account} binding answers 404 for platform admins.
 */
class UserController extends Controller
{
    private const PER_PAGE = 25;

    /**
     * List the accounts of every organization
     *
     * @return AnonymousResourceCollection<LengthAwarePaginator<int, AdminUserResource>>
     */
    public function index(ListPageRequest $request): AnonymousResourceCollection
    {
        $users = User::query()
            ->whereNotNull('organization_id')
            ->with('organization')
            ->orderBy('name')
            ->orderBy('id')
            ->paginate(self::PER_PAGE);

        return AdminUserResource::collection($users);
    }

    /**
     * Disable or enable an account
     */
    public function update(
        UpdateStatusRequest $request,
        #[CurrentUser] User $user,
        User $account,
        SetAccountStatus $setStatus,
    ): AdminUserResource {
        $setStatus->handle($user, $account, $request->boolean('is_active'));

        return AdminUserResource::make($account->load('organization'));
    }

    /**
     * Delete an account for good
     */
    public function destroy(#[CurrentUser] User $user, User $account, DeleteAccount $deleteAccount): Response
    {
        $deleteAccount->handle($user, $account);

        return response()->noContent();
    }
}
