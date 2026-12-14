<?php

namespace App\Actions\Organization;

use App\Enums\ActivityAction;
use App\Models\Organization;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Cuts or gives back the access of every account at once. The accounts keep their own status.
 */
class SetOrganizationStatus
{
    public function __construct(private readonly ActivityLogger $activity) {}

    public function handle(User $actor, Organization $organization, bool $active): void
    {
        DB::transaction(function () use ($actor, $organization, $active): void {
            // Same lock as the actions on accounts: the last admin cannot leave meanwhile.
            Organization::query()->lockForUpdate()->findOrFail($organization->id);
            $organization->refresh();

            if ($organization->is_active === $active) {
                return;
            }

            if ($active && ! $organization->hasActiveAdmin()) {
                throw ValidationException::withMessages([
                    'organization' => 'Cette entreprise n’a plus d’admin actif : elle ne peut pas être réactivée.',
                ]);
            }

            $organization->is_active = $active;
            $organization->save();

            $this->activity->record($active ? ActivityAction::OrganizationEnabled : ActivityAction::OrganizationDisabled, $actor, $organization);
        });
    }
}
