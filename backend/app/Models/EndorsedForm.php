<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EndorsedForm extends Model
{
    use HasFactory;

    protected $fillable = [
        'created_by',
        'director_id',
        'title',
        'template_name',
        'template_path',
        'data',
        'status',
        'comments',
        'submitted_at',
        'reviewed_at',
        'approved_at'
    ];

    protected $casts = [
        'data' => 'array',
        'comments' => 'array',
        'submitted_at' => 'datetime',
        'reviewed_at' => 'datetime',
        'approved_at' => 'datetime',
    ];

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function director()
    {
        return $this->belongsTo(User::class, 'director_id');
    }
}
