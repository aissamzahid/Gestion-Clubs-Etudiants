# Module : Activités, validations et réservations de salles

**Responsable :** Abderrahim
**Branche :** `feature/activites-reservations` (basée sur `feature/auth-rbac`)
**Base de données :** schéma `enset_parauniv_db` de Mustapha (`feature/conception-bdd`)

---

## 1. Périmètre

Conformément à la répartition des tâches :

| Tâche | Réalisation |
| :--- | :--- |
| Gestion des activités proposées par les clubs | Formulaire « Proposer une activité », suivi par le bureau, fiche détaillée, annulation, bilan |
| Demandes de validation et décisions associées | Workflow en 4 étapes (Parrain → ADE → Vie Estudiantine → Vice-Directeur + Secrétaire Générale) |
| Réservations des salles et des espaces | Demande de salle par le club, affectation / refus par le Vice-Directeur, ajout de salles |
| Vérification des conflits de réservation | Contrôle avant écriture + triggers SQL de Mustapha ; alertes de chevauchement pour l'ADE et l'administration |
| Calendrier et historique des demandes | Calendrier global, historique des décisions sur chaque fiche, archives des activités réalisées |
| Tests | 48 scénarios sur la base MySQL + tests Laravel `tests/Feature/Activites` |

Le module **n'ajoute aucune table** : il utilise les tables `activites`, `types_activite`, `validations_activite`, `documents_activite`, `salles`, `reservations_salles` ainsi que les procédures `sp_enregistrer_decision_validation`, `sp_verifier_conflit_reservation` et les triggers du fichier `02_triggers_procedures_views.sql`.

---

## 2. Cycle de vie d'une demande

```
BROUILLON → EN_ATTENTE_PARRAIN → VALIDEE_PARRAIN → AVIS_ADE_ENVOYE
          → DEPOSEE_BOITE_ACTIVITES → TRANSMISE_VICE_DIRECTEUR → VALIDEE_DEFINITIVE
          → REALISEE (bilan déposé) → ARCHIVEE (bilan visé par le parrain)
          + REFUSEE (à toute étape)   + ANNULEE (par le club)
```

| Étape | Qui | Page | Décisions possibles |
| :--- | :--- | :--- | :--- |
| Proposition | Bureau du club (`BUREAU_CLUB`) | `/president/nouvelle-activite` | — |
| 1 | Parrain / Marraine du club | `/parrain/mon-club` | Accepter, Modifier (`A_REVOIR`), Refuser |
| 2 | ADE (`MEMBRE_ADE`) | `/ade/coordination` | Valider (`AVISE`), Reporter (`A_REVOIR`), Refuser |
| 3 | Responsable Vie Estudiantine | `/vie-estudiantine/validation` | Transmettre (n° de boîte obligatoire), Refuser |
| 4 | Vice-Directeur **et** Secrétaire Générale | `/vie-estudiantine/validation` | Valider, Refuser |
| Salle | Vice-Directeur / Vie Estudiantine | `/administration/salles` | Confirmer (même salle ou autre), Refuser |
| Bilan | Bureau du club, puis Parrain | `/president/bilan`, `/parrain/mon-club` | Déposer, Viser |

---

## 3. Règles de gestion appliquées

