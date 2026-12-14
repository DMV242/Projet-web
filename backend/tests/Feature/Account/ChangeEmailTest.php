<?php

namespace Tests\Feature\Account;

use App\Models\User;
use App\Notifications\VerifyEmailNotification;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\JsonResponse;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ChangeEmailTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_the_old_address_works_until_the_link_is_opened(): void
    {
        $token = $this->askForChange(User::factory()->create(['email' => 'old@acme.test']), 'new@acme.test');

        $this->login('old@acme.test')->assertOk();
        $this->login('new@acme.test')->assertUnauthorized();

        $this->postJson('/api/email/verify', ['token' => $token])->assertNoContent();

        $this->login('old@acme.test')->assertUnauthorized();
        $this->login('new@acme.test')->assertOk();
    }

    public function test_a_link_sent_before_another_change_returns_422(): void
    {
        $user = User::factory()->create();
        $first = $this->askForChange($user, 'first@acme.test');
        $second = $this->askForChange($user, 'second@acme.test');
        $this->postJson('/api/email/verify', ['token' => $second])->assertNoContent();

        $this->postJson('/api/email/verify', ['token' => $first])->assertUnprocessable()->assertJsonValidationErrors('token');

        $this->assertSame('second@acme.test', $user->refresh()->email);
    }

    public function test_an_address_taken_in_the_meantime_returns_422(): void
    {
        $user = User::factory()->create(['email' => 'old@acme.test']);
        $token = $this->askForChange($user, 'new@acme.test');
        User::factory()->create(['email' => 'new@acme.test']);

        $this->postJson('/api/email/verify', ['token' => $token])->assertUnprocessable()->assertJsonValidationErrors('token');

        $this->assertSame('old@acme.test', $user->refresh()->email);
    }

    /**
     * @return array<string, array{array<string, string>, string}>
     */
    public static function invalidPayloads(): array
    {
        return [
            'wrong password' => [['current_password' => 'wrong'], 'current_password'],
            'address with an account' => [['email' => 'taken@acme.test'], 'email'],
            'domain without a dot' => [['email' => 'bruno@acme'], 'email'],
        ];
    }

    /**
     * @param  array<string, string>  $changes
     */
    #[DataProvider('invalidPayloads')]
    public function test_invalid_payload_returns_422_and_sends_nothing(array $changes, string $field): void
    {
        Notification::fake();
        User::factory()->create(['email' => 'taken@acme.test']);
        $this->asUser(User::factory()->create());

        $this->postJson('/api/me/email', ['email' => 'new@acme.test', 'current_password' => 'password', ...$changes])
            ->assertUnprocessable()->assertJsonValidationErrors($field);

        Notification::assertNothingSent();
    }

    public function test_too_many_wrong_passwords_return_429(): void
    {
        $this->asUser(User::factory()->create());
        $payload = ['email' => 'new@acme.test', 'current_password' => 'wrong'];

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson('/api/me/email', $payload)->assertUnprocessable();
        }

        $this->postJson('/api/me/email', $payload)->assertTooManyRequests();
    }

    public function test_returns_401_without_token(): void
    {
        $this->postJson('/api/me/email')->assertUnauthorized();
    }

    /**
     * @return TestResponse<JsonResponse>
     */
    private function login(string $email): TestResponse
    {
        return $this->postJson('/api/login', ['email' => $email, 'password' => 'password']);
    }

    /**
     * Token of the link received at the new address.
     */
    private function askForChange(User $user, string $email): string
    {
        Notification::fake();
        $this->asUser($user)->postJson('/api/me/email', ['email' => $email, 'current_password' => 'password'])->assertAccepted();

        $token = '';
        Notification::assertSentOnDemand(
            VerifyEmailNotification::class,
            function (VerifyEmailNotification $notification, array $channels, AnonymousNotifiable $notifiable) use ($email, &$token): bool {
                $token = rawurldecode(Str::after($notification->url, '#token='));

                return $notifiable->routes['mail'] === $email;
            },
        );

        return $token;
    }
}
