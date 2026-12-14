<?php

namespace Tests\Feature\Activity;

use App\Enums\ActivityAction;
use App\Enums\Permission;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ActivityLogTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_an_admin_reads_the_lines_of_the_organization_newest_first(): void
    {
        $alice = User::factory()->orgAdmin()->create(['name' => 'Alice Martin']);
        $bruno = User::factory()->create(['name' => 'Bruno Leroy', 'organization_id' => $alice->organization_id]);
        $this->log($bruno, ActivityAction::LoggedIn, ['created_at' => '2026-12-01 08:00:00', 'ip_address' => '203.0.113.7']);
        $this->log($alice, ActivityAction::NameChanged, ['created_at' => '2026-12-02 08:00:00'], $bruno);
        $this->log(User::factory()->create(), ActivityAction::LoggedIn);

        $this->asUser($alice)->getJson('/api/activity-logs')->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.action', 'name_changed')
            ->assertJsonPath('data.0.author', 'Alice Martin')
            ->assertJsonPath('data.0.subject', ['type' => 'user', 'id' => $bruno->id, 'name' => 'Bruno Leroy'])
            ->assertJsonPath('data.1.author', 'Bruno Leroy')
            ->assertJsonPath('data.1.subject', null)
            ->assertJsonPath('data.1.ip_address', '203.0.113.7');
    }

    public function test_an_export_reads_larger_pages(): void
    {
        $alice = User::factory()->orgAdmin()->create();
        ActivityLog::factory()->count(30)->for($alice)->create(['organization_id' => $alice->organization_id]);

        $this->asUser($alice)->getJson('/api/activity-logs')->assertOk()->assertJsonCount(25, 'data');
        $this->getJson('/api/activity-logs?per_page=500')->assertOk()->assertJsonCount(30, 'data')->assertJsonPath('meta.last_page', 1);
        $this->getJson('/api/activity-logs?per_page=501')->assertUnprocessable()->assertJsonValidationErrorFor('per_page');
    }

    public function test_a_deleted_author_shows_without_a_name(): void
    {
        $alice = User::factory()->orgAdmin()->create();
        $bruno = User::factory()->create(['organization_id' => $alice->organization_id]);
        $this->log($bruno, ActivityAction::PasswordChanged, [], $bruno);
        $bruno->delete();

        $this->asUser($alice)->getJson('/api/activity-logs')->assertOk()
            ->assertJsonPath('data.0.author', 'Utilisateur supprimé')
            ->assertJsonPath('data.0.subject.name', 'Utilisateur supprimé');
    }

    /**
     * @return array<string, array{string, list<int>}>
     */
    public static function filters(): array
    {
        return [
            'action' => ['action=logged_in', [3, 1]],
            'first day' => ['from=2026-12-02', [3, 2]],
            'last day included' => ['to=2026-12-02', [2, 1]],
            'both' => ['from=2026-12-02&to=2026-12-02', [2]],
        ];
    }

    /**
     * @param  list<int>  $expectedDays
     */
    #[DataProvider('filters')]
    public function test_filters_by_action_and_period(string $query, array $expectedDays): void
    {
        $alice = User::factory()->orgAdmin()->create();
        $this->log($alice, ActivityAction::LoggedIn, ['created_at' => '2026-12-01 08:00:00']);
        $this->log($alice, ActivityAction::LoggedOut, ['created_at' => '2026-12-02 23:59:00']);
        $this->log($alice, ActivityAction::LoggedIn, ['created_at' => '2026-12-03 08:00:00']);

        $dates = $this->asUser($alice)->getJson("/api/activity-logs?{$query}")->assertOk()->json('data.*.created_at');

        $this->assertSame($expectedDays, array_map(fn (string $date) => (int) substr($date, 8, 2), $dates));
    }

    public function test_filters_by_person_inside_the_organization_only(): void
    {
        $alice = User::factory()->orgAdmin()->create();
        $bruno = User::factory()->create(['organization_id' => $alice->organization_id]);
        $chloe = User::factory()->create();
        $this->log($alice, ActivityAction::LoggedIn);
        $this->log($bruno, ActivityAction::LoggedOut);
        $this->log($chloe, ActivityAction::LoggedIn);
        $this->asUser($alice);

        $this->getJson("/api/activity-logs?user_id={$bruno->id}")->assertOk()
            ->assertJsonCount(1, 'data')->assertJsonPath('data.0.action', 'logged_out');
        $this->getJson("/api/activity-logs?user_id={$chloe->id}")->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_the_list_comes_in_pages_of_25(): void
    {
        $alice = User::factory()->orgAdmin()->create();
        ActivityLog::factory()->count(26)->for($alice)->create();

        $this->asUser($alice)->getJson('/api/activity-logs')->assertOk()
            ->assertJsonCount(25, 'data')->assertJsonPath('meta.total', 26);
        $this->getJson('/api/activity-logs?page=2')->assertOk()->assertJsonCount(1, 'data');
    }

    public function test_only_people_with_the_right_can_read_it(): void
    {
        $member = User::factory()->create();

        $this->getJson('/api/activity-logs')->assertUnauthorized();
        $this->asUser($member)->getJson('/api/activity-logs')->assertForbidden();
        $this->asUser(User::factory()->platformAdmin()->create())->getJson('/api/activity-logs')->assertForbidden();

        $member->syncPermissions([Permission::LogsRead]);
        $this->asUser($member)->getJson('/api/activity-logs')->assertOk();
    }

    public function test_an_unknown_filter_value_returns_422(): void
    {
        $this->asUser(User::factory()->orgAdmin()->create())
            ->getJson('/api/activity-logs?action=unknown&from=hier&user_id=bruno')
            ->assertUnprocessable()->assertJsonValidationErrors(['action', 'from', 'user_id']);
    }

    public function test_old_lines_are_erased_every_day(): void
    {
        $commands = array_column(app(Schedule::class)->events(), 'expression', 'command');

        $this->assertCount(1, array_filter(
            $commands,
            fn (string $expression, string $command) => $expression === '0 0 * * *' && str_contains($command, 'model:prune'),
            ARRAY_FILTER_USE_BOTH,
        ));
    }

    /**
     * @param  array<string, string>  $values
     */
    private function log(User $author, ActivityAction $action, array $values = [], ?User $subject = null): void
    {
        ActivityLog::factory()->for($author)->create([
            'action' => $action,
            'subject_type' => $subject?->getMorphClass(),
            'subject_id' => $subject?->id,
            ...$values,
        ]);
    }
}
