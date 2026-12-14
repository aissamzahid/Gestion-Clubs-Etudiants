# Module : Gestion des Clubs, Membres, Adhésions, Bureaux & Mandats

**Responsable :** Aissam  
**Base de données :** Alignée sur le Module 2 du MPD MySQL `enset_parauniv_db` (`marraines_parrains`, `etudiants`, `mandats`, `postes`, `clubs`, `adhesions`, `membres_bureau_club`, `membres_ade`).

---

## 1. Périmètre fonctionnel

Ce module couvre l'ensemble des besoins liés aux clubs et aux membres :

1. **Gestion des clubs** (`ServiceClubs`, `ClubController`) :
   - Création et agrément de nouveaux clubs (vérification de l'unicité du `nom` et du `sigle`, association à un parrain/marraine).
   - Modification des informations du club (par l'administration pour tout club, ou par le bureau exécutif pour son propre club).
   - Changement de statut (`ACTIF`, `SUSPENDU`, `INACTIF`) sans suppression destructive.
   - Annuaire public connecté (`/clubs`) avec recherche et filtres, et fiche détaillée (`/clubs/{id}`) incluant le bureau actuel, les membres adhérents, les activités associées et l'historique complet des anciens bureaux par mandat.
2. **Gestion des étudiants et des adhésions** (`ServiceMembres`, `AdhesionController`) :
   - Espace étudiant (`/etudiant/mes-clubs`) : consultation des clubs actifs, candidatures en attente, historique des anciennes adhésions, demande d'adhésion et possibilité de quitter un club (statut `EXPIREE` conservé dans l'historique + clôture automatique d'un éventuel poste de bureau).
   - Espace bureau du club (`/president/membres`) : validation (`VALIDEE`) ou refus (`REFUSEE`) des candidatures avec notification à l'étudiant, ajout direct d'étudiants, désactivation (`EXPIREE`) et réintégration de membres.
3. **Gestion des bureaux, fonctions et historique des mandats** (`ServiceMembres`, `BureauController`) :
   - Attribution et modification des fonctions du bureau exécutif d'un club (`membres_bureau_club`) parmi les postes de portée `CLUB` ou `COMMUN`.
   - Conservation de l'historique complet des mandats précédents (`2024-2025`, `2025-2026`, `2026-2027`, etc.) et consultation sur la fiche club et dans l'onglet dédié du bureau.
   - Gestion du bureau de l'ADE (`/ade/bureau`) pour le mandat courant avec conservation de l'historique des anciens mandats.
   - Administration des mandats universitaires, des postes (`postes`) et des encadrants (`marraines_parrains`) depuis `/administration/controle`.

---

## 2. Architecture des fichiers

| Couche | Fichiers | Rôle |
|---|---|---|
| Migration & Seeder | `database/migrations/2026_12_14_000001_create_clubs_membres_tables.php`, `database/seeders/ClubsSeeder.php` | Création idempotente des 8 tables du Module 2 et jeu de données complet (mandats, postes, parrains, étudiants, clubs, adhésions, bureaux) |
| Modèles Eloquent | `app/Models/{Club,Etudiant,MarraineParrain,Mandat,Poste,Adhesion,MembreBureauClub,MembreAde}.php` | Relations `BelongsTo` / `HasMany` et constantes métier |
| Services métier | `app/Services/Clubs/{ServiceClubs,ServiceMembres,LecturesClubs}.php` | Règles de gestion, transactions, notifications et agrégation des données pour Inertia |
| Contrôleurs | `app/Http/Controllers/Clubs/{ClubController,AdhesionController,BureauController}.php` | Validation des requêtes, gestion des erreurs via `GereErreursMetier` et journalisation via `AuditLogger` |
| Routes | `routes/clubs.php` (inclus dans `routes/web.php`) | Routes protégées par rôles et permissions (`clubs.crud`, `membres.manage`, `activites.aviser_2`) |
| Interfaces React | `resources/js/Pages/{Common/Annuaire,Common/FicheClub,Etudiant/MesClubs,President/Membres,Ade/Bureau,Administration/Controle}.jsx` | Vues connectées aux données Laravel |
| Tests | `tests/Feature/Clubs/GestionClubsTest.php` | Tests fonctionnels des scénarios clubs, adhésions, bureaux, mandats et RBAC |

---

## 3. Règles de gestion appliquées

- **Unicité des clubs :** `nom` et `sigle` uniques ; contrôle préalable avec message explicite.
- **Un seul mandat courant :** l'activation d'un mandat passe automatiquement les autres mandats à `est_courant = false` dans une transaction.
- **Adhésion unique par club et par mandat :** un étudiant ne peut pas soumettre deux candidatures actives pour le même club sur un même mandat ; impossible de postuler à un club `SUSPENDU` ou `INACTIF`.
- **Intégrité bureau ↔ adhésion :** seul un étudiant ayant une adhésion `VALIDEE` sur le mandat courant peut occuper une fonction dans `membres_bureau_club`.
- **Conservation de l'historique :** quitter un club ou rendre un membre inactif passe son adhésion à `EXPIREE` et clôture (`est_actif = false`, `date_fin = aujourd'hui`) son éventuel poste de bureau, sans effacer l'historique.
- **Traçabilité :** toutes les actions critiques (création/modification/statut club, adhésions, postes, mandats) sont enregistrées dans `journal_audit`.

---

## 4. Tests

```bash
php artisan migrate --seed
php artisan test --filter=GestionClubsTest
```
