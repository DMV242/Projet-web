<?php

namespace App\Models;

use App\Enums\Permission;
use App\Enums\Role;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Laravel\Sanctum\HasApiTokens;

/**
 * @property int $id
 * @property int|null $organization_id
 * @property string $name
 * @property string $email
 * @property Carbon|null $email_verified_at
 * @property string $password
 * @property Role $role
 * @property bool $is_active
 * @property string|null $two_factor_secret
 * @property list<string>|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property Carbon $created_at
 */
// Role, status and organization are never fillable: they must not come from user input.
#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token', 'two_factor_secret', 'two_factor_recovery_codes'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    /** @var array<string, mixed> */
    protected $attributes = [
        'role' => 'member',
        'is_active' => true,
    ];

    /**
     * @return BelongsTo<Organization, $this>
     */
    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    /**
     * Rights granted one by one. Use hasPermission() to check a right.
     *
     * @return HasMany<UserPermission, $this>
     */
    public function permissions(): HasMany
    {
        return $this->hasMany(UserPermission::class);
    }

    /**
     * Documents deposited by the user, trashed ones included.
     *
     * @return HasMany<Document, $this>
     */
    public function documents(): HasMany
    {
        return $this->hasMany(Document::class);
    }

    /**
     * Documents shared with the user by a colleague.
     *
     * @return HasMany<DocumentShare, $this>
     */
    public function sharedDocuments(): HasMany
    {
        return $this->hasMany(DocumentShare::class);
    }

    /**
     * @return HasMany<Conversation, $this>
     */
    public function conversations(): HasMany
    {
        return $this->hasMany(Conversation::class);
    }

    /**
     * @return HasMany<Invitation, $this>
     */
    public function sentInvitations(): HasMany
    {
        return $this->hasMany(Invitation::class, 'invited_by');
    }

    /**
     * True when neither the account nor its organization is disabled.
     */
    public function hasAccess(): bool
    {
        return $this->is_active && ($this->organization === null || $this->organization->is_active);
    }

    /**
     * True once a first code was confirmed, not while the setup is pending.
     */
    public function hasTwoFactor(): bool
    {
        return $this->two_factor_confirmed_at !== null;
    }

    /**
     * True when the organization imposes a second factor that is not set up yet.
     */
    public function mustSetUpTwoFactor(): bool
    {
        return $this->organization?->require_two_factor && ! $this->hasTwoFactor();
    }

    public function hasPermission(Permission $permission): bool
    {
        return in_array($permission, $this->effectivePermissions(), true);
    }

    /**
     * @return list<Permission>
     */
    public function effectivePermissions(): array
    {
        return match ($this->role) {
            Role::OrgAdmin => Permission::cases(),
            Role::PlatformAdmin => [],
            Role::Member => array_values($this->permissions->map(fn (UserPermission $right) => $right->permission)->all()),
        };
    }

    /**
     * Replace every granted right.
     *
     * @param  list<Permission>  $permissions
     */
    public function syncPermissions(array $permissions, ?self $grantedBy = null): void
    {
        $this->permissions()->delete();
        $this->permissions()->createMany(array_map(
            fn (Permission $permission) => ['permission' => $permission, 'granted_by' => $grantedBy?->id],
            $permissions,
        ));
        $this->load('permissions');
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'role' => Role::class,
            'is_active' => 'boolean',
            'two_factor_secret' => 'encrypted',
            'two_factor_recovery_codes' => 'encrypted:array',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }
}
