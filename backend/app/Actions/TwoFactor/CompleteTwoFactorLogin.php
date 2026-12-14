<?php

namespace App\Actions\TwoFactor;

use App\Enums\ActivityAction;
use App\Enums\ErrorCode;
use App\Exceptions\ApiException;
use App\Models\User;
use App\Services\AccountAccess;
use App\Services\ActivityLogger;
use App\Services\TwoFactorChallenge;
use App\Services\TwoFactorCodes;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\RateLimiter;

class CompleteTwoFactorLogin
{
    private const MAX_ATTEMPTS = 5;

    private const LOCKOUT_SECONDS = 300;

    public function __construct(
        private readonly TwoFactorChallenge $challenges,
        private readonly TwoFactorCodes $codes,
        private readonly AccountAccess $access,
        private readonly ActivityLogger $activity,
    ) {}

    /**
     * @param  string  $challenge  Given by the login, after the right password.
     */
    public function handle(string $challenge, ?string $code, ?string $recoveryCode): User
    {
        $user = $this->challenges->user($challenge);
        $this->access->ensureCanLogIn($user);

        // Counted per account: asking for a new challenge does not reset it.
        $key = "two-factor-login:{$user->id}";

        if (RateLimiter::tooManyAttempts($key, self::MAX_ATTEMPTS)) {
            throw ApiException::tooManyAttempts(RateLimiter::availableIn($key));
        }

        RateLimiter::hit($key, self::LOCKOUT_SECONDS);

        $isValid = $code !== null
            ? $this->codes->verify($user, $code)
            : $this->codes->useRecoveryCode($user, (string) $recoveryCode);

        if (! $isValid) {
            $this->activity->record(ActivityAction::LoginFailed, $user);

            throw new ApiException(
                ErrorCode::InvalidTwoFactorCode,
                'Code incorrect.',
                Response::HTTP_UNAUTHORIZED,
                ['remaining_attempts' => RateLimiter::remaining($key, self::MAX_ATTEMPTS)],
            );
        }

        RateLimiter::clear($key);
        $this->challenges->finish($challenge);

        return $user;
    }
}
