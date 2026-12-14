<?php

namespace App\Actions\Organization;

use App\Enums\ActivityAction;
use App\Models\Organization;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Support\Facades\DB;

class UpdateOrganization
{
    public function __construct(private readonly ActivityLogger $activity) {}

    /**
     * Keeps the values that are not given.
     */
    public function handle(User $admin, ?string $name, ?bool $requireTwoFactor): Organization
    {
        return DB::transaction(function () use ($admin, $name, $requireTwoFactor): Organization {
            $organization = Organization::query()->lockForUpdate()->findOrFail($admin->organization_id);
            $organization->name = $name ?? $organization->name;
            $organization->require_two_factor = $requireTwoFactor ?? $organization->require_two_factor;
            $organization->save();

            if ($organization->wasChanged('name')) {
                $this->activity->record(ActivityAction::OrganizationRenamed, $admin, $organization);
            }

            if ($organization->wasChanged('require_two_factor')) {
                $this->activity->record(
                    $organization->require_two_factor ? ActivityAction::TwoFactorImposed : ActivityAction::TwoFactorNoLongerImposed,
                    $admin,
                    $organization,
                );
            }

            return $organization;
        });
    }
}
