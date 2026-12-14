<?php

namespace Tests\Feature\Members;

use App\Enums\ActivityAction;
use App\Enums\Permission;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ManageMembersTest extends TestCase
{
    use LazilyRefreshDatabase;

    private User $alice;

    private User $bruno;

    protected function setUp(): void
    {
        parent::setUp();

        $this->alice = User::factory()->orgAdmin()->create(['name' => 'Alice Martin']);
        $this->bruno = $this->colleague(['name' => 'Bruno Leroy', 'email' => 'bruno@acme.test']);
    }

    public function test_an_admin_sees_the_accounts_of_the_organization_by_name(): void
    {
        $this->colleague(['name' => 'Zoé Roux', 'email_verified_at' => null, 'is_active' => false]);
        User::factory()->create();

        $this->asUser($this->alice)->getJson('/api/members')->assertOk()
            ->assertJsonPath('*.name', ['Alice Martin', 'Bruno Leroy', 'Zoé Roux'])
            ->assertJsonPath('0.permissions', array_column(Permission::cases(), 'value'))
            ->assertJsonPath('1', [
                'id' => $this->bruno->id,
                'name' => 'Bruno Leroy',
                'email' => 'bruno@acme.test',
                'role' => 'member',
                'is_active' => true,
                'email_verified' => true,
                'two_factor_enabled' => false,
                'permissions' => ['documents.read', 'documents.write'],
                'created_at' => $this->bruno->created_at->toJSON(),
            ])
            ->assertJsonPath('2.is_active', false)
            ->assertJsonPath('2.email_verified', false);
    }

    public function test_reading_and_managing_need_two_separate_rights(): void
    {
        $zoe = $this->colleague();
        $this->getJson('/api/members')->assertUnauthorized();

        $this->asUser($this->bruno)->getJson('/api/members')->assertForbidden();

        $this->bruno->syncPermissions([Permission::MembersRead]);
        $this->asUser($this->bruno)->getJson('/api/members')->assertOk()->assertJsonCount(3);
        $this->patchJson("/api/members/{$zoe->id}", ['is_active' => false])->assertForbidden();
        $this->deleteJson("/api/members/{$zoe->id}")->assertForbidden();
    }

    public function test_disabling_cuts_the_access_at_once_and_enabling_gives_it_back(): void
    {
        $token = $this->bruno->createToken('pc')->plainTextToken;

        $this->asUser($this->alice)->patchJson("/api/members/{$this->bruno->id}", ['is_active' => false])
            ->assertOk()->assertJsonPath('is_active', false);
        $this->withBearer($token)->getJson('/api/me')->assertForbidden()->assertJsonPath('code', 'account_disabled');

        $this->asUser($this->alice)->patchJson("/api/members/{$this->bruno->id}", ['is_active' => true])
            ->assertOk()->assertJsonPath('is_active', true);
        $this->withBearer($token)->getJson('/api/me')->assertOk()
            ->assertJsonPath('permissions', ['documents.read', 'documents.write']);

        $this->assertSame(
            [ActivityAction::AccountDisabled, ActivityAction::AccountEnabled],
            ActivityLog::query()->whereMorphedTo('subject', $this->bruno)->orderBy('id')->pluck('action')->all(),
        );
    }

    public function test_a_member_in_charge_manages_members_but_never_admins(): void
    {
        $this->bruno->syncPermissions([Permission::MembersWrite]);
        $zoe = $this->colleague();
        $this->asUser($this->bruno);

        $this->patchJson("/api/members/{$zoe->id}", ['is_active' => false])->assertOk();
        $this->patchJson("/api/members/{$zoe->id}", ['is_active' => true])->assertOk();
        $this->deleteJson("/api/members/{$zoe->id}")->assertNoContent();

        $this->patchJson("/api/members/{$this->alice->id}", ['is_active' => false])->assertForbidden();
        $this->deleteJson("/api/members/{$this->alice->id}")->assertForbidden();
        $this->assertTrue($this->alice->refresh()->is_active);
    }

    public function test_nobody_disables_or_deletes_their_own_account(): void
    {
        $this->asUser($this->alice);

        $this->patchJson("/api/members/{$this->alice->id}", ['is_active' => false])
            ->assertUnprocessable()->assertJsonValidationErrors('account');
        $this->deleteJson("/api/members/{$this->alice->id}")
            ->assertUnprocessable()->assertJsonValidationErrors('account');

        $this->assertTrue($this->alice->refresh()->is_active);
        $this->assertDatabaseEmpty('activity_logs');
    }

    /**
     * @return array<string, array{string, string, array<string, mixed>}>
     */
    public static function routes(): array
    {
        return [
            'disable' => ['patch', '', ['is_active' => false]],
            'change role' => ['patch', '', ['role' => 'org_admin']],
            'delete' => ['delete', '', []],
            'rights' => ['put', '/permissions', ['permissions' => []]],
            'second factor' => ['delete', '/two-factor', []],
        ];
    }

    /**
     * @param  array<string, mixed>  $body
     */
    #[DataProvider('routes')]
    public function test_an_account_of_another_organization_does_not_exist(string $method, string $path, array $body): void
    {
        $chloe = User::factory()->withTwoFactor()->create();

        $this->asUser($this->alice)->json($method, "/api/members/{$chloe->id}{$path}", $body)->assertNotFound();

        $chloe->refresh();
        $this->assertTrue($chloe->is_active && $chloe->hasTwoFactor() && ! $chloe->trashed());
        $this->assertCount(2, $chloe->permissions);
        $this->assertDatabaseEmpty('activity_logs');
    }

    public function test_an_update_needs_a_status_or_a_role(): void
    {
        $this->asUser($this->alice)->patchJson("/api/members/{$this->bruno->id}", [])
            ->assertUnprocessable()->assertJsonValidationErrors(['is_active', 'role']);
        $this->patchJson("/api/members/{$this->bruno->id}", ['is_active' => 'maybe'])
            ->assertUnprocessable()->assertJsonValidationErrors('is_active');
    }

    /**
     * @param  array<string, mixed>  $values
     */
    private function colleague(array $values = []): User
    {
        return User::factory()->create(['organization_id' => $this->alice->organization_id, ...$values]);
    }
}
