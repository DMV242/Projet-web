<?php

namespace App\Actions\Members;

use App\Actions\Organization\SetOrganizationStatus;
use App\Enums\ActivityAction;
use App\Events\AccountDeleting;
use App\Models\User;
use App\Services\AccountGuard;
use App\Services\ActivityLogger;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;

/**
 * Anonymizes the row instead of deleting it: invoices and the activity log still point to it.
 */
class DeleteAccount
{
    private const ANONYMOUS_NAME = 'Utilisateur supprimé';

    public function __construct(
        private readonly AccountGuard $guard,
        private readonly ActivityLogger $activity,
        private readonly SetOrganizationStatus $setOrganizationStatus,
    ) {}

    public function handle(User $actor, User $account): void
    {
        $this->guard->ensureCanManage($actor, $account);

        DB::transaction(function () use ($actor, $account): void {
            $organization = $this->guard->lockOrganization($account);

            $isAlone = $organization->users()->whereKeyNot($account->id)->doesntExist();

            if (! $isAlone && $this->guard->isLastAdmin($account, $organization)) {
                throw $this->guard->refuseLastAdmin($actor);
            }

            event(new AccountDeleting($account));
            $this->eraseAccess($account);
            $this->anonymize($account);

            $this->activity->record(ActivityAction::AccountDeleted, $actor, $account);

            // Nobody can log in to it anymore.
            if ($isAlone) {
                $this->setOrganizationStatus->handle($actor, $organization, active: false);
            }
        });
    }

    private function eraseAccess(User $account): void
    {
        $account->tokens()->delete();
        $account->permissions()->delete();
        $account->sentInvitations()->pending()->delete();
        Password::deleteToken($account);
    }

    private function anonymize(User $account): void
    {
        $account->forceFill([
            'name' => self::ANONYMOUS_NAME,
            'email' => "deleted-{$account->id}@deleted.invalid",
            'email_verified_at' => null,
            'password' => Str::password(),
            'remember_token' => null,
            'is_active' => false,
            'two_factor_secret' => null,
            'two_factor_recovery_codes' => null,
            'two_factor_confirmed_at' => null,
            'deleted_at' => now(),
        ])->save();
    }
}
