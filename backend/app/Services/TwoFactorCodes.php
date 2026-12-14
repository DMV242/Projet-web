<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use PragmaRX\Google2FA\Google2FA;

/**
 * Codes of the authenticator app (TOTP) and recovery codes.
 */
class TwoFactorCodes
{
    private const ISSUER = 'Nexora';

    private const PERIOD_SECONDS = 30;

    // One period before and after, for phones whose clock is slightly off.
    private const WINDOW = 1;

    private const USED_CODE_MINUTES = 2;

    private const RECOVERY_CODE_COUNT = 8;

    private const RECOVERY_CODE_HALF = 4;

    // No 0, 1, I, L, O: they are easily confused.
    private const RECOVERY_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

    public function __construct(private readonly Google2FA $google2fa) {}

    public function generateSecret(): string
    {
        return $this->google2fa->generateSecretKey();
    }

    /**
     * Address to turn into a QR code.
     */
    public function uri(User $user, string $secret): string
    {
        return $this->google2fa->getQRCodeUrl(self::ISSUER, $user->email, $secret);
    }

    /**
     * Each code works once, even though it stays valid for a few seconds.
     */
    public function verify(User $user, string $code): bool
    {
        if ($user->two_factor_secret === null) {
            return false;
        }

        $period = intdiv(now()->getTimestamp(), self::PERIOD_SECONDS);

        return $this->google2fa->verifyKey($user->two_factor_secret, $code, self::WINDOW, $period) !== false
            && Cache::add("two-factor-used:{$user->id}:{$code}", true, now()->addMinutes(self::USED_CODE_MINUTES));
    }

    /**
     * @return list<string>
     */
    public function generateRecoveryCodes(): array
    {
        $codes = [];

        while (count($codes) < self::RECOVERY_CODE_COUNT) {
            $codes[] = sprintf('%s-%s', $this->randomHalf(), $this->randomHalf());
        }

        return $codes;
    }

    /**
     * Remove the code when it matches. The lock stops two requests from using the same one.
     */
    public function useRecoveryCode(User $user, string $code): bool
    {
        return DB::transaction(function () use ($user, $code): bool {
            $locked = User::query()->lockForUpdate()->findOrFail($user->id);
            $codes = $locked->two_factor_recovery_codes ?? [];
            $remaining = array_filter($codes, fn (string $known) => $this->normalize($known) !== $this->normalize($code));

            if (count($remaining) === count($codes)) {
                return false;
            }

            $locked->two_factor_recovery_codes = array_values($remaining);

            return $locked->save();
        });
    }

    /**
     * The case, the dash and the spaces typed by the user do not matter.
     */
    private function normalize(string $code): string
    {
        return (string) preg_replace('/[^A-Z0-9]/', '', Str::upper($code));
    }

    private function randomHalf(): string
    {
        $half = '';

        while (strlen($half) < self::RECOVERY_CODE_HALF) {
            $half .= self::RECOVERY_ALPHABET[random_int(0, strlen(self::RECOVERY_ALPHABET) - 1)];
        }

        return $half;
    }
}
