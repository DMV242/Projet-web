<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->restrictOnDelete();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('disk_path');
            $table->string('mime_type', 100);
            // TXT, PDF or DOCX: drives the text extractor.
            $table->string('format', 10);
            $table->unsignedBigInteger('size');
            // sha256: identifies a re-upload and checks the file never changes on disk.
            $table->char('checksum', 64);
            // Extraction may fail or be delayed: it is not a column state, see Document::$attributes.
            $table->timestamp('text_extracted_at')->nullable();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->softDeletes();
            $table->timestamps();

            $table->index(['organization_id', 'user_id']);
            $table->index(['organization_id', 'deleted_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('documents');
    }
};
