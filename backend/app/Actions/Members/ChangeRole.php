<?php

namespace App\Actions\Members;

use App\Enums\ActivityAction;
use App\Enums\Permission;
use App\Enums\Role;
use App\Models\User;
use App\Services\AccountGuard;
use App\Services\ActivityLogger;
use Illuminate\Support\Facades\DB;

class ChangeRole
{
    public function __construct(
        private readonly AccountGuard $guard,
        private readonly ActivityLogger $activity,
    ) {}

    public function handle(User $actor, User $account, Role $role): void
    {
        DB::transaction(function () use ($actor, $account, $role): void {
            $organization = $this->guard->lockOrganization($account);
            $previous = $account->role;

            if ($previous === $role) {
                return;
            }

            if ($this->guard->isLastAdmin($account, $organization)) {
                throw $this->guard->refuse('C’est le dernier admin actif : nommez d’abord un autre admin.');
            }

            $account->role = $role;
            $account->save();
            // An admin has every right. Back to member, the default ones keep the documents reachable.
            $account->syncPermissions($role === Role::Member ? Permission::defaults() : [], $actor);

            $this->activity->record(ActivityAction::RoleChanged, $actor, $account, [
                'from' => [$previous->value],
                'to' => [$role->value],
            ]);
        });
    }
}
