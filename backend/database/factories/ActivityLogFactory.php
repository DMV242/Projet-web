<?php

namespace Database\Factories;

use App\Enums\ActivityAction;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ActivityLog>
 */
class ActivityLogFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'organization_id' => fn (array $attributes) => User::query()->whereKey($attributes['user_id'])->value('organization_id'),
            'action' => ActivityAction::LoggedIn,
            'ip_address' => fake()->ipv4(),
        ];
    }
}
