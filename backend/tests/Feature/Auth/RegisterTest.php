<?php

namespace Tests\Feature\Auth;

use App\Enums\Role;
use App\Models\Organization;
use App\Models\User;
use App\Notifications\VerifyEmailNotification;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Notification;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\TestCase;

class RegisterTest extends TestCase
{
    use LazilyRefreshDatabase;

    private const VALID = [
        'organization_name' => 'Boulangerie Martin',
        'name' => 'Alice Martin',
        'email' => 'alice@exemple.fr',
        'password' => 'motdepasse12',
        'password_confirmation' => 'motdepasse12',
    ];

    public function test_creates_the_organization_and_its_admin_without_token(): void
    {
        Notification::fake();

        $this->postJson('/api/register', self::VALID)->assertCreated()
            ->assertJsonPath('role', 'org_admin')
            ->assertJsonPath('organization.name', 'Boulangerie Martin')
            ->assertJsonMissingPath('token')
            ->assertJsonMissingPath('password');

        $user = User::query()->where('email', 'alice@exemple.fr')->firstOrFail();
        $this->assertSame(Role::OrgAdmin, $user->role);
        $this->assertNull($user->email_verified_at);
        Notification::assertSentTo($user, VerifyEmailNotification::class);
    }

    /**
     * @return array<string, array{array<string, string>, string}>
     */
    public static function invalidPayloads(): array
    {
        return [
            'short password' => [['password' => 'motdepasse1', 'password_confirmation' => 'motdepasse1'], 'password'],
            'unconfirmed password' => [['password_confirmation' => 'autrechose12'], 'password'],
            'taken email' => [['email' => 'taken@exemple.fr'], 'email'],
            'email without dot' => [['email' => 'alice@exemple'], 'email'],
            'empty organization' => [['organization_name' => ''], 'organization_name'],
        ];
    }

    /**
     * @param  array<string, string>  $changes
     */
    #[DataProvider('invalidPayloads')]
    public function test_invalid_payload_returns_422_and_creates_nothing(array $changes, string $field): void
    {
        Notification::fake();
        User::factory()->create(['email' => 'taken@exemple.fr']);

        $this->postJson('/api/register', [...self::VALID, ...$changes])->assertUnprocessable()->assertJsonValidationErrors($field);

        $this->assertSame(1, Organization::query()->count());
        Notification::assertNothingSent();
    }

    public function test_role_status_and_organization_sent_by_the_visitor_are_ignored(): void
    {
        $existing = Organization::factory()->create();

        $this->postJson('/api/register', [
            ...self::VALID, 'role' => 'platform_admin', 'is_active' => false, 'organization_id' => $existing->id,
        ])->assertCreated()->assertJsonPath('role', 'org_admin');

        $this->assertSame(0, $existing->users()->count());
        $this->assertTrue(User::query()->where('email', 'alice@exemple.fr')->firstOrFail()->is_active);
    }

    public function test_the_address_of_a_deleted_account_can_be_used_again(): void
    {
        // Deleting an account anonymizes its address, which frees it.
        User::factory()->create(['email' => 'deleted-1@nexora.invalid', 'deleted_at' => now()]);

        $this->postJson('/api/register', self::VALID)->assertCreated();
    }

    public function test_a_failed_email_does_not_lose_the_registration(): void
    {
        config(['mail.default' => 'broken', 'mail.mailers.broken' => ['transport' => 'unknown']]);

        $this->postJson('/api/register', self::VALID)->assertCreated();

        $this->assertDatabaseHas('users', ['email' => 'alice@exemple.fr']);
    }

    public function test_a_failure_leaves_no_empty_organization(): void
    {
        User::creating(fn () => throw new RuntimeException('Database down'));

        $this->postJson('/api/register', self::VALID)->assertServerError();

        $this->assertDatabaseEmpty('organizations');
    }
}
