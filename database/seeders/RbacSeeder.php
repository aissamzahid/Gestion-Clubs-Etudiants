<?php

namespace Database\Seeders;

use App\Models\Notification;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class RbacSeeder extends Seeder
{
    public function run(): void
    {
        $rolesData = [
            [
                'code' => Role::ADMIN,
                'libelle' => 'Administrateur Système',
                'description' => 'Accès complet à la configuration, aux comptes, aux rôles et au journal d\'audit.',
            ],
            [
                'code' => Role::SECRETAIRE_GENERALE,
                'libelle' => 'Secrétaire Générale',
                'description' => 'Co-validation définitive des activités (Étape 4) et supervision administrative.',
            ],
            [
                'code' => Role::VICE_DIRECTEUR,
                'libelle' => 'Vice-Directeur Vie Étudiante, Entrepreneuriat et Inclusion',
                'description' => 'Réservation des salles et co-validation définitive (Étape 4).',
            ],
            [
                'code' => Role::RESPONSABLE_VIE_ESTUDIANTINE,
                'libelle' => 'Responsable Activités Parauniversitaires',
                'description' => 'Réception du dossier papier / boîte d\'activités et transmission (Étape 3).',
            ],
            [
                'code' => Role::MARRAINE_PARRAIN,
                'libelle' => 'Marraine / Parrain de Club',
                'description' => 'Validation pédagogique et morale initiale des activités et affiches (Étape 1).',
            ],
            [
                'code' => Role::MEMBRE_ADE,
                'libelle' => 'Membre du Bureau ADE',
                'description' => 'Réception des avis d\'activités (Étape 2) et coordination ADE.',
            ],
            [
                'code' => Role::BUREAU_CLUB,
                'libelle' => 'Membre de Bureau de Club',
                'description' => 'Gestion du club, des membres, des bilans et soumission des demandes d\'activités.',
            ],
            [
                'code' => Role::ETUDIANT,
                'libelle' => 'Étudiant / Adhérent',
                'description' => 'Consultation du calendrier global, des clubs et gestion de ses adhésions.',
            ],
        ];

        $rolesByCode = [];
        foreach ($rolesData as $data) {
            $rolesByCode[$data['code']] = Role::updateOrCreate(
                ['code' => $data['code']],
                ['libelle' => $data['libelle'], 'description' => $data['description']]
            );
        }

        $permissionsData = [
            ['code' => 'users.manage', 'module' => 'AUTH', 'description' => 'Gérer les comptes utilisateurs et leur statut'],
            ['code' => 'roles.manage', 'module' => 'AUTH', 'description' => 'Gérer les rôles et attribuer les permissions'],
            ['code' => 'audit.view', 'module' => 'AUTH', 'description' => 'Consulter le journal d\'audit et les connexions'],
            ['code' => 'clubs.crud', 'module' => 'CLUBS', 'description' => 'Créer, modifier et consulter les clubs'],
            ['code' => 'membres.manage', 'module' => 'MEMBRES', 'description' => 'Gérer les adhésions et les bureaux des clubs'],
            ['code' => 'activites.propose', 'module' => 'ACTIVITES', 'description' => 'Soumettre une demande d\'activité et ses documents'],
            ['code' => 'activites.valider_1', 'module' => 'VALIDATIONS', 'description' => 'Valider ou refuser à l\'étape 1 (Marraine/Parrain)'],
            ['code' => 'activites.aviser_2', 'module' => 'VALIDATIONS', 'description' => 'Accuser réception et aviser à l\'étape 2 (ADE)'],
            ['code' => 'activites.boite_3', 'module' => 'VALIDATIONS', 'description' => 'Confirmer dépôt boîte et transmettre au Vice-Directeur (Étape 3)'],
            ['code' => 'activites.valider_4', 'module' => 'VALIDATIONS', 'description' => 'Co-valider définitivement à l\'étape 4 (VD / SG)'],
            ['code' => 'salles.reserver', 'module' => 'SALLES', 'description' => 'Gérer et confirmer les réservations de salles'],
            ['code' => 'dashboard.view', 'module' => 'DASHBOARD', 'description' => 'Consulter le tableau de bord et les statistiques'],
        ];

        $permissionsByCode = [];
        foreach ($permissionsData as $data) {
            $permissionsByCode[$data['code']] = Permission::updateOrCreate(
                ['code' => $data['code']],
                ['module' => $data['module'], 'description' => $data['description']]
            );
        }

        $matrix = [
            Role::ADMIN => array_keys($permissionsByCode),
            Role::SECRETAIRE_GENERALE => ['activites.valider_4', 'dashboard.view'],
            Role::VICE_DIRECTEUR => ['activites.valider_4', 'salles.reserver', 'dashboard.view'],
            Role::RESPONSABLE_VIE_ESTUDIANTINE => ['clubs.crud', 'activites.boite_3', 'salles.reserver', 'dashboard.view'],
            Role::MARRAINE_PARRAIN => ['activites.valider_1', 'dashboard.view'],
            Role::MEMBRE_ADE => ['activites.aviser_2', 'dashboard.view'],
            Role::BUREAU_CLUB => ['clubs.crud', 'membres.manage', 'activites.propose', 'dashboard.view'],
            Role::ETUDIANT => ['dashboard.view'],
        ];

        foreach ($matrix as $roleCode => $permCodes) {
            $permIds = array_map(fn ($code) => $permissionsByCode[$code]->id, $permCodes);
            $rolesByCode[$roleCode]->permissions()->sync($permIds);
        }

        $demoUsers = [
            [
                'role' => Role::ADMIN,
                'nom' => 'Karkouri',
                'prenom' => 'Abdessamad',
                'email' => 'admin.sgbdr@enset-media.ac.ma',
                'telephone' => '0661000001',
            ],
            [
                'role' => Role::SECRETAIRE_GENERALE,
                'nom' => 'Bennani',
                'prenom' => 'Samira',
                'email' => 'sg@enset-media.ac.ma',
                'telephone' => '0661000002',
            ],
            [
                'role' => Role::VICE_DIRECTEUR,
                'nom' => 'Tazi',
                'prenom' => 'Karim',
                'email' => 'vd.vie.etudiante@enset-media.ac.ma',
                'telephone' => '0661000003',
            ],
            [
                'role' => Role::RESPONSABLE_VIE_ESTUDIANTINE,
                'nom' => 'Chraibi',
                'prenom' => 'Nadia',
                'email' => 'resp.parauniv@enset-media.ac.ma',
                'telephone' => '0661000004',
            ],
            [
                'role' => Role::MARRAINE_PARRAIN,
                'nom' => 'Benmoussa',
                'prenom' => 'Nawal',
                'email' => 'n.benmoussa@enset-media.ac.ma',
                'telephone' => '0661000005',
            ],
            [
                'role' => Role::MEMBRE_ADE,
                'nom' => 'Berrada',
                'prenom' => 'Youssef',
                'email' => 'ade.president@enset-media.ac.ma',
                'telephone' => '0661000007',
            ],
            [
                'role' => Role::BUREAU_CLUB,
                'nom' => 'Kabbaj',
                'prenom' => 'Aissam',
                'email' => 'aissam.kabbaj@enset-media.ac.ma',
                'telephone' => '0661000008',
            ],
            [
                'role' => Role::ETUDIANT,
                'nom' => 'Ben Lamghar',
                'prenom' => 'Salma',
                'email' => 'salma.etudiant@enset-media.ac.ma',
                'telephone' => '0661000009',
            ],
        ];

        $defaultPassword = Hash::make('password');

        foreach ($demoUsers as $u) {
            $user = User::updateOrCreate(
                ['email' => $u['email']],
                [
                    'role_id' => $rolesByCode[$u['role']]->id,
                    'nom' => $u['nom'],
                    'prenom' => $u['prenom'],
                    'mot_de_passe' => $defaultPassword,
                    'telephone' => $u['telephone'],
                    'est_actif' => true,
                    'email_verified_at' => now(),
                ]
            );

            if ($user->notificationsPortail()->count() === 0) {
                Notification::create([
                    'utilisateur_id' => $user->id,
                    'titre' => 'Bienvenue sur le portail ENSET',
                    'message' => 'Votre compte est activé avec le rôle '.$rolesByCode[$u['role']]->libelle.'.',
                    'type_notification' => 'INFO',
                    'est_lu' => false,
                ]);
            }
        }
    }
}
