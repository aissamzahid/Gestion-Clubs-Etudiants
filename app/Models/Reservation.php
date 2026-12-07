<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Création, confirmation, refus et annulation passent par les procédures
 * stockées (reserver_salle, traiter_reservation, annuler_reservation) :
 * la base vérifie les conflits de créneaux, la capacité et les statuts.
 */
class Reservation extends Model
{
    protected $table = 'reservations';

    protected $guarded = ['*'];

    protected $casts = [
        'date_debut'      => 'datetime',
        'date_fin'        => 'datetime',
        'date_traitement' => 'datetime',
    ];

    public const STATUTS = ['En attente', 'Confirmee', 'Refusee', 'Annulee'];

    public function salle(): BelongsTo
    {
        return $this->belongsTo(Salle::class);
    }

    public function activite(): BelongsTo
    {
        return $this->belongsTo(Activite::class);
    }

    public function demandeur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'demandeur_id');
    }

    public function traitant(): BelongsTo
    {
        return $this->belongsTo(User::class, 'traitant_id');
    }
}
