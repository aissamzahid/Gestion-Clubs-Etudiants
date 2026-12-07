-- =====================================================================
-- 05_donnees_test.sql — Données de démonstration du module
-- Prérequis : clubs (id 1, 2, 3) et users (id 1 = RVE, 2 et 3 = présidents,
--             4 = administration) — voir 00_stubs_dev.sql
-- Les dates sont relatives à NOW() pour que la démo marche à toute date.
-- =====================================================================

INSERT INTO salles (nom, type_salle, capacite, localisation, disponible, created_at, updated_at) VALUES
    ('Amphi A',          'Amphi',            250, 'Batiment principal', TRUE,  NOW(), NOW()),
    ('Salle 12',         'Salle',             40, 'Bloc B, 1er etage',  TRUE,  NOW(), NOW()),
    ('Salle 14',         'Salle',             35, 'Bloc B, 1er etage',  TRUE,  NOW(), NOW()),
    ('Labo Reseaux',     'Laboratoire',       24, 'Bloc C',             TRUE,  NOW(), NOW()),
    ('Terrain de sport', 'Espace exterieur', 100, 'Cour arriere',       TRUE,  NOW(), NOW()),
    ('Salle 20',         'Salle',             30, 'Bloc D',             FALSE, NOW(), NOW());

-- Dates de référence
SET @j10 = DATE(NOW()) + INTERVAL 10 DAY;
SET @j15 = DATE(NOW()) + INTERVAL 15 DAY;
SET @j20 = DATE(NOW()) + INTERVAL 20 DAY;

-- 1) Conférence du Club Info : réservée, soumise puis validée
INSERT INTO activites (club_id, createur_id, titre, description, type_activite,
                       date_debut, date_fin, nb_participants_prevu, budget_prevu, created_at, updated_at)
VALUES (1, 2, 'Conference Cybersecurite', 'Introduction aux tests d''intrusion', 'Conference',
        @j10 + INTERVAL 14 HOUR, @j10 + INTERVAL 17 HOUR, 180, 1500, NOW(), NOW());
SET @a1 = LAST_INSERT_ID();
CALL reserver_salle(@a1, 1, 2, @j10 + INTERVAL 13 HOUR, @j10 + INTERVAL 17 HOUR);
CALL traiter_reservation(LAST_INSERT_ID(), 4, 'Confirmee', NULL);
CALL soumettre_activite(@a1, 2);
CALL decider_activite(@a1, 1, 'Validee', 'Bonne initiative');

-- 2) Atelier Club Info : soumis, en attente de décision
INSERT INTO activites (club_id, createur_id, titre, type_activite,
                       date_debut, date_fin, nb_participants_prevu, budget_prevu, created_at, updated_at)
VALUES (1, 2, 'Atelier Git et GitHub', 'Atelier',
        @j15 + INTERVAL 10 HOUR, @j15 + INTERVAL 12 HOUR, 30, 0, NOW(), NOW());
SET @a2 = LAST_INSERT_ID();
CALL reserver_salle(@a2, 2, 2, @j15 + INTERVAL 10 HOUR, @j15 + INTERVAL 12 HOUR);
CALL soumettre_activite(@a2, 2);

-- 3) Tournoi Club Sport : brouillon
INSERT INTO activites (club_id, createur_id, titre, type_activite,
                       date_debut, date_fin, nb_participants_prevu, budget_prevu, created_at, updated_at)
VALUES (2, 3, 'Tournoi de football inter-filieres', 'Sportive',
        @j20 + INTERVAL 9 HOUR, @j20 + INTERVAL 18 HOUR, 80, 800, NOW(), NOW());

-- 4) Sortie Club Culturel : lieu externe, soumise puis renvoyée en correction
INSERT INTO activites (club_id, createur_id, titre, type_activite, lieu_externe,
                       date_debut, date_fin, nb_participants_prevu, budget_prevu, created_at, updated_at)
VALUES (3, 2, 'Visite du musee Mohammed VI', 'Sortie', 'Rabat',
        @j20 + INTERVAL 8 HOUR, @j20 + INTERVAL 19 HOUR, 45, 4000, NOW(), NOW());
SET @a4 = LAST_INSERT_ID();
CALL soumettre_activite(@a4, 2);
CALL decider_activite(@a4, 1, 'A corriger', 'Precisez le budget transport');

-- 5) Activité passée et réalisée (import d'historique : contrôles de transition désactivés)
SET @app_import = 1;
INSERT INTO activites (club_id, createur_id, titre, type_activite, statut,
                       date_debut, date_fin, nb_participants_prevu, budget_prevu,
                       nb_participants_reel, depenses_reelles, bilan, created_at, updated_at)
VALUES (1, 2, 'Hackathon d''integration', 'Competition', 'Realisee',
        DATE(NOW()) - INTERVAL 30 DAY + INTERVAL 9 HOUR,
        DATE(NOW()) - INTERVAL 29 DAY + INTERVAL 18 HOUR,
        60, 2500, 72, 2300, 'Tres bonne participation, 12 equipes', NOW(), NOW());
SET @app_import = NULL;
