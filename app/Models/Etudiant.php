<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Etudiant extends Model
{
    protected $table = 'etudiants';

    protected $fillable = [
        'utilisateur_id',
        'cne',
        'code_apogee',
        'nom',
        'prenom',
        'email',
        'telephone',
        'filiere',
        'niveau',
        'photo_url',
    ];

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'utilisateur_id');
    }

    public function adhesions(): HasMany
    {
        return $this->hasMany(Adhesion::class, 'etudiant_id');
    }

    public function mandatsBureauClub(): HasMany
    {
        return $this->hasMany(MembreBureauClub::class, 'etudiant_id');
    }

    public function mandatsAde(): HasMany
    {
        return $this->hasMany(MembreAde::class, 'etudiant_id');
    }
}
