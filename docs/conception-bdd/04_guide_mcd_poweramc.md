# Guide de création du MCD dans PowerAMC (Notation Merise)

Ce guide te permet de dessiner exactement le **MCD** dans **PowerAMC** sans erreur de notation Merise (sans clés étrangères dans le MCD : PowerAMC les génère automatiquement lors du passage au MLD/MPD).

---

## 1. Création du modèle dans PowerAMC

1. Ouvrir **PowerAMC**.
2. `Fichier` → `Nouveau modèle...`
3. Choisir **Modèle Conceptuel de Données (MCD)** (notation **Merise**), nommer le modèle `MCD_Gestion_Activites_Parauniv`.
4. Dans `Outils` → `Préférences d'affichage` → vérifier que les **Attributs**, **Identifiants** et **Cardinalités** sont bien cochés.

---

## 2. Liste des 19 Entités à créer (avec Identifiant + Attributs)

> **Règle d'or Merise** : Coche **I** (Identifiant) uniquement sur le premier attribut (`id_...`), et **O** (Obligatoire) sur les champs `NOT NULL`. **Ne mets aucune clé étrangère** (`role_id`, `club_id`, etc.) dans les entités du MCD.

### Zone 1 : Authentification & Sécurité (en haut à gauche)
1. **ROLE**
   - `id_role` *(Identifiant)*
   - `code_role`
   - `libelle_role`
   - `description`
2. **PERMISSION**
   - `id_permission` *(Identifiant)*
   - `code_permission`
   - `module`
   - `description`
3. **UTILISATEUR**
   - `id_utilisateur` *(Identifiant)*
   - `nom`
   - `prenom`
   - `email`
   - `mot_de_passe`
   - `telephone`
   - `photo_url`
   - `est_actif`
   - `derniere_connexion`
4. **NOTIFICATION**
   - `id_notification` *(Identifiant)*
   - `titre`
   - `message`
   - `type_notification`
   - `est_lu`
   - `date_lecture`
5. **JOURNAL_AUDIT**
   - `id_audit` *(Identifiant)*
   - `action`
   - `table_cible`
   - `enregistrement_id`
   - `details`
   - `adresse_ip`
   - `date_action`

### Zone 2 : Clubs, Membres, ADE & Mandats (en haut à droite)
6. **MARRAINE_PARRAIN**
   - `id_marraine_parrain` *(Identifiant)*
   - `nom`
   - `prenom`
   - `email`
   - `telephone`
   - `departement`
   - `grade`
   - `type_encadrant` *(MARRAINE / PARRAIN)*
   - `photo_url`
7. **ETUDIANT**
   - `id_etudiant` *(Identifiant)*
   - `cne`
   - `code_apogee`
   - `nom`
   - `prenom`
   - `email`
   - `telephone`
   - `filiere`
   - `niveau`
   - `photo_url`
8. **CLUB**
   - `id_club` *(Identifiant)*
   - `nom_club`
   - `sigle`
   - `description`
   - `logo_url`
   - `email_contact`
   - `date_creation`
   - `statut`
9. **MANDAT**
   - `id_mandat` *(Identifiant)*
   - `libelle_mandat`
   - `date_debut`
   - `date_fin`
   - `est_courant`
10. **POSTE**
    - `id_poste` *(Identifiant)*
    - `code_poste`
    - `libelle_poste`
    - `niveau_hierarchique`
    - `portee`
11. **ADHESION** *(ou association ternaire `ADHERER`, voir section 3)*
    - `id_adhesion` *(Identifiant)*
    - `date_adhesion`
    - `statut_adhesion`
12. **MEMBRE_BUREAU_CLUB**
    - `id_membre_bureau` *(Identifiant)*
    - `date_debut`
    - `date_fin`
    - `est_actif`
13. **MEMBRE_ADE**
    - `id_membre_ade` *(Identifiant)*
    - `date_debut`
    - `date_fin`
    - `est_actif`

### Zone 3 : Activités, Workflow 4 Étapes, Documents & Salles (en bas)
14. **TYPE_ACTIVITE**
    - `id_type_activite` *(Identifiant)*
    - `code_type`
    - `libelle_type`
    - `description`
15. **ACTIVITE**
    - `id_activite` *(Identifiant)*
    - `code_demande`
    - `titre`
    - `description`
    - `objectif`
    - `date_debut`
    - `date_fin`
    - `nb_participants_estime`
    - `nb_participants_reel`
    - `budget_estime`
    - `cout_reel`
    - `statut_workflow`
    - `numero_boite_depot`
    - `depot_papier_confirme`
    - `date_depot_papier`
    - `bilan_activite`
    - `date_soumission`
16. **VALIDATION_ACTIVITE**
    - `id_validation` *(Identifiant)*
    - `etape`
    - `decision`
    - `commentaire`
    - `date_decision`
17. **DOCUMENT_ACTIVITE**
    - `id_document` *(Identifiant)*
    - `type_document`
    - `titre`
    - `chemin_fichier`
    - `format_fichier`
    - `statut_validation`
    - `date_depot`
18. **SALLE**
    - `id_salle` *(Identifiant)*
    - `code_salle`
    - `nom_salle`
    - `type_espace`
    - `batiment`
    - `capacite`
    - `equipements`
    - `est_disponible`
19. **RESERVATION_SALLE**
    - `id_reservation` *(Identifiant)*
    - `date_debut`
    - `date_fin`
    - `statut_reservation`
    - `motif_refus`
    - `notes`

---

## 3. Associations et Cardinalités exactes à relier dans PowerAMC

