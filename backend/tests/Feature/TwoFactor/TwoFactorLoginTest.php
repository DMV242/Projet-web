<?php

namespace Tests\Feature\TwoFactor;

use App\Enums\ActivityAction;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use PragmaRX\Google2FA\Google2FA;
use Tests\TestCase;

class TwoFactorLoginTest extends TestCase
{
    use LazilyRefreshDatabase;

    private const SECRET = 'JBSWY3DPEHPK3PXP';

    public function test_the_password_gives_a_challenge_and_the_code_gives_the_token(): void
    {
        $user = User::factory()->withTwoFactor(self::SECRET)->create();

        $challenge = $this->postJson('/api/login', ['email' => $user->email, 'password' => 'password'])
            ->assertOk()->assertJsonMissingPath('token')->assertJsonMissingPath('user')->json('two_factor_challenge');
        $this->assertDatabaseEmpty('personal_access_tokens');

        $token = $this->postJson('/api/login/two-factor', ['challenge' => $challenge, 'code' => $this->code()])
            ->assertOk()->assertJsonPath('user.id', $user->id)->json('token');
        $this->withBearer($token)->getJson('/api/me')->assertOk();
    }

    public function test_the_challenge_is_not_a_token(): void
    {
        $this->withBearer($this->challengeFor(User::factory()->withTwoFactor()->create()))
            ->getJson('/api/me')->assertUnauthorized();
    }

    public function test_a_used_challenge_or_a_used_code_is_refused(): void
    {
        $user = User::factory()->withTwoFactor(self::SECRET)->create();
        $first = $this->challengeFor($user);
        $code = $this->code();
        $this->postJson('/api/login/two-factor', ['challenge' => $first, 'code' => $code])->assertOk();

        $this->postJson('/api/login/two-factor', ['challenge' => $first, 'code' => $code])
            ->assertUnauthorized()->assertJsonPath('code', 'two_factor_challenge_expired');
        $this->postJson('/api/login/two-factor', ['challenge' => $this->challengeFor($user), 'code' => $code])
            ->assertUnauthorized()->assertJsonPath('code', 'invalid_two_factor_code');
    }

    public function test_a_recovery_code_works_once(): void
    {
        $user = User::factory()->withTwoFactor(recoveryCodes: ['7KQ2-M9XD'])->create();

        $this->postJson('/api/login/two-factor', ['challenge' => $this->challengeFor($user), 'recovery_code' => '7kq2-m9xd'])
            ->assertOk()->assertJsonStructure(['token']);

        $this->postJson('/api/login/two-factor', ['challenge' => $this->challengeFor($user), 'recovery_code' => '7KQ2-M9XD'])
            ->assertUnauthorized()->assertJsonPath('code', 'invalid_two_factor_code');
    }

    public function test_after_five_minutes_the_password_is_needed_again(): void
    {
        $challenge = $this->challengeFor(User::factory()->withTwoFactor(self::SECRET)->create());

        $this->travel(6)->minutes();

        $this->postJson('/api/login/two-factor', ['challenge' => $challenge, 'code' => $this->code()])
            ->assertUnauthorized()->assertJsonPath('code', 'two_factor_challenge_expired');
    }

    public function test_wrong_codes_count_per_account_even_with_a_new_challenge(): void
    {
        $user = User::factory()->withTwoFactor(self::SECRET)->create();
        $wrong = strtr($this->code(), '0123456789', '1234567890');

        for ($remaining = 4; $remaining >= 0; $remaining--) {
            $this->postJson('/api/login/two-factor', ['challenge' => $this->challengeFor($user), 'code' => $wrong])
                ->assertUnauthorized()
                ->assertJsonPath('code', 'invalid_two_factor_code')
                ->assertJsonPath('remaining_attempts', $remaining);
            // The password has its own limit, per minute.
            $this->travel(13)->seconds();
        }

        $challenge = $this->challengeFor($user);
        $this->postJson('/api/login/two-factor', ['challenge' => $challenge, 'code' => $this->code()])
            ->assertTooManyRequests()->assertJsonPath('code', 'too_many_attempts')->assertJsonStructure(['retry_after']);
        $this->assertSame(5, ActivityLog::query()->where('action', ActivityAction::LoginFailed)->count());

        $this->travel(5)->minutes();
        $this->postJson('/api/login/two-factor', ['challenge' => $this->challengeFor($user), 'code' => $this->code()])->assertOk();
    }

    public function test_an_account_disabled_between_the_two_steps_returns_403(): void
    {
        $user = User::factory()->withTwoFactor(self::SECRET)->create();
        $challenge = $this->challengeFor($user);
        $user->forceFill(['is_active' => false])->save();

        $this->postJson('/api/login/two-factor', ['challenge' => $challenge, 'code' => $this->code()])
            ->assertForbidden()->assertJsonPath('code', 'account_disabled');
    }

    public function test_a_pending_setup_does_not_ask_for_a_code(): void
    {
        $user = User::factory()->create();
        $this->asUser($user)->postJson('/api/two-factor', ['current_password' => 'password'])->assertOk();

        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'password'])->assertOk()->assertJsonStructure(['token']);
    }

    public function test_one_of_the_two_codes_is_needed(): void
    {
        $this->postJson('/api/login/two-factor')->assertUnprocessable()
            ->assertJsonValidationErrors(['challenge', 'code', 'recovery_code']);
    }

    private function challengeFor(User $user): string
    {
        return $this->postJson('/api/login', ['email' => $user->email, 'password' => 'password'])
            ->assertOk()->json('two_factor_challenge');
    }

    /**
     * Code shown now by the app of the user. The library reads the real clock, not the one of the tests.
     */
    private function code(): string
    {
        return app(Google2FA::class)->oathTotp(self::SECRET, intdiv(now()->getTimestamp(), 30));
    }
}
