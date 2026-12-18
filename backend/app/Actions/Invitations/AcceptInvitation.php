<?php

namespace App\Actions\Invitations;

use App\Enums\ActivityAction;
use App\Enums\Permission;
use App\Enums\Role;
use App\Models\Invitation;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AcceptInvitation
{
    public function __construct(private readonly ActivityLogger $activity) {}

    /**
     * @throws ValidationException
     */
    public function handle(string $token, string $name, string $password): User
    {
        return DB::transaction(function () use ($token, $name, $password): User {
            $invitation = Invitation::query()
                ->pending()
                ->where('expires_at', '>', now())
                ->with('organization')
                ->where('token_hash', Invitation::hashToken($token))
                ->lockForUpdate()
                ->first();

            if (! $invitation?->organization?->is_active) {
                throw ValidationException::withMessages(['token' => 'Cette invitation n’est plus valable.']);
            }

            $user = new User(['name' => $name, 'email' => $invitation->email, 'password' => $password]);
            $user->role = $invitation->role;
            $user->organization()->associate($invitation->organization);
            // The invitation was received at this address.
            $user->email_verified_at = now();

            try {
                $user->save();
            } catch (UniqueConstraintViolationException) {
                throw ValidationException::withMessages(['email' => 'Cette adresse a déjà un compte.']);
            }

            $user->syncPermissions($user->role === Role::Member ? Permission::defaults() : []);

            $invitation->accepted_at = now();
            $invitation->save();

            $this->activity->record(ActivityAction::InvitationAccepted, $user, $user);

            return $user;
        });
    }
}
