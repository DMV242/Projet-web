<?php

namespace Tests\Unit\Models;

use App\Enums\Permission;
use App\Enums\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class UserTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_a_member_has_only_the_granted_rights(): void
    {
        $member = User::factory()->create();

        $member->syncPermissions([Permission::LogsRead]);

        $this->assertSame([Permission::LogsRead], $member->effectivePermissions());
        $this->assertTrue($member->hasPermission(Permission::LogsRead));
        $this->assertFalse($member->hasPermission(Permission::DocumentsRead));
    }

    public function test_an_organization_admin_has_every_right_without_any_row(): void
    {
        $admin = User::factory()->orgAdmin()->create();

        $this->assertSame(Permission::cases(), $admin->effectivePermissions());
        $this->assertDatabaseEmpty('user_permissions');
    }

    public function test_a_platform_admin_has_no_right_inside_organizations(): void
    {
        $admin = User::factory()->platformAdmin()->create();

        $this->assertSame([], $admin->effectivePermissions());
    }

    public function test_syncing_rights_replaces_the_old_ones_and_keeps_who_granted_them(): void
    {
        $admin = User::factory()->orgAdmin()->create();
        $member = User::factory()->for($admin->organization()->firstOrFail())->create();

        $member->syncPermissions([Permission::MembersRead], grantedBy: $admin);

        $this->assertDatabaseCount('user_permissions', 1);
        $this->assertDatabaseHas('user_permissions', [
            'user_id' => $member->id, 'permission' => 'members.read', 'granted_by' => $admin->id,
        ]);
    }

    public function test_a_deleted_account_leaves_the_usual_queries(): void
    {
        $user = User::factory()->create();

        $user->delete();

        $this->assertNull(User::query()->firstWhere('email', $user->email));
        $this->assertSoftDeleted($user);
    }

    public function test_role_status_and_organization_ignore_mass_assignment(): void
    {
        $user = new User(['name' => 'Eve', 'role' => 'platform_admin', 'is_active' => false, 'organization_id' => 12]);

        $this->assertSame(Role::Member, $user->role);
        $this->assertTrue($user->is_active);
        $this->assertNull($user->organization_id);
    }
}
