<?php

namespace Database\Factories;

use App\Enums\AiCallKind;
use App\Enums\AiCallPurpose;
use App\Enums\AiErrorKind;
use App\Models\AiCall;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AiCall>
 */
class AiCallFactory extends Factory
{
    /**
     * The organization is derived from the user, as for conversations.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'organization_id' => fn (array $attributes) => User::query()
                ->whereKey($attributes['user_id'])
                ->value('organization_id'),
            'purpose' => AiCallPurpose::ChatAnswer,
            'kind' => AiCallKind::Generation,
            'provider' => 'openrouter',
            'model' => 'gpt-4o-mini',
            'prompt_tokens' => fake()->numberBetween(100, 4000),
            'completion_tokens' => fake()->numberBetween(20, 800),
            'estimated_cost' => fake()->randomFloat(6, 0.0001, 0.05),
            'succeeded' => true,
            'error_kind' => null,
        ];
    }

    public function embedding(): static
    {
        return $this->state([
            'purpose' => AiCallPurpose::EmbedQuestion,
            'kind' => AiCallKind::Embedding,
            'model' => 'text-embedding-3-small',
            'completion_tokens' => 0,
        ]);
    }

    public function failed(AiErrorKind $kind = AiErrorKind::Timeout): static
    {
        return $this->state([
            'succeeded' => false,
            'error_kind' => $kind,
            'prompt_tokens' => 0,
            'completion_tokens' => 0,
            'estimated_cost' => 0,
        ]);
    }
}
