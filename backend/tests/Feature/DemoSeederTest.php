<?php

namespace Tests\Feature;

use App\Enums\Permission;
use App\Enums\Role;
use App\Models\Organization;
use App\Models\User;
use Database\Seeders\DemoSeeder;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Hash;
use RuntimeException;
use Tests\TestCase;

class DemoSeederTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_creates_two_organizations_and_verified_accounts(): void
    {
        $this->seed(DemoSeeder::class);

        $accounts = User::query()->with('organization')->orderBy('email')->get()
            ->map(fn (User $user) => [$user->email, $user->role, $user->organization?->name]);

        $this->assertSame([
            ['admin@nexora.test', Role::PlatformAdmin, null],
            ['alice@acme.test', Role::OrgAdmin, 'Acme'],
            ['bruno@acme.test', Role::Member, 'Acme'],
            ['chloe@globex.test', Role::Member, 'Globex'],
        ], $accounts->all());
        $this->assertSame(0, User::query()->whereNull('email_verified_at')->count());
    }

    public function test_members_get_the_default_rights(): void
    {
        $this->seed(DemoSeeder::class);

        $bruno = User::query()->where('email', 'bruno@acme.test')->firstOrFail();

        $this->assertEqualsCanonicalizing([Permission::DocumentsRead, Permission::DocumentsWrite], $bruno->effectivePermissions());
    }

    public function test_running_twice_creates_no_duplicate(): void
    {
        $this->seed(DemoSeeder::class);
        $this->seed(DemoSeeder::class);

        $this->assertSame(4, User::query()->count());
        $this->assertSame(2, Organization::query()->count());
    }

    public function test_refuses_to_run_in_production_without_passwords(): void
    {
        $this->app->detectEnvironment(fn () => 'production');

        $this->expectException(RuntimeException::class);

        (new DemoSeeder)->run();
    }

    public function test_uses_the_configured_passwords_in_production(): void
    {
        $this->app->detectEnvironment(fn () => 'production');
        config(['demo.password' => 'demo-secret', 'demo.platform_admin_password' => 'platform-secret']);

        (new DemoSeeder)->run();

        $this->assertTrue(Hash::check('demo-secret', User::query()->where('email', 'alice@acme.test')->firstOrFail()->password));
        $this->assertTrue(Hash::check('platform-secret', User::query()->where('email', 'admin@nexora.test')->firstOrFail()->password));
    }

    public function test_database_refuses_a_member_without_organization(): void
    {
        $this->expectException(QueryException::class);

        User::factory()->create(['organization_id' => null]);
    }

    public function test_database_refuses_a_platform_admin_with_an_organization(): void
    {
        $this->expectException(QueryException::class);

        User::factory()->platformAdmin()->create(['organization_id' => Organization::factory()]);
    }
}
