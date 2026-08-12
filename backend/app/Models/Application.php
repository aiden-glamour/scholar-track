<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Application extends Model
{
    use HasFactory;

    protected $table = 'applications';

    protected $fillable = [
        'student_id',
        'name',
        'course',
        'scholarship',
        'status',
        'filename',
        'filepath',
        'review_notes',
        'reviewer_id',
        'forwarded_by'
    ];

    // Define the relationship with the Student model
    public function student()
    {
        return $this->belongsTo(Student::class, 'student_id');
    }
}
