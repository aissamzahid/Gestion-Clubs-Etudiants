-- =====================================================================
-- 02_triggers.sql — Règles de gestion garanties par la base de données
-- ---------------------------------------------------------------------
-- Les erreurs métier sont levées avec SQLSTATE '45000'.
-- Convention du message (utilisée par l'API pour le code HTTP) :
--   'CONFLIT: ...'  -> 409 Conflict   (chevauchement de réservation)
--   autre message   -> 422            (règle de gestion non respectée)
--
-- Variables de session utilisées (positionnées par les procédures) :
--   @app_user_id      : utilisateur qui fait l'action (pour l'historique)
--   @app_commentaire  : commentaire du changement de statut
--   @app_import = 1   : désactive les contrôles de transition (données de test uniquement)
-- =====================================================================

DELIMITER $$

-- ---------------------------------------------------------------------
-- Procédure utilitaire : détecte un conflit de réservation
-- Deux créneaux [d1, f1) et [d2, f2) se chevauchent si d1 < f2 AND d2 < f1.
-- Seules les réservations actives (En attente, Confirmee) bloquent une salle.
-- ---------------------------------------------------------------------
DROP PROCEDURE IF EXISTS verifier_conflit_reservation $$
CREATE PROCEDURE verifier_conflit_reservation(
    IN p_salle_id   BIGINT UNSIGNED,
    IN p_debut      DATETIME,
    IN p_fin        DATETIME,
    IN p_exclure_id BIGINT UNSIGNED      -- réservation à ignorer (cas d'une modification), NULL sinon
)
BEGIN
    DECLARE v_conflit_id BIGINT UNSIGNED DEFAULT NULL;
    DECLARE v_msg VARCHAR(128);

    SELECT r.id INTO v_conflit_id
    FROM reservations r
    WHERE r.salle_id = p_salle_id
      AND r.statut IN ('En attente', 'Confirmee')
      AND (p_exclure_id IS NULL OR r.id <> p_exclure_id)
      AND r.date_debut < p_fin
      AND p_debut < r.date_fin
    LIMIT 1;

    IF v_conflit_id IS NOT NULL THEN
        SET v_msg = CONCAT('CONFLIT: salle deja reservee sur ce creneau (reservation #', v_conflit_id, ')');
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_msg;
    END IF;
END $$

-- =====================================================================
-- TRIGGERS SUR ACTIVITES
-- =====================================================================

-- Une activité est toujours créée à l'état Brouillon
DROP TRIGGER IF EXISTS trg_activites_bi $$
CREATE TRIGGER trg_activites_bi
BEFORE INSERT ON activites
FOR EACH ROW
BEGIN
    IF COALESCE(@app_import, 0) = 0 AND NEW.statut <> 'Brouillon' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Une activite doit etre creee a l''etat Brouillon';
    END IF;
END $$

-- Contrôle des transitions de statut et des modifications autorisées
DROP TRIGGER IF EXISTS trg_activites_bu $$
CREATE TRIGGER trg_activites_bu
BEFORE UPDATE ON activites
FOR EACH ROW
BEGIN
    DECLARE v_msg VARCHAR(128);

    IF NOT (NEW.statut <=> OLD.statut) THEN
        -- 1) Transition autorisée ?
        IF COALESCE(@app_import, 0) = 0 AND NOT (
               (OLD.statut = 'Brouillon'  AND NEW.statut IN ('Soumise', 'Annulee'))
            OR (OLD.statut = 'A corriger' AND NEW.statut IN ('Soumise', 'Annulee'))
            OR (OLD.statut = 'Soumise'    AND NEW.statut IN ('Validee', 'Refusee', 'A corriger', 'Annulee'))
            OR (OLD.statut = 'Validee'    AND NEW.statut IN ('Realisee', 'Annulee'))
            OR (OLD.statut = 'Realisee'   AND NEW.statut = 'Archivee')
        ) THEN
            SET v_msg = CONCAT('Transition interdite : ', OLD.statut, ' -> ', NEW.statut);
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_msg;
        END IF;

        IF NEW.statut = 'Soumise' THEN
            SET NEW.date_soumission = NOW();
        END IF;

    -- 2) Sans changement de statut : le contenu n'est modifiable qu'en Brouillon / A corriger
    ELSEIF OLD.statut NOT IN ('Brouillon', 'A corriger') AND COALESCE(@app_import, 0) = 0 AND (
           NOT (NEW.titre                 <=> OLD.titre)
        OR NOT (NEW.description           <=> OLD.description)
        OR NOT (NEW.type_activite         <=> OLD.type_activite)
        OR NOT (NEW.date_debut            <=> OLD.date_debut)
        OR NOT (NEW.date_fin              <=> OLD.date_fin)
        OR NOT (NEW.lieu_externe          <=> OLD.lieu_externe)
        OR NOT (NEW.nb_participants_prevu <=> OLD.nb_participants_prevu)
        OR NOT (NEW.budget_prevu          <=> OLD.budget_prevu)
        OR NOT (NEW.club_id               <=> OLD.club_id)
    ) THEN
        SET v_msg = CONCAT('Activite non modifiable a l''etat ', OLD.statut);
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_msg;
    END IF;
END $$

