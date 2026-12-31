<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('conversation_id')->constrained()->cascadeOnDelete();
            // The question comes from the user, the answer from the assistant.
            $table->enum('role', ['user', 'assistant']);
            $table->text('content');
            $table->timestamp('created_at')->useCurrent();

            $table->index(['conversation_id', 'created_at']);
        });

        // A message is never edited and never answers twice: it is a log, not a chat state.
        Schema::create('message_sources', function (Blueprint $table) {
            $table->id();
            $table->foreignId('message_id')->constrained()->cascadeOnDelete();
            $table->foreignId('chunk_id')->constrained('document_chunks')->cascadeOnDelete();
            // 0..1: cosine similarity, as returned by the vector search.
            $table->decimal('similarity', 5, 4);
            $table->timestamp('created_at')->useCurrent();

            // The answer and the passages that built it, in ranking order.
            $table->unique(['message_id', 'chunk_id']);
        });

        DB::statement('ALTER TABLE message_sources ADD CONSTRAINT chk_sources_similarity CHECK (similarity >= 0 AND similarity <= 1)');
    }

    public function down(): void
    {
        Schema::dropIfExists('message_sources');
        Schema::dropIfExists('messages');
    }
};
