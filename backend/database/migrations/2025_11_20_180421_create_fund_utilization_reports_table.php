<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('fund_utilization_reports', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('staff_id');
            $table->unsignedBigInteger('accounting_id')->nullable();
            $table->unsignedBigInteger('director_id')->nullable();
            $table->string('filename');
            $table->string('filepath');
            $table->string('status')->default('Pending'); // Pending, Under Accounting Review, Under Director Review, Completed, Returned to Staff
            $table->text('staff_comment')->nullable();
            $table->text('accounting_comment')->nullable();
            $table->text('director_comment')->nullable();
            $table->timestamp('sent_to_accounting_at')->nullable();
            $table->timestamp('sent_to_director_at')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
            
            $table->foreign('staff_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('accounting_id')->references('id')->on('users')->onDelete('set null');
            $table->foreign('director_id')->references('id')->on('users')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('fund_utilization_reports');
    }
};
