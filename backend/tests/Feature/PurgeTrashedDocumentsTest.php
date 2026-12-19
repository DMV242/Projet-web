<?php

namespace Tests\Feature;

use App\Models\Document;
use App\Models\DocumentChunk;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PurgeTrashedDocumentsTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_the_command_deletes_only_the_expired_documents(): void
    {
        Storage::fake('local');
        $expired = Document::factory()->trashed()->create(['deleted_at' => now()->subDays(31)]);
        $recent = Document::factory()->trashed()->create(['deleted_at' => now()->subDays(10)]);
        $alive = Document::factory()->create();
        Storage::disk('local')->put($expired->disk_path, 'bytes');

        Artisan::call('documents:purge');

        $this->assertDatabaseMissing('documents', ['id' => $expired->id]);
        $this->assertSoftDeleted($recent);
        $this->assertNotSoftDeleted($alive);
        Storage::disk('local')->assertMissing($expired->disk_path);
    }

    public function test_the_command_deletes_the_chunks_of_the_purged_documents(): void
    {
        Storage::fake('local');
        $expired = Document::factory()->trashed()->create(['deleted_at' => now()->subDays(31)]);
        DocumentChunk::factory()->for($expired)->create();

        Artisan::call('documents:purge');

        $this->assertDatabaseCount('document_chunks', 0);
    }

    public function test_the_command_leaves_recent_trash_and_live_documents_alone(): void
    {
        Document::factory()->count(2)->create();
        Document::factory()->trashed()->create(['deleted_at' => now()->subDay()]);

        Artisan::call('documents:purge');

        $this->assertSame(3, Document::withTrashed()->count());
    }
}
