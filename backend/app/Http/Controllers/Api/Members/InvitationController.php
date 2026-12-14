<?php

namespace App\Http\Controllers\Api\Members;

use App\Actions\Invitations\SendInvitation;
use App\Enums\ActivityAction;
use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Http\Requests\Invitations\SendInvitationRequest;
use App\Http\Resources\InvitationResource;
use App\Models\Invitation;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

/**
 * Invitations of my organization. The {invitation} binding answers 404 for any other one.
 */
class InvitationController extends Controller
{
    /**
     * List the invitations nobody accepted yet
     *
     * The expired ones too: they can be sent again.
     *
     * @return AnonymousResourceCollection<int, InvitationResource>
     */
    public function index(#[CurrentUser] User $user): AnonymousResourceCollection
    {
        $invitations = Invitation::query()
            ->where('organization_id', $user->organization_id)
            ->pending()
            ->with('inviter')
            ->latest('id')
            ->get();

        return InvitationResource::collection($invitations);
    }

    /**
     * Invite a colleague
     *
     * Replaces the pending invitation of the same address.
     */
    public function store(SendInvitationRequest $request, #[CurrentUser] User $user, SendInvitation $send): JsonResponse
    {
        $role = $request->enum('role', Role::class) ?? Role::Member;

        if ($role === Role::OrgAdmin) {
            Gate::authorize('administer-organization');
        }

        return InvitationResource::make($send->handle($user, $request->string('email'), $role))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    /**
     * Cancel an invitation
     */
    public function destroy(#[CurrentUser] User $user, Invitation $invitation, ActivityLogger $activity): Response
    {
        DB::transaction(function () use ($user, $invitation, $activity): void {
            $activity->record(ActivityAction::InvitationCancelled, $user, $invitation);
            $invitation->delete();
        });

        return response()->noContent();
    }
}
