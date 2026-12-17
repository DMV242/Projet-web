<?php

namespace App\Actions\Auth;

use App\Actions\Account\SendVerificationEmail;
use App\Enums\ActivityAction;
use App\Enums\Role;
use App\Models\Organization;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RegisterOrganization
{
    public function __construct(
        private readonly SendVerificationEmail $sendVerificationEmail,
        private readonly ActivityLogger $activity,
    ) {}

    /**
     * @throws ValidationException
     */
    public function handle(string $organizationName, string $name, string $email, string $password): User
    {
        $user = DB::transaction(function () use ($organizationName, $name, $email, $password): User {
            $organization = Organization::query()->create(['name' => $organizationName]);

            $user = new User(['name' => $name, 'email' => $email, 'password' => $password]);
            $user->role = Role::OrgAdmin;
            $user->organization()->associate($organization);

            try {
                $user->save();
            } catch (UniqueConstraintViolationException) {
                // Another registration took the address since the validation.
                throw ValidationException::withMessages(['email' => 'Cette adresse a déjà un compte.']);
            }

            $this->activity->record(ActivityAction::AccountCreated, $user, $user);

            return $user;
        });

        $this->sendVerificationEmail->handle($user);

        return $user;
    }
}
