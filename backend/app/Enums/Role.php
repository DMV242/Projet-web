<?php

namespace App\Enums;

enum Role: string
{
    case Member = 'member';
    case OrgAdmin = 'org_admin';
    case PlatformAdmin = 'platform_admin';
}
