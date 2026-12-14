<?php

namespace App\Services;

use App\Enums\ErrorCode;
use App\Exceptions\ApiException;
use App\Models\User;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

/**
 * Proof that the password was right, kept in cache while the user types the code.
 */
class TwoFactorChallenge
{
    private const LIFETIME_MINUTES = 5;

    private const TOKEN_LENGTH = 64;

    public function start(User $user): string
    {
        $challenge = Str::random(self::TOKEN_LENGTH);
        Cache::put($this->key($challenge), $user->id, now()->addMinutes(self::LIFETIME_MINUTES));

        return $challenge;
    }

    public function user(string $challenge): User
    {
        $user = User::query()->find(Cache::get($this->key($challenge)));

        if (! $user instanceof User) {
            throw new ApiException(
                ErrorCode::TwoFactorChallengeExpired,
                'Délai dépassé. Saisissez à nouveau votre mot de passe.',
                Response::HTTP_UNAUTHORIZED,
            );
        }

        return $user;
    }

    public function finish(string $challenge): void
    {
        Cache::forget($this->key($challenge));
    }

    private function key(string $challenge): string
    {
        return 'two-factor-challenge:'.hash('sha256', $challenge);
    }
}
