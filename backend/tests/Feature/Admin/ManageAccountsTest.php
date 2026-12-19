<?php

namespace Tests\Feature\Admin;

use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ManageAccountsTest extends TestCase
{
    use LazilyRefreshDatabase;

    private User $platformAdmin;

    private Organization $acme;

    private User $alice;

    protected function setUp(): void
    {
        parent::setUp();

        $this->platformAdmin = User::factory()->platformAdmin()->create();
        $this->acme = Organization::factory()->create(['name' => 'Acme']);
        $this->alice = User::factory()->orgAdmin()->for($this->acme)->create(['name' => 'Alice Martin']);
    }

    public function test_lists_the_accounts_of_every_organization_but_not_the_platform_admins(): void
    {
        $chloe = User::factory()->unverified()->create(['name' => 'Chloé Petit']);

        $this->asUser($this->platformAdmin)->getJson('/api/admin/users')
            ->assertOk()
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('data.0', [
                'id' => $this->alice->id,
                'name' => 'Alice Martin',
                'email' => $this->alice->email,
                'role' => 'org_admin',
                'is_active' => true,
                'email_verified' => true,
                'organization' => ['id' => $this->acme->id, 'name' => 'Acme', 'is_active' => true],
            ])
            ->assertJsonPath('data.1.id', $chloe->id)
            ->assertJsonPath('data.1.email_verified', false);
    }

    public function test_the_lists_are_paginated(): void
    {
        User::factory()->count(25)->for($this->acme)->create();

        $this->asUser($this->platformAdmin)->getJson('/api/admin/users?page=2')
            ->assertOk()
            ->assertJsonPath('meta.total', 26)
            ->assertJsonCount(1, 'data');
        $this->getJson('/api/admin/organizations?page=none')->assertUnprocessable()->assertJsonValidationErrorFor('page');
    }

    public function test_disables_enables_and_deletes_an_account(): void
    {
        $bruno = User::factory()->for($this->acme)->create();
        $url = "/api/admin/users/{$bruno->id}";

        $this->asUser($this->platformAdmin)->patchJson($url, ['is_active' => false])->assertOk()->assertJsonPath('is_active', false);
        $this->asUser($bruno)->getJson('/api/me')->assertForbidden();

        $this->asUser($this->platformAdmin)->patchJson($url, ['is_active' => true])->assertOk()->assertJsonPath('is_active', true);
        $this->asUser($bruno)->getJson('/api/me')->assertOk();

        $this->asUser($this->platformAdmin)->deleteJson($url)->assertNoContent();
        $this->assertSoftDeleted($bruno);
        $this->assertSame(
            ['account_disabled', 'account_enabled', 'account_deleted'],
            ActivityLog::query()->where('organization_id', $this->acme->id)->orderBy('id')->pluck('action')->map->value->all(),
        );
    }

    public function test_the_last_admin_is_kept_while_the_organization_has_other_accounts(): void
    {
        User::factory()->for($this->acme)->create();
        $url = "/api/admin/users/{$this->alice->id}";
        $message = 'C’est le dernier admin actif : désactivez plutôt l’entreprise.';

        $this->asUser($this->platformAdmin)->patchJson($url, ['is_active' => false])
            ->assertUnprocessable()->assertJsonPath('errors.account.0', $message);
        $this->deleteJson($url)->assertUnprocessable()->assertJsonPath('errors.account.0', $message);

        $this->assertNotSoftDeleted($this->alice);
        $this->assertTrue($this->acme->refresh()->is_active);
    }

    public function test_deleting_the_only_account_disables_the_organization(): void
    {
        $this->asUser($this->platformAdmin)->deleteJson("/api/admin/users/{$this->alice->id}")->assertNoContent();

        $this->assertSoftDeleted($this->alice);
        $this->assertFalse($this->acme->refresh()->is_active);
        $this->assertDatabaseHas('activity_logs', ['organization_id' => $this->acme->id, 'action' => 'organization_disabled']);
        $this->patchJson("/api/admin/organizations/{$this->acme->id}", ['is_active' => true])->assertUnprocessable();
    }

    public function test_the_platform_admins_are_out_of_reach(): void
    {
        $other = User::factory()->platformAdmin()->create();

        $this->asUser($this->platformAdmin)->patchJson("/api/admin/users/{$other->id}", ['is_active' => false])->assertNotFound();
        $this->deleteJson("/api/admin/users/{$other->id}")->assertNotFound();
        $this->deleteJson("/api/admin/users/{$this->platformAdmin->id}")->assertNotFound();
    }

    /**
     * @return array<string, array{string, string}>
     */
    public static function routes(): array
    {
        return [
            'list organizations' => ['GET', '/api/admin/organizations'],
            'change an organization' => ['PATCH', '/api/admin/organizations/{organization}'],
            'list accounts' => ['GET', '/api/admin/users'],
            'change an account' => ['PATCH', '/api/admin/users/{account}'],
            'delete an account' => ['DELETE', '/api/admin/users/{account}'],
        ];
    }

    #[DataProvider('routes')]
    public function test_only_a_platform_admin_can_use_them(string $method, string $url): void
    {
        $member = User::factory()->for($this->acme)->create();
        $url = strtr($url, ['{organization}' => $this->acme->id, '{account}' => $member->id]);

        $this->json($method, $url)->assertUnauthorized();
        $this->asUser($this->alice)->json($method, $url, ['is_active' => false])->assertForbidden();
        $this->asUser($member)->json($method, $url, ['is_active' => false])->assertForbidden();

        $this->assertNotSoftDeleted($member);
        $this->assertTrue($this->acme->refresh()->is_active);
    }
}
