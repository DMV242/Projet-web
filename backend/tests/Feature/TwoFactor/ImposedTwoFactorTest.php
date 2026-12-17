<?php

namespace Tests\Feature\TwoFactor;

use App\Enums\ActivityAction;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use PragmaRX\Google2FA\Google2FA;
use Tests\TestCase;

class ImposedTwoFactorTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_an_admin_imposes_it_then_stops(): void
    {
        $alice = User::factory()->orgAdmin()->withTwoFactor()->create();
        $this->asUser($alice);

        $this->patchJson('/api/organization', ['require_two_factor' => true])->assertOk()->assertJsonPath('require_two_factor', true);
        // Nothing changes: no second line in the log.
        $this->patchJson('/api/organization', ['require_two_factor' => true])->assertOk();
        $this->asUser($alice)->getJson('/api/me')->assertJsonPath('organization.require_two_factor', true);
        $this->patchJson('/api/organization', ['require_two_factor' => false])->assertOk()->assertJsonPath('require_two_factor', false);

        $this->assertSame(
            [ActivityAction::TwoFactorImposed, ActivityAction::TwoFactorNoLongerImposed],
            ActivityLog::query()->orderBy('id')->get()->pluck('action')->all(),
        );
    }

    public function test_only_an_admin_of_the_organization_can_impose_it(): void
    {
        $payload = ['require_two_factor' => true];

        $this->patchJson('/api/organization', $payload)->assertUnauthorized();
        $this->asUser(User::factory()->create())->patchJson('/api/organization', $payload)->assertForbidden();
        $this->asUser(User::factory()->platformAdmin()->create())->patchJson('/api/organization', $payload)->assertForbidden();
        $this->asUser(User::factory()->orgAdmin()->create())->patchJson('/api/organization', ['require_two_factor' => 'peut-être'])
            ->assertUnprocessable()->assertJsonValidationErrors('require_two_factor');

        $this->assertFalse(Organization::query()->where('require_two_factor', true)->exists());
    }

    public function test_it_applies_to_tokens_already_given_and_to_the_admin_but_not_to_another_organization(): void
    {
        $alice = User::factory()->orgAdmin()->create();
        $bruno = User::factory()->create(['organization_id' => $alice->organization_id]);
        $chloe = User::factory()->create();
        $tokenOfBruno = $bruno->createToken('phone')->plainTextToken;

        $this->asUser($alice)->patchJson('/api/organization', ['require_two_factor' => true])->assertOk();

        $this->withBearer($tokenOfBruno)->patchJson('/api/me', ['name' => 'Bruno'])
            ->assertForbidden()->assertJsonPath('code', 'two_factor_setup_required');
        $this->asUser($alice)->getJson('/api/activity-logs')
            ->assertForbidden()->assertJsonPath('code', 'two_factor_setup_required');
        $this->asUser($chloe)->patchJson('/api/me', ['name' => 'Chloé'])->assertOk();
    }

    /**
     * @return array<string, array{string, string}>
     */
    public static function closedRoutes(): array
    {
        return [
            'name' => ['PATCH', '/api/me'],
            'email' => ['POST', '/api/me/email'],
            'password' => ['PUT', '/api/me/password'],
            'activity log' => ['GET', '/api/activity-logs'],
            'organization' => ['PATCH', '/api/organization'],
            'members' => ['GET', '/api/members'],
            'invitations' => ['GET', '/api/invitations'],
        ];
    }

    #[DataProvider('closedRoutes')]
    public function test_nothing_else_opens_before_the_setup(string $method, string $route): void
    {
        $this->asUser($this->memberWithoutTwoFactor())->json($method, $route)
            ->assertForbidden()->assertJsonPath('code', 'two_factor_setup_required');
    }

    public function test_a_member_can_log_in_set_it_up_and_get_the_access_back(): void
    {
        $bruno = $this->memberWithoutTwoFactor();
        $token = $this->postJson('/api/login', ['email' => $bruno->email, 'password' => 'password'])->assertOk()->json('token');
        $this->withBearer($token)->getJson('/api/me')->assertOk()->assertJsonPath('two_factor_enabled_at', null);

        $secret = $this->postJson('/api/two-factor', ['current_password' => 'password'])->assertOk()->json('secret');
        $this->postJson('/api/two-factor/confirm', ['code' => app(Google2FA::class)->getCurrentOtp($secret)])->assertOk();

        $this->withBearer($token)->patchJson('/api/me', ['name' => 'Bruno Leroy'])->assertOk();
    }

    public function test_a_member_without_second_factor_can_still_log_out(): void
    {
        $this->asUser($this->memberWithoutTwoFactor())->postJson('/api/logout')->assertNoContent();
    }

    public function test_it_cannot_be_turned_off_while_imposed(): void
    {
        $bruno = User::factory()->for(Organization::factory(['require_two_factor' => true]))->withTwoFactor()->create();

        $this->asUser($bruno)->postJson('/api/two-factor/disable', ['current_password' => 'password'])
            ->assertForbidden()->assertJsonPath('code', 'two_factor_imposed');

        $this->assertTrue($bruno->refresh()->hasTwoFactor());
    }

    private function memberWithoutTwoFactor(): User
    {
        return User::factory()->for(Organization::factory(['require_two_factor' => true]))->create();
    }
}
