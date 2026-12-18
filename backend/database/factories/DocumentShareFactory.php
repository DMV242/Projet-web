<?php

namespace Database\Factories;

use App\Models\Document;
use App\Models\DocumentShare;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<DocumentShare>
 */
class DocumentShareFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $document = Document::factory()->create();

        return [
            'document_id' => $document->id,
            'user_id' => User::factory()->state(['organization_id' => $document->organization_id]),
            'permission' => 'read',
            'granted_by' => $document->user_id,
        ];
    }
}
