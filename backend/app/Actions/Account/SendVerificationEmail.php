<?php

namespace App\Actions\Account;

use App\Models\User;
use App\Notifications\VerifyEmailNotification;
use App\Services\EmailLink;

class SendVerificationEmail
{
    public function __construct(private readonly EmailLink $links) {}

    /**
     * A failure is reported, not shown: the account exists, and the answer must not reveal it.
     * The user can ask for another link.
     */
    public function handle(User $user): void
    {
        rescue(fn () => $user->notify(new VerifyEmailNotification($this->links->create($user))));
    }
}
