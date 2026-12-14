<?php

namespace App\Enums;

/**
 * Actions kept in the activity log. Add yours here, then call ActivityLogger::record().
 */
enum ActivityAction: string
{
    case LoggedIn = 'logged_in';
    case LoginFailed = 'login_failed';
    case LoggedOut = 'logged_out';
    case AccountCreated = 'account_created';
    case EmailVerified = 'email_verified';
    case EmailChanged = 'email_changed';
    case NameChanged = 'name_changed';
    case PasswordChanged = 'password_changed';
    case PasswordReset = 'password_reset';
    case TwoFactorEnabled = 'two_factor_enabled';
    case TwoFactorDisabled = 'two_factor_disabled';
    case RecoveryCodesRegenerated = 'recovery_codes_regenerated';
    case TwoFactorImposed = 'two_factor_imposed';
    case TwoFactorNoLongerImposed = 'two_factor_no_longer_imposed';
}
