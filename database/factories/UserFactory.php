<?php

namespace Database\Factories;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    protected static ?string $password;

    public function definition(): array
    {
        $role = Role::firstOrCreate(
            ['code' => Role::ETUDIANT],
            [
                'libelle' => 'Étudiant / Adhérent',
                'description' => 'Consultation du calendrier, des clubs et adhésion',
            ]
        );

        return [
            'role_id' => $role->id,
            'nom' => fake()->lastName(),
            'prenom' => fake()->firstName(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'mot_de_passe' => static::$password ??= Hash::make('password'),
            'telephone' => '06'.fake()->numerify('########'),
            'est_actif' => true,
            'remember_token' => Str::random(10),
        ];
    }

    public function withRole(string $roleCode, ?string $libelle = null): static
    {
        return $this->state(function () use ($roleCode, $libelle) {
            $role = Role::firstOrCreate(
                ['code' => $roleCode],
                ['libelle' => $libelle ?? $roleCode]
            );

            return ['role_id' => $role->id];
        });
    }

    public function inactive(): static
    {
        return $this->state(fn () => ['est_actif' => false]);
    }

    public function unverified(): static
    {
        return $this->state(fn () => ['email_verified_at' => null]);
    }
}
