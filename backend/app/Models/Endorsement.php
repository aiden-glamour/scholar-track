<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Endorsement extends Model
{
    protected $fillable = [
        'user_id',
        'student_id',
        'last_name',
        'given_name',
        'ext_name',
        'middle_name',
        'gender',
        'birth_date',
        'course_program',
        'year_level',
        'street_barangay',
        'town_municipality_city',
        'province',
        'zipcode',
        'contact_number',
        'email_address',
        'father_given_name',
        'father_last_name',
        'father_middle_name',
        'mother_maiden_last_name',
        'mother_given_name',
        'mother_middle_name',
        'parents_contact_number',
        'parents_email_address',
        'status',
        'workflow_status',
        'staff_comment',
        'director_comment',
        'forwarded_at',
        'director_approved_at',
        'returned_at'
    ];

    protected $casts = [
        'birth_date' => 'date',
        'forwarded_at' => 'datetime',
        'director_approved_at' => 'datetime',
        'returned_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
