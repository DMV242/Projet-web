<?php

namespace App\Actions\Account;

use App\Services\EmailLink;

class VerifyEmail
{
    public function __construct(private readonly EmailLink $links) {}

    public function handle(string $token): void
    {
        $user = $this->links->open($token);
        $user->email_verified_at = now();
        $user->save();
    }
}
