<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Notification extends Model
{
    protected $table = 'notifications';

    protected $fillable = [
        'utilisateur_id',
        'activite_id',
        'titre',
        'message',
        'type_notification',
        'est_lu',
        'date_lecture',
    ];

    protected function casts(): array
    {
        return [
            'est_lu' => 'boolean',
            'date_lecture' => 'datetime',
        ];
    }

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'utilisateur_id');
    }
}
