<<<<<<< HEAD

## Aperçu du Travail Réalisé (Front-End)

L'intégralité de l'interface utilisateur (**React + Inertia.js + Tailwind CSS**) :

### 1. Pages Publiques & Authentification
* **Page d'accueil (`resources/js/Pages/Welcome.jsx`)
* **Authentification (`GuestLayout`, `Login`, `Register`, `ForgotPassword`) 

### 2. Espaces Multi-Rôles (6 Profils Métiers)
L'application intègre une navigation dynamique (`resources/js/Layouts/AppLayout.jsx`) adaptée à chacun des **6 rôles** du circuit parauniversitaire :

* **Espace Commun (`resources/js/Pages/Common/`) :**
  * `Calendrier.jsx` : Calendrier global des événements validés et planifiés.
  * `Annuaire.jsx` & `FicheClub.jsx` : Répertoire officiel des clubs agréés et fiches détaillées.
  * `FicheActivite.jsx` & `Historique.jsx` : Détails des événements et archives des activités passées.
* **Espace Étudiant (`resources/js/Pages/Etudiant/`) :**
  * `MesClubs.jsx` : Consultation des adhésions actives, candidature à de nouveaux clubs, suivi des demandes en cours et possibilité de quitter un club.
* **Espace Président de Club (`resources/js/Pages/President/`) :**
  * `Dashboard.jsx` : Tableau de bord synthétique de l'activité du club.
  * `Membres.jsx` : Validation/refus des nouvelles candidatures, attribution des postes du bureau exécutif et gestion des membres actifs/inactifs.
  * `NouvelleActivite.jsx` : Formulaire de soumission d'une demande d'activité ou d'événement.
  * `Bilan.jsx` : Rédaction et suivi des bilans post-événement.
* **Espace Enseignant Parrain (`resources/js/Pages/Parrain/`) :**
  * `MonClub.jsx` : Supervision du club encadré et avis pédagogique sur les demandes d'activités.
* **Espace ADE (`resources/js/Pages/Ade/`) :**
  * `Coordination.jsx` : Coordination inter-clubs, vérification des chevauchements de dates et validation associative.
  * `Bureau.jsx` : Présentation et gestion des membres du bureau de l'Association des Étudiants.
* **Espace Administration (`resources/js/Pages/Administration/`) :**
  * `Controle.jsx` : Contrôle administratif et validation logistique/sécurité.
  * `Salles.jsx` : Gestion des espaces, amphithéâtres et affectation des salles.
* **Espace Vie Estudiantine (`resources/js/Pages/VieEstudiantine/`) :**
  * `ValidationFinale.jsx` : Validation définitive des événements et autorisation officielle.
  * `Historique.jsx` : Suivi global et archivage institutionnel.

---

## Installation en Local (Pour l'équipe Back-End)

Après avoir cloné le dépôt, exécutez les commandes suivantes à la racine du projet :

```bash
# 1. Installer les dépendances PHP et JavaScript
composer install
npm install

# 2. Configurer l'environnement
cp .env.example .env
php artisan key:generate

# 3. Exécuter les migrations de base de données
php artisan migrate

# 4. Lancer les serveurs de développement (dans deux terminaux séparés)
php artisan serve
npm run dev
=======
# Gestion centralisée des activités et des clubs étudiants

Application web de gestion des clubs étudiants et de leurs activités : clubs, membres, bureaux, activités, réservations de salles et validations.

> Projet académique SGBDR, réalisé en équipe de six personnes.

## Stack technique

| Partie | Technologie |
|---|---|
| Base de données | MySQL |
| Backend | Laravel |
| Frontend | React |
| Conception | Merise (MCD, MLD, MPD) |
| Environnement | Docker |
| Versionnement | Git / GitHub |

**Architecture :** React → API Laravel → MySQL

## Équipe et tâches

| Membre | Tâches |
|---|---|
| **Aissam** | Gestion des clubs, des membres et des adhésions. Gestion des bureaux, fonctions et historique des mandats. Tests et documentation de son module. |
| **Hamza** | Analyse des besoins et règles de gestion. Scénarios de tests fonctionnels. Assemblage du rapport final et du PowerPoint. |
| **Salma** | Maquettes et interfaces React. Tableau de bord et statistiques. Cohérence visuelle et tests des interfaces. |
| **Mustapha** | MCD, MLD et MPD (Merise). Vérification de la normalisation. Schéma MySQL, contraintes et données de test. |
| **Abdessamad** | Connexion et déconnexion. Comptes, profils, rôles et permissions. Contrôle d'accès et tests selon les rôles. |
| **Abderrahim** | Gestion des activités, soumission et validations. Réservations de salles et détection des conflits. Calendrier et suivi. |

**Travail collectif :** chaque membre rédige sa partie du rapport et prépare ses diapositives. Toute l'équipe participe à l'intégration, aux tests globaux, à la relecture et à la répétition de la présentation.

## Étapes du projet

- [ ] 1. Comprendre et valider les besoins avec l'enseignant
- [ ] 2. Définir les acteurs, les fonctionnalités et les règles de gestion
- [ ] 3. Réaliser la conception Merise (MCD, MLD, MPD)
- [ ] 4. Créer la base de données MySQL
- [ ] 5. Préparer le dépôt GitHub et l'environnement Docker
- [ ] 6. Développer le backend Laravel et ses API
- [ ] 7. Développer le frontend React
- [ ] 8. Intégrer les modules et tester les échanges React ↔ Laravel ↔ MySQL
- [ ] 9. Rédiger le rapport et préparer le PowerPoint
- [ ] 10. Recette globale et préparation de la démonstration

## Workflow Git

- `main` : version stable
- `develop` : branche d'intégration
- `feature/<nom>` : une branche par fonctionnalité
- Intégration par Pull Request avec relecture
- Commits : `feat:`, `fix:`, `docs:`, `chore:`, `test:`

## Statut

🚧 Projet en phase de démarrage.
>>>>>>> ff662dabad1c6b7eee22ab169ead338ef42a6282
