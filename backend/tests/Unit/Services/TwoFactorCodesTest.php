<?php

namespace Tests\Unit\Services;

use App\Models\User;
use App\Services\TwoFactorCodes;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use PragmaRX\Google2FA\Google2FA;
use Tests\TestCase;

class TwoFactorCodesTest extends TestCase
{
    use LazilyRefreshDatabase;

    private const PERIOD_SECONDS = 30;

    /**
     * @return array<string, array{int, bool}>
     */
    public static function clockShifts(): array
    {
        return [
            'two periods early' => [-2, false],
            'one period early' => [-1, true],
            'on time' => [0, true],
            'one period late' => [1, true],
            'two periods late' => [2, false],
        ];
    }

    #[DataProvider('clockShifts')]
    public function test_accepts_a_phone_whose_clock_is_one_period_off(int $periods, bool $isAccepted): void
    {
        $user = User::factory()->withTwoFactor()->create();
        $this->freezeTime();
        $period = intdiv(now()->getTimestamp(), self::PERIOD_SECONDS) + $periods;
        $code = app(Google2FA::class)->oathTotp((string) $user->two_factor_secret, $period);

        $this->assertSame($isAccepted, app(TwoFactorCodes::class)->verify($user, $code));
    }

    public function test_a_code_works_once(): void
    {
        $user = User::factory()->withTwoFactor()->create();
        $code = $this->currentCode($user);

        $this->assertTrue(app(TwoFactorCodes::class)->verify($user, $code));
        $this->assertFalse(app(TwoFactorCodes::class)->verify($user, $code));
    }

    public function test_no_code_works_without_a_secret(): void
    {
        $this->assertFalse(app(TwoFactorCodes::class)->verify(User::factory()->create(), '000000'));
    }

    public function test_generates_eight_different_readable_recovery_codes(): void
    {
        $codes = app(TwoFactorCodes::class)->generateRecoveryCodes();

        $this->assertCount(8, array_unique($codes));
        foreach ($codes as $code) {
            $this->assertMatchesRegularExpression('/^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/', $code);
        }
    }

    /**
     * @return array<string, array{string}>
     */
    public static function waysToTypeTheCode(): array
    {
        return ['as shown' => ['7KQ2-M9XD'], 'lowercase, no dash' => [' 7kq2 m9xd ']];
    }

    #[DataProvider('waysToTypeTheCode')]
    public function test_a_recovery_code_works_once_and_leaves_the_others(string $typed): void
    {
        $user = User::factory()->withTwoFactor(recoveryCodes: ['7KQ2-M9XD', 'P4TR-82HC'])->create();
        $codes = app(TwoFactorCodes::class);

        $this->assertTrue($codes->useRecoveryCode($user, $typed));
        $this->assertFalse($codes->useRecoveryCode($user, $typed));
        $this->assertSame(['P4TR-82HC'], $user->refresh()->two_factor_recovery_codes);
    }

    public function test_an_empty_recovery_code_is_refused(): void
    {
        $this->assertFalse(app(TwoFactorCodes::class)->useRecoveryCode(User::factory()->withTwoFactor()->create(), '-'));
    }

    private function currentCode(User $user): string
    {
        return app(Google2FA::class)->getCurrentOtp((string) $user->two_factor_secret);
    }
}
