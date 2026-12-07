<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Les changements de statut ne se font PAS en modifiant `statut` directement :
 * ils passent par les procédures stockées (soumettre_activite, decider_activite...).
 * C'est pourquoi `statut` n'est pas dans $fillable.
 */
class Activite extends Model
{
    protected $table = 'activites';

    protected $fillable = [
        'club_id', 'createur_id', 'titre', 'description', 'type_activite',
        'date_debut', 'date_fin', 'lieu_externe', 'nb_participants_prevu', 'budget_prevu',
    ];

    protected $casts = [
        'date_debut'            => 'datetime',
        'date_fin'              => 'datetime',
        'date_soumission'       => 'datetime',
        'nb_participants_prevu' => 'integer',
        'nb_participants_reel'  => 'integer',
        'budget_prevu'          => 'decimal:2',
        'depenses_reelles'      => 'decimal:2',
    ];

    public const TYPES = [
        'Conference', 'Atelier', 'Formation', 'Competition', 'Sortie',
        'Culturelle', 'Sportive', 'Caritative', 'Autre',
    ];

    public const STATUTS = [
        'Brouillon', 'Soumise', 'A corriger', 'Validee',
        'Refusee', 'Realisee', 'Archivee', 'Annulee',
    ];

    /** Statuts dans lesquels le club peut encore modifier le contenu */
    public const STATUTS_MODIFIABLES = ['Brouillon', 'A corriger'];

    public function club(): BelongsTo
    {
        return $this->belongsTo(Club::class);           // modèle du module Clubs (Aissam)
    }

    public function createur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'createur_id');
    }

    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class);
    }

    public function decisions(): HasMany
    {
        return $this->hasMany(Decision::class)->orderByDesc('date_decision');
    }

    public function historique(): HasMany
    {
        return $this->hasMany(HistoriqueActivite::class)->orderBy('date_changement')->orderBy('id');
    }

    public function estModifiable(): bool
    {
        return in_array($this->statut, self::STATUTS_MODIFIABLES, true);
    }

    /** Activités qui touchent la période [du, au] */
    public function scopeEntre(Builder $query, ?string $du, ?string $au): Builder
    {
        return $query
            ->when($du, fn ($q) => $q->where('date_fin', '>=', $du))
            ->when($au, fn ($q) => $q->where('date_debut', '<=', $au));
    }
}
