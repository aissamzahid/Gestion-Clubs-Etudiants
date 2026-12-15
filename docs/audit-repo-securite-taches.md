# Audit du Dépôt GitHub, État des Fonctionnalités, Base de Données, Sécurité & Répartition des Tâches

**Dépôt analysé :** `https://github.com/aissamzahid/Gestion-Clubs-Etudiants.git`  
**Date de vérification :** 15 décembre 2026

---

## 1. État du dépôt GitHub et des branches

Les développements de l'équipe ne sont pas encore fusionnés dans `main` : ils se trouvent sur des branches `feature/*` distinctes.

| Branche distante | Dernier commit | Responsable | Contenu principal |
| :--- | :--- | :--- | :--- |
| `origin/main` | `ff662da` | Équipe | Ancien état de base (avant les modules back-end). |
| `origin/feature/conception-bdd` | `bb15e3e` | **Mustapha** | Conception Merise (MCD/MLD/MPD), scripts SQL MySQL (`01_schema.sql`, `02_triggers_procedures_views.sql`, `03_seed_data.sql`, `04_requetes_test.sql`). |
| `origin/feature/frontend` | `43448b2` | **Salma** | Interfaces React + Inertia + Tailwind CSS (maquettes avec données mockées) et `README.md`. |
| `origin/feature/auth-rbac` | `9a0c040` | **Abdessamad** | Authentification, 8 rôles, 12 permissions, contrôle d'accès, gestion utilisateurs, audit et notifications *(branche actuelle dans le dossier local)*. |
| `origin/feature/activites-reservations` | `30288cd` | **Abderrahim** | Basée sur `feature/auth-rbac` : workflow 4 étapes, réservations de salles, gestion des conflits, calendrier et historique. |
| `origin/feature/clubs-membres` | `76497e3` | **Aissam** | Basée sur `feature/activites-reservations` : **branche la plus complète**, regroupant les 3 modules (`auth-rbac` + `activites-reservations` + `clubs-membres`). |

> **Constat :** Le dossier local est actuellement sur `feature/auth-rbac`, c'est pourquoi les modules d'Aissam (clubs/adhésions) et d'Abderrahim (activités/salles) n'apparaissent pas encore en local tant qu'on n'a pas basculé/fusionné vers `feature/clubs-membres` (puis `main`).

---

## 2. Vérification des fonctionnalités (sur `origin/feature/clubs-membres`)

### Ce qui fonctionne
- **Module Authentification & RBAC (Abdessamad)** :
  - Connexion, déconnexion, inscription étudiant, profil, réinitialisation/changement de mot de passe, gestion admin des utilisateurs/rôles/permissions, journal d'audit, notifications et blocage des comptes inactifs (`EnsureUserIsActive`).
  - **Tests vérifiés :** `37 passed (159 assertions)` en SQLite.
- **Module Clubs, Membres, Adhésions, Bureaux & Mandats (Aissam)** :
  - Annuaire `/clubs`, fiche `/clubs/{id}` avec historique des mandats, espace étudiant `/etudiant/mes-clubs` (candidatures, départ avec conservation historique), espace bureau `/president/membres`, bureau ADE `/ade/bureau`, administration `/administration/controle`.
  - Migration dédiée (`2026_12_14_000001_create_clubs_membres_tables.php`) + `ClubsSeeder`.
  - **Tests vérifiés (`GestionClubsTest`) :** `6/7` tests passent directement ; le 7e (`test_annuaire_et_fiche_club_affichent_les_clubs_et_historique_des_mandats`) nécessite uniquement la présence des assets compilés (`npm run build` → `public/build/manifest.json`).
- **Module Activités, Validations & Salles (Abderrahim)** :
  - Proposition d'activité, workflow en 4 étapes (Parrain → ADE → Vie Estudiantine → Vice-Directeur + Secrétaire Générale), réservation et confirmation de salles, détection de conflits, dépôt/visa de bilan, calendrier et historique.

