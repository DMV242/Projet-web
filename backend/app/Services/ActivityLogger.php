<?php

namespace App\Services;

use App\Enums\ActivityAction;
use App\Models\ActivityLog;
use App\Models\Organization;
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
     * @param  array{from: list<string>, to: list<string>}|null  $change  Codes before and after, for example of a role.
     */
    public function record(ActivityAction $action, User $author, ?Model $subject = null, ?array $change = null): void
    {
        $log = new ActivityLog;
        $log->forceFill([
            'organization_id' => $this->concernedOrganization($author, $subject),
            'user_id' => $author->id,
            'action' => $action,
            'subject_type' => $subject?->getMorphClass(),
            'subject_id' => $subject?->getKey(),
            'ip_address' => $this->request->ip(),
            'details' => $change,
        ])->save();
    }

    /**
     * A platform admin has no organization: the line goes to the one of the subject.
     */
    private function concernedOrganization(User $author, ?Model $subject): ?int
    {
        return $author->organization_id ?? match (true) {
            $subject instanceof Organization => $subject->id,
            $subject instanceof User => $subject->organization_id,
            default => null,
        };
    }
}
