<?php

namespace Tests\Feature\Account;

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_a_new_name_shows_at_once(): void
    {
        $this->asUser(User::factory()->create());

        $this->patchJson('/api/me', ['name' => 'Bruno Leroy'])->assertOk()->assertJsonPath('name', 'Bruno Leroy');

        $this->getJson('/api/me')->assertOk()->assertJsonPath('name', 'Bruno Leroy');
    }

    public function test_role_status_organization_and_email_cannot_be_changed_here(): void
    {
        $user = User::factory()->create();

        $this->asUser($user)->patchJson('/api/me', [
            'name' => 'Bruno Leroy',
            'role' => 'org_admin',
            'is_active' => false,
            'organization_id' => User::factory()->create()->organization_id,
            'email' => 'x@acme.test',
        ])->assertOk();

        $this->getJson('/api/me')->assertOk()
            ->assertJsonPath('role', 'member')
            ->assertJsonPath('organization.id', $user->organization_id)
            ->assertJsonPath('email', $user->email);
    }

    public function test_an_empty_name_returns_422(): void
    {
        $this->asUser(User::factory()->create())->patchJson('/api/me', ['name' => ' '])
            ->assertUnprocessable()->assertJsonValidationErrors('name');
    }

    public function test_returns_401_without_token(): void
    {
        $this->patchJson('/api/me', ['name' => 'Bruno Leroy'])->assertUnauthorized();
    }
}
