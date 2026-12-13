<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Role extends Model
{
    public const ADMIN = 'ADMIN';
    public const SECRETAIRE_GENERALE = 'SECRETAIRE_GENERALE';
    public const VICE_DIRECTEUR = 'VICE_DIRECTEUR';
    public const RESPONSABLE_VIE_ESTUDIANTINE = 'RESPONSABLE_VIE_ESTUDIANTINE';
    public const MARRAINE_PARRAIN = 'MARRAINE_PARRAIN';
    public const MEMBRE_ADE = 'MEMBRE_ADE';
    public const BUREAU_CLUB = 'BUREAU_CLUB';
    public const ETUDIANT = 'ETUDIANT';

    protected $table = 'roles';

    protected $fillable = [
        'code',
        'libelle',
        'description',
    ];

    public function permissions(): BelongsToMany
    {
        return $this->belongsToMany(
            Permission::class,
            'role_permissions',
            'role_id',
            'permission_id'
        );
    }

    public function utilisateurs(): HasMany
    {
        return $this->hasMany(User::class, 'role_id');
    }

    public static function idForCode(string $code): ?int
    {
        return static::where('code', $code)->value('id');
    }
}
