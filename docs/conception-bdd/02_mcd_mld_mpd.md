# 02 — Conception de la Base de Données : MCD, MLD et MPD

## 1. Modèle Conceptuel de Données (MCD)

Le MCD ci-dessous modélise les entités du domaine parauniversitaire de l'ENSET Mohammedia, leurs identifiants et les cardinalités entre entités selon la méthode **Merise**.

```mermaid
erDiagram
    ROLE ||--o{ UTILISATEUR : "possède (1,1 / 0,n)"
    ROLE }o--o{ PERMISSION : "autorise (0,n / 0,n)"

    UTILISATEUR ||--o| ETUDIANT : "correspond à (0,1 / 0,1)"
    UTILISATEUR ||--o| MARRAINE_PARRAIN : "correspond à (0,1 / 0,1)"
    UTILISATEUR ||--o{ NOTIFICATION : "reçoit (0,n / 1,1)"
    UTILISATEUR ||--o{ JOURNAL_AUDIT : "génère (0,n / 0,1)"

    MARRAINE_PARRAIN ||--o{ CLUB : "encadre (0,n / 1,1)"

    CLUB ||--o{ ADHESION : "accueille (0,n / 1,1)"
    ETUDIANT ||--o{ ADHESION : "souscrit (0,n / 1,1)"
    MANDAT ||--o{ ADHESION : "couvre (0,n / 1,1)"

    CLUB ||--o{ MEMBRE_BUREAU_CLUB : "constitue (0,n / 1,1)"
    ETUDIANT ||--o{ MEMBRE_BUREAU_CLUB : "siège (0,n / 1,1)"
    MANDAT ||--o{ MEMBRE_BUREAU_CLUB : "encadre (0,n / 1,1)"
    POSTE ||--o{ MEMBRE_BUREAU_CLUB : "définit (0,n / 1,1)"

    ETUDIANT ||--o{ MEMBRE_ADE : "siège à l'ADE (0,n / 1,1)"
    MANDAT ||--o{ MEMBRE_ADE : "couvre ADE (0,n / 1,1)"
    POSTE ||--o{ MEMBRE_ADE : "définit poste ADE (0,n / 1,1)"

    CLUB ||--o{ ACTIVITE : "propose (0,n / 1,1)"
    MANDAT ||--o{ ACTIVITE : "rattache (0,n / 1,1)"
    TYPE_ACTIVITE ||--o{ ACTIVITE : "catégorise (0,n / 1,1)"
    UTILISATEUR ||--o{ ACTIVITE : "soumet (0,n / 1,1)"

    ACTIVITE ||--o{ VALIDATION_ACTIVITE : "subit (0,n / 1,1)"
    UTILISATEUR ||--o{ VALIDATION_ACTIVITE : "valide (0,n / 1,1)"

    ACTIVITE ||--o{ DOCUMENT_ACTIVITE : "joint (0,n / 1,1)"
    UTILISATEUR ||--o{ DOCUMENT_ACTIVITE : "dépose (0,n / 1,1)"

    ACTIVITE ||--o{ RESERVATION_SALLE : "nécessite (0,n / 1,1)"
    SALLE ||--o{ RESERVATION_SALLE : "est réservée (0,n / 1,1)"
    UTILISATEUR ||--o{ RESERVATION_SALLE : "demande/valide (0,n / 1,1)"
```

---

## 2. Diagramme du Workflow de Validation (4 Étapes)

```mermaid
flowchart LR
    A["Club : Création demande + Imprimé + Affiche<br/>(BROUILLON -> EN_ATTENTE_PARRAIN)"] --> B["Étape 1 : Marraine / Parrain<br/>Valide activité & affiche<br/>(VALIDEE_PARRAIN)"]
    B --> C["Étape 2 : Avis à l'ADE<br/>Notification & prise de connaissance<br/>(AVIS_ADE_ENVOYE)"]
    C --> D["Étape 3 : Boîte d'activités & Papier<br/>Remise au Resp. Vie Estudiantine<br/>(DEPOSEE_BOITE_ACTIVITES -> TRANSMISE_VICE_DIRECTEUR)"]
    D --> E["Étape 4 : Vice-Directeur & Secrétaire Générale<br/>Réservation salle + Validation définitive<br/>(VALIDEE_DEFINITIVE)"]
    E --> F["Réalisation & Bilan<br/>Coût réel, participants, archivage<br/>(REALISEE -> ARCHIVEE)"]

    B -- Refus --> R["REFUSEE"]
    D -- Dossier incomplet --> A
    E -- Refus --> R
```

---

## 3. Modèle Logique de Données (MLD) — Normalisé 3FN

