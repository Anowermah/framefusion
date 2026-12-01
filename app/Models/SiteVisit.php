<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SiteVisit extends Model
{
    protected $fillable = [
        'visitor_hash',
        'visit_date',
        'path',
        'device_type',
        'hits',
    ];

    protected $casts = [
        'visit_date' => 'date',
        'hits' => 'integer',
    ];
}
