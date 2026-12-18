<?php

namespace Tests\Unit\Enums;

use App\Enums\Role;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class RoleTest extends TestCase
{
    /**
     * @return array<string, array{Role, bool}>
     */
    public static function roles(): array
    {
        return [
            'member' => [Role::Member, false],
            'org admin' => [Role::OrgAdmin, true],
            'platform admin' => [Role::PlatformAdmin, true],
        ];
    }

    #[DataProvider('roles')]
    public function test_both_admin_roles_are_admins(Role $role, bool $isAdmin): void
    {
        $this->assertSame($isAdmin, $role->isAdmin());
    }
}
