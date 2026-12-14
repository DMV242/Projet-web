<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use App\Notifications\VerifyEmailNotification;
use App\Services\EmailLink;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Tests\TestCase;

class EmailVerificationTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_the_link_verifies_the_account_which_can_then_log_in(): void
    {
        $user = User::factory()->unverified()->create();

        $this->postJson('/api/email/verify', ['token' => $this->tokenFor($user)])->assertNoContent();

        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'password'])->assertOk();
    }

    public function test_the_link_works_only_once(): void
    {
        $token = $this->tokenFor(User::factory()->unverified()->create());
        $this->postJson('/api/email/verify', ['token' => $token])->assertNoContent();

        $this->postJson('/api/email/verify', ['token' => $token])->assertUnprocessable()->assertJsonValidationErrors('token');
    }

    public function test_a_modified_or_old_link_returns_422(): void
    {
        $user = User::factory()->unverified()->create();
        $token = $this->tokenFor($user);

        $this->postJson('/api/email/verify', ['token' => strrev($token)])->assertUnprocessable();

        $this->travel(61)->minutes();
        $this->postJson('/api/email/verify', ['token' => $token])->assertUnprocessable();
        $this->assertNull($user->refresh()->email_verified_at);
    }

    public function test_resend_answers_the_same_for_every_address_and_mails_only_the_waiting_one(): void
    {
        Notification::fake();
        $waitingUser = User::factory()->unverified()->create(['email' => 'waiting@acme.test']);
        User::factory()->create(['email' => 'verified@acme.test']);

        $waiting = $this->postJson('/api/email/resend', ['email' => 'waiting@acme.test'])->assertAccepted();
        $verified = $this->postJson('/api/email/resend', ['email' => 'verified@acme.test'])->assertAccepted();
        $unknown = $this->postJson('/api/email/resend', ['email' => 'unknown@acme.test'])->assertAccepted();

        $this->assertSame($waiting->getContent(), $verified->getContent());
        $this->assertSame($waiting->getContent(), $unknown->getContent());
        Notification::assertSentTo($waitingUser, VerifyEmailNotification::class);
        Notification::assertCount(1);
    }

    public function test_too_many_resends_return_429(): void
    {
        for ($attempt = 0; $attempt < 3; $attempt++) {
            $this->postJson('/api/email/resend', ['email' => 'alice@acme.test'])->assertAccepted();
        }

        $this->postJson('/api/email/resend', ['email' => 'alice@acme.test'])->assertTooManyRequests();
    }

    private function tokenFor(User $user): string
    {
        return rawurldecode(Str::after((new EmailLink)->create($user), '#token='));
    }
}
