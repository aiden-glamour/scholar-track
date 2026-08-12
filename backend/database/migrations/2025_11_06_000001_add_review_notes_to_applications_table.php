<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('applications', function (Blueprint $table) {
            $table->text('review_notes')->nullable()->after('status');
            $table->unsignedBigInteger('reviewer_id')->nullable()->after('review_notes');
            $table->unsignedBigInteger('forwarded_by')->nullable()->after('reviewer_id');
        });
    }

    public function down(): void
    {
        Schema::table('applications', function (Blueprint $table) {
            $table->dropColumn(['review_notes', 'reviewer_id', 'forwarded_by']);
        });
    }
};