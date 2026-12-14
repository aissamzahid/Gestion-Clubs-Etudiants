<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MarraineParrain extends Model
{
    protected $table = 'marraines_parrains';

    public const TYPE_MARRAINE = 'MARRAINE';
    public const TYPE_PARRAIN = 'PARRAIN';

    protected $fillable = [
        'utilisateur_id',
        'nom',
        'prenom',
        'email',
        'telephone',
        'departement',
        'grade',
        'type_encadrant',
        'photo_url',
    ];

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'utilisateur_id');
    }

    public function clubs(): HasMany
    {
        return $this->hasMany(Club::class, 'marraine_parrain_id');
    }
}
