# Chapitre : Conception et Modélisation de la Base de Données

*(Contribution rédigée par **Mustapha** — Tâche 4 : Conception et Base de Données, à intégrer au rapport final)*

---

## 1. Introduction et méthodologie adoptée

Dans le cadre du module **SGBDR (Cycle d'Ingénieur — ENSET Mohammedia)**, la conception de la base de données de l'application de gestion des activités parauniversitaires repose sur la méthode **Merise**. Cette approche permet de séparer clairement l'analyse conceptuelle du système d'information de son implémentation technique sous **MySQL (moteur InnoDB)**, tout en garantissant l'intégration fluide avec l'architecture applicative **Laravel (Backend API)** et **React (Frontend)**.

La démarche de conception s'est déroulée en quatre phases :
1. **Recueil et formalisation des règles de gestion** issues du cahier des charges et du circuit administratif réel (Marraine/Parrain, ADE, Boîte d'activités / Responsable de la Vie Estudiantine, Vice-Directeur et Secrétaire Générale).
2. **Élaboration du Modèle Conceptuel de Données (MCD)** identifiant les entités, leurs propriétés et leurs cardinalités.
3. **Transformation en Modèle Logique de Données (MLD)** normalisé jusqu'en **Troisième Forme Normale (3FN)** pour éliminer toute redondance et anomalie de mise à jour.
4. **Implémentation du Modèle Physique de Données (MPD)** intégrant contraintes statiques (`PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `CHECK`), indexation ciblée, triggers, procédures stockées et vues analytiques.

---

## 2. Choix techniques du SGBDR

| Critère | Choix retenu | Justification |
| :--- | :--- | :--- |
| **SGBDR** | MySQL 8.0+ / MariaDB 10.4+ | Compatibilité native avec Laravel Eloquent, fiabilité, performances en lecture/écriture |
| **Moteur de stockage** | `InnoDB` | Support des transactions ACID, verrouillage au niveau ligne et intégrité référentielle stricte |
| **Encodage** | `utf8mb4` / `utf8mb4_unicode_ci` | Prise en charge complète des caractères accentués français et symboles Unicode |
| **Clés primaires** | `BIGINT UNSIGNED AUTO_INCREMENT` | Standard Laravel facilitant les relations Eloquent et la scalabilité |
| **Horodatage** | `created_at` / `updated_at` | Suivi temporel automatique et intégration directe aux modèles Laravel |

---

## 3. Architecture des données par domaine fonctionnel

La base `enset_parauniv_db` est structurée autour de **20 tables** réparties en quatre domaines cohérents :

1. **Sécurité et contrôle d'accès (RBAC)** : `roles`, `permissions`, `role_permissions`, `utilisateurs`.  
   Ce socle permet de distinguer précisément les droits de chaque acteur institutionnel : Secrétaire Générale, Vice-Directeur, Responsable de la Vie Estudiantine, Marraine/Parrain, Membre ADE, Bureau de Club et Étudiant.
2. **Organisations, mandats et trombinoscopes** : `marraines_parrains`, `etudiants`, `mandats`, `postes`, `clubs`, `adhesions`, `membres_bureau_club`, `membres_ade`.  
   La séparation entre la fiche référentielle (`etudiants`, `marraines_parrains`) et le compte applicatif (`utilisateurs`) autorise le recensement de tous les membres et la génération des trombinoscopes (ADE et clubs) même avant l'activation de leur compte.
3. **Activités, circuit de validation en 4 étapes et logistique** : `types_activite`, `activites`, `validations_activite`, `documents_activite`, `salles`, `reservations_salles`.  
   La table `validations_activite` conserve l'historique complet et horodaté de chaque décision le long des quatre étapes du processus administratif, tandis que `documents_activite` centralise imprimés, affiches et bilans.
4. **Supervision et traçabilité** : `notifications`, `journal_audit`.

---

## 4. Contraintes d'intégrité et logique embarquée (SGBDR)

Au-delà des clés primaires et étrangères, plusieurs mécanismes garantissent la cohérence des données directement au niveau du SGBDR :

- **Contraintes de domaine (`CHECK` et `ENUM`)** :
  - Vérification chronologique des périodes : `date_fin > date_debut` sur `mandats` et `reservations_salles`, et `date_fin >= date_debut` sur `activites`.
  - Contrôle de positivité : `capacite > 0` sur `salles`, `budget_estime >= 0` et `cout_reel >= 0` sur `activites`.
- **Contraintes d'unicité (`UNIQUE`)** :
  - Unicité des adhésions par triplet `(club_id, etudiant_id, mandat_id)`, unicité du code de demande d'activité (`code_demande`), du code de salle (`code_salle`) et de l'email utilisateur.
- **Triggers SQL** :
  - `trg_reservations_no_overlap_insert` et `trg_reservations_no_overlap_update` : empêchent formellement tout chevauchement horaire de deux réservations confirmées (`CONFIRMEE`) sur une même salle (`NEW.date_debut < r.date_fin AND NEW.date_fin > r.date_debut`) ainsi que la réservation d'une salle indisponible.
  - `trg_activites_workflow_guard` : interdit le contournement des étapes réglementaires (par exemple, l'envoi à l'ADE avant la validation de la Marraine/du Parrain, ou la validation définitive avant le dépôt papier et la transmission au Vice-Directeur).
- **Procédures stockées et Vues** :
  - `sp_verifier_conflit_reservation` : détecte en amont les créneaux en conflit pour une salle donnée.
  - `sp_enregistrer_decision_validation` : enregistre la décision dans l'historique et met à jour le statut global, en exigeant la double approbation du **Vice-Directeur** et de la **Secrétaire Générale** pour atteindre `VALIDEE_DEFINITIVE`.
  - **6 vues analytiques** (`v_trombinoscope_clubs`, `v_trombinoscope_ade`, `v_calendrier_activites`, `v_stats_activites_par_club`, `v_dashboard_kpi`, `v_suivi_validations_activites`) alimentent directement les interfaces React et le tableau de bord.

---

## 5. Jeu de données et validation SQL

Un jeu de données représentatif de l'ENSET Mohammedia a été élaboré (`03_seed_data.sql`) incluant 8 rôles, 10 permissions, 12 utilisateurs, 3 clubs, le bureau ADE, 4 salles/espaces et 5 activités couvrant tous les états possibles (réalisée avec bilan financier, validée définitive, en attente étape 4, validée étape 1 et refusée).

Les tests d'exécution (`04_requetes_test.sql`) valident :
- Les jointures RBAC et l'extraction des trombinoscopes ;
- La détection positive et négative des conflits de salles via `sp_verifier_conflit_reservation` ;
- La progression automatisée du workflow via `sp_enregistrer_decision_validation` ;
- Le rejet effectif par les triggers et contraintes `CHECK` des insertions invalides (chevauchement de créneau, saut d'étape, dates incohérentes).

---

## 6. Conclusion de la partie conception

La base de données conçue répond fidèlement aux exigences fonctionnelles et administratives du cahier des charges. Sa normalisation en 3FN, l'encapsulation des règles critiques dans des triggers et procédures stockées MySQL, ainsi que les vues dédiées offrent un socle fiable, sécurisé et immédiatement exploitable par les modules Laravel et React de l'équipe.
