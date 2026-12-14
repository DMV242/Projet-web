<?php

namespace App\Services;

use App\Enums\ActivityAction;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

/**
 * Writes the activity log: identifiers only, never a name, an email, a token or a content.
 */
class ActivityLogger
{
    public function __construct(private readonly Request $request) {}

    /**
     * @param  Model|null  $subject  What the action was about: an account, a document...
     */
    public function record(ActivityAction $action, User $author, ?Model $subject = null): void
    {
        $log = new ActivityLog;
        $log->forceFill([
            'organization_id' => $author->organization_id,
            'user_id' => $author->id,
            'action' => $action,
            'subject_type' => $subject?->getMorphClass(),
            'subject_id' => $subject?->getKey(),
            'ip_address' => $this->request->ip(),
        ])->save();
    }
}
