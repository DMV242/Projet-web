<?php

namespace Tests\Unit\Actions\Members;

use App\Actions\Members\DeleteAccount;
use App\Events\AccountDeleting;
use App\Models\Invitation;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Tests\TestCase;

class DeleteAccountTest extends TestCase
{
    use LazilyRefreshDatabase;

    private User $admin;

    private User $account;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->orgAdmin()->create();
        $this->account = User::factory()->withTwoFactor(recoveryCodes: ['AAAA-BBBB'])->create([
            'name' => 'Bruno Leroy', 'email' => 'bruno@acme.test', 'organization_id' => $this->admin->organization_id,
        ]);
        $this->account->createToken('pc');
    }

    public function test_erases_every_personal_value_and_access(): void
    {
        Password::createToken($this->account);

        app(DeleteAccount::class)->handle($this->admin, $this->account);

        $deleted = User::withTrashed()->findOrFail($this->account->id);
        $this->assertTrue($deleted->trashed());
        $this->assertFalse($deleted->is_active);
        $this->assertSame('Utilisateur supprimé', $deleted->name);
        $this->assertStringNotContainsString('bruno', $deleted->email);
        $this->assertFalse(Hash::check('password', $deleted->password));
        $this->assertNull($deleted->two_factor_secret);
        $this->assertNull($deleted->two_factor_recovery_codes);
        $this->assertNull($deleted->two_factor_confirmed_at);
        $this->assertDatabaseMissing('user_permissions', ['user_id' => $deleted->id]);
        $this->assertDatabaseEmpty('personal_access_tokens');
        $this->assertDatabaseEmpty('password_reset_tokens');
    }

    public function test_the_pending_invitations_of_the_account_are_cancelled(): void
    {
        $organization = $this->admin->organization()->firstOrFail();
        Invitation::factory()->for($organization)->for($this->account, 'inviter')->create();
        $accepted = Invitation::factory()->for($organization)->for($this->account, 'inviter')->accepted()->create();
        $other = Invitation::factory()->for($organization)->for($this->admin, 'inviter')->create();

        app(DeleteAccount::class)->handle($this->admin, $this->account);

        $this->assertEqualsCanonicalizing([$accepted->id, $other->id], Invitation::query()->pluck('id')->all());
    }

    public function test_other_modules_still_read_the_account_when_they_erase_their_data(): void
    {
        $seen = [];
        Event::listen(function (AccountDeleting $event) use (&$seen): void {
            $seen[] = $event->user->email;
        });

        app(DeleteAccount::class)->handle($this->admin, $this->account);

        $this->assertSame(['bruno@acme.test'], $seen);
    }

    public function test_a_failing_step_deletes_nothing(): void
    {
        Event::listen(AccountDeleting::class, fn () => throw new RuntimeException('Documents are unreachable.'));

        try {
            app(DeleteAccount::class)->handle($this->admin, $this->account);
            $this->fail('The failure should reach the caller.');
        } catch (RuntimeException) {
            $this->assertDatabaseHas('users', ['email' => 'bruno@acme.test', 'deleted_at' => null]);
            $this->assertDatabaseCount('personal_access_tokens', 1);
            $this->assertDatabaseEmpty('activity_logs');
        }
    }

    /**
     * Two admins who delete each other at the same time: the second one is refused.
     */
    public function test_the_last_active_admin_is_kept(): void
    {
        $other = User::factory()->orgAdmin()->disabled()->create(['organization_id' => $this->admin->organization_id]);

        try {
            app(DeleteAccount::class)->handle($other, $this->admin);
            $this->fail('The last admin should be kept.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('account', $exception->errors());
        }

        $this->assertNotSoftDeleted($this->admin);
    }
}
