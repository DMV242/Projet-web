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

    /**
     * @param  string|null  $newAddress  Set when the user wants to change address.
     */
    public function create(User $user, ?string $newAddress = null): string
    {
        $token = Crypt::encryptString(json_encode([
            'user' => $user->id,
            'from' => $user->email,
            'to' => $newAddress ?? $user->email,
            'verified_at' => $user->email_verified_at?->getTimestamp(),
            'expires' => now()->addMinutes(self::LIFETIME_MINUTES)->getTimestamp(),
        ], JSON_THROW_ON_ERROR));

        return FrontendUrl::to('/valider-email', ['token' => $token]);
    }

    /**
     * Opening a link changes the date of the verification: the link, and any older one, stops working.
     *
     * @return array{User, string} The user and the proven address.
     *
     * @throws ValidationException
     */
    public function open(string $token): array
    {
        $payload = $this->decode($token);

        if (($payload['expires'] ?? 0) < now()->getTimestamp()) {
            throw $this->invalid();
        }

        $user = User::query()->where('email', $payload['from'] ?? null)->firstWhere('id', $payload['user'] ?? null);

        if ($user === null || $user->email_verified_at?->getTimestamp() !== $payload['verified_at']) {
            throw $this->invalid();
        }

        return [$user, $payload['to']];
    }

    public function invalid(): ValidationException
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
