<?php

namespace App\Enums;

/**
 * How credits are sold: a one-shot pack or a monthly subscription.
 */
enum CreditPackKind: string
{
    case Pack = 'pack';
    case Subscription = 'subscription';
}
