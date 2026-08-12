<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class ExportLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'exportable_type', 'exportable_id', 'action', 'status',
        'gdrive_file_id', 'gdrive_link', 'meta', 'error'
    ];

    protected $casts = [
        'meta' => 'array',
    ];

    public function exportable()
    {
        return $this->morphTo();
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
