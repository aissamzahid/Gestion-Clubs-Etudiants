# Module : Authentification, Comptes, Rôles & Permissions (RBAC)

**Responsable :** Abdessamad  
**Branche :** `feature/auth-rbac`  
**Base de données :** Alignée sur le schéma `enset_parauniv_db` (`roles`, `permissions`, `role_permissions`, `utilisateurs`, `journal_audit`, `notifications`).

---

## 1. Périmètre fonctionnel

Ce module gère :
1. **Connexion & Déconnexion** (`LoginRequest`, `AuthenticatedSessionController`) :
   - Authentification sur la table `utilisateurs` via la colonne `mot_de_passe`.
   - Blocage des comptes désactivés (`est_actif = false`) avec message explicite.
   - Mise à jour automatique de `derniere_connexion`.
   - Journalisation des connexions réussies, échouées, bloquées et des déconnexions dans `journal_audit`.
2. **Inscription & Profils** (`RegisteredUserController`, `ProfileController`, `PasswordController`) :
   - Création de compte étudiant (rôle `ETUDIANT` attribué par défaut) + notification de bienvenue.
   - Consultation et modification du profil (`nom`, `prenom`, `email`, `telephone`), changement de mot de passe et historique personnel d'activité.
3. **Gestion des Comptes, Rôles & Permissions (RBAC)** :
   - **8 rôles métier** : `ADMIN`, `SECRETAIRE_GENERALE`, `VICE_DIRECTEUR`, `RESPONSABLE_VIE_ESTUDIANTINE`, `MARRAINE_PARRAIN`, `MEMBRE_ADE`, `BUREAU_CLUB`, `ETUDIANT`.
   - **12 permissions granulaires** réparties par module (`AUTH`, `CLUBS`, `MEMBRES`, `ACTIVITES`, `VALIDATIONS`, `SALLES`, `DASHBOARD`).
   - Interfaces d'administration dédiées (`/admin/utilisateurs`, `/admin/roles-permissions`, `/admin/journal-audit`).
4. **Contrôle d'accès & Sécurité** :
   - Middlewares enregistrés dans `bootstrap/app.php` : `active`, `role:...`, `permission:...`.
   - Résolution dynamique via Laravel `Gate::before` dans `AppServiceProvider`.
   - Suppression du sélecteur temporaire `[DEV]` dans `AppLayout.jsx` au profit des droits réels issus de la base de données.

---

## 2. Matrice Rôles ↔ Accès

| Rôle (`code`) | Espace d'accueil (`/dashboard`) | Permissions par défaut |
| :--- | :--- | :--- |
| `ADMIN` | `/admin/utilisateurs` | Toutes les permissions |
| `SECRETAIRE_GENERALE` | `/vie-estudiantine/validation` | `activites.valider_4`, `dashboard.view` |
| `VICE_DIRECTEUR` | `/administration/salles` | `activites.valider_4`, `salles.reserver`, `dashboard.view` |
| `RESPONSABLE_VIE_ESTUDIANTINE` | `/vie-estudiantine/validation` | `clubs.crud`, `activites.boite_3`, `salles.reserver`, `dashboard.view` |
| `MARRAINE_PARRAIN` | `/parrain/mon-club` | `activites.valider_1`, `dashboard.view` |
| `MEMBRE_ADE` | `/ade/coordination` | `activites.aviser_2`, `dashboard.view` |
| `BUREAU_CLUB` | `/president/dashboard` | `clubs.crud`, `membres.manage`, `activites.propose`, `dashboard.view` |
| `ETUDIANT` | `/etudiant/mes-clubs` | `dashboard.view` |

---

## 3. Comptes de démonstration (`RbacSeeder`)

Tous les comptes de démonstration utilisent le mot de passe `password` (également cliquables sur `/login` en environnement local) :

| Rôle | Email |
| :--- | :--- |
| `ADMIN` | `admin.sgbdr@enset-media.ac.ma` |
| `SECRETAIRE_GENERALE` | `sg@enset-media.ac.ma` |
| `VICE_DIRECTEUR` | `vd.vie.etudiante@enset-media.ac.ma` |
| `RESPONSABLE_VIE_ESTUDIANTINE` | `resp.parauniv@enset-media.ac.ma` |
| `MARRAINE_PARRAIN` | `n.benmoussa@enset-media.ac.ma` |
| `MEMBRE_ADE` | `ade.president@enset-media.ac.ma` |
| `BUREAU_CLUB` | `aissam.kabbaj@enset-media.ac.ma` |
| `ETUDIANT` | `salma.etudiant@enset-media.ac.ma` |

---

## 4. Intégration pour les autres modules de l'équipe

Dans vos routes (`routes/web.php` ou `routes/api.php`) et contrôleurs :

```php
// Protéger une route par rôle ou permission
Route::middleware(['auth', 'active', 'role:BUREAU_CLUB'])->group(...);
Route::middleware(['auth', 'active', 'permission:activites.valider_1'])->group(...);

// Vérifier côté contrôleur ou Gate
if (! $request->user()->hasPermission('salles.reserver')) {
    abort(403);
}
```

> **Note pour le module Activités (Abderrahim)** : `App\Models\User` expose `role_code` (`$user->role_code`) et `hasRole(...)` / `hasPermission(...)`.

---

## 5. Installation & Tests

```bash
php artisan migrate --seed
npm install && npm run build
php artisan test
```

Tests couverts :
- `tests/Feature/Auth/AuthenticationTest.php` (connexion, mot de passe invalide, compte désactivé bloqué, déconnexion, journal d'audit)
- `tests/Feature/Auth/RegistrationTest.php` (inscription et attribution du rôle `ETUDIANT`)
- `tests/Feature/ProfileTest.php` (consultation, mise à jour profil, suppression compte)
- `tests/Feature/RbacAccessControlTest.php` (isolation stricte des 8 rôles, redirection `/dashboard`, révocation de session si compte désactivé, `Gate`)
- `tests/Feature/Admin/UserManagementTest.php` (CRUD utilisateurs, blocage auto-désactivation admin, synchronisation matrice permissions, création de rôle, consultation audit)
