<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transmittals', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('staff_id')->nullable();
            $table->string('filename');
            $table->string('filepath');
            $table->enum('status', ['Pending', 'Approved', 'Returned'])->default('Pending');
            $table->text('director_comment')->nullable();
            $table->timestamps();
        });

        Schema::create('transmittal_application', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('transmittal_id');
            $table->unsignedBigInteger('application_id');
            $table->timestamps();

            $table->foreign('transmittal_id')->references('id')->on('transmittals')->onDelete('cascade');
            $table->foreign('application_id')->references('id')->on('applications')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transmittal_application');
        Schema::dropIfExists('transmittals');
    }
};