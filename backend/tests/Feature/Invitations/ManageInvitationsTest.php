<?php

namespace Tests\Feature\Invitations;

use App\Enums\ActivityAction;
use App\Enums\Permission;
use App\Models\ActivityLog;
use App\Models\Invitation;
use App\Models\User;
use App\Notifications\InvitationNotification;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ManageInvitationsTest extends TestCase
{
    use LazilyRefreshDatabase;

    private User $alice;

    protected function setUp(): void
    {
        parent::setUp();

        Notification::fake();
        $this->alice = User::factory()->orgAdmin()->create(['name' => 'Alice Martin']);
    }

    public function test_the_invitation_is_listed_and_its_token_only_goes_in_the_email(): void
    {
        $this->freezeSecond();

        $response = $this->asUser($this->alice)->postJson('/api/invitations', ['email' => 'david@acme.test'])
            ->assertCreated()
            ->assertJsonPath('email', 'david@acme.test')
            ->assertJsonPath('role', 'member')
            ->assertJsonPath('invited_by', 'Alice Martin')
            ->assertJsonPath('expires_at', now()->addDays(7)->toJSON());

        Notification::assertSentOnDemand(InvitationNotification::class, function (InvitationNotification $email) use ($response): bool {
            $token = Str::after($email->url, '/invitation#token=');
            $this->assertStringNotContainsString($token, (string) $response->getContent());
            $this->assertDatabaseMissing('invitations', ['token_hash' => $token]);
            $this->assertDatabaseHas('invitations', ['token_hash' => Invitation::hashToken($token)]);

            return true;
        });
        $this->getJson('/api/invitations')->assertOk()->assertJsonCount(1)->assertJsonPath('0.email', 'david@acme.test');
        $this->getJson('/api/activity-logs')->assertOk()
            ->assertJsonPath('data.0.action', 'invitation_sent')
            ->assertJsonPath('data.0.subject.type', 'invitation')
            ->assertJsonPath('data.0.subject.name', 'david@acme.test');
    }

    public function test_the_list_keeps_expired_invitations_but_not_the_accepted_ones(): void
    {
        $organization = $this->alice->organization()->firstOrFail();
        Invitation::factory()->for($organization)->create(['email' => 'pending@acme.test']);
        Invitation::factory()->for($organization)->expired()->create(['email' => 'expired@acme.test']);
        Invitation::factory()->for($organization)->accepted()->create();
        Invitation::factory()->create();

        $this->asUser($this->alice)->getJson('/api/invitations')->assertOk()
            ->assertJsonPath('*.email', ['expired@acme.test', 'pending@acme.test']);
    }

    public function test_inviting_again_replaces_the_previous_link(): void
    {
        Invitation::factory()->for($this->alice->organization()->firstOrFail())->withToken('old')->create(['email' => 'david@acme.test']);
        // The same person invited by another organization is not touched.
        $other = Invitation::factory()->create(['email' => 'david@acme.test']);

        $this->asUser($this->alice)->postJson('/api/invitations', ['email' => 'david@acme.test'])->assertCreated();

        $this->getJson('/api/invitations')->assertOk()->assertJsonCount(1);
        $this->postJson('/api/invitations/lookup', ['token' => 'old'])->assertUnprocessable();
        $this->assertModelExists($other);
    }

    public function test_a_cancelled_invitation_no_longer_works(): void
    {
        $invitation = Invitation::factory()->for($this->alice->organization()->firstOrFail())->withToken('abc')->create();

        $this->asUser($this->alice)->deleteJson("/api/invitations/{$invitation->id}")->assertNoContent();

        $this->getJson('/api/invitations')->assertOk()->assertJsonCount(0);
        $this->postJson('/api/invitations/lookup', ['token' => 'abc'])->assertUnprocessable();
        $this->assertSame(ActivityAction::InvitationCancelled, ActivityLog::query()->sole()->action);
    }

    public function test_an_accepted_invitation_cannot_be_cancelled(): void
    {
        $invitation = Invitation::factory()->for($this->alice->organization()->firstOrFail())->accepted()->create();

        $this->asUser($this->alice)->deleteJson("/api/invitations/{$invitation->id}")->assertNotFound();
    }

    public function test_managing_invitations_needs_the_right(): void
    {
        $bruno = User::factory()->create(['organization_id' => $this->alice->organization_id]);
        $invitation = Invitation::factory()->for($this->alice->organization()->firstOrFail())->create();
        $this->getJson('/api/invitations')->assertUnauthorized();

        $this->asUser($bruno);
        $this->getJson('/api/invitations')->assertForbidden();
        $this->postJson('/api/invitations', ['email' => 'david@acme.test'])->assertForbidden();
        $this->deleteJson("/api/invitations/{$invitation->id}")->assertForbidden();

        $bruno->syncPermissions([Permission::MembersWrite]);
        $this->asUser($bruno);
        $this->postJson('/api/invitations', ['email' => 'david@acme.test'])->assertCreated();
        $this->getJson('/api/invitations')->assertOk()->assertJsonCount(2);
    }

    public function test_only_an_admin_invites_an_admin(): void
    {
        $bruno = User::factory()->create(['organization_id' => $this->alice->organization_id]);
        $bruno->syncPermissions([Permission::MembersWrite]);
        $body = ['email' => 'david@acme.test', 'role' => 'org_admin'];

        $this->asUser($bruno)->postJson('/api/invitations', $body)->assertForbidden();
        $this->asUser($this->alice)->postJson('/api/invitations', $body)->assertCreated()->assertJsonPath('role', 'org_admin');
    }

    public function test_the_invitations_of_another_organization_do_not_exist(): void
    {
        $invitation = Invitation::factory()->create();

        $this->asUser($this->alice)->getJson('/api/invitations')->assertOk()->assertJsonCount(0);
        $this->deleteJson("/api/invitations/{$invitation->id}")->assertNotFound();
        $this->assertModelExists($invitation);
    }

    /**
     * @return array<string, array{array<string, string>, string}>
     */
    public static function refusedInvitations(): array
    {
        return [
            'address with an account' => [['email' => 'bruno@acme.test'], 'email'],
            'wrong address' => [['email' => 'david'], 'email'],
            'platform admin' => [['email' => 'david@acme.test', 'role' => 'platform_admin'], 'role'],
        ];
    }

    /**
     * @param  array<string, string>  $body
     */
    #[DataProvider('refusedInvitations')]
    public function test_a_wrong_invitation_sends_nothing(array $body, string $field): void
    {
        User::factory()->create(['email' => 'bruno@acme.test']);

        $this->asUser($this->alice)->postJson('/api/invitations', $body)
            ->assertUnprocessable()->assertJsonValidationErrors($field);

        Notification::assertNothingSent();
        $this->assertDatabaseEmpty('invitations');
    }
}
