<?php

namespace Tests\Feature\Members;

use App\Enums\ActivityAction;
use App\Enums\Permission;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class RolesAndRightsTest extends TestCase
{
    use LazilyRefreshDatabase;

    private User $alice;

    private User $bruno;

    protected function setUp(): void
    {
        parent::setUp();

        $this->alice = User::factory()->orgAdmin()->create();
        $this->bruno = User::factory()->create(['organization_id' => $this->alice->organization_id]);
    }

    public function test_an_admin_replaces_the_rights_of_a_member(): void
    {
        $this->asUser($this->alice)
            ->putJson("/api/members/{$this->bruno->id}/permissions", ['permissions' => ['billing.read', 'documents.read']])
            ->assertOk()->assertJsonPath('permissions', ['billing.read', 'documents.read']);

        $this->getJson('/api/activity-logs')->assertOk()
            ->assertJsonPath('data.0.action', 'permissions_changed')
            ->assertJsonPath('data.0.change', [
                'from' => ['documents.read', 'documents.write'],
                'to' => ['billing.read', 'documents.read'],
            ]);
        $this->asUser($this->bruno)->getJson('/api/me')->assertOk()
            ->assertJsonPath('permissions', ['billing.read', 'documents.read']);
    }

    public function test_every_right_can_be_removed(): void
    {
        $this->asUser($this->alice)->putJson("/api/members/{$this->bruno->id}/permissions", ['permissions' => []])
            ->assertOk()->assertJsonPath('permissions', []);
    }

    /**
     * @return array<string, array{array<string, mixed>, string}>
     */
    public static function refusedRights(): array
    {
        return [
            'unknown' => [['permissions' => ['documents.read', 'unknown']], 'permissions.1'],
            'twice' => [['permissions' => ['logs.read', 'logs.read']], 'permissions.0'],
            'missing' => [[], 'permissions'],
        ];
    }

    /**
     * @param  array<string, mixed>  $body
     */
    #[DataProvider('refusedRights')]
    public function test_wrong_rights_change_nothing(array $body, string $field): void
    {
        $this->asUser($this->alice)->putJson("/api/members/{$this->bruno->id}/permissions", $body)
            ->assertUnprocessable()->assertJsonValidationErrors($field);

        $this->assertSame(Permission::defaults(), $this->bruno->refresh()->effectivePermissions());
    }

    public function test_the_rights_of_an_admin_cannot_be_reduced(): void
    {
        $this->asUser($this->alice)->putJson("/api/members/{$this->alice->id}/permissions", ['permissions' => []])
            ->assertUnprocessable()->assertJsonValidationErrors('account');
    }

    public function test_a_member_changes_neither_rights_nor_roles(): void
    {
        $this->bruno->syncPermissions(Permission::cases());
        $zoe = User::factory()->create(['organization_id' => $this->alice->organization_id]);
        $this->asUser($this->bruno);

        $this->putJson("/api/members/{$this->bruno->id}/permissions", ['permissions' => []])->assertForbidden();
        $this->patchJson("/api/members/{$zoe->id}", ['role' => 'org_admin'])->assertForbidden();
        $this->patchJson("/api/members/{$this->bruno->id}", ['role' => 'org_admin'])->assertForbidden();

        $this->assertDatabaseEmpty('activity_logs');
    }

    public function test_an_admin_names_another_admin_who_can_go_back_to_member(): void
    {
        $this->bruno->syncPermissions([Permission::LogsRead]);
        $this->asUser($this->alice);

        $this->patchJson("/api/members/{$this->bruno->id}", ['role' => 'org_admin'])->assertOk()
            ->assertJsonPath('role', 'org_admin')
            ->assertJsonPath('permissions', array_column(Permission::cases(), 'value'));
        $this->patchJson("/api/members/{$this->bruno->id}", ['role' => 'member'])->assertOk()
            ->assertJsonPath('role', 'member')
            ->assertJsonPath('permissions', ['documents.read', 'documents.write']);

        $log = ActivityLog::query()->latest('id')->firstOrFail();
        $this->assertSame(ActivityAction::RoleChanged, $log->action);
        $this->assertSame(['from' => ['org_admin'], 'to' => ['member']], $log->details);
    }

    public function test_nobody_becomes_a_platform_admin(): void
    {
        $this->asUser($this->alice)->patchJson("/api/members/{$this->bruno->id}", ['role' => 'platform_admin'])
            ->assertUnprocessable()->assertJsonValidationErrors('role');
    }

    public function test_the_last_active_admin_stays_admin(): void
    {
        User::factory()->orgAdmin()->disabled()->create(['organization_id' => $this->alice->organization_id]);

        $this->asUser($this->alice)->patchJson("/api/members/{$this->alice->id}", ['role' => 'member'])
            ->assertUnprocessable()->assertJsonValidationErrors('account');

        $this->getJson('/api/members')->assertOk();
    }
}
