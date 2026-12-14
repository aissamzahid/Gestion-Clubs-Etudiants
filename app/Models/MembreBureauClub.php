<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MembreBureauClub extends Model
{
    protected $table = 'membres_bureau_club';

    protected $fillable = [
        'club_id',
        'etudiant_id',
        'mandat_id',
        'poste_id',
        'date_debut',
        'date_fin',
        'est_actif',
    ];

    protected function casts(): array
    {
        return [
            'date_debut' => 'date',
            'date_fin' => 'date',
            'est_actif' => 'boolean',
        ];
    }

    public function club(): BelongsTo
    {
        return $this->belongsTo(Club::class, 'club_id');
    }

    public function etudiant(): BelongsTo
    {
        return $this->belongsTo(Etudiant::class, 'etudiant_id');
    }

    public function mandat(): BelongsTo
    {
        return $this->belongsTo(Mandat::class, 'mandat_id');
    }

    public function poste(): BelongsTo
    {
        return $this->belongsTo(Poste::class, 'poste_id');
    }
}
