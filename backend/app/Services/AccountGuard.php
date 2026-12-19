<?php

namespace App\Services;

use App\Enums\Role;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Validation\ValidationException;

/**
 * Limits shared by every action on someone else's account.
 */
class AccountGuard
{
    /**
     * @throws AuthorizationException|ValidationException
     */
    public function ensureCanManage(User $actor, User $account): void
    {
        if ($actor->is($account)) {
            throw $this->refuse('Vous ne pouvez pas agir sur votre propre compte.');
        }

        if ($actor->role === Role::Member && $account->role === Role::OrgAdmin) {
            throw new AuthorizationException('Seul un admin peut agir sur le compte d’un admin.');
        }
    }

    /**
     * Lock the organization, so two admins cannot remove each other at the same time.
     * Call it inside a transaction.
     */
    public function lockOrganization(User $account): Organization
    {
        return Organization::query()->lockForUpdate()->findOrFail($account->organization_id);
    }

    public function isLastAdmin(User $account, Organization $organization): bool
    {
        return $account->role === Role::OrgAdmin && ! $organization->hasActiveAdmin(except: $account);
    }

    public function refuseLastAdmin(User $actor): ValidationException
    {
        // The platform admin cannot name an admin, but can disable the organization.
        return $this->refuse($actor->role === Role::PlatformAdmin
            ? 'C’est le dernier admin actif : désactivez plutôt l’entreprise.'
            : 'C’est le dernier admin actif : nommez d’abord un autre admin.');
    }

    public function refuse(string $message): ValidationException
    {
        return ValidationException::withMessages(['account' => $message]);
    }
}
