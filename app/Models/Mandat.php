<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Mandat extends Model
{
    protected $table = 'mandats';

    protected $fillable = [
        'libelle',
        'date_debut',
        'date_fin',
        'est_courant',
    ];

    protected function casts(): array
    {
        return [
            'date_debut' => 'date',
            'date_fin' => 'date',
            'est_courant' => 'boolean',
        ];
    }

    public function adhesions(): HasMany
    {
        return $this->hasMany(Adhesion::class, 'mandat_id');
    }

    public function membresBureauClub(): HasMany
    {
        return $this->hasMany(MembreBureauClub::class, 'mandat_id');
    }

    public function membresAde(): HasMany
    {
        return $this->hasMany(MembreAde::class, 'mandat_id');
    }
}
