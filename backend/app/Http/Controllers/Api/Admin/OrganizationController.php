<?php

namespace App\Http\Controllers\Api\Admin;

use App\Actions\Organization\SetOrganizationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ListPageRequest;
use App\Http\Requests\Admin\UpdateStatusRequest;
use App\Http\Resources\AdminOrganizationResource;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Pagination\LengthAwarePaginator;

class OrganizationController extends Controller
{
    private const PER_PAGE = 25;

    /**
     * List every organization
     *
     * @return AnonymousResourceCollection<LengthAwarePaginator<int, AdminOrganizationResource>>
     */
    public function index(ListPageRequest $request): AnonymousResourceCollection
    {
        $organizations = Organization::query()
            ->withCount('users')
            ->orderBy('name')
            ->orderBy('id')
            ->paginate(self::PER_PAGE);

        return AdminOrganizationResource::collection($organizations);
    }

    /**
     * Disable or enable an organization
     */
    public function update(
        UpdateStatusRequest $request,
        #[CurrentUser] User $user,
        Organization $organization,
        SetOrganizationStatus $setStatus,
    ): AdminOrganizationResource {
        $setStatus->handle($user, $organization, $request->boolean('is_active'));

        return AdminOrganizationResource::make($organization->loadCount('users'));
    }
}
