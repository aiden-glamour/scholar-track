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
        Schema::create('endorsements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('student_id');
            
            // Personal Information
            $table->string('last_name');
            $table->string('given_name');
            $table->string('ext_name')->nullable();
            $table->string('middle_name');
            $table->enum('gender', ['Male', 'Female']);
            $table->date('birth_date');
            $table->string('course_program');
            $table->string('year_level');
            
            // Address
            $table->string('street_barangay');
            $table->string('town_municipality_city');
            $table->string('province');
            $table->string('zipcode');
            
            // Contact
            $table->string('contact_number');
            $table->string('email_address');
            
            // Father Information
            $table->string('father_given_name');
            $table->string('father_last_name');
            $table->string('father_middle_name');
            
            // Mother Information
            $table->string('mother_maiden_last_name');
            $table->string('mother_given_name');
            $table->string('mother_middle_name');
            
            // Parents Contact
            $table->string('parents_contact_number');
            $table->string('parents_email_address');
            
            // Status and Workflow
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
            $table->enum('workflow_status', ['submitted', 'forwarded_to_director', 'approved_by_director', 'returned_to_staff', 'completed'])->default('submitted');
            
            // Comments
            $table->text('staff_comment')->nullable();
            $table->text('director_comment')->nullable();
            
            // Timestamps for workflow
            $table->timestamp('forwarded_at')->nullable();
            $table->timestamp('director_approved_at')->nullable();
            $table->timestamp('returned_at')->nullable();
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('endorsements');
    }
};
