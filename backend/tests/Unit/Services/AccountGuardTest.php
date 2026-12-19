<?php

namespace Tests\Unit\Services;

use App\Models\Organization;
use App\Models\User;
use App\Services\AccountGuard;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class AccountGuardTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_nobody_manages_their_own_account(): void
    {
        $admin = User::factory()->orgAdmin()->create();

        $this->expectException(ValidationException::class);

        (new AccountGuard)->ensureCanManage($admin, $admin);
    }

    public function test_a_member_does_not_manage_an_admin(): void
    {
        $this->expectException(AuthorizationException::class);

        (new AccountGuard)->ensureCanManage(User::factory()->create(), User::factory()->orgAdmin()->create());
    }

    public function test_the_last_admin_is_the_only_active_one_of_the_organization(): void
    {
        $organization = Organization::factory()->create();
        $alice = User::factory()->orgAdmin()->for($organization)->create();
        $member = User::factory()->for($organization)->create();
        // None of them replaces Alice.
        User::factory()->orgAdmin()->disabled()->for($organization)->create();
        User::factory()->orgAdmin()->create();
        $guard = new AccountGuard;

        $this->assertTrue($guard->isLastAdmin($alice, $organization));
        $this->assertFalse($guard->isLastAdmin($member, $organization));

        User::factory()->orgAdmin()->for($organization)->create();

        $this->assertFalse($guard->isLastAdmin($alice, $organization));
    }
}
