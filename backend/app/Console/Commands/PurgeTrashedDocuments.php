<?php

namespace App\Console\Commands;

use App\Models\Document;
use App\Services\DocumentStorage;
use Illuminate\Console\Command;

/**
 * Deletes for good the documents that spent their 30 days in the trash:
 * the file, its chunks and their vectors. Soft deletes stay reversible
 * until this command runs.
 */
class PurgeTrashedDocuments extends Command
{
    /**
     * @var string
     */
    protected $signature = 'documents:purge';

    /**
     * @var string
     */
    protected $description = 'Delete for good the documents expired in the trash';

    public function handle(DocumentStorage $storage): int
    {
        $expired = Document::expiredInTrash()->get();

        if ($expired->isEmpty()) {
            $this->info('Nothing to purge.');

            return self::SUCCESS;
        }

        // The files first: a row without its file is easier to clean up
        // than a file without its row.
        $storage->deleteFiles($expired);
        $expired->toQuery()->forceDelete();

        $this->info($expired->count().' document(s) deleted for good.');

        return self::SUCCESS;
    }
}
