<?php

namespace Database\Factories;

use App\Models\DocumentChunk;
use App\Models\Message;
use App\Models\MessageSource;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<MessageSource>
 */
class MessageSourceFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'message_id' => Message::factory()->answer(),
            'chunk_id' => DocumentChunk::factory(),
            'similarity' => fake()->randomFloat(4, 0.5, 1),
        ];
    }
}
