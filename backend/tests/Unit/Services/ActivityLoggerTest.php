<?php

namespace Tests\Unit\Services;

use App\Enums\ActivityAction;
use App\Models\ActivityLog;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ActivityLoggerTest extends TestCase
{
    use LazilyRefreshDatabase;

    /**
     * @return array<string, array{string}>
     */
    public static function addresses(): array
    {
        return ['IPv4' => ['203.0.113.7'], 'IPv6' => ['2001:db8::7']];
    }

    #[DataProvider('addresses')]
    public function test_a_line_keeps_the_author_the_subject_and_the_address(string $ip): void
    {
        $author = User::factory()->create();
        $subject = User::factory()->create();

        $this->loggerFrom($ip)->record(ActivityAction::PasswordChanged, $author, $subject);

        $log = ActivityLog::query()->sole();
        $this->assertSame(ActivityAction::PasswordChanged, $log->action);
        $this->assertSame($author->organization_id, $log->organization_id);
        $this->assertTrue($author->is($log->user));
        $this->assertTrue($subject->is($log->subject));
        $this->assertSame($ip, $log->ip_address);
    }

    public function test_lines_older_than_a_year_are_erased(): void
    {
        ActivityLog::factory()->create(['created_at' => now()->subYear()->subDay()]);
        $kept = ActivityLog::factory()->create(['created_at' => now()->subYear()->addDay()]);

        Artisan::call('model:prune', ['--model' => [ActivityLog::class]]);

        $this->assertTrue($kept->is(ActivityLog::query()->sole()));
    }

    private function loggerFrom(string $ip): ActivityLogger
    {
        return new ActivityLogger(Request::create('/', server: ['REMOTE_ADDR' => $ip]));
    }
}
