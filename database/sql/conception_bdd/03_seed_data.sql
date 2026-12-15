-- ============================================================================
-- PROJET SGBDR - ENSET Mohammedia (Cycle d'Ingénieur)
-- Fichier : 03_seed_data.sql (Jeu de données de test réaliste)
-- Auteur  : Mustapha (Tâche 4 : Conception et Base de Données)
-- ============================================================================

USE `enset_parauniv_db`;

-- 1. ROLES
INSERT INTO `roles` (`id`, `code`, `libelle`, `description`) VALUES
(1, 'ADMIN', 'Administrateur Système', 'Accès complet à la configuration et à l administration'),
(2, 'SECRETAIRE_GENERALE', 'Secrétaire Générale', 'Co-validation définitive des activités (Étape 4)'),
(3, 'VICE_DIRECTEUR', 'Vice-Directeur Vie Étudiante, Entrepreneuriat et Inclusion', 'Réservation des salles et co-validation définitive (Étape 4)'),
(4, 'RESPONSABLE_VIE_ESTUDIANTINE', 'Responsable Activités Parauniversitaires', 'Réception dossier papier / boîte d activités et transmission (Étape 3)'),
(5, 'MARRAINE_PARRAIN', 'Marraine / Parrain de Club', 'Validation pédagogique et morale initiale des activités et affiches (Étape 1)'),
(6, 'MEMBRE_ADE', 'Membre du Bureau ADE', 'Réception des avis d activités et gestion ADE (Étape 2)'),
(7, 'BUREAU_CLUB', 'Membre de Bureau de Club', 'Gestion du club, des membres et soumission des demandes d activités'),
(8, 'ETUDIANT', 'Étudiant / Adhérent', 'Consultation du calendrier, des clubs et adhésion');

-- 2. PERMISSIONS
INSERT INTO `permissions` (`id`, `code`, `module`, `description`) VALUES
(1,  'users.manage',          'AUTH',        'Gérer les comptes utilisateurs et rôles'),
(2,  'clubs.crud',            'CLUBS',       'Créer, modifier et consulter les clubs'),
(3,  'membres.manage',        'MEMBRES',     'Gérer les adhésions et les bureaux'),
(4,  'activites.propose',     'ACTIVITES',   'Soumettre une demande d activité et ses documents'),
(5,  'activites.valider_1',   'VALIDATIONS', 'Valider/refuser à l étape 1 (Marraine/Parrain)'),
(6,  'activites.aviser_2',    'VALIDATIONS', 'Accuser réception / aviser à l étape 2 (ADE)'),
(7,  'activites.boite_3',     'VALIDATIONS', 'Confirmer dépôt boîte et transmettre au Vice-Directeur (Étape 3)'),
(8,  'activites.valider_4',   'VALIDATIONS', 'Co-valider définitivement à l étape 4 (VD / SG)'),
(9,  'salles.reserver',       'SALLES',      'Gérer et confirmer les réservations de salles'),
(10, 'dashboard.view',        'DASHBOARD',   'Consulter le tableau de bord et les statistiques');

-- Attribution des permissions aux rôles
INSERT INTO `role_permissions` (`role_id`, `permission_id`) VALUES
(1,1),(1,2),(1,3),(1,4),(1,5),(1,6),(1,7),(1,8),(1,9),(1,10),
(2,8),(2,10),
(3,8),(3,9),(3,10),
(4,2),(4,7),(4,9),(4,10),
(5,5),(5,10),
(6,6),(6,10),
(7,2),(7,3),(7,4),(7,10),
(8,10);

-- 3. UTILISATEURS (mots de passe factices format bcrypt pour tests)
INSERT INTO `utilisateurs` (`id`, `role_id`, `nom`, `prenom`, `email`, `mot_de_passe`, `telephone`, `photo_url`, `est_actif`) VALUES
(1,  1, 'El Alami',     'Mustapha',   'admin.sgbdr@enset-media.ac.ma',       '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0661000001', '/photos/users/admin.jpg', 1),
(2,  2, 'Bennani',      'Samira',     'sg@enset-media.ac.ma',                '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0661000002', '/photos/users/sg.jpg', 1),
(3,  3, 'Tazi',         'Karim',      'vd.vie.etudiante@enset-media.ac.ma',  '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0661000003', '/photos/users/vd.jpg', 1),
(4,  4, 'Chraibi',      'Nadia',      'resp.parauniv@enset-media.ac.ma',     '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0661000004', '/photos/users/resp.jpg', 1),
(5,  5, 'Benmoussa',    'Nawal',      'n.benmoussa@enset-media.ac.ma',       '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0661000005', '/photos/parrains/benmoussa.jpg', 1),
(6,  5, 'Idrissi',      'Rachid',     'r.idrissi@enset-media.ac.ma',         '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0661000006', '/photos/parrains/idrissi.jpg', 1),
(7,  6, 'Berrada',      'Youssef',    'ade.president@enset-media.ac.ma',     '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0661000007', '/photos/etudiants/youssef.jpg', 1),
(8,  7, 'Kabbaj',       'Aissam',     'aissam.kabbaj@enset-media.ac.ma',     '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0661000008', '/photos/etudiants/aissam.jpg', 1),
(9,  7, 'Mansouri',     'Salma',      'salma.mansouri@enset-media.ac.ma',    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0661000009', '/photos/etudiants/salma.jpg', 1),
(10, 7, 'Fassi',        'Abderrahim', 'abderrahim.fassi@enset-media.ac.ma',  '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0661000010', '/photos/etudiants/abderrahim.jpg', 1),
(11, 8, 'Ouali',        'Hamza',      'hamza.ouali@enset-media.ac.ma',       '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0661000011', '/photos/etudiants/hamza.jpg', 1),
(12, 8, 'Ziani',        'Abdessamad', 'abdessamad.ziani@enset-media.ac.ma',  '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '0661000012', '/photos/etudiants/abdessamad.jpg', 1);

-- 4. MARRAINES / PARRAINS
INSERT INTO `marraines_parrains` (`id`, `utilisateur_id`, `nom`, `prenom`, `email`, `telephone`, `departement`, `grade`, `type_encadrant`, `photo_url`) VALUES
(1, 5, 'Benmoussa', 'Nawal',  'n.benmoussa@enset-media.ac.ma', '0661000005', 'Mathématiques et Informatique', 'Professeur Habilité', 'MARRAINE', '/photos/parrains/benmoussa.jpg'),
(2, 6, 'Idrissi',   'Rachid', 'r.idrissi@enset-media.ac.ma',   '0661000006', 'Génie Électrique',            'Professeur d Enseignement Supérieur', 'PARRAIN', '/photos/parrains/idrissi.jpg');

-- 5. ETUDIANTS
INSERT INTO `etudiants` (`id`, `utilisateur_id`, `cne`, `code_apogee`, `nom`, `prenom`, `email`, `telephone`, `filiere`, `niveau`, `photo_url`) VALUES
(1, 7,  'R130000001', '2300101', 'Berrada',  'Youssef',    'ade.president@enset-media.ac.ma',    '0661000007', 'GLSID', '2ème année CI', '/photos/etudiants/youssef.jpg'),
(2, 8,  'R130000002', '2300102', 'Kabbaj',   'Aissam',     'aissam.kabbaj@enset-media.ac.ma',    '0661000008', 'II-BDCC', '2ème année CI', '/photos/etudiants/aissam.jpg'),
(3, 9,  'R130000003', '2300103', 'Mansouri', 'Salma',      'salma.mansouri@enset-media.ac.ma',   '0661000009', 'GLSID', '2ème année CI', '/photos/etudiants/salma.jpg'),
(4, 10, 'R130000004', '2300104', 'Fassi',    'Abderrahim', 'abderrahim.fassi@enset-media.ac.ma', '0661000010', 'II-BDCC', '2ème année CI', '/photos/etudiants/abderrahim.jpg'),
(5, 11, 'R130000005', '2300105', 'Ouali',    'Hamza',      'hamza.ouali@enset-media.ac.ma',      '0661000011', 'GLSID', '2ème année CI', '/photos/etudiants/hamza.jpg'),
(6, 12, 'R130000006', '2300106', 'Ziani',    'Abdessamad', 'abdessamad.ziani@enset-media.ac.ma', '0661000012', 'GECSI', '2ème année CI', '/photos/etudiants/abdessamad.jpg'),
(7, NULL, 'R130000007', '2400201', 'Amrani', 'Hajar',      'hajar.amrani@enset-media.ac.ma',     '0661000013', 'GLSID', '1ère année CI', '/photos/etudiants/hajar.jpg'),
(8, NULL, 'R130000008', '2400202', 'Sefrioui','Mehdi',     'mehdi.sefrioui@enset-media.ac.ma',   '0661000014', 'GIL',   '1ère année CI', '/photos/etudiants/mehdi.jpg');

-- 6. MANDATS & POSTES
INSERT INTO `mandats` (`id`, `libelle`, `date_debut`, `date_fin`, `est_courant`) VALUES
(1, '2025-2026', '2025-09-15', '2026-07-15', 0),
(2, '2026-2027', '2026-09-15', '2027-07-15', 1);

INSERT INTO `postes` (`id`, `code`, `libelle`, `niveau_hierarchique`, `portee`) VALUES
(1, 'PRES',   'Président(e)',                  1, 'COMMUN'),
(2, 'VPRES',  'Vice-Président(e)',             2, 'COMMUN'),
(3, 'SG',     'Secrétaire Général(e)',         3, 'COMMUN'),
(4, 'TRES',   'Trésorier(ère)',                4, 'COMMUN'),
(5, 'RESP_EV','Responsable Événementiel',      5, 'CLUB'),
(6, 'RESP_COM','Responsable Communication',    6, 'COMMUN');

-- 7. CLUBS
INSERT INTO `clubs` (`id`, `marraine_parrain_id`, `nom`, `sigle`, `description`, `logo_url`, `email_contact`, `date_creation`, `statut`) VALUES
(1, 1, 'Club Informatique & Cybersécurité ENSET', 'N7-SEC',    'Club dédié au développement logiciel, IA et cybersécurité', '/logos/n7sec.png',   'n7sec@enset-media.ac.ma',   '2019-10-01', 'ACTIF'),
(2, 2, 'Club Robotique & Systèmes Embarqués',     'ENSET-BOT', 'Conception de robots autonomes et compétitions nationales',  '/logos/robot.png',   'ensetbot@enset-media.ac.ma','2018-11-10', 'ACTIF'),
(3, 1, 'Club Social, Culturel et Entrepreneuriat','CSC-ENSET', 'Actions sociales, culturelles et leadership étudiant',      '/logos/csc.png',     'csc@enset-media.ac.ma',     '2020-02-15', 'ACTIF');

-- 8. ADHESIONS (Mandat courant 2026-2027)
INSERT INTO `adhesions` (`club_id`, `etudiant_id`, `mandat_id`, `date_adhesion`, `statut`) VALUES
(1, 2, 2, '2026-09-20', 'VALIDEE'),
(1, 5, 2, '2026-09-21', 'VALIDEE'),
(1, 7, 2, '2026-09-22', 'VALIDEE'),
(2, 4, 2, '2026-09-20', 'VALIDEE'),
(2, 8, 2, '2026-09-25', 'VALIDEE'),
(3, 3, 2, '2026-09-20', 'VALIDEE'),
(3, 6, 2, '2026-09-26', 'EN_ATTENTE');

-- 9. BUREAUX DES CLUBS & BUREAU ADE (pour Trombinoscopes)
INSERT INTO `membres_bureau_club` (`club_id`, `etudiant_id`, `mandat_id`, `poste_id`, `date_debut`, `est_actif`) VALUES
(1, 2, 2, 1, '2026-09-15', 1),
(1, 5, 2, 3, '2026-09-15', 1),
(1, 7, 2, 6, '2026-09-15', 1),
(2, 4, 2, 1, '2026-09-15', 1),
(2, 8, 2, 4, '2026-09-15', 1),
(3, 3, 2, 1, '2026-09-15', 1);

INSERT INTO `membres_ade` (`etudiant_id`, `mandat_id`, `poste_id`, `date_debut`, `est_actif`) VALUES
(1, 2, 1, '2026-09-15', 1),
(6, 2, 3, '2026-09-15', 1);

-- 10. TYPES D'ACTIVITE & SALLES
INSERT INTO `types_activite` (`id`, `code`, `libelle`, `description`) VALUES
(1, 'HACK', 'Hackathon / Compétition Tech', 'Compétition intensive de programmation ou robotique'),
(2, 'CONF', 'Conférence / Séminaire',       'Conférence animée par des experts ou anciens lauréats'),
(3, 'SOC',  'Action Sociale / Solidaire',   'Initiative caritative ou citoyenne'),
(4, 'CULT', 'Événement Culturel / Sportif', 'Tournoi, journée culturelle ou exposition');

INSERT INTO `salles` (`id`, `code_salle`, `nom`, `type_espace`, `batiment`, `capacite`, `equipements`, `est_disponible`) VALUES
(1, 'AMPHI-A',     'Amphithéâtre Principal',       'AMPHITHEATRE',      'Bâtiment Central', 250, 'Vidéoprojecteur 4K, Sonorisation, Micros HF, Climatisation', 1),
(2, 'SALLE-CONF',  'Salle de Conférences',         'SALLE_CONFERENCE',  'Bloc Administratif', 80, 'Vidéoprojecteur, Tableau interactif, Visioconférence', 1),
(3, 'LAB-INFO-1',  'Salle TP Informatique B12',    'SALLE_COURS',       'Département Info',   40, '40 PC, Projecteur, Réseau haut débit', 1),
(4, 'ESPACE-HALL', 'Hall Central d Exposition',    'ESPACE_EXPOSITION', 'Bâtiment Central',  120, 'Stands modulables, Prises électriques', 1);

-- 11. ACTIVITES (couvrant les différentes étapes du workflow 1 -> 4)
INSERT INTO `activites` (
    `id`, `code_demande`, `club_id`, `mandat_id`, `type_activite_id`, `soumise_par_id`,
    `titre`, `description`, `objectif`, `date_debut`, `date_fin`,
    `nb_participants_estime`, `nb_participants_reel`, `budget_estime`, `cout_reel`,
    `statut_workflow`, `numero_boite_depot`, `depot_papier_confirme`, `date_depot_papier`,
    `bilan_activite`, `date_soumission`
) VALUES
(1, 'ACT-2026-0001', 1, 2, 1, 8,
 'N7 CyberHack 2026', 'Hackathon national de cybersécurité sur 24h pour les élèves ingénieurs.',
 'Renforcer les compétences en sécurité offensive et défensive.',
 '2026-10-18 09:00:00', '2026-10-19 15:00:00', 120, 114, 8500.00, 7950.00,
 'REALISEE', 'BOITE-2026-01', 1, '2026-10-05 10:30:00',
 'Très forte participation de 28 équipes. Aucun incident technique.', '2026-10-01 11:00:00'),

(2, 'ACT-2026-0002', 2, 2, 1, 10,
 'ENSET Robotics Cup', 'Compétition inter-écoles de robots suiveurs de ligne et Sumo.',
 'Promouvoir la mécatronique et les systèmes embarqués.',
 '2026-12-18 09:00:00', '2026-12-18 18:00:00', 180, NULL, 12000.00, NULL,
 'VALIDEE_DEFINITIVE', 'BOITE-2026-04', 1, '2026-11-28 14:15:00',
 NULL, '2026-11-20 09:00:00'),

(3, 'ACT-2026-0003', 3, 2, 2, 9,
 'Forum Entrepreneuriat & IA', 'Conférence et table ronde avec des fondateurs de startups.',
 'Sensibiliser les étudiants à l entrepreneuriat technologique.',
 '2026-12-22 14:00:00', '2026-12-22 17:30:00', 75, NULL, 3000.00, NULL,
 'TRANSMISE_VICE_DIRECTEUR', 'BOITE-2026-07', 1, '2026-12-05 11:20:00',
 NULL, '2026-12-01 16:00:00'),

(4, 'ACT-2026-0004', 3, 2, 3, 9,
 'Caravane Solidaire Hiver', 'Collecte et distribution de vêtements et fournitures.',
 'Soutenir les familles rurales de la région.',
 '2027-01-10 08:30:00', '2027-01-10 18:00:00', 50, NULL, 4500.00, NULL,
 'VALIDEE_PARRAIN', NULL, 0, NULL,
 NULL, '2026-12-07 10:00:00'),

(5, 'ACT-2026-0005', 1, 2, 4, 8,
 'Tournoi E-Sport Inter-Filières', 'Tournoi de jeux vidéo compétitifs.',
 'Cohésion étudiante.',
 '2026-11-12 14:00:00', '2026-11-12 19:00:00', 60, NULL, 1500.00, NULL,
 'REFUSEE', NULL, 0, NULL,
 NULL, '2026-11-02 15:00:00');

-- 12. HISTORIQUE DES VALIDATIONS (4 étapes)
INSERT INTO `validations_activite` (`activite_id`, `etape`, `validateur_id`, `decision`, `commentaire`, `date_decision`) VALUES
-- Activité 1 (Cycle complet)
(1, 'ETAPE_1_PARRAIN',             5, 'VALIDEE', 'Dossier pédagogique conforme, affiche approuvée.', '2026-10-02 10:00:00'),
(1, 'ETAPE_2_ADE',                 7, 'AVISE',   'ADE informée et prête pour le soutien logistique.', '2026-10-03 14:00:00'),
(1, 'ETAPE_3_RESPONSABLE_VE',      4, 'VALIDEE', 'Format papier reçu et classé boîte BOITE-2026-01.', '2026-10-05 10:30:00'),
(1, 'ETAPE_4_VICE_DIRECTEUR',      3, 'VALIDEE', 'Amphithéâtre A réservé et accord donné.', '2026-10-06 11:00:00'),
(1, 'ETAPE_4_SECRETAIRE_GENERALE', 2, 'VALIDEE', 'Validation administrative définitive accordée.', '2026-10-06 16:20:00'),

-- Activité 2 (Validée définitive)
(2, 'ETAPE_1_PARRAIN',             6, 'VALIDEE', 'Matériel technique validé.', '2026-11-22 09:30:00'),
(2, 'ETAPE_2_ADE',                 7, 'AVISE',   'Avis pris par l ADE.', '2026-11-24 12:00:00'),
(2, 'ETAPE_3_RESPONSABLE_VE',      4, 'VALIDEE', 'Dossier papier complet remis.', '2026-11-28 14:15:00'),
(2, 'ETAPE_4_VICE_DIRECTEUR',      3, 'VALIDEE', 'Hall Central réservé pour les stands.', '2026-12-01 09:45:00'),
(2, 'ETAPE_4_SECRETAIRE_GENERALE', 2, 'VALIDEE', 'Accord définitif signé.', '2026-12-01 15:10:00'),

-- Activité 3 (En attente Étape 4)
(3, 'ETAPE_1_PARRAIN',             5, 'VALIDEE', 'Programme des intervenants validé.', '2026-12-02 11:00:00'),
(3, 'ETAPE_2_ADE',                 7, 'AVISE',   'ADE avisée.', '2026-12-03 17:00:00'),
(3, 'ETAPE_3_RESPONSABLE_VE',      4, 'VALIDEE', 'Dossier transmis au Vice-Directeur avec affiches.', '2026-12-05 11:20:00'),

-- Activité 4 (Étape 1 terminée)
(4, 'ETAPE_1_PARRAIN',             5, 'VALIDEE', 'Excellente initiative sociale, validée.', '2026-12-07 16:00:00'),

-- Activité 5 (Refusée étape 1)
(5, 'ETAPE_1_PARRAIN',             5, 'REFUSEE', 'Période incompatible avec les contrôles continus.', '2026-11-03 09:00:00');

-- 13. DOCUMENTS & AFFICHES
INSERT INTO `documents_activite` (`activite_id`, `televerse_par_id`, `type_document`, `titre`, `chemin_fichier`, `format_fichier`, `statut_validation`) VALUES
(1, 8,  'DEMANDE_IMPRIMEE', 'Imprimé de demande N7 CyberHack', '/uploads/act1/demande_cyberhack.pdf', 'pdf', 'APPROUVE'),
(1, 8,  'AFFICHE',          'Affiche officielle CyberHack',    '/uploads/act1/affiche_cyberhack.png', 'png', 'APPROUVE'),
(1, 8,  'BILAN_FINAL',      'Rapport bilan CyberHack 2026',    '/uploads/act1/bilan_cyberhack.pdf',   'pdf', 'APPROUVE'),
(2, 10, 'DEMANDE_IMPRIMEE', 'Imprimé ENSET Robotics Cup',      '/uploads/act2/demande_robotics.pdf',  'pdf', 'APPROUVE'),
(2, 10, 'AFFICHE',          'Affiche ENSET Robotics Cup',      '/uploads/act2/affiche_robotics.jpg',  'jpg', 'APPROUVE'),
(3, 9,  'AFFICHE',          'Affiche Forum Entrepreneuriat',   '/uploads/act3/affiche_forum.png',     'png', 'EN_ATTENTE');

-- 14. RESERVATIONS DE SALLES
INSERT INTO `reservations_salles` (`activite_id`, `salle_id`, `demandeur_id`, `validee_par_id`, `date_debut`, `date_fin`, `statut`, `notes`) VALUES
(1, 1, 8,  3, '2026-10-18 08:30:00', '2026-10-19 16:00:00', 'CONFIRMEE', 'Amphithéâtre A réservé pour toute la durée du hackathon'),
(2, 4, 10, 3, '2026-12-18 08:30:00', '2026-12-18 18:30:00', 'CONFIRMEE', 'Hall Central avec 10 stands et alimentation électrique'),
(3, 2, 9,  NULL, '2026-12-22 13:30:00', '2026-12-22 18:00:00', 'DEMANDEE', 'En attente de confirmation par le Vice-Directeur');

-- 15. NOTIFICATIONS & JOURNAL D'AUDIT
INSERT INTO `notifications` (`utilisateur_id`, `activite_id`, `titre`, `message`, `type_notification`, `est_lu`) VALUES
(3, 3, 'Nouvelle demande à valider (Étape 4)', 'Le dossier ACT-2026-0003 (Forum Entrepreneuriat & IA) a été transmis par la Vie Estudiantine.', 'VALIDATION', 0),
(7, 4, 'Avis ADE requis', 'L activité ACT-2026-0004 a été validée par sa Marraine et attend l avis de l ADE.', 'VALIDATION', 0);

INSERT INTO `journal_audit` (`utilisateur_id`, `action`, `table_cible`, `enregistrement_id`, `details`, `adresse_ip`) VALUES
(3, 'RESERVATION_CONFIRMEE', 'reservations_salles', 2, 'Confirmation de réservation ESPACE-HALL pour ACT-2026-0002', '192.168.1.20'),
(2, 'VALIDATION_DEFINITIVE', 'activites', 2, 'Validation définitive Secrétaire Générale pour ACT-2026-0002', '192.168.1.15');
