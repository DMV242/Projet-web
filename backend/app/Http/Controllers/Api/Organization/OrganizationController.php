<?php

namespace App\Http\Controllers\Api\Organization;

use App\Actions\Organization\UpdateOrganization;
use App\Http\Controllers\Controller;
use App\Http\Requests\Organization\UpdateOrganizationRequest;
use App\Http\Resources\OrganizationResource;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;

class OrganizationController extends Controller
{
    /**
     * Rename my organization, impose the second factor on everyone, or stop
     *
     * The second factor applies at once, to the admin too.
     */
    public function update(UpdateOrganizationRequest $request, #[CurrentUser] User $user, UpdateOrganization $update): OrganizationResource
    {
        return OrganizationResource::make($update->handle(
            $user,
            $request->has('name') ? $request->string('name') : null,
            $request->has('require_two_factor') ? $request->boolean('require_two_factor') : null,
        ));
    }
}
