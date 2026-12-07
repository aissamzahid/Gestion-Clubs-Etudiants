<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Journal des changements de statut — rempli automatiquement par trigger (lecture seule) */
class HistoriqueActivite extends Model
{
    protected $table = 'historique_activites';

    public $timestamps = false;

    protected $guarded = ['*'];

    protected $casts = ['date_changement' => 'datetime'];

    public function activite(): BelongsTo
    {
        return $this->belongsTo(Activite::class);
    }

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
