<?php

namespace App\Models;

use App\Enums\Permission;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * One right of one user. The key is (user_id, permission): only create and delete rows.
 *
 * @property Permission $permission
 */
#[Fillable(['permission', 'granted_by'])]
class UserPermission extends Model
{
    public const UPDATED_AT = null;

    public $incrementing = false;

    protected $primaryKey = null;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['permission' => Permission::class];
    }
}
