-- ============================================================================
-- PROJET SGBDR - ENSET Mohammedia (Cycle d'Ingénieur)
-- Fichier : 04_requetes_test.sql (Requêtes de vérification et scénarios de test)
-- Auteur  : Mustapha (Tâche 4 : Conception et Base de Données)
-- ============================================================================

USE `enset_parauniv_db`;

-- ============================================================================
-- 1. TESTS MODULE AUTHENTIFICATION & RBAC (Abdessamad)
-- ============================================================================

-- 1.1 Lister les permissions d'un rôle donné (ex: VICE_DIRECTEUR)
SELECT r.`code` AS role, p.`module`, p.`code` AS permission, p.`description`
FROM `roles` r
INNER JOIN `role_permissions` rp ON rp.`role_id` = r.`id`
INNER JOIN `permissions` p       ON p.`id` = rp.`permission_id`
WHERE r.`code` = 'VICE_DIRECTEUR';

-- ============================================================================
-- 2. TESTS MODULE CLUBS, MEMBRES & TROMBINOSCOPES (Aissam)
-- ============================================================================

-- 2.1 Liste des clubs actifs avec leur Marraine / Parrain et nombre d'adhérents courants
SELECT
    c.`sigle`,
    c.`nom`,
    CONCAT(mp.`type_encadrant`, ' : ', mp.`prenom`, ' ', mp.`nom`) AS encadrant,
    COUNT(adh.`id`) AS nb_adherents_valides
FROM `clubs` c
INNER JOIN `marraines_parrains` mp ON mp.`id` = c.`marraine_parrain_id`
LEFT JOIN `adhesions` adh ON adh.`club_id` = c.`id` AND adh.`statut` = 'VALIDEE'
GROUP BY c.`id`, c.`sigle`, c.`nom`, encadrant;

-- 2.2 Trombinoscope des bureaux de clubs (via vue)
SELECT * FROM `v_trombinoscope_clubs`;

-- 2.3 Trombinoscope de l'ADE (via vue)
SELECT * FROM `v_trombinoscope_ade`;

-- ============================================================================
-- 3. TESTS MODULE ACTIVITES, WORKFLOW 4 ETAPES & SALLES (Abderrahim)
-- ============================================================================

-- 3.1 Suivi complet des validations par activité
SELECT * FROM `v_suivi_validations_activites`;

-- 3.2 Calendrier des activités et salles associées
SELECT * FROM `v_calendrier_activites` ORDER BY `activite_debut`;

-- 3.3 Vérifier la disponibilité d'une salle (ESPACE-HALL) sur un créneau en conflit avec ACT-2026-0002
CALL `sp_verifier_conflit_reservation`(4, '2026-12-18 10:00:00', '2026-12-18 14:00:00', NULL);

-- 3.4 Vérifier un créneau libre sur la même salle (le lendemain)
CALL `sp_verifier_conflit_reservation`(4, '2026-12-19 10:00:00', '2026-12-19 14:00:00', NULL);

-- 3.5 Tester l'avancement automatique du workflow via procédure stockée
-- L'activité 4 (ACT-2026-0004) est à 'VALIDEE_PARRAIN' -> passage à l'étape 2 (Avis ADE)
CALL `sp_enregistrer_decision_validation`(4, 'ETAPE_2_ADE', 7, 'AVISE', 'ADE informée lors du test SQL.', NULL);
SELECT `code_demande`, `statut_workflow` FROM `activites` WHERE `id` = 4;

-- ============================================================================
-- 4. TESTS MODULE TABLEAU DE BORD & STATISTIQUES (Salma)
-- ============================================================================

-- 4.1 KPI globaux du tableau de bord
SELECT * FROM `v_dashboard_kpi`;

-- 4.2 Statistiques financières et de réalisation par club
SELECT * FROM `v_stats_activites_par_club`;

-- 4.3 Répartition des activités par statut du workflow
SELECT `statut_workflow`, COUNT(*) AS total
FROM `activites`
GROUP BY `statut_workflow`
ORDER BY total DESC;

-- ============================================================================
-- 5. SCENARIOS DE TEST DES CONTRAINTES (DOIVENT ECHOUER SI EXECUTES SEPAREMENT)
-- ============================================================================
-- Décommentez une requête à la fois pour démontrer la robustesse des contraintes :

-- Test A (Trigger anti-conflit) : Doit lever l'erreur SQLSTATE 45000 "Conflit de réservation"
-- INSERT INTO `reservations_salles` (`activite_id`, `salle_id`, `demandeur_id`, `validee_par_id`, `date_debut`, `date_fin`, `statut`)
-- VALUES (3, 4, 9, 3, '2026-12-18 11:00:00', '2026-12-18 15:00:00', 'CONFIRMEE');

-- Test B (Trigger garde-fou workflow) : Doit refuser le saut direct vers VALIDEE_DEFINITIVE depuis AVIS_ADE_ENVOYE
-- UPDATE `activites` SET `statut_workflow` = 'VALIDEE_DEFINITIVE' WHERE `id` = 4;

-- Test C (Contrainte CHECK dates) : Doit échouer car date_fin <= date_debut
-- INSERT INTO `reservations_salles` (`activite_id`, `salle_id`, `demandeur_id`, `date_debut`, `date_fin`, `statut`)
-- VALUES (3, 1, 9, '2026-12-25 14:00:00', '2026-12-25 12:00:00', 'DEMANDEE');
