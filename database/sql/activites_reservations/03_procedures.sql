-- =====================================================================
-- 03_procedures.sql — Workflow des activités et des réservations
-- ---------------------------------------------------------------------
-- Chaque action métier passe par une procédure : l'API Laravel ne fait
-- qu'appeler la procédure (CALL) et renvoyer le résultat.
-- Les procédures positionnent @app_user_id / @app_commentaire pour que
-- le trigger d'historique sache QUI a fait l'action et POURQUOI.
--
-- Conventions des messages d'erreur (SQLSTATE 45000) :
--   'INTROUVABLE: ...' -> 404   |   'CONFLIT: ...' -> 409   |   autre -> 422
--
-- Concurrence : appeler les procédures dans une transaction
-- (DB::transaction côté Laravel) pour que les SELECT ... FOR UPDATE
-- verrouillent réellement les lignes jusqu'au COMMIT.
-- =====================================================================

DELIMITER $$

-- ---------------------------------------------------------------------
-- Soumettre une activité à la validation de la RVE
-- ---------------------------------------------------------------------
DROP PROCEDURE IF EXISTS soumettre_activite $$
CREATE PROCEDURE soumettre_activite(
    IN p_activite_id BIGINT UNSIGNED,
    IN p_user_id     BIGINT UNSIGNED
)
BEGIN
    DECLARE v_statut   VARCHAR(20);
    DECLARE v_debut    DATETIME;
    DECLARE v_lieu     VARCHAR(150);
    DECLARE v_nb_resa  INT;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET @app_user_id = NULL, @app_commentaire = NULL;
        RESIGNAL;
    END;

    SELECT statut, date_debut, lieu_externe INTO v_statut, v_debut, v_lieu
      FROM activites WHERE id = p_activite_id FOR UPDATE;

    IF v_statut IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'INTROUVABLE: activite inexistante';
    END IF;
    IF v_statut NOT IN ('Brouillon', 'A corriger') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Seule une activite en Brouillon ou A corriger peut etre soumise';
    END IF;
    IF v_debut <= NOW() THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Impossible de soumettre une activite dont la date est passee';
    END IF;

    -- Il faut un lieu : soit un lieu externe, soit au moins une salle demandée
    SELECT COUNT(*) INTO v_nb_resa
      FROM reservations
     WHERE activite_id = p_activite_id AND statut IN ('En attente', 'Confirmee');

    IF v_lieu IS NULL AND v_nb_resa = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Reservez une salle ou indiquez un lieu externe avant de soumettre';
    END IF;

    SET @app_user_id = p_user_id, @app_commentaire = 'Soumission a la validation';
    UPDATE activites SET statut = 'Soumise', updated_at = NOW() WHERE id = p_activite_id;
    SET @app_user_id = NULL, @app_commentaire = NULL;
END $$

-- ---------------------------------------------------------------------
-- Décision de la Responsable de la Vie Estudiantine
-- p_decision : 'Validee' | 'Refusee' | 'A corriger'
-- ---------------------------------------------------------------------
DROP PROCEDURE IF EXISTS decider_activite $$
CREATE PROCEDURE decider_activite(
    IN p_activite_id BIGINT UNSIGNED,
    IN p_decideur_id BIGINT UNSIGNED,
    IN p_decision    VARCHAR(20),
    IN p_commentaire TEXT
)
BEGIN
    DECLARE v_statut VARCHAR(20);

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET @app_user_id = NULL, @app_commentaire = NULL;
        RESIGNAL;
    END;

    SELECT statut INTO v_statut FROM activites WHERE id = p_activite_id FOR UPDATE;

    IF v_statut IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'INTROUVABLE: activite inexistante';
    END IF;
    IF v_statut <> 'Soumise' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Seule une activite Soumise peut recevoir une decision';
    END IF;
    IF p_decision NOT IN ('Validee', 'Refusee', 'A corriger') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Decision invalide (Validee, Refusee ou A corriger)';
    END IF;
    IF p_decision <> 'Validee' AND (p_commentaire IS NULL OR TRIM(p_commentaire) = '') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Un commentaire est obligatoire pour un refus ou une demande de correction';
    END IF;

    INSERT INTO decisions (activite_id, decideur_id, decision, commentaire)
    VALUES (p_activite_id, p_decideur_id, p_decision, NULLIF(TRIM(p_commentaire), ''));

    SET @app_user_id = p_decideur_id, @app_commentaire = COALESCE(p_commentaire, 'Activite validee');
    UPDATE activites SET statut = p_decision, updated_at = NOW() WHERE id = p_activite_id;
    SET @app_user_id = NULL, @app_commentaire = NULL;
