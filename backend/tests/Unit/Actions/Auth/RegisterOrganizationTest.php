<?php

namespace Tests\Unit\Actions\Auth;

use App\Actions\Auth\RegisterOrganization;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class RegisterOrganizationTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_an_address_taken_since_the_validation_creates_nothing(): void
    {
        $alice = User::factory()->create(['email' => 'alice@acme.test']);

        try {
            app(RegisterOrganization::class)->handle('Acme', 'Alice', 'alice@acme.test', 'motdepasse12');
            $this->fail('The address should be refused.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('email', $exception->errors());
        }

        $this->assertDatabaseCount('organizations', 1);
        $this->assertDatabaseCount('users', 1);
        $this->assertTrue($alice->organization()->exists());
    }
}
