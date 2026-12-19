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
    case TwoFactorReset = 'two_factor_reset';
    case RecoveryCodesRegenerated = 'recovery_codes_regenerated';
    case OrganizationRenamed = 'organization_renamed';
    case OrganizationDisabled = 'organization_disabled';
    case OrganizationEnabled = 'organization_enabled';
    case TwoFactorImposed = 'two_factor_imposed';
    case TwoFactorNoLongerImposed = 'two_factor_no_longer_imposed';
    case DocumentUploaded = 'document_uploaded';
    case DocumentUpdated = 'document_updated';
    case DocumentTrashed = 'document_trashed';
    case DocumentRestored = 'document_restored';
    case DocumentDeleted = 'document_deleted';
    case DocumentShared = 'document_shared';
    case DocumentUnshared = 'document_unshared';
    case CreditsPurchased = 'credits_purchased';
    case AccountDisabled = 'account_disabled';
    case AccountEnabled = 'account_enabled';
    case AccountDeleted = 'account_deleted';
    case RoleChanged = 'role_changed';
    case PermissionsChanged = 'permissions_changed';
    case InvitationSent = 'invitation_sent';
    case InvitationCancelled = 'invitation_cancelled';
    case InvitationAccepted = 'invitation_accepted';
}
