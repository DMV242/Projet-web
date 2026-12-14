<?php

namespace Tests\Feature\Members;

use App\Enums\ActivityAction;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class DeleteMemberTest extends TestCase
{
    use LazilyRefreshDatabase;

    private User $alice;

    private User $bruno;

    protected function setUp(): void
    {
        parent::setUp();

        $this->alice = User::factory()->orgAdmin()->create();
        $this->bruno = User::factory()->create([
            'name' => 'Bruno Leroy', 'email' => 'bruno@acme.test', 'organization_id' => $this->alice->organization_id,
        ]);
    }

    public function test_the_account_leaves_the_list_and_loses_its_access_for_good(): void
    {
        $token = $this->bruno->createToken('pc')->plainTextToken;

        $this->asUser($this->alice)->deleteJson("/api/members/{$this->bruno->id}")->assertNoContent();

        $this->getJson('/api/members')->assertOk()->assertJsonPath('*.id', [$this->alice->id]);
        $this->patchJson("/api/members/{$this->bruno->id}", ['is_active' => true])->assertNotFound();
        $this->withBearer($token)->getJson('/api/me')->assertUnauthorized();
        $this->postJson('/api/login', ['email' => 'bruno@acme.test', 'password' => 'password'])->assertUnauthorized();
    }

    public function test_the_address_can_be_used_again(): void
    {
        $this->asUser($this->alice)->deleteJson("/api/members/{$this->bruno->id}")->assertNoContent();

        $this->postJson('/api/register', [
            'organization_name' => 'Boulangerie Leroy',
            'name' => 'Bruno Leroy',
            'email' => 'bruno@acme.test',
            'password' => 'motdepasse12',
            'password_confirmation' => 'motdepasse12',
        ])->assertCreated();
    }

    public function test_the_log_keeps_its_lines_without_the_name(): void
    {
        ActivityLog::factory()->for($this->bruno)->create(['action' => ActivityAction::LoggedIn]);

        $this->asUser($this->alice)->deleteJson("/api/members/{$this->bruno->id}")->assertNoContent();

        $this->getJson('/api/activity-logs')->assertOk()
            ->assertJsonPath('data.0.action', 'account_deleted')
            ->assertJsonPath('data.0.author', $this->alice->name)
            ->assertJsonPath('data.0.subject', ['type' => 'user', 'id' => $this->bruno->id, 'name' => 'Utilisateur supprimé'])
            ->assertJsonPath('data.1.author', 'Utilisateur supprimé');
    }
}
