<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The logged-in user, with everything the frontend needs to build its menus.
 *
 * @mixin User
 */
class UserResource extends JsonResource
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
            'permissions' => $this->effectivePermissions(),
            // Null while the second factor is off.
            'two_factor_enabled_at' => $this->two_factor_confirmed_at,
            'organization' => $this->organization === null ? null : [
                'id' => $this->organization->id,
                'name' => $this->organization->name,
                'require_two_factor' => $this->organization->require_two_factor,
            ],
        ];
    }
}
