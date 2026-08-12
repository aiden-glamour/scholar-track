<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AdaReport extends Model
{
    protected $fillable = [
        'staff_id',
        'accounting_id',
        'director_id',
        'filename',
        'filepath',
        'status',
        'staff_comment',
        'accounting_comment',
        'director_comment',
        'sent_to_accounting_at',
        'sent_to_director_at',
        'reviewed_at',
    ];

    protected $casts = [
        'sent_to_accounting_at' => 'datetime',
        'sent_to_director_at' => 'datetime',
        'reviewed_at' => 'datetime',
    ];

    public function staff()
    {
        return $this->belongsTo(User::class, 'staff_id');
    }

    public function accountingOfficer()
    {
        return $this->belongsTo(User::class, 'accounting_id');
    }

    public function director()
    {
        return $this->belongsTo(User::class, 'director_id');
    }

    public function exportLog()
    {
        return $this->hasOne(ExportLog::class, 'related_id')->where('related_type', 'ada_report');
    }
}
