<?php

namespace App\Actions\Account;

use App\Enums\ActivityAction;
use App\Services\ActivityLogger;
use App\Services\EmailLink;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Validation\ValidationException;

class VerifyEmail
{
    public function __construct(
        private readonly EmailLink $links,
        private readonly ActivityLogger $activity,
    ) {}

    /**
     * @throws ValidationException
     */
    public function handle(string $token): void
    {
        [$user, $address] = $this->links->open($token);
        $action = $address === $user->email ? ActivityAction::EmailVerified : ActivityAction::EmailChanged;
        $user->email = $address;
        $user->email_verified_at = now();

        try {
            $user->save();
        } catch (UniqueConstraintViolationException) {
            // Another account took the address in the meantime.
            throw $this->links->invalid();
        }

        $this->activity->record($action, $user, $user);
    }
}
