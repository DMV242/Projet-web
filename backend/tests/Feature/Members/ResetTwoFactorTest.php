<?php

namespace Tests\Feature\Members;

use App\Enums\ActivityAction;
use App\Enums\Permission;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class ResetTwoFactorTest extends TestCase
{
    use LazilyRefreshDatabase;

    private User $alice;

    private User $bruno;

    protected function setUp(): void
    {
        parent::setUp();

        $this->alice = User::factory()->orgAdmin()->withTwoFactor()->create();
        $this->bruno = User::factory()->withTwoFactor()->create(['organization_id' => $this->alice->organization_id]);
    }

    public function test_the_member_logs_in_without_a_code_and_can_set_it_up_again(): void
    {
        $this->asUser($this->alice)->deleteJson("/api/members/{$this->bruno->id}/two-factor")->assertNoContent();

        $token = $this->postJson('/api/login', ['email' => $this->bruno->email, 'password' => 'password'])
            ->assertOk()->json('token');
        $this->withBearer($token)->postJson('/api/two-factor', ['current_password' => 'password'])->assertOk()->assertJsonStructure(['secret', 'uri']);

        $log = ActivityLog::query()->orderBy('id')->firstOrFail();
        $this->assertSame(ActivityAction::TwoFactorReset, $log->action);
        $this->assertSame($this->alice->id, $log->user_id);
        $this->assertSame($this->bruno->id, $log->subject_id);
    }

    public function test_only_an_admin_can_do_it(): void
    {
        $zoe = User::factory()->create(['organization_id' => $this->alice->organization_id]);
        $zoe->syncPermissions(Permission::cases());

        $this->deleteJson("/api/members/{$this->bruno->id}/two-factor")->assertUnauthorized();
        $this->asUser($zoe)->deleteJson("/api/members/{$this->bruno->id}/two-factor")->assertForbidden();

        $this->assertTrue($this->bruno->refresh()->hasTwoFactor());
    }

    public function test_an_admin_does_not_skip_the_password_for_their_own_second_factor(): void
    {
        $this->asUser($this->alice)->deleteJson("/api/members/{$this->alice->id}/two-factor")
            ->assertUnprocessable()->assertJsonValidationErrors('account');

        $this->assertTrue($this->alice->refresh()->hasTwoFactor());
    }

    public function test_a_member_without_a_second_factor_leaves_no_line(): void
    {
        $zoe = User::factory()->create(['organization_id' => $this->alice->organization_id]);

        $this->asUser($this->alice)->deleteJson("/api/members/{$zoe->id}/two-factor")->assertNoContent();

        $this->assertDatabaseEmpty('activity_logs');
    }
}
