<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Billing extends Model
{
    use HasFactory;

    protected $table = 'billings';

    protected $fillable = [
        'staff_id',
        'director_id',
        'filename',
        'filepath',
        'billing_type',
        'status',
        'director_comment',
        'sent_at',
        'reviewed_at',
    ];

    public function staff()
    {
        return $this->belongsTo(User::class, 'staff_id');
    }

    public function director()
    {
        return $this->belongsTo(User::class, 'director_id');
    }

    public function exportLog()
    {
        return $this->morphOne(ExportLog::class, 'exportable')->latest();
    }
}
