<?php

namespace Database\Factories;

use App\Enums\Permission;
use App\Enums\Role;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'organization_id' => Organization::factory(),
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
        ];
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }

    /**
     * Members get the default rights, as in the application.
     */
    public function configure(): static
    {
        return $this->afterCreating(function (User $user): void {
            if ($user->role === Role::Member) {
                $user->syncPermissions(Permission::defaults());
                $user->unsetRelation('permissions');
            }
        });
    }

    public function orgAdmin(): static
    {
        return $this->state(['role' => Role::OrgAdmin]);
    }

    public function platformAdmin(): static
    {
        return $this->state(['role' => Role::PlatformAdmin, 'organization_id' => null]);
    }

    /**
     * @param  list<string>  $recoveryCodes
     */
    public function withTwoFactor(string $secret = 'JBSWY3DPEHPK3PXP', array $recoveryCodes = []): static
    {
        return $this->state([
            'two_factor_secret' => $secret,
            'two_factor_recovery_codes' => $recoveryCodes,
            'two_factor_confirmed_at' => now(),
        ]);
    }

    public function disabled(): static
    {
        return $this->state(['is_active' => false]);
    }
}
