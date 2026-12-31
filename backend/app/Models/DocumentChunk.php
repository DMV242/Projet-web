<?php

namespace App\Models;

use App\Casts\Vector;
use Database\Factories\DocumentChunkFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * One piece of the extracted text, with its embedding. Written by the indexer,
 * deleted with its document: no update in place.
 *
 * @property int $id
 * @property int $document_id
 * @property int $position
 * @property int $token_count
 * @property string $content
 * @property list<float> $embedding
 * @property Carbon $created_at
 * @property Carbon $updated_at
 */
class DocumentChunk extends Model
{
    /** @use HasFactory<DocumentChunkFactory> */
    use HasFactory;

    /**
     * The expected width comes from the configuration when the cast is built
     * without one: it must match the VECTOR(n) column.
     *
     * @return BelongsTo<Document, $this>
     */
    public function document(): BelongsTo
    {
        return $this->belongsTo(Document::class)->withTrashed();
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'position' => 'integer',
            'token_count' => 'integer',
            'embedding' => Vector::class,
        ];
    }
}
