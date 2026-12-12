<?php

namespace Tests\Unit\PhpStan\Data;

use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class QueryInLoop
{
    public function run(Collection $ids): void
    {
        foreach (User::all() as $user) {
            User::find($user->id);
        }

        foreach ($ids as $id) {
            foreach (DB::table('users')->get() as $row) {
                echo $row->name;
            }
        }

        $ids->each(fn (int $id) => User::where('id', $id)->delete());

        User::whereIn('id', $ids)->get()->each(fn (User $user) => $user->notify());
    }
}
