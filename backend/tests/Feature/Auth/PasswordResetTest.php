<?php

namespace Tests\Feature\Auth;

use App\Models\Organization;
use App\Models\User;
use App\Notifications\ResetPasswordNotification;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_the_emailed_link_opens_the_frontend_and_changes_the_password(): void
    {
        Notification::fake();
        config(['app.frontend_url' => 'https://nexora.test']);
        $user = User::factory()->create(['email' => 'bruno@acme.test']);
        $oldToken = $user->createToken('pc')->plainTextToken;

        $this->postJson('/api/forgot-password', ['email' => 'bruno@acme.test'])->assertAccepted();

        $url = '';
        Notification::assertSentTo($user, ResetPasswordNotification::class, function (ResetPasswordNotification $notification) use (&$url): bool {
            $url = $notification->url;

            return true;
        });
        $this->assertStringStartsWith('https://nexora.test/nouveau-mot-de-passe#', $url);
        parse_str(Str::after($url, '#'), $values);

        $this->postJson('/api/reset-password', [...$values, 'password' => 'nouveaupasse', 'password_confirmation' => 'nouveaupasse'])
            ->assertNoContent();

        $this->withBearer($oldToken)->getJson('/api/me')->assertUnauthorized();
        $this->postJson('/api/login', ['email' => 'bruno@acme.test', 'password' => 'nouveaupasse'])->assertOk();
    }

    public function test_the_answer_is_the_same_and_only_usable_accounts_get_an_email(): void
    {
        Notification::fake();
        User::factory()->create(['email' => 'bruno@acme.test']);
        User::factory()->disabled()->create(['email' => 'disabled@acme.test']);
        User::factory()->for(Organization::factory()->disabled())->create(['email' => 'closed@acme.test']);
        User::factory()->create(['email' => 'deleted@acme.test', 'deleted_at' => now()]);

        $contents = array_map(
            fn (string $name) => $this->postJson('/api/forgot-password', ['email' => "{$name}@acme.test"])->assertAccepted()->getContent(),
            ['bruno', 'disabled', 'closed', 'deleted', 'unknown'],
        );

        $this->assertCount(1, array_unique($contents));
        Notification::assertCount(1);
    }

    public function test_a_failed_email_does_not_reveal_the_account(): void
    {
        config(['mail.default' => 'broken', 'mail.mailers.broken' => ['transport' => 'unknown']]);
        User::factory()->create(['email' => 'bruno@acme.test']);

        $this->postJson('/api/forgot-password', ['email' => 'bruno@acme.test'])->assertAccepted();
    }

    public function test_too_many_requests_return_429(): void
    {
        for ($attempt = 0; $attempt < 3; $attempt++) {
            $this->postJson('/api/forgot-password', ['email' => 'bruno@acme.test'])->assertAccepted();
        }

        $this->postJson('/api/forgot-password', ['email' => 'bruno@acme.test'])->assertTooManyRequests();
    }

    public function test_a_used_expired_or_wrong_link_returns_422(): void
    {
        $user = User::factory()->create();
        $used = Password::createToken($user);

        $this->reset($user, $used)->assertNoContent();
        $this->reset($user, $used)->assertUnprocessable()->assertJsonValidationErrors('token');
        $this->reset($user, 'wrong')->assertUnprocessable();

        $expired = Password::createToken($user);
        $this->travel(61)->minutes();
        $this->reset($user, $expired)->assertUnprocessable();
    }

    public function test_short_or_unconfirmed_password_returns_422(): void
    {
        $user = User::factory()->create();
        $token = Password::createToken($user);

        $this->reset($user, $token, 'onzecaracte')->assertUnprocessable()->assertJsonValidationErrors('password');
        $this->postJson('/api/reset-password', ['email' => $user->email, 'token' => $token, 'password' => 'nouveaupasse'])
            ->assertUnprocessable()->assertJsonValidationErrors('password');
    }

    public function test_resetting_keeps_the_email_unverified_and_the_second_factor_on(): void
    {
        $user = User::factory()->unverified()->create(['two_factor_confirmed_at' => now()]);

        $this->reset($user, Password::createToken($user))->assertNoContent();

        $user->refresh();
        $this->assertNull($user->email_verified_at);
        $this->assertNotNull($user->two_factor_confirmed_at);
    }

    /**
     * @return TestResponse<Response>
     */
    private function reset(User $user, string $token, string $password = 'nouveaupasse'): TestResponse
    {
        return $this->postJson('/api/reset-password', [
            'email' => $user->email, 'token' => $token, 'password' => $password, 'password_confirmation' => $password,
        ]);
    }
}
