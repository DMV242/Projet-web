<?php

namespace App\Models;

use App\Enums\CreditPackKind;
use Database\Factories\CreditPackFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * One purchasable pack or subscription, in the catalog managed by the platform.
 *
 * @property int $id
 * @property string $name
 * @property int $credits
 * @property float $price
 * @property CreditPackKind $kind
 * @property bool $is_active
 * @property Carbon $created_at
 * @property Carbon $updated_at
 */
#[Fillable(['name', 'credits', 'price', 'kind', 'is_active'])]
class CreditPack extends Model
{
    /** @use HasFactory<CreditPackFactory> */
    use HasFactory;

    /**
     * @return HasMany<Purchase, $this>
     */
    public function purchases(): HasMany
    {
        return $this->hasMany(Purchase::class);
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'credits' => 'integer',
            'price' => 'float',
            'kind' => CreditPackKind::class,
            'is_active' => 'boolean',
        ];
    }
}
