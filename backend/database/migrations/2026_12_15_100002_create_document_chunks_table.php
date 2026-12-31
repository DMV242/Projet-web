<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * The vector width comes from AI_EMBEDDING_DIMENSIONS: a TEXT index cannot be
     * "changed" later, so the dimension is baked in at creation time.
     */
    private function dimensions(): int
    {
        // Same source as the Vector cast: config/ai.php reads AI_EMBEDDING_DIMENSIONS.
        return max(1, (int) config('ai.embedding.dimensions', 1536));
    }

    public function up(): void
    {
        Schema::create('document_chunks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('document_id')->constrained()->cascadeOnDelete();
            // One-based place of the chunk inside the document.
            $table->unsignedInteger('position');
            $table->unsignedSmallInteger('token_count');
            $table->text('content');
            $table->timestamps();

            // A document is rebuilt chunk by chunk: no hole, no duplicate.
            $table->unique(['document_id', 'position']);
            // Full-text search only boosts the semantic ranking, it never selects alone.
            $table->fullText('content');
        });

        $dimensions = $this->dimensions();

        // MariaDB >= 11.7: VECTOR columns are not supported by the schema builder.
        DB::statement("ALTER TABLE document_chunks ADD COLUMN embedding VECTOR({$dimensions}) NOT NULL");

        // A "flat" index: exact top-K on small corpora, the starting point of any ANN index.
        DB::statement('ALTER TABLE document_chunks ADD VECTOR INDEX idx_chunks_embedding (embedding)');
    }

    public function down(): void
    {
        Schema::dropIfExists('document_chunks');
    }
};
