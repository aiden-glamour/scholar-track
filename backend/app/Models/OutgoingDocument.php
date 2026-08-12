<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OutgoingDocument extends Model
{
    protected $fillable = [
        'document_type',
        'document_id',
        'tracking_number',
        'recipient_name',
        'recipient_address',
        'date_sent',
        'notes',
        'filename',
        'is_received',
        'date_received',
        'received_by'
    ];

    protected $casts = [
        'date_sent' => 'date',
        'date_received' => 'date',
        'is_received' => 'boolean',
    ];
}
