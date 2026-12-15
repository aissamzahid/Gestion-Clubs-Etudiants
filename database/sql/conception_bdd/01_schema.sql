-- ============================================================================
-- PROJET SGBDR - ENSET Mohammedia (Cycle d'Ingénieur)
-- Application de gestion des activités parauniversitaires
-- Fichier : 01_schema.sql (Modèle Physique de Données - MySQL 8.0+ / MariaDB 10.4+)
-- Auteur  : Mustapha (Tâche 4 : Conception et Base de Données)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `enset_parauniv_db`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE `enset_parauniv_db`;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `journal_audit`;
DROP TABLE IF EXISTS `notifications`;
DROP TABLE IF EXISTS `reservations_salles`;
DROP TABLE IF EXISTS `salles`;
DROP TABLE IF EXISTS `documents_activite`;
DROP TABLE IF EXISTS `validations_activite`;
DROP TABLE IF EXISTS `activites`;
DROP TABLE IF EXISTS `types_activite`;
DROP TABLE IF EXISTS `membres_ade`;
DROP TABLE IF EXISTS `membres_bureau_club`;
DROP TABLE IF EXISTS `adhesions`;
DROP TABLE IF EXISTS `clubs`;
DROP TABLE IF EXISTS `postes`;
DROP TABLE IF EXISTS `mandats`;
DROP TABLE IF EXISTS `etudiants`;
DROP TABLE IF EXISTS `marraines_parrains`;
DROP TABLE IF EXISTS `utilisateurs`;
DROP TABLE IF EXISTS `role_permissions`;
DROP TABLE IF EXISTS `permissions`;
DROP TABLE IF EXISTS `roles`;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================================
-- MODULE 1 : AUTHENTIFICATION, ROLES ET PERMISSIONS (Abdessamad)
-- ============================================================================

CREATE TABLE `roles` (
    `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `code`        VARCHAR(50)     NOT NULL,
    `libelle`     VARCHAR(100)    NOT NULL,
    `description` TEXT            NULL,
    `created_at`  TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`  TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_roles_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `permissions` (
    `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `code`        VARCHAR(80)     NOT NULL,
    `module`      VARCHAR(60)     NOT NULL,
    `description` VARCHAR(255)    NULL,
    `created_at`  TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`  TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_permissions_code` (`code`),
    KEY `idx_permissions_module` (`module`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `role_permissions` (
    `role_id`       BIGINT UNSIGNED NOT NULL,
    `permission_id` BIGINT UNSIGNED NOT NULL,
    PRIMARY KEY (`role_id`, `permission_id`),
    CONSTRAINT `fk_rp_role`
        FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_rp_permission`
        FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `utilisateurs` (
    `id`                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `role_id`             BIGINT UNSIGNED NOT NULL,
    `nom`                 VARCHAR(80)     NOT NULL,
    `prenom`              VARCHAR(80)     NOT NULL,
    `email`               VARCHAR(150)    NOT NULL,
    `mot_de_passe`        VARCHAR(255)    NOT NULL,
    `telephone`           VARCHAR(25)     NULL,
    `photo_url`           VARCHAR(255)    NULL,
    `est_actif`           TINYINT(1)      NOT NULL DEFAULT 1,
    `derniere_connexion`  DATETIME        NULL,
    `remember_token`      VARCHAR(100)    NULL,
    `created_at`          TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`          TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_utilisateurs_email` (`email`),
    KEY `idx_utilisateurs_role` (`role_id`),
    CONSTRAINT `fk_utilisateurs_role`
        FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- MODULE 2 : ACTEURS, CLUBS, ADE, MEMBRES ET MANDATS (Aissam)
-- ============================================================================

CREATE TABLE `marraines_parrains` (
    `id`              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `utilisateur_id`  BIGINT UNSIGNED NULL,
    `nom`             VARCHAR(80)     NOT NULL,
    `prenom`          VARCHAR(80)     NOT NULL,
    `email`           VARCHAR(150)    NOT NULL,
    `telephone`       VARCHAR(25)     NULL,
    `departement`     VARCHAR(120)    NOT NULL,
    `grade`           VARCHAR(80)     NULL,
    `type_encadrant`  ENUM('MARRAINE', 'PARRAIN') NOT NULL,
    `photo_url`       VARCHAR(255)    NULL,
    `created_at`      TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`      TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_mp_email` (`email`),
    UNIQUE KEY `uk_mp_utilisateur` (`utilisateur_id`),
    CONSTRAINT `fk_mp_utilisateur`
        FOREIGN KEY (`utilisateur_id`) REFERENCES `utilisateurs` (`id`)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `etudiants` (
    `id`              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `utilisateur_id`  BIGINT UNSIGNED NULL,
    `cne`             VARCHAR(30)     NOT NULL,
    `code_apogee`     VARCHAR(30)     NOT NULL,
    `nom`             VARCHAR(80)     NOT NULL,
    `prenom`          VARCHAR(80)     NOT NULL,
    `email`           VARCHAR(150)    NOT NULL,
    `telephone`       VARCHAR(25)     NULL,
    `filiere`         VARCHAR(100)    NOT NULL,
    `niveau`          VARCHAR(30)     NOT NULL,
    `photo_url`       VARCHAR(255)    NULL,
    `created_at`      TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`      TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_etudiants_cne` (`cne`),
    UNIQUE KEY `uk_etudiants_apogee` (`code_apogee`),
    UNIQUE KEY `uk_etudiants_email` (`email`),
    UNIQUE KEY `uk_etudiants_utilisateur` (`utilisateur_id`),
    CONSTRAINT `fk_etudiants_utilisateur`
        FOREIGN KEY (`utilisateur_id`) REFERENCES `utilisateurs` (`id`)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `mandats` (
    `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `libelle`     VARCHAR(30)     NOT NULL,
    `date_debut`  DATE            NOT NULL,
    `date_fin`    DATE            NOT NULL,
    `est_courant` TINYINT(1)      NOT NULL DEFAULT 0,
    `created_at`  TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`  TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_mandats_libelle` (`libelle`),
    CONSTRAINT `chk_mandats_dates` CHECK (`date_fin` > `date_debut`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `postes` (
    `id`                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `code`                VARCHAR(40)     NOT NULL,
    `libelle`             VARCHAR(100)    NOT NULL,
    `niveau_hierarchique` SMALLINT UNSIGNED NOT NULL DEFAULT 10,
    `portee`              ENUM('CLUB', 'ADE', 'COMMUN') NOT NULL DEFAULT 'COMMUN',
    `created_at`          TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`          TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_postes_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `clubs` (
    `id`                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `marraine_parrain_id` BIGINT UNSIGNED NOT NULL,
    `nom`                 VARCHAR(120)    NOT NULL,
    `sigle`               VARCHAR(25)     NOT NULL,
    `description`         TEXT            NULL,
    `logo_url`            VARCHAR(255)    NULL,
    `email_contact`       VARCHAR(150)    NULL,
    `date_creation`       DATE            NULL,
    `statut`              ENUM('ACTIF', 'INACTIF', 'SUSPENDU') NOT NULL DEFAULT 'ACTIF',
    `created_at`          TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`          TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_clubs_nom` (`nom`),
    UNIQUE KEY `uk_clubs_sigle` (`sigle`),
    KEY `idx_clubs_marraine_parrain` (`marraine_parrain_id`),
    CONSTRAINT `fk_clubs_marraine_parrain`
        FOREIGN KEY (`marraine_parrain_id`) REFERENCES `marraines_parrains` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `adhesions` (
    `id`            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `club_id`       BIGINT UNSIGNED NOT NULL,
    `etudiant_id`   BIGINT UNSIGNED NOT NULL,
    `mandat_id`     BIGINT UNSIGNED NOT NULL,
    `date_adhesion` DATE            NOT NULL,
    `statut`        ENUM('EN_ATTENTE', 'VALIDEE', 'REFUSEE', 'EXPIREE') NOT NULL DEFAULT 'EN_ATTENTE',
    `created_at`    TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`    TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_adhesion_club_etudiant_mandat` (`club_id`, `etudiant_id`, `mandat_id`),
    KEY `idx_adhesions_etudiant` (`etudiant_id`),
    KEY `idx_adhesions_mandat` (`mandat_id`),
    CONSTRAINT `fk_adhesions_club`
        FOREIGN KEY (`club_id`) REFERENCES `clubs` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_adhesions_etudiant`
        FOREIGN KEY (`etudiant_id`) REFERENCES `etudiants` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_adhesions_mandat`
        FOREIGN KEY (`mandat_id`) REFERENCES `mandats` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `membres_bureau_club` (
    `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `club_id`     BIGINT UNSIGNED NOT NULL,
    `etudiant_id` BIGINT UNSIGNED NOT NULL,
    `mandat_id`   BIGINT UNSIGNED NOT NULL,
    `poste_id`    BIGINT UNSIGNED NOT NULL,
    `date_debut`  DATE            NOT NULL,
    `date_fin`    DATE            NULL,
    `est_actif`   TINYINT(1)      NOT NULL DEFAULT 1,
    `created_at`  TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`  TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_mbc_club_etudiant_mandat` (`club_id`, `etudiant_id`, `mandat_id`),
    KEY `idx_mbc_mandat` (`mandat_id`),
    KEY `idx_mbc_poste` (`poste_id`),
    CONSTRAINT `fk_mbc_club`
        FOREIGN KEY (`club_id`) REFERENCES `clubs` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_mbc_etudiant`
        FOREIGN KEY (`etudiant_id`) REFERENCES `etudiants` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_mbc_mandat`
        FOREIGN KEY (`mandat_id`) REFERENCES `mandats` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_mbc_poste`
        FOREIGN KEY (`poste_id`) REFERENCES `postes` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `chk_mbc_dates` CHECK (`date_fin` IS NULL OR `date_fin` >= `date_debut`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `membres_ade` (
    `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `etudiant_id` BIGINT UNSIGNED NOT NULL,
    `mandat_id`   BIGINT UNSIGNED NOT NULL,
    `poste_id`    BIGINT UNSIGNED NOT NULL,
    `date_debut`  DATE            NOT NULL,
    `date_fin`    DATE            NULL,
    `est_actif`   TINYINT(1)      NOT NULL DEFAULT 1,
    `created_at`  TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`  TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_ade_etudiant_mandat` (`etudiant_id`, `mandat_id`),
    KEY `idx_ade_mandat` (`mandat_id`),
    KEY `idx_ade_poste` (`poste_id`),
    CONSTRAINT `fk_ade_etudiant`
        FOREIGN KEY (`etudiant_id`) REFERENCES `etudiants` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_ade_mandat`
        FOREIGN KEY (`mandat_id`) REFERENCES `mandats` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_ade_poste`
        FOREIGN KEY (`poste_id`) REFERENCES `postes` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `chk_ade_dates` CHECK (`date_fin` IS NULL OR `date_fin` >= `date_debut`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- MODULE 3 : ACTIVITES, WORKFLOW 4 ETAPES, DOCUMENTS & SALLES (Abderrahim)
-- ============================================================================

CREATE TABLE `types_activite` (
    `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `code`        VARCHAR(40)     NOT NULL,
    `libelle`     VARCHAR(100)    NOT NULL,
    `description` TEXT            NULL,
    `created_at`  TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`  TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_types_activite_code` (`code`),
    UNIQUE KEY `uk_types_activite_libelle` (`libelle`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `activites` (
    `id`                     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `code_demande`           VARCHAR(40)     NOT NULL,
    `club_id`                BIGINT UNSIGNED NOT NULL,
    `mandat_id`              BIGINT UNSIGNED NOT NULL,
    `type_activite_id`       BIGINT UNSIGNED NOT NULL,
    `soumise_par_id`         BIGINT UNSIGNED NOT NULL,
    `titre`                  VARCHAR(180)    NOT NULL,
    `description`            TEXT            NOT NULL,
    `objectif`               TEXT            NULL,
    `date_debut`             DATETIME        NOT NULL,
    `date_fin`               DATETIME        NOT NULL,
    `nb_participants_estime` INT UNSIGNED    NOT NULL DEFAULT 0,
    `nb_participants_reel`   INT UNSIGNED    NULL,
    `budget_estime`          DECIMAL(10, 2)  NOT NULL DEFAULT 0.00,
    `cout_reel`              DECIMAL(10, 2)  NULL,
    `statut_workflow`        ENUM(
        'BROUILLON',
        'EN_ATTENTE_PARRAIN',
        'VALIDEE_PARRAIN',
        'AVIS_ADE_ENVOYE',
        'DEPOSEE_BOITE_ACTIVITES',
        'TRANSMISE_VICE_DIRECTEUR',
        'VALIDEE_DEFINITIVE',
        'REFUSEE',
        'ANNULEE',
        'REALISEE',
        'ARCHIVEE'
    ) NOT NULL DEFAULT 'BROUILLON',
    `numero_boite_depot`     VARCHAR(50)     NULL,
    `depot_papier_confirme`  TINYINT(1)      NOT NULL DEFAULT 0,
    `date_depot_papier`      DATETIME        NULL,
    `bilan_activite`         TEXT            NULL,
    `date_soumission`        DATETIME        NULL,
    `created_at`             TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`             TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_activites_code` (`code_demande`),
    KEY `idx_activites_club` (`club_id`),
    KEY `idx_activites_mandat` (`mandat_id`),
    KEY `idx_activites_type` (`type_activite_id`),
    KEY `idx_activites_statut` (`statut_workflow`),
    KEY `idx_activites_dates` (`date_debut`, `date_fin`),
    CONSTRAINT `fk_activites_club`
        FOREIGN KEY (`club_id`) REFERENCES `clubs` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_activites_mandat`
        FOREIGN KEY (`mandat_id`) REFERENCES `mandats` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_activites_type`
        FOREIGN KEY (`type_activite_id`) REFERENCES `types_activite` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_activites_soumise_par`
        FOREIGN KEY (`soumise_par_id`) REFERENCES `utilisateurs` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `chk_activites_dates` CHECK (`date_fin` >= `date_debut`),
    CONSTRAINT `chk_activites_budget` CHECK (`budget_estime` >= 0),
    CONSTRAINT `chk_activites_cout` CHECK (`cout_reel` IS NULL OR `cout_reel` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `validations_activite` (
    `id`            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `activite_id`   BIGINT UNSIGNED NOT NULL,
    `etape`         ENUM(
        'ETAPE_1_PARRAIN',
        'ETAPE_2_ADE',
        'ETAPE_3_RESPONSABLE_VE',
        'ETAPE_4_VICE_DIRECTEUR',
        'ETAPE_4_SECRETAIRE_GENERALE'
    ) NOT NULL,
    `validateur_id` BIGINT UNSIGNED NOT NULL,
    `decision`      ENUM('EN_ATTENTE', 'VALIDEE', 'AVISE', 'REFUSEE', 'A_REVOIR') NOT NULL,
    `commentaire`   TEXT            NULL,
    `date_decision` DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `created_at`    TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`    TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_val_activite_etape` (`activite_id`, `etape`),
    KEY `idx_val_validateur` (`validateur_id`),
    CONSTRAINT `fk_val_activite`
        FOREIGN KEY (`activite_id`) REFERENCES `activites` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_val_validateur`
        FOREIGN KEY (`validateur_id`) REFERENCES `utilisateurs` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `documents_activite` (
    `id`                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `activite_id`       BIGINT UNSIGNED NOT NULL,
    `televerse_par_id`  BIGINT UNSIGNED NOT NULL,
    `type_document`     ENUM(
        'DEMANDE_IMPRIMEE',
        'AFFICHE',
        'FICHE_TECHNIQUE',
        'AUTORISATION_SALLE',
        'PV_VALIDATION',
        'BILAN_FINAL',
        'AUTRE'
    ) NOT NULL,
    `titre`             VARCHAR(150)    NOT NULL,
    `chemin_fichier`    VARCHAR(255)    NOT NULL,
    `format_fichier`    VARCHAR(20)     NOT NULL,
    `statut_validation` ENUM('EN_ATTENTE', 'APPROUVE', 'REJETE') NOT NULL DEFAULT 'EN_ATTENTE',
    `date_depot`        DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `created_at`        TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`        TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_doc_activite` (`activite_id`),
    CONSTRAINT `fk_doc_activite`
        FOREIGN KEY (`activite_id`) REFERENCES `activites` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_doc_utilisateur`
        FOREIGN KEY (`televerse_par_id`) REFERENCES `utilisateurs` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `salles` (
    `id`             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `code_salle`     VARCHAR(40)     NOT NULL,
    `nom`            VARCHAR(120)    NOT NULL,
    `type_espace`    ENUM('AMPHITHEATRE', 'SALLE_CONFERENCE', 'SALLE_COURS', 'TERRAIN_SPORT', 'ESPACE_EXPOSITION', 'AUTRE') NOT NULL,
    `batiment`       VARCHAR(100)    NOT NULL,
    `capacite`       INT UNSIGNED    NOT NULL,
    `equipements`    TEXT            NULL,
    `est_disponible` TINYINT(1)      NOT NULL DEFAULT 1,
    `created_at`     TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`     TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_salles_code` (`code_salle`),
    CONSTRAINT `chk_salles_capacite` CHECK (`capacite` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `reservations_salles` (
    `id`             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `activite_id`    BIGINT UNSIGNED NOT NULL,
    `salle_id`       BIGINT UNSIGNED NOT NULL,
    `demandeur_id`   BIGINT UNSIGNED NOT NULL,
    `validee_par_id` BIGINT UNSIGNED NULL,
    `date_debut`     DATETIME        NOT NULL,
    `date_fin`       DATETIME        NOT NULL,
    `statut`         ENUM('DEMANDEE', 'CONFIRMEE', 'REFUSEE', 'ANNULEE') NOT NULL DEFAULT 'DEMANDEE',
    `motif_refus`    TEXT            NULL,
    `notes`          TEXT            NULL,
    `created_at`     TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`     TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_res_activite` (`activite_id`),
    KEY `idx_res_salle_conflit` (`salle_id`, `statut`, `date_debut`, `date_fin`),
    CONSTRAINT `fk_res_activite`
        FOREIGN KEY (`activite_id`) REFERENCES `activites` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_res_salle`
        FOREIGN KEY (`salle_id`) REFERENCES `salles` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_res_demandeur`
        FOREIGN KEY (`demandeur_id`) REFERENCES `utilisateurs` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_res_validateur`
        FOREIGN KEY (`validee_par_id`) REFERENCES `utilisateurs` (`id`)
        ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT `chk_res_dates` CHECK (`date_fin` > `date_debut`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- MODULE 4 : NOTIFICATIONS ET JOURNAL D'AUDIT (Transverse)
-- ============================================================================

CREATE TABLE `notifications` (
    `id`                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `utilisateur_id`    BIGINT UNSIGNED NOT NULL,
    `activite_id`       BIGINT UNSIGNED NULL,
    `titre`             VARCHAR(150)    NOT NULL,
    `message`           TEXT            NOT NULL,
    `type_notification` ENUM('INFO', 'VALIDATION', 'ALERTE', 'REFUS') NOT NULL DEFAULT 'INFO',
    `est_lu`            TINYINT(1)      NOT NULL DEFAULT 0,
    `date_lecture`      DATETIME        NULL,
    `created_at`        TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`        TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_notif_utilisateur` (`utilisateur_id`, `est_lu`),
    CONSTRAINT `fk_notif_utilisateur`
        FOREIGN KEY (`utilisateur_id`) REFERENCES `utilisateurs` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_notif_activite`
        FOREIGN KEY (`activite_id`) REFERENCES `activites` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `journal_audit` (
    `id`                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `utilisateur_id`    BIGINT UNSIGNED NULL,
    `action`            VARCHAR(80)     NOT NULL,
    `table_cible`       VARCHAR(80)     NOT NULL,
    `enregistrement_id` BIGINT UNSIGNED NULL,
    `details`           TEXT            NULL,
    `adresse_ip`        VARCHAR(45)     NULL,
    `created_at`        TIMESTAMP       NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_audit_utilisateur` (`utilisateur_id`),
    KEY `idx_audit_table` (`table_cible`, `enregistrement_id`),
    CONSTRAINT `fk_audit_utilisateur`
        FOREIGN KEY (`utilisateur_id`) REFERENCES `utilisateurs` (`id`)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
