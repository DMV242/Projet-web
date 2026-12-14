<?php

namespace App\Http\Controllers\Api\Activity;

use App\Http\Controllers\Controller;
use App\Http\Requests\Activity\ListActivityRequest;
use App\Http\Resources\ActivityLogResource;
use App\Models\ActivityLog;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Container\Attributes\CurrentUser;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Pagination\LengthAwarePaginator;

class ActivityLogController extends Controller
{
    private const PER_PAGE = 25;

    /**
     * Read the activity log of my organization, newest first
     *
     * @return AnonymousResourceCollection<LengthAwarePaginator<int, ActivityLogResource>>
     */
    public function __invoke(ListActivityRequest $request, #[CurrentUser] User $user): AnonymousResourceCollection
    {
        $logs = ActivityLog::query()
            ->where('organization_id', $user->organization_id)
            ->when($request->has('user_id'), fn (Builder $query) => $query->where('user_id', $request->integer('user_id')))
            ->when($request->has('action'), fn (Builder $query) => $query->where('action', $request->string('action')))
            ->when($request->date('from'), fn (Builder $query, CarbonInterface $from) => $query->where('created_at', '>=', $from->startOfDay()))
            ->when($request->date('to'), fn (Builder $query, CarbonInterface $to) => $query->where('created_at', '<=', $to->endOfDay()))
            ->with(['user', 'subject'])
            ->latest()
            ->latest('id')
            ->paginate($request->integer('per_page', self::PER_PAGE))
            ->withQueryString();

        return ActivityLogResource::collection($logs);
    }
}
