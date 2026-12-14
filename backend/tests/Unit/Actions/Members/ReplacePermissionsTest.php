<?php

namespace Tests\Unit\Actions\Members;

use App\Actions\Members\ReplacePermissions;
use App\Enums\Permission;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class ReplacePermissionsTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_the_same_rights_in_another_order_leave_no_line(): void
    {
        $admin = User::factory()->orgAdmin()->create();
        $member = User::factory()->create(['organization_id' => $admin->organization_id]);

        app(ReplacePermissions::class)->handle($admin, $member, array_reverse(Permission::defaults()));

        $this->assertDatabaseEmpty('activity_logs');
    }
}
