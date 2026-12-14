<?php

namespace Tests\Unit\Services;

use App\Enums\ErrorCode;
use App\Exceptions\ApiException;
use App\Models\Organization;
use App\Models\User;
use App\Services\AccountAccess;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use PHPUnit\Framework\Attributes\DoesNotPerformAssertions;
use Tests\TestCase;

class AccountAccessTest extends TestCase
{
    use LazilyRefreshDatabase;

    #[DoesNotPerformAssertions]
    public function test_lets_active_accounts_in_with_or_without_organization(): void
    {
        $access = new AccountAccess;

        $access->ensureActive(User::factory()->create());
        $access->ensureActive(User::factory()->platformAdmin()->create());
    }

    public function test_refuses_a_disabled_account(): void
    {
        $this->assertRefused(User::factory()->disabled()->create());
    }

    public function test_refuses_an_account_of_a_disabled_organization(): void
    {
        $this->assertRefused(User::factory()->for(Organization::factory()->disabled())->create());
    }

    private function assertRefused(User $user): void
    {
        try {
            (new AccountAccess)->ensureActive($user);
            $this->fail('The account should be refused.');
        } catch (ApiException $exception) {
            $this->assertSame(ErrorCode::AccountDisabled, $exception->errorCode);
        }
    }
}