| Règle | Où elle est vérifiée |
| :--- | :--- |
| Code unique `ACT-AAAA-NNNN` (RG11) | `ServiceActivites::genererCode()` sous verrou |
| Date future, fin après début, type existant | `ServiceActivites::proposer()` |
| Ordre strict des étapes (RG12, RG13) | Statut attendu vérifié par le service **et** trigger `trg_activites_workflow_guard` |
| Seul le parrain **du club** valide l'étape 1 ; chaque étape a son rôle | `ServiceActivites::autoriserEtape()` + middlewares `role:` / `permission:` |
| Commentaire obligatoire pour un refus ou une demande de modification | `ServiceActivites::decider()` |
| N° de boîte de dépôt obligatoire à l'étape 3 (RG14) | `ServiceActivites::decider()` |
| Validation définitive = Vice-Directeur **et** Secrétaire Générale (RG15) | procédure `sp_enregistrer_decision_validation` ; une seule décision par validateur |
| Salle confirmée avant le visa du Vice-Directeur | `ServiceActivites::verifierEtape4()` |
| Historique horodaté de chaque décision (RG16) | table `validations_activite` |
| Salle disponible et capacité suffisante | `ServiceReservations::demander()` / `confirmer()` |
| Salle attribuée seulement après les avis Parrain + ADE | `ServiceReservations::STATUTS_CONFIRMABLES` |
| **Aucun chevauchement de réservations confirmées (RG20)** | `ServiceReservations` (message clair) **et** triggers `trg_reservations_no_overlap_*` |
| Refus ou annulation → salles libérées | `ServiceReservations::libererSallesDe()` |
| Bilan seulement après la fin d'une activité validée (RG21) | `ServiceActivites::deposerBilan()` |
| Actions critiques tracées (RG22) | `AuditLogger` d'Abdessamad (`journal_audit`) |

Deux créneaux `[d1, f1)` et `[d2, f2)` se chevauchent si `d1 < f2 AND d2 < f1` : deux réservations bout à bout (10h–12h puis 12h–14h) sont acceptées.

---

## 4. Fichiers

| Fichier | Rôle |
| :--- | :--- |
| `app/Services/Activites/ServiceActivites.php` | Proposition, décisions des 4 étapes, annulation, bilan, archivage |
| `app/Services/Activites/ServiceReservations.php` | Demandes de salle, conflits, confirmation, refus, ajout de salle |
| `app/Services/Activites/LecturesActivites.php` | Requêtes SQL qui alimentent chaque page (props Inertia) |
| `app/Services/Activites/Perimetre.php` | Club du bureau connecté, clubs du parrain, mandat courant |
| `app/Services/Activites/Workflow.php` | Étapes, décisions, libellés et correspondance avec l'interface |
| `app/Services/Activites/Format.php` | Dates en français, montants en MAD |
| `app/Http/Controllers/Activites/*` | 4 contrôleurs + gestion des messages d'erreur |
| `routes/activites.php` | Routes du module (incluses depuis `routes/web.php`) |
| `tests/Feature/Activites/WorkflowActivitesTest.php` | Tests sur la base MySQL |
| Pages React modifiées | `President/NouvelleActivite`, `President/Dashboard`, `President/Bilan`, `Parrain/MonClub`, `Ade/Coordination`, `VieEstudiantine/ValidationFinale`, `VieEstudiantine/Historique`, `Administration/Salles`, `Common/Calendrier`, `Common/FicheActivite`, `Common/Historique` |

Les pages gardent la maquette de Salma : seules la source des données (props au lieu de `mock.js`) et les actions des boutons (requêtes vers Laravel) ont changé.

Les erreurs métier (règle non respectée, ou `SIGNAL SQLSTATE '45000'` levé par un trigger) reviennent sur la page sous forme de message rouge (`flash.error` déjà affiché par `AppLayout`).

---

## 5. Routes ajoutées

| Méthode | URL | Rôle |
| :--- | :--- | :--- |
| POST | `/president/activites` | Bureau du club |
| POST | `/activites/{id}/annuler` | Bureau du club |
| POST | `/president/bilan` | Bureau du club |
| POST | `/parrain/activites/{id}/decision` | Parrain / Marraine |
| POST | `/parrain/activites/{id}/viser-bilan` | Parrain / Marraine |
| POST | `/ade/activites/{id}/avis` | ADE |
| POST | `/vie-estudiantine/activites/{id}/decision` | Resp. Vie Estudiantine, Vice-Directeur, Secrétaire Générale |
| POST | `/administration/salles` | Vice-Directeur, Resp. Vie Estudiantine |
| POST | `/administration/reservations/{id}/confirmer` | Vice-Directeur, Resp. Vie Estudiantine |
| POST | `/administration/reservations/{id}/refuser` | Vice-Directeur, Resp. Vie Estudiantine |

