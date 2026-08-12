<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
        // Add a password column if it doesn't exist
        if (!Schema::hasColumn('users', 'password')) {
            $table->string('password')->nullable()->after('email');
        }

            if (!Schema::hasColumn('users', 'pin')) {
            $table->string('pin', 4)->nullable()->after('password');
        }

        // Add email_verified_at if missing
        if (!Schema::hasColumn('users', 'email_verified_at')) {
            $table->timestamp('email_verified_at')->nullable()->after('email');
        }

        if (!Schema::hasColumn('users', 'role')) {
            $table->string('role')->default('student')->after('remember_token');
        }
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['pin']);
        });
    }
};
