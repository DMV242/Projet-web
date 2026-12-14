<?php

namespace Database\Seeders;

use App\Enums\Permission;
use App\Enums\Role;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Database\Seeder;
use RuntimeException;

/**
 * Two organizations and four accounts, to show that they are isolated.
 * Runs in production too: no factory, no Faker.
 */
class DemoSeeder extends Seeder
{
    private const LOCAL_PASSWORD = 'password';

    public function run(): void
    {
        $password = $this->password('demo.password');
        $platformAdminPassword = $this->password('demo.platform_admin_password');

        $acme = Organization::query()->firstOrCreate(['name' => 'Acme']);
        $globex = Organization::query()->firstOrCreate(['name' => 'Globex']);

        $this->account('Alice Martin', 'alice@acme.test', $password, Role::OrgAdmin, $acme);
        $this->account('Bruno Leroy', 'bruno@acme.test', $password, Role::Member, $acme);
        $this->account('Chloé Petit', 'chloe@globex.test', $password, Role::Member, $globex);
        $this->account('Équipe Nexora', 'admin@nexora.test', $platformAdminPassword, Role::PlatformAdmin);
    }

    private function account(string $name, string $email, string $password, Role $role, ?Organization $organization = null): void
    {
        $user = User::query()->firstOrNew(['email' => $email]);

        if ($user->exists) {
            return;
        }

        $user->fill(['name' => $name, 'password' => $password]);
        $user->role = $role;
        $user->organization()->associate($organization);
        $user->email_verified_at = now();
        $user->save();

        if ($role === Role::Member) {
            $user->syncPermissions(Permission::defaults());
        }
    }

    private function password(string $key): string
    {
        $password = config($key);

        if (is_string($password) && $password !== '') {
            return $password;
        }

        if (app()->isProduction()) {
            throw new RuntimeException('Set DEMO_PASSWORD and DEMO_PLATFORM_ADMIN_PASSWORD before seeding in production.');
        }

        return self::LOCAL_PASSWORD;
    }
}
