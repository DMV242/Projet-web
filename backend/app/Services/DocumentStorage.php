<?php

namespace App\Services;

use App\Models\Document;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;

/**
 * The only place that touches the files on disk. Every caller goes through
 * it, so the disk name and the deletion of orphaned files stay in one file.
 */
class DocumentStorage
{
    private FilesystemAdapter $disk;

    public function __construct()
    {
        $this->disk = Storage::disk('local');
    }

    /**
     * Where the bytes of a document live, away from the public disk.
     */
    public function path(Document $document): string
    {
        return $this->disk->path($document->disk_path);
    }

    /**
     * Delete several files in one call: the purge empties the trash in
     * bulk, with no query inside the loop.
     *
     * @param  Collection<int, Document>  $documents
     */
    public function deleteFiles(Collection $documents): void
    {
        $paths = $documents->pluck('disk_path')->all();

        if ($paths !== []) {
            $this->disk->delete($paths);
        }
    }
}
