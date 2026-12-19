<?php

namespace Tests\Feature\TwoFactor;

use App\Enums\ActivityAction;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\DB;
use PHPUnit\Framework\Attributes\DataProvider;
use PragmaRX\Google2FA\Google2FA;
use Tests\TestCase;

class ManageTwoFactorTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_the_second_factor_turns_on_once_a_first_code_is_confirmed(): void
    {
        $user = User::factory()->create(['email' => 'alice@acme.test']);

        $setup = $this->asUser($user)->postJson('/api/two-factor', ['current_password' => 'password'])->assertOk();
        $this->assertStringStartsWith('otpauth://totp/', $setup->json('uri'));
        $this->assertStringContainsString('secret='.$setup->json('secret'), $setup->json('uri'));
        $this->getJson('/api/me')->assertJsonPath('two_factor_enabled_at', null);

        $this->postJson('/api/two-factor/confirm', ['code' => $this->codeOf($setup->json('secret'))])
            ->assertOk()->assertJsonCount(8, 'recovery_codes');

        $this->assertNotNull($this->getJson('/api/me')->json('two_factor_enabled_at'));
        $this->assertRecorded(ActivityAction::TwoFactorEnabled, $user);
    }

    public function test_the_secret_and_the_codes_are_unreadable_in_database_and_absent_from_me(): void
    {
        $user = User::factory()->withTwoFactor('JBSWY3DPEHPK3PXP', ['7KQ2-M9XD'])->create();

        $row = json_encode(DB::table('users')->find($user->id));
        $me = $this->asUser($user)->getJson('/api/me')->assertOk()->getContent();

        foreach (['JBSWY3DPEHPK3PXP', '7KQ2-M9XD'] as $value) {
            $this->assertStringNotContainsString($value, (string) $row);
            $this->assertStringNotContainsString($value, (string) $me);
        }
    }

    public function test_a_wrong_first_code_returns_422_and_leaves_the_second_factor_off(): void
    {
        $user = User::factory()->create();
        $this->asUser($user)->postJson('/api/two-factor', ['current_password' => 'password'])->assertOk();

        $this->postJson('/api/two-factor/confirm', ['code' => '12345'])->assertUnprocessable()->assertJsonValidationErrors('code');
        $this->postJson('/api/two-factor/confirm', ['code' => $this->wrongCode($user->refresh())])
            ->assertUnprocessable()->assertJsonValidationErrors('code');

        $this->getJson('/api/me')->assertJsonPath('two_factor_enabled_at', null);
    }

    public function test_an_active_second_factor_cannot_be_replaced(): void
    {
        $user = User::factory()->withTwoFactor()->create();
        $this->asUser($user);

        $this->postJson('/api/two-factor', ['current_password' => 'password'])->assertConflict()->assertJsonPath('code', 'two_factor_already_enabled');
        $this->postJson('/api/two-factor/confirm', ['code' => $this->codeOf((string) $user->two_factor_secret)])->assertUnprocessable();

        $this->assertSame([], $user->refresh()->two_factor_recovery_codes);
    }

    public function test_turning_it_off_erases_everything(): void
    {
        $user = User::factory()->withTwoFactor(recoveryCodes: ['7KQ2-M9XD'])->create();

        $this->asUser($user)->postJson('/api/two-factor/disable', ['current_password' => 'password'])->assertNoContent();

        $user->refresh();
        $this->assertNull($user->two_factor_secret);
        $this->assertNull($user->two_factor_recovery_codes);
        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'password'])->assertOk()->assertJsonStructure(['token']);
        $this->assertSame(1, ActivityLog::query()->where('action', ActivityAction::TwoFactorDisabled)->count());
    }

    public function test_new_recovery_codes_replace_the_old_ones(): void
    {
        $user = User::factory()->withTwoFactor(recoveryCodes: ['7KQ2-M9XD'])->create();

        $codes = $this->asUser($user)->postJson('/api/two-factor/recovery-codes', ['current_password' => 'password'])
            ->assertOk()->assertJsonCount(8, 'recovery_codes')->json('recovery_codes');

        $this->assertSame($codes, $user->refresh()->two_factor_recovery_codes);
        $this->assertNotContains('7KQ2-M9XD', $codes);
        $this->assertRecorded(ActivityAction::RecoveryCodesRegenerated, $user);
    }

    public function test_recovery_codes_need_an_active_second_factor(): void
    {
        $this->asUser(User::factory()->create())
            ->postJson('/api/two-factor/recovery-codes', ['current_password' => 'password'])
            ->assertConflict()->assertJsonPath('code', 'two_factor_not_enabled');
    }

    /**
     * @return array<string, array{string}>
     */
    public static function routesWithPassword(): array
    {
        return ['turn off' => ['/api/two-factor/disable'], 'new codes' => ['/api/two-factor/recovery-codes']];
    }

    #[DataProvider('routesWithPassword')]
    public function test_a_wrong_password_changes_nothing_and_is_limited(string $route): void
    {
        $user = User::factory()->withTwoFactor(recoveryCodes: ['7KQ2-M9XD'])->create();
        $this->asUser($user);

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson($route, ['current_password' => 'wrong'])
                ->assertUnprocessable()->assertJsonValidationErrors('current_password');
        }

        $this->postJson($route, ['current_password' => 'password'])->assertTooManyRequests();
        $this->assertSame(['7KQ2-M9XD'], $user->refresh()->two_factor_recovery_codes);
    }

    public function test_turning_it_on_needs_the_password_and_is_limited(): void
    {
        $user = User::factory()->create();
        $this->asUser($user);

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson('/api/two-factor', ['current_password' => 'wrong'])
                ->assertUnprocessable()->assertJsonValidationErrors('current_password');
        }

        $this->postJson('/api/two-factor', ['current_password' => 'password'])->assertTooManyRequests();
        $this->assertNull($user->refresh()->two_factor_secret);
    }

    public function test_every_route_needs_a_token(): void
    {
        $this->postJson('/api/two-factor')->assertUnauthorized();
        $this->postJson('/api/two-factor/confirm')->assertUnauthorized();
        $this->postJson('/api/two-factor/recovery-codes')->assertUnauthorized();
        $this->postJson('/api/two-factor/disable')->assertUnauthorized();
    }

    private function assertRecorded(ActivityAction $action, User $user): void
    {
        $log = ActivityLog::query()->sole();

        $this->assertSame($action, $log->action);
        $this->assertSame($user->id, $log->user_id);
    }

    private function codeOf(string $secret): string
    {
        return app(Google2FA::class)->getCurrentOtp($secret);
    }

    private function wrongCode(User $user): string
    {
        return strtr($this->codeOf((string) $user->two_factor_secret), '0123456789', '1234567890');
    }
}
