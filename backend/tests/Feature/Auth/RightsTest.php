<?php

namespace Tests\Feature\Auth;

use App\Enums\Permission;
use App\Http\Middleware\EnsureAccountIsActive;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Route;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class RightsTest extends TestCase
{
    use LazilyRefreshDatabase;

    /**
     * Who passes each gate: member with default rights, organization admin, platform admin.
     *
     * @return array<string, array{string, int, int, int}>
     */
    public static function gates(): array
    {
        return [
            'default right' => [Permission::DocumentsRead->value, 200, 200, 403],
            'other right' => [Permission::BillingRead->value, 403, 200, 403],
            'organization' => ['administer-organization', 403, 200, 403],
            'platform' => ['administer-platform', 403, 403, 200],
        ];
    }

    #[DataProvider('gates')]
    public function test_a_protected_route_follows_the_rights_of_each_role(string $gate, int $member, int $orgAdmin, int $platformAdmin): void
    {
        Route::middleware(['api', 'auth:sanctum', EnsureAccountIsActive::class, "can:{$gate}"])
            ->get('/api/protected', fn () => response()->json());

        $this->getJson('/api/protected')->assertUnauthorized();
        $this->asUser(User::factory()->create())->getJson('/api/protected')->assertStatus($member);
        $this->asUser(User::factory()->orgAdmin()->create())->getJson('/api/protected')->assertStatus($orgAdmin);
        $this->asUser(User::factory()->platformAdmin()->create())->getJson('/api/protected')->assertStatus($platformAdmin);
    }
}
