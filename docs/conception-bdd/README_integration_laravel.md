# Guide d'intégration Backend (Laravel) & Frontend (React)

Ce document fait le pont entre la base de données MySQL (`enset_parauniv_db`) conçue par **Mustapha** et les modules développés par le reste du groupe.

## 1. Configuration Laravel (`.env`)

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=enset_parauniv_db
DB_USERNAME=root
DB_PASSWORD=
```

> **Note Laravel Auth (`utilisateurs`)** : Dans le modèle `App\Models\User` (ou `Utilisateur`), préciser :
> ```php
> protected $table = 'utilisateurs';
> public function getAuthPassword() {
>     return $this->mot_de_passe;
> }
> ```

---

## 2. Correspondance Tables / Vues par membre de l'équipe

| Membre | Module | Tables & Vues principales à consommer |
| :--- | :--- | :--- |
| **Abdessamad** | Auth & Utilisateurs | `utilisateurs`, `roles`, `permissions`, `role_permissions`, `journal_audit`, `notifications` |
| **Aissam** | Clubs, Membres & ADE | `clubs`, `marraines_parrains`, `etudiants`, `mandats`, `postes`, `adhesions`, `membres_bureau_club`, `membres_ade`, `v_trombinoscope_clubs`, `v_trombinoscope_ade` |
| **Abderrahim** | Activités & Réservations | `types_activite`, `activites`, `validations_activite`, `documents_activite`, `salles`, `reservations_salles`, `v_calendrier_activites`, `v_suivi_validations_activites`, `sp_verifier_conflit_reservation`, `sp_enregistrer_decision_validation` |
| **Salma** | Interfaces & Dashboard | `v_dashboard_kpi`, `v_stats_activites_par_club`, `v_calendrier_activites`, `v_trombinoscope_clubs`, `v_trombinoscope_ade` |
| **Hamza** | Analyse, Doc & Tests | `docs/01_analyse_et_regles_de_gestion.md`, `docs/03_section_rapport_mustapha.md`, `sql/04_requetes_test.sql` |

---

## 3. Appels recommandés depuis Laravel vers les procédures stockées

### Vérifier un conflit de salle avant confirmation (Abderrahim)
```php
$conflits = DB::select('CALL sp_verifier_conflit_reservation(?, ?, ?, ?)', [
    $salleId,
    $dateDebut,
    $dateFin,
    $ignoreReservationId // null à la création
]);
```

### Faire avancer une activité dans les 4 étapes (Abderrahim)
```php
DB::statement('CALL sp_enregistrer_decision_validation(?, ?, ?, ?, ?, ?)', [
    $activiteId,
    $etape,       // ex: 'ETAPE_1_PARRAIN', 'ETAPE_2_ADE', 'ETAPE_3_RESPONSABLE_VE', 'ETAPE_4_VICE_DIRECTEUR', 'ETAPE_4_SECRETAIRE_GENERALE'
    $validateurId,
    $decision,    // 'VALIDEE', 'AVISE', 'REFUSEE', 'A_REVOIR'
    $commentaire,
    $numeroBoite  // utilisé à l'étape 3, sinon null
]);
```
> Si une règle métier est violée (conflit de salle ou saut d'étape), MySQL lève une `QueryException` avec `SQLSTATE 45000` dont le message est directement affichable en toast côté React !
