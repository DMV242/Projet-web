<?php

namespace App\Services;

use App\Models\User;
use App\Support\FrontendUrl;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Validation\ValidationException;

/**
 * Link that proves an address belongs to the user.
 * Everything it needs is in the encrypted token, so no table is involved.
 */
class EmailLink
{
    private const LIFETIME_MINUTES = 60;

    public function create(User $user): string
    {
        $token = Crypt::encryptString(json_encode([
            'user' => $user->id,
            'email' => $user->email,
            'expires' => now()->addMinutes(self::LIFETIME_MINUTES)->getTimestamp(),
        ], JSON_THROW_ON_ERROR));

        return FrontendUrl::to('/valider-email', ['token' => $token]);
    }

    /**
     * Once the address is verified, no user matches anymore: the link works only once.
     *
     * @throws ValidationException
     */
    public function open(string $token): User
    {
        $payload = $this->decode($token);

        if (($payload['expires'] ?? 0) < now()->getTimestamp()) {
            throw $this->invalid();
        }

        return User::query()
            ->whereNull('email_verified_at')
            ->where('email', $payload['email'] ?? null)
            ->firstWhere('id', $payload['user'] ?? null) ?? throw $this->invalid();
    }

    private function invalid(): ValidationException
    {
        return ValidationException::withMessages(['token' => 'Ce lien n’est plus valable. Demandez-en un nouveau.']);
    }

    /**
     * @return array<string, mixed>
     */
    private function decode(string $token): array
    {
        try {
            $payload = json_decode(Crypt::decryptString($token), true);
        } catch (DecryptException) {
            return [];
        }

        return is_array($payload) ? $payload : [];
    }
}
