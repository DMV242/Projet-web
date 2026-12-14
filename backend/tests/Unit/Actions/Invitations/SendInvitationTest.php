<?php

namespace Tests\Unit\Actions\Invitations;

use App\Actions\Invitations\SendInvitation;
use App\Enums\Role;
use App\Models\Invitation;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Notification;
use RuntimeException;
use Tests\TestCase;

class SendInvitationTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_a_failed_email_keeps_the_previous_invitation(): void
    {
        $admin = User::factory()->orgAdmin()->create();
        $previous = Invitation::factory()->for($admin->organization()->firstOrFail())->create(['email' => 'david@acme.test']);
        Notification::shouldReceive('send')->andThrow(new RuntimeException('The mail server is down.'));

        try {
            app(SendInvitation::class)->handle($admin, 'david@acme.test', Role::Member);
            $this->fail('The failure should reach the caller.');
        } catch (RuntimeException) {
            $this->assertTrue($previous->is(Invitation::query()->sole()));
            $this->assertDatabaseEmpty('activity_logs');
        }
    }
}
