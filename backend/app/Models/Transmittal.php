<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Transmittal extends Model
{
    use HasFactory;

    protected $fillable = [
        'staff_id',
        'filename',
        'filepath',
        'status',
        'director_comment'
    ];

    public function applications()
    {
        return $this->belongsToMany(Application::class, 'transmittal_application', 'transmittal_id', 'application_id');
    }

    public function staff()
    {
        return $this->belongsTo(\App\Models\User::class, 'staff_id');
    }

    public function exportLog()
    {
        return $this->morphOne(ExportLog::class, 'exportable')->latest();
    }
}
