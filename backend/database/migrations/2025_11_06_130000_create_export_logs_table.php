<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateExportLogsTable extends Migration
{
    public function up()
    {
        Schema::create('export_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('exportable_type');
            $table->unsignedBigInteger('exportable_id');
            $table->string('action')->default('send');
            $table->enum('status', ['pending', 'processing', 'success', 'failed'])->default('pending');
            $table->string('gdrive_file_id')->nullable();
            $table->string('gdrive_link')->nullable();
            $table->json('meta')->nullable();
            $table->text('error')->nullable();
            $table->timestamps();

            $table->index(['exportable_type', 'exportable_id']);
            $table->index(['user_id', 'status']);
        });
    }

    public function down()
    {
        Schema::dropIfExists('export_logs');
    }
}
