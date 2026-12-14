<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Adhesion extends Model
{
    protected $table = 'adhesions';

    public const STATUT_EN_ATTENTE = 'EN_ATTENTE';
    public const STATUT_VALIDEE = 'VALIDEE';
    public const STATUT_REFUSEE = 'REFUSEE';
    public const STATUT_EXPIREE = 'EXPIREE';

    protected $fillable = [
        'club_id',
        'etudiant_id',
        'mandat_id',
        'date_adhesion',
        'statut',
    ];

    protected function casts(): array
    {
        return [
            'date_adhesion' => 'date',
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
}
