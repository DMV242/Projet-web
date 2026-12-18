<?php

namespace App\Models;

use App\Enums\MessageRole;
use Database\Factories\MessageFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * One line of a conversation. Written once, never edited: the answers of the
 * assistant must stay exactly what the user read.
 *
 * @property int $id
 * @property int $conversation_id
 * @property MessageRole $role
 * @property string $content
 * @property Carbon $created_at
 */
class Message extends Model
{
    public const UPDATED_AT = null;

    /** @use HasFactory<MessageFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<Conversation, $this>
     */
    public function conversation(): BelongsTo
    {
        return $this->belongsTo(Conversation::class);
    }

    /**
     * The passages that built the answer, in ranking order. Empty for a question.
     *
     * @return HasMany<MessageSource, $this>
     */
    public function sources(): HasMany
    {
        return $this->hasMany(MessageSource::class)->orderByDesc('similarity');
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['role' => MessageRole::class];
    }
}