Les routes GET des pages existantes gardent leur URL et leur nom ; elles passent simplement des `fn () => Inertia::render(...)` de `web.php` aux contrôleurs du module. L'ADMIN a accès à tout.

---

## 6. Installation et démonstration

1. Importer la base de Mustapha **en UTF-8** (sinon les accents sont abîmés) :
   ```bash
   mysql -u root --default-character-set=utf8mb4 < database/sql/conception_bdd/01_schema.sql
   mysql -u root --default-character-set=utf8mb4 < database/sql/conception_bdd/02_triggers_procedures_views.sql
   mysql -u root --default-character-set=utf8mb4 < database/sql/conception_bdd/03_seed_data.sql
   ```
2. `.env` : `DB_DATABASE=enset_parauniv_db`, puis `php artisan migrate` (crée les tables techniques : sessions, cache...).
3. `php artisan storage:link` (pour ouvrir les bilans PDF déposés).
4. Comptes de démonstration (mot de passe `password`) :

| Rôle | Email | Ce qu'on peut montrer |
| :--- | :--- | :--- |
| Bureau du club N7-SEC | `aissam.kabbaj@enset-media.ac.ma` | Proposer une activité, suivre la progression |
| Marraine (N7-SEC, CSC) | `n.benmoussa@enset-media.ac.ma` | Étape 1, visa des bilans |
| ADE | `ade.president@enset-media.ac.ma` | Étape 2, alerte de chevauchement |
| Resp. Vie Estudiantine | `resp.parauniv@enset-media.ac.ma` | Étape 3 (n° de boîte) |
| Vice-Directeur | `vd.vie.etudiante@enset-media.ac.ma` | Confirmer la salle, étape 4 |
| Secrétaire Générale | `sg@enset-media.ac.ma` | Étape 4 (validation définitive) |

Scénario conseillé pour la soutenance : proposer une activité dans l'Amphithéâtre → la valider aux étapes 1, 2 et 3 → proposer une deuxième activité au même créneau depuis un autre club (avertissement) → montrer l'alerte de conflit côté ADE et le refus de confirmation côté Vice-Directeur → confirmer la salle → visas VD + SG → l'activité apparaît en vert dans le calendrier.

---

## 7. Tests

```bash
DB_CONNECTION=mysql DB_DATABASE=enset_parauniv_db php artisan test --filter=WorkflowActivitesTest
```

Les tests s'exécutent dans une transaction annulée à la fin : la base n'est pas modifiée. Sur la base SQLite des autres tests (`php artisan test`), ils sont ignorés automatiquement, et les pages du module s'affichent vides au lieu de provoquer une erreur : les tests d'accès d'Abdessamad (`RbacAccessControlTest`) restent valables.

---

## 8. Points d'intégration pour l'équipe

- **Abdessamad** : le `RbacSeeder` écrit `email_verified_at`, colonne absente de la table `utilisateurs` du script de Mustapha. Sur la base de Mustapha, `php artisan db:seed` échoue ; les comptes existent déjà dans `03_seed_data.sql` (même emails, mot de passe `password`). Il faut soit ajouter la colonne au script, soit ne pas lancer ce seeder sur cette base.
- **Aissam** : l'onglet « Membres » de la page Parrain lit la vue `v_trombinoscope_clubs` (lecture seule).
- **Salma** : la vue `v_stats_activites_par_club` et `v_dashboard_kpi` restent disponibles pour le tableau de bord ; le statut des activités suit `Workflow::badge()` (clés de `BadgeStatut`).
- **Hamza** : les règles du tableau de la section 3 et le scénario de la section 6 peuvent servir aux tests fonctionnels.
