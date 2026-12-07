-- =====================================================================
-- Module : Activités, validations et réservations de salles
-- Responsable : Abderrahim
-- SGBD : MySQL 8.0.16+ (CHECK constraints)
-- ---------------------------------------------------------------------
-- Dépend de deux tables gérées par d'autres modules :
--   clubs(id)  -> module Clubs (Aissam / Mustapha)
--   users(id)  -> module Authentification (Abdessamad)
-- ---------------------------------------------------------------------
-- Cycle de vie d'une activité :
--   Brouillon -> Soumise -> Validee -> Realisee -> Archivee
--                        -> Refusee
--                        -> A corriger -> Soumise
--   Brouillon | Soumise | A corriger | Validee -> Annulee
-- =====================================================================

-- ---------------------------------------------------------------------
-- SALLES : salles et espaces réservables
-- ---------------------------------------------------------------------
CREATE TABLE salles (
    id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nom           VARCHAR(80)  NOT NULL,
    type_salle    VARCHAR(30)  NOT NULL DEFAULT 'Salle',
    capacite      INT UNSIGNED NOT NULL,
    localisation  VARCHAR(120) NULL,
    disponible    BOOLEAN      NOT NULL DEFAULT TRUE,   -- FALSE = hors service
    created_at    TIMESTAMP    NULL,
    updated_at    TIMESTAMP    NULL,
    CONSTRAINT uq_salles_nom UNIQUE (nom),
    CONSTRAINT ck_salles_type CHECK (type_salle IN ('Salle','Amphi','Laboratoire','Espace exterieur','Autre')),
    CONSTRAINT ck_salles_capacite CHECK (capacite > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- ACTIVITES : activités proposées par les clubs
-- ---------------------------------------------------------------------
CREATE TABLE activites (
    id                     BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    club_id                BIGINT UNSIGNED NOT NULL,
    createur_id            BIGINT UNSIGNED NOT NULL,
    titre                  VARCHAR(150)  NOT NULL,
    description            TEXT          NULL,
    type_activite          VARCHAR(30)   NOT NULL,
    date_debut             DATETIME      NOT NULL,
    date_fin               DATETIME      NOT NULL,
    lieu_externe           VARCHAR(150)  NULL,          -- si l'activité a lieu hors établissement
    nb_participants_prevu  INT UNSIGNED  NOT NULL DEFAULT 0,
    budget_prevu           DECIMAL(10,2) NOT NULL DEFAULT 0,
    statut                 VARCHAR(20)   NOT NULL DEFAULT 'Brouillon',
    date_soumission        DATETIME      NULL,
    -- Bilan, rempli après la réalisation
    nb_participants_reel   INT UNSIGNED  NULL,
    depenses_reelles       DECIMAL(10,2) NULL,
    bilan                  TEXT          NULL,
    created_at             TIMESTAMP     NULL,
    updated_at             TIMESTAMP     NULL,

    CONSTRAINT fk_activites_club     FOREIGN KEY (club_id)     REFERENCES clubs(id),
    CONSTRAINT fk_activites_createur FOREIGN KEY (createur_id) REFERENCES users(id),
    CONSTRAINT ck_activites_type CHECK (type_activite IN
        ('Conference','Atelier','Formation','Competition','Sortie','Culturelle','Sportive','Caritative','Autre')),
    CONSTRAINT ck_activites_statut CHECK (statut IN
        ('Brouillon','Soumise','A corriger','Validee','Refusee','Realisee','Archivee','Annulee')),
    CONSTRAINT ck_activites_dates  CHECK (date_fin > date_debut),
    CONSTRAINT ck_activites_budget CHECK (budget_prevu >= 0 AND (depenses_reelles IS NULL OR depenses_reelles >= 0)),
    CONSTRAINT ck_activites_bilan  CHECK (statut NOT IN ('Realisee','Archivee') OR bilan IS NOT NULL),

    INDEX idx_activites_statut (statut),
    INDEX idx_activites_dates  (date_debut, date_fin)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- DECISIONS : décisions de la Responsable de la Vie Estudiantine (RVE)
-- ---------------------------------------------------------------------
CREATE TABLE decisions (
    id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    activite_id   BIGINT UNSIGNED NOT NULL,
    decideur_id   BIGINT UNSIGNED NOT NULL,
    decision      VARCHAR(20) NOT NULL,
    commentaire   TEXT        NULL,
    date_decision DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_decisions_activite FOREIGN KEY (activite_id) REFERENCES activites(id) ON DELETE CASCADE,
    CONSTRAINT fk_decisions_decideur FOREIGN KEY (decideur_id) REFERENCES users(id),
    CONSTRAINT ck_decisions_valeur CHECK (decision IN ('Validee','Refusee','A corriger')),
    -- un refus ou une demande de correction doit être justifié
    CONSTRAINT ck_decisions_motif  CHECK (decision = 'Validee' OR commentaire IS NOT NULL)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- RESERVATIONS : réservation d'une salle pour une activité
-- L'absence de chevauchement est garantie par les triggers (02_triggers.sql)
-- ---------------------------------------------------------------------
CREATE TABLE reservations (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    salle_id        BIGINT UNSIGNED NOT NULL,
    activite_id     BIGINT UNSIGNED NOT NULL,
    demandeur_id    BIGINT UNSIGNED NOT NULL,
    date_debut      DATETIME    NOT NULL,
    date_fin        DATETIME    NOT NULL,
    statut          VARCHAR(20) NOT NULL DEFAULT 'En attente',
    motif_refus     TEXT        NULL,
    traitant_id     BIGINT UNSIGNED NULL,      -- agent de l'administration
    date_traitement DATETIME    NULL,
    created_at      TIMESTAMP   NULL,
    updated_at      TIMESTAMP   NULL,

    CONSTRAINT fk_reservations_salle     FOREIGN KEY (salle_id)     REFERENCES salles(id),
    CONSTRAINT fk_reservations_activite  FOREIGN KEY (activite_id)  REFERENCES activites(id) ON DELETE CASCADE,
    CONSTRAINT fk_reservations_demandeur FOREIGN KEY (demandeur_id) REFERENCES users(id),
    CONSTRAINT fk_reservations_traitant  FOREIGN KEY (traitant_id)  REFERENCES users(id),
    CONSTRAINT ck_reservations_statut CHECK (statut IN ('En attente','Confirmee','Refusee','Annulee')),
    CONSTRAINT ck_reservations_dates  CHECK (date_fin > date_debut),
    CONSTRAINT ck_reservations_refus  CHECK (statut <> 'Refusee' OR motif_refus IS NOT NULL),

    -- index utilisé par la recherche de conflits
    INDEX idx_reservations_salle_creneau (salle_id, date_debut, date_fin)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- HISTORIQUE_ACTIVITES : journal des changements de statut (rempli par trigger)
-- ---------------------------------------------------------------------
CREATE TABLE historique_activites (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    activite_id     BIGINT UNSIGNED NOT NULL,
    ancien_statut   VARCHAR(20) NULL,
    nouveau_statut  VARCHAR(20) NOT NULL,
    user_id         BIGINT UNSIGNED NULL,
    commentaire     TEXT        NULL,
    date_changement DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_historique_activite FOREIGN KEY (activite_id) REFERENCES activites(id) ON DELETE CASCADE,
    CONSTRAINT fk_historique_user     FOREIGN KEY (user_id)     REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_historique_date (date_changement)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
