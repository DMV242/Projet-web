<?php

namespace App\Actions\Auth;

use App\Enums\ActivityAction;
use App\Models\User;
use App\Notifications\ResetPasswordNotification;
use App\Services\ActivityLogger;
use App\Support\FrontendUrl;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;

class ResetPassword
{
    public function __construct(private readonly ActivityLogger $activity) {}

    /**
     * Never tells whether the account exists, even when the email fails: the error is only reported.
     */
    public function sendLink(string $email): void
    {
        $user = User::query()->with('organization')->firstWhere('email', $email);

        if (! $user?->hasAccess()) {
            return;
        }

        rescue(fn () => Password::sendResetLink(['email' => $user->email], function (User $user, string $token): void {
            $user->notify(new ResetPasswordNotification(
                FrontendUrl::to('/nouveau-mot-de-passe', ['token' => $token, 'email' => $user->email]),
            ));
        }));
    }

    /**
     * @throws ValidationException
     */
    public function handle(string $email, string $token, string $password): void
    {
        $status = Password::reset(
            ['email' => $email, 'token' => $token, 'password' => $password],
            function (User $user, string $password): void {
                $user->update(['password' => $password]);
                $user->tokens()->delete();
                $this->activity->record(ActivityAction::PasswordReset, $user, $user);
            },
        );

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages([
                'token' => 'Ce lien n’est plus valable. Demandez-en un nouveau.',
            ]);
        }
    }
}
