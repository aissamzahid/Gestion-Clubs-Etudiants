<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Salle extends Model
{
    protected $table = 'salles';

    protected $fillable = ['nom', 'type_salle', 'capacite', 'localisation', 'disponible'];

    protected $casts = [
        'capacite'   => 'integer',
        'disponible' => 'boolean',
    ];

    public const TYPES = ['Salle', 'Amphi', 'Laboratoire', 'Espace exterieur', 'Autre'];

    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class);
    }
}
