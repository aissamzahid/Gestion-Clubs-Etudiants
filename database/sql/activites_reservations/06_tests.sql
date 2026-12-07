-- =====================================================================
-- 06_tests.sql — Tests automatiques des règles de gestion
-- À lancer sur une base de TEST après 00 -> 05 :
--   mysql -u root clubs_test < 06_tests.sql
-- Chaque test affiche PASS ou FAIL. Le résumé final doit afficher 0 FAIL.
-- =====================================================================

DROP TABLE IF EXISTS t_resultats;
CREATE TEMPORARY TABLE t_resultats (
    num      INT AUTO_INCREMENT PRIMARY KEY,
    test     VARCHAR(200),
    resultat VARCHAR(4),
    detail   VARCHAR(255)
);

DELIMITER $$

-- Exécute p_sql et vérifie qu'il ÉCHOUE avec un message contenant p_attendu
DROP PROCEDURE IF EXISTS t_doit_echouer $$
CREATE PROCEDURE t_doit_echouer(IN p_test VARCHAR(200), IN p_sql TEXT, IN p_attendu VARCHAR(100))
BEGIN
    DECLARE v_msg TEXT DEFAULT NULL;
    DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
        GET DIAGNOSTICS CONDITION 1 v_msg = MESSAGE_TEXT;

    SET @t_sql = p_sql;
    PREPARE st FROM @t_sql;
    EXECUTE st;
    DEALLOCATE PREPARE st;

    INSERT INTO t_resultats (test, resultat, detail)
    VALUES (p_test,
            IF(v_msg IS NOT NULL AND v_msg LIKE CONCAT('%', p_attendu, '%'), 'PASS', 'FAIL'),
            COALESCE(v_msg, 'aucune erreur levee'));
END $$

-- Vérifie qu'une condition (requête renvoyant 0/1) est vraie
DROP PROCEDURE IF EXISTS t_verifier $$
CREATE PROCEDURE t_verifier(IN p_test VARCHAR(200), IN p_condition BOOLEAN)
BEGIN
    INSERT INTO t_resultats (test, resultat, detail)
    VALUES (p_test, IF(p_condition, 'PASS', 'FAIL'), NULL);
END $$

DELIMITER ;

SET @j40 = DATE(NOW()) + INTERVAL 40 DAY;

-- Activité de test (Club Sport, 50 participants)
INSERT INTO activites (club_id, createur_id, titre, type_activite, date_debut, date_fin,
                       nb_participants_prevu, budget_prevu, created_at, updated_at)
VALUES (2, 3, 'TEST Match amical', 'Sportive', @j40 + INTERVAL 10 HOUR, @j40 + INTERVAL 12 HOUR, 50, 100, NOW(), NOW());
SET @t = LAST_INSERT_ID();

-- Autre activité, même jour, pour les conflits
INSERT INTO activites (club_id, createur_id, titre, type_activite, date_debut, date_fin,
                       nb_participants_prevu, budget_prevu, created_at, updated_at)
VALUES (1, 2, 'TEST Conference', 'Conference', @j40 + INTERVAL 9 HOUR, @j40 + INTERVAL 13 HOUR, 20, 0, NOW(), NOW());
SET @u = LAST_INSERT_ID();

-- ---------------------------------------------------------------------
-- 1. Création
-- ---------------------------------------------------------------------
CALL t_doit_echouer('Creation directe a l''etat Validee interdite',
    CONCAT('INSERT INTO activites (club_id, createur_id, titre, type_activite, statut, date_debut, date_fin) ',
           'VALUES (1, 2, ''x'', ''Atelier'', ''Validee'', NOW() + INTERVAL 1 DAY, NOW() + INTERVAL 2 DAY)'),
    'Brouillon');

CALL t_doit_echouer('Date de fin avant date de debut refusee (CHECK)',
    CONCAT('INSERT INTO activites (club_id, createur_id, titre, type_activite, date_debut, date_fin) ',
           'VALUES (1, 2, ''x'', ''Atelier'', NOW() + INTERVAL 2 DAY, NOW() + INTERVAL 1 DAY)'),
    'ck_activites_dates');

