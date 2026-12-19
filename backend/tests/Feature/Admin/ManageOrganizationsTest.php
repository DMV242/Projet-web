<?php

namespace Tests\Feature\Admin;

use App\Models\Organization;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Testing\TestResponse;
use Symfony\Component\HttpFoundation\Response;
use Tests\TestCase;

class ManageOrganizationsTest extends TestCase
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
        $this->alice = User::factory()->orgAdmin()->for($this->acme)->create();
    }

    public function test_lists_every_organization_with_its_number_of_accounts(): void
    {
        User::factory()->for($this->acme)->create();
        $globex = Organization::factory()->create(['name' => 'Globex', 'is_active' => false]);

        $this->asUser($this->platformAdmin)->getJson('/api/admin/organizations')
            ->assertOk()
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('data', [
                ['id' => $this->acme->id, 'name' => 'Acme', 'is_active' => true, 'members_count' => 2],
                ['id' => $globex->id, 'name' => 'Globex', 'is_active' => false, 'members_count' => 0],
            ]);
    }

    public function test_disabling_an_organization_cuts_its_accounts_until_it_is_enabled_again(): void
    {
        $disabled = User::factory()->disabled()->for($this->acme)->create();
        $chloe = User::factory()->create();

        $this->setStatus(false)->assertOk()->assertJsonPath('is_active', false)->assertJsonPath('members_count', 2);
        $this->asUser($this->alice)->getJson('/api/me')->assertForbidden()->assertJsonPath('code', 'account_disabled');
        $this->asUser($chloe)->getJson('/api/me')->assertOk();

        $this->setStatus(true)->assertOk()->assertJsonPath('is_active', true);
        $this->asUser($this->alice)->getJson('/api/me')->assertOk();
        // Disabled on its own: it stays so.
        $this->asUser($disabled)->getJson('/api/me')->assertForbidden();
    }

    public function test_the_admin_of_the_organization_reads_it_in_the_log(): void
    {
        $this->setStatus(false)->assertOk();
        $this->setStatus(true)->assertOk();

        $this->asUser($this->alice)->getJson('/api/activity-logs')
            ->assertOk()
            ->assertJsonPath('data.*.action', ['organization_enabled', 'organization_disabled'])
            ->assertJsonPath('data.0.author', $this->platformAdmin->name);
    }

    public function test_an_organization_without_admin_stays_disabled(): void
    {
        $empty = Organization::factory()->create(['is_active' => false]);

        $this->asUser($this->platformAdmin)
            ->patchJson("/api/admin/organizations/{$empty->id}", ['is_active' => true])
            ->assertUnprocessable()
            ->assertJsonValidationErrorFor('organization');
    }

    public function test_the_status_is_required(): void
    {
        $this->asUser($this->platformAdmin)
            ->patchJson("/api/admin/organizations/{$this->acme->id}")
            ->assertUnprocessable()
            ->assertJsonValidationErrorFor('is_active');
    }

    /**
     * @return TestResponse<Response>
     */
    private function setStatus(bool $active): TestResponse
    {
        return $this->asUser($this->platformAdmin)
            ->patchJson("/api/admin/organizations/{$this->acme->id}", ['is_active' => $active]);
    }
}
