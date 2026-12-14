<?php

namespace App\Enums;

enum Permission: string
{
    case DocumentsRead = 'documents.read';
    case DocumentsWrite = 'documents.write';
    case MembersRead = 'members.read';
    case MembersWrite = 'members.write';
    case BillingRead = 'billing.read';
    case BillingWrite = 'billing.write';
    case LogsRead = 'logs.read';

    /**
     * Given to every new member.
     *
     * @return list<self>
     */
    public static function defaults(): array
    {
        return [self::DocumentsRead, self::DocumentsWrite];
    }
}
