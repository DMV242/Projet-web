<?php

namespace App\Actions\Auth;

use App\Enums\ActivityAction;
use App\Enums\ErrorCode;
use App\Exceptions\ApiException;
use App\Models\User;
use App\Services\AccountAccess;
use App\Services\ActivityLogger;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Hash;

class AttemptLogin
{
    public function __construct(
        private readonly AccountAccess $access,
        private readonly ActivityLogger $activity,
    ) {}

    /**
     * Check the password first, so the other refusals never reveal that an account exists.
     */
    public function handle(string $email, string $password): User
    {
        $user = User::query()->firstWhere('email', $email);

        if (! $user) {
            // Same work as for a real account: the response time gives nothing away.
            Hash::make($password);

            throw $this->invalidCredentials();
        }

        if (! Hash::check($password, $user->password)) {
            $this->activity->record(ActivityAction::LoginFailed, $user);

            throw $this->invalidCredentials();
        }

        $this->access->ensureCanLogIn($user);

        return $user;
    }

    private function invalidCredentials(): ApiException
    {
        return new ApiException(
            ErrorCode::InvalidCredentials,
            'Identifiants incorrects.',
            Response::HTTP_UNAUTHORIZED,
        );
    }
}
