<?php

use App\Models\ActivityLog;
use Illuminate\Support\Facades\Schedule;

// Erases the lines older than one year.
Schedule::command('model:prune', ['--model' => [ActivityLog::class]])->daily();
