# Module : Activités, validations et réservations de salles

**Responsable :** Abderrahim
**Branche :** `feature/activites-reservations`

Ce module couvre tout le cycle de vie d'une activité de club : création, réservation des salles, soumission à la Responsable de la Vie Estudiantine (RVE), décision, réalisation avec bilan, archivage, calendrier et historique.

## Principe

Les règles de gestion sont **dans la base MySQL** (contraintes, triggers, procédures stockées, vues). L'API Laravel vérifie les droits puis appelle les procédures. Ainsi les règles restent respectées même si quelqu'un modifie la base sans passer par l'application.

```
React (Salma)  →  API Laravel (routes/activites.php)  →  procédures + triggers MySQL
```

## Cycle de vie d'une activité

```
Brouillon ──soumettre──▶ Soumise ──RVE──▶ Validee ──bilan──▶ Realisee ──▶ Archivee
    ▲                       │  │
    └──── A corriger ◀──────┘  └──▶ Refusee
Brouillon / Soumise / A corriger / Validee ──▶ Annulee   (libère les salles)
```

## Règles de gestion garanties par la base

| # | Règle | Où |
|---|---|---|
| R1 | Une activité est créée à l'état Brouillon | `trg_activites_bi` |
| R2 | Seules les transitions du schéma ci-dessus sont possibles | `trg_activites_bu` |
| R3 | Le contenu n'est modifiable qu'en Brouillon ou A corriger | `trg_activites_bu` |
| R4 | Pour soumettre : date future + une salle demandée ou un lieu externe | `soumettre_activite` |
| R5 | Un refus ou une demande de correction exige un commentaire | `decider_activite` + CHECK |
| R6 | **Une salle ne peut pas être réservée deux fois sur des créneaux qui se chevauchent** | `verifier_conflit_reservation` (appelée par les triggers) |
| R7 | La salle doit être en service et assez grande pour les participants prévus | `trg_reservations_bi` |
| R8 | Le créneau réservé doit tomber dans les jours de l'activité | `trg_reservations_bi` |
| R9 | Une activité annulée ou refusée libère automatiquement ses salles | `trg_activites_au` |
| R10 | Le bilan n'est saisi qu'après la fin d'une activité validée | `realiser_activite` + CHECK |
| R11 | Chaque changement de statut est journalisé avec l'auteur et le commentaire | `trg_activites_au` → `historique_activites` |

Deux créneaux `[d1, f1)` et `[d2, f2)` se chevauchent si `d1 < f2 AND d2 < f1`. Deux créneaux bout à bout (10h–12h puis 12h–13h) ne sont pas en conflit.

## Fichiers

| Fichier | Contenu |
|---|---|
| `database/sql/activites_reservations/01_tables.sql` | Tables `salles`, `activites`, `decisions`, `reservations`, `historique_activites` |
| `.../02_triggers.sql` | Triggers et détection des conflits |
| `.../03_procedures.sql` | Procédures du workflow |
| `.../04_vues.sql` | Vues : calendrier, en attente, réservations, historique, suivi par club |
| `.../00_stubs_dev.sql` | Tables `clubs`/`users` minimales **pour tester le module seul** |
| `.../05_donnees_test.sql` | Données de démonstration |
| `.../06_tests.sql` | 40 tests automatiques des règles (PASS/FAIL) |
| `database/migrations/2026_12_07_100000_create_activites_reservations_module.php` | Exécute 01 → 04 |
| `app/Support/SqlFile.php` | Exécute un fichier `.sql` avec `DELIMITER` depuis Laravel |
| `app/Models/` | `Activite`, `Salle`, `Reservation`, `Decision`, `HistoriqueActivite` |
| `app/Http/Controllers/Api/` | `ActiviteController`, `ReservationController`, `SalleController`, `SuiviActiviteController` |
| `app/Http/Controllers/Concerns/` | Appel des procédures + conversion des erreurs, contrôle d'accès |
| `routes/activites.php` | Routes du module |
| `database/seeders/SalleSeeder.php` | Salles de démonstration |

## Intégration dans le projet Laravel

1. Les tables `clubs` (avec la colonne `nom`) et `users` (avec `name`) doivent exister **avant** cette migration (migration datée plus tôt).
2. API : `php artisan install:api` (Sanctum + `routes/api.php`), puis ajouter à la fin de `routes/api.php` :
   ```php
   require __DIR__ . '/activites.php';
   ```