### Points bloquants / manques d'intégration détectés
1. **Absence des scripts SQL et migrations du Module 3 sur `feature/clubs-membres` :**
   - Le dossier `database/sql/conception_bdd/` n'est présent que sur `origin/feature/conception-bdd` (absent de `feature/activites-reservations` et `feature/clubs-membres`).
   - Il n'y a pas de migration Laravel pour les tables `types_activite`, `activites`, `validations_activite`, `documents_activite`, `salles`, `reservations_salles`, ni pour les triggers et procédures stockées.
   - Conséquence : les 10 tests de `WorkflowActivitesTest` sont **skippés** tant que la base MySQL `enset_parauniv_db` n'est pas importée manuellement.
2. **Incompatibilité de colonne `email_verified_at` :**
   - La migration Laravel (`0001_01_01_000000_create_users_table.php`) et `RbacSeeder` utilisent la colonne `email_verified_at` sur `utilisateurs`, mais cette colonne est **absente** du script `01_schema.sql` de Mustapha.
   - Sur la base importée uniquement depuis `01_schema.sql`, `php artisan db:seed` échoue (comme indiqué dans `docs/module-activites-reservations.md`).
3. **Lien de stockage pour les bilans PDF :**
   - `EspacePresidentController::deposerBilan` enregistre les fichiers dans `storage/app/public/bilans` et stocke le chemin `/storage/...`. Sans exécuter `php artisan storage:link`, les liens vers les PDF ne fonctionnent pas.
4. **Branches non fusionnées dans `main` :**
   - Aucune PR récente n'a encore consolidé `conception-bdd` + `clubs-membres` (qui inclut `auth-rbac` et `activites-reservations`) dans `main`.

---

## 3. Vérification de la base de données : MySQL ou SQLite ?

- **En conception et pour le fonctionnement complet : OUI, c'est MySQL / MariaDB.**
  - Les scripts de Mustapha (`01_schema.sql`, `02_triggers_procedures_views.sql`) ciblent explicitement **MySQL 8.0+ / MariaDB 10.4+** (`enset_parauniv_db`, `ENGINE=InnoDB`, `ENUM`, triggers `SIGNAL SQLSTATE '45000'`, procédures `sp_enregistrer_decision_validation` et `sp_verifier_conflit_reservation`, vues SQL).
  - Le module Activités d'Abderrahim (`ServiceActivites`, `ServiceReservations`, `LecturesActivites`) exécute des instructions spécifiques à MySQL (`CALL sp_enregistrer_decision_validation(...)`, `NOW()`, `FOR UPDATE`, `GROUP_CONCAT(... SEPARATOR ', ')`) et **ne peut pas fonctionner avec SQLite**.
- **Dans la configuration actuelle du repo GitHub : NON, c'est encore SQLite par défaut.**
  - Sur toutes les branches (`auth-rbac`, `activites-reservations`, `clubs-membres`), `.env.example` et `config/database.php` ont `DB_CONNECTION=sqlite` par défaut, et `phpunit.xml` force `sqlite` (`:memory:`).
  - Tant que `.env` reste sur `sqlite`, seuls les modules Auth/RBAC et Clubs/Membres fonctionnent ; le module Activités reste inactif.

---

## 4. Points de sécurité basiques manquants (relevés dans le code)

