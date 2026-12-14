<?php

namespace App\Http\Controllers\Api\Organization;

use App\Enums\ActivityAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Organization\UpdateOrganizationRequest;
use App\Http\Resources\OrganizationResource;
use App\Models\Organization;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Container\Attributes\CurrentUser;

class OrganizationController extends Controller
{
    /**
     * Impose the second factor on everyone, or stop
     *
     * It applies at once, to the admin too.
     */
    public function update(UpdateOrganizationRequest $request, #[CurrentUser] User $user, ActivityLogger $activity): OrganizationResource
    {
        $organization = Organization::query()->findOrFail($user->organization_id);
        $organization->require_two_factor = $request->boolean('require_two_factor');

        if ($organization->isDirty()) {
            $organization->save();
            $activity->record(
                $organization->require_two_factor ? ActivityAction::TwoFactorImposed : ActivityAction::TwoFactorNoLongerImposed,
                $user,
                $organization,
            );
        }

        return OrganizationResource::make($organization);
    }
}
