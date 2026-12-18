<?php

namespace Tests\Unit\Models;

use App\Enums\AiErrorKind;
use App\Models\AiCall;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class AiCallTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_a_call_stores_the_tokens_read_from_the_response(): void
    {
        $call = AiCall::factory()->create([
            'prompt_tokens' => 1200,
            'completion_tokens' => 300,
            'estimated_cost' => 0.00042,
        ]);

        $this->assertSame(1200, $call->prompt_tokens);
        $this->assertSame(300, $call->completion_tokens);
        $this->assertSame(0.00042, $call->estimated_cost);
    }

    public function test_a_failed_call_has_no_token_and_no_cost(): void
    {
        $call = AiCall::factory()->failed(AiErrorKind::QuotaExceeded)->create();

        $this->assertFalse($call->succeeded);
        $this->assertSame(AiErrorKind::QuotaExceeded, $call->error_kind);
        $this->assertSame(0, $call->prompt_tokens);
        $this->assertSame(0.0, $call->estimated_cost);
    }

    public function test_calls_stay_attached_to_their_organization(): void
    {
        $alice = User::factory()->orgAdmin()->create();
        AiCall::factory()->for($alice->organization()->firstOrFail())->count(2)->create();
        AiCall::factory()->count(3)->create();

        $organizationCalls = AiCall::query()
            ->where('organization_id', $alice->organization_id)
            ->count();

        $this->assertSame(2, $organizationCalls);
        $this->assertSame(5, AiCall::query()->count());
    }

    public function test_the_total_cost_sums_the_calls_of_every_organization(): void
    {
        AiCall::factory()->create(['estimated_cost' => 0.01]);
        AiCall::factory()->failed()->create(['estimated_cost' => 0.99]);

        $this->assertEqualsWithDelta(1.0, AiCall::totalCost(), 0.000001);
    }
}
