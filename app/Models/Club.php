<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Club extends Model
{
    protected $table = 'clubs';

    public const STATUT_ACTIF = 'ACTIF';
    public const STATUT_INACTIF = 'INACTIF';
    public const STATUT_SUSPENDU = 'SUSPENDU';

    protected $fillable = [
        'marraine_parrain_id',
        'nom',
        'sigle',
        'description',
        'logo_url',
        'email_contact',
        'date_creation',
        'statut',
    ];

    protected function casts(): array
    {
        return [
            'date_creation' => 'date',
        ];
    }

    public function marraineParrain(): BelongsTo
    {
        return $this->belongsTo(MarraineParrain::class, 'marraine_parrain_id');
    }

    public function adhesions(): HasMany
    {
        return $this->hasMany(Adhesion::class, 'club_id');
    }

    public function membresBureau(): HasMany
    {
        return $this->hasMany(MembreBureauClub::class, 'club_id');
    }
}