Utilise l'outil **Association** (ou **Lien d'association**) dans la palette PowerAMC. Pour chaque lien, double-clique pour régler la cardinalité (`0,n`, `1,1`, `0,1`, etc.) :

| Entité 1 | Cardinalité 1 | Nom de l'Association | Cardinalité 2 | Entité 2 |
| :--- | :---: | :--- | :---: | :--- |
| **ROLE** | `0,n` | `AUTORISER` | `0,n` | **PERMISSION** |
| **ROLE** | `0,n` | `POSSEDER_ROLE` | `1,1` | **UTILISATEUR** |
| **UTILISATEUR** | `0,1` | `CORRESPONDRE_ETU` | `0,1` | **ETUDIANT** |
| **UTILISATEUR** | `0,1` | `CORRESPONDRE_ENC` | `0,1` | **MARRAINE_PARRAIN** |
| **UTILISATEUR** | `0,n` | `RECEVOIR` | `1,1` | **NOTIFICATION** |
| **ACTIVITE** | `0,n` | `CONCERNER_NOTIF` | `0,1` | **NOTIFICATION** |
| **UTILISATEUR** | `0,n` | `EFFECTUER` | `0,1` | **JOURNAL_AUDIT** |
| **MARRAINE_PARRAIN** | `0,n` | `ENCADRER` | `1,1` | **CLUB** |
| **CLUB** | `0,n` | `ACCUEILLIR_ADH` | `1,1` | **ADHESION** |
| **ETUDIANT** | `0,n` | `SOUSCRIRE_ADH` | `1,1` | **ADHESION** |
| **MANDAT** | `0,n` | `COUVRIR_ADH` | `1,1` | **ADHESION** |
| **CLUB** | `0,n` | `COMPOSER_BUREAU` | `1,1` | **MEMBRE_BUREAU_CLUB** |
| **ETUDIANT** | `0,n` | `SIEGER_CLUB` | `1,1` | **MEMBRE_BUREAU_CLUB** |
| **MANDAT** | `0,n` | `CADRER_BUREAU` | `1,1` | **MEMBRE_BUREAU_CLUB** |
| **POSTE** | `0,n` | `OCCUPER_CLUB` | `1,1` | **MEMBRE_BUREAU_CLUB** |
| **ETUDIANT** | `0,n` | `SIEGER_ADE` | `1,1` | **MEMBRE_ADE** |
| **MANDAT** | `0,n` | `CADRER_ADE` | `1,1` | **MEMBRE_ADE** |
| **POSTE** | `0,n` | `OCCUPER_ADE` | `1,1` | **MEMBRE_ADE** |
| **CLUB** | `0,n` | `PROPOSER` | `1,1` | **ACTIVITE** |
| **MANDAT** | `0,n` | `RATTACHER` | `1,1` | **ACTIVITE** |
| **TYPE_ACTIVITE** | `0,n` | `CATEGORISER` | `1,1` | **ACTIVITE** |
| **UTILISATEUR** | `0,n` | `SOUMETTRE` | `1,1` | **ACTIVITE** |
| **ACTIVITE** | `0,n` | `SUIVRE_VALIDATION` | `1,1` | **VALIDATION_ACTIVITE** |
| **UTILISATEUR** | `0,n` | `VALIDER` | `1,1` | **VALIDATION_ACTIVITE** |
| **ACTIVITE** | `0,n` | `JOINDRE_DOC` | `1,1` | **DOCUMENT_ACTIVITE** |
| **UTILISATEUR** | `0,n` | `DEPOSER_DOC` | `1,1` | **DOCUMENT_ACTIVITE** |
| **ACTIVITE** | `0,n` | `NECESSITER_SALLE` | `1,1` | **RESERVATION_SALLE** |
| **SALLE** | `0,n` | `ETRE_RESERVEE` | `1,1` | **RESERVATION_SALLE** |
| **UTILISATEUR** | `0,n` | `DEMANDER_RES` | `1,1` | **RESERVATION_SALLE** |
| **UTILISATEUR** | `0,n` | `CONFIRMER_RES` | `0,1` | **RESERVATION_SALLE** |

> **Variante encore plus "Merise classique" (si ta prof préfère moins de boîtes)** :  
> Tu peux remplacer l'entité `ADHESION` par une **association ternaire `ADHERER`** (avec attributs `date_adhesion`, `statut_adhesion`) reliée directement en `0,n` à `CLUB`, `ETUDIANT` et `MANDAT`. Les deux versions sont justes en Merise, mais avec les 19 entités ci-dessus le schéma reste très lisible sans croisements de flèches et correspond exactement aux 20 tables du script SQL (`role_permissions` étant la 20e table générée par `AUTORISER`).

---

## 4. Astuces pour un beau screenshot dans PowerAMC

1. **Vérifier le modèle** : touche `F4` (`Outils` → `Vérifier le modèle`) pour s'assurer qu'il n'y a aucune erreur Merise (0 erreur).
2. **Aérer le diagramme** : `Symbole` → `Réorganiser les symboles...` ou placer manuellement en 3 zones (Auth en haut à gauche, Clubs/Membres en haut à droite, Activités/Salles en bas).
3. **Exporter en image nette (mieux qu'une capture d'écran floue !)** :
   - Sélectionne tout (`Ctrl + A`) → `Édition` → `Exporter l'image...` (PNG haute résolution) ou zoom à 100% puis screenshot propre.
4. **Bonus dans PowerAMC** : Tu peux aussi faire `Outils` → `Générer un Modèle Logique de Données (MLD)` puis `Générer un Modèle Physique de Données (MPD)` pour obtenir automatiquement les 3 screenshots (MCD, MLD, MPD) depuis PowerAMC !
