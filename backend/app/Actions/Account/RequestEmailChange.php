<?php

namespace App\Actions\Account;

use App\Models\User;
use App\Notifications\VerifyEmailNotification;
use App\Services\EmailLink;
use Illuminate\Support\Facades\Notification;

class RequestEmailChange
{
    public function __construct(private readonly EmailLink $links) {}

    /**
     * Nothing changes until the link sent to the new address is opened.
     */
    public function handle(User $user, string $newAddress): void
    {
        Notification::route('mail', $newAddress)
            ->notify(new VerifyEmailNotification($this->links->create($user, $newAddress)));
    }
}
