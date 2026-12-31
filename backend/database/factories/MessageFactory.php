<?php

namespace Database\Factories;

use App\Enums\MessageRole;
use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Message>
 */
class MessageFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'conversation_id' => Conversation::factory(),
            'role' => MessageRole::User,
            'content' => fake()->sentence(8).' ?',
        ];
    }

    public function question(): static
    {
        return $this->state(['role' => MessageRole::User]);
    }

    public function answer(): static
    {
        return $this->state(['role' => MessageRole::Assistant]);
    }
}
