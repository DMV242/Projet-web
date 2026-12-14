<?php

namespace App\Providers;

use App\Enums\Permission;
use App\Enums\Role;
use App\Exceptions\ApiException;
use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

/**
 * Rules of the accounts: rights and limits.
 */
class AccountServiceProvider extends ServiceProvider
{
    private const LOGIN_ATTEMPTS_PER_MINUTE = 5;

    public function boot(): void
    {
        JsonResource::withoutWrapping();

        $this->defineRights();
        $this->defineLimits();
    }

    /**
     * One gate per right: protect a route with ->middleware('can:documents.read').
     */
    private function defineRights(): void
    {
        foreach (Permission::cases() as $permission) {
            Gate::define($permission->value, fn (User $user) => $user->hasPermission($permission));
        }

        Gate::define('administer-organization', fn (User $user) => $user->role === Role::OrgAdmin);
        Gate::define('administer-platform', fn (User $user) => $user->role === Role::PlatformAdmin);
    }

    private function defineLimits(): void
    {
        RateLimiter::for('login', fn (Request $request) => $this->limit(
            self::LOGIN_ATTEMPTS_PER_MINUTE,
            $this->email($request).'|'.$request->ip(),
        ));
    }

    /**
     * Limits run before the validation: the email can still be anything.
     */
    private function email(Request $request): string
    {
        $email = $request->input('email');

        return is_string($email) ? Str::lower($email) : '';
    }

    private function limit(int $perMinute, string $key): Limit
    {
        return Limit::perMinute($perMinute)
            ->by($key)
            ->response(fn (Request $request, array $headers) => throw ApiException::tooManyAttempts((int) $headers['Retry-After']));
    }
}
