<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class FundUtilizationReport extends Model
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

    public function staff(): BelongsTo
    {
        return $this->belongsTo(User::class, 'staff_id');
    }

    public function accountingOfficer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'accounting_id');
    }

    public function director(): BelongsTo
    {
        return $this->belongsTo(User::class, 'director_id');
    }

    public function exportLog(): HasOne
    {
        return $this->hasOne(ExportLog::class, 'exportable_id')
            ->where('exportable_type', self::class);
    }
}

