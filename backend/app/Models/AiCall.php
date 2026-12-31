<?php

namespace App\Models;

use App\Enums\AiCallKind;
use App\Enums\AiCallPurpose;
use App\Enums\AiErrorKind;
use Database\Factories\AiCallFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\MassPrunable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * One call to an AI provider: generation or embedding. Tokens and cost are
 * read from the API response and the price grid, never estimated afterwards.
 *
 * @property int $id
 * @property int $organization_id
 * @property int|null $user_id
 * @property AiCallPurpose $purpose
 * @property AiCallKind $kind
 * @property string $provider
 * @property string $model
 * @property int $prompt_tokens
 * @property int $completion_tokens
 * @property float $estimated_cost
 * @property bool $succeeded
 * @property AiErrorKind|null $error_kind
 * @property Carbon $created_at
 */
class AiCall extends Model
{
    /** @use HasFactory<AiCallFactory> */
    use HasFactory, MassPrunable;

    public const UPDATED_AT = null;

    /**
     * Failed calls are kept for a year, successful ones for six months:
     * enough for the statistics, not longer than the accounting.
     */
    private const KEEP_SUCCESS_DAYS = 180;

    private const KEEP_FAILURE_DAYS = 365;

    /**
     * @return BelongsTo<Organization, $this>
     */
    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class)->withTrashed();
    }

    /**
     * Total cost of the calls, computed in SQL: the grid may change, the past does not.
     */
    public static function totalCost(): float
    {
        return (float) static::query()->sum('estimated_cost');
    }

    /**
     * @return Builder<static>
     */
    public function prunable(): Builder
    {
        return static::query()
            ->where(fn (Builder $query) => $query
                ->where('succeeded', true)
                ->where('created_at', '<', now()->subDays(self::KEEP_SUCCESS_DAYS)))
            ->orWhere(fn (Builder $query) => $query
                ->where('succeeded', false)
                ->where('created_at', '<', now()->subDays(self::KEEP_FAILURE_DAYS)));
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'purpose' => AiCallPurpose::class,
            'kind' => AiCallKind::class,
            'prompt_tokens' => 'integer',
            'completion_tokens' => 'integer',
            'estimated_cost' => 'float',
            'succeeded' => 'boolean',
            'error_kind' => AiErrorKind::class,
        ];
    }
}
