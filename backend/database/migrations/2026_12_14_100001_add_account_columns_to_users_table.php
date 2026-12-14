<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('organization_id')->nullable()->after('id')->constrained()->restrictOnDelete();
            $table->string('email', 190)->change();
            $table->enum('role', ['member', 'org_admin', 'platform_admin'])->default('member')->after('remember_token');
            $table->unsignedInteger('monthly_usage_cap')->nullable()->after('role');
            $table->boolean('is_active')->default(true)->after('monthly_usage_cap');
            $table->text('two_factor_secret')->nullable()->after('is_active');
            $table->text('two_factor_recovery_codes')->nullable()->after('two_factor_secret');
            $table->timestamp('two_factor_confirmed_at')->nullable()->after('two_factor_recovery_codes');
            $table->softDeletes();
            // Lets other tables reference a user together with its organization.
            $table->unique(['id', 'organization_id']);
        });

        DB::statement("ALTER TABLE users ADD CONSTRAINT chk_users_email CHECK (email LIKE '%_@_%._%')");
        // Only platform admins have no organization.
        DB::statement("ALTER TABLE users ADD CONSTRAINT chk_users_role_org CHECK ((role = 'platform_admin') = (organization_id IS NULL))");
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE users DROP CONSTRAINT chk_users_role_org');
        DB::statement('ALTER TABLE users DROP CONSTRAINT chk_users_email');

        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['organization_id']);
            $table->dropUnique(['id', 'organization_id']);
            $table->dropSoftDeletes();
            $table->dropColumn([
                'organization_id', 'role', 'monthly_usage_cap', 'is_active',
                'two_factor_secret', 'two_factor_recovery_codes', 'two_factor_confirmed_at',
            ]);
            $table->string('email')->change();
        });
    }
};
