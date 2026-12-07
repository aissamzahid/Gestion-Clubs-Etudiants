<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Décision de la RVE — écrite uniquement par la procédure decider_activite */
class Decision extends Model
{
    protected $table = 'decisions';

    public $timestamps = false;

    protected $guarded = ['*'];

    protected $casts = ['date_decision' => 'datetime'];

    public function activite(): BelongsTo
    {
        return $this->belongsTo(Activite::class);
    }

    public function decideur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'decideur_id');
    }
}
