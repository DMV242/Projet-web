<?php

namespace App\Http\Middleware;

use App\Enums\ErrorCode;
use App\Exceptions\ApiException;
use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpStatus;
use Symfony\Component\HttpFoundation\Response;

/**
 * When the organization imposes the second factor, nothing else works until it is set up.
 */
class EnsureTwoFactorIsSetUp
{
    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user instanceof User && $user->mustSetUpTwoFactor()) {
            throw new ApiException(
                ErrorCode::TwoFactorSetupRequired,
                'Votre entreprise impose la double authentification : configurez-la pour continuer.',
                HttpStatus::HTTP_FORBIDDEN,
            );
        }

        return $next($request);
    }
}
