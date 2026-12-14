<?php

namespace Tests\Feature\Activity;

use App\Enums\ActivityAction;
use App\Models\ActivityLog;
use App\Models\User;
use App\Services\EmailLink;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Tests\TestCase;

/**
 * Every account action leaves one line in the activity log.
 */
class RecordedActionsTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_login_refused_password_and_logout(): void
    {
        $user = User::factory()->create();

        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'wrong'])->assertUnauthorized();
        $this->assertRecorded([ActivityAction::LoginFailed], $user);

        $token = $this->postJson('/api/login', ['email' => $user->email, 'password' => 'password'])->json('token');
        $this->withBearer($token)->postJson('/api/logout')->assertNoContent();
        $this->assertRecorded([ActivityAction::LoginFailed, ActivityAction::LoggedIn, ActivityAction::LoggedOut], $user);
    }

    public function test_an_unknown_address_leaves_no_line(): void
    {
        $this->postJson('/api/login', ['email' => 'nobody@acme.test', 'password' => 'wrong'])->assertUnauthorized();

        $this->assertDatabaseEmpty('activity_logs');
    }

    public function test_registration_and_email_verification(): void
    {
        $this->postJson('/api/register', [
            'organization_name' => 'Acme',
            'name' => 'Alice Martin',
            'email' => 'alice@acme.test',
            'password' => 'motdepasse12',
            'password_confirmation' => 'motdepasse12',
        ])->assertCreated();
        $alice = User::query()->sole();

        $this->postJson('/api/email/verify', ['token' => $this->tokenFor($alice)])->assertNoContent();

        $this->assertRecorded([ActivityAction::AccountCreated, ActivityAction::EmailVerified], $alice, $alice);
    }

    public function test_name_email_and_password_changes(): void
    {
        $user = User::factory()->create(['name' => 'Bruno']);
        $this->asUser($user);

        $this->patchJson('/api/me', ['name' => 'Bruno Leroy'])->assertOk();
        // Nothing changes: no second line.
        $this->patchJson('/api/me', ['name' => 'Bruno Leroy'])->assertOk();
        $this->postJson('/api/email/verify', ['token' => $this->tokenFor($user, 'new@acme.test')])->assertNoContent();
        $this->putJson('/api/me/password', [
            'current_password' => 'password',
            'password' => 'nouveaupasse',
            'password_confirmation' => 'nouveaupasse',
        ])->assertNoContent();

        $this->assertRecorded(
            [ActivityAction::NameChanged, ActivityAction::EmailChanged, ActivityAction::PasswordChanged],
            $user,
            $user,
        );
    }

    public function test_password_reset(): void
    {
        $user = User::factory()->create();

        $this->postJson('/api/reset-password', [
            'email' => $user->email,
            'token' => Password::createToken($user),
            'password' => 'nouveaupasse',
            'password_confirmation' => 'nouveaupasse',
        ])->assertNoContent();

        $this->assertRecorded([ActivityAction::PasswordReset], $user, $user);
    }

    /**
     * @param  list<ActivityAction>  $actions  Oldest first.
     */
    private function assertRecorded(array $actions, User $author, ?User $subject = null): void
    {
        $logs = ActivityLog::query()->orderBy('id')->get();

        $this->assertSame($actions, $logs->pluck('action')->all());
        $this->assertSame([$author->id], $logs->pluck('user_id')->unique()->all());
        $this->assertSame([$author->organization_id], $logs->pluck('organization_id')->unique()->all());
        $this->assertSame([$subject?->id], $logs->pluck('subject_id')->unique()->all());
    }

    private function tokenFor(User $user, ?string $newAddress = null): string
    {
        return rawurldecode(Str::after((new EmailLink)->create($user, $newAddress), '#token='));
    }
}