Application des règles de passage MCD → MLD :
- Toute entité devient une relation munie de sa clé primaire (`id`).
- Les associations `(1,1)-(0,n)` migrent la clé du côté `(0,n)` comme clé étrangère du côté `(1,1)`.
- Les associations `(0,n)-(0,n)` deviennent des tables de jointure (ex. `role_permissions`, `adhesions`, `membres_bureau_club`, `membres_ade`, `validations_activite`, `reservations_salles`).

### Relations du MLD
1. **roles** (`#id`, code, libelle, description)
2. **permissions** (`#id`, code, module, description)
3. **role_permissions** (`#role_id` -> roles, `#permission_id` -> permissions)
4. **utilisateurs** (`#id`, *role_id* -> roles, nom, prenom, email, mot_de_passe, telephone, photo_url, est_actif, derniere_connexion, remember_token)
5. **marraines_parrains** (`#id`, *utilisateur_id* -> utilisateurs, nom, prenom, email, telephone, departement, grade, type_encadrant, photo_url)
6. **etudiants** (`#id`, *utilisateur_id* -> utilisateurs, cne, code_apogee, nom, prenom, email, telephone, filiere, niveau, photo_url)
7. **mandats** (`#id`, libelle, date_debut, date_fin, est_courant)
8. **postes** (`#id`, code, libelle, niveau_hierarchique, portee)
9. **clubs** (`#id`, *marraine_parrain_id* -> marraines_parrains, nom, sigle, description, logo_url, email_contact, date_creation, statut)
10. **adhesions** (`#id`, *club_id* -> clubs, *etudiant_id* -> etudiants, *mandat_id* -> mandats, date_adhesion, statut)
11. **membres_bureau_club** (`#id`, *club_id* -> clubs, *etudiant_id* -> etudiants, *mandat_id* -> mandats, *poste_id* -> postes, date_debut, date_fin, est_actif)
12. **membres_ade** (`#id`, *etudiant_id* -> etudiants, *mandat_id* -> mandats, *poste_id* -> postes, date_debut, date_fin, est_actif)
13. **types_activite** (`#id`, code, libelle, description)
14. **activites** (`#id`, code_demande, *club_id* -> clubs, *mandat_id* -> mandats, *type_activite_id* -> types_activite, *soumise_par_id* -> utilisateurs, titre, description, objectif, date_debut, date_fin, nb_participants_estime, nb_participants_reel, budget_estime, cout_reel, statut_workflow, numero_boite_depot, depot_papier_confirme, date_depot_papier, bilan_activite, date_soumission)
15. **validations_activite** (`#id`, *activite_id* -> activites, etape, *validateur_id* -> utilisateurs, decision, commentaire, date_decision)
16. **documents_activite** (`#id`, *activite_id* -> activites, *televerse_par_id* -> utilisateurs, type_document, titre, chemin_fichier, format_fichier, statut_validation, date_depot)
17. **salles** (`#id`, code_salle, nom, type_espace, batiment, capacite, equipements, est_disponible)
18. **reservations_salles** (`#id`, *activite_id* -> activites, *salle_id* -> salles, *demandeur_id* -> utilisateurs, *validee_par_id* -> utilisateurs, date_debut, date_fin, statut, motif_refus, notes)
19. **notifications** (`#id`, *utilisateur_id* -> utilisateurs, *activite_id* -> activites, titre, message, type_notification, est_lu, date_lecture)
20. **journal_audit** (`#id`, *utilisateur_id* -> utilisateurs, action, table_cible, enregistrement_id, details, adresse_ip, created_at)

---

## 4. Modèle Physique de Données (MPD)

- **SGBDR cible** : MySQL 8.0+ / MariaDB 10.4+ (compatible Laravel Eloquent).
- **Moteur de stockage** : `InnoDB` (support complet des transactions ACID et des clés étrangères).
- **Jeu de caractères** : `utf8mb4` avec collation `utf8mb4_unicode_ci` (support accents français, caractères spéciaux et emojis).
- **Conventions physiques** :
  - Clés primaires : `id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT`
  - Horodatage Laravel : `created_at TIMESTAMP NULL`, `updated_at TIMESTAMP NULL`
  - Contraintes d'intégrité référentielle : `ON DELETE RESTRICT` sur les données historiques (activités, validations, clubs) et `ON DELETE CASCADE` sur les dépendances directes (`role_permissions`, `documents_activite`, `notifications`).
  - Indexation ciblée : index sur les clés étrangères, sur `statut_workflow`, et index composite `(salle_id, statut, date_debut, date_fin)` sur `reservations_salles` pour optimiser la vérification des conflits.
  - Contraintes dynamiques : triggers SQL (`BEFORE INSERT` et `BEFORE UPDATE`) garantissant l'impossibilité absolue de chevauchement de réservations confirmées sur une même salle.