CALL t_doit_echouer('Type d''activite inconnu refuse (CHECK)',
    CONCAT('INSERT INTO activites (club_id, createur_id, titre, type_activite, date_debut, date_fin) ',
           'VALUES (1, 2, ''x'', ''Fete'', NOW() + INTERVAL 1 DAY, NOW() + INTERVAL 2 DAY)'),
    'ck_activites_type');

CALL t_verifier('Historique : creation journalisee',
    (SELECT COUNT(*) FROM historique_activites WHERE activite_id = @t AND nouveau_statut = 'Brouillon') = 1);

-- ---------------------------------------------------------------------
-- 2. Soumission
-- ---------------------------------------------------------------------
CALL t_doit_echouer('Soumission sans salle ni lieu externe refusee',
    CONCAT('CALL soumettre_activite(', @t, ', 3)'), 'Reservez une salle');

CALL t_doit_echouer('Decision sur une activite non soumise refusee',
    CONCAT('CALL decider_activite(', @t, ', 1, ''Validee'', NULL)'), 'Seule une activite Soumise');

CALL t_doit_echouer('Transition directe Brouillon -> Validee refusee (trigger)',
    CONCAT('UPDATE activites SET statut = ''Validee'' WHERE id = ', @t), 'Transition interdite');

-- ---------------------------------------------------------------------
-- 3. Réservations et conflits
-- ---------------------------------------------------------------------
-- Terrain de sport (id 5) de 10h à 12h
CALL reserver_salle(@t, 5, 3, @j40 + INTERVAL 10 HOUR, @j40 + INTERVAL 12 HOUR);
SET @r1 = (SELECT MAX(id) FROM reservations WHERE activite_id = @t);
CALL t_verifier('Reservation valide creee En attente',
    (SELECT statut FROM reservations WHERE id = @r1) = 'En attente');

