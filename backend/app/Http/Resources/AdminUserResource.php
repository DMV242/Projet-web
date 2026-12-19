<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin User
 */
class AdminUserResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role,
            'is_active' => $this->is_active,
            'email_verified' => $this->hasVerifiedEmail(),
            'organization' => $this->organization === null ? null : [
                'id' => $this->organization->id,
                'name' => $this->organization->name,
                'is_active' => $this->organization->is_active,
            ],
        ];
    }
}
