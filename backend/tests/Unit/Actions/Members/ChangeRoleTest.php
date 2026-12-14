<?php

namespace Tests\Unit\Actions\Members;

use App\Actions\Members\ChangeRole;
use App\Enums\Permission;
use App\Enums\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class ChangeRoleTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_the_same_role_keeps_the_rights_as_they_are(): void
    {
        $admin = User::factory()->orgAdmin()->create();
        $member = User::factory()->create(['organization_id' => $admin->organization_id]);
        $member->syncPermissions([Permission::LogsRead]);

        app(ChangeRole::class)->handle($admin, $member, Role::Member);

        $this->assertSame([Permission::LogsRead], $member->refresh()->effectivePermissions());
        $this->assertDatabaseEmpty('activity_logs');
    }

    public function test_an_admin_who_is_not_the_last_one_can_step_down(): void
    {
        $admin = User::factory()->orgAdmin()->create();
        User::factory()->orgAdmin()->create(['organization_id' => $admin->organization_id]);

        app(ChangeRole::class)->handle($admin, $admin, Role::Member);

        $this->assertSame(Role::Member, $admin->refresh()->role);
        $this->assertSame(Permission::defaults(), $admin->effectivePermissions());
    }
}