| # | Vulnérabilité / Manque | Gravité | Fichier(s) concerné(s) | Risque concret |
|---|---|---|---|---|
| 1 | **Vérification d'email (`MustVerifyEmail`) absente + usurpation de profil `Etudiant`** | **Élevée** | `app/Models/User.php`, `app/Services/Clubs/ServiceMembres.php` | `User` n'implémente pas `MustVerifyEmail`. De plus, `obtenirOuCreerProfilEtudiant()` lie un `Etudiant` par `orWhere('email', $user->email)`. Un attaquant s'inscrivant sur `/register` avec l'email d'un étudiant existant (sans `utilisateur_id`) récupère son profil étudiant et ses adhésions/postes. |
| 2 | **Absence de Rate Limiting sur inscription, reset password et changement de mot de passe** | **Moyenne** | `routes/auth.php` | Seul `/login` (`LoginRequest`) et la vérification d'email ont un `throttle`. `POST /register`, `POST /forgot-password`, `POST /reset-password` et `PUT /password` n'ont aucun `throttle` (création de comptes en masse, spam, brute-force de `current_password`). |
| 3 | **Politique de mot de passe faible par défaut** | **Moyenne** | `app/Providers/AppServiceProvider.php` | `Password::defaults()` n'est pas personnalisé : seule la longueur minimale (8 caractères) est exigée, sans complexité (majuscule, minuscule, chiffre, symbole) ni `uncompromised()`. |
| 4 | **En-têtes de sécurité HTTP manquants** | **Moyenne** | `bootstrap/app.php` | Aucun middleware n'ajoute `X-Frame-Options` / `CSP` (anti-clickjacking / XSS), `X-Content-Type-Options: nosniff`, `Referrer-Policy` ou `Strict-Transport-Security`. |
| 5 | **Bilans PDF exposés publiquement sans contrôle d'accès** | **Moyenne** | `app/Http/Controllers/Activites/EspacePresidentController.php` | Les PDF sont stockés dans le disque `public` (`/storage/bilans/...`) : accessibles par URL directe sans authentification ni vérification de rôle. |
| 6 | **Validation permissive de `photo_url`** | **Moyenne** | `app/Http/Requests/ProfileUpdateRequest.php` | `'photo_url' => ['nullable', 'string', 'max:255']` ne vérifie ni le format `url` ni le protocole (`http://` / `https://`), ouvrant la porte à des URL `javascript:` si affichées dans un lien/image. |
| 7 | **Configuration `.env.example` et sessions non durcies pour la production** | **Moyenne** | `.env.example`, `config/session.php` | `APP_DEBUG=true` par défaut, `SESSION_ENCRYPT=false`, `SESSION_SECURE_COOKIE` non activé (`null`). De plus, `APP_ENV=local` expose les comptes démo sur `/login`. |
| 8 | **Champs sensibles dans `User::$fillable`** | **Faible / Préventive** | `app/Models/User.php` | `role_id` et `est_actif` figurent dans `$fillable` : risque d'escalade de privilèges si un futur contrôleur passe `$request->all()` sans filtrage. |

---

## 5. Plan d'action : Quelle tâche pour quelle personne ?

### Vue synthétique par membre de l'équipe

| Membre | Périmètre principal | Tâches à réaliser maintenant (corrections, intégration & sécurité) |
|---|---|---|
| **Mustapha** | Conception & BDD MySQL (`feature/conception-bdd`) | Aligner le schéma MySQL avec Laravel (`email_verified_at`, tables techniques), intégrer les scripts SQL dans `main` / migration et fournir le jeu de données unifié. |
| **Abdessamad** | Auth, Comptes, RBAC & Sécurité (`feature/auth-rbac`) | Durcir la sécurité de l'authentification (`MustVerifyEmail`, `throttle`, `Password::defaults()`, headers HTTP, validation `photo_url`, `$fillable`, config `.env` / session) et vérifier la compatibilité de `RbacSeeder` avec la base MySQL. |
| **Aissam** | Clubs, Membres, Adhésions & Bureaux (`feature/clubs-membres`) | Sécuriser `ServiceMembres::obtenirOuCreerProfilEtudiant()` (ne pas rattacher sans email vérifié), rejeter côté validation les champs réservés admin dans `PATCH /president/club/{id}` et gérer l'intégration avec la branche principale. |
| **Abderrahim** | Activités, Validations & Salles (`feature/activites-reservations`) | Protéger le téléchargement des bilans PDF (stockage privé + route authentifiée au lieu du disque `public`), nettoyer `SalleController::store()` et documenter/automatiser l'import MySQL pour que `WorkflowActivitesTest` tourne facilement. |
| **Salma** | Front-end React, Dashboard & UI (`feature/frontend`) | Vérifier l'affichage de toutes les pages connectées aux données réelles (notamment KPI / graphiques dashboard avec `v_dashboard_kpi` / `v_stats_activites_par_club`), messages d'erreur/succès et responsive après intégration. |
| **Hamza** | Besoins, Tests fonctionnels & Livrables | Exécuter le plan de recette complet bout-en-bout sur la base MySQL unifiée (les 8 rôles, adhésions, workflow 4 étapes, conflits de salles, tests de sécurité), compiler le rapport final et le PowerPoint. |

