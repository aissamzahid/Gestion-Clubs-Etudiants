# Projet SGBDR — Gestion des Activités Parauniversitaires (ENSET Mohammedia)

> **Tâche 4 : Mustapha – Conception et Base de Données (MySQL + Laravel / React)**  
> Module : SGBDR (Cycle d'Ingénieur) — Encadré par Pre N. BENMOUSSA

Ce dossier contient l'ensemble complet des livrables de conception et d'implémentation de la base de données **MySQL** pour l'application de gestion des activités parauniversitaires, conçu pour être compatible avec le backend **Laravel** et le frontend **React** de l'équipe.

## Arborescence du projet

- `docs/`
  - [`01_analyse_et_regles_de_gestion.md`](docs/01_analyse_et_regles_de_gestion.md) — Analyse du cahier des charges, processus en 4 étapes, règles de gestion (`RG01` à `RG24`) et dictionnaire des données complet.
  - [`02_mcd_mld_mpd.md`](docs/02_mcd_mld_mpd.md) — Modèle Conceptuel de Données (MCD), Modèle Logique de Données (MLD en 3FN) et Modèle Physique de Données (MPD MySQL/InnoDB).
  - [`03_section_rapport_mustapha.md`](docs/03_section_rapport_mustapha.md) — Partie complète rédigée pour le rapport final (à transmettre à Hamza pour compilation).
- `sql/`
  - [`01_schema.sql`](sql/01_schema.sql) — Script DDL de création de la base `enset_parauniv_db`, des 19 tables, clés primaires, clés étrangères, index et contraintes `CHECK` / `UNIQUE`.
  - [`02_triggers_procedures_views.sql`](sql/02_triggers_procedures_views.sql) — Triggers (anti-conflit de réservation de salle, suivi workflow), procédures stockées et vues SQL (trombinoscopes, calendrier, KPIs tableau de bord).
  - [`03_seed_data.sql`](sql/03_seed_data.sql) — Jeu de données de test réaliste couvrant tous les acteurs et étapes du workflow.
  - [`04_requetes_test.sql`](sql/04_requetes_test.sql) — Requêtes SQL de vérification fonctionnelle, de détection de conflits, de statistiques et de tests des contraintes.
- `laravel/`
  - [`README_integration_laravel.md`](laravel/README_integration_laravel.md) — Guide d'intégration de la base MySQL avec Laravel (Eloquent, Auth, RBAC) et répartition pour les 6 membres de l'équipe.

## Ordre d'exécution des scripts SQL (MySQL 8.0+ / MariaDB 10.4+)

1. Ouvrir XAMPP (démarrer MySQL) ou votre client MySQL (`phpMyAdmin`, `MySQL Workbench`, `DBeaver`, ou CLI).
2. Exécuter les scripts dans l'ordre exact :
   ```sql
   SOURCE sql/01_schema.sql;
   SOURCE sql/02_triggers_procedures_views.sql;
   SOURCE sql/03_seed_data.sql;
   ```
3. Vérifier le fonctionnement avec les requêtes de test :
   ```sql
   SOURCE sql/04_requetes_test.sql;
   ```
