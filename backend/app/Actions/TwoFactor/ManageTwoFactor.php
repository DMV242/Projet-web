<?php

namespace App\Actions\TwoFactor;

use App\Enums\ActivityAction;
use App\Enums\ErrorCode;
use App\Exceptions\ApiException;
use App\Models\User;
use App\Services\AccountGuard;
use App\Services\ActivityLogger;
use App\Services\TwoFactorCodes;
use Illuminate\Http\Response;
use Illuminate\Validation\ValidationException;

/**
 * Turns the second factor of an account on and off.
 */
class ManageTwoFactor
{
    public function __construct(
        private readonly TwoFactorCodes $codes,
        private readonly ActivityLogger $activity,
        private readonly AccountGuard $guard,
    ) {}

    /**
     * The second factor stays off until a first code is confirmed.
     *
     * @return array{secret: string, uri: string}
     */
    public function prepare(User $user): array
    {
        if ($user->hasTwoFactor()) {
            throw new ApiException(
                ErrorCode::TwoFactorAlreadyEnabled,
                'La double authentification est déjà active.',
                Response::HTTP_CONFLICT,
            );
        }

        $secret = $this->codes->generateSecret();
        $user->forceFill(['two_factor_secret' => $secret])->save();

        return ['secret' => $secret, 'uri' => $this->codes->uri($user, $secret)];
    }

    /**
     * @return list<string> Recovery codes, shown only this time.
     *
     * @throws ValidationException
     */
    public function confirm(User $user, string $code): array
    {
        if ($user->hasTwoFactor() || ! $this->codes->verify($user, $code)) {
            throw ValidationException::withMessages(['code' => 'Code incorrect.']);
        }

        $user->two_factor_confirmed_at = now();

        return $this->replaceRecoveryCodes($user, ActivityAction::TwoFactorEnabled);
    }

    /**
     * The previous codes stop working.
     *
     * @return list<string>
     */
    public function regenerateRecoveryCodes(User $user): array
    {
        if (! $user->hasTwoFactor()) {
            throw new ApiException(
                ErrorCode::TwoFactorNotEnabled,
                'La double authentification n’est pas active.',
                Response::HTTP_CONFLICT,
            );
        }

        return $this->replaceRecoveryCodes($user, ActivityAction::RecoveryCodesRegenerated);
    }

    public function disable(User $user): void
    {
        if ($user->organization?->require_two_factor) {
            throw new ApiException(
                ErrorCode::TwoFactorImposed,
                'Votre entreprise impose la double authentification.',
                Response::HTTP_FORBIDDEN,
            );
        }

        $this->erase($user);
        $this->activity->record(ActivityAction::TwoFactorDisabled, $user, $user);
    }

    /**
     * For a member who lost both the phone and the recovery codes.
     */
    public function reset(User $admin, User $member): void
    {
        $this->guard->ensureCanManage($admin, $member);

        if (! $member->hasTwoFactor()) {
            return;
        }

        $this->erase($member);
        $this->activity->record(ActivityAction::TwoFactorReset, $admin, $member);
    }

    private function erase(User $user): void
    {
        $user->forceFill([
            'two_factor_secret' => null,
            'two_factor_recovery_codes' => null,
            'two_factor_confirmed_at' => null,
        ])->save();
    }

    /**
     * @return list<string>
     */
    private function replaceRecoveryCodes(User $user, ActivityAction $action): array
    {
        $recoveryCodes = $this->codes->generateRecoveryCodes();
        $user->two_factor_recovery_codes = $recoveryCodes;
        $user->save();
        $this->activity->record($action, $user, $user);

        return $recoveryCodes;
    }
}
