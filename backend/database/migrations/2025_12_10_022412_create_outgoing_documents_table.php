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
        Schema::create('outgoing_documents', function (Blueprint $table) {
            $table->id();
            $table->string('document_type'); // 'billing', 'certification', 'fund_utilization', 'ada_report', 'transmittal'
            $table->unsignedBigInteger('document_id'); // ID of the related document
            $table->string('tracking_number')->nullable(); // LBC tracking number
            $table->string('recipient_name');
            $table->text('recipient_address');
            $table->date('date_sent')->nullable();
            $table->text('notes')->nullable();
            $table->string('filename')->nullable(); // Cached filename from related document
            $table->timestamps();
            
            $table->index(['document_type', 'document_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('outgoing_documents');
    }
};
