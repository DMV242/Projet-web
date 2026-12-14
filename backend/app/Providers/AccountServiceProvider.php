<?php

namespace App\Providers;

use App\Enums\Permission;
use App\Enums\Role;
use App\Exceptions\ApiException;
use App\Models\Invitation;
use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;

/**
 * Rules of the accounts: passwords, rights, limits and isolation.
 */
class AccountServiceProvider extends ServiceProvider
{
    private const PASSWORD_MIN_LENGTH = 12;

    private const LOGIN_ATTEMPTS_PER_MINUTE = 5;

    private const EMAILS_PER_MINUTE = 3;

    private const LINKS_PER_MINUTE = 20;

    private const PASSWORD_CHECKS_PER_MINUTE = 5;

    public function boot(): void
    {
        JsonResource::withoutWrapping();
        Password::defaults(fn () => Password::min(self::PASSWORD_MIN_LENGTH));

        $this->defineRights();
        $this->defineLimits();

        $this->isolateOrganizations();
    }

    /**
     * An element of another organization does not exist for the user: 404, not 403.
     */
    private function isolateOrganizations(): void
    {
        Route::bind('member', fn (string $id) => User::query()
            ->where('organization_id', request()->user()?->organization_id)
            ->findOrFail($id));
        Route::bind('invitation', fn (string $id) => Invitation::query()
            ->pending()
            ->where('organization_id', request()->user()?->organization_id)
            ->findOrFail($id));
        // For the platform admin: any organization, but never another platform admin.
        Route::bind('account', fn (string $id) => User::query()->whereNotNull('organization_id')->findOrFail($id));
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
        RateLimiter::for('email', fn (Request $request) => $this->limit(
            self::EMAILS_PER_MINUTE,
            $request->path().'|'.$this->email($request).'|'.$request->ip(),
        ));
        // A stolen token must not help to guess the password.
        RateLimiter::for('password-check', fn (Request $request) => $this->limit(
            self::PASSWORD_CHECKS_PER_MINUTE,
            (string) $request->user()?->getAuthIdentifier(),
        ));
        RateLimiter::for('link', fn (Request $request) => $this->limit(self::LINKS_PER_MINUTE, (string) $request->ip()));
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
