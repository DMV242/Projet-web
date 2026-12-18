<?php

namespace Database\Factories;

use App\Models\Document;
use App\Models\DocumentChunk;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\Sequence;
use Illuminate\Support\Facades\Config;

/**
 * @extends Factory<DocumentChunk>
 */
class DocumentChunkFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $dimensions = (int) Config::get('ai.embedding.dimensions', 1536);

        return [
            'document_id' => Document::factory(),
            'position' => 1,
            'token_count' => fake()->numberBetween(50, 500),
            'content' => fake()->paragraphs(3, true),
            // A plausible direction: the exact values matter to no test.
            'embedding' => $this->vector($dimensions),
        ];
    }

    /**
     * Chunks of one document, numbered from 1 without a hole.
     */
    public function sequencePositions(): static
    {
        return $this->state(new Sequence(
            fn (Sequence $sequence): array => ['position' => $sequence->index + 1],
        ));
    }

    /**
     * @return list<float>
     */
    private function vector(int $dimensions): array
    {
        return array_map(fn (): float => round(lcg_value() * 2 - 1, 6), range(1, $dimensions));
    }
}
