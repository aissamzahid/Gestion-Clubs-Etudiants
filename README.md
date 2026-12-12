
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