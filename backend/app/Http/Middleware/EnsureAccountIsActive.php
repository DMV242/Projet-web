<?php

namespace App\Http\Middleware;

use App\Models\User;
use App\Services\AccountAccess;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Cuts the access at once when the account or its organization is disabled.
 */
class EnsureAccountIsActive
{
    public function __construct(private readonly AccountAccess $access) {}

    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user instanceof User) {
            $this->access->ensureActive($user);
        }

        return $next($request);
    }
}
