<?php

namespace Tests\Feature\Auth;

use App\Models\Organization;
use App\Models\User;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Tests\TestCase;

class TokenAccessTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_returns_401_in_json_without_token(): void
    {
        $this->get('/api/me')->assertUnauthorized()->assertJsonStructure(['message']);
    }

    public function test_token_older_than_seven_days_returns_401(): void
    {
        $token = User::factory()->create()->createToken('pc')->plainTextToken;

        $this->travel(6)->days();
        $this->withBearer($token)->getJson('/api/me')->assertOk();

        $this->travel(2)->days();
        $this->withBearer($token)->getJson('/api/me')->assertUnauthorized();
    }

    public function test_expired_tokens_are_erased_every_day(): void
    {
        $user = User::factory()->create();
        $user->createToken('old');
        $this->travel(9)->days();
        $user->createToken('recent');

        $commands = array_column(app(Schedule::class)->events(), 'expression', 'command');
        $this->assertCount(1, array_filter(
            $commands,
            fn (string $expression, string $command) => $expression === '0 0 * * *' && str_contains($command, 'sanctum:prune-expired'),
            ARRAY_FILTER_USE_BOTH,
        ));

        Artisan::call('sanctum:prune-expired');

        $this->assertSame(['recent'], $user->tokens()->pluck('name')->all());
    }

    public function test_logout_revokes_only_the_token_in_use(): void
    {
        $user = User::factory()->create();
        $pc = $user->createToken('pc')->plainTextToken;
        $phone = $user->createToken('phone')->plainTextToken;

        $this->withBearer($pc)->postJson('/api/logout')->assertNoContent();

        $this->withBearer($pc)->getJson('/api/me')->assertUnauthorized();
        $this->withBearer($phone)->getJson('/api/me')->assertOk();
    }

    public function test_disabling_the_account_cuts_an_existing_token(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('pc')->plainTextToken;

        $user->forceFill(['is_active' => false])->save();

        $this->withBearer($token)->getJson('/api/me')->assertForbidden()->assertJsonPath('code', 'account_disabled');
    }

    public function test_disabling_the_organization_cuts_the_tokens_of_its_members(): void
    {
        $organization = Organization::factory()->create();
        $token = User::factory()->for($organization)->create()->createToken('pc')->plainTextToken;

        $organization->forceFill(['is_active' => false])->save();

        $this->withBearer($token)->getJson('/api/me')->assertForbidden()->assertJsonPath('code', 'account_disabled');
    }
}
