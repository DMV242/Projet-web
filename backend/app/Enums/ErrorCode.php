<?php

namespace App\Enums;

/**
 * Reason of an error, read by the frontend to pick the right screen.
 */
enum ErrorCode: string
{
    case InvalidCredentials = 'invalid_credentials';
    case AccountDisabled = 'account_disabled';
    case EmailUnverified = 'email_unverified';
    case TooManyAttempts = 'too_many_attempts';
    case InvalidTwoFactorCode = 'invalid_two_factor_code';
    case TwoFactorChallengeExpired = 'two_factor_challenge_expired';
    case TwoFactorAlreadyEnabled = 'two_factor_already_enabled';
    case TwoFactorNotEnabled = 'two_factor_not_enabled';
    case TwoFactorSetupRequired = 'two_factor_setup_required';
    case TwoFactorImposed = 'two_factor_imposed';
}