3. `php artisan migrate` puis `php artisan db:seed --class=SalleSeeder`.
4. MySQL 8 avec le binlog activé (par défaut dans Docker) : pour créer des triggers sans privilège SUPER, lancer le conteneur avec
   ```yaml
   command: --log-bin-trust-function-creators=1
   ```

### Points à valider avec l'équipe

- **Rôles (Abdessamad)** : le module lit `$user->role` (`ADMIN`, `RVE`, `PRESIDENT`, `ADMINISTRATION`...) et `$user->club_id` pour le président. Si vous stockez ça autrement, seules les méthodes `roleDe()` et `clubDe()` de `Concerns/ControleAcces.php` sont à changer.
- **Clubs (Aissam / Mustapha)** : clé `clubs.id`, nom `clubs.nom`, modèle `App\Models\Club`.
- **Tableau de bord (Salma)** : la vue `v_suivi_activites_club` et la route `GET /api/suivi-activites` donnent les compteurs par club.

## API

Toutes les routes sont sous `/api` et exigent un token Sanctum.

| Méthode | Route | Rôle | Description |
|---|---|---|---|
| GET | `/activites` | tous | Liste (filtres : `statut`, `club_id`, `type_activite`, `du`, `au`, `q`) |
| GET | `/activites/{id}` | tous | Détail + réservations + décisions |
| POST | `/activites` | PRESIDENT | Créer (Brouillon) |
| PUT | `/activites/{id}` | PRESIDENT du club | Modifier (Brouillon / A corriger) |
| DELETE | `/activites/{id}` | PRESIDENT du club | Supprimer un brouillon |
| POST | `/activites/{id}/reservations` | PRESIDENT du club | Demander une salle `{salle_id, date_debut, date_fin}` |
| POST | `/activites/{id}/soumettre` | PRESIDENT du club | Soumettre à la RVE |
| POST | `/activites/{id}/decision` | RVE | `{decision: Validee \| Refusee \| A corriger, commentaire}` |
| POST | `/activites/{id}/annuler` | PRESIDENT du club, RVE | `{motif}` |
| POST | `/activites/{id}/realiser` | PRESIDENT du club | `{nb_participants_reel, depenses_reelles, bilan}` |
| POST | `/activites/{id}/archiver` | RVE | Archiver |
| GET | `/activites/{id}/historique` | tous | Historique des statuts |
| GET | `/activites-en-attente` | RVE | Activités soumises |
| GET | `/salles` | tous | Salles |
| GET | `/salles/disponibles?debut=&fin=&capacite_min=` | tous | Salles libres sur un créneau |
| POST / PUT | `/salles`, `/salles/{id}` | ADMINISTRATION | Gérer les salles |
| GET | `/reservations` | tous | Réservations (filtres : `statut`, `salle_id`, `activite_id`, `du`, `au`) |
| POST | `/reservations/{id}/confirmer` | ADMINISTRATION | Confirmer |
| POST | `/reservations/{id}/refuser` | ADMINISTRATION | Refuser `{motif}` |
| POST | `/reservations/{id}/annuler` | PRESIDENT du club, ADMINISTRATION | Annuler |
| GET | `/calendrier?du=&au=&club_id=` | tous | Calendrier des activités validées |
| GET | `/historique-demandes` | RVE | Historique global |
| GET | `/suivi-activites` | tous | Compteurs par club |

L'ADMIN a accès à tout. Codes d'erreur : **409** conflit de réservation, **422** règle de gestion non respectée, **404** introuvable, **403** droit insuffisant.

Exemple de conflit :
```json
POST /api/activites/7/reservations
{ "salle_id": 5, "date_debut": "2027-01-15 11:00", "date_fin": "2027-01-15 13:00" }

409 { "message": "salle deja reservee sur ce creneau (reservation #3)" }
```

## Tester le module seul (sans Laravel)

```bash
mysql -u root -e "CREATE DATABASE clubs_test"
cd database/sql/activites_reservations
for f in 00_stubs_dev.sql 01_tables.sql 02_triggers.sql 03_procedures.sql 04_vues.sql 05_donnees_test.sql; do
  mysql -u root clubs_test < $f
done
mysql -u root -t clubs_test < 06_tests.sql      # doit afficher 40 PASS, 0 FAIL
```
