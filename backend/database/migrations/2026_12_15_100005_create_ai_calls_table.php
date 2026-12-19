<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ai_calls', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->restrictOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            // The feature that made the call: "chat.answer", "chat.embed_question", "document.embed_chunks"...
            $table->string('purpose', 100);
            // generation or embedding: two separate cost grids.
            $table->enum('kind', ['generation', 'embedding']);
            $table->string('provider', 50);
            $table->string('model', 100);
            // Tokens read from the API response, not estimated.
            $table->unsignedInteger('prompt_tokens')->default(0);
            $table->unsignedInteger('completion_tokens')->default(0);
            // Estimated cost, in euros, from the configurable price grid.
            $table->decimal('estimated_cost', 10, 6)->default(0);
            $table->boolean('succeeded')->default(true);
            $table->text('error_kind')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['organization_id', 'created_at']);
            $table->index(['model', 'created_at']);
        });

        // A failed call keeps its row, with no token: the cost columns stay honest.
        DB::statement('ALTER TABLE ai_calls ADD CONSTRAINT chk_calls_tokens CHECK (prompt_tokens >= 0 AND completion_tokens >= 0)');
    }

    public function down(): void
    {
        Schema::dropIfExists('ai_calls');
    }
};
