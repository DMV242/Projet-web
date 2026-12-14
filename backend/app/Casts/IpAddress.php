<?php

namespace App\Casts;

use Illuminate\Contracts\Database\Eloquent\CastsAttributes;
use Illuminate\Database\Eloquent\Model;

/**
 * Stores an IPv4 or IPv6 address as 4 or 16 bytes.
 *
 * @implements CastsAttributes<string|null, string|null>
 */
class IpAddress implements CastsAttributes
{
    public function get(Model $model, string $key, mixed $value, array $attributes): ?string
    {
        return is_string($value) ? (inet_ntop($value) ?: null) : null;
    }

    public function set(Model $model, string $key, mixed $value, array $attributes): ?string
    {
        return $value === null ? null : (inet_pton($value) ?: null);
    }
}
