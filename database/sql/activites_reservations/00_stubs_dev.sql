-- =====================================================================
-- 00_stubs_dev.sql — À UTILISER SEULEMENT POUR TESTER CE MODULE SEUL
-- ---------------------------------------------------------------------
-- Les vraies tables clubs et users sont créées par les autres modules
-- (Aissam / Mustapha pour clubs, Abdessamad pour users).
-- NE PAS exécuter sur la base commune de l'équipe.
-- Colonnes utilisées par le module : clubs(id, nom), users(id, name, role)
-- =====================================================================

CREATE TABLE IF NOT EXISTS clubs (
    id  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
    id       BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name     VARCHAR(120) NOT NULL,
    email    VARCHAR(150) NOT NULL UNIQUE,
    role     VARCHAR(20)  NOT NULL,
    club_id  BIGINT UNSIGNED NULL,
    FOREIGN KEY (club_id) REFERENCES clubs(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO clubs (id, nom) VALUES
    (1, 'Club Informatique'),
    (2, 'Club Sport'),
    (3, 'Club Culturel');

INSERT INTO users (id, name, email, role, club_id) VALUES
    (1, 'Responsable Vie Estudiantine', 'rve@enset.ma',      'RVE',            NULL),
    (2, 'President Club Info',          'pres.info@enset.ma', 'PRESIDENT',     1),
    (3, 'President Club Sport',         'pres.sport@enset.ma','PRESIDENT',     2),
    (4, 'Agent Administration',         'admin.salles@enset.ma','ADMINISTRATION', NULL);
