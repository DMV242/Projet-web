<?php

namespace Tests\Unit\Services;

use App\Models\Document;
use App\Services\DocumentStorage;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DocumentStorageTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_the_files_are_deleted_with_their_documents(): void
    {
        Storage::fake('local');
        $documents = Document::factory()->count(2)->create();
        $documents->each(fn (Document $document) => Storage::disk('local')->put($document->disk_path, 'bytes'));

        (new DocumentStorage)->deleteFiles($documents);

        $documents->each(fn (Document $document) => Storage::disk('local')->assertMissing($document->disk_path));
    }

    public function test_a_missing_file_is_not_an_error(): void
    {
        $this->expectNotToPerformAssertions();

        Storage::fake('local');
        $documents = Document::factory()->count(1)->create();

        // The row still goes away: an orphaned file must not block the purge.
        (new DocumentStorage)->deleteFiles($documents);
    }
}
