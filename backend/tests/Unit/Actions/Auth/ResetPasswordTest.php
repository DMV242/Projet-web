<?php

namespace Tests\Unit\Actions\Auth;

use App\Actions\Auth\ResetPassword;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class ResetPasswordTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_changes_the_password_and_removes_every_token(): void
    {
        $user = User::factory()->create();
        $user->createToken('pc');
        $user->createToken('phone');

        app(ResetPassword::class)->handle($user->email, Password::createToken($user), 'nouveaupasse');

        $this->assertTrue(Hash::check('nouveaupasse', $user->refresh()->password));
        $this->assertSame(0, $user->tokens()->count());
    }

    public function test_the_token_of_someone_else_changes_nothing(): void
    {
        $alice = User::factory()->create();
        $bruno = User::factory()->create();

        try {
            app(ResetPassword::class)->handle($alice->email, Password::createToken($bruno), 'nouveaupasse');
            $this->fail('The token should be refused.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('token', $exception->errors());
        }

        $this->assertTrue(Hash::check('password', $alice->refresh()->password));
    }
}
