<?php

namespace App\Casts;

use Illuminate\Contracts\Database\Eloquent\CastsAttributes;
use Illuminate\Database\Eloquent\Model;
use InvalidArgumentException;

/**
 * MariaDB VECTOR column, exchanged as a JSON array of floats and stored as a
 * binary string, one IEEE-754 float in little-endian order per dimension.
 *
 * On write, the floats go through VEC_FromText(): a raw binary string bound
 * from PHP is converted to the connection charset (utf8mb4) and corrupted on
 * the way, which MariaDB rejects as an "Incorrect vector value".
 *
 * @implements CastsAttributes<list<float>, VectorExpression|null>
 */
class Vector implements CastsAttributes
{
    public function __construct(private readonly ?int $dimensions = null) {}

    /**
     * @return list<float>|null
     */
    public function get(Model $model, string $key, mixed $value, array $attributes): ?array
    {
        if ($value === null || $value === '') {
            return null;
        }

        // In memory right after a save: the attributes still hold the
        // expression built by set(), not the binary the database sends.
        if ($value instanceof VectorExpression) {
            return $value->floats();
        }

        if (is_array($value)) {
            // Already decoded, for example in memory after a DB::select().
            return array_values(array_map(floatval(...), $value));
        }

        $floats = unpack('g*', (string) $value);

        return $floats === false ? null : array_values($floats);
    }

    /**
     * @param  list<float>|string|null  $value
     * @return VectorExpression|null
     */
    public function set(Model $model, string $key, mixed $value, array $attributes)
    {
        if ($value === null) {
            return null;
        }

        // A JSON string, as returned by some embedding providers.
        if (is_string($value)) {
            $decoded = json_decode($value, true);

            if (! is_array($decoded)) {
                throw new InvalidArgumentException("The {$key} vector is not a JSON array.");
            }

            $value = $decoded;
        }

        $floats = array_values(array_map(floatval(...), $value));
        $count = count($floats);

        if ($count === 0) {
            throw new InvalidArgumentException("The {$key} vector is empty.");
        }

        $expected = $this->dimensions ?? (int) config('ai.embedding.dimensions');

        if ($count !== $expected) {
            throw new InvalidArgumentException(
                "The {$key} vector has {$count} dimensions, {$expected} expected."
            );
        }

        return new VectorExpression($floats);
    }
}
