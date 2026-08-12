<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up()
    {
        Schema::create('endorsed_forms', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('created_by')->nullable(); // staff
            $table->unsignedBigInteger('director_id')->nullable();
            $table->string('title')->nullable();
            $table->string('template_name')->nullable();
            $table->string('template_path')->nullable();
            $table->json('data')->nullable();
            $table->enum('status', ['draft','submitted','returned','reviewed','approved'])->default('draft');
            $table->json('comments')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamp('approved_at')->nullable();
            $table->timestamps();

            $table->foreign('created_by')->references('id')->on('users')->onDelete('set null');
            $table->foreign('director_id')->references('id')->on('users')->onDelete('set null');
        });
    }

    public function down()
    {
        Schema::dropIfExists('endorsed_forms');
    }
};
