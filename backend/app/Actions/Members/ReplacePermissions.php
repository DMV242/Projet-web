<?php

namespace App\Actions\Members;

use App\Enums\ActivityAction;
use App\Enums\Permission;
use App\Enums\Role;
use App\Models\User;
use App\Services\AccountGuard;
use App\Services\ActivityLogger;
use Illuminate\Support\Facades\DB;

class ReplacePermissions
{
    public function __construct(
        private readonly AccountGuard $guard,
        private readonly ActivityLogger $activity,
    ) {}

    /**
     * @param  list<Permission>  $permissions
     */
    public function handle(User $actor, User $account, array $permissions): void
    {
        if ($account->role === Role::OrgAdmin) {
            throw $this->guard->refuse('Un admin a déjà tous les droits.');
        }

        $previous = array_column($account->effectivePermissions(), 'value');
        $next = array_column($permissions, 'value');
        sort($previous);
        sort($next);

        if ($previous === $next) {
            return;
        }

        DB::transaction(function () use ($actor, $account, $permissions, $previous, $next): void {
            $account->syncPermissions($permissions, $actor);
            $this->activity->record(ActivityAction::PermissionsChanged, $actor, $account, [
                'from' => $previous,
                'to' => $next,
            ]);
        });
    }
}
