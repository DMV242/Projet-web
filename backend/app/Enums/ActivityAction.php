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
}
