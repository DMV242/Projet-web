<?php

namespace Tests\Feature\Invitations;

use App\Enums\ActivityAction;
use App\Enums\Role;
use App\Models\ActivityLog;
use App\Models\Invitation;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class AcceptInvitationTest extends TestCase
{
    use LazilyRefreshDatabase;

    private const BODY = [
        'token' => 'abc',
        'name' => 'David Moreau',
        'password' => 'motdepasse12',
        'password_confirmation' => 'motdepasse12',
    ];

    public function test_the_link_shows_who_invites_before_asking_anything(): void
    {
        $acme = Organization::factory()->create(['name' => 'Acme']);
        $alice = User::factory()->orgAdmin()->for($acme)->create(['name' => 'Alice Martin']);
        Invitation::factory()->for($acme)->for($alice, 'inviter')->withToken('abc')->create(['email' => 'david@acme.test']);

        $this->postJson('/api/invitations/lookup', ['token' => 'abc'])->assertOk()->assertExactJson([
            'status' => 'pending',
            'email' => 'david@acme.test',
            'inviter_name' => 'Alice Martin',
            'organization_name' => 'Acme',
        ]);
    }

    public function test_accepting_creates_a_verified_account_in_the_organization(): void
    {
        $invitation = Invitation::factory()->withToken('abc')->create(['email' => 'david@acme.test']);

        $this->postJson('/api/invitations/accept', self::BODY)->assertCreated()
            ->assertJsonPath('email', 'david@acme.test')
            ->assertJsonPath('role', 'member')
            ->assertJsonPath('permissions', ['documents.read', 'documents.write'])
            ->assertJsonPath('organization.id', $invitation->organization_id)
            ->assertJsonMissingPath('token');

        $this->postJson('/api/login', ['email' => 'david@acme.test', 'password' => 'motdepasse12'])->assertOk();
        $log = ActivityLog::query()->orderBy('id')->firstOrFail();
        $this->assertSame(ActivityAction::InvitationAccepted, $log->action);
        $this->assertSame($invitation->organization_id, $log->organization_id);
    }

    public function test_the_invited_role_is_kept(): void
    {
        Invitation::factory()->withToken('abc')->create(['role' => Role::OrgAdmin]);

        $this->postJson('/api/invitations/accept', self::BODY)->assertCreated()->assertJsonPath('role', 'org_admin');

        $this->assertDatabaseEmpty('user_permissions');
    }

    public function test_the_link_works_once(): void
    {
        Invitation::factory()->withToken('abc')->create();
        $this->postJson('/api/invitations/accept', self::BODY)->assertCreated();

        $this->postJson('/api/invitations/accept', self::BODY)
            ->assertUnprocessable()->assertJsonValidationErrors('token');
        $this->postJson('/api/invitations/lookup', ['token' => 'abc'])->assertOk()->assertJsonPath('status', 'accepted');
    }

    public function test_the_link_works_for_seven_days(): void
    {
        Invitation::factory()->withToken('abc')->create(['expires_at' => now()->addDays(7)]);

        $this->travel(7)->days();

        $this->postJson('/api/invitations/lookup', ['token' => 'abc'])->assertOk()->assertJsonPath('status', 'expired');
        $this->postJson('/api/invitations/accept', self::BODY)
            ->assertUnprocessable()->assertJsonValidationErrors('token');
        $this->assertDatabaseMissing('users', ['name' => 'David Moreau']);
    }

    public function test_a_disabled_organization_welcomes_nobody(): void
    {
        $invitation = Invitation::factory()->withToken('abc')->create();
        $organization = $invitation->organization()->firstOrFail();
        $organization->is_active = false;
        $organization->save();

        $this->postJson('/api/invitations/lookup', ['token' => 'abc'])->assertUnprocessable();
        $this->postJson('/api/invitations/accept', self::BODY)
            ->assertUnprocessable()->assertJsonValidationErrors('token');
    }

    public function test_an_address_that_got_an_account_since_is_refused(): void
    {
        Invitation::factory()->withToken('abc')->create(['email' => 'david@acme.test']);
        User::factory()->create(['email' => 'david@acme.test']);

        $this->postJson('/api/invitations/accept', self::BODY)
            ->assertUnprocessable()->assertJsonValidationErrors('email');

        $this->assertDatabaseHas('invitations', ['email' => 'david@acme.test', 'accepted_at' => null]);
    }

    public function test_the_password_follows_the_same_rule_as_a_registration(): void
    {
        Invitation::factory()->withToken('abc')->create();

        $this->postJson('/api/invitations/accept', [...self::BODY, 'password' => 'motdepasse1', 'password_confirmation' => 'motdepasse1'])
            ->assertUnprocessable()->assertJsonValidationErrors('password');
        $this->postJson('/api/invitations/accept', [...self::BODY, 'password_confirmation' => 'other'])
            ->assertUnprocessable()->assertJsonValidationErrors('password');
        $this->postJson('/api/invitations/accept', [])
            ->assertUnprocessable()->assertJsonValidationErrors(['token', 'name', 'password']);
    }

    public function test_an_unknown_link_is_refused(): void
    {
        $this->postJson('/api/invitations/lookup', ['token' => 'unknown'])
            ->assertUnprocessable()->assertJsonValidationErrors('token');
    }
}