END $$

-- ---------------------------------------------------------------------
-- Annuler une activité (libère automatiquement ses salles via trigger)
-- ---------------------------------------------------------------------
DROP PROCEDURE IF EXISTS annuler_activite $$
CREATE PROCEDURE annuler_activite(
    IN p_activite_id BIGINT UNSIGNED,
    IN p_user_id     BIGINT UNSIGNED,
    IN p_motif       TEXT
)
BEGIN
    DECLARE v_statut VARCHAR(20);

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET @app_user_id = NULL, @app_commentaire = NULL;
        RESIGNAL;
    END;

    SELECT statut INTO v_statut FROM activites WHERE id = p_activite_id FOR UPDATE;

    IF v_statut IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'INTROUVABLE: activite inexistante';
    END IF;
    IF p_motif IS NULL OR TRIM(p_motif) = '' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Le motif d''annulation est obligatoire';
    END IF;

    SET @app_user_id = p_user_id, @app_commentaire = p_motif;
    UPDATE activites SET statut = 'Annulee', updated_at = NOW() WHERE id = p_activite_id;
    SET @app_user_id = NULL, @app_commentaire = NULL;
END $$

-- ---------------------------------------------------------------------
-- Déclarer une activité réalisée et saisir son bilan
-- ---------------------------------------------------------------------
DROP PROCEDURE IF EXISTS realiser_activite $$
CREATE PROCEDURE realiser_activite(
    IN p_activite_id   BIGINT UNSIGNED,
    IN p_user_id       BIGINT UNSIGNED,
    IN p_nb_reel       INT UNSIGNED,
    IN p_depenses      DECIMAL(10,2),
    IN p_bilan         TEXT
)
BEGIN
    DECLARE v_statut VARCHAR(20);
    DECLARE v_fin    DATETIME;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET @app_user_id = NULL, @app_commentaire = NULL;
        RESIGNAL;
    END;

    SELECT statut, date_fin INTO v_statut, v_fin FROM activites WHERE id = p_activite_id FOR UPDATE;

    IF v_statut IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'INTROUVABLE: activite inexistante';
    END IF;
    IF v_statut <> 'Validee' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Seule une activite Validee peut etre declaree realisee';
    END IF;
    IF v_fin > NOW() THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'L''activite n''est pas encore terminee';
    END IF;
    IF p_bilan IS NULL OR TRIM(p_bilan) = '' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Le bilan est obligatoire';
    END IF;

    SET @app_user_id = p_user_id, @app_commentaire = 'Bilan saisi';
    UPDATE activites
       SET statut = 'Realisee',
           nb_participants_reel = p_nb_reel,
           depenses_reelles     = p_depenses,
           bilan                = p_bilan,
           updated_at           = NOW()
     WHERE id = p_activite_id;
    SET @app_user_id = NULL, @app_commentaire = NULL;
END $$

-- ---------------------------------------------------------------------
-- Archiver une activité réalisée
-- ---------------------------------------------------------------------
DROP PROCEDURE IF EXISTS archiver_activite $$
CREATE PROCEDURE archiver_activite(
    IN p_activite_id BIGINT UNSIGNED,
    IN p_user_id     BIGINT UNSIGNED
)
BEGIN
    DECLARE v_statut VARCHAR(20);

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SET @app_user_id = NULL, @app_commentaire = NULL;
        RESIGNAL;
    END;

    SELECT statut INTO v_statut FROM activites WHERE id = p_activite_id FOR UPDATE;

    IF v_statut IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'INTROUVABLE: activite inexistante';
    END IF;
    IF v_statut <> 'Realisee' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Seule une activite Realisee peut etre archivee';
    END IF;

    SET @app_user_id = p_user_id, @app_commentaire = 'Archivage';
    UPDATE activites SET statut = 'Archivee', updated_at = NOW() WHERE id = p_activite_id;
    SET @app_user_id = NULL, @app_commentaire = NULL;
END $$

