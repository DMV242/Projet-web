<?php

namespace Tests\Unit\Actions\Auth;

use App\Actions\Auth\AttemptLogin;
use App\Enums\ErrorCode;
use App\Exceptions\ApiException;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AttemptLoginTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_returns_the_user_whatever_the_case_of_the_email(): void
    {
        $user = User::factory()->create(['email' => 'alice@acme.test']);

        $found = app(AttemptLogin::class)->handle('Alice@ACME.test', 'password');

        $this->assertTrue($user->is($found));
    }

    /**
     * @return array<string, array{string, string, ErrorCode}>
     */
    public static function refusals(): array
    {
        return [
            'unknown email' => ['nobody@acme.test', 'password', ErrorCode::InvalidCredentials],
            'wrong password' => ['alice@acme.test', 'wrong', ErrorCode::InvalidCredentials],
            'disabled, wrong password' => ['disabled@acme.test', 'wrong', ErrorCode::InvalidCredentials],
            'disabled, right password' => ['disabled@acme.test', 'password', ErrorCode::AccountDisabled],
            'unverified, wrong password' => ['unverified@acme.test', 'wrong', ErrorCode::InvalidCredentials],
            'unverified, right password' => ['unverified@acme.test', 'password', ErrorCode::EmailUnverified],
        ];
    }

    #[DataProvider('refusals')]
    public function test_reveals_the_account_status_only_after_the_right_password(string $email, string $password, ErrorCode $expected): void
    {
        User::factory()->create(['email' => 'alice@acme.test']);
        User::factory()->disabled()->create(['email' => 'disabled@acme.test']);
        User::factory()->unverified()->create(['email' => 'unverified@acme.test']);

        try {
            app(AttemptLogin::class)->handle($email, $password);
            $this->fail('The login should be refused.');
        } catch (ApiException $exception) {
            $this->assertSame($expected, $exception->errorCode);
        }
    }
}
