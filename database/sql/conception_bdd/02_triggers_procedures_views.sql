-- ============================================================================
-- PROJET SGBDR - ENSET Mohammedia (Cycle d'Ingénieur)
-- Fichier : 02_triggers_procedures_views.sql
-- Contenu : Contraintes dynamiques (Triggers), Procédures Stockées et Vues SQL
-- Auteur  : Mustapha (Tâche 4 : Conception et Base de Données)
-- ============================================================================

USE `enset_parauniv_db`;

DROP TRIGGER IF EXISTS `trg_reservations_no_overlap_insert`;
DROP TRIGGER IF EXISTS `trg_reservations_no_overlap_update`;
DROP TRIGGER IF EXISTS `trg_activites_workflow_guard`;
DROP PROCEDURE IF EXISTS `sp_verifier_conflit_reservation`;
DROP PROCEDURE IF EXISTS `sp_enregistrer_decision_validation`;
DROP VIEW IF EXISTS `v_trombinoscope_clubs`;
DROP VIEW IF EXISTS `v_trombinoscope_ade`;
DROP VIEW IF EXISTS `v_calendrier_activites`;
DROP VIEW IF EXISTS `v_stats_activites_par_club`;
DROP VIEW IF EXISTS `v_dashboard_kpi`;
DROP VIEW IF EXISTS `v_suivi_validations_activites`;

-- ============================================================================
-- 1. TRIGGERS DE CONTROLE D'INTEGRITE METIER
-- ============================================================================

DELIMITER $$

-- 1.1 Anti-conflit de réservation de salle à l'insertion
CREATE TRIGGER `trg_reservations_no_overlap_insert`
BEFORE INSERT ON `reservations_salles`
FOR EACH ROW
BEGIN
    DECLARE v_salle_dispo TINYINT(1) DEFAULT 0;
    DECLARE v_conflit INT DEFAULT 0;

    SELECT `est_disponible` INTO v_salle_dispo
    FROM `salles`
    WHERE `id` = NEW.`salle_id`;

    IF v_salle_dispo = 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Erreur : La salle sélectionnée est actuellement marquée indisponible.';
    END IF;

    IF NEW.`statut` = 'CONFIRMEE' THEN
        SELECT COUNT(*) INTO v_conflit
        FROM `reservations_salles` r
        WHERE r.`salle_id` = NEW.`salle_id`
          AND r.`statut` = 'CONFIRMEE'
          AND NEW.`date_debut` < r.`date_fin`
          AND NEW.`date_fin` > r.`date_debut`;

        IF v_conflit > 0 THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Conflit de réservation : Cette salle est déjà confirmée sur ce créneau horaire.';
        END IF;
    END IF;
END$$

-- 1.2 Anti-conflit de réservation de salle à la mise à jour
CREATE TRIGGER `trg_reservations_no_overlap_update`
BEFORE UPDATE ON `reservations_salles`
FOR EACH ROW
BEGIN
    DECLARE v_salle_dispo TINYINT(1) DEFAULT 0;
    DECLARE v_conflit INT DEFAULT 0;

    SELECT `est_disponible` INTO v_salle_dispo
    FROM `salles`
    WHERE `id` = NEW.`salle_id`;

    IF NEW.`statut` = 'CONFIRMEE' AND v_salle_dispo = 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Erreur : Impossible de confirmer sur une salle indisponible.';
    END IF;

    IF NEW.`statut` = 'CONFIRMEE' THEN
        SELECT COUNT(*) INTO v_conflit
        FROM `reservations_salles` r
        WHERE r.`salle_id` = NEW.`salle_id`
          AND r.`id` <> NEW.`id`
          AND r.`statut` = 'CONFIRMEE'
          AND NEW.`date_debut` < r.`date_fin`
          AND NEW.`date_fin` > r.`date_debut`;

        IF v_conflit > 0 THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Conflit de réservation : Chevauchement détecté avec une autre réservation confirmée.';
        END IF;
    END IF;
END$$

-- 1.3 Garde-fou sur l'ordre strict des 4 étapes du workflow d'une activité (RG12, RG13)
CREATE TRIGGER `trg_activites_workflow_guard`
BEFORE UPDATE ON `activites`
FOR EACH ROW
BEGIN
    IF NEW.`statut_workflow` <> OLD.`statut_workflow` THEN
        IF NEW.`statut_workflow` = 'AVIS_ADE_ENVOYE'
           AND OLD.`statut_workflow` <> 'VALIDEE_PARRAIN' THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Workflow invalide : L avis à l ADE requiert la validation préalable de la Marraine ou du Parrain.';
        END IF;

        IF NEW.`statut_workflow` = 'DEPOSEE_BOITE_ACTIVITES'
           AND OLD.`statut_workflow` <> 'AVIS_ADE_ENVOYE' THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Workflow invalide : Le dépôt en boîte d activités requiert l étape d avis à l ADE.';
        END IF;

        IF NEW.`statut_workflow` = 'TRANSMISE_VICE_DIRECTEUR'
           AND (OLD.`statut_workflow` <> 'DEPOSEE_BOITE_ACTIVITES' OR NEW.`depot_papier_confirme` = 0) THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Workflow invalide : Le format papier doit être confirmé au Responsable avant transmission au Vice-Directeur.';
        END IF;

        IF NEW.`statut_workflow` = 'VALIDEE_DEFINITIVE'
           AND OLD.`statut_workflow` <> 'TRANSMISE_VICE_DIRECTEUR' THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Workflow invalide : La validation définitive requiert la transmission préalable au Vice-Directeur.';
        END IF;
    END IF;
END$$

-- ============================================================================
-- 2. PROCEDURES STOCKEES METIER
-- ============================================================================

-- 2.1 Vérifier les conflits potentiels avant réservation (module Abderrahim)
CREATE PROCEDURE `sp_verifier_conflit_reservation`(
    IN p_salle_id      BIGINT UNSIGNED,
    IN p_date_debut    DATETIME,
    IN p_date_fin      DATETIME,
    IN p_ignore_res_id BIGINT UNSIGNED
)
BEGIN
    SELECT
        r.`id`           AS reservation_id,
        r.`activite_id`,
        a.`code_demande`,
        a.`titre`        AS activite_titre,
        c.`sigle`        AS club_sigle,
        r.`date_debut`,
        r.`date_fin`,
        r.`statut`
    FROM `reservations_salles` r
    INNER JOIN `activites` a ON a.`id` = r.`activite_id`
    INNER JOIN `clubs` c     ON c.`id` = a.`club_id`
    WHERE r.`salle_id` = p_salle_id
      AND r.`statut` IN ('DEMANDEE', 'CONFIRMEE')
      AND (p_ignore_res_id IS NULL OR r.`id` <> p_ignore_res_id)
      AND p_date_debut < r.`date_fin`
      AND p_date_fin   > r.`date_debut`
    ORDER BY r.`date_debut` ASC;
END$$

-- 2.2 Enregistrer une décision et faire progresser le workflow automatiquement
CREATE PROCEDURE `sp_enregistrer_decision_validation`(
    IN p_activite_id   BIGINT UNSIGNED,
    IN p_etape         VARCHAR(40),
    IN p_validateur_id BIGINT UNSIGNED,
    IN p_decision      VARCHAR(20),
    IN p_commentaire   TEXT,
    IN p_numero_boite  VARCHAR(50)
)
BEGIN
    DECLARE v_vd_ok INT DEFAULT 0;
    DECLARE v_sg_ok INT DEFAULT 0;

    INSERT INTO `validations_activite` (`activite_id`, `etape`, `validateur_id`, `decision`, `commentaire`, `date_decision`)
    VALUES (p_activite_id, p_etape, p_validateur_id, p_decision, p_commentaire, NOW());

    IF p_decision = 'REFUSEE' THEN
        UPDATE `activites`
        SET `statut_workflow` = 'REFUSEE'
        WHERE `id` = p_activite_id;

    ELSEIF p_decision = 'A_REVOIR' THEN
        UPDATE `activites`
        SET `statut_workflow` = 'EN_ATTENTE_PARRAIN'
        WHERE `id` = p_activite_id;

    ELSEIF p_etape = 'ETAPE_1_PARRAIN' AND p_decision = 'VALIDEE' THEN
        UPDATE `activites`
        SET `statut_workflow` = 'VALIDEE_PARRAIN'
        WHERE `id` = p_activite_id;

    ELSEIF p_etape = 'ETAPE_2_ADE' AND p_decision IN ('AVISE', 'VALIDEE') THEN
        UPDATE `activites`
        SET `statut_workflow` = 'AVIS_ADE_ENVOYE'
        WHERE `id` = p_activite_id;

    ELSEIF p_etape = 'ETAPE_3_RESPONSABLE_VE' AND p_decision = 'VALIDEE' THEN
        UPDATE `activites`
        SET `statut_workflow`      = 'DEPOSEE_BOITE_ACTIVITES',
            `numero_boite_depot`   = COALESCE(p_numero_boite, `numero_boite_depot`),
            `depot_papier_confirme` = 1,
            `date_depot_papier`    = COALESCE(`date_depot_papier`, NOW())
        WHERE `id` = p_activite_id;

        UPDATE `activites`
        SET `statut_workflow` = 'TRANSMISE_VICE_DIRECTEUR'
        WHERE `id` = p_activite_id;

    ELSEIF p_etape IN ('ETAPE_4_VICE_DIRECTEUR', 'ETAPE_4_SECRETAIRE_GENERALE') AND p_decision = 'VALIDEE' THEN
        SELECT COUNT(*) INTO v_vd_ok
        FROM `validations_activite`
        WHERE `activite_id` = p_activite_id
          AND `etape` = 'ETAPE_4_VICE_DIRECTEUR'
          AND `decision` = 'VALIDEE';

        SELECT COUNT(*) INTO v_sg_ok
        FROM `validations_activite`
        WHERE `activite_id` = p_activite_id
          AND `etape` = 'ETAPE_4_SECRETAIRE_GENERALE'
          AND `decision` = 'VALIDEE';

        -- Validation définitive uniquement si Vice-Directeur ET Secrétaire Générale ont validé
        IF v_vd_ok > 0 AND v_sg_ok > 0 THEN
            UPDATE `activites`
            SET `statut_workflow` = 'VALIDEE_DEFINITIVE'
            WHERE `id` = p_activite_id;
        END IF;
    END IF;
END$$

DELIMITER ;

-- ============================================================================
-- 3. VUES SQL POUR TROMBINOSCOPES, CALENDRIER ET TABLEAU DE BORD (Salma / Aissam)
-- ============================================================================

-- 3.1 Trombinoscope des bureaux des clubs
CREATE VIEW `v_trombinoscope_clubs` AS
SELECT
    c.`id`                  AS club_id,
    c.`nom`                 AS club_nom,
    c.`sigle`               AS club_sigle,
    c.`logo_url`            AS club_logo,
    m.`libelle`             AS mandat,
    p.`libelle`             AS poste,
    p.`niveau_hierarchique`,
    e.`id`                  AS etudiant_id,
    e.`nom`,
    e.`prenom`,
    e.`filiere`,
    e.`niveau`,
    e.`email`,
    e.`photo_url`,
    mbc.`est_actif`
FROM `membres_bureau_club` mbc
INNER JOIN `clubs` c      ON c.`id` = mbc.`club_id`
INNER JOIN `etudiants` e  ON e.`id` = mbc.`etudiant_id`
INNER JOIN `postes` p     ON p.`id` = mbc.`poste_id`
INNER JOIN `mandats` m    ON m.`id` = mbc.`mandat_id`
ORDER BY c.`nom`, p.`niveau_hierarchique`, e.`nom`;

-- 3.2 Trombinoscope de l'ADE
CREATE VIEW `v_trombinoscope_ade` AS
SELECT
    m.`libelle`             AS mandat,
    p.`libelle`             AS poste,
    p.`niveau_hierarchique`,
    e.`id`                  AS etudiant_id,
    e.`nom`,
    e.`prenom`,
    e.`filiere`,
    e.`niveau`,
    e.`email`,
    e.`telephone`,
    e.`photo_url`,
    ma.`est_actif`
FROM `membres_ade` ma
INNER JOIN `etudiants` e ON e.`id` = ma.`etudiant_id`
INNER JOIN `postes` p    ON p.`id` = ma.`poste_id`
INNER JOIN `mandats` m   ON m.`id` = ma.`mandat_id`
ORDER BY p.`niveau_hierarchique`, e.`nom`;

-- 3.3 Calendrier global des activités et réservations de salles
CREATE VIEW `v_calendrier_activites` AS
SELECT
    a.`id`              AS activite_id,
    a.`code_demande`,
    a.`titre`,
    ta.`libelle`        AS type_activite,
    c.`sigle`           AS club_sigle,
    c.`nom`             AS club_nom,
    a.`date_debut`      AS activite_debut,
    a.`date_fin`        AS activite_fin,
    a.`statut_workflow`,
    s.`code_salle`,
    s.`nom`             AS salle_nom,
    s.`batiment`,
    rs.`date_debut`     AS reservation_debut,
    rs.`date_fin`       AS reservation_fin,
    rs.`statut`         AS statut_reservation
FROM `activites` a
INNER JOIN `clubs` c           ON c.`id` = a.`club_id`
INNER JOIN `types_activite` ta ON ta.`id` = a.`type_activite_id`
LEFT JOIN `reservations_salles` rs ON rs.`activite_id` = a.`id`
LEFT JOIN `salles` s               ON s.`id` = rs.`salle_id`;

-- 3.4 Statistiques par club (Tableau de bord Salma)
CREATE VIEW `v_stats_activites_par_club` AS
SELECT
    c.`id`    AS club_id,
    c.`sigle`,
    c.`nom`   AS club_nom,
    COUNT(a.`id`) AS total_demandes,
    SUM(CASE WHEN a.`statut_workflow` IN ('VALIDEE_DEFINITIVE', 'REALISEE', 'ARCHIVEE') THEN 1 ELSE 0 END) AS nb_validees,
    SUM(CASE WHEN a.`statut_workflow` IN ('REALISEE', 'ARCHIVEE') THEN 1 ELSE 0 END) AS nb_realisees,
    SUM(CASE WHEN a.`statut_workflow` = 'REFUSEE' THEN 1 ELSE 0 END) AS nb_refusees,
    COALESCE(SUM(a.`budget_estime`), 0.00) AS total_budget_estime,
    COALESCE(SUM(a.`cout_reel`), 0.00)     AS total_cout_reel,
    COALESCE(SUM(a.`nb_participants_reel`), 0) AS total_participants_reels
FROM `clubs` c
LEFT JOIN `activites` a ON a.`club_id` = c.`id`
GROUP BY c.`id`, c.`sigle`, c.`nom`;

-- 3.5 KPI globaux pour le tableau de bord
CREATE VIEW `v_dashboard_kpi` AS
SELECT
    (SELECT COUNT(*) FROM `clubs` WHERE `statut` = 'ACTIF') AS clubs_actifs,
    (SELECT COUNT(*) FROM `adhesions` adh INNER JOIN `mandats` m ON m.`id` = adh.`mandat_id` WHERE m.`est_courant` = 1 AND adh.`statut` = 'VALIDEE') AS total_adherents_courants,
    (SELECT COUNT(*) FROM `activites`) AS total_activites,
    (SELECT COUNT(*) FROM `activites` WHERE `statut_workflow` IN ('EN_ATTENTE_PARRAIN','VALIDEE_PARRAIN','AVIS_ADE_ENVOYE','DEPOSEE_BOITE_ACTIVITES','TRANSMISE_VICE_DIRECTEUR')) AS activites_en_cours_validation,
    (SELECT COUNT(*) FROM `activites` WHERE `statut_workflow` IN ('REALISEE', 'ARCHIVEE')) AS activites_realisees,
    (SELECT COALESCE(SUM(`budget_estime`), 0.00) FROM `activites`) AS budget_estime_global,
    (SELECT COALESCE(SUM(`cout_reel`), 0.00) FROM `activites` WHERE `statut_workflow` IN ('REALISEE', 'ARCHIVEE')) AS cout_reel_global,
    (SELECT COUNT(*) FROM `reservations_salles` WHERE `statut` = 'CONFIRMEE') AS reservations_confirmees;

-- 3.6 Suivi détaillé du workflow et de l'historique des validations
CREATE VIEW `v_suivi_validations_activites` AS
SELECT
    a.`code_demande`,
    a.`titre`,
    c.`sigle`        AS club_sigle,
    a.`statut_workflow`,
    va.`etape`,
    va.`decision`,
    CONCAT(u.`prenom`, ' ', u.`nom`) AS validateur,
    r.`libelle`      AS role_validateur,
    va.`commentaire`,
    va.`date_decision`
FROM `validations_activite` va
INNER JOIN `activites` a    ON a.`id` = va.`activite_id`
INNER JOIN `clubs` c        ON c.`id` = a.`club_id`
INNER JOIN `utilisateurs` u ON u.`id` = va.`validateur_id`
INNER JOIN `roles` r        ON r.`id` = u.`role_id`
ORDER BY a.`code_demande`, va.`date_decision`;
