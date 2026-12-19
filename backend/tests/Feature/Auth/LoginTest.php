<?php

namespace Tests\Feature\Auth;

use App\Models\Organization;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\JsonResponse;
use Illuminate\Testing\TestResponse;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class LoginTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_good_credentials_return_a_working_token_and_the_user(): void
    {
        $user = User::factory()->for(Organization::factory(['name' => 'Acme']))->create(['email' => 'bruno@acme.test']);

        $response = $this->login('bruno@acme.test')
            ->assertOk()
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonPath('user.organization.name', 'Acme')
            ->assertJsonMissingPath('user.password');

        $this->withBearer($response->json('token'))->getJson('/api/me')->assertOk()->assertJsonPath('id', $user->id);
    }

    public function test_wrong_password_unknown_email_and_deleted_account_look_the_same(): void
    {
        User::factory()->create(['email' => 'bruno@acme.test']);
        User::factory()->create(['email' => 'gone@acme.test', 'deleted_at' => now()]);

        $wrongPassword = $this->login('bruno@acme.test', 'wrong')->assertUnauthorized();
        $unknown = $this->login('nobody@acme.test')->assertUnauthorized();
        $deleted = $this->login('gone@acme.test')->assertUnauthorized();

        $this->assertSame('invalid_credentials', $wrongPassword->json('code'));
        $this->assertSame($wrongPassword->getContent(), $unknown->getContent());
        $this->assertSame($wrongPassword->getContent(), $deleted->getContent());
    }

    public function test_missing_fields_return_422_with_each_field(): void
    {
        $this->postJson('/api/login')->assertUnprocessable()->assertJsonValidationErrors(['email', 'password']);
        $this->postJson('/api/login', ['email' => ['a'], 'password' => ['b']])
            ->assertUnprocessable()->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_sixth_attempt_in_a_minute_returns_429_with_the_delay(): void
    {
        // The delay is counted in seconds: the clock must not tick during the test.
        $this->freezeSecond();
        User::factory()->create(['email' => 'bruno@acme.test']);

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->login('bruno@acme.test', 'wrong')->assertUnauthorized();
        }

        $this->login('BRUNO@acme.test')->assertTooManyRequests()
            ->assertJsonPath('code', 'too_many_attempts')
            ->assertJsonPath('retry_after', 60);
        $this->login('other@acme.test')->assertUnauthorized();

        $this->travel(61)->seconds();
        $this->login('bruno@acme.test')->assertOk();
    }

    /**
     * @return array<string, array{string}>
     */
    public static function disabledAccounts(): array
    {
        return ['account' => ['account'], 'organization' => ['organization']];
    }

    #[DataProvider('disabledAccounts')]
    public function test_disabled_account_returns_403_only_with_the_right_password(string $disabled): void
    {
        $organization = $disabled === 'organization' ? Organization::factory()->disabled() : Organization::factory();
        User::factory()->for($organization)->create(['email' => 'bruno@acme.test', 'is_active' => $disabled !== 'account']);

        $this->login('bruno@acme.test')->assertForbidden()->assertJsonPath('code', 'account_disabled');
        $this->login('bruno@acme.test', 'wrong')->assertUnauthorized();
    }

    public function test_unverified_email_returns_403_only_with_the_right_password(): void
    {
        User::factory()->unverified()->create(['email' => 'bruno@acme.test']);

        $this->login('bruno@acme.test')->assertForbidden()->assertJsonPath('code', 'email_unverified');
        $this->login('bruno@acme.test', 'wrong')->assertUnauthorized();
    }

    public function test_platform_admin_logs_in_without_organization(): void
    {
        User::factory()->platformAdmin()->create(['email' => 'admin@nexora.test']);

        $this->login('admin@nexora.test')->assertOk()
            ->assertJsonPath('user.role', 'platform_admin')
            ->assertJsonPath('user.organization', null)
            ->assertJsonPath('user.permissions', []);
    }

    public function test_another_origin_can_call_the_api(): void
    {
        $this->withHeader('Origin', 'http://localhost:5173')->postJson('/api/login')
            ->assertHeader('Access-Control-Allow-Origin', '*');
    }

    /**
     * @return TestResponse<JsonResponse>
     */
    private function login(string $email, string $password = 'password'): TestResponse
    {
        return $this->postJson('/api/login', ['email' => $email, 'password' => $password]);
    }
}
