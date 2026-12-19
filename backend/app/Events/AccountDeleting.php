<?php

namespace App\Events;

use App\Models\User;

/**
 * Sent inside the deletion transaction, before the account is anonymized.
 * Listen to it to erase the data your module keeps about the user. See docs/comptes.md.
 */
class AccountDeleting
{
    public function __construct(public readonly User $user) {}
}
