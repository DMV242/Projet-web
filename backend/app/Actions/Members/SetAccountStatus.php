<?php

namespace App\Actions\Members;

use App\Enums\ActivityAction;
use App\Models\User;
use App\Services\AccountGuard;
use App\Services\ActivityLogger;
use Illuminate\Support\Facades\DB;

class SetAccountStatus
{
    public function __construct(
        private readonly AccountGuard $guard,
        private readonly ActivityLogger $activity,
    ) {}

    public function handle(User $actor, User $account, bool $active): void
    {
        $this->guard->ensureCanManage($actor, $account);

        DB::transaction(function () use ($actor, $account, $active): void {
            $organization = $this->guard->lockOrganization($account);

            if ($account->is_active === $active) {
                return;
            }

            if (! $active && $this->guard->isLastAdmin($account, $organization)) {
                throw $this->guard->refuse('C’est le dernier admin actif : nommez d’abord un autre admin.');
            }

            $account->is_active = $active;
            $account->save();

            $this->activity->record($active ? ActivityAction::AccountEnabled : ActivityAction::AccountDisabled, $actor, $account);
        });
    }
}
