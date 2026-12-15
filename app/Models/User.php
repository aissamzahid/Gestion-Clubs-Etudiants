<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected $table = 'utilisateurs';

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'role_id',
        'nom',
        'prenom',
        'name',
        'email',
        'email_verified_at',
        'mot_de_passe',
        'password',
        'telephone',
        'photo_url',
        'est_actif',
        'derniere_connexion',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'mot_de_passe',
        'remember_token',
    ];

    protected $appends = [
        'name',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'derniere_connexion' => 'datetime',
            'est_actif' => 'boolean',
            'mot_de_passe' => 'hashed',
        ];
    }

    /**
     * Colonne utilisée par Laravel Auth pour le mot de passe.
     */
    public function getAuthPasswordName(): string
    {
        return 'mot_de_passe';
    }

    public function getAuthPassword(): string
    {
        return (string) $this->mot_de_passe;
    }

    /**
     * Compatibilité ascendante avec l'attribut "name" de Laravel Breeze.
     */
    protected function name(): Attribute
    {
        return Attribute::make(
            get: fn () => trim(($this->prenom ?? '').' '.($this->nom ?? '')),
            set: function (?string $value) {
                $clean = trim((string) $value);
                if ($clean === '') {
                    return [];
                }

                $parts = preg_split('/\s+/', $clean, 2);
                $prenom = $parts[0];
                $nom = $parts[1] ?? $parts[0];

                return [
                    'prenom' => $prenom,
                    'nom' => $nom,
                ];
            }
        );
    }

    /**
     * Compatibilité ascendante avec l'attribut "password".
     */
    protected function password(): Attribute
    {
        return Attribute::make(
            get: fn () => $this->mot_de_passe,
            set: fn (?string $value) => $value !== null ? ['mot_de_passe' => $value] : []
        );
    }

    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class, 'role_id');
    }

    public function auditLogs(): HasMany
    {
        return $this->hasMany(JournalAudit::class, 'utilisateur_id');
    }

    public function notificationsPortail(): HasMany
    {
        return $this->hasMany(Notification::class, 'utilisateur_id');
    }

    public function getRoleCodeAttribute(): ?string
    {
        $this->loadMissing('role');

        return $this->role?->code;
    }

    public function isAdmin(): bool
    {
        return $this->role_code === Role::ADMIN;
    }

    public function isActive(): bool
    {
        return (bool) $this->est_actif;
    }

    public function canEditOwnEmail(): bool
    {
        return ! $this->hasRole(
            Role::ADMIN,
            Role::RESPONSABLE_VIE_ESTUDIANTINE,
            Role::VICE_DIRECTEUR,
            Role::SECRETAIRE_GENERALE,
        );
    }

    public function hasRole(string ...$roles): bool
    {
        $code = $this->role_code;

        return $code !== null && in_array($code, $roles, true);
    }

    /**
     * Retourne la liste des codes de permissions accordées au rôle de l'utilisateur.
     *
     * @return list<string>
     */
    public function permissionCodes(): array
    {
        $this->loadMissing('role.permissions');

        if (! $this->role) {
            return [];
        }

        return $this->role->permissions
            ->pluck('code')
            ->values()
            ->all();
    }

    public function hasPermission(string $permissionCode): bool
    {
        if ($this->isAdmin()) {
            return true;
        }

        return in_array($permissionCode, $this->permissionCodes(), true);
    }

    public function hasAnyPermission(string ...$permissionCodes): bool
    {
        if ($this->isAdmin()) {
            return true;
        }

        $granted = $this->permissionCodes();
        foreach ($permissionCodes as $code) {
            if (in_array($code, $granted, true)) {
                return true;
            }
        }

        return false;
    }
}
