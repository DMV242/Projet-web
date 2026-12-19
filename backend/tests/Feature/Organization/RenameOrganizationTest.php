<?php

namespace Tests\Feature\Organization;

use App\Enums\ActivityAction;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class RenameOrganizationTest extends TestCase
{
    use LazilyRefreshDatabase;

    private User $alice;

    protected function setUp(): void
    {
        parent::setUp();

        $this->alice = User::factory()->orgAdmin()->for(Organization::factory(['name' => 'Acme']))->create();
    }

    public function test_an_admin_renames_only_their_organization(): void
    {
        $globex = Organization::factory()->create(['name' => 'Globex']);

        $this->asUser($this->alice)->patchJson('/api/organization', ['name' => 'Acme France'])->assertOk()
            ->assertJsonPath('name', 'Acme France')
            ->assertJsonPath('require_two_factor', false);

        $this->asUser($this->alice)->getJson('/api/me')->assertJsonPath('organization.name', 'Acme France');
        $this->assertSame('Globex', $globex->refresh()->name);
        $this->assertSame(ActivityAction::OrganizationRenamed, ActivityLog::query()->sole()->action);
    }

    public function test_the_same_name_leaves_no_line(): void
    {
        $this->asUser($this->alice)->patchJson('/api/organization', ['name' => 'Acme'])->assertOk();

        $this->assertDatabaseEmpty('activity_logs');
    }

    public function test_both_settings_can_change_together(): void
    {
        $this->asUser($this->alice)
            ->patchJson('/api/organization', ['name' => 'Acme France', 'require_two_factor' => true])->assertOk()
            ->assertJsonPath('name', 'Acme France')
            ->assertJsonPath('require_two_factor', true);

        $this->assertDatabaseCount('activity_logs', 2);
    }

    public function test_a_member_cannot_rename_it(): void
    {
        $bruno = User::factory()->create(['organization_id' => $this->alice->organization_id]);

        $this->asUser($bruno)->patchJson('/api/organization', ['name' => 'Acme France'])->assertForbidden();
    }

    public function test_an_empty_request_or_name_returns_422(): void
    {
        $this->asUser($this->alice)->patchJson('/api/organization', [])
            ->assertUnprocessable()->assertJsonValidationErrors(['name', 'require_two_factor']);
        $this->patchJson('/api/organization', ['name' => '', 'require_two_factor' => true])
            ->assertUnprocessable()->assertJsonValidationErrors('name');
    }
}
