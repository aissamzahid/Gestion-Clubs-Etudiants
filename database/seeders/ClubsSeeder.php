<?php

namespace Database\Seeders;

use App\Models\Adhesion;
use App\Models\Club;
use App\Models\Etudiant;
use App\Models\Mandat;
use App\Models\MarraineParrain;
use App\Models\MembreAde;
use App\Models\MembreBureauClub;
use App\Models\Poste;
use App\Models\User;
use Illuminate\Database\Seeder;

class ClubsSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Mandats (historique + mandat courant)
        $mandat2024 = Mandat::updateOrCreate(
            ['libelle' => '2024-2025'],
            ['date_debut' => '2024-09-15', 'date_fin' => '2025-07-15', 'est_courant' => false]
        );
        $mandat2025 = Mandat::updateOrCreate(
            ['libelle' => '2025-2026'],
            ['date_debut' => '2025-09-15', 'date_fin' => '2026-07-15', 'est_courant' => false]
        );
        $mandatCourant = Mandat::updateOrCreate(
            ['libelle' => '2026-2027'],
            ['date_debut' => '2026-09-15', 'date_fin' => '2027-07-15', 'est_courant' => true]
        );
        Mandat::where('id', '!=', $mandatCourant->id)->update(['est_courant' => false]);

        // 2. Postes hiérarchiques (alignés sur Mustapha)
        $postesData = [
            ['code' => 'PRES', 'libelle' => 'Président(e)', 'niveau_hierarchique' => 1, 'portee' => Poste::PORTEE_COMMUN],
            ['code' => 'VPRES', 'libelle' => 'Vice-Président(e)', 'niveau_hierarchique' => 2, 'portee' => Poste::PORTEE_COMMUN],
            ['code' => 'SG', 'libelle' => 'Secrétaire Général(e)', 'niveau_hierarchique' => 3, 'portee' => Poste::PORTEE_COMMUN],
            ['code' => 'TRES', 'libelle' => 'Trésorier(ère)', 'niveau_hierarchique' => 4, 'portee' => Poste::PORTEE_COMMUN],
            ['code' => 'RESP_EV', 'libelle' => 'Responsable Événementiel', 'niveau_hierarchique' => 5, 'portee' => Poste::PORTEE_CLUB],
            ['code' => 'RESP_COM', 'libelle' => 'Responsable Communication', 'niveau_hierarchique' => 6, 'portee' => Poste::PORTEE_COMMUN],
        ];
        $postes = [];
        foreach ($postesData as $p) {
            $postes[$p['code']] = Poste::updateOrCreate(
                ['code' => $p['code']],
                [
                    'libelle' => $p['libelle'],
                    'niveau_hierarchique' => $p['niveau_hierarchique'],
                    'portee' => $p['portee'],
                ]
            );
        }

        // 3. Marraines / Parrains (liés aux comptes utilisateurs si présents)
        $userBenmoussa = User::where('email', 'n.benmoussa@enset-media.ac.ma')->first();
        $parrain1 = MarraineParrain::updateOrCreate(
            ['email' => 'n.benmoussa@enset-media.ac.ma'],
            [
                'utilisateur_id' => $userBenmoussa?->id,
                'nom' => 'Benmoussa',
                'prenom' => 'Nawal',
                'telephone' => '0661000005',
                'departement' => 'Mathématiques et Informatique',
                'grade' => 'Professeur Habilité',
                'type_encadrant' => MarraineParrain::TYPE_MARRAINE,
            ]
        );
        $parrain2 = MarraineParrain::updateOrCreate(
            ['email' => 'r.idrissi@enset-media.ac.ma'],
            [
                'utilisateur_id' => User::where('email', 'r.idrissi@enset-media.ac.ma')->value('id'),
                'nom' => 'Idrissi',
                'prenom' => 'Rachid',
                'telephone' => '0661000006',
                'departement' => 'Génie Électrique',
                'grade' => 'Professeur d\'Enseignement Supérieur',
                'type_encadrant' => MarraineParrain::TYPE_PARRAIN,
            ]
        );
        $parrain3 = MarraineParrain::updateOrCreate(
            ['email' => 'm.lahlou@enset-media.ac.ma'],
            [
                'utilisateur_id' => null,
                'nom' => 'Lahlou',
                'prenom' => 'Mohammed',
                'telephone' => '0661000019',
                'departement' => 'Génie Industriel & Management',
                'grade' => 'Professeur Assistant',
                'type_encadrant' => MarraineParrain::TYPE_PARRAIN,
            ]
        );

        // 4. Étudiants (liés par email aux comptes de RbacSeeder + profils complémentaires)
        $etudiantsSpec = [
            [
                'email' => 'ade.president@enset-media.ac.ma',
                'cne' => 'R130000001',
                'code_apogee' => '2300101',
                'nom' => 'Berrada',
                'prenom' => 'Youssef',
                'telephone' => '0661000007',
                'filiere' => 'GLSID',
                'niveau' => '2ème année CI',
            ],
            [
                'email' => 'aissam.kabbaj@enset-media.ac.ma',
                'cne' => 'R130000002',
                'code_apogee' => '2300102',
                'nom' => 'Kabbaj',
                'prenom' => 'Aissam',
                'telephone' => '0661000008',
                'filiere' => 'II-BDCC',
                'niveau' => '2ème année CI',
            ],
            [
                'email' => 'salma.etudiant@enset-media.ac.ma',
                'cne' => 'R130000003',
                'code_apogee' => '2300103',
                'nom' => 'Ben Lamghar',
                'prenom' => 'Salma',
                'telephone' => '0661000009',
                'filiere' => 'GLSID',
                'niveau' => '2ème année CI',
            ],
            [
                'email' => 'abderrahim.fassi@enset-media.ac.ma',
                'cne' => 'R130000004',
                'code_apogee' => '2300104',
                'nom' => 'Fassi',
                'prenom' => 'Abderrahim',
                'telephone' => '0661000010',
                'filiere' => 'II-BDCC',
                'niveau' => '2ème année CI',
            ],
            [
                'email' => 'hamza.ouali@enset-media.ac.ma',
                'cne' => 'R130000005',
                'code_apogee' => '2300105',
                'nom' => 'Ouali',
                'prenom' => 'Hamza',
                'telephone' => '0661000011',
                'filiere' => 'GLSID',
                'niveau' => '2ème année CI',
            ],
            [
                'email' => 'abdessamad.ziani@enset-media.ac.ma',
                'cne' => 'R130000006',
                'code_apogee' => '2300106',
                'nom' => 'Ziani',
                'prenom' => 'Abdessamad',
                'telephone' => '0661000012',
                'filiere' => 'GECSI',
                'niveau' => '2ème année CI',
            ],
            [
                'email' => 'hajar.amrani@enset-media.ac.ma',
                'cne' => 'R130000007',
                'code_apogee' => '2400201',
                'nom' => 'Amrani',
                'prenom' => 'Hajar',
                'telephone' => '0661000013',
                'filiere' => 'GLSID',
                'niveau' => '1ère année CI',
            ],
            [
                'email' => 'mehdi.sefrioui@enset-media.ac.ma',
                'cne' => 'R130000008',
                'code_apogee' => '2400202',
                'nom' => 'Sefrioui',
                'prenom' => 'Mehdi',
                'telephone' => '0661000014',
                'filiere' => 'GIL',
                'niveau' => '1ère année CI',
            ],
            [
                'email' => 'imane.chraibi@enset-media.ac.ma',
                'cne' => 'R130000009',
                'code_apogee' => '2400203',
                'nom' => 'Chraibi',
                'prenom' => 'Imane',
                'telephone' => '0661000015',
                'filiere' => 'II-BDCC',
                'niveau' => '1ère année CI',
            ],
        ];

        $etudiants = [];
        foreach ($etudiantsSpec as $e) {
            $userId = User::where('email', $e['email'])->value('id');
            $etudiants[$e['email']] = Etudiant::updateOrCreate(
                ['email' => $e['email']],
                [
                    'utilisateur_id' => $userId,
                    'cne' => $e['cne'],
                    'code_apogee' => $e['code_apogee'],
                    'nom' => $e['nom'],
                    'prenom' => $e['prenom'],
                    'telephone' => $e['telephone'],
                    'filiere' => $e['filiere'],
                    'niveau' => $e['niveau'],
                ]
            );
        }

        // 5. Clubs
        $clubN7 = Club::updateOrCreate(
            ['sigle' => 'N7-SEC'],
            [
                'marraine_parrain_id' => $parrain1->id,
                'nom' => 'Club Informatique & Cybersécurité ENSET',
                'description' => 'Club dédié au développement logiciel, à l\'intelligence artificielle, au cloud et à la cybersécurité.',
                'email_contact' => 'n7sec@enset-media.ac.ma',
                'date_creation' => '2019-10-01',
                'statut' => Club::STATUT_ACTIF,
            ]
        );
        $clubBot = Club::updateOrCreate(
            ['sigle' => 'ENSET-BOT'],
            [
                'marraine_parrain_id' => $parrain2->id,
                'nom' => 'Club Robotique & Systèmes Embarqués',
                'description' => 'Conception de robots autonomes, systèmes embarqués, ateliers ROS2 et compétitions nationales.',
                'email_contact' => 'ensetbot@enset-media.ac.ma',
                'date_creation' => '2018-11-10',
                'statut' => Club::STATUT_ACTIF,
            ]
        );
        $clubCsc = Club::updateOrCreate(
            ['sigle' => 'CSC-ENSET'],
            [
                'marraine_parrain_id' => $parrain1->id,
                'nom' => 'Club Social, Culturel et Entrepreneuriat',
                'description' => 'Actions sociales, événements culturels, entrepreneuriat et leadership étudiant.',
                'email_contact' => 'csc@enset-media.ac.ma',
                'date_creation' => '2020-02-15',
                'statut' => Club::STATUT_ACTIF,
            ]
        );
        $clubSport = Club::updateOrCreate(
            ['sigle' => 'SPORT-ENSET'],
            [
                'marraine_parrain_id' => $parrain3->id,
                'nom' => 'Club Sportif ENSET',
                'description' => 'Organisation des tournois inter-filières (futsal, basketball, athlétisme) et compétitions universitaires.',
                'email_contact' => 'sport@enset-media.ac.ma',
                'date_creation' => '2017-09-25',
                'statut' => Club::STATUT_ACTIF,
            ]
        );

        // 6. Adhésions (Mandat courant + historique 2025-2026)
        $adhesions = [
            // Mandat courant 2026-2027
            [$clubN7->id, $etudiants['aissam.kabbaj@enset-media.ac.ma']->id, $mandatCourant->id, '2026-09-20', Adhesion::STATUT_VALIDEE],
            [$clubN7->id, $etudiants['hamza.ouali@enset-media.ac.ma']->id, $mandatCourant->id, '2026-09-21', Adhesion::STATUT_VALIDEE],
            [$clubN7->id, $etudiants['hajar.amrani@enset-media.ac.ma']->id, $mandatCourant->id, '2026-09-22', Adhesion::STATUT_VALIDEE],
            [$clubN7->id, $etudiants['salma.etudiant@enset-media.ac.ma']->id, $mandatCourant->id, '2026-09-24', Adhesion::STATUT_VALIDEE],
            [$clubN7->id, $etudiants['imane.chraibi@enset-media.ac.ma']->id, $mandatCourant->id, '2026-10-02', Adhesion::STATUT_EN_ATTENTE],
            [$clubN7->id, $etudiants['mehdi.sefrioui@enset-media.ac.ma']->id, $mandatCourant->id, '2026-09-28', Adhesion::STATUT_EXPIREE],

            [$clubBot->id, $etudiants['abderrahim.fassi@enset-media.ac.ma']->id, $mandatCourant->id, '2026-09-20', Adhesion::STATUT_VALIDEE],
            [$clubBot->id, $etudiants['mehdi.sefrioui@enset-media.ac.ma']->id, $mandatCourant->id, '2026-09-25', Adhesion::STATUT_VALIDEE],
            [$clubBot->id, $etudiants['salma.etudiant@enset-media.ac.ma']->id, $mandatCourant->id, '2026-10-05', Adhesion::STATUT_EN_ATTENTE],

            [$clubCsc->id, $etudiants['hajar.amrani@enset-media.ac.ma']->id, $mandatCourant->id, '2026-09-20', Adhesion::STATUT_VALIDEE],
            [$clubCsc->id, $etudiants['abdessamad.ziani@enset-media.ac.ma']->id, $mandatCourant->id, '2026-09-26', Adhesion::STATUT_EN_ATTENTE],

            [$clubSport->id, $etudiants['salma.etudiant@enset-media.ac.ma']->id, $mandatCourant->id, '2026-09-23', Adhesion::STATUT_VALIDEE],
            [$clubSport->id, $etudiants['ade.president@enset-media.ac.ma']->id, $mandatCourant->id, '2026-09-25', Adhesion::STATUT_VALIDEE],

            // Ancien mandat 2025-2026 (historique des adhésions)
            [$clubN7->id, $etudiants['aissam.kabbaj@enset-media.ac.ma']->id, $mandat2025->id, '2025-09-22', Adhesion::STATUT_VALIDEE],
            [$clubN7->id, $etudiants['hamza.ouali@enset-media.ac.ma']->id, $mandat2025->id, '2025-09-24', Adhesion::STATUT_VALIDEE],
            [$clubN7->id, $etudiants['ade.president@enset-media.ac.ma']->id, $mandat2025->id, '2025-09-25', Adhesion::STATUT_VALIDEE],
            [$clubBot->id, $etudiants['abderrahim.fassi@enset-media.ac.ma']->id, $mandat2025->id, '2025-09-20', Adhesion::STATUT_VALIDEE],
        ];

        foreach ($adhesions as [$clubId, $etudiantId, $mandatId, $date, $statut]) {
            Adhesion::updateOrCreate(
                ['club_id' => $clubId, 'etudiant_id' => $etudiantId, 'mandat_id' => $mandatId],
                ['date_adhesion' => $date, 'statut' => $statut]
            );
        }

        // 7. Bureaux des clubs (Mandat courant + historique des anciens mandats)
        $bureaux = [
            // Mandat courant 2026-2027
            [$clubN7->id, $etudiants['aissam.kabbaj@enset-media.ac.ma']->id, $mandatCourant->id, $postes['PRES']->id, '2026-09-15', null, true],
            [$clubN7->id, $etudiants['hamza.ouali@enset-media.ac.ma']->id, $mandatCourant->id, $postes['SG']->id, '2026-09-15', null, true],
            [$clubN7->id, $etudiants['salma.etudiant@enset-media.ac.ma']->id, $mandatCourant->id, $postes['TRES']->id, '2026-09-15', null, true],
            [$clubN7->id, $etudiants['hajar.amrani@enset-media.ac.ma']->id, $mandatCourant->id, $postes['RESP_COM']->id, '2026-09-15', null, true],

            [$clubBot->id, $etudiants['abderrahim.fassi@enset-media.ac.ma']->id, $mandatCourant->id, $postes['PRES']->id, '2026-09-15', null, true],
            [$clubBot->id, $etudiants['mehdi.sefrioui@enset-media.ac.ma']->id, $mandatCourant->id, $postes['TRES']->id, '2026-09-15', null, true],

            [$clubCsc->id, $etudiants['hajar.amrani@enset-media.ac.ma']->id, $mandatCourant->id, $postes['PRES']->id, '2026-09-15', null, true],

            // Ancien mandat 2025-2026 (conservé dans l'historique)
            [$clubN7->id, $etudiants['ade.president@enset-media.ac.ma']->id, $mandat2025->id, $postes['PRES']->id, '2025-09-15', '2026-07-15', false],
            [$clubN7->id, $etudiants['aissam.kabbaj@enset-media.ac.ma']->id, $mandat2025->id, $postes['VPRES']->id, '2025-09-15', '2026-07-15', false],
            [$clubN7->id, $etudiants['hamza.ouali@enset-media.ac.ma']->id, $mandat2025->id, $postes['TRES']->id, '2025-09-15', '2026-07-15', false],

            // Ancien mandat 2024-2025
            [$clubN7->id, $etudiants['abdessamad.ziani@enset-media.ac.ma']->id, $mandat2024->id, $postes['PRES']->id, '2024-09-15', '2025-07-15', false],
        ];

        foreach ($bureaux as [$clubId, $etudiantId, $mandatId, $posteId, $debut, $fin, $actif]) {
            MembreBureauClub::updateOrCreate(
                ['club_id' => $clubId, 'etudiant_id' => $etudiantId, 'mandat_id' => $mandatId],
                ['poste_id' => $posteId, 'date_debut' => $debut, 'date_fin' => $fin, 'est_actif' => $actif]
            );
        }

        // 8. Bureau ADE (Mandat courant + historique)
        $adeMembres = [
            [$etudiants['ade.president@enset-media.ac.ma']->id, $mandatCourant->id, $postes['PRES']->id, '2026-09-15', null, true],
            [$etudiants['abdessamad.ziani@enset-media.ac.ma']->id, $mandatCourant->id, $postes['SG']->id, '2026-09-15', null, true],
            [$etudiants['hamza.ouali@enset-media.ac.ma']->id, $mandatCourant->id, $postes['RESP_COM']->id, '2026-09-15', null, true],
            [$etudiants['aissam.kabbaj@enset-media.ac.ma']->id, $mandat2025->id, $postes['VPRES']->id, '2025-09-15', '2026-07-15', false],
        ];

        foreach ($adeMembres as [$etudiantId, $mandatId, $posteId, $debut, $fin, $actif]) {
            MembreAde::updateOrCreate(
                ['etudiant_id' => $etudiantId, 'mandat_id' => $mandatId],
                ['poste_id' => $posteId, 'date_debut' => $debut, 'date_fin' => $fin, 'est_actif' => $actif]
            );
        }
    }
}