-- ---------------------------------------------------------------------
-- Demander la réservation d'une salle pour une activité
-- Renvoie une ligne : reservation_id
-- ---------------------------------------------------------------------
DROP PROCEDURE IF EXISTS reserver_salle $$
CREATE PROCEDURE reserver_salle(
    IN p_activite_id BIGINT UNSIGNED,
    IN p_salle_id    BIGINT UNSIGNED,
    IN p_user_id     BIGINT UNSIGNED,
    IN p_debut       DATETIME,
    IN p_fin         DATETIME
)
BEGIN
    DECLARE v_existe INT;

    SELECT COUNT(*) INTO v_existe FROM activites WHERE id = p_activite_id;
    IF v_existe = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'INTROUVABLE: activite inexistante';
    END IF;

    -- Verrou sur la salle : deux demandes simultanées pour la même salle
    -- sont traitées l'une après l'autre (pas de double réservation).
    SELECT COUNT(*) INTO v_existe FROM salles WHERE id = p_salle_id FOR UPDATE;
    IF v_existe = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'INTROUVABLE: salle inexistante';
    END IF;

    IF p_fin <= p_debut THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La fin du creneau doit etre apres le debut';
    END IF;

    -- Les autres règles (statut, capacité, chevauchement...) sont dans trg_reservations_bi
    INSERT INTO reservations (salle_id, activite_id, demandeur_id, date_debut, date_fin, statut, created_at, updated_at)
    VALUES (p_salle_id, p_activite_id, p_user_id, p_debut, p_fin, 'En attente', NOW(), NOW());

    SELECT LAST_INSERT_ID() AS reservation_id;
END $$

-- ---------------------------------------------------------------------
-- Traitement d'une demande de réservation par l'administration
-- p_decision : 'Confirmee' | 'Refusee'
-- ---------------------------------------------------------------------
DROP PROCEDURE IF EXISTS traiter_reservation $$
CREATE PROCEDURE traiter_reservation(
    IN p_reservation_id BIGINT UNSIGNED,
    IN p_user_id        BIGINT UNSIGNED,
    IN p_decision       VARCHAR(20),
    IN p_motif          TEXT
)
BEGIN
    DECLARE v_statut VARCHAR(20);

    SELECT statut INTO v_statut FROM reservations WHERE id = p_reservation_id FOR UPDATE;

    IF v_statut IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'INTROUVABLE: reservation inexistante';
    END IF;
    IF v_statut <> 'En attente' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Cette reservation a deja ete traitee';
    END IF;
    IF p_decision NOT IN ('Confirmee', 'Refusee') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Decision invalide (Confirmee ou Refusee)';
    END IF;
    IF p_decision = 'Refusee' AND (p_motif IS NULL OR TRIM(p_motif) = '') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Le motif du refus est obligatoire';
    END IF;

    UPDATE reservations
       SET statut          = p_decision,
           motif_refus     = IF(p_decision = 'Refusee', p_motif, NULL),
           traitant_id     = p_user_id,
           date_traitement = NOW(),
           updated_at      = NOW()
     WHERE id = p_reservation_id;
END $$

-- ---------------------------------------------------------------------
-- Annuler une réservation (par le club ou l'administration)
-- ---------------------------------------------------------------------
DROP PROCEDURE IF EXISTS annuler_reservation $$
CREATE PROCEDURE annuler_reservation(
    IN p_reservation_id BIGINT UNSIGNED,
    IN p_user_id        BIGINT UNSIGNED
)
BEGIN
    DECLARE v_statut VARCHAR(20);

    SELECT statut INTO v_statut FROM reservations WHERE id = p_reservation_id FOR UPDATE;

    IF v_statut IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'INTROUVABLE: reservation inexistante';
    END IF;
    IF v_statut NOT IN ('En attente', 'Confirmee') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Seule une reservation En attente ou Confirmee peut etre annulee';
    END IF;

    UPDATE reservations
       SET statut = 'Annulee', traitant_id = p_user_id, date_traitement = NOW(), updated_at = NOW()
     WHERE id = p_reservation_id;
END $$

-- ---------------------------------------------------------------------
-- Salles libres sur un créneau, avec une capacité minimale
-- ---------------------------------------------------------------------
DROP PROCEDURE IF EXISTS salles_disponibles $$
CREATE PROCEDURE salles_disponibles(
    IN p_debut        DATETIME,
    IN p_fin          DATETIME,
    IN p_capacite_min INT UNSIGNED
)
BEGIN
    SELECT s.id, s.nom, s.type_salle, s.capacite, s.localisation
      FROM salles s
     WHERE s.disponible = TRUE
       AND s.capacite >= COALESCE(p_capacite_min, 0)
       AND NOT EXISTS (
            SELECT 1 FROM reservations r
             WHERE r.salle_id = s.id
               AND r.statut IN ('En attente', 'Confirmee')
               AND r.date_debut < p_fin
               AND p_debut < r.date_fin
       )
     ORDER BY s.capacite, s.nom;
END $$

DELIMITER ;
