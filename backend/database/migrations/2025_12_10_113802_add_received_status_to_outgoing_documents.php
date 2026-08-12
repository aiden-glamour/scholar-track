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
        Schema::table('outgoing_documents', function (Blueprint $table) {
            $table->boolean('is_received')->default(false)->after('notes');
            $table->date('date_received')->nullable()->after('is_received');
            $table->text('received_by')->nullable()->after('date_received');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('outgoing_documents', function (Blueprint $table) {
            $table->dropColumn(['is_received', 'date_received', 'received_by']);
        });
    }
};
