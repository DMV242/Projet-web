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
}
