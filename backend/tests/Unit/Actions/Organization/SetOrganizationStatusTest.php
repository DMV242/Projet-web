<?php

namespace Tests\Unit\Actions\Organization;

use App\Actions\Organization\SetOrganizationStatus;
use App\Enums\ActivityAction;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class SetOrganizationStatusTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_the_line_goes_to_the_log_of_the_organization(): void
    {
        $platformAdmin = User::factory()->platformAdmin()->create();
        $organization = User::factory()->orgAdmin()->create()->organization()->firstOrFail();

        app(SetOrganizationStatus::class)->handle($platformAdmin, $organization, active: false);

        $this->assertFalse($organization->refresh()->is_active);
        $log = ActivityLog::query()->sole();
        $this->assertSame(ActivityAction::OrganizationDisabled, $log->action);
        $this->assertSame($organization->id, $log->organization_id);
        $this->assertTrue($platformAdmin->is($log->user));
    }

    public function test_the_same_status_writes_nothing(): void
    {
        $organization = User::factory()->orgAdmin()->create()->organization()->firstOrFail();

        app(SetOrganizationStatus::class)->handle(User::factory()->platformAdmin()->create(), $organization, active: true);

        $this->assertDatabaseEmpty('activity_logs');
    }

    public function test_a_disabled_admin_is_not_enough_to_enable_it(): void
    {
        $organization = User::factory()->orgAdmin()->disabled()->create()->organization()->firstOrFail();
        $organization->is_active = false;
        $organization->save();

        try {
            app(SetOrganizationStatus::class)->handle(User::factory()->platformAdmin()->create(), $organization, active: true);
            $this->fail('An organization without an active admin should stay disabled.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('organization', $exception->errors());
        }

        $this->assertFalse($organization->refresh()->is_active);
        $this->assertDatabaseEmpty('activity_logs');
    }
}
