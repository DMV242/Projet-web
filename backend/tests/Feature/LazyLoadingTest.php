<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use LogicException;
use Tests\TestCase;

class LazyLoadingTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_lazy_loaded_relation_fails_and_names_the_fix(): void
    {
        // Laravel only reports lazy loading when a query returns several models.
        User::factory()->count(2)->create();

        $this->expectException(LogicException::class);
        $this->expectExceptionMessage("User::with('notifications')->get()");

        User::all()->each(fn (User $user) => $user->notifications);
    }
}
