<?php

namespace App\Actions\Auth;

use App\Actions\Account\SendVerificationEmail;
use App\Enums\Role;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class RegisterOrganization
{
    public function __construct(private readonly SendVerificationEmail $sendVerificationEmail) {}

    public function handle(string $organizationName, string $name, string $email, string $password): User
    {
        $user = DB::transaction(function () use ($organizationName, $name, $email, $password): User {
            $organization = Organization::query()->create(['name' => $organizationName]);

            $user = new User(['name' => $name, 'email' => $email, 'password' => $password]);
            $user->role = Role::OrgAdmin;
            $user->organization()->associate($organization);
            $user->save();

            return $user;
        });

        $this->sendVerificationEmail->handle($user);

        return $user;
    }
}
