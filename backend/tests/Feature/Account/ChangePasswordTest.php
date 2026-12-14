<?php

namespace Tests\Feature\Account;

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ChangePasswordTest extends TestCase
{
    use LazilyRefreshDatabase;

    private const VALID = [
        'current_password' => 'password',
        'password' => 'nouveaupasse',
        'password_confirmation' => 'nouveaupasse',
    ];

    public function test_only_the_device_in_use_stays_connected(): void
    {
        $user = User::factory()->create(['email' => 'bruno@acme.test']);
        $phone = $user->createToken('phone')->plainTextToken;
        $pc = $user->createToken('pc')->plainTextToken;

        $this->withBearer($pc)->putJson('/api/me/password', self::VALID)->assertNoContent();

        $this->withBearer($pc)->getJson('/api/me')->assertOk();
        $this->withBearer($phone)->getJson('/api/me')->assertUnauthorized();
        $this->postJson('/api/login', ['email' => 'bruno@acme.test', 'password' => 'nouveaupasse'])->assertOk();
    }

    /**
     * @return array<string, array{array<string, string>, string}>
     */
    public static function invalidPayloads(): array
    {
        return [
            'wrong current password' => [['current_password' => 'wrong'], 'current_password'],
            'short password' => [['password' => 'onzecaracte', 'password_confirmation' => 'onzecaracte'], 'password'],
            'unconfirmed password' => [['password_confirmation' => 'autrechose12'], 'password'],
        ];
    }

    /**
     * @param  array<string, string>  $changes
     */
    #[DataProvider('invalidPayloads')]
    public function test_invalid_payload_returns_422_and_keeps_the_password(array $changes, string $field): void
    {
        $user = User::factory()->create();

        $this->asUser($user)->putJson('/api/me/password', [...self::VALID, ...$changes])
            ->assertUnprocessable()->assertJsonValidationErrors($field);

        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'password'])->assertOk();
    }

    public function test_returns_401_without_token(): void
    {
        $this->putJson('/api/me/password', self::VALID)->assertUnauthorized();
    }

    public function test_too_many_wrong_passwords_return_429(): void
    {
        $this->asUser(User::factory()->create());

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->putJson('/api/me/password', [...self::VALID, 'current_password' => 'wrong'])->assertUnprocessable();
        }

        $this->putJson('/api/me/password', self::VALID)->assertTooManyRequests()->assertJsonPath('code', 'too_many_attempts');
    }
}