CALL t_doit_echouer('Chevauchement partiel (11h-13h) detecte',
    CONCAT('CALL reserver_salle(', @u, ', 5, 2, ''', @j40 + INTERVAL 11 HOUR, ''', ''', @j40 + INTERVAL 13 HOUR, ''')'),
    'CONFLIT');

CALL t_doit_echouer('Creneau inclus (10h30-11h) detecte',
    CONCAT('CALL reserver_salle(', @u, ', 5, 2, ''', @j40 + INTERVAL 630 MINUTE, ''', ''', @j40 + INTERVAL 11 HOUR, ''')'),
    'CONFLIT');

CALL t_doit_echouer('Creneau englobant (9h-13h) detecte',
    CONCAT('CALL reserver_salle(', @u, ', 5, 2, ''', @j40 + INTERVAL 9 HOUR, ''', ''', @j40 + INTERVAL 13 HOUR, ''')'),
    'CONFLIT');

-- Créneau qui commence exactement à la fin d'un autre : pas de conflit
CALL reserver_salle(@u, 5, 2, @j40 + INTERVAL 12 HOUR, @j40 + INTERVAL 13 HOUR);
SET @r2 = (SELECT MAX(id) FROM reservations WHERE activite_id = @u);
CALL t_verifier('Creneaux bout a bout (12h-13h) acceptes', @r2 IS NOT NULL);

CALL t_doit_echouer('Conflit detecte aussi en modification (UPDATE)',
    CONCAT('UPDATE reservations SET date_debut = ''', @j40 + INTERVAL 11 HOUR, ''' WHERE id = ', @r2),
    'CONFLIT');

CALL t_doit_echouer('Capacite insuffisante refusee (Labo 24 places < 50)',
    CONCAT('CALL reserver_salle(', @t, ', 4, 3, ''', @j40 + INTERVAL 14 HOUR, ''', ''', @j40 + INTERVAL 15 HOUR, ''')'),
    'Capacite');

CALL t_doit_echouer('Salle hors service refusee',
    CONCAT('CALL reserver_salle(', @u, ', 6, 2, ''', @j40 + INTERVAL 14 HOUR, ''', ''', @j40 + INTERVAL 15 HOUR, ''')'),
    'hors service');

CALL t_doit_echouer('Creneau hors des jours de l''activite refuse',
    CONCAT('CALL reserver_salle(', @u, ', 2, 2, ''', @j40 + INTERVAL 3 DAY, ''', ''', @j40 + INTERVAL 3 DAY + INTERVAL 2 HOUR, ''')'),
    'compris dans les jours');

CALL t_doit_echouer('Refus de reservation sans motif refuse',
    CONCAT('CALL traiter_reservation(', @r1, ', 4, ''Refusee'', NULL)'), 'motif');

CALL traiter_reservation(@r1, 4, 'Confirmee', NULL);
CALL t_verifier('Reservation confirmee par l''administration',
    (SELECT statut FROM reservations WHERE id = @r1) = 'Confirmee');

CALL t_doit_echouer('Double traitement d''une reservation refuse',
    CONCAT('CALL traiter_reservation(', @r1, ', 4, ''Refusee'', ''x'')'), 'deja ete traitee');

-- ---------------------------------------------------------------------
-- 4. Workflow de validation
-- ---------------------------------------------------------------------
CALL soumettre_activite(@t, 3);
CALL t_verifier('Activite soumise + date_soumission renseignee',
    (SELECT statut = 'Soumise' AND date_soumission IS NOT NULL FROM activites WHERE id = @t));

CALL t_doit_echouer('Modification du contenu d''une activite soumise refusee',
    CONCAT('UPDATE activites SET budget_prevu = 99999 WHERE id = ', @t), 'non modifiable');

CALL t_doit_echouer('Refus sans commentaire refuse',
    CONCAT('CALL decider_activite(', @t, ', 1, ''Refusee'', NULL)'), 'commentaire est obligatoire');

CALL decider_activite(@t, 1, 'A corriger', 'Ajoutez le programme');
CALL t_verifier('Demande de correction enregistree',
    (SELECT statut FROM activites WHERE id = @t) = 'A corriger'
    AND (SELECT COUNT(*) FROM decisions WHERE activite_id = @t) = 1);

UPDATE activites SET description = 'Programme : 2 matchs de 45 min' WHERE id = @t;
CALL t_verifier('Modification possible a l''etat A corriger',
    (SELECT description FROM activites WHERE id = @t) LIKE 'Programme%');

CALL soumettre_activite(@t, 3);
CALL decider_activite(@t, 1, 'Validee', NULL);
CALL t_verifier('Activite validee apres correction',
    (SELECT statut FROM activites WHERE id = @t) = 'Validee');

CALL t_verifier('Historique complet (5 etapes) avec auteur',
    (SELECT COUNT(*) FROM historique_activites WHERE activite_id = @t) = 5
    AND (SELECT user_id FROM historique_activites WHERE activite_id = @t AND nouveau_statut = 'Validee') = 1);

CALL t_verifier('Activite validee visible dans le calendrier avec sa salle',
    (SELECT lieu FROM v_calendrier_activites WHERE activite_id = @t) = 'Terrain de sport');

CALL t_doit_echouer('Realisation avant la fin de l''activite refusee',
    CONCAT('CALL realiser_activite(', @t, ', 3, 48, 90, ''ok'')'), 'pas encore terminee');

CALL t_doit_echouer('Archivage d''une activite non realisee refuse',
    CONCAT('CALL archiver_activite(', @t, ', 1)'), 'Seule une activite Realisee');

-- ---------------------------------------------------------------------
-- 5. Annulation : libération automatique des salles
-- ---------------------------------------------------------------------
CALL t_doit_echouer('Annulation sans motif refusee',
    CONCAT('CALL annuler_activite(', @t, ', 3, NULL)'), 'motif');

CALL annuler_activite(@t, 3, 'Terrain en travaux');
CALL t_verifier('Activite annulee => reservations annulees automatiquement',
    (SELECT statut FROM reservations WHERE id = @r1) = 'Annulee');

-- La salle est de nouveau libre de 10h à 12h
CALL reserver_salle(@u, 5, 2, @j40 + INTERVAL 10 HOUR, @j40 + INTERVAL 11 HOUR);
CALL t_verifier('Salle liberee re-reservable',
    (SELECT COUNT(*) FROM reservations WHERE activite_id = @u AND salle_id = 5 AND statut = 'En attente') = 2);

CALL t_doit_echouer('Reservation pour une activite annulee refusee',
    CONCAT('CALL reserver_salle(', @t, ', 2, 3, ''', @j40 + INTERVAL 10 HOUR, ''', ''', @j40 + INTERVAL 11 HOUR, ''')'),
    'statut');

CALL t_doit_echouer('Activite annulee ne peut plus changer de statut',
    CONCAT('UPDATE activites SET statut = ''Soumise'' WHERE id = ', @t), 'Transition interdite');

-- ---------------------------------------------------------------------
-- 6. Réalisation et archivage (activité passée, préparée en mode import)
-- ---------------------------------------------------------------------
SET @app_import = 1;
INSERT INTO activites (club_id, createur_id, titre, type_activite, statut, date_debut, date_fin,
                       nb_participants_prevu, lieu_externe, created_at, updated_at)
VALUES (1, 2, 'TEST Activite passee', 'Atelier', 'Validee',
        NOW() - INTERVAL 3 DAY, NOW() - INTERVAL 3 DAY + INTERVAL 2 HOUR, 20, 'Campus', NOW(), NOW());
SET @p = LAST_INSERT_ID();
SET @app_import = NULL;

CALL t_doit_echouer('Re-soumission d''une activite deja validee refusee',
    CONCAT('CALL soumettre_activite(', @p, ', 2)'), 'Seule une activite en Brouillon');

INSERT INTO activites (club_id, createur_id, titre, type_activite, date_debut, date_fin, lieu_externe, created_at, updated_at)
VALUES (1, 2, 'TEST Brouillon date passee', 'Atelier', NOW() - INTERVAL 1 DAY, NOW() - INTERVAL 1 DAY + INTERVAL 1 HOUR, 'Campus', NOW(), NOW());
CALL t_doit_echouer('Soumission d''une activite dont la date est passee refusee',
    CONCAT('CALL soumettre_activite(', LAST_INSERT_ID(), ', 2)'), 'date est passee');

CALL t_doit_echouer('Realisation sans bilan refusee',
    CONCAT('CALL realiser_activite(', @p, ', 2, 18, 0, ''  '')'), 'bilan est obligatoire');

CALL realiser_activite(@p, 2, 18, 150.50, 'Atelier reussi');
CALL archiver_activite(@p, 1);
CALL t_verifier('Activite realisee puis archivee avec bilan',
    (SELECT statut = 'Archivee' AND nb_participants_reel = 18 FROM activites WHERE id = @p));

CALL t_doit_echouer('Introuvable : activite inexistante',
    'CALL soumettre_activite(999999, 2)', 'INTROUVABLE');

-- Les variables de session sont bien remises à zéro après une erreur
CALL t_verifier('Variables de session nettoyees apres erreur', @app_user_id IS NULL);

-- ---------------------------------------------------------------------
-- Résultat
-- ---------------------------------------------------------------------
SELECT num, resultat, test, detail FROM t_resultats ORDER BY num;
SELECT SUM(resultat = 'PASS') AS pass, SUM(resultat = 'FAIL') AS fail, COUNT(*) AS total FROM t_resultats;

DROP PROCEDURE IF EXISTS t_doit_echouer;
DROP PROCEDURE IF EXISTS t_verifier;
