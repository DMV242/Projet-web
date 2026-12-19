<?php

namespace App\Http\Resources;

use App\Models\ActivityLog;
use App\Models\Invitation;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

/**
 * Names are read now, not stored in the log.
 *
 * @mixin ActivityLog
 */
class ActivityLogResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'action' => $this->action,
            'author' => $this->nameOf($this->user),
            'subject' => $this->subject_type === null ? null : [
                // For example "user" or "document".
                'type' => Str::snake(class_basename($this->subject_type)),
                'id' => $this->subject_id,
                'name' => $this->subjectName(),
            ],
            // Codes before and after, when a role or rights changed.
            'change' => $this->details,
            'ip_address' => $this->ip_address,
            'created_at' => $this->created_at,
        ];
    }

    private function subjectName(): ?string
    {
        return match (true) {
            $this->subject instanceof User => $this->nameOf($this->subject),
            $this->subject instanceof Invitation => $this->subject->email,
            default => null,
        };
    }

    private function nameOf(?User $user): string
    {
        return $user === null || $user->trashed() ? 'Utilisateur supprimé' : $user->name;
    }
}
