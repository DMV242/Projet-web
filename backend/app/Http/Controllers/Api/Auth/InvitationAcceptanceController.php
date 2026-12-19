<?php

namespace App\Http\Controllers\Api\Auth;

use App\Actions\Invitations\AcceptInvitation;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\TokenRequest;
use App\Http\Requests\Invitations\AcceptInvitationRequest;
use App\Http\Resources\UserResource;
use App\Models\Invitation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Validation\ValidationException;

class InvitationAcceptanceController extends Controller
{
    /**
     * Read the invitation behind a link, before accepting it
     *
     * A POST, so the token never reaches a URL or a log.
     */
    public function show(TokenRequest $request): JsonResponse
    {
        $invitation = Invitation::query()
            ->with(['inviter', 'organization'])
            ->firstWhere('token_hash', Invitation::hashToken($request->string('token')));

        if (! $invitation?->organization?->is_active) {
            throw ValidationException::withMessages(['token' => 'Cette invitation n’est plus valable.']);
        }

        return response()->json([
            'status' => match (true) {
                $invitation->accepted_at !== null => 'accepted',
                $invitation->expires_at->isPast() => 'expired',
                default => 'pending',
            },
            'email' => $invitation->email,
            'inviter_name' => (string) $invitation->inviter?->name,
            'organization_name' => $invitation->organization->name,
        ]);
    }

    /**
     * Accept an invitation and create the account
     */
    public function store(AcceptInvitationRequest $request, AcceptInvitation $accept): JsonResponse
    {
        $user = $accept->handle($request->string('token'), $request->string('name'), $request->string('password'));

        return UserResource::make($user)->response()->setStatusCode(Response::HTTP_CREATED);
    }
}
