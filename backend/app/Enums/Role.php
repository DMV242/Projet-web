<?php

namespace App\Enums;

enum Role: string
{
    case Member = 'member';
    case OrgAdmin = 'org_admin';
    case PlatformAdmin = 'platform_admin';

    /**
     * True for both admin roles: they browse documents by organization,
     * through the admin views, instead of the personal ones.
     */
    public function isAdmin(): bool
    {
        return $this === self::OrgAdmin || $this === self::PlatformAdmin;
    }
}
