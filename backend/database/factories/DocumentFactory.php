<?php

namespace Database\Factories;

use App\Enums\DocumentFormat;
use App\Models\Document;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Document>
 */
class DocumentFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $format = fake()->randomElement(DocumentFormat::cases());

        return [
            'organization_id' => Organization::factory(),
            'user_id' => User::factory(),
            'title' => Str::title(fake()->sentence(3)).'.'.$format->extension(),
            'description' => fake()->sentence(),
            'disk_path' => 'documents/'.Str::uuid()->toString().'.'.$format->extension(),
            'mime_type' => $this->mimeType($format),
            'format' => $format,
            'size' => fake()->numberBetween(1024, 5_000_000),
            'checksum' => hash('sha256', fake()->text()),
            'text_extracted_at' => now(),
        ];
    }

    /**
     * The text extraction did not run (yet or at all).
     */
    public function notIndexed(): static
    {
        return $this->state(['text_extracted_at' => null]);
    }

    /**
     * A document still in the trash, waiting for its 30 days.
     */
    public function trashed(?User $deletedBy = null): static
    {
        return $this->state([
            'deleted_at' => now(),
            // The owner by default: user_id is already expanded when this runs.
            'deleted_by' => fn (array $attributes) => $deletedBy === null
                ? $attributes['user_id']
                : $deletedBy->id,
        ]);
    }

    private function mimeType(DocumentFormat $format): string
    {
        return match ($format) {
            DocumentFormat::Txt => 'text/plain',
            DocumentFormat::Pdf => 'application/pdf',
            DocumentFormat::Docx => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        };
    }
}
