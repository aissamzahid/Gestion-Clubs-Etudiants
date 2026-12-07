-- =====================================================================
-- 04_vues.sql — Vues de consultation (calendrier, suivi, historique)
-- Colonnes supposées des autres modules : clubs.nom, users.name
-- =====================================================================

-- ---------------------------------------------------------------------
-- Calendrier global : activités validées / réalisées avec leurs salles
-- ---------------------------------------------------------------------
CREATE OR REPLACE VIEW v_calendrier_activites AS
SELECT a.id            AS activite_id,
       a.titre,
       a.type_activite,
       a.date_debut,
       a.date_fin,
       a.statut,
       c.id            AS club_id,
       c.nom           AS club,
       COALESCE(
           (SELECT GROUP_CONCAT(s.nom ORDER BY r.date_debut SEPARATOR ', ')
              FROM reservations r JOIN salles s ON s.id = r.salle_id
             WHERE r.activite_id = a.id AND r.statut = 'Confirmee'),
           a.lieu_externe
       )               AS lieu
FROM activites a
JOIN clubs c ON c.id = a.club_id
WHERE a.statut IN ('Validee', 'Realisee');

-- ---------------------------------------------------------------------
-- Activités en attente de décision (tableau de travail de la RVE)
-- ---------------------------------------------------------------------
CREATE OR REPLACE VIEW v_activites_en_attente AS
SELECT a.id AS activite_id,
       a.titre,
       c.nom AS club,
       a.type_activite,
       a.date_debut,
       a.date_fin,
       a.nb_participants_prevu,
       a.budget_prevu,
       a.date_soumission,
       DATEDIFF(a.date_debut, NOW()) AS jours_avant_activite,
       (SELECT COUNT(*) FROM reservations r
         WHERE r.activite_id = a.id AND r.statut = 'Confirmee')  AS salles_confirmees,
       (SELECT COUNT(*) FROM reservations r
         WHERE r.activite_id = a.id AND r.statut = 'En attente') AS salles_en_attente
FROM activites a
JOIN clubs c ON c.id = a.club_id
WHERE a.statut = 'Soumise';

-- ---------------------------------------------------------------------
-- Réservations avec le détail salle / activité / club
-- ---------------------------------------------------------------------
CREATE OR REPLACE VIEW v_reservations_detail AS
SELECT r.id           AS reservation_id,
       r.statut,
       r.date_debut,
       r.date_fin,
       s.id           AS salle_id,
       s.nom          AS salle,
       s.capacite,
       a.id           AS activite_id,
       a.titre        AS activite,
       a.statut       AS statut_activite,
       c.nom          AS club,
       d.name         AS demandeur,
       r.date_traitement,
       t.name         AS traite_par,
       r.motif_refus
FROM reservations r
JOIN salles     s ON s.id = r.salle_id
JOIN activites  a ON a.id = r.activite_id
JOIN clubs      c ON c.id = a.club_id
JOIN users      d ON d.id = r.demandeur_id
LEFT JOIN users t ON t.id = r.traitant_id;

-- ---------------------------------------------------------------------
-- Historique des demandes : tous les changements de statut
-- ---------------------------------------------------------------------
CREATE OR REPLACE VIEW v_historique_demandes AS
SELECT h.id AS historique_id,
       h.date_changement,
       a.id AS activite_id,
       a.titre,
       c.nom AS club,
       h.ancien_statut,
       h.nouveau_statut,
       u.name AS effectue_par,
       h.commentaire
FROM historique_activites h
JOIN activites a ON a.id = h.activite_id
JOIN clubs     c ON c.id = a.club_id
LEFT JOIN users u ON u.id = h.user_id;

-- ---------------------------------------------------------------------
-- Suivi par club (peut alimenter le tableau de bord de Salma)
-- ---------------------------------------------------------------------
CREATE OR REPLACE VIEW v_suivi_activites_club AS
SELECT c.id  AS club_id,
       c.nom AS club,
       COUNT(a.id)                                         AS total_activites,
       SUM(a.statut = 'Soumise')                           AS soumises,
       SUM(a.statut = 'Validee')                           AS validees,
       SUM(a.statut = 'Refusee')                           AS refusees,
       SUM(a.statut IN ('Realisee', 'Archivee'))           AS realisees,
       SUM(a.statut = 'Annulee')                           AS annulees,
       COALESCE(SUM(a.nb_participants_reel), 0)            AS participants_total,
       COALESCE(SUM(a.depenses_reelles), 0)                AS depenses_total
FROM clubs c
LEFT JOIN activites a ON a.club_id = c.id
GROUP BY c.id, c.nom;
