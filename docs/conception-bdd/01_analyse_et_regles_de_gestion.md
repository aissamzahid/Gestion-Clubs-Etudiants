# 01 — Analyse des besoins, Règles de gestion et Dictionnaire des données

## 1. Contexte et périmètre fonctionnel

L'application de gestion des activités parauniversitaires de l'**ENSET Mohammedia** centralise la gestion des clubs, de l'ADE (Association Des Étudiants), des membres, des Marraines/Parrains, du workflow de demande et de validation des activités, de la réservation des salles/espaces, des documents/affiches et du tableau de bord décisionnel.

### Correspondance avec les 6 modules de l'équipe
1. **Aissam (Clubs & Membres)** : clubs, adhésions, étudiants, bureaux des clubs, mandats, postes, ADE, Marraines/Parrains, trombinoscopes.
2. **Hamza (Analyse, Documentation & Tests)** : règles de gestion, scénarios de test, compilation du rapport.
3. **Salma (Interface & Tableau de bord)** : indicateurs KPI, graphiques (activités réalisées, budgets/coûts, taux d'occupation des salles).
4. **Mustapha (Conception & Base de données)** : MCD, MLD, MPD, DDL MySQL, contraintes, triggers/vues, jeu de données et requêtes SQL.
5. **Abdessamad (Authentification & Utilisateurs)** : comptes utilisateurs, rôles, permissions (RBAC), sécurité et journal d'audit.
6. **Abderrahim (Activités & Réservations)** : cycle de vie des activités, workflow en 4 étapes, réservation des salles, détection des conflits, calendrier et historique des décisions.

---

## 2. Processus métier des demandes d'activités (4 étapes)

1. **Étape 1 — Avis et validation de la Marraine / du Parrain** :
   - Le club saisit sa demande d'activité (titre, description, dates, budget estimé, imprimé de demande, affiche, besoin éventuel de salle).
   - La Marraine ou le Parrain du club examine et valide (ou refuse / demande modification) la demande et les supports (imprimé, affiche).
2. **Étape 2 — Notification / Avis à l'ADE** :
   - Une fois validée par la Marraine/Parrain, la demande est transmise à l'ADE pour avis et prise de connaissance.
3. **Étape 3 — Dépôt boîte d'activités & Remise papier au Responsable des Activités Parauniversitaires** :
   - La demande est déposée dans la boîte d'activités et le dossier papier est remis au Responsable des Activités Parauniversitaires (Vie Estudiantine).
   - Le responsable vérifie la conformité physique et numérique du dossier et le transmet au Vice-Directeur.
4. **Étape 4 — Réservation des salles & Validation définitive (Vice-Directeur + Secrétaire Générale)** :
   - Le responsable remet la demande et les affiches au **Vice-Directeur « Vie Étudiante, Entrepreneuriat et Inclusion »** qui procède à la réservation des salles/espaces (après vérification d'absence de conflit).
   - La validation définitive requiert l'approbation du **Vice-Directeur** et de la **Secrétaire Générale**.
   - Une fois réalisée, l'activité est clôturée avec son bilan (coût réel, nombre de participants réel) puis archivée pour consultation historique.

---

## 3. Règles de gestion (RG)

### Utilisateurs, Rôles et Sécurité
- **RG01** : Tout utilisateur accédant à la plateforme possède un compte unique identifié par son adresse email et rattaché à un rôle principal (`ADMIN`, `SECRETAIRE_GENERALE`, `VICE_DIRECTEUR`, `RESPONSABLE_VIE_ESTUDIANTINE`, `MARRAINE_PARRAIN`, `MEMBRE_ADE`, `BUREAU_CLUB`, `ETUDIANT`).
- **RG02** : Chaque rôle dispose d'un ensemble de permissions granulaires par module (gestion clubs, validation étape N, réservation salles, consultation tableau de bord, etc.).
- **RG03** : Un étudiant ou une Marraine/Parrain peut être enregistré dans le référentiel sans disposer immédiatement d'un compte de connexion (`utilisateur_id` facultatif).

### Clubs, ADE, Mandats, Membres et Trombinoscopes
- **RG04** : Un club possède un nom unique, un sigle unique et est obligatoirement encadré par une Marraine ou un Parrain.
- **RG05** : Une Marraine ou un Parrain peut encadrer un ou plusieurs clubs.
- **RG06** : Un mandat correspond à une année universitaire (ex. `2025-2026`), avec une date de début antérieure à la date de fin. Un seul mandat est actif à la fois (`est_courant = TRUE`).
- **RG07** : Un étudiant peut adhérer à un ou plusieurs clubs pour un mandat donné, mais ne peut avoir qu'une seule adhésion par couple `(club, mandat)`.
- **RG08** : Le bureau d'un club (pour un mandat donné) est composé d'étudiants occupant chacun un poste défini (`Président`, `Vice-Président`, `Secrétaire Général`, `Trésorier`, etc.).
- **RG09** : Le bureau de l'ADE regroupe des étudiants élus pour un mandat donné avec un poste défini.
- **RG10** : Chaque étudiant possède une photo (`photo_url`) permettant la génération automatique des trombinoscopes de l'ADE et des clubs.

### Activités et Workflow de validation
- **RG11** : Toute activité est proposée par un club pour le mandat courant, possède un code unique (ex. `ACT-2026-0001`), une date de début strictement antérieure ou égale à sa date de fin, un budget estimé positif ou nul.
- **RG12** : Une activité suit strictement l'ordre du workflow : `BROUILLON` → `EN_ATTENTE_PARRAIN` → `VALIDEE_PARRAIN` → `AVIS_ADE_ENVOYE` → `DEPOSEE_BOITE_ACTIVITES` → `TRANSMISE_VICE_DIRECTEUR` → `VALIDEE_DEFINITIVE` → `REALISEE` → `ARCHIVEE` (avec possibilité de `REFUSEE` ou `ANNULEE`).
- **RG13** : Le passage à l'étape 2 (avis ADE) est interdit tant que l'étape 1 (validation Marraine/Parrain) n'est pas validée.
- **RG14** : Le dépôt en boîte d'activités (étape 3) enregistre le numéro de boîte et la confirmation de remise du format papier au Responsable Vie Estudiantine.
- **RG15** : La validation définitive (étape 4) nécessite à la fois la validation du Vice-Directeur et celle de la Secrétaire Générale.
- **RG16** : Chaque décision (validation, avis, refus, demande de révision) est horodatée et conservée dans l'historique des validations (`validations_activite`) avec l'identité du validateur et un commentaire.

### Documents et Affiches
- **RG17** : Une activité peut posséder plusieurs documents associés (`DEMANDE_IMPRIMEE`, `AFFICHE`, `FICHE_TECHNIQUE`, `AUTORISATION_SALLE`, `PV_VALIDATION`, `BILAN_FINAL`).

### Salles et Réservations
- **RG18** : Chaque salle ou espace est identifié par un code unique et possède une capacité d'accueil positive.
- **RG19** : Une activité peut nécessiter une ou plusieurs réservations de salles/espaces sur des créneaux précis (`date_fin > date_debut`).
- **RG20** : **Règle anti-conflit** : Deux réservations confirmées (`CONFIRMEE`) ne peuvent pas se chevaucher sur une même salle (`debut_1 < fin_2` et `fin_1 > debut_2`). Un trigger SGBDR bloque toute insertion ou mise à jour provoquant un chevauchement.
- **RG21** : L'activité réalisée renseigne son coût réel (`cout_reel`) et le nombre de participants réels afin d'alimenter les indicateurs du tableau de bord.
- **RG22** : Les actions critiques (connexions, validations, réservations) sont tracées dans un journal d'audit.

---

## 4. Dictionnaire des données (synthèse des entités principales)

| Entité / Table | Attribut clé | Principaux attributs | Types & Contraintes |
| :--- | :--- | :--- | :--- |
| `roles` | `id` | `code`, `libelle`, `description` | `BIGINT UNSIGNED PK`, `code VARCHAR(50) UNIQUE` |
| `permissions` | `id` | `code`, `module`, `description` | `BIGINT UNSIGNED PK`, `code VARCHAR(80) UNIQUE` |
| `role_permissions` | `(role_id, permission_id)` | — | Clé primaire composite, FK vers `roles` & `permissions` |
| `utilisateurs` | `id` | `role_id`, `nom`, `prenom`, `email`, `mot_de_passe`, `telephone`, `photo_url`, `est_actif`, `derniere_connexion` | `email VARCHAR(150) UNIQUE`, `est_actif TINYINT(1)` |
| `marraines_parrains` | `id` | `utilisateur_id`, `nom`, `prenom`, `email`, `telephone`, `departement`, `grade`, `type_encadrant`, `photo_url` | `type_encadrant ENUM('MARRAINE','PARRAIN')` |
| `etudiants` | `id` | `utilisateur_id`, `cne`, `code_apogee`, `nom`, `prenom`, `email`, `telephone`, `filiere`, `niveau`, `photo_url` | `cne VARCHAR(30) UNIQUE`, `code_apogee VARCHAR(30) UNIQUE` |
| `mandats` | `id` | `libelle`, `date_debut`, `date_fin`, `est_courant` | `libelle VARCHAR(20) UNIQUE`, `CHECK (date_fin > date_debut)` |
| `postes` | `id` | `code`, `libelle`, `niveau_hierarchique`, `portee` | `portee ENUM('CLUB','ADE','COMMUN')` |
| `clubs` | `id` | `marraine_parrain_id`, `nom`, `sigle`, `description`, `logo_url`, `email_contact`, `date_creation`, `statut` | `nom UNIQUE`, `sigle UNIQUE`, `statut ENUM('ACTIF','INACTIF','SUSPENDU')` |
| `adhesions` | `id` | `club_id`, `etudiant_id`, `mandat_id`, `date_adhesion`, `statut` | `UNIQUE(club_id, etudiant_id, mandat_id)` |
| `membres_bureau_club` | `id` | `club_id`, `etudiant_id`, `mandat_id`, `poste_id`, `date_debut`, `date_fin`, `est_actif` | `UNIQUE(club_id, etudiant_id, mandat_id)` |
| `membres_ade` | `id` | `etudiant_id`, `mandat_id`, `poste_id`, `date_debut`, `date_fin`, `est_actif` | `UNIQUE(etudiant_id, mandat_id)` |
| `types_activite` | `id` | `code`, `libelle`, `description` | `code UNIQUE`, `libelle UNIQUE` |
| `activites` | `id` | `code_demande`, `club_id`, `mandat_id`, `type_activite_id`, `soumise_par_id`, `titre`, `description`, `objectif`, `date_debut`, `date_fin`, `nb_participants_estime`, `nb_participants_reel`, `budget_estime`, `cout_reel`, `statut_workflow`, `numero_boite_depot`, `depot_papier_confirme`, `date_depot_papier`, `bilan_activite` | `CHECK (date_fin >= date_debut)`, `CHECK (budget_estime >= 0)` |
| `validations_activite` | `id` | `activite_id`, `etape`, `validateur_id`, `decision`, `commentaire`, `date_decision` | Historique complet des validations 4 étapes |
| `documents_activite` | `id` | `activite_id`, `televerse_par_id`, `type_document`, `titre`, `chemin_fichier`, `format_fichier`, `statut_validation` | Supporte imprimés, affiches, bilans |
| `salles` | `id` | `code_salle`, `nom`, `type_espace`, `batiment`, `capacite`, `equipements`, `est_disponible` | `code_salle UNIQUE`, `CHECK (capacite > 0)` |
| `reservations_salles` | `id` | `activite_id`, `salle_id`, `demandeur_id`, `validee_par_id`, `date_debut`, `date_fin`, `statut`, `motif_refus`, `notes` | `CHECK (date_fin > date_debut)` + Trigger anti-conflit |
| `notifications` | `id` | `utilisateur_id`, `activite_id`, `titre`, `message`, `type_notification`, `est_lu`, `date_lecture` | Suivi temps réel des notifications |
| `journal_audit` | `id` | `utilisateur_id`, `action`, `table_cible`, `enregistrement_id`, `details`, `adresse_ip`, `created_at` | Traçabilité de sécurité |
