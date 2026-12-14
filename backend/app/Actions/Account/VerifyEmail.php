<?php

namespace App\Actions\Account;

use App\Services\EmailLink;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Validation\ValidationException;

class VerifyEmail
{
    public function __construct(private readonly EmailLink $links) {}

    /**
     * @throws ValidationException
     */
    public function handle(string $token): void
    {
        [$user, $address] = $this->links->open($token);
        $user->email = $address;
        $user->email_verified_at = now();

        try {
            $user->save();
        } catch (UniqueConstraintViolationException) {
            // Another account took the address in the meantime.
            throw $this->links->invalid();
        }
    }
}
