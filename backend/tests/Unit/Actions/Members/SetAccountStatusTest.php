<?php

namespace Tests\Unit\Actions\Members;

use App\Actions\Members\SetAccountStatus;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class SetAccountStatusTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_the_same_status_leaves_no_line_in_the_log(): void
    {
        $admin = User::factory()->orgAdmin()->create();
        $member = User::factory()->create(['organization_id' => $admin->organization_id]);

        app(SetAccountStatus::class)->handle($admin, $member, active: true);

        $this->assertDatabaseEmpty('activity_logs');
    }

    /**
     * Two admins who disable each other at the same time: the second one is refused.
     */
    public function test_the_last_active_admin_stays_active(): void
    {
        $admin = User::factory()->orgAdmin()->create();
        $other = User::factory()->orgAdmin()->disabled()->create(['organization_id' => $admin->organization_id]);

        try {
            app(SetAccountStatus::class)->handle($other, $admin, active: false);
            $this->fail('The last admin should stay active.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('account', $exception->errors());
        }

        $this->assertTrue($admin->refresh()->is_active);
    }
}
