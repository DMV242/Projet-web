<?php

namespace App\Actions\Invitations;

use App\Enums\ActivityAction;
use App\Enums\Role;
use App\Models\Invitation;
use App\Models\User;
use App\Notifications\InvitationNotification;
use App\Services\ActivityLogger;
use App\Support\FrontendUrl;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;

class SendInvitation
{
    private const TOKEN_LENGTH = 64;

    private const LIFETIME_DAYS = 7;

    public function __construct(private readonly ActivityLogger $activity) {}

    /**
     * Replaces the pending invitation of the same address: its link stops working.
     * When the email cannot leave, nothing changes.
     */
    public function handle(User $inviter, string $email, Role $role): Invitation
    {
        // Only the email holds the token. The database keeps its hash.
        $token = Str::random(self::TOKEN_LENGTH);

        return DB::transaction(function () use ($inviter, $email, $role, $token): Invitation {
            Invitation::query()
                ->pending()
                ->where('organization_id', $inviter->organization_id)
                ->where('email', $email)
                ->delete();

            $invitation = new Invitation;
            $invitation->forceFill([
                'organization_id' => $inviter->organization_id,
                'invited_by' => $inviter->id,
                'email' => $email,
                'role' => $role,
                'token_hash' => Invitation::hashToken($token),
                'expires_at' => now()->addDays(self::LIFETIME_DAYS),
            ])->save();

            $this->activity->record(ActivityAction::InvitationSent, $inviter, $invitation);

            Notification::route('mail', $email)->notify(new InvitationNotification(
                $inviter->name,
                (string) $inviter->organization?->name,
                FrontendUrl::to('/invitation', ['token' => $token]),
            ));

            return $invitation->setRelation('inviter', $inviter);
        });
    }
}
