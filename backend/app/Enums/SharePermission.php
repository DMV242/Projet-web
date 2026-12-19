<?php

namespace App\Enums;

/**
 * What a share allows. A share never grants more than the rights of its beneficiary.
 */
enum SharePermission: string
{
    case Read = 'read';
    case Write = 'write';
}