---

### Détail des tâches par personne

#### 1. Mustapha — Base de données MySQL (`enset_parauniv_db`)
- **Ajouter la colonne `email_verified_at TIMESTAMP NULL`** dans la table `utilisateurs` de `01_schema.sql` (après `email`) pour supprimer l'incompatibilité avec Laravel et `RbacSeeder`.
- **Inclure les tables techniques Laravel** (`sessions`, `cache`, `cache_locks`, `jobs`, `password_reset_tokens`) ou documenter clairement l'ordre `import SQL → php artisan migrate`.
- **Harmoniser les seeders :** vérifier la cohérence des IDs et comptes entre `03_seed_data.sql`, `RbacSeeder` et `ClubsSeeder` afin qu'on puisse réinitialiser la base MySQL sans erreur de doublon.
- **Porter `database/sql/conception_bdd/`** dans la branche d'intégration commune pour que toute l'équipe y ait accès après un simple `git pull`.

#### 2. Abdessamad — Sécurité Auth, RBAC & Configuration Laravel
- **Activer `MustVerifyEmail` sur `App\Models\User`** (ou bloquer l'accès aux espaces sensibles tant que l'email n'est pas vérifié).
- **Ajouter le Rate Limiting (`throttle`) dans `routes/auth.php`** sur :
  - `POST /register` (ex. `throttle:5,1`)
  - `POST /forgot-password` et `POST /reset-password` (ex. `throttle:5,1`)
  - `PUT /password` (ex. `throttle:6,1`)
- **Renforcer `Password::defaults()` dans `AppServiceProvider::boot()`** (ex. minimum 8–10 caractères, majuscules, minuscules, chiffres et symboles).
- **Ajouter un middleware d'en-têtes de sécurité HTTP** dans `bootstrap/app.php` (`X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`).
- **Valider `photo_url` dans `ProfileUpdateRequest`** avec `'url:http,https'` (ou gérer un upload contrôlé) afin d'empêcher tout schéma `javascript:`.
- **Retirer `role_id` et `est_actif` de `User::$fillable`** et les assigner explicitement dans `UserManagementController` et `RegisteredUserController`.
- **Mettre à jour `.env.example`** : documenter la configuration **MySQL** (`DB_CONNECTION=mysql`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_DATABASE=enset_parauniv_db`, `DB_USERNAME=root`, `DB_PASSWORD=`) et rappeler les paramètres de production (`APP_ENV=production`, `APP_DEBUG=false`, `SESSION_ENCRYPT=true`, `SESSION_SECURE_COOKIE=true`).

#### 3. Aissam — Sécurité & Finalisation du module Clubs/Membres
- **Corriger le rattachement automatique par email dans `ServiceMembres::obtenirOuCreerProfilEtudiant()`** :
  - Ne rattacher un `Etudiant` existant par email que si `$user->hasVerifiedEmail()` est vrai (ou exiger un code CNE/Apogée ou une validation admin), afin d'éviter qu'un utilisateur malveillant ne récupère les droits/adhésions d'un autre étudiant lors de l'inscription.
- **Séparer / durcir la validation de modification de club (`ClubController::update`)** :
  - Lorsqu'un `BUREAU_CLUB` appelle `PATCH /president/club/{id}`, n'accepter que `nom`, `description`, `email_contact` (et refuser explicitement `statut`, `sigle`, `marraine_parrain_id` dès la validation).
- **Corriger `GestionClubsTest`** : utiliser `$this->withoutVite()` (ou documenter `npm run build` obligatoire avant `php artisan test`) pour que les 7/7 tests passent dans tous les environnements.

#### 4. Abderrahim — Sécurité & Intégration du module Activités/Salles
- **Sécuriser l'accès aux bilans PDF (`EspacePresidentController::deposerBilan`)** :
  - Stocker les PDF sur le disque privé (`local` / `private`) au lieu de `public`, et servir le téléchargement via un contrôleur protégé par `auth`, `active` et vérification du rôle/club autorisé (Parrain du club, Bureau du club, ADE, Vie Estudiantine, Administration).
  - Générer un nom de fichier sécurisé et échapper/nettoyer le nom affiché.
- **Corriger `SalleController::store()`** :
  - Utiliser `$d['equipements'] ?? null` et `(bool) ($d['est_disponible'] ?? true)` plutôt que `$d + [...]` qui peut masquer une valeur ou prêter à confusion.
- **Ajouter une migration Laravel (ou commande Artisan d'import SQL)** pour le module 3 si l'équipe souhaite pouvoir lancer `php artisan migrate` sans import manuel préalable sous MySQL.

#### 5. Salma — Vérification Front-End & Tableaux de bord
- **Tester toutes les pages sur la branche intégrée (`feature/clubs-membres`)** : vérifier qu'aucune page ne lit encore `mock.js` au lieu des props Inertia renvoyées par Laravel (notamment les graphiques / KPI globaux du tableau de bord).
- **Vérifier l'UX des messages d'erreur/validation et des modales** :
  - Affichage des erreurs flash (`flash.error`, `flash.success`) lors des conflits de salle, refus avec commentaire obligatoire, candidatures en double, etc.
  - Vérifier le responsive mobile/desktop et la cohérence visuelle sur les nouvelles pages admin (`/admin/utilisateurs`, `/admin/roles-permissions`, `/admin/journal-audit`).

#### 6. Hamza — Recette globale, Tests fonctionnels & Livrables
- **Exécuter un scénario de recette complet sur MySQL (`enset_parauniv_db`)** couvrant :
  1. Inscription d'un étudiant → candidature à un club → validation par le bureau → attribution d'un poste → départ du club (vérifier l'historique).
  2. Proposition d'une activité avec salle → Étape 1 (Parrain) → Étape 2 (ADE + alerte conflit) → Étape 3 (n° boîte) → Confirmation salle + Étape 4 (VD + SG) → Apparition dans `/calendrier` → Dépôt bilan + Visa bilan → `/historique`.
  3. Tests négatifs & sécurité : accès inter-rôles bloqués (`403`), compte désactivé déconnecté automatiquement, tentative de conflit de salle bloquée par le trigger MySQL, verrouillage après 5 tentatives de connexion échouées.
- **Mettre à jour le rapport final et le PowerPoint** avec la version finale validée et les résultats des tests (`php artisan test`).

---

### Action collective immédiate (Git & Environnement)
1. **Fusionner les branches dans `main` (ou `develop`)** dans l'ordre :
   - `feature/conception-bdd` (scripts SQL de Mustapha + ajout `email_verified_at`)
   - `feature/clubs-membres` (qui contient déjà `feature/auth-rbac` + `feature/activites-reservations` + `feature/clubs-membres`)
2. **Basculer `.env` sur MySQL** pour toute l'équipe (`DB_CONNECTION=mysql`, `DB_DATABASE=enset_parauniv_db`), importer les scripts SQL de Mustapha en UTF-8, lancer `php artisan migrate`, `php artisan storage:link` et `npm run build`.
3. **Mettre à jour le dossier local** (`git fetch --all` puis `git checkout main` / `git pull`) pour travailler sur la version complète réunissant le travail des 6 membres.
