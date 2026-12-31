<?php

namespace App\Models;

use Database\Factories\MessageSourceFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * One passage used to build one answer, with its similarity at request time.
 * Written once with its message, deleted with it.
 *
 * @property int $id
 * @property int $message_id
 * @property int $chunk_id
 * @property float $similarity
 * @property Carbon $created_at
 */
class MessageSource extends Model
{
    public const UPDATED_AT = null;

    /** @use HasFactory<MessageSourceFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<Message, $this>
     */
    public function message(): BelongsTo
    {
        return $this->belongsTo(Message::class);
    }

    /**
     * @return BelongsTo<DocumentChunk, $this>
     */
    public function chunk(): BelongsTo
    {
        return $this->belongsTo(DocumentChunk::class, 'chunk_id');
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['similarity' => 'float'];
    }
}
