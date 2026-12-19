<?php

use App\Console\Commands\PurgeTrashedDocuments;
use App\Models\ActivityLog;
use App\Models\AiCall;
use Illuminate\Support\Facades\Schedule;

// Erases the activity lines older than one year and the AI calls kept for six
// months (a year for the failed ones): one event, the retention lives in the
// prunable() scope of each model.
Schedule::command('model:prune', ['--model' => [ActivityLog::class, AiCall::class]])->daily();

// Erases the login tokens expired for more than a day.
Schedule::command('sanctum:prune-expired')->daily();

// Deletes for good the documents that spent 30 days in the trash.
Schedule::command(PurgeTrashedDocuments::class)->daily();
