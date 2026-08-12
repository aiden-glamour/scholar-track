<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 🟢 USERS TABLE
        Schema::create('users', function (Blueprint $table) {
            $table->id(); // auto-increment primary key
            $table->string('user_id')->unique(); // 👈 unique user ID for login (e.g., 2023-001, ADM001)
            $table->string('name');
            $table->string('email')->unique()->nullable();
            $table->string('section')->nullable(); // Student section
            $table->string('program')->nullable(); // Student program/course
            $table->string('pin', 4); // 4-digit PIN instead of password
            $table->enum('role', ['student', 'staff', 'director', 'admin', 'accounting'])->default('student');
            $table->timestamp('email_verified_at')->nullable();
            $table->rememberToken();
            $table->timestamps();
        });

        // 🟡 PASSWORD RESETS
        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        // 🟣 SESSIONS
        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->unsignedBigInteger('user_id')->nullable(); // ✅ allow null to prevent seeding error
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('users');
    }
};
