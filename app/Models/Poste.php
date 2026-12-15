<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Poste extends Model
{
    protected $table = 'postes';

    public const PRESIDENT = 'PRES';

    public const PORTEE_CLUB = 'CLUB';
    public const PORTEE_ADE = 'ADE';
    public const PORTEE_COMMUN = 'COMMUN';

    protected $fillable = [
        'code',
        'libelle',
        'niveau_hierarchique',
        'portee',
    ];

    protected function casts(): array
    {
        return [
            'niveau_hierarchique' => 'integer',
        ];
    }

    public function membresBureauClub(): HasMany
    {
        return $this->hasMany(MembreBureauClub::class, 'poste_id');
    }

    public function membresAde(): HasMany
    {
        return $this->hasMany(MembreAde::class, 'poste_id');
    }
}
