<?php

use App\Http\Controllers\Api\Account\EmailController;
use App\Http\Controllers\Api\Account\PasswordController;
use App\Http\Controllers\Api\Account\ProfileController;
use App\Http\Controllers\Api\Activity\ActivityLogController;
use App\Http\Controllers\Api\Admin\OrganizationController as AdminOrganizationController;
use App\Http\Controllers\Api\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\Auth\EmailVerificationController;
use App\Http\Controllers\Api\Auth\InvitationAcceptanceController;
use App\Http\Controllers\Api\Auth\LoginController;
use App\Http\Controllers\Api\Auth\LogoutController;
use App\Http\Controllers\Api\Auth\PasswordResetController;
use App\Http\Controllers\Api\Auth\RegisterController;
use App\Http\Controllers\Api\Auth\TwoFactorLoginController;
use App\Http\Controllers\Api\HealthController;
use App\Http\Controllers\Api\Members\InvitationController;
use App\Http\Controllers\Api\Members\MemberController;
use App\Http\Controllers\Api\Members\MemberPermissionController;
use App\Http\Controllers\Api\Members\MemberTwoFactorController;
use App\Http\Controllers\Api\Organization\OrganizationController;
use App\Http\Controllers\Api\TwoFactor\TwoFactorController;
use App\Http\Middleware\EnsureAccountIsActive;
use App\Http\Middleware\EnsureTwoFactorIsSetUp;
use Illuminate\Support\Facades\Route;

Route::get('/health', HealthController::class)->name('health');

// Public: no token yet.
Route::post('/register', RegisterController::class)->middleware('throttle:link')->name('register');
Route::post('/email/verify', [EmailVerificationController::class, 'verify'])->middleware('throttle:link')->name('email.verify');
Route::post('/email/resend', [EmailVerificationController::class, 'resend'])->middleware('throttle:email')->name('email.resend');
Route::post('/forgot-password', [PasswordResetController::class, 'forgot'])->middleware('throttle:email')->name('password.forgot');
Route::post('/reset-password', [PasswordResetController::class, 'reset'])->middleware('throttle:link')->name('password.reset');
Route::post('/login', LoginController::class)->middleware('throttle:login')->name('login');
Route::post('/login/two-factor', TwoFactorLoginController::class)->middleware('throttle:link')->name('login.two-factor');
Route::post('/invitations/lookup', [InvitationAcceptanceController::class, 'show'])->middleware('throttle:link')->name('invitations.lookup');
Route::post('/invitations/accept', [InvitationAcceptanceController::class, 'store'])->middleware('throttle:link')->name('invitations.accept');

Route::middleware(['auth:sanctum', EnsureAccountIsActive::class])->group(function (): void {
    // Open even when the organization imposes a second factor that is not set up yet.
    Route::get('/me', [ProfileController::class, 'show'])->name('me.show');
    // The password stops a stolen token from locking the owner out with another phone.
    Route::middleware('throttle:password-check')->group(function (): void {
        Route::post('/two-factor', [TwoFactorController::class, 'store'])->name('two-factor.store');
        Route::post('/two-factor/confirm', [TwoFactorController::class, 'confirm'])->name('two-factor.confirm');
    });
    Route::post('/logout', LogoutController::class)->name('logout');

    // Everything else. Add the routes of the application here.
    Route::middleware(EnsureTwoFactorIsSetUp::class)->group(function (): void {
        Route::patch('/me', [ProfileController::class, 'update'])->name('me.update');
        Route::get('/activity-logs', ActivityLogController::class)->middleware('can:logs.read')->name('activity-logs.index');

        Route::get('/members', [MemberController::class, 'index'])->middleware('can:members.read')->name('members.index');
        Route::patch('/members/{member}', [MemberController::class, 'update'])->middleware('can:members.write')->name('members.update');
        Route::delete('/members/{member}', [MemberController::class, 'destroy'])->middleware('can:members.write')->name('members.destroy');

        Route::middleware('can:members.write')->group(function (): void {
            Route::get('/invitations', [InvitationController::class, 'index'])->name('invitations.index');
            Route::post('/invitations', [InvitationController::class, 'store'])->middleware('throttle:email')->name('invitations.store');
            Route::delete('/invitations/{invitation}', [InvitationController::class, 'destroy'])->name('invitations.destroy');
        });

        Route::middleware('can:administer-organization')->group(function (): void {
            Route::patch('/organization', [OrganizationController::class, 'update'])->name('organization.update');
            Route::put('/members/{member}/permissions', MemberPermissionController::class)->name('members.permissions');
            Route::delete('/members/{member}/two-factor', MemberTwoFactorController::class)->name('members.two-factor.destroy');
        });

        Route::prefix('admin')->name('admin.')->middleware('can:administer-platform')->group(function (): void {
            Route::get('/organizations', [AdminOrganizationController::class, 'index'])->name('organizations.index');
            Route::patch('/organizations/{organization}', [AdminOrganizationController::class, 'update'])->name('organizations.update');
            Route::get('/users', [AdminUserController::class, 'index'])->name('users.index');
            Route::patch('/users/{account}', [AdminUserController::class, 'update'])->name('users.update');
            Route::delete('/users/{account}', [AdminUserController::class, 'destroy'])->name('users.destroy');
        });

        Route::middleware('throttle:password-check')->group(function (): void {
            Route::post('/me/email', [EmailController::class, 'update'])->name('me.email');
            Route::put('/me/password', [PasswordController::class, 'update'])->name('me.password');
            Route::post('/two-factor/recovery-codes', [TwoFactorController::class, 'regenerate'])->name('two-factor.recovery-codes');
            // Not a DELETE: its password would end up in the URL, and in the logs of the server.
            Route::post('/two-factor/disable', [TwoFactorController::class, 'disable'])->name('two-factor.disable');
        });
    });
});
