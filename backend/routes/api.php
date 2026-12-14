<?php

use App\Http\Controllers\Api\Account\ProfileController;
use App\Http\Controllers\Api\Auth\LoginController;
use App\Http\Controllers\Api\Auth\LogoutController;
use App\Http\Controllers\Api\HealthController;
use App\Http\Middleware\EnsureAccountIsActive;
use Illuminate\Support\Facades\Route;

Route::get('/health', HealthController::class)->name('health');

// Public: no token yet.
Route::post('/login', LoginController::class)->middleware('throttle:login')->name('login');

// Everything else needs a token and an active account.
Route::middleware(['auth:sanctum', EnsureAccountIsActive::class])->group(function (): void {
    Route::get('/me', [ProfileController::class, 'show'])->name('me.show');
    Route::post('/logout', LogoutController::class)->name('logout');
});