-- Historique : création
DROP TRIGGER IF EXISTS trg_activites_ai $$
CREATE TRIGGER trg_activites_ai
AFTER INSERT ON activites
FOR EACH ROW
BEGIN
    INSERT INTO historique_activites (activite_id, ancien_statut, nouveau_statut, user_id, commentaire)
    VALUES (NEW.id, NULL, NEW.statut, COALESCE(@app_user_id, NEW.createur_id), 'Creation de l''activite');
END $$

-- Historique des changements de statut + annulation automatique des réservations
DROP TRIGGER IF EXISTS trg_activites_au $$
CREATE TRIGGER trg_activites_au
AFTER UPDATE ON activites
FOR EACH ROW
BEGIN
    IF NOT (NEW.statut <=> OLD.statut) THEN
        INSERT INTO historique_activites (activite_id, ancien_statut, nouveau_statut, user_id, commentaire)
        VALUES (NEW.id, OLD.statut, NEW.statut, @app_user_id, @app_commentaire);

        -- Une activité annulée ou refusée libère ses salles
        IF NEW.statut IN ('Annulee', 'Refusee') THEN
            UPDATE reservations
               SET statut = 'Annulee', date_traitement = NOW(), updated_at = NOW()
             WHERE activite_id = NEW.id
               AND statut IN ('En attente', 'Confirmee');
        END IF;
    END IF;
END $$

-- =====================================================================
-- TRIGGERS SUR RESERVATIONS
-- =====================================================================

DROP TRIGGER IF EXISTS trg_reservations_bi $$
CREATE TRIGGER trg_reservations_bi
BEFORE INSERT ON reservations
FOR EACH ROW
BEGIN
    DECLARE v_statut_activite VARCHAR(20);
    DECLARE v_debut_activite  DATETIME;
    DECLARE v_fin_activite    DATETIME;
    DECLARE v_participants    INT UNSIGNED;
    DECLARE v_capacite        INT UNSIGNED;
    DECLARE v_disponible      BOOLEAN;

    IF COALESCE(@app_import, 0) = 0 AND NEW.statut <> 'En attente' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Une reservation doit etre creee a l''etat En attente';
    END IF;

    SELECT statut, date_debut, date_fin, nb_participants_prevu
      INTO v_statut_activite, v_debut_activite, v_fin_activite, v_participants
      FROM activites WHERE id = NEW.activite_id;

    SELECT capacite, disponible INTO v_capacite, v_disponible
      FROM salles WHERE id = NEW.salle_id;

    -- R1 : l'activité doit être encore "vivante"
    IF v_statut_activite NOT IN ('Brouillon', 'Soumise', 'A corriger', 'Validee') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Impossible de reserver une salle pour cette activite (statut)';
    END IF;

    -- R2 : salle en service
    IF v_disponible = FALSE THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Salle hors service';
    END IF;

    -- R3 : capacité suffisante
    IF v_capacite < v_participants THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Capacite de la salle insuffisante pour le nombre de participants prevu';
    END IF;

    -- R4 : le créneau doit être dans les jours de l'activité
    IF NEW.date_debut < DATE(v_debut_activite)
       OR NEW.date_fin > DATE(v_fin_activite) + INTERVAL 1 DAY THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Le creneau reserve doit etre compris dans les jours de l''activite';
    END IF;

    -- R5 : pas de chevauchement
    IF NEW.statut IN ('En attente', 'Confirmee') THEN
        CALL verifier_conflit_reservation(NEW.salle_id, NEW.date_debut, NEW.date_fin, NULL);
    END IF;
END $$

DROP TRIGGER IF EXISTS trg_reservations_bu $$
CREATE TRIGGER trg_reservations_bu
BEFORE UPDATE ON reservations
FOR EACH ROW
BEGIN
    DECLARE v_msg VARCHAR(128);

    -- Transitions autorisées
    IF NOT (NEW.statut <=> OLD.statut) AND COALESCE(@app_import, 0) = 0 AND NOT (
           (OLD.statut = 'En attente' AND NEW.statut IN ('Confirmee', 'Refusee', 'Annulee'))
        OR (OLD.statut = 'Confirmee'  AND NEW.statut = 'Annulee')
    ) THEN
        SET v_msg = CONCAT('Transition de reservation interdite : ', OLD.statut, ' -> ', NEW.statut);
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_msg;
    END IF;

    -- Une réservation traitée ne change plus de salle ni de créneau
    IF OLD.statut <> 'En attente' AND (
           NOT (NEW.salle_id   <=> OLD.salle_id)
        OR NOT (NEW.date_debut <=> OLD.date_debut)
        OR NOT (NEW.date_fin   <=> OLD.date_fin)
    ) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Reservation deja traitee : salle et creneau non modifiables';
    END IF;

    -- Si la réservation reste active et que la salle ou le créneau change : revérifier
    IF NEW.statut IN ('En attente', 'Confirmee') AND (
           NOT (NEW.salle_id   <=> OLD.salle_id)
        OR NOT (NEW.date_debut <=> OLD.date_debut)
        OR NOT (NEW.date_fin   <=> OLD.date_fin)
    ) THEN
        CALL verifier_conflit_reservation(NEW.salle_id, NEW.date_debut, NEW.date_fin, OLD.id);
    END IF;
END $$

DELIMITER ;
