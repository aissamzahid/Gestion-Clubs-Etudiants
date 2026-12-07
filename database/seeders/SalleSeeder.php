<?php

namespace Database\Seeders;

use App\Models\Salle;
use Illuminate\Database\Seeder;

/** Salles de démonstration — php artisan db:seed --class=SalleSeeder */
class SalleSeeder extends Seeder
{
    public function run(): void
    {
        $salles = [
            ['nom' => 'Amphi A',          'type_salle' => 'Amphi',            'capacite' => 250, 'localisation' => 'Batiment principal'],
            ['nom' => 'Salle 12',         'type_salle' => 'Salle',            'capacite' => 40,  'localisation' => 'Bloc B, 1er etage'],
            ['nom' => 'Salle 14',         'type_salle' => 'Salle',            'capacite' => 35,  'localisation' => 'Bloc B, 1er etage'],
            ['nom' => 'Labo Reseaux',     'type_salle' => 'Laboratoire',      'capacite' => 24,  'localisation' => 'Bloc C'],
            ['nom' => 'Terrain de sport', 'type_salle' => 'Espace exterieur', 'capacite' => 100, 'localisation' => 'Cour arriere'],
        ];

        foreach ($salles as $salle) {
            Salle::updateOrCreate(['nom' => $salle['nom']], $salle + ['disponible' => true]);
        }
    }
}
