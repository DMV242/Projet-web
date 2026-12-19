<?php

namespace Database\Factories;

use App\Enums\CreditPackKind;
use App\Models\CreditPack;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CreditPack>
 */
class CreditPackFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $credits = fake()->randomElement([50, 100, 500, 1000]);

        return [
            'name' => $credits.' crédits',
            'credits' => $credits,
            'price' => round($credits * 0.05, 2),
            'kind' => CreditPackKind::Pack,
            'is_active' => true,
        ];
    }

    public function subscription(): static
    {
        return $this->state([
            'name' => 'Abonnement mensuel',
            'credits' => 500,
            'price' => 19.99,
            'kind' => CreditPackKind::Subscription,
        ]);
    }

    public function disabled(): static
    {
        return $this->state(['is_active' => false]);
    }
}
